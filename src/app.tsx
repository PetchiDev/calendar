import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { startAnalytics } from '@/lib/analytics';
import { dayMap } from '@/lib/calendar-data';
import { readStore, reducedMotion, scrollToId, scrollToTop, writeStore } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useWebGL } from '@/hooks/use-webgl';
import { preloadWhenIdle } from '@/lib/preload';
import { TempleIntro } from '@/components/landing/temple-intro';
import { PageLoader } from '@/components/layout/page-shell';
import { SiteHeader } from '@/components/layout/site-header';
import { BackToTop, SiteFooter } from '@/components/layout/site-footer';
import { TempleBackdrop } from '@/components/layout/temple-backdrop';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { HomePage } from '@/pages/home-page';

const AmbientScene = lazy(() => import('@/components/scene/ambient-scene'));
const DateDetailPanel = lazy(() => import('@/components/panel/date-detail-panel'));
const FestivalsPage = lazy(() => import('@/pages/festivals-page'));
const DivyaDesamsPage = lazy(() => import('@/pages/divya-desams-page'));
const AlwarsPage = lazy(() => import('@/pages/alwars-page'));
const SlokasPage = lazy(() => import('@/pages/slokas-page'));
const ContactPage = lazy(() => import('@/pages/contact-page'));
const NotFoundPage = lazy(() => import('@/pages/not-found-page'));

const INTRO_KEY = 'svdp.intro';

const shouldPlayIntro = () => {
  const deep = new URLSearchParams(window.location.search).get('date');
  return window.location.pathname === '/' && !readStore('session', INTRO_KEY) && !reducedMotion() && !(deep && dayMap.has(deep));
};

const Shell = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const home = location.pathname === '/';
  const lang = useCalendarStore((s) => s.lang);
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [introRun, setIntroRun] = useState(0);
  const [petals, setPetals] = useState(() => !intro);
  const [sceneReady, setSceneReady] = useState(false);
  const lastKey = useRef(location.key);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setSceneReady(true);
      preloadWhenIdle();
      startAnalytics();
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (lastKey.current === location.key) return undefined;
    lastKey.current = location.key;
    useCalendarStore.setState({ selectedDate: null, storyMonthId: null });
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!target) {
      scrollToTop(true);
      return undefined;
    }
    let tries = 0;
    let raf = requestAnimationFrame(function seek() {
      if (document.getElementById(target)) scrollToId(target, true);
      else if ((tries += 1) < 180) raf = requestAnimationFrame(seek);
      else scrollToTop(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [location.key, location.state]);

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
    if (window.location.pathname !== '/') navigate('/');
    scrollToTop(true);
    useCalendarStore.setState({ selectedDate: null, storyMonthId: null });
    setPetals(false);
    setIntroRun((n) => n + 1);
    setIntro(true);
  }, [navigate]);

  const startPetals = useCallback(() => setPetals(true), []);

  return (
    <>
      <TempleBackdrop hero={home} />
      {webgl && sceneReady && !reduced ? (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <AmbientScene />
          </Suspense>
        </ErrorBoundary>
      ) : null}
      <SiteHeader onReplay={replayIntro} />
      <main id="main">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage petals={petals} />} />
              <Route path="/festivals" element={<FestivalsPage />} />
              <Route path="/divya-desams" element={<DivyaDesamsPage />} />
              <Route path="/alwars-acharyas" element={<AlwarsPage />} />
              <Route path="/slokas" element={<SlokasPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <SiteFooter onReplay={replayIntro} />
      <BackToTop />
      {intro && home ? (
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
};

const IntroFailed = ({ onDone }: { onDone: () => void }) => {
  useEffect(() => onDone(), [onDone]);
  return null;
};

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Shell />
    </BrowserRouter>
  );
}
