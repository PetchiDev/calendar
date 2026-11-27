import { useEffect, useMemo, useState, type ReactNode } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { FOOTNOTE, OBSERVANCE_RULES, ROUTINE_RULES, type Text } from '@/data/observances';
import { dayList, dayMap, monthMetas } from '@/lib/calendar-data';
import { daysBetween, weekdayIndex, yearOf } from '@/lib/date-utils';
import { useT } from '@/lib/i18n';
import { loadDetails } from '@/lib/load-details';
import { buildObservances, infoOf, resolveObservances, type Observance } from '@/lib/observances';
import { shortDate, WEEKDAYS_EN, WEEKDAYS_TA } from '@/lib/tamil-date';
import type { Lang } from '@/lib/types';
import { useCalendarStore } from '@/store/use-calendar-store';
import { BellIcon } from '@/components/emblems/emblems';

const OBSERVANCES = buildObservances(dayList, monthMetas, OBSERVANCE_RULES, ROUTINE_RULES);

const POP_PADDING = { top: 76, right: 12, bottom: 12, left: 12 };
const HALF = 'xl:[--basis:calc(50%-0.25rem)]';
const THIRD = 'xl:[--basis:calc(33.333%-0.34rem)]';

const wideBasis = (count: number) => (count === 1 ? 'xl:[--basis:100%]' : count === 2 || count === 4 ? HALF : THIRD);

const say = (text: Text, lang: Lang) => (lang === 'ta' ? text.ta : text.en);

const countdown = (days: number, lang: Lang) => {
  if (lang === 'ta') return days <= 0 ? 'இன்று' : days === 1 ? 'நாளை' : `இன்னும் ${days} நாட்கள்`;
  return days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
};

const remaining = (days: number, lang: Lang) => {
  if (lang === 'ta') return days <= 0 ? 'இன்று நிறைவு' : days === 1 ? '1 நாள் மீதம்' : `${days} நாட்கள் மீதம்`;
  return days <= 0 ? 'Ends today' : days === 1 ? '1 day left' : `${days} days left`;
};

const dayText = (iso: string, lang: Lang) => {
  const day = dayMap.get(iso);
  const date = `${(lang === 'ta' ? WEEKDAYS_TA : WEEKDAYS_EN)[weekdayIndex(iso)]}, ${shortDate(iso, lang)} ${yearOf(iso)}`;
  return day ? `${date} · ${lang === 'ta' ? day.tmt : day.tm} ${day.td}` : date;
};

const rangeText = (item: Observance, lang: Lang) => {
  const from = yearOf(item.start) === yearOf(item.end) ? shortDate(item.start, lang) : `${shortDate(item.start, lang)} ${yearOf(item.start)}`;
  return `${from} – ${shortDate(item.end, lang)} ${yearOf(item.end)}`;
};

const InfoButton = ({ item }: { item: Observance }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const info = infoOf(item.ruleId, OBSERVANCE_RULES, ROUTINE_RULES);
  const wantsSource = Boolean(item.eventId) && (!info || item.priority === 'routine');
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<Text | null>(null);

  useEffect(() => {
    if (!open || !wantsSource || source) return undefined;
    let alive = true;
    loadDetails()
      .then((details) => {
        const event = details.events.get(item.start)?.find((e) => e.event_id === item.eventId);
        if (alive && event?.description_en) setSource({ en: event.description_en, ta: event.description_ta || event.description_en });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [item, open, source, wantsSource]);

  if (!info && !item.eventId) return null;
  const title = say(item.title, lang);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`${t('obAbout')}: ${title}`}
          title={`${t('obAbout')}: ${title}`}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/60 bg-maroon/70 font-display text-base font-bold italic text-gold-light transition-colors hover:bg-surface-2"
        >
          i
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content side="bottom" align="end" sideOffset={8} collisionPadding={POP_PADDING} className="olai info-pop z-50 max-h-[min(32rem,var(--radix-popover-content-available-height))] w-[min(23rem,calc(100vw-24px))] overflow-y-auto overscroll-contain p-4 text-sm leading-relaxed">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl font-bold leading-tight text-[#5a1c08]">{title}</h3>
            <Popover.Close aria-label={t('obClose')} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-maroon text-gold-light">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </Popover.Close>
          </div>
          {info ? <p className="mt-2">{say(info.what, lang)}</p> : null}
          {wantsSource && source ? <p className="mt-2">{say(source, lang)}</p> : null}
          {info?.dos?.length ? (
            <>
              <h4 className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#2e7d32]">{t('obDo')}</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {info.dos.map((line) => (
                  <li key={line.en}>{say(line, lang)}</li>
                ))}
              </ul>
            </>
          ) : null}
          {info?.donts?.length ? (
            <>
              <h4 className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#a11224]">{t('obDont')}</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {info.donts.map((line) => (
                  <li key={line.en}>{say(line, lang)}</li>
                ))}
              </ul>
            </>
          ) : null}
          <p className="mt-3 border-t border-[#9b6a2a]/40 pt-2 text-[0.72rem] italic opacity-85">* {say(FOOTNOTE, lang)}</p>
          <Popover.Arrow className="fill-[#e6cb92]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

interface RowProps {
  badge: string;
  item: Observance;
  when: string;
  pill?: string;
  top?: boolean;
  live?: boolean;
}

const Row = ({ badge, item, when, pill, top, live }: RowProps) => {
  const lang = useCalendarStore((s) => s.lang);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const title = say(item.title, lang);
  const heading: ReactNode =
    item.kind === 'day' ? (
      <button type="button" onClick={() => selectDate(item.start)} className="text-left underline-offset-4 hover:underline">
        {title}
      </button>
    ) : (
      title
    );
  return (
    <li className={`flex min-w-0 flex-[1_1_var(--basis)] items-center gap-1.5 rounded-lg border px-2.5 py-2 md:gap-2 md:px-3 ${top ? 'update-top border-gold/80' : 'border-gold/25 bg-night/35'}`}>
      <div className="min-w-0 flex-1">
        <p className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.68rem] font-semibold leading-tight ${lang === 'ta' ? '' : 'uppercase tracking-[0.1em]'}`}>
          {live ? <span className="update-dot" aria-hidden="true" /> : null}
          <span data-part="badge" className={top ? 'text-deepam' : 'text-muted'}>
            {badge}
          </span>
          {pill ? (
            <span data-part="pill" className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[0.72rem] normal-case tracking-normal md:px-2 ${top ? 'bg-gradient-to-b from-gold-light to-gold text-night' : 'border border-gold/40 text-gold-light'}`}>
              {pill}
            </span>
          ) : null}
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <h3 data-part="title" className={`font-bold leading-snug text-gold-light [overflow-wrap:anywhere] ${lang === 'ta' ? 'font-[family-name:var(--font-tamil)] text-base' : 'font-display text-lg'}`}>
            {heading}
          </h3>
          <span data-part="when" className="text-xs leading-snug text-ink/80">
            {when}
          </span>
        </div>
      </div>
      <InfoButton item={item} />
    </li>
  );
};

export const ImportantUpdates = () => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const todayIso = useCalendarStore((s) => s.todayIso);
  const { ongoingPeriods, todayEvents, nextMajorEvent, nextEvent } = useMemo(() => resolveObservances(todayIso, OBSERVANCES), [todayIso]);
  const count = ongoingPeriods.length + todayEvents.length + (nextMajorEvent ? 1 : 0) + (nextEvent ? 1 : 0);
  const upcoming = (item: Observance) => (item.kind === 'period' ? `${t('obStarts')}: ${dayText(item.start, lang)}` : dayText(item.start, lang));

  return (
    <section id="updates" className="relative z-10 mx-auto w-full max-w-[1500px] px-3 pt-6 md:px-6 md:pt-8" aria-labelledby="updates-title">
      <div className="silk flex flex-col gap-2 p-2.5 md:p-3 xl:flex-row xl:items-stretch xl:gap-3">
        <h2 id="updates-title" className="flex shrink-0 items-center gap-2 px-1 xl:w-[11.5rem]">
          <BellIcon className="bell-swing h-5 w-auto shrink-0" />
          <span className="text-gold-sheen font-display text-base font-bold leading-snug md:text-lg">{t('updatesTitle')}</span>
        </h2>
        {count === 0 ? (
          <p className="flex-1 self-center px-1 text-sm text-muted">{t('obNoMajor')}</p>
        ) : (
          <ul className={`flex min-w-0 flex-1 flex-wrap gap-2 [--basis:100%] md:[--basis:calc(50%-0.25rem)] ${wideBasis(count)}`}>
            {ongoingPeriods.map((item) => (
              <Row key={item.id} top live badge={t('obOngoing')} item={item} when={rangeText(item, lang)} pill={remaining(daysBetween(todayIso, item.end), lang)} />
            ))}
            {nextMajorEvent ? (
              <Row key={nextMajorEvent.id} top={!ongoingPeriods.length} badge={t('obNextMajor')} item={nextMajorEvent} when={upcoming(nextMajorEvent)} pill={countdown(daysBetween(todayIso, nextMajorEvent.start), lang)} />
            ) : null}
            {todayEvents.map((item) => (
              <Row key={item.id} live badge={t('isToday')} item={item} when={dayText(item.start, lang)} />
            ))}
            {nextEvent ? <Row key={nextEvent.id} badge={t('obNext')} item={nextEvent} when={upcoming(nextEvent)} pill={countdown(daysBetween(todayIso, nextEvent.start), lang)} /> : null}
          </ul>
        )}
      </div>
    </section>
  );
};
