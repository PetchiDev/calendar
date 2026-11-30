import { describe, expect, it } from 'vitest';
import dayIndex from '@/data/day-index.json';
import monthIndex from '@/data/month-index.json';
import { buildCalculated, CALCULATED_FROM } from './calculated-days';
import { addDays } from './date-utils';
import type { DayEntry, MonthMeta } from './types';

const source = dayIndex as unknown as DayEntry[];
const metas = monthIndex as unknown as MonthMeta[];
const first = source[0].d;
const last = source[source.length - 1].d;

describe('calculated days', () => {
  it('gives the same Tamil date, nakshatram and tithi as the source calendar on every one of its days', () => {
    const again = buildCalculated(source, metas, first, last).days;
    expect(again).toHaveLength(source.length);
    const differ = again.filter((day, i) => day.tm !== source[i].tm || day.td !== source[i].td || day.n !== source[i].n || day.t !== source[i].t);
    expect(differ.map((day) => day.d)).toEqual([]);
  });

  it('gives the same Tamil month starts as the source calendar', () => {
    const again = buildCalculated(source, metas, first, last).metas;
    expect(again.map((m) => [m.month_id, m.start])).toEqual(metas.map((m) => [m.month_id, m.start]));
  });

  it('fills every day from the start of 2026 up to the day before the source calendar', () => {
    const { days, metas: months } = buildCalculated(source, metas, CALCULATED_FROM, addDays(first, -1));
    expect(days[0].d).toBe('2026-01-01');
    expect(days[days.length - 1].d).toBe(addDays(first, -1));
    expect(days).toHaveLength(320);
    days.forEach((day, i) => {
      if (i) expect(day.d).toBe(addDays(days[i - 1].d, 1));
      expect(day.c).toBe(1);
      expect(day.e).toEqual([]);
      expect(day.td).toBeGreaterThanOrEqual(1);
      expect(day.td).toBeLessThanOrEqual(32);
    });
    expect(months.every((m) => m.calc)).toBe(true);
    expect(new Set(months.map((m) => m.month_id)).size).toBe(months.length);
  });

  it('joins the source calendar without a gap in the Tamil date', () => {
    const { days, metas: months } = buildCalculated(source, metas, CALCULATED_FROM, addDays(first, -1));
    const lastDay = days[days.length - 1];
    const lastMonth = months[months.length - 1];
    expect(source[0].td).toBe(1);
    expect(lastDay.tm).not.toBe(source[0].tm);
    expect(lastMonth.end).toBe(lastDay.d);
    expect(lastDay.td).toBe(lastMonth.days);
    expect(months.some((m) => metas.some((s) => s.month_id === m.month_id))).toBe(false);
  });

  it('places the well-known anchors of 2026 correctly', () => {
    const { days, metas: months } = buildCalculated(source, metas, CALCULATED_FROM, addDays(first, -1));
    const on = (iso: string) => days.find((day) => day.d === iso)!;
    expect([on('2026-01-01').tm, on('2026-01-01').td]).toEqual(['Margazhi', 17]);
    expect([on('2026-04-14').tm, on('2026-04-14').td]).toEqual(['Chithirai', 1]);
    const chithirai = months.find((m) => m.month_id === 'chithirai-2026')!;
    const panguni = months.find((m) => m.month_id === 'panguni-2026')!;
    expect(chithirai.varusham_en).toBe(metas[0].varusham_en);
    expect(panguni.varusham_en).toBe('Visvavasu');
  });
});
