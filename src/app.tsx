import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { dayMap } from '@/lib/calendar-data';
import { readStore, reducedMotion, scrollToId, writeStore } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useWebGL } from '@/hooks/use-webgl';
import { preloadWhenIdle } from '@/lib/preload';
import { VaishnavaCalendar } from '@/components/calendar/vaishnava-calendar';
import { FestivalRibbon, TodayDarshan } from '@/components/calendar/today-darshan';
import { GarudaSevai } from '@/components/landing/garuda-sevai';
import { TempleHero } from '@/components/landing/temple-hero';
import { TempleIntro } from '@/components/landing/temple-intro';
import { SiteHeader } from '@/components/layout/site-header';
import { BackToTop, SiteFooter } from '@/components/layout/site-footer';
import { ErrorBoundary } from '@/components/ui/error-boundary';

const AmbientScene = lazy(() => import('@/components/scene/ambient-scene'));
const DateDetailPanel = lazy(() => import('@/components/panel/date-detail-panel'));

const INTRO_KEY = 'svdp.intro';

const shouldPlayIntro = () => {
  const deep = new URLSearchParams(window.location.search).get('date');
  return !readStore('session', INTRO_KEY) && !reducedMotion() && !(deep && dayMap.has(deep));
};

export default function App() {
  const lang = useCalendarStore((s) => s.lang);
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [introRun, setIntroRun] = useState(0);
  const [petals, setPetals] = useState(() => !intro);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setSceneReady(true);
      preloadWhenIdle();
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const header = document.getElementById('site-header');
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      root.style.setProperty('--dawn', Math.max(0, 1 - y / (window.innerHeight * 0.85)).toFixed(3));
      header?.toggleAttribute('data-scrolled', y > 24);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const finishIntro = useCallback(() => {
    writeStore('session', INTRO_KEY, 'seen');
    setIntro(false);
    setPetals(true);
  }, []);

  const replayIntro = useCallback(() => {
    if (reducedMotion()) return;
    scrollToId('home', true);
    useCalendarStore.setState({ selectedDate: null, storyMonthId: null });
    setPetals(false);
    setIntroRun((n) => n + 1);
    setIntro(true);
  }, []);

  const startPetals = useCallback(() => setPetals(true), []);

  return (
    <>
      <div className="dawn-sky" aria-hidden="true" />
      {webgl && sceneReady && !reduced ? (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <AmbientScene />
          </Suspense>
        </ErrorBoundary>
      ) : null}
      <SiteHeader onReplay={replayIntro} />
      <main id="main">
        <TempleHero petals={petals} />
        <FestivalRibbon />
        <TodayDarshan />
        <VaishnavaCalendar />
        <GarudaSevai />
      </main>
      <SiteFooter onReplay={replayIntro} />
      <BackToTop />
      {intro ? (
        <ErrorBoundary fallback={<IntroFailed onDone={finishIntro} />}>
          <TempleIntro key={introRun} onDone={finishIntro} onPetals={startPetals} />
        </ErrorBoundary>
      ) : null}
      <ErrorBoundary>
        <Suspense fallback={null}>
          <DateDetailPanel />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}

const IntroFailed = ({ onDone }: { onDone: () => void }) => {
  useEffect(() => onDone(), [onDone]);
  return null;
};
