const MS_DAY = 86400000;

export const toUtc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (iso: string, n: number) => toIso(toUtc(iso) + n * MS_DAY);

export const weekdayIndex = (iso: string) => (new Date(toUtc(iso)).getUTCDay() + 6) % 7;

export const startOfWeek = (iso: string) => addDays(iso, -weekdayIndex(iso));

export const daysBetween = (a: string, b: string) => Math.round((toUtc(b) - toUtc(a)) / MS_DAY);

export const localTodayIso = () => {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${m}-${d}`;
};

export const dayOfMonth = (iso: string) => Number(iso.slice(8, 10));
export const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1;
export const yearOf = (iso: string) => Number(iso.slice(0, 4));

export const isoCompact = (iso: string) => iso.replaceAll('-', '');
