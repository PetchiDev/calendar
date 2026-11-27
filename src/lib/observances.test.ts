import { describe, expect, it } from 'vitest';
import dayIndex from '@/data/day-index.json';
import monthIndex from '@/data/month-index.json';
import { OBSERVANCE_RULES, ROUTINE_RULES } from '@/data/observances';
import { addDays } from './date-utils';
import { buildObservances, resolveObservances, topSlot, type Observance } from './observances';
import type { DayEntry, MonthMeta } from './types';

const days = dayIndex as unknown as DayEntry[];
const months = monthIndex as unknown as MonthMeta[];
const real = buildObservances(days, months, OBSERVANCE_RULES, ROUTINE_RULES);

const make = (id: string, start: string, end = start, priority: Observance['priority'] = 'major'): Observance => ({
  id,
  ruleId: id,
  kind: start === end ? 'day' : 'period',
  priority,
  start,
  end,
  title: { en: id, ta: id },
});

describe('resolveObservances', () => {
  it('shows the next major event in the top slot on the day after Anadhyayana Kalam ends', () => {
    const period = real.find((o) => o.ruleId === 'anadhyayana-kalam')!;
    expect(period.start).toBe('2026-11-25');
    expect(period.end).toBe('2027-01-26');

    const lastDay = topSlot(resolveObservances(period.end, real));
    expect(lastDay.kind).toBe('ongoing');

    const dayAfter = addDays(period.end, 1);
    const resolution = resolveObservances(dayAfter, real);
    const slot = topSlot(resolution);
    expect(resolution.ongoingPeriods).toHaveLength(0);
    expect(slot.kind).toBe('nextMajor');
    expect(slot.kind === 'nextMajor' && slot.item.priority).toBe('major');
    expect(slot.kind === 'nextMajor' && slot.item.start > dayAfter).toBe(true);
  });

  it('keeps an ongoing period visible on every day until it ends', () => {
    const period = real.find((o) => o.ruleId === 'anadhyayana-kalam')!;
    for (let date = period.start; date <= period.end; date = addDays(date, 1)) {
      expect(resolveObservances(date, real).ongoingPeriods.some((o) => o.id === period.id)).toBe(true);
    }
    expect(resolveObservances(addDays(period.start, -1), real).ongoingPeriods.some((o) => o.id === period.id)).toBe(false);
  });

  it('does not repeat the next major event in the next upcoming row', () => {
    const list = [make('major-a', '2027-03-10'), make('routine-b', '2027-03-12', '2027-03-12', 'routine'), make('major-c', '2027-03-20')];
    const resolution = resolveObservances('2027-03-01', list);
    expect(resolution.nextMajorEvent?.id).toBe('major-a');
    expect(resolution.nextEvent?.id).toBe('routine-b');

    real.forEach((o) => {
      const r = resolveObservances(addDays(o.start, -1), real);
      if (r.nextMajorEvent && r.nextEvent) expect(r.nextEvent.id).not.toBe(r.nextMajorEvent.id);
    });
  });

  it('shows a nearer routine event as next upcoming while the major one stays on top', () => {
    const list = [make('routine-a', '2027-03-05', '2027-03-05', 'routine'), make('major-b', '2027-03-10')];
    const resolution = resolveObservances('2027-03-01', list);
    expect(topSlot(resolution)).toEqual({ kind: 'nextMajor', item: list[1] });
    expect(resolution.nextEvent?.id).toBe('routine-a');
  });

  it('moves a major multi-day period from upcoming to ongoing on its start date', () => {
    const period = make('nine-nights', '2027-10-01', '2027-10-09');
    const list = [period, make('major-after', '2027-10-10')];

    const before = resolveObservances('2027-09-30', list);
    expect(before.ongoingPeriods).toHaveLength(0);
    expect(before.nextMajorEvent?.id).toBe('nine-nights');
    expect(before.nextMajorEvent?.start).toBe('2027-10-01');

    const onStart = resolveObservances('2027-10-01', list);
    expect(onStart.ongoingPeriods.map((o) => o.id)).toEqual(['nine-nights']);
    expect(onStart.nextMajorEvent?.id).toBe('major-after');
    expect(topSlot(onStart).kind).toBe('ongoing');

    const afterEnd = resolveObservances('2027-10-10', list);
    expect(afterEnd.ongoingPeriods).toHaveLength(0);
    expect(afterEnd.todayEvents.map((o) => o.id)).toEqual(['major-after']);
  });

  it('finds the next major event across the year boundary', () => {
    const list = [make('routine-dec', '2027-12-30', '2027-12-30', 'routine'), make('major-jan', '2028-01-08')];
    const resolution = resolveObservances('2027-12-20', list);
    expect(resolution.nextMajorEvent?.id).toBe('major-jan');
    expect(resolution.nextEvent?.id).toBe('routine-dec');

    const realResolution = resolveObservances('2027-12-31', real);
    expect(realResolution.nextMajorEvent?.start.startsWith('2028-')).toBe(true);
  });

  it('lists an event that falls today under today and looks past it for the next major event', () => {
    const list = [make('today-major', '2027-05-20'), make('later-major', '2027-06-01')];
    const resolution = resolveObservances('2027-05-20', list);
    expect(resolution.todayEvents.map((o) => o.id)).toEqual(['today-major']);
    expect(resolution.nextMajorEvent?.id).toBe('later-major');
  });

  it('returns an empty top slot only when nothing is left', () => {
    expect(topSlot(resolveObservances('2030-01-01', real))).toEqual({ kind: 'empty' });
    days.forEach((day) => {
      const resolution = resolveObservances(day.d, real);
      const filled = resolution.ongoingPeriods.length > 0 || resolution.nextMajorEvent !== null || resolution.todayEvents.length > 0 || resolution.nextEvent !== null;
      if (day.d < '2028-04-08') expect(filled).toBe(true);
    });
  });
});

describe('buildObservances', () => {
  it('reads every date from the calendar data', () => {
    const dates = new Set(days.map((d) => d.d));
    real.filter((o) => o.kind === 'day').forEach((o) => expect(dates.has(o.start)).toBe(true));
  });

  it('builds the periods from their anchors', () => {
    const navarathri = real.find((o) => o.ruleId === 'navarathri')!;
    expect([navarathri.start, navarathri.end]).toEqual(['2027-10-01', '2027-10-09']);
    const purattasi = real.find((o) => o.ruleId === 'purattasi-saturdays')!;
    expect([purattasi.start, purattasi.end]).toEqual(['2027-09-17', '2027-10-17']);
    expect(real.filter((o) => o.ruleId === 'anadhyayana-kalam').map((o) => [o.start, o.end])).toEqual([
      ['2026-11-25', '2027-01-26'],
      ['2027-12-13', '2028-01-16'],
    ]);
  });

  it('does not list a plain Pournami or Amavasai on a day that already has a major event', () => {
    const chitra = real.find((o) => o.ruleId === 'chitra-pournami')!;
    expect(real.filter((o) => o.start === chitra.start && o.ruleId === 'pournami')).toHaveLength(0);
  });
});
