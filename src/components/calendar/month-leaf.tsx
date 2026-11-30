import { memo } from 'react';
import { dayMap, monthMap, SOURCE_FIRST_DATE } from '@/lib/calendar-data';
import { useT } from '@/lib/i18n';
import { longDate, WEEKDAYS_EN, WEEKDAYS_TA } from '@/lib/tamil-date';
import { useCalendarStore } from '@/store/use-calendar-store';
import { ChevronIcon, ScrollStoryIcon } from '@/components/ui/icons';
import { ChakraEmblem, GopuramCrest, Shanku } from '@/components/emblems/emblems';
import type { CalendarPage } from '@/lib/types';
import { DayCell } from './day-cell';

interface MonthLeafProps {
  page: CalendarPage;
  index: number;
  last: boolean;
  onJump: (index: number) => void;
}

const ARROW = 'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold bg-gradient-to-b from-gold-light to-gold text-night shadow-[0_6px_14px_-6px_#000] transition-transform hover:scale-105 active:scale-95 disabled:opacity-35 disabled:hover:scale-100';

const WeekdayRow = () => {
  const lang = useCalendarStore((s) => s.lang);
  const days = lang === 'ta' ? WEEKDAYS_TA : WEEKDAYS_EN;
  return (
    <div className="mb-2 grid grid-cols-7 gap-[var(--tile-gap)]" aria-hidden="true">
      {days.map((d, i) => (
        <span key={d} className={`truncate text-center text-[0.62rem] uppercase tracking-wide md:text-xs ${i >= 5 ? 'text-gold-light' : 'text-muted'}`}>
          {lang === 'ta' ? d.slice(0, 3) : d}
        </span>
      ))}
    </div>
  );
};

export const MonthLeaf = memo(({ page, index, last, onJump }: MonthLeafProps) => {
  const lang = useCalendarStore((s) => s.lang);
  const openStory = useCalendarStore((s) => s.openStory);
  const t = useT();
  const meta = page.month_id ? monthMap.get(page.month_id) : undefined;
  const title = lang === 'ta' ? page.title_ta : page.title_en;
  const other = lang === 'ta' ? page.title_en : page.title_ta;
  const sub = lang === 'ta' ? page.sub_ta : page.sub_en;
  const firstValid = page.cells.find((c) => c && dayMap.has(c));
  const week = page.kind === 'week';
  const calculated = page.start < SOURCE_FIRST_DATE;

  return (
    <section data-page={index} className="leaf-stage scroll-mt-[60px] pt-9" aria-label={title}>
      <div className="leaf px-4 pb-5 xs:px-5 md:px-7 md:pb-7">
        <GopuramCrest className="gopuram-crest" />
        <header className="gopuram-bar mb-3">
          <ChakraEmblem className="h-11 w-auto md:h-14" />
          <div className="min-w-0 text-center">
            <h2 className="text-gold-sheen font-display text-[1.5rem] font-bold leading-tight md:text-[2.3rem]">{title}</h2>
            <p className="truncate text-[0.74rem] text-gold-light/90 md:text-sm">
              {week ? sub : `${other} · ${sub}`}
              {meta && page.kind === 'tamil' ? ` · ${lang === 'ta' ? meta.varusham_ta : meta.varusham_en} ${t('varusham')}` : ''}
            </p>
            {meta && !week ? <p className="mt-0.5 hidden truncate text-sm italic text-ink/80 sm:block">{lang === 'ta' ? meta.subtitle_ta : meta.subtitle_en}</p> : null}
          </div>
          <Shanku className="h-11 w-auto md:h-14" />
        </header>
        <div className="mb-3 flex items-center gap-2 md:gap-3">
          <button type="button" className={ARROW} onClick={() => onJump(index - 1)} disabled={index === 0} aria-label={t('prevPage')} title={t('prevPage')}>
            <ChevronIcon dir="left" className="h-5 w-5" />
          </button>
          <div className="kolam-strip min-w-0 flex-1" aria-hidden="true" />
          {page.month_id && !meta?.calc ? (
            <button type="button" onClick={() => openStory(page.month_id)} className="btn-chip shrink-0 text-gold-light">
              <ScrollStoryIcon />
              {t('monthStory')}
            </button>
          ) : null}
          <div className="kolam-strip min-w-0 flex-1" aria-hidden="true" />
          <button type="button" className={ARROW} onClick={() => onJump(index + 1)} disabled={last} aria-label={t('nextPage')} title={t('nextPage')}>
            <ChevronIcon className="h-5 w-5" />
          </button>
        </div>
        {calculated ? (
          <p className="mb-3 rounded-lg border border-gold/25 bg-night/35 px-3 py-2 text-center text-xs leading-relaxed text-gold-light">
            {t('calcMonthNote').replace('{date}', longDate(SOURCE_FIRST_DATE, lang))}
          </p>
        ) : null}
        {week ? null : <WeekdayRow />}
        <div role="grid" aria-label={title} className={week ? 'week-grid' : 'calendar-grid'} style={week ? undefined : { gridTemplateRows: `repeat(${page.rows}, var(--tile-h))` }}>
          {page.cells.map((iso, i) =>
            iso ? (
              <div role="gridcell" key={iso} className="cell-box">
                <DayCell iso={iso} view={page.kind} firstInPage={iso === firstValid} />
              </div>
            ) : (
              <div key={`blank-${i}`} aria-hidden="true" />
            ),
          )}
        </div>
      </div>
    </section>
  );
});

MonthLeaf.displayName = 'MonthLeaf';
