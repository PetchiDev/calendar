import { useMemo } from 'react';
import { garudaSevaiDays, templeMap } from '@/lib/calendar-data';
import { yearOf } from '@/lib/date-utils';
import { useT } from '@/lib/i18n';
import { shortDate } from '@/lib/tamil-date';
import { useCalendarStore } from '@/store/use-calendar-store';
import { GarudaVahanam } from '@/components/art/garuda-vahanam';
import { GarudazhwarIcon } from '@/components/emblems/emblems';
import { TempleVideo } from '@/components/ui/temple-video';

export const GarudaSevai = () => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const todayIso = useCalendarStore((s) => s.todayIso);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const days = useMemo(garudaSevaiDays, []);

  return (
    <section id="garuda-sevai" className="relative z-10 mx-auto w-full max-w-[1500px] px-3 pb-[var(--space-section)] md:px-6" aria-labelledby="garuda-title">
      <div className="silk relative grid items-center gap-6 overflow-hidden p-5 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:gap-10 md:p-8">
        <TempleVideo scene="garuda-sevai" />
        <GarudaVahanam alt={t('garudaAlt')} sizes="(max-width: 767px) 260px, 300px" className="mx-auto w-[min(70%,260px)] md:w-full" />
        <div className="relative min-w-0">
          <h2 id="garuda-title" className="text-gold-sheen font-display text-3xl font-bold md:text-4xl">
            {t('garudaSevaiTitle')}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/90 md:text-base">{t('garudaSevaiBody')}</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {days.map(({ day, event }) => {
              const temple = event[1] ? templeMap.get(event[1]) : undefined;
              return (
                <li key={event[0]}>
                  <button
                    type="button"
                    onClick={() => selectDate(day.d)}
                    className={`olai flex w-full items-center gap-3 p-3 text-left transition-transform hover:-translate-y-0.5 ${day.d < todayIso ? 'opacity-70' : ''}`}
                  >
                    <GarudazhwarIcon className="h-9 w-9 shrink-0 text-[#7a3a0c]" />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-[#9b4a10]">
                        {shortDate(day.d, lang)} {yearOf(day.d)}
                      </span>
                      <span className="block truncate text-sm font-semibold">{lang === 'ta' ? event[4] || event[3] : event[3]}</span>
                      {temple ? <span className="block truncate text-xs opacity-80">{lang === 'ta' ? temple.location.town_ta : temple.location.town}</span> : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
