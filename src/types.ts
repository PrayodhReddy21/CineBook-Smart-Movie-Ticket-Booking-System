export interface PublicUser {
  id: string;
  name: string;
  email: string;
  preferredCity: string;
  createdAt: string;
}

export interface Showtime {
  id: string;
  movieId: string;
  city: string;
  theaterName: string;
  theaterAddress: string;
  auditorium: string;
  format: string;
  dateLabel: string;
  timeLabel: string;
  standardPrice: number;
  reclinerPrice: number;
  primePrice: number;
  bookedSeats: string[];
  totalSeats: number;
}

export interface Movie {
  id: string;
  title: string;
  genre: string;
  duration: string;
  rating: string;
  releaseYear: number;
  director: string;
  cast: string[];
  synopsis: string;
  posterUrl: string | null;
  posterAccent: string;
  formats: string[];
  showtimes: Showtime[];
}

export interface SeatInfo {
  id: string;
  row: string;
  number: number;
  tier: 'STANDARD' | 'RECLINER' | 'PRIME';
  price: number;
  isOccupied: boolean;
  isAccessible: boolean;
}

export interface SeatMapResponse {
  showtime: Showtime;
  movie: Omit<Movie, 'showtimes'>;
  seats: SeatInfo[];
  bookingFeePerSeat: number;
}

export interface Booking {
  id: string;
  confirmationCode: string;
  userId: string;
  userName: string;
  userEmail: string;
  showtimeId: string;
  movieId: string;
  movieTitle: string;
  theaterName: string;
  city: string;
  auditorium: string;
  format: string;
  dateLabel: string;
  timeLabel: string;
  seats: string[];
  subtotal: number;
  bookingFee: number;
  totalAmount: number;
  status: 'CONFIRMED' | 'CANCELLED';
  snsMessageId: string;
  snsTopicArn: string;
  createdAt: string;
}

export interface SnsNotification {
  id: string;
  messageId: string;
  topicArn: string;
  bookingId: string;
  userId: string;
  recipientEmail: string;
  subject: string;
  body: string;
  eventType: 'BOOKING_CONFIRMED' | 'BOOKING_CANCELLED';
  sentAt: string;
}

export interface AwsBlueprintFile {
  id: string;
  filename: string;
  title: string;
  summary: string;
  language: string;
  content: string;
}
