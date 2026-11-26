import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import { scrollToId } from '@/lib/scroll';
import { ReplayIcon } from '@/components/ui/icons';
import { Chakra, Shanku, Thiruman, Thiruvadi } from '@/components/emblems/emblems';

export const SiteFooter = ({ onReplay }: { onReplay: () => void }) => {
  const t = useT();
  return (
    <footer className="relative z-10 mt-4 border-t border-gold/30 bg-maroon/80 pb-10">
      <div className="kolam-strip" aria-hidden="true" />
      <div className="mx-auto max-w-3xl px-4 pt-8 text-center">
        <div className="flex items-end justify-center gap-5">
          <Shanku className="h-10 w-auto" />
          <Thiruman className="h-14 w-auto" title="Thiruman" />
          <Chakra style={{ width: 42 }} />
        </div>
        <p className="text-gold-sheen mt-4 font-[family-name:var(--font-tamil)] text-xl font-bold" lang="ta">
          {t('tagline')}
        </p>
        <Thiruvadi className="mx-auto mt-4 h-10 w-auto" title="Thiruvadi" />
        <div className="mt-5 space-y-1 text-xs leading-relaxed text-muted">
          <p>{t('footerSource')}</p>
          <p>{t('footerMethod')}</p>
          <p>{t('confirmNote')}</p>
        </div>
        <button type="button" onClick={onReplay} className="btn-chip mt-5 text-gold-light">
          <ReplayIcon /> {t('replayIntro')}
        </button>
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
      onClick={() => scrollToId('home')}
      aria-label={t('backToTop')}
      title={t('backToTop')}
      tabIndex={shown ? 0 : -1}
      className={`fixed bottom-4 right-4 z-30 grid h-12 w-12 place-items-center rounded-full border border-gold bg-maroon shadow-[0_10px_20px_-8px_#000] transition-[opacity,transform,box-shadow] duration-300 hover:shadow-[0_0_22px_rgb(255_179_71/0.7)] ${shown ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
    >
      <Thiruvadi className="h-8 w-8" />
    </button>
  );
};
