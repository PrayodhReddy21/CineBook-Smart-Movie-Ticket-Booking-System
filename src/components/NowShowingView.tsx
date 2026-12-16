import { MapPin, Search, ArrowRight, Calendar } from 'lucide-react';
import type { Movie, Showtime } from '../types';
import { MoviePoster } from './MoviePoster';

interface NowShowingViewProps {
  movies: Movie[];
  cities: string[];
  genres: string[];
  dates: string[];
  searchQuery: string;
  selectedCity: string;
  selectedGenre: string;
  selectedDate: string;
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onGenreChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onSelectShowtime: (showtime: Showtime) => void;
  onExploreShowtimes: () => void;
}

export function NowShowingView({
  movies,
  cities,
  genres,
  dates,
  searchQuery,
  selectedCity,
  selectedGenre,
  selectedDate,
  isLoading,
  onSearchChange,
  onCityChange,
  onGenreChange,
  onDateChange,
  onSelectShowtime,
  onExploreShowtimes,
}: NowShowingViewProps) {
  function scrollToCatalog() {
    const el = document.getElementById('now-showing-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Split Showcase */}
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-3">
                  {cities.length} Cities · IMAX Laser & Dolby Atmos · Live Seat Maps
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-zinc-900 leading-[1.12] text-balance">
                  Cinema tickets, reserved with precision.
                </h1>
                <p className="mt-4 text-base text-zinc-600 leading-relaxed max-w-md">
                  Search screenings by city or genre, inspect live auditorium seat availability, and receive instant confirmation in your inbox.
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>Browse Movies</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onExploreShowtimes}
                    className="px-5 py-2.5 text-sm font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Full Showtime Schedule
                  </button>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center gap-3 text-xs text-zinc-500">
                  <span>Quick filter by city:</span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {cities.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          onCityChange(city);
                          scrollToCatalog();
                        }}
                        className={`font-medium transition-colors whitespace-nowrap ${
                          selectedCity === city
                            ? 'text-[#C81E32] underline underline-offset-4'
                            : 'text-zinc-700 hover:text-zinc-900'
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-200">
                <img
                  src="/src/assets/images/hero_cinema_auditorium_1797438221052.jpg"
                  alt="Movie Magic flagship auditorium with velvet tiered seating"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-zinc-300 mb-1">
                      {movies[0]?.showtimes[0]
                        ? `Featured Auditorium · ${movies[0].showtimes[0].theaterName} (${movies[0].showtimes[0].city})`
                        : 'Featured Auditorium · Movie Magic Flagship'}
                    </p>
                    <p className="font-display text-xl font-semibold">
                      {movies[0]?.showtimes[0]
                        ? `${movies[0].title} — ${movies[0].showtimes[0].dateLabel} at ${movies[0].showtimes[0].timeLabel}`
                        : 'Select a screening below to reserve seats'}
                    </p>
                  </div>
                  {movies[0]?.showtimes[0] && (
                    <button
                      type="button"
                      onClick={() => onSelectShowtime(movies[0].showtimes[0])}
                      className="px-4 py-2 text-xs font-semibold text-zinc-900 bg-white hover:bg-zinc-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      Select Seats
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Filter Bar & Movie Grid */}
      <section id="now-showing-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by movie title, director, cast, or theater..."
                aria-label="Search movies"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C81E32] focus:border-transparent"
              />
            </div>

            <div className="md:col-span-3 relative">
              <MapPin className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                aria-label="Filter by city"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C81E32] focus:border-transparent"
              >
                <option value="All">All Cities</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 relative">
              <Calendar className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                aria-label="Filter by date"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C81E32] focus:border-transparent"
              >
                <option value="All">All Dates</option>
                {dates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['All', ...genres].map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => onGenreChange(genre)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold text-zinc-900">
            {selectedCity !== 'All' ? `Now Showing in ${selectedCity}` : 'Now Showing'}
          </h2>
          <p className="text-sm text-zinc-500 tabular-nums">
            {movies.length} {movies.length === 1 ? 'film' : 'films'} available
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-zinc-200 rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-[3/4] bg-zinc-200" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-28 bg-zinc-200 rounded" />
                  <div className="h-5 w-48 bg-zinc-200 rounded" />
                  <div className="h-4 w-full bg-zinc-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
            <h3 className="font-display text-lg font-semibold text-zinc-900">
              No screenings match your filters
            </h3>
            <p className="mt-2 text-sm text-zinc-600 max-w-md mx-auto">
              Try clearing your search query or switching to All Cities and All Genres to view every available showtime.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCityChange('All');
                onGenreChange('All');
                onDateChange('All');
              }}
              className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] rounded-lg transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {movies.map((movie) => (
              <article
                key={movie.id}
                className="group bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <MoviePoster
                  title={movie.title}
                  genre={movie.genre}
                  director={movie.director}
                  releaseYear={movie.releaseYear}
                  posterUrl={movie.posterUrl}
                  accentColor={movie.posterAccent}
                  className="aspect-[3/4] w-full"
                />

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span>{movie.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{movie.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span>{movie.rating}</span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold text-zinc-900 leading-snug">
                      {movie.title}
                    </h3>

                    <p className="mt-1 text-xs text-zinc-500">
                      Directed by {movie.director}
                    </p>

                    <p className="mt-3 text-sm text-zinc-600 line-clamp-2 leading-relaxed">
                      {movie.synopsis}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-100 space-y-2.5">
                    <p className="text-xs font-medium text-zinc-500">
                      Select a showtime to pick seats
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {movie.showtimes.slice(0, 3).map((st) => {
                        const openSeats = st.totalSeats - st.bookedSeats.length;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => onSelectShowtime(st)}
                            className="w-full px-3 py-2 text-left bg-zinc-50 hover:bg-zinc-900 hover:text-white border border-zinc-200 hover:border-zinc-900 rounded-lg transition-colors flex items-center justify-between gap-3 group/btn"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">
                                {st.city} · {st.theaterName}
                              </div>
                              <div className="text-[11px] text-zinc-500 group-hover/btn:text-zinc-300 truncate">
                                {st.dateLabel} · {st.format}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono text-xs font-semibold tabular-nums">
                                {st.timeLabel}
                              </div>
                              <div className="text-[11px] text-zinc-500 group-hover/btn:text-zinc-300 tabular-nums">
                                {openSeats} open
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
