import { lazy, Suspense, useState } from 'react';
import * as Collapsible from '@radix-ui/react-collapsible';
import { AnimatePresence, motion } from 'motion/react';
import { pick, useT } from '@/lib/i18n';
import { EVENT_TYPE_TA, localizeDateText, scheduleLabel, STATE_TA, vahanamLabel } from '@/lib/tamil-date';
import { useCalendarStore } from '@/store/use-calendar-store';
import { ChevronIcon, MapPinIcon } from '@/components/ui/icons';
import { TempleEmblem } from '@/components/ui/temple-emblem';
import type { CalendarEvent, Temple } from '@/lib/types';
import { DeityImage, LazyPicture } from './deity-image';

const TempleGallery = lazy(() => import('./temple-gallery'));

export const mapsUrl = (temple: Temple) => {
  const { lat, lng, town, state } = temple.location;
  const query = lat && lng ? `${lat},${lng}` : `${temple.name_en}, ${town}, ${state}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <dt className="text-[0.68rem] uppercase tracking-[0.14em] text-gold-light/75">{label}</dt>
    <dd className="text-sm leading-snug">{children}</dd>
  </div>
);

export const EventBody = ({ event }: { event: CalendarEvent }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const description = pick(event, 'description', lang);
  return (
    <article className="olai p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className={`font-semibold leading-snug ${event.major ? 'text-[#8f0c20]' : ''}`}>{pick(event, 'title', lang)}</h4>
        {event.event_type !== 'Other' ? (
          <span className="rounded-full border border-[#8a5a14]/60 px-2 py-[1px] text-[0.65rem] text-[#7a3a0c]">{lang === 'ta' ? EVENT_TYPE_TA[event.event_type] : event.event_type}</span>
        ) : null}
      </div>
      {description ? <p className="mt-1.5 text-sm leading-relaxed">{description}</p> : null}
      {event.vahanam ? (
        <p className="mt-2 text-sm">
          <span className="font-semibold text-[#7a3a0c]">{t('vahanam')}: </span>
          {vahanamLabel(event.vahanam, lang)}
        </p>
      ) : null}
      {event.schedule.length ? (
        <dl className="mt-2 space-y-1 border-t border-[#8a5a14]/30 pt-2 text-[0.8rem]">
          {event.schedule.map((s) => (
            <div key={s.activity} className="flex flex-wrap justify-between gap-x-3">
              <dt className="font-semibold text-[#7a3a0c]">{scheduleLabel(s.activity, lang)}</dt>
              <dd>{localizeDateText(s.time, lang)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {event.live_stream_url ? (
        <a href={event.live_stream_url} target="_blank" rel="noreferrer noopener" className="mt-2 inline-block text-sm text-[#7a3a0c] underline underline-offset-2">
          {t('liveStream')}
        </a>
      ) : null}
      <p className="mt-2 text-[0.65rem] text-[#7a4a22]">
        {t('source')}: {lang === 'ta' ? 'ஸ்ரீ வைஷ்ணவ நாள்காட்டி 2026–28' : event.source}
      </p>
    </article>
  );
};

interface TempleCardProps {
  temple: Temple;
  events: CalendarEvent[];
  defaultOpen: boolean;
}

export const TempleCard = ({ temple, events, defaultOpen }: TempleCardProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const name = lang === 'ta' ? temple.name_ta : temple.name_en;
  const moolavar = lang === 'ta' ? temple.moolavar_ta || temple.moolavar : temple.moolavar;
  const thayar = lang === 'ta' ? temple.thayar_ta || temple.thayar : temple.thayar;
  const mangalasasanam = lang === 'ta' ? temple.mangalasasanam_ta || temple.mangalasasanam : temple.mangalasasanam;
  const town = lang === 'ta' ? temple.location.town_ta : temple.location.town;
  const state = lang === 'ta' ? (STATE_TA[temple.location.state] ?? temple.location.state) : temple.location.state;
  const thumb = temple.deity_image.url ? temple.deity_image : temple.gallery[0];

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="overflow-hidden rounded-2xl border border-gold/30 bg-surface/80 shadow-[0_14px_34px_-18px_#000]">
      <Collapsible.Trigger className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-megha/20">
        <span className="h-16 w-14 shrink-0 overflow-hidden rounded-t-full rounded-b-lg border border-gold/50 bg-night">
          {thumb ? <LazyPicture image={thumb} alt="" sizes="80px" className="h-full w-full" /> : <TempleEmblem className="h-full w-full" label="" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{name}</span>
          <span className="block truncate text-xs text-muted">
            {town}
            {temple.divya_desam_no ? ` · ${t('divyaDesam')} ${temple.divya_desam_no}` : ''}
          </span>
          <span className="mt-1 block truncate text-xs text-gold-light">{events.map((e) => pick(e, 'title', lang)).join(' · ')}</span>
        </span>
        <motion.span animate={{ rotate: open ? 90 : 0 }} className="shrink-0 text-gold-light">
          <ChevronIcon />
        </motion.span>
      </Collapsible.Trigger>
      <AnimatePresence initial={false}>
        {open ? (
          <Collapsible.Content forceMount asChild>
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
              <div className="space-y-4 px-3 pb-4">
                <div className="space-y-3">
                  {events.map((e) => (
                    <EventBody key={e.event_id} event={e} />
                  ))}
                </div>
                <DeityImage temple={temple} name={moolavar || name} />
                <dl className="grid grid-cols-2 gap-3">
                  {moolavar ? <Field label={t('moolavar')}>{moolavar}</Field> : null}
                  {thayar ? <Field label={t('thayar')}>{thayar}</Field> : null}
                  {temple.divya_desam_no ? <Field label={t('divyaDesamNo')}>{temple.divya_desam_no}</Field> : null}
                  {mangalasasanam ? <Field label={t('mangalasasanam')}>{mangalasasanam}</Field> : null}
                  <Field label={t('location')}>
                    {town}, {state}
                    <a href={mapsUrl(temple)} target="_blank" rel="noreferrer noopener" className="mt-0.5 flex items-center gap-1 text-gold-light underline decoration-gold/50 underline-offset-2">
                      <MapPinIcon /> {t('openInMaps')}
                    </a>
                  </Field>
                </dl>
                {pick(temple, 'about', lang) ? <p className="text-sm leading-relaxed text-ink/85">{pick(temple, 'about', lang)}</p> : null}
                <Suspense fallback={null}>
                  <TempleGallery images={temple.gallery} name={name} />
                </Suspense>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  {temple.wikipedia_url ? (
                    <a href={temple.wikipedia_url} target="_blank" rel="noreferrer noopener" className="text-gold-light underline decoration-gold/50 underline-offset-2">
                      {t('sthalaPuranam')}
                    </a>
                  ) : null}
                  {temple.official_website ? (
                    <a href={temple.official_website} target="_blank" rel="noreferrer noopener" className="text-gold-light underline decoration-gold/50 underline-offset-2">
                      {t('officialSite')}
                    </a>
                  ) : null}
                </p>
              </div>
            </motion.div>
          </Collapsible.Content>
        ) : null}
      </AnimatePresence>
    </Collapsible.Root>
  );
};
