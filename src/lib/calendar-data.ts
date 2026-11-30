import dayIndexJson from '@/data/day-index.json';
import monthIndexJson from '@/data/month-index.json';
import templesJson from '@/data/temples.json';
import type { CalendarPage, DayEntry, EventType, Filters, IndexEvent, MonthMeta, Temple, ViewMode } from './types';
import { buildCalculated, CALCULATED_FROM } from './calculated-days';
import { addDays, dayOfMonth, monthOf, startOfWeek, weekdayIndex, yearOf } from './date-utils';
import { MONTHS_EN, MONTHS_SHORT_EN, MONTHS_TA, shortDate } from './tamil-date';

const sourceDays = dayIndexJson as unknown as DayEntry[];
const sourceMetas = monthIndexJson as unknown as MonthMeta[];

export const SOURCE_FIRST_DATE = sourceDays[0].d;

const earlier = buildCalculated(sourceDays, sourceMetas, CALCULATED_FROM, addDays(SOURCE_FIRST_DATE, -1));

export const dayList = [...earlier.days, ...sourceDays];
export const monthMetas = [...earlier.metas, ...sourceMetas];
export const temples = templesJson as unknown as Temple[];

export const dayMap = new Map(dayList.map((d) => [d.d, d]));
export const templeMap = new Map(temples.map((t) => [t.temple_id, t]));
export const monthMap = new Map(monthMetas.map((m) => [m.month_id, m]));

export const FIRST_DATE = dayList[0].d;
export const LAST_DATE = dayList[dayList.length - 1].d;

export const EVENT_TYPES: EventType[] = [
  'Vaikunta Ekadasi',
  'Ekadasi',
  'Brahmotsavam',
  'Garuda Sevai',
  'Rathotsavam',
  'Teppotsavam',
  'Pavitrotsavam',
  'Thirunakshatram',
  'Festival',
  'Other',
];

export const STATES = ['Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Karnataka', 'North India', 'Nepal'];
export const STATES_WITH_DATA = new Set(temples.map((t) => t.location.state));

const fill = (cells: (string | null)[]) => {
  const out = [...cells];
  while (out.length % 7) out.push(null);
  return out;
};

const buildRange = (start: string, end: string) => {
  const cells: (string | null)[] = Array(weekdayIndex(start)).fill(null);
  for (let d = start; d <= end; d = addDays(d, 1)) cells.push(d);
  return fill(cells);
};

const buildTamilPages = (): CalendarPage[] =>
  monthMetas.map((m) => {
    const cells = buildRange(m.start, m.end);
    return {
      key: `tamil-${m.month_id}`,
      kind: 'tamil',
      title_en: m.name_en,
      title_ta: m.name_ta,
      sub_en: `${shortDate(m.start, 'en')} – ${shortDate(m.end, 'en')} ${yearOf(m.end)}`,
      sub_ta: `${shortDate(m.start, 'ta')} – ${shortDate(m.end, 'ta')} ${yearOf(m.end)}`,
      month_id: m.month_id,
      start: m.start,
      end: m.end,
      cells,
      rows: cells.length / 7,
    };
  });

const buildGregorianPages = (): CalendarPage[] => {
  const pages: CalendarPage[] = [];
  let cursor = FIRST_DATE.slice(0, 8) + '01';
  while (cursor <= LAST_DATE) {
    const y = yearOf(cursor);
    const m = monthOf(cursor);
    const nextMonth = m === 11 ? `${y + 1}-01-01` : `${y}-${String(m + 2).padStart(2, '0')}-01`;
    const end = addDays(nextMonth, -1);
    const full = buildRange(cursor, end);
    const cells: (string | null)[] = [];
    for (let i = 0; i < full.length; i += 7) {
      const row = full.slice(i, i + 7);
      if (row.some((c) => c && dayMap.has(c))) cells.push(...row);
    }
    const tamil = [...new Set(cells.flatMap((c) => (c && dayMap.has(c) ? [dayMap.get(c)!] : [])).map((d) => d.m))];
    const metas = tamil.map((id) => monthMap.get(id)!);
    pages.push({
      key: `month-${cursor.slice(0, 7)}`,
      kind: 'month',
      title_en: `${MONTHS_EN[m]} ${y}`,
      title_ta: `${MONTHS_TA[m]} ${y}`,
      sub_en: metas.map((t) => t.name_en).join(' · '),
      sub_ta: metas.map((t) => t.name_ta).join(' · '),
      month_id: tamil[tamil.length - 1] ?? null,
      start: cursor,
      end,
      cells,
      rows: cells.length / 7,
    });
    cursor = nextMonth;
  }
  return pages;
};

const buildWeekPages = (): CalendarPage[] => {
  const pages: CalendarPage[] = [];
  let cursor = startOfWeek(FIRST_DATE);
  while (cursor <= LAST_DATE) {
    const end = addDays(cursor, 6);
    const cells = Array.from({ length: 7 }, (_, i) => addDays(cursor, i));
    const anchor = cells.find((c) => dayMap.has(c));
    const meta = anchor ? monthMap.get(dayMap.get(anchor)!.m) : undefined;
    pages.push({
      key: `week-${cursor}`,
      kind: 'week',
      title_en: `${dayOfMonth(cursor)} ${MONTHS_SHORT_EN[monthOf(cursor)]} – ${dayOfMonth(end)} ${MONTHS_SHORT_EN[monthOf(end)]} ${yearOf(end)}`,
      title_ta: `${shortDate(cursor, 'ta')} – ${shortDate(end, 'ta')} ${yearOf(end)}`,
      sub_en: meta?.name_en ?? '',
      sub_ta: meta?.name_ta ?? '',
      month_id: meta?.month_id ?? null,
      start: cursor,
      end,
      cells,
      rows: 1,
    });
    cursor = addDays(cursor, 7);
  }
  return pages;
};

const pageCache = new Map<ViewMode, CalendarPage[]>();

export const pagesFor = (view: ViewMode) => {
  if (!pageCache.has(view)) {
    const build = view === 'month' ? buildGregorianPages : view === 'week' ? buildWeekPages : buildTamilPages;
    pageCache.set(view, build());
  }
  return pageCache.get(view)!;
};

export const pageIndexForDate = (view: ViewMode, iso: string) => {
  const pages = pagesFor(view);
  const found = pages.findIndex((p) => iso >= p.start && iso <= p.end);
  return found < 0 ? 0 : found;
};

export const eventPasses = (e: IndexEvent, f: Filters) => {
  const temple = e[1] ? templeMap.get(e[1]) : undefined;
  if (f.type !== 'all' && e[2] !== f.type) return false;
  if (f.scope === 'divya' && !temple?.divya_desam) return false;
  if (f.state !== 'all' && temple?.location.state !== f.state) return false;
  return true;
};

export const filtersActive = (f: Filters) => f.scope !== 'all' || f.state !== 'all' || f.type !== 'all';

export const eventsForDay = (day: DayEntry, f: Filters) => day.e.filter((e) => eventPasses(e, f));

export interface Marks {
  lotus: boolean;
  chariot: boolean;
  garuda: boolean;
  star: boolean;
  major: boolean;
}

export const marksFor = (events: IndexEvent[]): Marks => ({
  lotus: events.some((e) => e[2] === 'Ekadasi' || e[2] === 'Vaikunta Ekadasi'),
  chariot: events.some((e) => e[2] === 'Brahmotsavam' || e[2] === 'Rathotsavam'),
  garuda: events.some((e) => e[2] === 'Garuda Sevai'),
  star: events.some((e) => e[2] === 'Thirunakshatram'),
  major: events.some((e) => e[5] === 1),
});

export const auspicious = (day: DayEntry, events: IndexEvent[]) => {
  const major = events.some((e) => e[5] === 1);
  const garuda = events.some((e) => e[2] === 'Garuda Sevai' || /Garuda Panchami/i.test(e[3]));
  const govinda = day.tags.includes('Purattasi Sani');
  const named = events.some((e) => e[2] === 'Thirunakshatram' || e[2] === 'Ekadasi' || e[2] === 'Vaikunta Ekadasi' || /Jayanthi|Gokulashtami|Rama Navami/i.test(e[3]));
  const regular = Boolean(day.ek || day.tv || govinda || garuda || named);
  return { major, garuda, govinda, mark: major ? ('major' as const) : regular ? ('regular' as const) : ('none' as const) };
};

export const garudaSevaiDays = () => dayList.flatMap((day) => day.e.filter((e) => e[2] === 'Garuda Sevai').map((event) => ({ day, event })));

export const upcomingEvents = (fromIso: string, f: Filters, limit: number) => {
  const out: { day: DayEntry; event: IndexEvent }[] = [];
  const featured: EventType[] = ['Vaikunta Ekadasi', 'Brahmotsavam', 'Garuda Sevai', 'Rathotsavam', 'Teppotsavam', 'Pavitrotsavam'];
  for (const day of dayList) {
    if (day.d < fromIso) continue;
    const pick = eventsForDay(day, f).find((e) => e[5] === 1 || featured.includes(e[2]));
    if (pick) out.push({ day, event: pick });
    if (out.length >= limit) break;
  }
  return out;
};
