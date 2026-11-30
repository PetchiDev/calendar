import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type TouchEvent } from 'react';
import { dayMap, filtersActive, FIRST_DATE, LAST_DATE, pageIndexForDate, pagesFor } from '@/lib/calendar-data';
import { addDays } from '@/lib/date-utils';
import { longDate } from '@/lib/tamil-date';
import { useT } from '@/lib/i18n';
import { GOTO_TODAY, scrollToEl } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { preloadDetails } from '@/lib/preload';
import { FilterIcon } from '@/components/ui/icons';
import type { ViewMode } from '@/lib/types';
import { CalendarFilters, CalendarNav, ViewSwitch } from './calendar-filters';
import { MonthLeaf } from './month-leaf';
import { Legend, UpcomingList } from './upcoming-list';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const inRange = (iso: string) => (iso < FIRST_DATE ? FIRST_DATE : iso > LAST_DATE ? LAST_DATE : iso);

const clearLeaf = (stage: HTMLElement) => {
  const leaf = stage.firstElementChild as HTMLElement | null;
  if (!leaf) return;
  leaf.style.transform = '';
  leaf.style.opacity = '';
  leaf.style.transformOrigin = '';
};

export const VaishnavaCalendar = () => {
  const view = useCalendarStore((s) => s.view);
  const setView = useCalendarStore((s) => s.setView);
  const lang = useCalendarStore((s) => s.lang);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const armDate = useCalendarStore((s) => s.armDate);
  const setActiveIndex = useCalendarStore((s) => s.setActiveIndex);
  const todayIso = useCalendarStore((s) => s.todayIso);
  const anyFilter = useCalendarStore((s) => filtersActive(s.filters));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const reduced = useReducedMotion();
  const t = useT();
  const pages = useMemo(() => pagesFor(view), [view]);
  const stack = useRef<HTMLDivElement>(null);
  const [firstShown, setFirstShown] = useState(() => pageIndexForDate(view, inRange(todayIso)));
  const firstRef = useRef(firstShown);
  const reveal = useRef<{ index: number; focusIso?: string } | null>(null);
  firstRef.current = firstShown;
  const lastTile = useRef<HTMLElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const jump = useCallback(
    (index: number, immediate = false, focusIso?: string) => {
      const next = Math.max(0, Math.min(pagesFor(useCalendarStore.getState().view).length - 1, index));
      if (next < firstRef.current) {
        reveal.current = { index: next, focusIso };
        setActiveIndex(next);
        setFirstShown(next);
        return;
      }
      const el = stack.current?.querySelector<HTMLElement>(`[data-page="${next}"]`);
      if (!el) return;
      setActiveIndex(next);
      scrollToEl(el, immediate);
    },
    [setActiveIndex],
  );

  useLayoutEffect(() => {
    const want = reveal.current;
    if (!want) return;
    reveal.current = null;
    scrollToEl(stack.current?.querySelector<HTMLElement>(`[data-page="${want.index}"]`), true);
    if (want.focusIso) stack.current?.querySelector<HTMLElement>(`[data-iso="${want.focusIso}"]`)?.focus({ preventScroll: true });
  }, [firstShown]);

  useEffect(() => {
    setActiveIndex(firstRef.current);
  }, [setActiveIndex]);

  useEffect(() => {
    const root = stack.current;
    if (!root) return undefined;
    const stages = Array.from(root.querySelectorAll<HTMLElement>('[data-page]'));
    const live = new Set<HTMLElement>();
    let frame = 0;

    const update = () => {
      frame = 0;
      if (reduced) return;
      const vh = window.innerHeight;
      live.forEach((stage) => {
        const leaf = stage.firstElementChild as HTMLElement | null;
        if (!leaf) return;
        const rect = stage.getBoundingClientRect();
        const enter = 1 - ease(clamp01((vh - rect.top) / (vh * 0.3)));
        const exit = ease(clamp01((vh * 0.28 - rect.bottom) / (vh * 0.28)));
        if (enter > 0.002) {
          leaf.style.transformOrigin = '50% 100%';
          leaf.style.transform = `rotateX(${(enter * 14).toFixed(2)}deg) translateY(${(enter * 34).toFixed(1)}px)`;
          leaf.style.opacity = (1 - enter * 0.4).toFixed(3);
        } else if (exit > 0.002) {
          leaf.style.transformOrigin = '50% 0%';
          leaf.style.transform = `rotateX(${(-exit * 20).toFixed(2)}deg) translateY(${(-exit * 12).toFixed(1)}px)`;
          leaf.style.opacity = (1 - exit * 0.45).toFixed(3);
        } else {
          clearLeaf(stage);
        }
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const near = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const stage = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            live.add(stage);
            stage.setAttribute('data-live', '');
          } else {
            live.delete(stage);
            stage.removeAttribute('data-live');
            clearLeaf(stage);
          }
        });
        schedule();
      },
      { rootMargin: '12% 0px' },
    );
    const centre = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveIndex(Number((entry.target as HTMLElement).dataset.page));
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    stages.forEach((stage) => {
      near.observe(stage);
      centre.observe(stage);
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      centre.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      stages.forEach(clearLeaf);
    };
  }, [pages, firstShown, reduced, setActiveIndex]);

  useEffect(() => {
    const deep = new URLSearchParams(window.location.search).get('date');
    if (!deep || !dayMap.has(deep)) return;
    const idx = pageIndexForDate(useCalendarStore.getState().view, deep);
    requestAnimationFrame(() => jump(idx, true));
    selectDate(deep);
  }, [jump, selectDate]);

  useEffect(() => {
    const goToday = () => jump(pageIndexForDate(useCalendarStore.getState().view, inRange(useCalendarStore.getState().todayIso)));
    window.addEventListener(GOTO_TODAY, goToday);
    return () => window.removeEventListener(GOTO_TODAY, goToday);
  }, [jump]);

  const changeView = useCallback(
    (next: ViewMode) => {
      const state = useCalendarStore.getState();
      const current = pagesFor(state.view)[state.activeIndex];
      const idx = pageIndexForDate(next, inRange(state.selectedDate ?? current?.start ?? FIRST_DATE));
      setFirstShown(Math.min(idx, pageIndexForDate(next, inRange(state.todayIso))));
      setView(next);
      setActiveIndex(idx);
      requestAnimationFrame(() => requestAnimationFrame(() => jump(idx, true)));
    },
    [jump, setActiveIndex, setView],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse' || reduced) return;
      const tile = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]');
      if (tile !== lastTile.current) {
        if (lastTile.current) {
          lastTile.current.style.removeProperty('--rx');
          lastTile.current.style.removeProperty('--ry');
        }
        lastTile.current = tile;
      }
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2)}deg`);
      tile.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2)}deg`);
    },
    [reduced],
  );

  const onPointerLeave = useCallback(() => {
    if (!lastTile.current) return;
    lastTile.current.style.removeProperty('--rx');
    lastTile.current.style.removeProperty('--ry');
    lastTile.current = null;
  }, []);

  const onClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const tile = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]');
      if (tile?.dataset.iso) selectDate(tile.dataset.iso);
    },
    [selectDate],
  );

  const moveFocus = useCallback(
    (iso: string) => {
      const state = useCalendarStore.getState();
      const idx = pageIndexForDate(state.view, iso);
      armDate(iso);
      const cell = stack.current?.querySelector<HTMLElement>(`[data-iso="${iso}"]`);
      cell?.focus({ preventScroll: true });
      if (idx !== state.activeIndex) jump(idx, false, iso);
      else cell?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' });
    },
    [armDate, jump, reduced],
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const iso = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]')?.dataset.iso;
      const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[e.key];
      if (!iso || !step) return;
      e.preventDefault();
      const next = addDays(iso, step);
      if (next >= FIRST_DATE && next <= LAST_DATE) moveFocus(next);
    },
    [moveFocus],
  );

  const onTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);

  const onTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (!touchStart.current) return;
      const dx = e.changedTouches[0].clientX - touchStart.current.x;
      const dy = e.changedTouches[0].clientY - touchStart.current.y;
      touchStart.current = null;
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.6) jump(useCalendarStore.getState().activeIndex + (dx < 0 ? 1 : -1));
    },
    [jump],
  );

  const pickUpcoming = useCallback(
    (iso: string) => {
      jump(pageIndexForDate(useCalendarStore.getState().view, iso));
      selectDate(iso);
    },
    [jump, selectDate],
  );

  const banner = todayIso < FIRST_DATE ? `${t('startsOn')} ${longDate(FIRST_DATE, lang)}` : todayIso > LAST_DATE ? `${t('endedOn')} ${longDate(LAST_DATE, lang)}` : null;

  return (
    <section id="calendar" className="relative z-10 mx-auto w-full max-w-[1500px] px-2 pb-[var(--space-section)] pt-[var(--space-section)] xs:px-3 md:px-6">
      <div className="mb-3 flex flex-col gap-3 px-1 md:mb-4">
        <div className="flex items-center justify-between gap-2 sm:hidden">
          <ViewSwitch id="view-mobile" onView={changeView} />
          <button type="button" className="btn-chip relative shrink-0 px-2.5" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} aria-label={t('filterScope')}>
            <FilterIcon />
            {anyFilter ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-gold-light" /> : null}
          </button>
        </div>
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className={filtersOpen ? 'block' : 'hidden sm:block'}>
            <CalendarFilters />
          </div>
          {banner ? <p className="rounded-full border border-gold/30 bg-surface/70 px-3 py-1.5 text-center text-xs text-gold-light lg:text-right">{banner}</p> : null}
        </div>
      </div>
      <div id="calendar-nav" className="sticky top-[var(--header-h)] z-20 -mx-1 mb-1 rounded-b-2xl border border-t-0 border-gold/30 bg-maroon p-1.5 shadow-[0_12px_18px_-12px_#000]">
        <CalendarNav pages={pages} onJump={jump} onView={changeView} />
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_288px]">
        <div
          ref={stack}
          className="flex min-w-0 flex-col gap-6 md:gap-8"
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          onPointerDown={preloadDetails}
          onClick={onClick}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onFocus={(e) => {
            const iso = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]')?.dataset.iso;
            if (iso) armDate(iso);
          }}
        >
          {pages.map((page, i) => (i < firstShown ? null : <MonthLeaf key={page.key} page={page} index={i} last={i === pages.length - 1} onJump={jump} />))}
        </div>
        <aside className="silk sticky top-[calc(var(--header-h)+66px)] mt-9 hidden h-[min(46rem,calc(100svh-var(--header-h)-90px))] flex-col p-5 xl:flex">
          <UpcomingList onPick={pickUpcoming} />
          <div className="kolam-strip my-4 shrink-0" aria-hidden="true" />
          <Legend className="shrink-0" />
        </aside>
      </div>
      <Legend className="silk mt-6 p-4 xl:hidden" />
    </section>
  );
};
