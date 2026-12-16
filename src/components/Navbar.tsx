import type { PublicUser } from '../types';

export type AppView = 'movies' | 'showtimes' | 'bookings' | 'blueprint' | 'seat-map' | 'confirmation';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: PublicUser | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function Navbar({ activeView, onNavigate, user, onOpenAuth, onSignOut }: NavbarProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'movies', label: 'Now Showing' },
    { id: 'showtimes', label: 'Showtimes' },
    { id: 'bookings', label: 'My Tickets' },
    { id: 'blueprint', label: 'Cloud Blueprint' },
  ];

  const isMoviesActive = activeView === 'movies' || activeView === 'seat-map' || activeView === 'confirmation';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('movies')}
          className="font-display text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E32] rounded-sm"
        >
          Movie Magic
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active = item.id === 'movies' ? isMoviesActive : activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E32] ${
                  active
                    ? 'border-[#C81E32] text-zinc-900'
                    : 'border-transparent text-zinc-600 hover:text-zinc-900 hover:border-zinc-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-xs font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E32]"
            >
              {user.name.split(' ')[0]} · Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C81E32]"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        className="md:hidden border-t border-zinc-100 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const active = item.id === 'movies' ? isMoviesActive : activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                active ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
