export function getBookInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'BG';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function formatReadingTime(pageCount?: number | null): string {
  if (!pageCount || pageCount <= 0) return '—';
  const totalMinutes = Math.max(15, Math.round(pageCount * 1.5));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `~${mins} mins`;
  if (mins === 0) return `~${hours} ${hours === 1 ? 'hr' : 'hrs'}`;
  return `~${hours} ${hours === 1 ? 'hr' : 'hrs'} ${mins} mins`;
}
