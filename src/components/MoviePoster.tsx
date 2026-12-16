import { useState } from 'react';
import { Film } from 'lucide-react';

interface MoviePosterProps {
  title: string;
  genre: string;
  director: string;
  releaseYear: number;
  posterUrl: string | null;
  accentColor: string;
  className?: string;
}

export function MoviePoster({
  title,
  genre,
  director,
  releaseYear,
  posterUrl,
  accentColor,
  className = '',
}: MoviePosterProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (posterUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
        <img
          src={posterUrl}
          alt={`${title} theatrical poster`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Bespoke editorial geometric poster for typographic slot or resilient image fallback
  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-6 text-white ${className}`}
      style={{
        background: `linear-gradient(160deg, #11141C 0%, ${accentColor} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 240 320"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
      >
        <circle cx="120" cy="140" r="88" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="140" r="56" fill="none" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4" />
        <line x1="24" y1="140" x2="216" y2="140" stroke="currentColor" strokeWidth="0.75" />
        <line x1="120" y1="32" x2="120" y2="248" stroke="currentColor" strokeWidth="0.75" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs tracking-wider text-white/75">
        <span>{genre}</span>
        <span className="font-mono tabular-nums">{releaseYear}</span>
      </div>

      <div className="relative z-10 my-auto text-center px-2">
        <Film className="w-7 h-7 mx-auto mb-3 text-white/80" aria-hidden="true" />
        <p className="font-display text-2xl font-bold tracking-tight leading-tight text-balance">
          {title}
        </p>
      </div>

      <div className="relative z-10 border-t border-white/20 pt-3 flex items-center justify-between text-xs text-white/75">
        <span>A Film by {director}</span>
        <span>Feature</span>
      </div>
    </div>
  );
}
