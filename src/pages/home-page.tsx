import { Link } from 'react-router-dom';
import { useT, type UiKey } from '@/lib/i18n';
import { VaishnavaCalendar } from '@/components/calendar/vaishnava-calendar';
import { ImportantUpdates } from '@/components/calendar/important-updates';
import { TodayDarshan } from '@/components/calendar/today-darshan';
import { Lotus } from '@/components/emblems/emblems';
import { GarudaSevai } from '@/components/landing/garuda-sevai';
import { TempleHero } from '@/components/landing/temple-hero';

const EXPLORE: { to: string; title: UiKey; body: UiKey }[] = [
  { to: '/festivals', title: 'navFestivals', body: 'exFest' },
  { to: '/divya-desams', title: 'ddTitle', body: 'exDivya' },
  { to: '/alwars-acharyas', title: 'azTitle', body: 'exAlwars' },
  { to: '/slokas', title: 'slTitle', body: 'exSlokas' },
];

const ExploreLinks = () => {
  const t = useT();
  return (
    <section className="relative z-10 mx-auto w-full max-w-[1500px] px-3 pb-[var(--space-section)] md:px-6" aria-labelledby="explore-title">
      <h2 id="explore-title" className="text-gold-sheen text-center font-display text-3xl font-bold md:text-4xl">
        {t('exploreTitle')}
      </h2>
      <div className="kolam-strip mx-auto mt-3 max-w-xs" aria-hidden="true" />
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {EXPLORE.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="silk pillar-card group flex h-full flex-col items-center py-6 text-center transition-transform duration-200 hover:-translate-y-1">
              <Lotus className="h-8 w-auto transition-transform duration-200 group-hover:scale-110" />
              <span className="mt-3 font-display text-2xl font-bold text-gold-light">{t(item.title)}</span>
              <span className="mt-1 text-sm leading-relaxed text-ink/85">{t(item.body)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const HomePage = ({ petals }: { petals: boolean }) => (
  <>
    <TempleHero petals={petals} />
    <ImportantUpdates />
    <TodayDarshan />
    <VaishnavaCalendar />
    <GarudaSevai />
    <ExploreLinks />
  </>
);
