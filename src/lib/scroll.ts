export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollToEl = (el: Element | null | undefined, immediate = false) => {
  el?.scrollIntoView({ behavior: immediate || reducedMotion() ? 'instant' : 'smooth', block: 'start' });
};

export const scrollToId = (id: string, immediate = false) => scrollToEl(document.getElementById(id), immediate);

export const scrollToTop = (immediate = false) => window.scrollTo({ top: 0, behavior: immediate || reducedMotion() ? 'instant' : 'smooth' });

export const GOTO_TODAY = 'svdp:goto-today';

export const gotoTodayMonth = () => window.dispatchEvent(new CustomEvent(GOTO_TODAY));

export const readStore = (store: 'local' | 'session', key: string) => {
  try {
    return (store === 'local' ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
};

export const writeStore = (store: 'local' | 'session', key: string, value: string | null) => {
  try {
    const target = store === 'local' ? window.localStorage : window.sessionStorage;
    if (value === null) target.removeItem(key);
    else target.setItem(key, value);
  } catch {
    return;
  }
};
