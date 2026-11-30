import { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { dayMap, eventPasses, monthMap, templeMap } from '@/lib/calendar-data';
import { dayOfMonth } from '@/lib/date-utils';
import { pick, useT } from '@/lib/i18n';
import { loadDetails, type Details } from '@/lib/load-details';
import { localizeDateText, longDate, tagLabel, tithiLabel } from '@/lib/tamil-date';
import { useCalendarStore } from '@/store/use-calendar-store';
import { clock, clockRange, dayWindows } from '@/lib/sun';
import { dayTithi, tithiWindow } from '@/lib/tithi';
import { useMediaQuery } from '@/hooks/use-media-query';
import { CloseIcon } from '@/components/ui/icons';
import { Chakra, Kuthuvilakku } from '@/components/emblems/emblems';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { CalendarEvent, IndexEvent, Temple } from '@/lib/types';
import { MonthStory } from './month-story';
import { PanelActions } from './panel-actions';
import { EventBody, TempleCard } from './temple-card';

const REGULAR_TEMPLES = ['srirangam', 'kanchi', 'tirumala', 'thiruvallikeni', 'srivilliputhur'];

const toIndex = (e: CalendarEvent): IndexEvent => [e.event_id, e.temple_id, e.event_type, e.title_en, e.title_ta, Number(e.major)];

const Chip = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-full border border-gold/35 bg-night/50 px-2 py-[2px] text-[0.68rem] text-gold-light">{children}</span>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-2 mt-1 text-[0.7rem] uppercase tracking-[0.18em] text-gold-light/80">{children}</h3>
);

const RegularDay = ({ note }: { note: string }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2 pt-3 text-center">
        <Kuthuvilakku className="h-28 w-auto" title="Kuthuvilakku" />
        <h3 className="font-display text-lg text-gold-light">{t('regularDay')}</h3>
        <p className="max-w-sm text-sm leading-relaxed text-ink/80">{t('regularDayBody')}</p>
        {note ? <p className="max-w-sm text-sm italic leading-relaxed text-ink/70">{note}</p> : null}
      </div>
      <ul className="space-y-2">
        {REGULAR_TEMPLES.map((id) => {
          const temple = templeMap.get(id);
          if (!temple) return null;
          return (
            <li key={id} className="rounded-xl border border-gold/20 bg-surface/70 p-3">
              <p className="text-sm font-semibold">
                {lang === 'ta' ? temple.name_ta : temple.name_en} <span className="text-xs font-normal text-muted">· {lang === 'ta' ? temple.location.town_ta : temple.location.town}</span>
              </p>
              {temple.daily_pooja_timings.length ? (
                <>
                  <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[0.8rem]">
                    {temple.daily_pooja_timings.map((row) => (
                      <div key={row.time + row.activity} className="contents">
                        <dt className="whitespace-nowrap text-gold-light/85">{localizeDateText(row.time, lang)}</dt>
                        <dd>{lang === 'ta' ? row.activity_ta || row.activity : row.activity}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-1.5 text-[0.65rem] leading-snug text-muted">
                    {t('timingsAsOf')}{' '}
                    {temple.timings_source ? (
                      <a href={temple.timings_source} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2">
                        {temple.timings_source.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                      </a>
                    ) : null}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-xs text-muted">{t('timingsPending')}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const DayContent = ({ iso, details }: { iso: string; details: Details }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const filters = useCalendarStore((s) => s.filters);
  const day = dayMap.get(iso);
  const detail = details.days.get(iso);

  const groups = useMemo(() => {
    const all = (details.events.get(iso) ?? []).filter((e) => eventPasses(toIndex(e), filters));
    const fasts = all.filter((e) => e.schedule.length > 0 && !e.temple_id);
    const people = all.filter((e) => e.event_type === 'Thirunakshatram');
    const general = all.filter((e) => !e.temple_id && e.event_type !== 'Thirunakshatram' && !fasts.includes(e));
    const byTemple = new Map<string, CalendarEvent[]>();
    all
      .filter((e) => e.temple_id)
      .forEach((e) => {
        const list = byTemple.get(e.temple_id!);
        if (list) list.push(e);
        else byTemple.set(e.temple_id!, [e]);
      });
    return { all, fasts, people, general, byTemple };
  }, [details, filters, iso]);

  if (!day) return null;
  if (day.c) {
    return (
      <div className="p-4">
        <p className="rounded-xl border border-gold/25 bg-night/35 p-4 text-sm leading-relaxed text-ink/90">{t('calcDayNote')}</p>
      </div>
    );
  }
  const note = pick(detail ?? {}, 'note', lang);
  const parana = pick(detail ?? {}, 'parana_note', lang);
  const templeEntries = [...groups.byTemple.entries()];
  const empty = groups.all.length === 0;

  return (
    <div className="space-y-4 p-3 pb-6">
      <div className="flex flex-wrap gap-1.5">
        {day.po ? <Chip>{t('pournami')}</Chip> : null}
        {day.am ? <Chip>{t('amavasai')}</Chip> : null}
        {day.tv ? <Chip>{t('thiruvonamVratham')}</Chip> : null}
        {day.tp ? (
          <Chip>
            {t('thiruppavai')} {day.tp}
          </Chip>
        ) : null}
        {day.tags.map((tag) => (
          <Chip key={tag}>{tagLabel(tag, lang)}</Chip>
        ))}
      </div>
      {day.pa ? (
        <div className="rounded-xl border border-[#3fa59a]/50 bg-[#123c3f]/50 p-3 text-sm">
          <p className="font-semibold text-[#8fe3d6]">
            {t('paranaToday')} · {localizeDateText(day.pa, lang)}
          </p>
          {parana ? <p className="mt-1 leading-relaxed text-ink/85">{parana}</p> : null}
        </div>
      ) : null}
      {empty ? (
        <RegularDay note={note} />
      ) : (
        <>
          {note ? <p className="text-sm italic leading-relaxed text-ink/75">{note}</p> : null}
          {groups.fasts.length ? (
            <section>
              <SectionTitle>{t('ekadasiFast')}</SectionTitle>
              <div className="space-y-2">
                {groups.fasts.map((e) => (
                  <EventBody key={e.event_id} event={e} />
                ))}
              </div>
            </section>
          ) : null}
          {groups.general.length ? (
            <section>
              <SectionTitle>{t('acrossTemples')}</SectionTitle>
              <div className="space-y-2">
                {groups.general.map((e) => (
                  <EventBody key={e.event_id} event={e} />
                ))}
              </div>
            </section>
          ) : null}
          {templeEntries.length ? (
            <section>
              <SectionTitle>{t('atTemples')}</SectionTitle>
              <div className="space-y-3">
                {templeEntries.map(([id, events], i) => {
                  const temple = templeMap.get(id);
                  return temple ? <TempleCard key={id} temple={temple} events={events} defaultOpen={i === 0} /> : null;
                })}
              </div>
            </section>
          ) : null}
          {groups.people.length ? (
            <section>
              <SectionTitle>{t('azhwarsAcharyas')}</SectionTitle>
              <div className="space-y-2">
                {groups.people.map((e) => (
                  <article key={e.event_id} className="olai p-3">
                    <h4 className="font-semibold text-[#8f0c20]">{pick(e, 'title', lang)}</h4>
                    {e.location ? <p className="text-xs text-[#7a4a22]">{lang === 'ta' ? e.location_ta || e.location : e.location}</p> : null}
                    <p className="mt-1.5 text-sm leading-relaxed">{pick(e, 'description', lang)}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
      <p className="rounded-lg bg-night/40 p-2.5 text-[0.7rem] leading-relaxed text-muted">{t('confirmNote')}</p>
    </div>
  );
};

const DateDetailPanel = () => {
  const selected = useCalendarStore((s) => s.selectedDate);
  const story = useCalendarStore((s) => s.storyMonthId);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const lang = useCalendarStore((s) => s.lang);
  const t = useT();
  const filters = useCalendarStore((s) => s.filters);
  const tablet = useMediaQuery('(min-width: 768px)');
  const desktop = useMediaQuery('(min-width: 1024px)');
  const landscape = useMediaQuery('(orientation: landscape) and (max-height: 500px)');
  const sheet = !tablet && !landscape;
  const dragControls = useDragControls();
  const open = Boolean(selected || story);
  const [details, setDetails] = useState<Details | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    loadDetails()
      .then((d) => alive && setDetails(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [attempt]);

  const close = () => selectDate(null);
  const day = selected ? dayMap.get(selected) : undefined;
  const month = story ? monthMap.get(story) : undefined;
  const count = day ? day.e.filter((e) => eventPasses(e, filters)).length : 0;
  const firstTemple: Temple | undefined = useMemo(() => {
    const id = day?.e.find((e) => e[1] && eventPasses(e, filters))?.[1];
    return id ? templeMap.get(id) : undefined;
  }, [day, filters]);
  const actionEvents = useMemo(() => (selected && details ? (details.events.get(selected) ?? []).filter((e) => eventPasses(toIndex(e), filters)) : []), [details, filters, selected]);
  const windows = useMemo(() => (selected ? dayWindows(selected) : null), [selected]);
  const time = (value: string) => localizeDateText(value, lang);
  const motionProps = sheet
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { clipPath: 'inset(0 0 0 100%)' }, animate: { clipPath: 'inset(0 0 0 0%)' }, exit: { clipPath: 'inset(0 0 0 100%)' } };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && close()}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-50 bg-[#140303]/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined} onOpenAutoFocus={(e) => e.preventDefault()}>
              <motion.div
                {...motionProps}
                transition={sheet ? { type: 'spring', damping: 34, stiffness: 340, mass: 0.8 } : { duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
                drag={sheet ? 'y' : false}
                dragControls={dragControls}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.7 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 130 || info.velocity.y > 600) close();
                }}
                className={`fixed z-50 flex flex-col overflow-hidden border-gold/40 bg-[#2d0808] shadow-[0_0_60px_#000] outline-none ${
                  sheet ? 'inset-x-0 bottom-0 h-[90vh] h-[90dvh] rounded-t-3xl border-t' : 'inset-y-0 right-0 border-l pl-3'
                }`}
                style={sheet ? undefined : { width: desktop ? 492 : '60vw' }}
              >
                {sheet ? null : <span className="panel-rod absolute inset-y-0 left-0 w-3" aria-hidden="true" />}
                {sheet ? (
                  <div className="flex cursor-grab touch-none justify-center pb-1 pt-2.5 active:cursor-grabbing" onPointerDown={(e) => dragControls.start(e)} aria-hidden="true">
                    <span className="h-1.5 w-12 rounded-full bg-gold/60" />
                  </div>
                ) : null}
                <header className="relative border-b border-gold/30 bg-gradient-to-br from-megha/50 via-surface to-[#2d0808] px-4 pb-3 pt-3">
                  <Dialog.Close className="btn-chip absolute right-3 top-3 z-10 min-h-[36px] px-2" aria-label={t('close')}>
                    <CloseIcon />
                  </Dialog.Close>
                  {day && selected ? (
                    <div className="flex items-center gap-3 pr-10">
                      <div className="relative grid h-16 w-16 shrink-0 place-items-center">
                        <Chakra spin="slow" className="absolute inset-0 w-full" />
                        <span className="relative grid h-8 w-8 place-items-center rounded-full bg-maroon/85 font-display text-xl font-bold text-thiruman ring-1 ring-gold">{dayOfMonth(selected)}</span>
                      </div>
                      <div className="min-w-0">
                        <Dialog.Title className="font-display text-base leading-snug md:text-lg">{longDate(selected, lang)}</Dialog.Title>
                        <p className="text-sm text-gold-light">
                          {lang === 'ta' ? day.tmt : day.tm} {day.td}
                          <span className="text-muted"> · {count ? `${count} ${count === 1 ? t('eventCount') : t('eventsCount')}` : t('noEvents')}</span>
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {day ? (
                    <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <dt className="text-muted">{t('tithi')}</dt>
                        <dd>{tithiLabel(day.t, lang)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted">{t('nakshatram')}</dt>
                        <dd>{lang === 'ta' ? day.nt : day.n}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-muted">{t('tithiTime')}</dt>
                        <dd>{time(tithiWindow(dayTithi(day.d, day.t)))}</dd>
                      </div>
                      {windows ? (
                        <>
                          <div>
                            <dt className="text-muted">{t('sunrise')}</dt>
                            <dd>{time(clock(windows.sunrise))}</dd>
                          </div>
                          <div>
                            <dt className="text-muted">{t('sunset')}</dt>
                            <dd>{time(clock(windows.sunset))}</dd>
                          </div>
                          <div>
                            <dt className="text-muted">{t('rahuKalam')}</dt>
                            <dd>{time(clockRange(windows.rahu))}</dd>
                          </div>
                          <div>
                            <dt className="text-muted">{t('yamagandam')}</dt>
                            <dd>{time(clockRange(windows.yama))}</dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="text-muted">{t('kuligai')}</dt>
                            <dd>{time(clockRange(windows.kuligai))}</dd>
                          </div>
                        </>
                      ) : null}
                    </dl>
                  ) : null}
                  {month ? (
                    <div className="pr-10">
                      <Dialog.Title className="text-gold-sheen font-display text-2xl leading-tight">{lang === 'ta' ? month.name_ta : month.name_en}</Dialog.Title>
                      <p className="text-sm text-muted">
                        {t('monthStory')} · {lang === 'ta' ? month.varusham_ta : month.varusham_en} {t('varusham')} · {t('lunarMonth')}: {lang === 'ta' ? month.lunar_ta : month.lunar}
                      </p>
                    </div>
                  ) : null}
                </header>
                <ScrollArea className="min-h-0 flex-1">
                  {details ? (
                    <>
                      {selected ? <DayContent iso={selected} details={details} /> : null}
                      {story && details.months.get(story) ? <MonthStory month={details.months.get(story)!} /> : null}
                    </>
                  ) : failed ? (
                    <div className="p-6 text-center text-sm">
                      <p>{t('loadError')}</p>
                      <button type="button" className="btn-chip mt-3" onClick={() => setAttempt((n) => n + 1)}>
                        {t('retry')}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3 p-4" aria-label={t('loading')}>
                      {[0, 1, 2].map((n) => (
                        <div key={n} className="h-24 animate-pulse rounded-xl bg-surface" />
                      ))}
                    </div>
                  )}
                </ScrollArea>
                {selected ? <PanelActions iso={selected} events={actionEvents} temple={firstTemple} /> : null}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
};

export default DateDetailPanel;
