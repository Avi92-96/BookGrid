import { useState } from 'react';
import { getBookInitials } from '../utils/bookTheme';

interface BookCoverProps {
  title: string;
  author: string;
  coverImageUrl?: string | null;
  className?: string;
  compact?: boolean;
  thumbnail?: boolean;
}

export function BookCover({
  title,
  author,
  coverImageUrl,
  className = '',
  compact = false,
  thumbnail = false,
}: BookCoverProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const trimmedUrl = coverImageUrl?.trim() ?? '';
  const showFallback = !trimmedUrl || failedUrl === trimmedUrl;

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-[#07112B] via-[#10255E] to-[#1D4ED8] shadow-inner dark:border-white/10 ${className}`}
    >
      {!showFallback ? (
        <img
          src={trimmedUrl}
          alt={`${title} book cover`}
          loading="lazy"
          onError={() => setFailedUrl(trimmedUrl)}
          onLoad={(event) => {
            if (event.currentTarget.naturalWidth < 10) {
              setFailedUrl(trimmedUrl);
            }
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : thumbnail ? (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top_right,rgba(96,165,250,0.28),transparent_65%)] text-[11px] font-bold tracking-wider text-blue-100">
          {getBookInitials(title)}
        </div>
      ) : (
        <div className="flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(96,165,250,0.28),transparent_60%)] p-4 text-white">
          <div className="h-1 w-8 rounded-full bg-blue-400/70" />
          <div>
            <p
              className={`font-bold leading-snug tracking-tight text-white ${
                compact ? 'line-clamp-3 text-sm' : 'line-clamp-4 text-lg'
              }`}
            >
              {title}
            </p>
            <p className="mt-1.5 line-clamp-1 text-xs font-medium text-blue-200/90">
              {author}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-white/15 pt-2 text-[10px] font-semibold uppercase tracking-widest text-blue-200/75">
            <span>BookGrid</span>
            <span>Edition</span>
          </div>
        </div>
      )}
    </div>
  );
}
