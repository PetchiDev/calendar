import type { MouseEvent, ReactNode } from 'react';
import { UI, useT } from '@/lib/i18n';
import { gotoTodayMonth, scrollToId } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { Chakra, Kuthuvilakku, Lotus, Shanku, Thiruman } from '@/components/emblems/emblems';
import { Garudazhwar } from '@/components/art/garudazhwar';
import { TempleVideo } from '@/components/ui/temple-video';
import { PetalShower } from './petal-shower';

type Tone = 'warm' | 'leaf' | 'sky';

export const INVOCATION = ['ஸ்ரீமதே ராமாநுஜாய நம:', 'ஸ்ரீமதே நிகமாந்த மஹா தேஶிகாய நம:'];

const VERSE: { text: string; tone: Tone; dash?: boolean }[][] = [
  [
    { text: 'ஆழ்வார்கள் ஆசாரியர் அருளை*', tone: 'warm' },
    { text: 'இவ் வுலகினிலே', tone: 'leaf' },
  ],
  [
    { text: 'வாழ்வார்கள் தம்மிடையே', tone: 'leaf' },
    { text: 'பரப்பிடவே*', tone: 'leaf' },
    { text: 'ஆள்வானே!', tone: 'sky', dash: true },
  ],
  [
    { text: 'ஞாலத்தில் அணுவின்சிறு', tone: 'warm' },
    { text: 'மதியுடைஇவ் வேழைக்குக்*', tone: 'warm' },
  ],
  [
    { text: 'காலத்தில் அருளாயோ?', tone: 'leaf' },
    { text: 'கார்முகிலே!', tone: 'leaf' },
  ],
];

const TONE: Record<Tone, string> = {
  warm: 'text-[#ffd9a0]',
  leaf: 'text-[#c9ecc0]',
  sky: 'text-[#bcd3ff]',
};

interface LotusButtonProps {
  onClick: () => void;
  outline?: boolean;
  children: ReactNode;
}

export const LotusButton = ({ onClick, outline, children }: LotusButtonProps) => {
  const press = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.left = `${e.clientX - rect.left}px`;
    dot.style.top = `${e.clientY - rect.top}px`;
    e.currentTarget.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
    onClick();
  };
  return (
    <button type="button" onClick={press} className={`btn-lotus ${outline ? 'btn-lotus--outline' : ''}`}>
      {outline ? null : <Lotus className="h-5 w-auto shrink-0" />}
      {children}
    </button>
  );
};

const Bilingual = ({ id }: { id: 'ctaToday' | 'ctaCalendar' }) => {
  const lang = useCalendarStore((s) => s.lang);
  const other = lang === 'ta' ? 'en' : 'ta';
  return (
    <span className="flex flex-col">
      <span className="text-[0.95rem] sm:text-base">{UI[lang][id]}</span>
      <span className="text-[0.7rem] font-normal opacity-80" lang={other}>
        {UI[other][id]}
      </span>
    </span>
  );
};

export const TempleHero = ({ petals }: { petals: boolean }) => {
  const t = useT();
  return (
    <section id="home" className="relative z-10 flex min-h-[100vh] min-h-[100svh] flex-col overflow-hidden pt-[var(--header-h)]">
      <TempleVideo scene="hero-sannidhi" />
      <div className="hero-kolam" aria-hidden="true" />
      <div className="lamp-vignette" aria-hidden="true" />
      <PetalShower active={petals} />
      <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 items-center gap-8 px-4 pb-24 pt-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:px-8 lg:pb-12">
        <div className="text-center">
          <div className="flex items-end justify-center gap-4 sm:gap-8">
            <Shanku data-hero="shanku" title="Shanku" className="h-16 w-auto drop-shadow-[0_0_14px_rgb(255_179_71/0.55)] sm:h-24" />
            <Thiruman data-hero="thiruman" grain title="Thiruman" className="h-24 w-auto drop-shadow-[0_0_18px_rgb(255_253_245/0.4)] sm:h-36" />
            <span data-hero="chakra" className="block w-16 drop-shadow-[0_0_14px_rgb(255_179_71/0.7)] sm:w-24">
              <Chakra spin="slow" title="Sudarshana Chakra" />
            </span>
          </div>
          <h1 data-hero="title" className="shimmer-sweep mt-5 font-[family-name:var(--font-title)] text-[1.9rem] font-bold leading-tight sm:text-5xl xl:text-6xl">
            {t('appName')}
          </h1>
          <p data-hero="title" className="mt-2 text-xs uppercase tracking-[0.24em] text-gold-light/90 sm:text-sm">
            {t('brandSub')}
          </p>
          <div className="mt-5 font-[family-name:var(--font-tamil)] font-bold text-gold-light" lang="ta">
            {INVOCATION.map((line) => (
              <p key={line} data-hero-type={line} aria-label={line} className="min-h-[1.6em] text-balance text-[1.05rem] leading-snug sm:text-2xl">
                {line}
              </p>
            ))}
          </div>
          <div data-hero="verse" lang="ta" className="mx-auto mt-4 max-w-2xl font-[family-name:var(--font-tamil)] font-bold" style={{ textShadow: '0 2px 8px rgb(27 4 4 / 0.9)' }}>
            <div className="mx-auto mb-3 h-px w-40 bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden="true" />
            {VERSE.map((line) => (
              <p key={line[0].text} className="text-[0.86rem] leading-[1.7] xs:text-[0.95rem] sm:text-lg">
                {line.map((part) => (
                  <span key={part.text} className={`${TONE[part.tone]} inline-block whitespace-nowrap px-[0.14em]`}>
                    {part.dash ? <span className={TONE.warm}>-- </span> : null}
                    {part.text}
                  </span>
                ))}
              </p>
            ))}
          </div>
          <div data-hero="cta" className="mt-7 flex flex-wrap items-stretch justify-center gap-3">
            <LotusButton onClick={() => scrollToId('today')}>
              <Bilingual id="ctaToday" />
            </LotusButton>
            <LotusButton outline onClick={gotoTodayMonth}>
              <Bilingual id="ctaCalendar" />
            </LotusButton>
          </div>
        </div>
        <div data-hero="garuda" className="mx-auto w-full">
          <Garudazhwar title={t('garudaAlt')} className="mx-auto h-auto w-[min(88%,430px)] lg:w-[min(100%,470px)]" />
        </div>
      </div>
      <Kuthuvilakku data-hero="lamp-left" title="Kuthuvilakku" className="pointer-events-none absolute bottom-0 left-1 h-32 w-auto sm:left-4 sm:h-52" />
      <Kuthuvilakku data-hero="lamp-right" className="pointer-events-none absolute bottom-0 right-1 h-32 w-auto sm:right-4 sm:h-52" />
    </section>
  );
};
