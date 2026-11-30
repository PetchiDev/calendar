import type { DayEntry, MonthMeta } from './types';
import { addDays, yearOf } from './date-utils';
import { solarMonthIndex, sunriseNakshatra } from './panchangam';
import { sunriseTithi, tithiName } from './tithi';

export const CALCULATED_FROM = '2026-01-01';

const EARLIER_VARUSHAM = { en: 'Visvavasu', ta: 'விசுவாவசு' };
const SCAN_BACK = 35;

interface Calculated {
  days: DayEntry[];
  metas: MonthMeta[];
}

export const buildCalculated = (source: DayEntry[], sourceMetas: MonthMeta[], from: string, to: string): Calculated => {
  if (from > to) return { days: [], metas: [] };
  const stars = new Map<number, [string, string]>();
  source.forEach((day) => {
    const index = sunriseNakshatra(day.d);
    if (!stars.has(index)) stars.set(index, [day.n, day.nt]);
  });
  const monthNames = new Map<number, MonthMeta>();
  sourceMetas.forEach((meta) => monthNames.set(solarMonthIndex(meta.start), meta));

  const months: { index: number; start: string; end: string }[] = [];
  let previous = solarMonthIndex(addDays(from, -SCAN_BACK - 1));
  for (let iso = addDays(from, -SCAN_BACK); iso <= to; iso = addDays(iso, 1)) {
    const index = solarMonthIndex(iso);
    if (index !== previous) months.push({ index, start: iso, end: to });
    previous = index;
  }
  months.forEach((month, i) => {
    if (i + 1 < months.length) month.end = addDays(months[i + 1].start, -1);
  });
  const used = months.filter((month) => month.end >= from);
  const yearStart = [...used].reverse().find((month) => month.index === 0)?.start;
  const current = sourceMetas[0];

  const metas: MonthMeta[] = used.map((month) => {
    const name = monthNames.get(month.index)!;
    const sameYear = yearStart ? month.start >= yearStart : !used.some((m) => m.index === 0);
    return {
      month_id: `${name.name_en.toLowerCase()}-${yearOf(month.start)}`,
      name_en: name.name_en,
      name_ta: name.name_ta,
      start: month.start,
      end: month.end,
      days: Math.round((Date.parse(month.end) - Date.parse(month.start)) / 86400000) + 1,
      varusham_en: sameYear ? current.varusham_en : EARLIER_VARUSHAM.en,
      varusham_ta: sameYear ? current.varusham_ta : EARLIER_VARUSHAM.ta,
      lunar: '',
      lunar_ta: '',
      subtitle_en: '',
      subtitle_ta: '',
      calc: true,
    };
  });

  const days: DayEntry[] = [];
  for (let iso = from; iso <= to; iso = addDays(iso, 1)) {
    const at = used.findIndex((month) => iso >= month.start && iso <= month.end);
    const month = used[at];
    const meta = metas[at];
    const [n, nt] = stars.get(sunriseNakshatra(iso))!;
    days.push({
      d: iso,
      m: meta.month_id,
      tm: meta.name_en,
      tmt: meta.name_ta,
      td: Math.round((Date.parse(iso) - Date.parse(month.start)) / 86400000) + 1,
      n,
      nt,
      t: tithiName(sunriseTithi(iso).index),
      u: 0,
      ek: 0,
      pa: '',
      po: 0,
      am: 0,
      tv: 0,
      tn: 0,
      mj: 0,
      tp: 0,
      tags: [],
      e: [],
      c: 1,
    });
  }
  return { days, metas };
};
