import { useMemo } from 'react';
import { motion } from 'motion/react';
import { FIRST_DATE, pagesFor, templeMap, upcomingEvents } from '@/lib/calendar-data';
import { shortDate } from '@/lib/tamil-date';
import { useT, type UiKey } from '@/lib/i18n';
import { useCalendarStore } from '@/store/use-calendar-store';
import { Chakra, GarudazhwarIcon, MoonPhase, ThirumanMark } from '@/components/emblems/emblems';

const swatch = (className: string, style?: React.CSSProperties) => <span className={`inline-block h-3.5 w-5 rounded-[4px] border border-gold-deep ${className}`} style={style} />;

const legend: { icon: React.ReactNode; key: UiKey }[] = [
  { icon: <ThirumanMark size={16} />, key: 'legendThiruman' },
  { icon: <ThirumanMark size={20} pulse />, key: 'legendMajorThiruman' },
  { icon: <Chakra style={{ width: 20 }} />, key: 'legendChakra' },
  { icon: <GarudazhwarIcon className="h-5 w-5 text-gold-light" />, key: 'legendGaruda' },
  { icon: <MoonPhase phase={10} size={15} />, key: 'legendMoon' },
  { icon: swatch('', { background: '#fff4e0', boxShadow: 'inset 0 3px 0 #2e7d32' }), key: 'legendEkadasiCell' },
  { icon: swatch('', { background: '#1a237e' }), key: 'legendGovinda' },
  { icon: swatch('', { background: 'var(--kolam-ink) center / 14px 14px, #fff4e0' }), key: 'legendKolam' },
];

export const Legend = ({ className }: { className?: string }) => {
  const t = useT();
  return (
    <div className={className}>
      <h3 className="mb-2 text-xs uppercase tracking-[0.2em] text-gold-light/85">{t('legendTitle')}</h3>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink/90">
        {legend.map((item) => (
          <li key={item.key} className="flex items-center gap-1.5">
            <span className="grid w-6 place-items-center">{item.icon}</span>
            {t(item.key)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export const UpcomingList = ({ onPick }: { onPick: (iso: string) => void }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const filters = useCalendarStore((s) => s.filters);
  const today = useCalendarStore((s) => s.todayIso);
  const view = useCalendarStore((s) => s.view);
  const active = useCalendarStore((s) => s.activeIndex);

  const from = [today, FIRST_DATE, pagesFor(view)[active]?.start ?? FIRST_DATE].sort().at(-1)!;
  const items = useMemo(() => upcomingEvents(from, filters, 7), [filters, from]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h3 className="mb-3 shrink-0 font-display text-xl font-bold text-gold-light">{t('upcoming')}</h3>
      {items.length === 0 ? <p className="text-sm text-muted">{t('noUpcoming')}</p> : null}
      <ul key={from} className="upcoming-list min-h-0 flex-1 space-y-1 overflow-hidden">
        {items.map(({ day, event }) => (
          <li key={event[0]}>
            <motion.button
              type="button"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onPick(day.d)}
              className="flex w-full items-start gap-3 rounded-lg p-2 text-left transition-colors hover:bg-megha/30"
            >
              <span className="w-12 shrink-0 pt-0.5 text-xs leading-tight text-gold-light">{shortDate(day.d, lang)}</span>
              <span className="min-w-0 text-sm leading-snug">
                <span className="block">{lang === 'ta' ? event[4] || event[3] : event[3]}</span>
                {event[1] ? <span className="block truncate text-xs text-muted">{lang === 'ta' ? templeMap.get(event[1])?.location.town_ta : templeMap.get(event[1])?.location.town}</span> : null}
              </span>
            </motion.button>
          </li>
        ))}
      </ul>
    </div>
  );
};
