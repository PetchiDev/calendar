import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { dayList, EVENT_TYPES, templeMap, temples } from '@/lib/calendar-data';
import { dayOfMonth, monthOf, weekdayIndex, yearOf } from '@/lib/date-utils';
import { useT } from '@/lib/i18n';
import { EVENT_TYPE_TA, MONTHS_EN, MONTHS_TA, WEEKDAYS_EN, WEEKDAYS_TA } from '@/lib/tamil-date';
import type { DayEntry, EventType, IndexEvent } from '@/lib/types';
import { useCalendarStore } from '@/store/use-calendar-store';
import { ThirumanMark } from '@/components/emblems/emblems';
import { PageShell } from '@/components/layout/page-shell';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';

interface Row {
  day: DayEntry;
  event: IndexEvent;
}

const ALL_ROWS: Row[] = dayList.flatMap((day) => day.e.map((event) => ({ day, event })));
const TEMPLES_WITH_EVENTS = temples.filter((temple) => ALL_ROWS.some((row) => row.event[1] === temple.temple_id));

export default function FestivalsPage() {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const today = useCalendarStore((s) => s.todayIso);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const [params, setParams] = useSearchParams();
  const [when, setWhen] = useState('upcoming');
  const [type, setType] = useState(() => (params.get('temple') ? 'all' : 'major'));
  const [query, setQuery] = useState('');
  const templeParam = params.get('temple') ?? 'all';
  const temple = templeParam === 'all' || templeMap.has(templeParam) ? templeParam : 'all';

  const setTemple = (value: string) => {
    setParams(value === 'all' ? {} : { temple: value }, { replace: true });
    if (value !== 'all') setType('all');
  };

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ALL_ROWS.filter(({ day, event }) => {
      if (when === 'upcoming' && day.d < today) return false;
      if (type === 'major' ? event[5] !== 1 : type !== 'all' && event[2] !== type) return false;
      if (temple !== 'all' && event[1] !== temple) return false;
      if (!needle) return true;
      const place = event[1] ? templeMap.get(event[1]) : undefined;
      return [event[3], event[4], place?.name_en, place?.name_ta, place?.location.town, place?.location.town_ta].some((text) => text?.toLowerCase().includes(needle));
    });
  }, [query, temple, today, type, when]);

  const groups = useMemo(() => {
    const map = new Map<string, Row[]>();
    rows.forEach((row) => {
      const key = row.day.d.slice(0, 7);
      map.set(key, [...(map.get(key) ?? []), row]);
    });
    return [...map.entries()];
  }, [rows]);

  const typeLabel = (value: EventType) => (lang === 'ta' ? EVENT_TYPE_TA[value] : value);

  return (
    <PageShell title={t('festTitle')} lead={t('festLead')}>
      <div className="silk flex flex-wrap items-center gap-3 p-4">
        <Segmented
          id="fest-when"
          label={t('festWhen')}
          value={when}
          onChange={setWhen}
          options={[
            { value: 'upcoming', label: t('festUpcoming') },
            { value: 'all', label: t('festAllDates') },
          ]}
        />
        <Select
          label={t('typeLabel')}
          value={type}
          onChange={setType}
          className="min-w-[11rem]"
          options={[{ value: 'major', label: t('festMajor') }, { value: 'all', label: t('allEvents') }, ...EVENT_TYPES.map((value) => ({ value, label: typeLabel(value) }))]}
        />
        <Select
          label={t('filterScope')}
          value={temple}
          onChange={setTemple}
          className="min-w-[12rem] max-w-full"
          options={[{ value: 'all', label: t('allTemples') }, ...TEMPLES_WITH_EVENTS.map((item) => ({ value: item.temple_id, label: lang === 'ta' ? item.name_ta : item.name_en }))]}
        />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('festSearch')} aria-label={t('festSearch')} className="field min-w-[12rem] flex-1" />
        <p className="w-full text-xs text-muted sm:w-auto" role="status">
          {rows.length} {t('festCount')}
        </p>
      </div>

      {rows.length === 0 ? <p className="mt-10 text-center text-muted">{t('noMatches')}</p> : null}

      {groups.map(([key, items]) => {
        const month = Number(key.slice(5, 7)) - 1;
        return (
          <section key={key} className="mt-8" aria-labelledby={`fest-${key}`}>
            <h2 id={`fest-${key}`} className="flex items-center gap-3 font-display text-2xl font-bold text-gold-light">
              {lang === 'ta' ? MONTHS_TA[month] : MONTHS_EN[month]} {key.slice(0, 4)}
              <span className="h-px flex-1 bg-gradient-to-r from-gold/60 to-transparent" aria-hidden="true" />
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {items.map(({ day, event }) => {
                const place = event[1] ? templeMap.get(event[1]) : undefined;
                const weekday = (lang === 'ta' ? WEEKDAYS_TA : WEEKDAYS_EN)[weekdayIndex(day.d)];
                return (
                  <li key={event[0]}>
                    <button
                      type="button"
                      onClick={() => selectDate(day.d)}
                      className={`olai flex h-full w-full items-stretch gap-3 p-3 text-left transition-transform duration-200 hover:-translate-y-0.5 ${day.d < today ? 'opacity-75' : ''}`}
                    >
                      <span className="flex w-[4.25rem] shrink-0 flex-col items-center justify-center rounded-md bg-maroon px-1 py-2 text-center text-thiruman">
                        <span className="text-[0.65rem] uppercase tracking-wide text-gold-light">{weekday}</span>
                        <span className="font-display text-3xl font-bold leading-none">{dayOfMonth(day.d)}</span>
                        <span className="mt-0.5 text-[0.65rem] leading-tight text-gold-light/90">
                          {lang === 'ta' ? day.tmt : day.tm} {day.td}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <span className="block font-semibold leading-snug">{lang === 'ta' ? event[4] || event[3] : event[3]}</span>
                        {place ? <span className="mt-0.5 block truncate text-xs opacity-80">{lang === 'ta' ? place.location.town_ta : place.location.town}</span> : null}
                        <span className="mt-1.5 inline-block rounded-full border border-[#9b6a2a]/70 px-2 py-0.5 text-[0.68rem] text-[#7a3a0c]">{typeLabel(event[2])}</span>
                      </span>
                      {event[5] === 1 ? <ThirumanMark size={22} pulse={day.d >= today} /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="sr-only">
              {items.length} {t('festCount')}, {MONTHS_EN[monthOf(items[0].day.d)]} {yearOf(items[0].day.d)}
            </p>
          </section>
        );
      })}
    </PageShell>
  );
}
