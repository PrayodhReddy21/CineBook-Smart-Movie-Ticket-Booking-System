import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  X,
  Accessibility,
  AlertCircle,
  Mail,
  Lock,
} from 'lucide-react';
import type { Booking, PublicUser, SeatInfo, SeatMapResponse, SnsNotification } from '../types';

interface SeatBookingViewProps {
  showtimeId: string;
  user: PublicUser | null;
  authToken: string | null;
  onBack: () => void;
  onOpenAuth: () => void;
  onBookingConfirmed: (booking: Booking, notification: SnsNotification) => void;
}

export function SeatBookingView({
  showtimeId,
  user,
  authToken,
  onBack,
  onOpenAuth,
  onBookingConfirmed,
}: SeatBookingViewProps) {
  const [seatData, setSeatData] = useState<SeatMapResponse | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notificationEmail, setNotificationEmail] = useState<string>(user?.email || '');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email && !notificationEmail) {
      setNotificationEmail(user.email);
    }
  }, [user, notificationEmail]);

  async function loadSeatMap() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/showtimes/${encodeURIComponent(showtimeId)}/seats`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load seat map.');
        setIsLoading(false);
        return;
      }
      setSeatData(data);
    } catch {
      setError('Unable to fetch live seat availability.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    setSelectedIds([]);
    loadSeatMap();
  }, [showtimeId]);

  function toggleSeat(seat: SeatInfo) {
    if (seat.isOccupied) return;
    setError(null);
    setSelectedIds((prev) => {
      if (prev.includes(seat.id)) {
        return prev.filter((id) => id !== seat.id);
      }
      if (prev.length >= 8) {
        setError('Maximum 8 seats allowed per reservation.');
        return prev;
      }
      return [...prev, seat.id];
    });
  }

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !authToken) {
      onOpenAuth();
      return;
    }
    if (selectedIds.length === 0) {
      setError('Select at least one available seat to continue.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          showtimeId,
          seats: selectedIds,
          notificationEmail: notificationEmail.trim() || user.email,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Booking failed. Please try again.');
        if (res.status === 409) {
          // Refresh seat map so newly taken seats appear immediately
          await loadSeatMap();
          setSelectedIds((prev) =>
            prev.filter((id) => !(Array.isArray(data.conflicts) && data.conflicts.includes(id)))
          );
        }
        setIsSubmitting(false);
        return;
      }

      onBookingConfirmed(data.booking, data.notification);
    } catch {
      setError('Network error while confirming reservation.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center text-sm text-zinc-500">
          Loading live auditorium seat map...
        </div>
      </section>
    );
  }

  if (!seatData) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Movies</span>
        </button>
        <div className="bg-white border border-zinc-200 rounded-xl p-8 text-sm text-red-700">
          {error || 'Showtime unavailable.'}
        </div>
      </section>
    );
  }

  const { showtime, movie, seats, bookingFeePerSeat } = seatData;
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const selectedSeatObjects = seats.filter((s) => selectedIds.includes(s.id));
  const subtotal = selectedSeatObjects.reduce((sum, s) => sum + s.price, 0);
  const bookingFee = selectedSeatObjects.length * bookingFeePerSeat;
  const totalAmount = subtotal + bookingFee;
  const openCount = seats.filter((s) => !s.isOccupied).length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Now Showing</span>
        </button>

        <div className="text-xs text-zinc-500 tabular-nums">
          {openCount} of {showtime.totalSeats} seats currently available
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Auditorium Stage */}
        <div className="lg:col-span-7 bg-[#0F1117] text-white rounded-xl border border-zinc-800 p-6 sm:p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto w-4/5 h-2 rounded-full bg-gradient-to-r from-zinc-700 via-zinc-300 to-zinc-700 shadow-[0_8px_24px_rgba(255,255,255,0.22)]" />
            <p className="mt-3 text-[11px] tracking-widest uppercase text-zinc-400">
              Screen · {showtime.auditorium} · {showtime.format}
            </p>
          </div>

          <div className="space-y-3 overflow-x-auto pb-2">
            {rows.map((rowLabel) => {
              const rowSeats = seats.filter((s) => s.row === rowLabel);
              const leftGroup = rowSeats.slice(0, 5);
              const rightGroup = rowSeats.slice(5, 10);

              return (
                <div key={rowLabel} className="flex items-center justify-center gap-3 min-w-[440px]">
                  <span className="w-5 text-xs font-mono text-zinc-400 text-right shrink-0">
                    {rowLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {leftGroup.map((seat) => (
                      <SeatButton
                        key={seat.id}
                        seat={seat}
                        isSelected={selectedIds.includes(seat.id)}
                        onToggle={toggleSeat}
                      />
                    ))}
                  </div>

                  <div className="w-6 shrink-0" aria-hidden="true" />

                  <div className="flex items-center gap-1.5">
                    {rightGroup.map((seat) => (
                      <SeatButton
                        key={seat.id}
                        seat={seat}
                        isSelected={selectedIds.includes(seat.id)}
                        onToggle={toggleSeat}
                      />
                    ))}
                  </div>

                  <span className="w-5 text-xs font-mono text-zinc-400 text-left shrink-0">
                    {rowLabel}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Non-hue-only Legend */}
          <div className="mt-8 pt-6 border-t border-zinc-800 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#232733] border border-[#3E4559] inline-block shrink-0" />
              <span>Standard (${showtime.standardPrice.toFixed(2)})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#2C2434] border border-[#6E5685] inline-block shrink-0" />
              <span>Recliner (${showtime.reclinerPrice.toFixed(2)})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#2A241E] border border-[#927042] inline-block shrink-0" />
              <span>Prime (${showtime.primePrice.toFixed(2)})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#C81E32] text-white inline-flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#161922] border border-zinc-800 text-zinc-600 inline-flex items-center justify-center shrink-0">
                <X className="w-3.5 h-3.5" />
              </span>
              <span>Occupied</span>
            </div>
          </div>
        </div>

        {/* Right: Contiguous Checkout Summary */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-6">
          <div>
            <p className="text-xs text-zinc-500">
              {movie.genre} · {movie.duration} · {movie.rating}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-zinc-900">
              {movie.title}
            </h1>
            <div className="mt-3 text-sm text-zinc-700 space-y-1">
              <p className="font-medium">
                {showtime.theaterName} — {showtime.city}
              </p>
              <p className="text-xs text-zinc-500">
                {showtime.theaterAddress}
              </p>
              <p className="text-xs font-mono text-zinc-700 pt-1 tabular-nums">
                {showtime.dateLabel} · {showtime.timeLabel} · {showtime.auditorium}
              </p>
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
              <span>Selected Seats</span>
              <span className="tabular-nums">{selectedSeatObjects.length} / 8 max</span>
            </div>

            {selectedSeatObjects.length === 0 ? (
              <p className="text-sm text-zinc-500 py-2">
                Click any available seat on the auditorium map to add it to your reservation.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedSeatObjects.map((seat) => (
                  <div
                    key={seat.id}
                    className="flex items-center justify-between px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-semibold text-zinc-900">{seat.id}</span>
                      <span className="text-xs text-zinc-500">
                        {seat.tier === 'PRIME'
                          ? 'Prime Row'
                          : seat.tier === 'RECLINER'
                            ? 'VIP Recliner'
                            : 'Standard'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-medium text-zinc-900 tabular-nums">
                        ${seat.price.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSeat(seat)}
                        aria-label={`Remove seat ${seat.id}`}
                        className="text-zinc-400 hover:text-zinc-900 p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-zinc-200 pt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between text-zinc-600">
              <span>Tickets Subtotal</span>
              <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-600">
              <span>Booking & SNS Dispatch Fee</span>
              <span className="font-mono tabular-nums">${bookingFee.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-zinc-900 pt-2 border-t border-zinc-100">
              <span>Total</span>
              <span className="font-mono tabular-nums">${totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleConfirmBooking} className="space-y-4 border-t border-zinc-200 pt-5">
            {user ? (
              <div>
                <label htmlFor="confirm-email" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Confirmation Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="confirm-email"
                    type="email"
                    required
                    value={notificationEmail}
                    onChange={(e) => setNotificationEmail(e.target.value)}
                    placeholder={user.email}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C81E32]"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  Your digital pass and booking receipt will be dispatched to this email.
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 flex items-start gap-3">
                <Lock className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-700 space-y-1">
                  <p className="font-semibold text-zinc-900">Sign in required to reserve seats</p>
                  <p>Your selected seats will stay highlighted while you sign in or register.</p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || (Boolean(user) && selectedIds.length === 0)}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] disabled:bg-zinc-300 rounded-lg transition-colors"
            >
              {!user
                ? 'Sign In to Confirm Seats'
                : isSubmitting
                  ? 'Confirming Reservation...'
                  : `Confirm & Book (${selectedIds.length} ${selectedIds.length === 1 ? 'Seat' : 'Seats'})`}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

interface SeatButtonProps {
  seat: SeatInfo;
  isSelected: boolean;
  onToggle: (seat: SeatInfo) => void;
}

function SeatButton({ seat, isSelected, onToggle }: SeatButtonProps) {
  let styleClass =
    'bg-[#232733] border-[#3E4559] text-zinc-200 hover:border-white hover:bg-[#2E3446]';
  if (seat.tier === 'RECLINER') {
    styleClass =
      'bg-[#2C2434] border-[#6E5685] text-zinc-100 hover:border-white hover:bg-[#3A2F45]';
  } else if (seat.tier === 'PRIME') {
    styleClass =
      'bg-[#2A241E] border-[#927042] text-amber-100 hover:border-white hover:bg-[#3B3126]';
  }

  if (seat.isOccupied) {
    styleClass = 'bg-[#161922] border-zinc-800 text-zinc-600 cursor-not-allowed';
  } else if (isSelected) {
    styleClass = 'bg-[#C81E32] border-[#F43F5E] text-white shadow-sm';
  }

  return (
    <button
      type="button"
      disabled={seat.isOccupied}
      onClick={() => onToggle(seat)}
      title={`Seat ${seat.id} · ${seat.tier} · $${seat.price.toFixed(2)}${seat.isOccupied ? ' (Occupied)' : ''}`}
      aria-label={`Seat ${seat.id}, ${seat.tier}, $${seat.price.toFixed(2)}, ${
        seat.isOccupied ? 'Occupied' : isSelected ? 'Selected' : 'Available'
      }`}
      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md border text-[11px] font-mono font-medium transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${styleClass}`}
    >
      {seat.isOccupied ? (
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      ) : isSelected ? (
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
      ) : seat.isAccessible ? (
        <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <span>{seat.number}</span>
      )}
    </button>
  );
}
