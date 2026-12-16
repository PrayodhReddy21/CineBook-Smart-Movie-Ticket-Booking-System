import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import type { AppView } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { NowShowingView } from './components/NowShowingView';
import { ShowtimesView } from './components/ShowtimesView';
import { SeatBookingView } from './components/SeatBookingView';
import { ConfirmationView } from './components/ConfirmationView';
import { MyBookingsView } from './components/MyBookingsView';
import { CloudBlueprintView } from './components/CloudBlueprintView';
import type { Booking, Movie, PublicUser, Showtime, SnsNotification } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('movies');
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [cities, setCities] = useState<string[]>(['Austin', 'Chicago', 'Hyderabad', 'New York', 'San Francisco', 'Seattle']);
  const [genres, setGenres] = useState<string[]>(['Action', 'Animation', 'Drama', 'Mystery', 'Sci-Fi', 'Thriller']);
  const [dates, setDates] = useState<string[]>(['Today', 'Tomorrow', 'Fri Dec 18']);
  const [isLoadingMovies, setIsLoadingMovies] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Hyderabad');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedDate, setSelectedDate] = useState('All');

  const [activeShowtimeId, setActiveShowtimeId] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    booking: Booking;
    notification: SnsNotification;
  } | null>(null);

  const fetchMovies = useCallback(async () => {
    setIsLoadingMovies(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (selectedCity !== 'All') params.set('city', selectedCity);
      if (selectedGenre !== 'All') params.set('genre', selectedGenre);
      if (selectedDate !== 'All') params.set('date', selectedDate);

      const [res, allRes] = await Promise.all([
        fetch(`/api/movies?${params.toString()}`),
        fetch('/api/movies'),
      ]);
      if (res.ok) {
        const data = await res.json();
        setMovies(data.movies || []);
        if (data.filters) {
          if (Array.isArray(data.filters.cities)) setCities(data.filters.cities);
          if (Array.isArray(data.filters.genres)) setGenres(data.filters.genres);
          if (Array.isArray(data.filters.dates)) setDates(data.filters.dates);
        }
      }
      if (allRes.ok) {
        const allData = await allRes.json();
        setAllMovies(allData.movies || []);
      }
    } finally {
      setIsLoadingMovies(false);
    }
  }, [searchQuery, selectedCity, selectedGenre, selectedDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMovies();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchMovies]);

  function handleAuthSuccess(token: string, authenticatedUser: PublicUser) {
    setAuthToken(token);
    setUser(authenticatedUser);
  }

  function handleSignOut() {
    setAuthToken(null);
    setUser(null);
    if (activeView === 'bookings') {
      setActiveView('movies');
    }
  }

  function handleSelectShowtime(showtime: Showtime) {
    setActiveShowtimeId(showtime.id);
    setActiveView('seat-map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleBookingConfirmed(booking: Booking, notification: SnsNotification) {
    setConfirmedReceipt({ booking, notification });
    setActiveView('confirmation');
    fetchMovies();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNavigate(view: AppView) {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#111827]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {activeView === 'movies' && (
          <NowShowingView
            movies={movies}
            cities={cities}
            genres={genres}
            dates={dates}
            searchQuery={searchQuery}
            selectedCity={selectedCity}
            selectedGenre={selectedGenre}
            selectedDate={selectedDate}
            isLoading={isLoadingMovies}
            onSearchChange={setSearchQuery}
            onCityChange={setSelectedCity}
            onGenreChange={setSelectedGenre}
            onDateChange={setSelectedDate}
            onSelectShowtime={handleSelectShowtime}
            onExploreShowtimes={() => handleNavigate('showtimes')}
          />
        )}

        {activeView === 'showtimes' && (
          <ShowtimesView
            movies={allMovies.length > 0 ? allMovies : movies}
            cities={cities}
            onSelectShowtime={handleSelectShowtime}
          />
        )}

        {activeView === 'seat-map' && activeShowtimeId && (
          <SeatBookingView
            showtimeId={activeShowtimeId}
            user={user}
            authToken={authToken}
            onBack={() => handleNavigate('movies')}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onBookingConfirmed={handleBookingConfirmed}
          />
        )}

        {activeView === 'confirmation' && confirmedReceipt && (
          <ConfirmationView
            booking={confirmedReceipt.booking}
            notification={confirmedReceipt.notification}
            onViewBookings={() => handleNavigate('bookings')}
            onBrowseMovies={() => handleNavigate('movies')}
          />
        )}

        {activeView === 'bookings' && (
          <MyBookingsView
            user={user}
            authToken={authToken}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onBrowseMovies={() => handleNavigate('movies')}
          />
        )}

        {activeView === 'blueprint' && <CloudBlueprintView />}
      </main>

      <footer className="bg-white border-t border-zinc-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 Movie Magic. Cloud Cinema Ticketing.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('movies')}
              className="hover:text-zinc-900 transition-colors"
            >
              Now Showing
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('showtimes')}
              className="hover:text-zinc-900 transition-colors"
            >
              Showtimes
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('bookings')}
              className="hover:text-zinc-900 transition-colors"
            >
              My Tickets
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('blueprint')}
              className="hover:text-zinc-900 transition-colors"
            >
              AWS Blueprint
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        cities={cities}
      />
    </div>
  );
}
