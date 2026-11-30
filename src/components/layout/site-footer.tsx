import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsEnabled } from '@/lib/analytics';
import { useT } from '@/lib/i18n';
import { scrollToTop } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { ReplayIcon } from '@/components/ui/icons';
import { ChakraEmblem, Shanku, Thiruman, Thiruvadi } from '@/components/emblems/emblems';
import { FooterDonate } from './footer-donate';
import { NAV_ITEMS, useNavAction } from './nav';
import { BACKDROP_CREDIT } from './temple-backdrop';

export const SiteFooter = ({ onReplay }: { onReplay: () => void }) => {
  const t = useT();
  const go = useNavAction();
  const ta = useCalendarStore((s) => s.lang) === 'ta';
  return (
    <footer className="relative z-10 mt-4 border-t border-gold/30 bg-maroon/90 pb-10">
      <div className="kolam-strip" aria-hidden="true" />
      <div className="mx-auto grid max-w-[1500px] grid-cols-1 px-4 pt-8 text-center xl:grid-cols-[minmax(0,1fr)_minmax(0,48rem)_minmax(0,1fr)] xl:gap-x-6">
        <div className="mx-auto w-full max-w-3xl xl:col-start-2 xl:row-start-1">
          <div className="flex items-end justify-center gap-5">
            <ChakraEmblem className="h-14 w-auto" />
            <Thiruman className="h-14 w-auto" title="Thiruman" />
            <Shanku className="h-14 w-auto" />
          </div>
          <p className={`text-gold-sheen mt-4 font-bold [overflow-wrap:anywhere] ${ta ? 'font-[family-name:var(--font-tamil)] text-xl' : 'font-display text-2xl'}`} lang={ta ? 'ta' : 'sa-Latn'}>
            {t('tagline')}
          </p>
          <Thiruvadi className="mx-auto mt-4 h-10 w-auto" title="Thiruvadi" />
          <nav className="mt-4 flex flex-wrap justify-center gap-x-2 gap-y-1 text-sm" aria-label={t('menuTitle')}>
            {NAV_ITEMS.map((item) => (
              <Link key={item.key} to={item.to} onClick={(e) => go(item, e)} className="inline-flex min-h-[36px] items-center px-2 text-ink/85 underline-offset-4 transition-colors hover:text-gold-light hover:underline">
                {t(item.label)}
              </Link>
            ))}
          </nav>
        </div>
        <FooterDonate className="mt-6 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:self-center" />
        <div className="mx-auto w-full max-w-3xl xl:col-start-2 xl:row-start-2">
          <div className="mt-5 space-y-1 text-xs leading-relaxed text-muted">
            <p>{t('footerSource')}</p>
            <p>{t('footerMethod')}</p>
            <p>{t('confirmNote')}</p>
            {analyticsEnabled ? <p>{t('analyticsNote')}</p> : null}
            <p>
              {t('photoCredit')}: {BACKDROP_CREDIT.label}.{' '}
              <a href={BACKDROP_CREDIT.href} target="_blank" rel="noreferrer noopener" className="inline-block py-1.5 underline decoration-gold/50 underline-offset-2 hover:text-gold-light">
                {BACKDROP_CREDIT.credit}
              </a>
            </p>
          </div>
          <button type="button" onClick={onReplay} className="btn-chip mt-5 text-gold-light">
            <ReplayIcon /> {t('replayIntro')}
          </button>
        </div>
      </div>
    </footer>
  );
};

export const BackToTop = () => {
  const t = useT();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => scrollToTop()}
      aria-label={t('backToTop')}
      title={t('backToTop')}
      tabIndex={shown ? 0 : -1}
      className={`fixed bottom-4 right-4 z-30 grid h-12 w-12 place-items-center rounded-full border border-gold bg-maroon shadow-[0_10px_20px_-8px_#000] transition-[opacity,transform,box-shadow] duration-300 hover:shadow-[0_0_22px_rgb(255_179_71/0.7)] ${shown ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
    >
      <Thiruvadi className="h-8 w-8" />
    </button>
  );
};
