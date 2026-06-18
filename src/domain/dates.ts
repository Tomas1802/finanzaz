/** Today as an ISO date (yyyy-mm-dd), stable against timezone day-shift. */
export function today(): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return isoDate(d);
}

export function isoDate(d: Date): string {
  const year = d.getFullYear();
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Monday on or before the given date (start of its week). */
export function mostRecentMonday(from = new Date()): Date {
  const d = new Date(from);
  const daysSinceMonday = (d.getDay() + 6) % 7; // Sun=0 -> 6, Mon=1 -> 0
  d.setDate(d.getDate() - daysSinceMonday);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00`).getTime();
  const b = new Date(`${toIso}T00:00:00`).getTime();
  return Math.floor((b - a) / 86_400_000);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatRange(fromIso: string, toIso: string): string {
  return `${formatDate(fromIso)} – ${formatDate(toIso)}`;
}
