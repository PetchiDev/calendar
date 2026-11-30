import { describe, expect, it } from 'vitest';
import events from '@/data/events.json';
import tamilCalendar from '@/data/tamil-calendar.json';
import { MONTHS_SHORT_EN } from './tamil-date';
import bookWindows from '@/data/ekadasi-windows.json';
import { dayTithi, istStamp, sunriseMs, sunriseTithi, tithiAt, tithiName, tithiWindow } from './tithi';

interface SourceEvent {
  date: string;
  tithi: string;
  schedule?: { time: string; activity: string }[];
}

const IST_MS = 5.5 * 3600000;

const parseStamp = (text: string, eventIso: string) => {
  const match = /(\d{1,2}) ([A-Z][a-z]{2}) (\d{1,2}):(\d{2}) (AM|PM)/.exec(text);
  if (!match) throw new Error(`cannot read ${text}`);
  const [, day, month, hour, minute, part] = match;
  const h24 = (Number(hour) % 12) + (part === 'PM' ? 12 : 0);
  const eventMs = Date.parse(`${eventIso}T00:00:00Z`);
  const year = Number(eventIso.slice(0, 4));
  return [year - 1, year, year + 1]
    .map((y) => Date.UTC(y, MONTHS_SHORT_EN.indexOf(month), Number(day), h24, Number(minute)) - IST_MS)
    .sort((a, b) => Math.abs(a - eventMs) - Math.abs(b - eventMs))[0];
};

const windows = (events as unknown as SourceEvent[]).flatMap((event) =>
  (event.schedule ?? [])
    .filter((row) => row.activity === 'Ekadasi tithi')
    .map((row) => {
      const [from, to] = row.time.split('→').map((part) => parseStamp(part, event.date));
      return { date: event.date, tithi: event.tithi, from, to };
    }),
);

describe('tithi times', () => {
  it('matches every Ekadasi window printed in the source calendar within three minutes', () => {
    expect(windows.length).toBeGreaterThanOrEqual(30);
    const worst = windows.map((w) => {
      const span = tithiAt((w.from + w.to) / 2);
      expect(tithiName(span.index)).toMatch(/^[SK] Ekadasi$/);
      return Math.max(Math.abs(span.start - w.from), Math.abs(span.end - w.to)) / 60000;
    });
    expect(Math.max(...worst)).toBeLessThanOrEqual(3);
  });

  it('gives the same tithi at sunrise as the source calendar on every day', () => {
    const days = tamilCalendar as unknown as { date: string; tithi: string }[];
    const differ = days.filter((day) => tithiName(sunriseTithi(day.date).index) !== day.tithi);
    const real = differ.filter((day) => {
      const span = sunriseTithi(day.date);
      const rise = sunriseMs(day.date);
      return Math.min(Math.abs(span.start - rise), Math.abs(span.end - rise)) > 6 * 60000;
    });
    expect(real.map((day) => day.date)).toEqual([]);
    expect(differ.length).toBeLessThanOrEqual(4);
  });

  it('keeps each tithi between its start and end, with consecutive tithis touching', () => {
    let at = Date.UTC(2026, 10, 17);
    for (let i = 0; i < 120; i += 1) {
      const span = tithiAt(at);
      expect(span.start).toBeLessThanOrEqual(at);
      expect(span.end).toBeGreaterThan(at);
      const hours = (span.end - span.start) / 3600000;
      expect(hours).toBeGreaterThan(19);
      expect(hours).toBeLessThan(27);
      const next = tithiAt(span.end + 60000);
      expect(next.index).toBe((span.index + 1) % 30);
      expect(Math.abs(next.start - span.end)).toBeLessThan(2000);
      at = span.end + 60000;
    }
  });

  it('keeps the list of printed Ekadasi windows in step with the source events', () => {
    const fromEvents = [...new Set(windows.map((w) => `${w.from},${w.to}`))].sort();
    expect((bookWindows as [number, number][]).map(([from, to]) => `${from},${to}`).sort()).toEqual(fromEvents);
  });

  it('shows the printed times on Ekadasi days and whole minutes on other days', () => {
    const days = tamilCalendar as unknown as { date: string; tithi: string }[];
    const ekadasi = days.filter((day) => day.tithi.endsWith('Ekadasi'));
    expect(ekadasi.length).toBeGreaterThan(20);
    ekadasi.forEach((day) => {
      const span = dayTithi(day.date, day.tithi);
      expect((bookWindows as [number, number][]).some(([from, to]) => from === span.start && to === span.end)).toBe(true);
    });
    days.forEach((day) => {
      const span = dayTithi(day.date, day.tithi);
      expect(tithiName(span.index)).toBe(day.tithi);
      expect(span.start % 60000).toBe(0);
      expect(span.end % 60000).toBe(0);
      expect(span.end).toBeGreaterThan(span.start);
    });
    expect(tithiWindow(dayTithi('2026-11-21', 'S Ekadasi'))).toBe('Fri 20 Nov 7:16 AM \u2192 Sat 21 Nov 6:31 AM');
  });

  it('writes times in Indian time in the same form as the source calendar', () => {
    expect(istStamp(Date.UTC(2026, 10, 20, 1, 46))).toBe('Fri 20 Nov 7:16 AM');
    expect(tithiWindow({ index: 10, start: Date.UTC(2026, 10, 20, 1, 46), end: Date.UTC(2026, 10, 21, 1, 1) })).toBe('Fri 20 Nov 7:16 AM → Sat 21 Nov 6:31 AM');
  });
});
