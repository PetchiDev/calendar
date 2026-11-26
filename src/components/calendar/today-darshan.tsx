import { useEffect, useMemo, useState } from 'react';
import { dayMap, FIRST_DATE, LAST_DATE, nextMajor } from '@/lib/calendar-data';
import { daysBetween, dayOfMonth, monthOf } from '@/lib/date-utils';
import { pick, useT } from '@/lib/i18n';
import { loadDetails, type Details } from '@/lib/load-details';
import { readStore, writeStore } from '@/lib/scroll';
import { clock, clockRange, dayWindows } from '@/lib/sun';
import { localizeDateText, longDate, MONTHS_SHORT_EN, MONTHS_TA, tithiLabel } from '@/lib/tamil-date';
import { useCalendarStore } from '@/store/use-calendar-store';
import { BellIcon, Chakra, Kuthuvilakku, MoonPhase, ThirumanMark } from '@/components/emblems/emblems';
import { moonPhaseOf } from '@/lib/tamil-date';
import { LotusButton } from '@/components/landing/temple-hero';

const LAMP_KEY = 'svdp.lamp';

export const FestivalRibbon = () => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const todayIso = useCalendarStore((s) => s.todayIso);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const next = useMemo(() => nextMajor(todayIso < FIRST_DATE ? FIRST_DATE : todayIso), [todayIso]);
  if (!next) return null;
  const days = Math.max(0, daysBetween(todayIso, next.day.d));
  const title = lang === 'ta' ? next.event[4] || next.event[3] : next.event[3];
  const label = days === 0 ? `${t('isToday')} · ${title}` : lang === 'ta' ? `${title} · இன்னும் ${days} ${days === 1 ? t('dayTo') : t('daysTo')}` : `${days} ${days === 1 ? t('dayTo') : t('daysTo')} ${title}`;
  return (
    <div className="relative z-10 mx-auto w-full max-w-[1500px] px-3 md:px-6">
      <button
        type="button"
        onClick={() => selectDate(next.day.d)}
        className="mx-auto flex max-w-full items-center justify-center gap-3 rounded-b-2xl border border-t-0 border-gold-deep px-5 py-2 text-sm text-[#3b0a0a] shadow-[0_10px_18px_-12px_#000]"
        style={{ background: 'repeating-linear-gradient(115deg, rgb(255 255 255 / 0.22) 0 2px, transparent 2px 8px), linear-gradient(180deg, #f6c56a, #e8a53a)' }}
      >
        <BellIcon className="bell-swing h-5 w-auto shrink-0" />
        <span className="truncate font-semibold">{label}</span>
        <BellIcon className="bell-swing h-5 w-auto shrink-0" style={{ animationDelay: '-1.3s' }} />
      </button>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-gold/15 py-1">
    <dt className="text-xs text-muted">{label}</dt>
    <dd className="whitespace-nowrap text-right text-sm">{value}</dd>
  </div>
);

export const TodayDarshan = () => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const todayIso = useCalendarStore((s) => s.todayIso);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const openStory = useCalendarStore((s) => s.openStory);
  const iso = todayIso < FIRST_DATE ? FIRST_DATE : todayIso > LAST_DATE ? LAST_DATE : todayIso;
  const day = dayMap.get(iso)!;
  const note = iso === todayIso ? null : todayIso < FIRST_DATE ? t('firstDay') : t('lastDay');
  const windows = useMemo(() => dayWindows(iso), [iso]);
  const [details, setDetails] = useState<Details | null>(null);
  const [lit, setLit] = useState(() => readStore('local', LAMP_KEY) === todayIso);

  useEffect(() => {
    let alive = true;
    loadDetails()
      .then((loaded) => alive && setDetails(loaded))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const light = () => {
    writeStore('local', LAMP_KEY, todayIso);
    setLit(true);
  };
  const month = details?.months.get(day.m);
  const time = (value: string) => localizeDateText(value, lang);
  const titles = day.e.map((e) => (lang === 'ta' ? e[4] || e[3] : e[3]));

  return (
    <section id="today" className="relative z-10 mx-auto w-full max-w-[1500px] px-3 pt-[var(--space-section)] md:px-6" aria-labelledby="today-title">
      <div className="silk grid grid-cols-1 gap-6 p-5 md:p-8 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-8">
        <div className="relative mx-auto grid h-40 w-40 shrink-0 place-items-center md:h-48 md:w-48">
          <Chakra spin="fast" className="absolute inset-0 w-full" style={{ filter: 'drop-shadow(0 0 12px rgb(255 179 71 / 0.75))' }} />
          <div className="relative flex h-[52%] w-[52%] flex-col items-center justify-center rounded-full bg-maroon/90 text-center ring-1 ring-gold">
            <span className="font-display text-4xl font-bold leading-none text-thiruman md:text-5xl">{dayOfMonth(iso)}</span>
            <span className="mt-0.5 whitespace-nowrap text-[0.68rem] leading-none text-gold-light">{lang === 'ta' ? MONTHS_TA[monthOf(iso)] : MONTHS_SHORT_EN[monthOf(iso)]}</span>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.22em] text-gold-light/85">{note ?? t('todayDarshan')}</p>
          <h2 id="today-title" className="text-gold-sheen mt-1 font-display text-3xl font-bold leading-tight md:text-4xl">
            {longDate(iso, lang)}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gold-light">
            <MoonPhase phase={moonPhaseOf(day.t)} size={16} />
            {lang === 'ta' ? day.tmt : day.tm} {day.td} · {lang === 'ta' ? day.nt : day.n} · {tithiLabel(day.t, lang)}
          </p>
          <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-x-8">
            <Row label={t('sunrise')} value={time(clock(windows.sunrise))} />
            <Row label={t('sunset')} value={time(clock(windows.sunset))} />
            <Row label={t('rahuKalam')} value={time(clockRange(windows.rahu))} />
            <Row label={t('yamagandam')} value={time(clockRange(windows.yama))} />
            <Row label={t('kuligai')} value={time(clockRange(windows.kuligai))} />
            <Row label={t('nakshatram')} value={lang === 'ta' ? day.nt : day.n} />
          </dl>
          <p className="mt-1 text-[0.68rem] text-muted">{t('chennaiNote')}</p>
          {titles.length ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {titles.map((title) => (
                <li key={title} className="flex items-center gap-1.5 rounded-full border border-gold/40 bg-maroon/70 py-1 pl-1 pr-3 text-sm">
                  <ThirumanMark size={18} />
                  {title}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-chip text-gold-light" onClick={() => selectDate(iso)}>
              {t('openDay')}
            </button>
            {month ? (
              <button type="button" className="btn-chip flex-wrap text-left" onClick={() => openStory(day.m)}>
                <span className="text-muted">{t('divyaOfMonth')}:</span>
                <span className="text-gold-light">{lang === 'ta' ? month.divya_desam.name_ta || month.divya_desam.name : month.divya_desam.name}</span>
                <span className="hidden text-muted sm:inline">· {pick(month.divya_desam, 'perumal', lang).split(/[;(,]/)[0]}</span>
              </button>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Kuthuvilakku lit={lit} title={t('lampLit')} className="h-36 w-auto md:h-44" />
          {lit ? (
            <p className="text-center text-sm text-gold-light" role="status">
              {t('lampLit')}
            </p>
          ) : (
            <LotusButton onClick={light}>{t('lightLamp')}</LotusButton>
          )}
        </div>
      </div>
    </section>
  );
};
