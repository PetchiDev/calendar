import type { Anchor, ObservanceInfo, ObservanceRule, Priority, RoutineRule, Text } from '@/data/observances';
import { addDays } from './date-utils';
import type { DayEntry, MonthMeta } from './types';

export interface Observance {
  id: string;
  ruleId: string;
  kind: 'day' | 'period';
  priority: Priority;
  start: string;
  end: string;
  title: Text;
  eventId?: string;
}

export interface Resolution {
  ongoingPeriods: Observance[];
  todayEvents: Observance[];
  nextMajorEvent: Observance | null;
  nextEvent: Observance | null;
}

export type TopSlot = { kind: 'ongoing'; items: Observance[] } | { kind: 'nextMajor'; item: Observance } | { kind: 'empty' };

const anchorDates = (anchor: Anchor, days: DayEntry[], months: MonthMeta[]) => {
  if ('month' in anchor) return months.filter((m) => m.name_en === anchor.month).map((m) => (anchor.edge === 'start' ? m.start : m.end));
  return days.filter((day) => day.e.some((event) => event[3] === anchor.event)).map((day) => addDays(day.d, anchor.offset));
};

export const buildObservances = (days: DayEntry[], months: MonthMeta[], rules: ObservanceRule[], routine: RoutineRule[]): Observance[] => {
  const out: Observance[] = [];
  const last = days[days.length - 1]?.d ?? '';

  rules.forEach((rule) => {
    if (rule.kind === 'day') {
      days.forEach((day) => {
        const event = day.e.find((e) => e[3] === rule.match);
        if (event) out.push({ id: `${rule.id}:${day.d}`, ruleId: rule.id, kind: 'day', priority: rule.priority, start: day.d, end: day.d, title: rule.title ?? { en: event[3], ta: event[4] || event[3] }, eventId: event[0] });
      });
      return;
    }
    const ends = anchorDates(rule.to, days, months).sort();
    anchorDates(rule.from, days, months).forEach((start) => {
      const end = ends.find((date) => date >= start) ?? last;
      out.push({ id: `${rule.id}:${start}`, ruleId: rule.id, kind: 'period', priority: rule.priority, start, end, title: rule.title });
    });
  });

  const majorDays = new Set(out.filter((o) => o.kind === 'day' && o.priority === 'major').map((o) => o.start));
  routine.forEach((rule) => {
    days.forEach((day) => {
      if (rule.source === 'eventType') {
        const event = day.e.find((e) => e[2] === rule.value);
        if (event) out.push({ id: `${rule.id}:${day.d}`, ruleId: rule.id, kind: 'day', priority: 'routine', start: day.d, end: day.d, title: { en: event[3], ta: event[4] || event[3] }, eventId: event[0] });
        return;
      }
      if (!day[rule.value] || majorDays.has(day.d)) return;
      const named = day.e.find((e) => e[3].includes(rule.namedBy));
      out.push({ id: `${rule.id}:${day.d}`, ruleId: rule.id, kind: 'day', priority: 'routine', start: day.d, end: day.d, title: named ? { en: named[3], ta: named[4] || named[3] } : rule.title, eventId: named?.[0] });
    });
  });

  return out.sort(byStart);
};

const rank = (o: Observance) => (o.priority === 'major' ? 0 : 1);
const byStart = (a: Observance, b: Observance) => a.start.localeCompare(b.start) || rank(a) - rank(b) || a.id.localeCompare(b.id);

export const resolveObservances = (todayIso: string, observances: Observance[]): Resolution => {
  const sorted = [...observances].sort(byStart);
  const upcoming = sorted.filter((o) => o.start > todayIso);
  const nextMajorEvent = upcoming.find((o) => o.priority === 'major') ?? null;
  return {
    ongoingPeriods: sorted.filter((o) => o.kind === 'period' && o.start <= todayIso && todayIso <= o.end),
    todayEvents: sorted.filter((o) => o.kind === 'day' && o.start === todayIso),
    nextMajorEvent,
    nextEvent: upcoming.find((o) => o.id !== nextMajorEvent?.id) ?? null,
  };
};

export const topSlot = (resolution: Resolution): TopSlot => {
  if (resolution.ongoingPeriods.length) return { kind: 'ongoing', items: resolution.ongoingPeriods };
  if (resolution.nextMajorEvent) return { kind: 'nextMajor', item: resolution.nextMajorEvent };
  return { kind: 'empty' };
};

export const infoOf = (ruleId: string, rules: ObservanceRule[], routine: RoutineRule[]): ObservanceInfo | undefined => rules.find((r) => r.id === ruleId)?.info ?? routine.find((r) => r.id === ruleId)?.info;
