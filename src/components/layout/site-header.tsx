import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { useT } from '@/lib/i18n';
import { useCalendarStore } from '@/store/use-calendar-store';
import { Segmented } from '@/components/ui/segmented';
import { ReplayIcon } from '@/components/ui/icons';
import { ThirumanMark } from '@/components/emblems/emblems';
import { MantraToggle } from './mantra-toggle';
import { NAV_ITEMS, useNavAction } from './nav';

const GopuramTip = () => (
  <svg viewBox="0 0 28 10" className="absolute -bottom-0.5 left-1/2 h-2.5 w-7 -translate-x-1/2" aria-hidden="true">
    <path d="M0 10V8H5V5.500H9V3H12L14 0L16 3H19V5.500H23V8H28V10Z" fill="#d4af37" />
  </svg>
);

export const SiteHeader = ({ onReplay }: { onReplay: () => void }) => {
  const t = useT();
  const { pathname } = useLocation();
  const go = useNavAction();
  const lang = useCalendarStore((s) => s.lang);
  const setLang = useCalendarStore((s) => s.setLang);
  const [calendarInView, setCalendarInView] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    const el = pathname === '/' ? document.getElementById('calendar') : null;
    if (!el) {
      setCalendarInView(false);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => setCalendarInView(entry.isIntersecting), { rootMargin: '-45% 0px -50% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  const activeKey = pathname === '/' ? (calendarInView ? 'calendar' : 'home') : NAV_ITEMS.find((item) => !item.section && item.to === pathname)?.key;

  return (
    <header id="site-header" className="fixed inset-x-0 top-0 z-30 h-[var(--header-h)] border-b border-gold/30 bg-maroon transition-colors">
      <div className="mx-auto flex h-full max-w-[1500px] items-center gap-2 px-3 md:gap-3 md:px-6">
        <Link to="/" onClick={(e) => go(NAV_ITEMS[0], e)} className="flex min-w-0 items-center gap-2.5 text-left" aria-label={t('navHome')}>
          <ThirumanMark size={38} />
          <span className="min-w-0">
            <span className="text-gold-sheen block truncate font-display text-[1.05rem] font-bold leading-tight max-[379px]:hidden md:text-2xl">{t('appName')}</span>
            <span className="hidden truncate text-xs text-muted sm:block">{t('brandSub')}</span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center xl:flex" aria-label={t('menuTitle')}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              onClick={(e) => go(item, e)}
              aria-current={activeKey === item.key ? 'page' : undefined}
              className={`relative whitespace-nowrap px-2.5 py-2 text-sm transition-colors ${activeKey === item.key ? 'text-gold-light' : 'text-ink/80 hover:text-gold-light'}`}
            >
              {t(item.label)}
              {activeKey === item.key ? <GopuramTip /> : null}
            </Link>
          ))}
        </nav>
        <div className="ml-auto xl:ml-0">
          <MantraToggle />
        </div>
        <button type="button" onClick={onReplay} className="btn-chip hidden px-2.5 sm:inline-flex" title={t('replayIntro')} aria-label={t('replayIntro')}>
          <ReplayIcon />
        </button>
        <div>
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
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger asChild>
            <button type="button" className="btn-chip px-2.5 xl:hidden" aria-label={t('menuOpen')}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="sheet-overlay fixed inset-0 z-40 bg-black/65" />
            <Dialog.Content aria-describedby={undefined} className="sheet fixed inset-y-0 right-0 z-50 flex w-[min(86vw,340px)] flex-col overflow-y-auto border-l border-gold/40 bg-maroon p-5 shadow-[-20px_0_40px_-20px_#000]">
              <div className="flex items-center justify-between">
                <Dialog.Title className="font-display text-2xl font-bold text-gold-light">{t('menuTitle')}</Dialog.Title>
                <Dialog.Close asChild>
                  <button type="button" className="btn-chip px-2.5" aria-label={t('menuClose')}>
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </Dialog.Close>
              </div>
              <div className="kolam-strip my-4" aria-hidden="true" />
              <nav className="flex flex-col gap-1" aria-label={t('menuTitle')}>
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.key}
                    to={item.to}
                    onClick={(e) => {
                      setMenuOpen(false);
                      go(item, e);
                    }}
                    aria-current={activeKey === item.key ? 'page' : undefined}
                    className={`rounded-lg border px-4 py-3 text-lg transition-colors ${activeKey === item.key ? 'border-gold/60 bg-surface-2 text-gold-light' : 'border-transparent text-ink hover:border-gold/30 hover:bg-surface'}`}
                  >
                    {t(item.label)}
                  </Link>
                ))}
              </nav>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onReplay();
                }}
                className="btn-chip mt-6 self-start text-gold-light"
              >
                <ReplayIcon /> {t('replayIntro')}
              </button>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
};
