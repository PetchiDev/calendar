import { memo } from 'react';
import { auspicious, dayMap, eventsForDay, templeMap } from '@/lib/calendar-data';
import { dayOfMonth, monthOf, weekdayIndex } from '@/lib/date-utils';
import { longDate, MONTHS_SHORT_EN, MONTHS_TA, moonPhaseOf, tithiLabel, WEEKDAYS_EN, WEEKDAYS_TA } from '@/lib/tamil-date';
import { useT } from '@/lib/i18n';
import { useCalendarStore } from '@/store/use-calendar-store';
import { GarudazhwarIcon, MoonPhase, ThirumanMark } from '@/components/emblems/emblems';
import type { IndexEvent, Lang, ViewMode } from '@/lib/types';

interface DayCellProps {
  iso: string;
  view: ViewMode;
  firstInPage: boolean;
}

const eventTitle = (e: IndexEvent, lang: Lang) => (lang === 'ta' ? e[4] || e[3] : e[3]);

export const DayCell = memo(({ iso, view, firstInPage }: DayCellProps) => {
  const lang = useCalendarStore((s) => s.lang);
  const filters = useCalendarStore((s) => s.filters);
  const selected = useCalendarStore((s) => s.selectedDate === iso);
  const armed = useCalendarStore((s) => s.armedDate === iso);
  const isToday = useCalendarStore((s) => s.todayIso === iso);
  const t = useT();
  const day = dayMap.get(iso);
  const gregorian = dayOfMonth(iso);
  const week = view === 'week';

  if (!day) {
    return (
      <button type="button" disabled tabIndex={-1} className={`cell cell--muted ${week ? 'cell--week' : ''}`} aria-label={`${longDate(iso, lang)}. ${t('outOfRange')}`}>
        <span className="cell__badge">
          <span className="cell__num">{gregorian}</span>
        </span>
        {week ? <span className="cell__tamil">{t('outOfRange')}</span> : null}
      </button>
    );
  }

  const events = eventsForDay(day, filters);
  const sign = auspicious(day, events);
  const level = isToday ? 'today' : sign.mark === 'none' ? 'regular' : 'festival';
  const primary = view === 'tamil' ? day.td : gregorian;
  const tamilDate = lang === 'ta' ? `${day.tmt} ${day.td}` : `${day.tm} ${day.td}`;
  const englishDate = lang === 'ta' ? `${gregorian} ${MONTHS_TA[monthOf(iso)]}` : `${gregorian} ${MONTHS_SHORT_EN[monthOf(iso)]}`;
  const secondary = view === 'tamil' ? englishDate : tamilDate;
  const weekday = lang === 'ta' ? WEEKDAYS_TA[weekdayIndex(iso)] : WEEKDAYS_EN[weekdayIndex(iso)];
  const nakshatram = lang === 'ta' ? day.nt : day.n;
  const tithi = tithiLabel(day.t, lang);
  const titles = events.map((e) => eventTitle(e, lang));
  const summary = titles.length ? titles.join(', ') : t('noEvents');
  const tone = sign.major ? 'cell--major' : sign.govinda ? 'cell--govinda' : day.tp ? 'cell--kolam' : '';

  return (
    <button
      type="button"
      data-tile
      data-iso={iso}
      tabIndex={firstInPage || armed ? 0 : -1}
      className={`cell ${week ? 'cell--week' : ''} ${tone} ${day.ek && !sign.major ? 'cell--ekadasi' : ''} ${isToday ? 'cell--today' : ''}`}
      aria-selected={selected}
      aria-current={isToday ? 'date' : undefined}
      aria-label={`${longDate(iso, lang)}. ${tamilDate}. ${nakshatram}, ${tithi}. ${summary}`}
    >
      <span className="cell__badge">
        <span className="cell__chakra" data-level={level} {...(level === 'regular' ? {} : { 'data-spin': '' })} />
        <span className="cell__num">{primary}</span>
      </span>
      {sign.mark === 'none' ? null : (
        <span className="cell__marker" {...(sign.major ? { 'data-major': '' } : {})}>
          {sign.garuda ? <GarudazhwarIcon className={`h-[var(--mark)] w-[var(--mark)] ${sign.govinda ? 'text-gold-light' : 'text-[#7a3a0c]'}`} /> : null}
          <ThirumanMark pulse={sign.major} />
        </span>
      )}
      <span className="cell__tamil">{week ? `${weekday} · ${secondary}` : secondary}</span>
      <span className="cell__stars">
        {nakshatram} · {tithi}
      </span>
      {titles.length ? <span className={`cell__event ${sign.major ? 'text-[#5c1305]' : ''}`}>{titles[0]}</span> : null}
      {week ? (
        <span className="cell__list">
          {events.length === 0 ? <span className="opacity-70">{t('noEvents')}</span> : null}
          {events.slice(0, 6).map((e) => (
            <span key={e[0]} className={e[5] ? 'font-semibold text-[#8f0c20]' : ''}>
              {eventTitle(e, lang)}
              {e[1] ? <span className="opacity-70"> · {lang === 'ta' ? templeMap.get(e[1])?.location.town_ta : templeMap.get(e[1])?.location.town}</span> : null}
            </span>
          ))}
        </span>
      ) : null}
      <span className="cell__foot">
        <MoonPhase phase={moonPhaseOf(day.t)} size={11} />
        {isToday ? <span className="cell__chip cell__today">{t('isToday')}</span> : null}
        {sign.govinda ? (
          <span className="cell__chip" style={{ background: '#d4af37', color: '#1a237e' }}>
            <span className="cell__label">{t('govinda')}</span>
            <span aria-hidden="true">✦</span>
          </span>
        ) : null}
        {day.tp ? (
          <span className="cell__chip">
            <span className="cell__label">{t('thiruppavai')} </span>
            {day.tp}
          </span>
        ) : null}
        {events.length > 1 ? <span className="cell__chip ml-auto">+{events.length - 1}</span> : null}
      </span>
    </button>
  );
});

DayCell.displayName = 'DayCell';
