import { CheckCircle2, Mail, ArrowRight, Ticket } from 'lucide-react';
import type { Booking, SnsNotification } from '../types';

interface ConfirmationViewProps {
  booking: Booking;
  notification: SnsNotification;
  onViewBookings: () => void;
  onBrowseMovies: () => void;
}

export function ConfirmationView({
  booking,
  notification,
  onViewBookings,
  onBrowseMovies,
}: ConfirmationViewProps) {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-zinc-900">
              Booking Confirmed
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Reservation <span className="font-mono font-semibold text-zinc-900">{booking.confirmationCode}</span> is locked in, and an email confirmation was dispatched to{' '}
              <span className="font-medium text-zinc-900">{booking.userEmail}</span>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onViewBookings}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] rounded-lg transition-colors whitespace-nowrap"
          >
            View My Tickets
          </button>
          <button
            type="button"
            onClick={onBrowseMovies}
            className="px-4 py-2 text-xs font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap"
          >
            Browse More Films
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Digital Ticket Pass */}
        <div className="lg:col-span-5 bg-[#0F1117] text-white rounded-xl border border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-dashed border-zinc-700 space-y-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#F43F5E]" />
                <span>Admit {booking.seats.length}</span>
              </span>
              <span className="font-mono">{booking.confirmationCode}</span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {booking.movieTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-300">
                {booking.theaterName} · {booking.city}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
              <div>
                <p className="text-zinc-400">Date & Time</p>
                <p className="mt-0.5 font-mono font-semibold text-white tabular-nums">
                  {booking.dateLabel} · {booking.timeLabel}
                </p>
              </div>
              <div>
                <p className="text-zinc-400">Auditorium</p>
                <p className="mt-0.5 font-medium text-white">
                  {booking.auditorium}
                </p>
              </div>
              <div>
                <p className="text-zinc-400">Seats</p>
                <p className="mt-0.5 font-mono font-semibold text-white">
                  {booking.seats.join(', ')}
                </p>
              </div>
              <div>
                <p className="text-zinc-400">Total Paid</p>
                <p className="mt-0.5 font-mono font-semibold text-white tabular-nums">
                  ${booking.totalAmount.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 flex items-center justify-between gap-4 bg-[#141720]">
            <div className="text-xs text-zinc-400 space-y-1">
              <p className="text-zinc-200 font-medium">Digital Check-In Pass</p>
              <p>Present code {booking.confirmationCode} at lobby scanner.</p>
            </div>
            {/* Deterministic geometric pass matrix */}
            <TicketBarcode code={booking.confirmationCode} />
          </div>
        </div>

        {/* Amazon SNS Email Confirmation Preview */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-zinc-600" />
              <h3 className="font-display text-sm font-semibold text-zinc-900">
                Email Confirmation Preview (Amazon SNS Dispatch)
              </h3>
            </div>
            <span className="text-xs font-mono text-zinc-500">
              Delivered
            </span>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-b border-zinc-100 pb-4">
              <div>
                <span className="text-zinc-500">To: </span>
                <span className="font-medium text-zinc-900">{notification.recipientEmail}</span>
              </div>
              <div>
                <span className="text-zinc-500">Message ID: </span>
                <span className="font-mono text-zinc-700">{notification.messageId.slice(0, 18)}...</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-zinc-500">Subject: </span>
                <span className="font-semibold text-zinc-900">{notification.subject}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-zinc-500">SNS Topic ARN: </span>
                <span className="font-mono text-[11px] text-zinc-600 break-all">
                  {notification.topicArn}
                </span>
              </div>
            </div>

            <pre className="p-4 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-mono text-zinc-800 whitespace-pre-wrap leading-relaxed">
              {notification.body}
            </pre>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onViewBookings}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E32] hover:underline"
              >
                <span>Open All Reservations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TicketBarcode({ code }: { code: string }) {
  const seed = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cells = Array.from({ length: 25 }, (_, i) => ((seed * (i + 7)) % 11) > 4);

  return (
    <div
      aria-hidden="true"
      className="w-16 h-16 p-1.5 bg-white rounded-md grid grid-cols-5 gap-0.5 shrink-0"
    >
      {cells.map((filled, idx) => (
        <span
          key={idx}
          className={filled ? 'bg-zinc-900 rounded-[1px]' : 'bg-white'}
        />
      ))}
    </div>
  );
}
