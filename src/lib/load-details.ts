import type { CalendarEvent, DayDetail, MonthDetail } from './types';

export interface Details {
  events: Map<string, CalendarEvent[]>;
  days: Map<string, DayDetail>;
  months: Map<string, MonthDetail>;
}

let cache: Promise<Details> | null = null;

const load = async (): Promise<Details> => {
  const [events, days, months] = await Promise.all([
    import('@/data/events.json'),
    import('@/data/tamil-calendar.json'),
    import('@/data/months.json'),
  ]);
  const eventMap = new Map<string, CalendarEvent[]>();
  for (const e of events.default as unknown as CalendarEvent[]) {
    const list = eventMap.get(e.date);
    if (list) list.push(e);
    else eventMap.set(e.date, [e]);
  }
  return {
    events: eventMap,
    days: new Map((days.default as unknown as DayDetail[]).map((d) => [d.date, d])),
    months: new Map((months.default as unknown as MonthDetail[]).map((m) => [m.month_id, m])),
  };
};

export const loadDetails = () => {
  if (!cache) {
    cache = load().catch((err) => {
      cache = null;
      throw err;
    });
  }
  return cache;
};
