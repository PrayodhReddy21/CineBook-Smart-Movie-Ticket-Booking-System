import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  loadDatabase,
  saveDatabase,
  toPublicUser,
  verifyPassword,
} from './server/store.ts';
import type { StoredUser } from './server/store.ts';
import { AWS_BLUEPRINT_FILES } from './server/awsBlueprint.ts';
import type { Booking, SeatInfo, SnsNotification } from './src/types.ts';

const PORT = 3000;
const BOOKING_FEE_PER_SEAT = 1.5;
const SNS_TOPIC_ARN = 'arn:aws:sns:us-east-1:123456789012:MovieMagicConfirmations';

// Read signing secret from environment or generate an ephemeral key in memory
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface SessionPayload {
  userId: string;
  email: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
}

function signToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${signature}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [body, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded.userId || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function createSessionForUser(user: StoredUser): string {
  return signToken({
    userId: user.id,
    email: user.email,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    return;
  }
  const db = loadDatabase();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  req.authUser = user;
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildSeatLayout(
  bookedSeats: string[],
  standardPrice: number,
  reclinerPrice: number,
  primePrice: number
): SeatInfo[] {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const occupiedSet = new Set(bookedSeats);
  const seats: SeatInfo[] = [];

  for (const row of rows) {
    for (let num = 1; num <= 10; num += 1) {
      const id = `${row}${num}`;
      let tier: SeatInfo['tier'] = 'STANDARD';
      let price = standardPrice;
      if (row === 'D' || row === 'E') {
        tier = 'RECLINER';
        price = reclinerPrice;
      } else if (row === 'F') {
        tier = 'PRIME';
        price = primePrice;
      }
      seats.push({
        id,
        row,
        number: num,
        tier,
        price,
        isOccupied: occupiedSet.has(id),
        isAccessible: row === 'A' && (num === 1 || num === 10),
      });
    }
  }
  return seats;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Movie Magic API' });
  });

  // Register account
  app.post('/api/auth/register', (req, res) => {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawCity = typeof req.body?.preferredCity === 'string' ? req.body.preferredCity.trim() : 'New York';

    if (rawName.length < 2 || rawName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2 to 80 characters).' });
      return;
    }
    if (!isValidEmail(rawEmail) || rawEmail.length > 160) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const db = loadDatabase();
    if (db.users.some((u) => u.email === rawEmail)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const { hash, salt } = hashPassword(rawPassword);
    const newUser: StoredUser = {
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      name: rawName,
      email: rawEmail,
      preferredCity: rawCity || 'New York',
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDatabase(db);

    const token = createSessionForUser(newUser);
    res.status(201).json({ token, user: toPublicUser(newUser) });
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(rawEmail) || !rawPassword) {
      res.status(400).json({ error: 'Please enter both your email and password.' });
      return;
    }

    const db = loadDatabase();
    const user = db.users.find((u) => u.email === rawEmail);
    if (!user || !verifyPassword(rawPassword, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createSessionForUser(user);
    res.json({ token, user: toPublicUser(user) });
  });

  // Quick non-privileged demo customer sign-in for one-click testing
  app.post('/api/auth/demo', (_req, res) => {
    const demoEmail = 'maya.lin@moviemagic.app';
    const db = loadDatabase();
    let user = db.users.find((u) => u.email === demoEmail);
    if (!user) {
      const randomPass = crypto.randomBytes(16).toString('hex');
      const { hash, salt } = hashPassword(randomPass);
      user = {
        id: `usr_${crypto.randomBytes(6).toString('hex')}`,
        name: 'Maya Lin',
        email: demoEmail,
        preferredCity: 'New York',
        passwordHash: hash,
        salt,
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      saveDatabase(db);
    }
    const token = createSessionForUser(user);
    res.json({ token, user: toPublicUser(user) });
  });

  // Verify active token
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: toPublicUser(req.authUser!) });
  });

  // Search movies by keyword, city/location, genre, or date
  app.get('/api/movies', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim() : '';
    const date = typeof req.query.date === 'string' ? req.query.date.trim() : '';

    const db = loadDatabase();
    const allCities = Array.from(new Set(db.showtimes.map((s) => s.city))).sort();
    const allGenres = Array.from(new Set(db.movies.map((m) => m.genre))).sort();
    const allDates = ['Today', 'Tomorrow', 'Fri Dec 18'];

    const moviesWithShowtimes = db.movies
      .filter((movie) => {
        if (genre && genre !== 'All' && movie.genre.toLowerCase() !== genre.toLowerCase()) {
          return false;
        }
        if (q) {
          const searchable = [
            movie.title,
            movie.director,
            movie.genre,
            ...movie.cast,
          ]
            .join(' ')
            .toLowerCase();
          const matchingTheater = db.showtimes.some(
            (st) =>
              st.movieId === movie.id &&
              (st.city.toLowerCase().includes(q) || st.theaterName.toLowerCase().includes(q))
          );
          if (!searchable.includes(q) && !matchingTheater) {
            return false;
          }
        }
        return true;
      })
      .map((movie) => {
        const showtimes = db.showtimes.filter((st) => {
          if (st.movieId !== movie.id) return false;
          if (city && city !== 'All' && st.city.toLowerCase() !== city.toLowerCase()) return false;
          if (date && date !== 'All' && st.dateLabel.toLowerCase() !== date.toLowerCase()) return false;
          return true;
        });
        return {
          ...movie,
          showtimes,
        };
      })
      .filter((movie) => {
        if ((city && city !== 'All') || (date && date !== 'All')) {
          return movie.showtimes.length > 0;
        }
        return true;
      });

    res.json({
      movies: moviesWithShowtimes,
      filters: {
        cities: allCities,
        genres: allGenres,
        dates: allDates,
      },
    });
  });

  // Live seat availability for a showtime
  app.get('/api/showtimes/:id/seats', (req, res) => {
    const showtimeId = req.params.id;
    const db = loadDatabase();
    const showtime = db.showtimes.find((s) => s.id === showtimeId);
    if (!showtime) {
      res.status(404).json({ error: 'Showtime not found.' });
      return;
    }
    const movie = db.movies.find((m) => m.id === showtime.movieId);
    if (!movie) {
      res.status(404).json({ error: 'Movie not found for this showtime.' });
      return;
    }
    const seats = buildSeatLayout(
      showtime.bookedSeats,
      showtime.standardPrice,
      showtime.reclinerPrice,
      showtime.primePrice
    );
    res.json({
      showtime,
      movie,
      seats,
      bookingFeePerSeat: BOOKING_FEE_PER_SEAT,
    });
  });

  // Book seats and dispatch Amazon SNS confirmation email record
  app.post('/api/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const showtimeId = typeof req.body?.showtimeId === 'string' ? req.body.showtimeId.trim() : '';
    const requestedSeatsRaw = Array.isArray(req.body?.seats) ? req.body.seats : [];
    const requestedEmail =
      typeof req.body?.notificationEmail === 'string' && req.body.notificationEmail.trim()
        ? req.body.notificationEmail.trim().toLowerCase()
        : user.email;

    if (!showtimeId) {
      res.status(400).json({ error: 'Please select a valid showtime.' });
      return;
    }
    if (!isValidEmail(requestedEmail)) {
      res.status(400).json({ error: 'Please enter a valid confirmation email address.' });
      return;
    }

    const filteredSeats: string[] = [];
    for (const item of requestedSeatsRaw) {
      if (typeof item === 'string') {
        filteredSeats.push(item.trim().toUpperCase());
      }
    }
    const seats: string[] = Array.from(new Set<string>(filteredSeats));

    if (seats.length === 0) {
      res.status(400).json({ error: 'Please select at least one seat.' });
      return;
    }
    if (seats.length > 8) {
      res.status(400).json({ error: 'You can reserve up to 8 seats per booking.' });
      return;
    }

    const db = loadDatabase();
    const showtime = db.showtimes.find((s) => s.id === showtimeId);
    if (!showtime) {
      res.status(404).json({ error: 'Selected showtime was not found.' });
      return;
    }
    const movie = db.movies.find((m) => m.id === showtime.movieId);
    if (!movie) {
      res.status(404).json({ error: 'Movie record not found.' });
      return;
    }

    const layout = buildSeatLayout(
      showtime.bookedSeats,
      showtime.standardPrice,
      showtime.reclinerPrice,
      showtime.primePrice
    );
    const seatById = new Map(layout.map((s) => [s.id, s]));

    const invalidSeats = seats.filter((id) => !seatById.has(id));
    if (invalidSeats.length > 0) {
      res.status(400).json({ error: `Invalid seat selection: ${invalidSeats.join(', ')}` });
      return;
    }

    const conflicts = seats.filter((id) => seatById.get(id)!.isOccupied);
    if (conflicts.length > 0) {
      res.status(409).json({
        error: `Seat(s) ${conflicts.join(', ')} were just reserved. Please pick different seats.`,
        conflicts,
      });
      return;
    }

    const subtotal = seats.reduce((sum, id) => sum + seatById.get(id)!.price, 0);
    const bookingFee = Number((seats.length * BOOKING_FEE_PER_SEAT).toFixed(2));
    const totalAmount = Number((subtotal + bookingFee).toFixed(2));

    const confirmationCode = `MM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const bookingId = `bkg_${crypto.randomBytes(6).toString('hex')}`;
    const messageId = crypto.randomUUID();
    const now = new Date().toISOString();

    const sortedSeats = [...seats].sort();

    // Update showtime occupied seats atomically
    showtime.bookedSeats = [...showtime.bookedSeats, ...sortedSeats];

    const booking: Booking = {
      id: bookingId,
      confirmationCode,
      userId: user.id,
      userName: user.name,
      userEmail: requestedEmail,
      showtimeId: showtime.id,
      movieId: movie.id,
      movieTitle: movie.title,
      theaterName: showtime.theaterName,
      city: showtime.city,
      auditorium: showtime.auditorium,
      format: showtime.format,
      dateLabel: showtime.dateLabel,
      timeLabel: showtime.timeLabel,
      seats: sortedSeats,
      subtotal,
      bookingFee,
      totalAmount,
      status: 'CONFIRMED',
      snsMessageId: messageId,
      snsTopicArn: SNS_TOPIC_ARN,
      createdAt: now,
    };

    const notification: SnsNotification = {
      id: `sns_${crypto.randomBytes(5).toString('hex')}`,
      messageId,
      topicArn: SNS_TOPIC_ARN,
      bookingId,
      userId: user.id,
      recipientEmail: requestedEmail,
      subject: `Movie Magic Ticket Confirmation — ${movie.title} (${confirmationCode})`,
      body: [
        `Hello ${user.name},`,
        ``,
        `Your cinema reservation is confirmed. Present your confirmation code at the theater kiosk or digital scanner.`,
        ``,
        `Confirmation Code: ${confirmationCode}`,
        `Film: ${movie.title} (${movie.rating} · ${movie.duration})`,
        `Venue: ${showtime.theaterName}, ${showtime.city}`,
        `Screen: ${showtime.auditorium} (${showtime.format})`,
        `Showtime: ${showtime.dateLabel} at ${showtime.timeLabel}`,
        `Seats: ${sortedSeats.join(', ')}`,
        `Total Charged: $${totalAmount.toFixed(2)}`,
        ``,
        `Dispatched via Amazon SNS Topic: ${SNS_TOPIC_ARN}`,
        `Message ID: ${messageId}`,
      ].join('\n'),
      eventType: 'BOOKING_CONFIRMED',
      sentAt: now,
    };

    db.bookings.unshift(booking);
    db.snsNotifications.unshift(notification);
    saveDatabase(db);

    res.status(201).json({ booking, notification });
  });

  // Get authenticated user's bookings and SNS email receipts
  app.get('/api/bookings/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const db = loadDatabase();
    const bookings = db.bookings.filter((b) => b.userId === user.id);
    const notifications = db.snsNotifications.filter((n) => n.userId === user.id);
    res.json({ bookings, notifications });
  });

  // Cancel booking and release seats
  app.post('/api/bookings/:id/cancel', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const bookingId = req.params.id;
    const db = loadDatabase();
    const booking = db.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    if (booking.userId !== user.id) {
      res.status(403).json({ error: 'You do not have permission to cancel this booking.' });
      return;
    }
    if (booking.status === 'CANCELLED') {
      res.status(400).json({ error: 'This booking has already been cancelled.' });
      return;
    }

    booking.status = 'CANCELLED';
    const showtime = db.showtimes.find((s) => s.id === booking.showtimeId);
    if (showtime) {
      const releaseSet = new Set(booking.seats);
      showtime.bookedSeats = showtime.bookedSeats.filter((seat) => !releaseSet.has(seat));
    }

    const messageId = crypto.randomUUID();
    const now = new Date().toISOString();
    const cancelNotification: SnsNotification = {
      id: `sns_${crypto.randomBytes(5).toString('hex')}`,
      messageId,
      topicArn: SNS_TOPIC_ARN,
      bookingId: booking.id,
      userId: user.id,
      recipientEmail: booking.userEmail,
      subject: `Movie Magic Booking Cancelled — ${booking.movieTitle} (${booking.confirmationCode})`,
      body: [
        `Hello ${user.name},`,
        ``,
        `Your reservation ${booking.confirmationCode} for ${booking.movieTitle} (${booking.dateLabel} at ${booking.timeLabel}) has been cancelled.`,
        `Released Seats: ${booking.seats.join(', ')}`,
        `Refund Amount: $${booking.totalAmount.toFixed(2)}`,
        ``,
        `Dispatched via Amazon SNS Topic: ${SNS_TOPIC_ARN}`,
        `Message ID: ${messageId}`,
      ].join('\n'),
      eventType: 'BOOKING_CANCELLED',
      sentAt: now,
    };

    db.snsNotifications.unshift(cancelNotification);
    saveDatabase(db);

    res.json({ booking, notification: cancelNotification });
  });

  // AWS Flask + Boto3 + DynamoDB + SNS + IAM + Gunicorn/Nginx Blueprint
  app.get('/api/aws-blueprint', (_req, res) => {
    res.json({ files: AWS_BLUEPRINT_FILES });
  });

  // Mount Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Movie Magic server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Movie Magic server:', err);
  process.exit(1);
});
