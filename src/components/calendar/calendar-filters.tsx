import { EVENT_TYPES, STATES, STATES_WITH_DATA } from '@/lib/calendar-data';
import { EVENT_TYPE_TA, STATE_TA } from '@/lib/tamil-date';
import { useT } from '@/lib/i18n';
import { useCalendarStore } from '@/store/use-calendar-store';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { ChevronIcon } from '@/components/ui/icons';
import type { CalendarPage, EventType, ViewMode } from '@/lib/types';

interface CalendarFiltersProps {
  pages: CalendarPage[];
  onJump: (index: number) => void;
  onView: (view: ViewMode) => void;
}

export const CalendarNav = ({ pages, onJump, onView }: CalendarFiltersProps) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const active = useCalendarStore((s) => s.activeIndex);
  const options = pages.map((p, i) => ({ value: String(i), label: lang === 'ta' ? p.title_ta : p.title_en }));

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="hidden sm:block">
        <ViewSwitch id="view" onView={onView} />
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-end gap-1 sm:flex-none">
        <button type="button" className="btn-chip px-2.5" onClick={() => onJump(active - 1)} disabled={active <= 0} aria-label={t('prevPage')}>
          <ChevronIcon dir="left" />
        </button>
        <Select label={t('jumpTo')} value={String(Math.min(active, pages.length - 1))} onChange={(v) => onJump(Number(v))} options={options} className="min-w-0 flex-1 sm:w-60 sm:flex-none" />
        <button type="button" className="btn-chip px-2.5" onClick={() => onJump(active + 1)} disabled={active >= pages.length - 1} aria-label={t('nextPage')}>
          <ChevronIcon />
        </button>
      </div>
    </div>
  );
};

export const ViewSwitch = ({ id, onView }: { id: string; onView: (view: ViewMode) => void }) => {
  const t = useT();
  const view = useCalendarStore((s) => s.view);
  return (
      <Segmented
        id={id}
        label={t('viewLabel')}
        value={view}
        onChange={(v) => onView(v as ViewMode)}
        options={[
          { value: 'month', label: t('viewMonth') },
          { value: 'week', label: t('viewWeek') },
          { value: 'tamil', label: t('viewTamil') },
        ]}
      />
  );
};

export const CalendarFilters = () => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const filters = useCalendarStore((s) => s.filters);
  const setFilters = useCalendarStore((s) => s.setFilters);

  const stateOptions = [
    { value: 'all', label: t('allStates') },
    ...STATES.map((s) => {
      const name = lang === 'ta' ? STATE_TA[s] : s;
      const hasData = STATES_WITH_DATA.has(s);
      return { value: s, label: hasData ? name : `${name} (${t('noDataState')})`, disabled: !hasData };
    }),
  ];
  const typeOptions = [
    { value: 'all', label: t('allEvents') },
    ...EVENT_TYPES.map((e: EventType) => ({ value: e, label: lang === 'ta' ? EVENT_TYPE_TA[e] : e })),
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Segmented
        id="scope"
        label={t('filterScope')}
        value={filters.scope}
        onChange={(v) => setFilters({ scope: v as 'all' | 'divya' })}
        options={[
          { value: 'all', label: t('allTemples') },
          { value: 'divya', label: t('divyaOnly') },
        ]}
      />
      <Select label={t('stateLabel')} value={filters.state} onChange={(v) => setFilters({ state: v })} options={stateOptions} className="min-w-[9.5rem] flex-1 sm:flex-none" />
      <Select label={t('typeLabel')} value={filters.type} onChange={(v) => setFilters({ type: v })} options={typeOptions} className="min-w-[9.5rem] flex-1 sm:flex-none" />
    </div>
  );
};
