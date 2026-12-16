import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Mail,
  Ticket,
  AlertCircle,
  Lock,
} from 'lucide-react';
import type { Booking, PublicUser, SnsNotification } from '../types';

interface MyBookingsViewProps {
  user: PublicUser | null;
  authToken: string | null;
  onOpenAuth: () => void;
  onBrowseMovies: () => void;
}

export function MyBookingsView({
  user,
  authToken,
  onOpenAuth,
  onBrowseMovies,
}: MyBookingsViewProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<SnsNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [expandedEmailId, setExpandedEmailId] = useState<string | null>(null);

  async function fetchMyBookings() {
    if (!authToken) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/bookings/me', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load your bookings.');
        setIsLoading(false);
        return;
      }
      setBookings(data.bookings || []);
      setNotifications(data.notifications || []);
    } catch {
      setError('Unable to reach server to load tickets.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (user && authToken) {
      fetchMyBookings();
    } else {
      setBookings([]);
      setNotifications([]);
    }
  }, [user, authToken]);

  async function handleCancelBooking(bookingId: string) {
    if (!authToken) return;
    setCancellingId(bookingId);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to cancel reservation.');
        setCancellingId(null);
        return;
      }
      setConfirmCancelId(null);
      await fetchMyBookings();
    } catch {
      setError('Network error while cancelling reservation.');
    } finally {
      setCancellingId(null);
    }
  }

  if (!user) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-4">
          <div className="w-11 h-11 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center mx-auto text-zinc-700">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-zinc-900">
            Sign in to view your tickets
          </h1>
          <p className="text-sm text-zinc-600 max-w-md mx-auto">
            Access your confirmed cinema passes, inspect Amazon SNS email receipts, or cancel upcoming bookings to release seats.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] rounded-lg transition-colors"
            >
              Sign In or Register
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-zinc-900">
            My Tickets & Email Receipts
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Signed in as <span className="font-medium text-zinc-900">{user.name}</span> ({user.email})
          </p>
        </div>

        <button
          type="button"
          onClick={onBrowseMovies}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] rounded-lg transition-colors self-start sm:self-auto"
        >
          Book Another Movie
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center text-sm text-zinc-500">
          Loading your reservations...
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-4">
          <Ticket className="w-8 h-8 text-zinc-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-zinc-900">
            No bookings yet
          </h2>
          <p className="text-sm text-zinc-600 max-w-md mx-auto">
            Choose a movie and pick your auditorium seats to generate your first digital ticket and email confirmation.
          </p>
          <button
            type="button"
            onClick={onBrowseMovies}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] rounded-lg transition-colors"
          >
            Browse Now Showing
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const relatedEmails = notifications.filter((n) => n.bookingId === booking.id);
            const isEmailExpanded = expandedEmailId === booking.id;
            const isConfirmingCancel = confirmCancelId === booking.id;

            return (
              <article
                key={booking.id}
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden"
              >
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        {booking.status === 'CONFIRMED' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span className="text-emerald-800">Confirmed</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-zinc-500" />
                            <span className="text-zinc-600">Cancelled</span>
                          </>
                        )}
                      </span>
                      <span aria-hidden="true" className="text-zinc-300">·</span>
                      <span className="font-mono font-semibold text-zinc-900">
                        {booking.confirmationCode}
                      </span>
                      <span aria-hidden="true" className="text-zinc-300">·</span>
                      <span className="text-zinc-500">{booking.format}</span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-zinc-900">
                      {booking.movieTitle}
                    </h2>

                    <div className="text-sm text-zinc-600 space-y-0.5">
                      <p>
                        {booking.theaterName} · {booking.city} ({booking.auditorium})
                      </p>
                      <p className="font-mono text-xs text-zinc-700 tabular-nums">
                        {booking.dateLabel} at {booking.timeLabel} · Seats: {booking.seats.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3 shrink-0">
                    <div className="font-mono text-lg font-bold text-zinc-900 tabular-nums">
                      ${booking.totalAmount.toFixed(2)}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {relatedEmails.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEmailId(isEmailExpanded ? null : booking.id)
                          }
                          className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors inline-flex items-center gap-1.5"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{isEmailExpanded ? 'Hide Email' : 'Email Receipt'}</span>
                        </button>
                      )}

                      {booking.status === 'CONFIRMED' && (
                        isConfirmingCancel ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={cancellingId === booking.id}
                              onClick={() => handleCancelBooking(booking.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                            >
                              {cancellingId === booking.id ? 'Cancelling...' : 'Confirm Cancel'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(booking.id)}
                            className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
                          >
                            Cancel Booking
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {isEmailExpanded && relatedEmails.length > 0 && (
                  <div className="border-t border-zinc-200 bg-zinc-50 p-6 space-y-4">
                    {relatedEmails.map((email) => (
                      <div key={email.id} className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-zinc-900">{email.subject}</span>
                          <span className="font-mono text-zinc-500">
                            SNS Msg: {email.messageId.slice(0, 14)}...
                          </span>
                        </div>
                        <pre className="p-4 bg-white border border-zinc-200 rounded-lg text-xs font-mono text-zinc-700 whitespace-pre-wrap leading-relaxed">
                          {email.body}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
