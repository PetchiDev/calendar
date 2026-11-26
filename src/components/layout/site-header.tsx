import { useEffect, useState } from 'react';
import { useT, type UiKey } from '@/lib/i18n';
import { scrollToId } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { Segmented } from '@/components/ui/segmented';
import { ReplayIcon } from '@/components/ui/icons';
import { ThirumanMark } from '@/components/emblems/emblems';

const LINKS: { id: string; label: UiKey }[] = [
  { id: 'home', label: 'navHome' },
  { id: 'today', label: 'navToday' },
  { id: 'calendar', label: 'navCalendar' },
  { id: 'garuda-sevai', label: 'navGaruda' },
];

export const SiteHeader = ({ onReplay }: { onReplay: () => void }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const setLang = useCalendarStore((s) => s.setLang);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    LINKS.forEach((link) => {
      const el = document.getElementById(link.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <header id="site-header" className="fixed inset-x-0 top-0 z-30 h-[var(--header-h)] border-b border-gold/30 bg-maroon transition-colors">
      <div className="mx-auto flex h-full max-w-[1500px] items-center gap-2 px-3 md:gap-4 md:px-6">
        <button type="button" onClick={() => scrollToId('home')} className="flex min-w-0 items-center gap-2.5 text-left" aria-label={t('navHome')}>
          <ThirumanMark size={38} />
          <span className="min-w-0">
            <span className="text-gold-sheen block truncate font-display text-[1.05rem] font-bold leading-tight md:text-2xl">{t('appName')}</span>
            <span className="hidden truncate text-xs text-muted sm:block">{t('brandSub')}</span>
          </span>
        </button>
        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Sections">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToId(link.id)}
              aria-current={active === link.id ? 'true' : undefined}
              className={`relative px-3 py-2 text-sm transition-colors ${active === link.id ? 'text-gold-light' : 'text-ink/80 hover:text-gold-light'}`}
            >
              {t(link.label)}
              {active === link.id ? (
                <svg viewBox="0 0 28 10" className="absolute -bottom-0.5 left-1/2 h-2.5 w-7 -translate-x-1/2" aria-hidden="true">
                  <path d="M0 10V8H5V5.500H9V3H12L14 0L16 3H19V5.500H23V8H28V10Z" fill="#d4af37" />
                </svg>
              ) : null}
            </button>
          ))}
        </nav>
        <button type="button" onClick={onReplay} className="btn-chip ml-auto hidden px-2.5 sm:inline-flex lg:ml-0" title={t('replayIntro')} aria-label={t('replayIntro')}>
          <ReplayIcon />
        </button>
        <div className="ml-auto sm:ml-0">
          <Segmented
            id="lang"
            label="Language / மொழி"
            value={lang}
            onChange={(v) => setLang(v as 'en' | 'ta')}
            options={[
              { value: 'en', label: 'EN' },
              { value: 'ta', label: 'தமிழ்' },
            ]}
          />
        </div>
      </div>
    </header>
  );
};
