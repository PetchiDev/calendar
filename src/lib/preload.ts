import { loadDetails } from './load-details';

let done = false;

export const preloadDetails = () => {
  if (done) return;
  done = true;
  void loadDetails().catch(() => {
    done = false;
  });
  void import('@/components/panel/date-detail-panel');
};

export const preloadWhenIdle = () => {
  const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 1500));
  idle(() => preloadDetails());
};
