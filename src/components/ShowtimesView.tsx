import { useState } from 'react';
import { MapPin, Clock, Armchair } from 'lucide-react';
import type { Movie, Showtime } from '../types';

interface ShowtimesViewProps {
  movies: Movie[];
  cities: string[];
  onSelectShowtime: (showtime: Showtime) => void;
}

export function ShowtimesView({ movies, cities, onSelectShowtime }: ShowtimesViewProps) {
  const [cityFilter, setCityFilter] = useState<string>('Hyderabad');
  const [dateFilter, setDateFilter] = useState<string>('All');

  const rows: { movie: Movie; showtime: Showtime }[] = [];
  for (const movie of movies) {
    for (const showtime of movie.showtimes) {
      if (cityFilter !== 'All' && showtime.city !== cityFilter) continue;
      if (dateFilter !== 'All' && showtime.dateLabel !== dateFilter) continue;
      rows.push({ movie, showtime });
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-zinc-900">
            Theater Showtimes & Seat Availability
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Compare live auditorium capacities across cities and jump directly into seat selection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
            {['All', ...cities].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setCityFilter(city)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  cityFilter === city ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter schedule by date"
            className="px-3.5 py-2 text-xs font-medium bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C81E32]"
          >
            <option value="All">All Dates</option>
            <option value="Today">Today</option>
            <option value="Tomorrow">Tomorrow</option>
            <option value="Fri Dec 18">Fri Dec 18</option>
          </select>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-zinc-900">
            No showtimes found for this selection
          </p>
          <p className="mt-1 text-sm text-zinc-600">
            Switch cities or select All Dates to view more screenings.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                  <th className="py-3.5 px-5">Film</th>
                  <th className="py-3.5 px-5">City & Venue</th>
                  <th className="py-3.5 px-5">Date & Time</th>
                  <th className="py-3.5 px-5">Format</th>
                  <th className="py-3.5 px-5">Availability</th>
                  <th className="py-3.5 px-5 text-right">From</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {rows.map(({ movie, showtime }) => {
                  const openSeats = showtime.totalSeats - showtime.bookedSeats.length;
                  const lowAvailability = openSeats <= 12;
                  return (
                    <tr key={showtime.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-semibold text-zinc-900">{movie.title}</div>
                        <div className="text-xs text-zinc-500">
                          {movie.genre} · {movie.duration} · {movie.rating}
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-medium text-zinc-900 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{showtime.theaterName}</span>
                        </div>
                        <div className="text-xs text-zinc-500 pl-5">
                          {showtime.city} · {showtime.auditorium}
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-mono text-xs font-semibold text-zinc-900 tabular-nums flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{showtime.timeLabel}</span>
                        </div>
                        <div className="text-xs text-zinc-500 pl-5">{showtime.dateLabel}</div>
                      </td>
                      <td className="py-4 px-5 text-xs font-medium text-zinc-700">
                        {showtime.format}
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-1.5 text-xs font-medium tabular-nums">
                          <Armchair
                            className={`w-3.5 h-3.5 shrink-0 ${
                              lowAvailability ? 'text-amber-600' : 'text-emerald-700'
                            }`}
                          />
                          <span className={lowAvailability ? 'text-amber-700' : 'text-zinc-700'}>
                            {openSeats} / {showtime.totalSeats} seats open
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-right font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                        ${showtime.standardPrice.toFixed(2)}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectShowtime(showtime)}
                          disabled={openSeats === 0}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] disabled:bg-zinc-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          {openSeats === 0 ? 'Sold Out' : 'Select Seats'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
