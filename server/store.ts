import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { Booking, Movie, PublicUser, Showtime, SnsNotification } from '../src/types.ts';

export interface StoredUser extends PublicUser {
  passwordHash: string;
  salt: string;
}

export interface DatabaseState {
  users: StoredUser[];
  movies: Omit<Movie, 'showtimes'>[];
  showtimes: Showtime[];
  bookings: Booking[];
  snsNotifications: SnsNotification[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'moviemagic-db.json');

const SEED_MOVIES: Omit<Movie, 'showtimes'>[] = [
  {
    id: 'mov_orbital_horizon',
    title: 'Orbital Horizon',
    genre: 'Sci-Fi',
    duration: '2h 28m',
    rating: 'PG-13',
    releaseYear: 2026,
    director: 'Claire Moreau',
    cast: ['Elena Rostova', 'Marcus Vance', 'Kenji Takahashi'],
    synopsis:
      'When an automated surveyor detects an anomalous beacon orbiting a ringed gas giant, a three-person recovery crew crosses the outer relay to retrieve the black box before orbital decay claims it.',
    posterUrl: '/src/assets/images/poster_orbital_horizon_1797438221088.jpg',
    posterAccent: '#B45309',
    formats: ['IMAX', 'Dolby Atmos', '4K Laser'],
  },
  {
    id: 'mov_velvet_alibi',
    title: 'The Velvet Alibi',
    genre: 'Thriller',
    duration: '2h 04m',
    rating: 'R',
    releaseYear: 2026,
    director: 'Julian Sterling',
    cast: ['Arthur Pendelton', 'Nadia Kouri', 'Victor Thorne'],
    synopsis:
      'A nocturnal archivist hired to verify the provenance of a private jazz club tape uncovers an unredacted alibi connecting three cold cases across the lower riverfront.',
    posterUrl: '/src/assets/images/poster_velvet_alibi_1797438222787.jpg',
    posterAccent: '#334155',
    formats: ['4K Laser', 'Standard'],
  },
  {
    id: 'mov_glass_orchard',
    title: 'Glass Orchard',
    genre: 'Drama',
    duration: '1h 56m',
    rating: 'PG-13',
    releaseYear: 2026,
    director: 'Sora Lindqvist',
    cast: ['Hannah Abbott', 'Thomas Meyer', 'Mei-Ling Zhou'],
    synopsis:
      'Over one spring season inside a historic municipal conservatory, a botanist fighting to preserve heirloom citrus specimens forms an unexpected alliance with the city hydrologist.',
    posterUrl: '/src/assets/images/poster_glass_orchard_1797438221653.jpg',
    posterAccent: '#15803D',
    formats: ['Dolby Atmos', 'Standard'],
  },
  {
    id: 'mov_apex_velocity',
    title: 'Apex Velocity',
    genre: 'Action',
    duration: '2h 18m',
    rating: 'PG-13',
    releaseYear: 2026,
    director: 'Rafael Delgado',
    cast: ['Liam O’Connor', 'Chloé Laurent', 'Devon Brooks'],
    synopsis:
      'An independent endurance racing constructor enters a single prototype chassis at the 24-hour alpine circuit, testing telemetry, tire strategy, and driver nerve through a midnight storm.',
    posterUrl: '/src/assets/images/poster_apex_velocity_1797438221998.jpg',
    posterAccent: '#C81E32',
    formats: ['IMAX', 'Dolby Atmos', '4K Laser'],
  },
  {
    id: 'mov_paper_lantern',
    title: 'The Paper Lantern',
    genre: 'Animation',
    duration: '1h 48m',
    rating: 'PG',
    releaseYear: 2026,
    director: 'Haruki Miyazaki-Sato',
    cast: ['Aoi Nishimura', 'Oliver Bennett', 'Clara Cho'],
    synopsis:
      'High above a cloud-wrapped archipelago, an apprentice clockmaker repairs a drifting sky-harbor lantern ship to guide migrating vessels home before the winter solstice.',
    posterUrl: '/src/assets/images/poster_paper_lantern_1797438222220.jpg',
    posterAccent: '#D97706',
    formats: ['Dolby Atmos', 'Standard'],
  },
  {
    id: 'mov_seventh_folio',
    title: 'The Seventh Folio',
    genre: 'Mystery',
    duration: '2h 09m',
    rating: 'PG-13',
    releaseYear: 2026,
    director: 'Nora Halvorsen',
    cast: ['Simon Gallagher', 'Priya Nair', 'David Kroll'],
    synopsis:
      'A typographer restoring a seventeenth-century maritime atlas discovers hidden micro-engravings in the margins that chart an unrecorded treaty signed in Lisbon.',
    posterUrl: null,
    posterAccent: '#1E293B',
    formats: ['4K Laser', 'Standard'],
  },
  {
    id: 'mov_deccan_storm',
    title: 'Deccan Storm',
    genre: 'Action',
    duration: '2h 34m',
    rating: 'UA',
    releaseYear: 2026,
    director: 'Karthik Varma',
    cast: ['Arjun Deshmukh', 'Meera Rao', 'Siddharth Menon'],
    synopsis:
      'An engineer returning to Hyderabad uncovers a high-stakes syndicate manipulating metro grid telemetry and races across the Deccan plateau to restore order.',
    posterUrl: null,
    posterAccent: '#991B1B',
    formats: ['IMAX', 'Dolby Atmos', '4K Laser'],
  },
  {
    id: 'mov_charminar_nocturne',
    title: 'Charminar Nocturne',
    genre: 'Mystery',
    duration: '2h 12m',
    rating: 'UA',
    releaseYear: 2026,
    director: 'Ananya Reddy',
    cast: ['Vikram Aditya', 'Kavya Krishnan', 'Rohan Varma'],
    synopsis:
      'Set across the historic bazaars of Old City Hyderabad after midnight, a restorative sound archivist decodes a century-old pearl guild cipher hidden inside brass chimes.',
    posterUrl: null,
    posterAccent: '#0F766E',
    formats: ['Dolby Atmos', '4K Laser'],
  },
  {
    id: 'mov_godavari_monsoon',
    title: 'Godavari Monsoon',
    genre: 'Drama',
    duration: '2h 06m',
    rating: 'U',
    releaseYear: 2026,
    director: 'Prashanth Rao',
    cast: ['Sai Pallavi Nair', 'Nikhil Sharma', 'Lakshmi Devi'],
    synopsis:
      'Two architectural conservationists traveling between Hyderabad and the Godavari river basin race against rising monsoon waters to document floating timber granaries.',
    posterUrl: null,
    posterAccent: '#3F6212',
    formats: ['Dolby Atmos', 'Standard'],
  },
];

const SEED_SHOWTIMES: Showtime[] = [
  {
    id: 'st_ny_orbital_1930',
    movieId: 'mov_orbital_horizon',
    city: 'New York',
    theaterName: 'Lincoln Square IMAX',
    theaterAddress: '1998 Broadway, New York, NY',
    auditorium: 'Hall 1 — IMAX Laser',
    format: 'IMAX',
    dateLabel: 'Today',
    timeLabel: '19:30',
    standardPrice: 18.5,
    reclinerPrice: 21.5,
    primePrice: 24.0,
    bookedSeats: ['C4', 'C5', 'C6', 'D4', 'D5', 'D6', 'D7', 'E5', 'E6'],
    totalSeats: 60,
  },
  {
    id: 'st_ny_orbital_2200',
    movieId: 'mov_orbital_horizon',
    city: 'New York',
    theaterName: 'Empire Cinema 25',
    theaterAddress: '234 W 42nd St, New York, NY',
    auditorium: 'Auditorium 4',
    format: 'Dolby Atmos',
    dateLabel: 'Tomorrow',
    timeLabel: '21:45',
    standardPrice: 17.0,
    reclinerPrice: 20.0,
    primePrice: 22.5,
    bookedSeats: ['D5', 'D6', 'E4', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_sf_orbital_1815',
    movieId: 'mov_orbital_horizon',
    city: 'San Francisco',
    theaterName: 'Metreon Cinema 16',
    theaterAddress: '135 4th St, San Francisco, CA',
    auditorium: 'IMAX Dome',
    format: 'IMAX',
    dateLabel: 'Today',
    timeLabel: '18:15',
    standardPrice: 19.0,
    reclinerPrice: 22.0,
    primePrice: 24.5,
    bookedSeats: ['C3', 'C4', 'D3', 'D4', 'D5', 'E6', 'E7'],
    totalSeats: 60,
  },
  {
    id: 'st_ny_velvet_2015',
    movieId: 'mov_velvet_alibi',
    city: 'New York',
    theaterName: 'Angelika Film Center',
    theaterAddress: '18 W Houston St, New York, NY',
    auditorium: 'Screening Room 2',
    format: '4K Laser',
    dateLabel: 'Today',
    timeLabel: '20:15',
    standardPrice: 16.5,
    reclinerPrice: 19.5,
    primePrice: 21.5,
    bookedSeats: ['B5', 'B6', 'D5', 'D6', 'D7', 'E4', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_chi_velvet_1900',
    movieId: 'mov_velvet_alibi',
    city: 'Chicago',
    theaterName: 'River East 21',
    theaterAddress: '322 E Illinois St, Chicago, IL',
    auditorium: 'Auditorium 7',
    format: '4K Laser',
    dateLabel: 'Today',
    timeLabel: '19:00',
    standardPrice: 15.5,
    reclinerPrice: 18.5,
    primePrice: 20.5,
    bookedSeats: ['C5', 'C6', 'D4', 'D5'],
    totalSeats: 60,
  },
  {
    id: 'st_aus_velvet_2130',
    movieId: 'mov_velvet_alibi',
    city: 'Austin',
    theaterName: 'South Lamar Cinema',
    theaterAddress: '1120 S Lamar Blvd, Austin, TX',
    auditorium: 'Theater 3',
    format: 'Standard',
    dateLabel: 'Tomorrow',
    timeLabel: '21:30',
    standardPrice: 14.5,
    reclinerPrice: 17.5,
    primePrice: 19.5,
    bookedSeats: ['D5', 'D6', 'E5', 'E6'],
    totalSeats: 60,
  },
  {
    id: 'st_sf_orchard_1645',
    movieId: 'mov_glass_orchard',
    city: 'San Francisco',
    theaterName: 'Kabuki Theater',
    theaterAddress: '1881 Post St, San Francisco, CA',
    auditorium: 'Hall 2',
    format: 'Dolby Atmos',
    dateLabel: 'Today',
    timeLabel: '16:45',
    standardPrice: 16.5,
    reclinerPrice: 19.5,
    primePrice: 21.5,
    bookedSeats: ['C4', 'C5', 'D6', 'D7'],
    totalSeats: 60,
  },
  {
    id: 'st_sea_orchard_1830',
    movieId: 'mov_glass_orchard',
    city: 'Seattle',
    theaterName: 'SIFF Cinema Uptown',
    theaterAddress: '511 Queen Anne Ave N, Seattle, WA',
    auditorium: 'Main House',
    format: 'Standard',
    dateLabel: 'Tomorrow',
    timeLabel: '18:30',
    standardPrice: 15.0,
    reclinerPrice: 18.0,
    primePrice: 20.0,
    bookedSeats: ['D4', 'D5', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_chi_apex_2000',
    movieId: 'mov_apex_velocity',
    city: 'Chicago',
    theaterName: 'Navy Pier IMAX',
    theaterAddress: '700 E Grand Ave, Chicago, IL',
    auditorium: 'IMAX Theater',
    format: 'IMAX',
    dateLabel: 'Today',
    timeLabel: '20:00',
    standardPrice: 18.0,
    reclinerPrice: 21.0,
    primePrice: 23.5,
    bookedSeats: ['C3', 'C4', 'C5', 'D4', 'D5', 'D6', 'E4', 'E5', 'E6', 'F5'],
    totalSeats: 60,
  },
  {
    id: 'st_aus_apex_1915',
    movieId: 'mov_apex_velocity',
    city: 'Austin',
    theaterName: 'Mueller Cinema House',
    theaterAddress: '1900 Aldrich St, Austin, TX',
    auditorium: 'Dolby Hall 1',
    format: 'Dolby Atmos',
    dateLabel: 'Today',
    timeLabel: '19:15',
    standardPrice: 16.0,
    reclinerPrice: 19.0,
    primePrice: 21.5,
    bookedSeats: ['D5', 'D6', 'E5', 'E6', 'E7'],
    totalSeats: 60,
  },
  {
    id: 'st_ny_apex_1745',
    movieId: 'mov_apex_velocity',
    city: 'New York',
    theaterName: 'Lincoln Square IMAX',
    theaterAddress: '1998 Broadway, New York, NY',
    auditorium: 'Hall 1 — IMAX Laser',
    format: 'IMAX',
    dateLabel: 'Fri Dec 18',
    timeLabel: '17:45',
    standardPrice: 18.5,
    reclinerPrice: 21.5,
    primePrice: 24.0,
    bookedSeats: ['C5', 'C6', 'D5', 'D6'],
    totalSeats: 60,
  },
  {
    id: 'st_sea_lantern_1530',
    movieId: 'mov_paper_lantern',
    city: 'Seattle',
    theaterName: 'Pacific Place 11',
    theaterAddress: '600 Pine St, Seattle, WA',
    auditorium: 'Auditorium 5',
    format: 'Dolby Atmos',
    dateLabel: 'Today',
    timeLabel: '15:30',
    standardPrice: 15.5,
    reclinerPrice: 18.5,
    primePrice: 20.5,
    bookedSeats: ['B4', 'B5', 'C4', 'C5', 'C6', 'D5', 'D6'],
    totalSeats: 60,
  },
  {
    id: 'st_sf_lantern_1700',
    movieId: 'mov_paper_lantern',
    city: 'San Francisco',
    theaterName: 'Metreon Cinema 16',
    theaterAddress: '135 4th St, San Francisco, CA',
    auditorium: 'Auditorium 9',
    format: 'Standard',
    dateLabel: 'Tomorrow',
    timeLabel: '17:00',
    standardPrice: 16.0,
    reclinerPrice: 19.0,
    primePrice: 21.0,
    bookedSeats: ['D4', 'D5', 'E4', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_aus_lantern_1415',
    movieId: 'mov_paper_lantern',
    city: 'Austin',
    theaterName: 'South Lamar Cinema',
    theaterAddress: '1120 S Lamar Blvd, Austin, TX',
    auditorium: 'Theater 1',
    format: 'Standard',
    dateLabel: 'Fri Dec 18',
    timeLabel: '14:15',
    standardPrice: 14.0,
    reclinerPrice: 17.0,
    primePrice: 19.0,
    bookedSeats: ['C5', 'C6'],
    totalSeats: 60,
  },
  {
    id: 'st_ny_folio_1945',
    movieId: 'mov_seventh_folio',
    city: 'New York',
    theaterName: 'IFC Center',
    theaterAddress: '323 6th Ave, New York, NY',
    auditorium: 'Screen 1',
    format: '4K Laser',
    dateLabel: 'Today',
    timeLabel: '19:45',
    standardPrice: 16.5,
    reclinerPrice: 19.5,
    primePrice: 21.5,
    bookedSeats: ['C4', 'C5', 'D5', 'D6', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_chi_folio_1800',
    movieId: 'mov_seventh_folio',
    city: 'Chicago',
    theaterName: 'Music Box Theatre',
    theaterAddress: '3733 N Southport Ave, Chicago, IL',
    auditorium: 'Main Auditorium',
    format: 'Standard',
    dateLabel: 'Tomorrow',
    timeLabel: '18:00',
    standardPrice: 15.0,
    reclinerPrice: 18.0,
    primePrice: 20.0,
    bookedSeats: ['D4', 'D5', 'D6'],
    totalSeats: 60,
  },
  {
    id: 'st_sea_folio_2030',
    movieId: 'mov_seventh_folio',
    city: 'Seattle',
    theaterName: 'SIFF Cinema Egyptian',
    theaterAddress: '805 E Pine St, Seattle, WA',
    auditorium: 'Main House',
    format: '4K Laser',
    dateLabel: 'Fri Dec 18',
    timeLabel: '20:30',
    standardPrice: 15.5,
    reclinerPrice: 18.5,
    primePrice: 20.5,
    bookedSeats: ['C5', 'D5', 'D6'],
    totalSeats: 60,
  },
  {
    id: 'st_hyd_deccan_1900',
    movieId: 'mov_deccan_storm',
    city: 'Hyderabad',
    theaterName: 'Prasads Multiplex',
    theaterAddress: 'NTR Marg, Necklace Road, Hyderabad',
    auditorium: 'PCX Large Screen',
    format: 'IMAX',
    dateLabel: 'Today',
    timeLabel: '19:00',
    standardPrice: 12.5,
    reclinerPrice: 16.0,
    primePrice: 18.5,
    bookedSeats: ['C4', 'C5', 'D4', 'D5', 'D6', 'E5', 'E6'],
    totalSeats: 60,
  },
  {
    id: 'st_hyd_deccan_2215',
    movieId: 'mov_deccan_storm',
    city: 'Hyderabad',
    theaterName: 'AMB Cinemas',
    theaterAddress: 'Gachibowli, Kondapur Main Rd, Hyderabad',
    auditorium: 'Screen 1 — Laser',
    format: 'Dolby Atmos',
    dateLabel: 'Tomorrow',
    timeLabel: '22:15',
    standardPrice: 13.0,
    reclinerPrice: 16.5,
    primePrice: 19.0,
    bookedSeats: ['D5', 'D6', 'E4', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_hyd_charminar_1830',
    movieId: 'mov_charminar_nocturne',
    city: 'Hyderabad',
    theaterName: 'PVR ICON Hitech',
    theaterAddress: 'Next Galleria Mall, Madhapur, Hyderabad',
    auditorium: 'Audi 3 — 4K',
    format: '4K Laser',
    dateLabel: 'Today',
    timeLabel: '18:30',
    standardPrice: 11.5,
    reclinerPrice: 14.5,
    primePrice: 17.0,
    bookedSeats: ['C5', 'C6', 'D5', 'D6'],
    totalSeats: 60,
  },
  {
    id: 'st_hyd_godavari_1615',
    movieId: 'mov_godavari_monsoon',
    city: 'Hyderabad',
    theaterName: 'AMB Cinemas',
    theaterAddress: 'Gachibowli, Kondapur Main Rd, Hyderabad',
    auditorium: 'Screen 4',
    format: 'Dolby Atmos',
    dateLabel: 'Today',
    timeLabel: '16:15',
    standardPrice: 11.0,
    reclinerPrice: 14.0,
    primePrice: 16.5,
    bookedSeats: ['D4', 'D5', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_hyd_orbital_2045',
    movieId: 'mov_orbital_horizon',
    city: 'Hyderabad',
    theaterName: 'Prasads Multiplex',
    theaterAddress: 'NTR Marg, Necklace Road, Hyderabad',
    auditorium: 'PCX Large Screen',
    format: 'IMAX',
    dateLabel: 'Today',
    timeLabel: '20:45',
    standardPrice: 13.5,
    reclinerPrice: 17.0,
    primePrice: 19.5,
    bookedSeats: ['C3', 'C4', 'D4', 'D5', 'D6', 'E5'],
    totalSeats: 60,
  },
  {
    id: 'st_hyd_apex_1945',
    movieId: 'mov_apex_velocity',
    city: 'Hyderabad',
    theaterName: 'Sudarshan 35mm',
    theaterAddress: 'RTC X Roads, Chikkadpally, Hyderabad',
    auditorium: 'Main Screen',
    format: 'Dolby Atmos',
    dateLabel: 'Tomorrow',
    timeLabel: '19:45',
    standardPrice: 10.5,
    reclinerPrice: 13.5,
    primePrice: 16.0,
    bookedSeats: ['D5', 'D6', 'E5', 'E6'],
    totalSeats: 60,
  },
  {
    id: 'st_hyd_lantern_1515',
    movieId: 'mov_paper_lantern',
    city: 'Hyderabad',
    theaterName: 'Asian M Cube',
    theaterAddress: 'Attapur Main Rd, Hyderabad',
    auditorium: 'Screen 2',
    format: 'Standard',
    dateLabel: 'Fri Dec 18',
    timeLabel: '15:15',
    standardPrice: 9.5,
    reclinerPrice: 12.5,
    primePrice: 14.5,
    bookedSeats: ['C4', 'C5'],
    totalSeats: 60,
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const hashBuf = Buffer.from(hash, 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (hashBuf.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(hashBuf, storedBuf);
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    preferredCity: user.preferredCity,
    createdAt: user.createdAt,
  };
}

export function loadDatabase(): DatabaseState {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseState = {
      users: [],
      movies: SEED_MOVIES,
      showtimes: SEED_SHOWTIMES,
      bookings: [],
      snsNotifications: [],
    };
    saveDatabase(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    const existingMovies = Array.isArray(parsed.movies) && parsed.movies.length > 0 ? parsed.movies : [...SEED_MOVIES];
    const movieIds = new Set(existingMovies.map((m) => m.id));
    for (const seedMovie of SEED_MOVIES) {
      if (!movieIds.has(seedMovie.id)) {
        existingMovies.push(seedMovie);
      }
    }

    const existingShowtimes =
      Array.isArray(parsed.showtimes) && parsed.showtimes.length > 0 ? parsed.showtimes : [...SEED_SHOWTIMES];
    const showtimeIds = new Set(existingShowtimes.map((s) => s.id));
    for (const seedShowtime of SEED_SHOWTIMES) {
      if (!showtimeIds.has(seedShowtime.id)) {
        existingShowtimes.push(seedShowtime);
      }
    }

    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      movies: existingMovies,
      showtimes: existingShowtimes,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      snsNotifications: Array.isArray(parsed.snsNotifications) ? parsed.snsNotifications : [],
    };
  } catch {
    const fallback: DatabaseState = {
      users: [],
      movies: SEED_MOVIES,
      showtimes: SEED_SHOWTIMES,
      bookings: [],
      snsNotifications: [],
    };
    saveDatabase(fallback);
    return fallback;
  }
}

export function saveDatabase(state: DatabaseState): void {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}
