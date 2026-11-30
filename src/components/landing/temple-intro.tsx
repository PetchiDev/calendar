import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useT } from '@/lib/i18n';
import { BellIcon } from '@/components/emblems/emblems';

interface TempleIntroProps {
  onDone: () => void;
  onPetals: () => void;
}

const graphemes = (text: string) => {
  const Segmenter = (Intl as unknown as { Segmenter?: new (locale: string, options: { granularity: 'grapheme' }) => { segment: (input: string) => Iterable<{ segment: string }> } }).Segmenter;
  return Segmenter ? Array.from(new Segmenter('ta', { granularity: 'grapheme' }).segment(text), (part) => part.segment) : Array.from(text);
};

export const TempleIntro = ({ onDone, onPetals }: TempleIntroProps) => {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const done = useRef(onDone);
  const petals = useRef(onPetals);
  done.current = onDone;
  petals.current = onPetals;

  useLayoutEffect(() => {
    const hero = document.getElementById('home');
    if (!hero || !root.current) {
      done.current();
      return undefined;
    }
    const pick = (selector: string) => Array.from(hero.querySelectorAll<HTMLElement>(selector));
    const typed = pick('[data-hero-type]').map((el) => {
      const full = el.dataset.heroType ?? '';
      const shown = document.createElement('span');
      const rest = document.createElement('span');
      rest.style.opacity = '0';
      return { el, full, parts: graphemes(full), shown, rest };
    });
    const restoreText = () => typed.forEach(({ el, full }) => (el.textContent = full));
    const mobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: () => done.current() });
      timeline.current = tl;
      typed.forEach(({ el, full, shown, rest }) => {
        shown.textContent = '';
        rest.textContent = full;
        el.replaceChildren(shown, rest);
      });

      tl.to('.door--left', { rotateY: -104, duration: 1.8, ease: 'power3.inOut' }, 0.15);
      tl.to('.door--right', { rotateY: 104, duration: 1.8, ease: 'power3.inOut' }, 0.15);
      tl.set(root.current, { pointerEvents: 'none' }, 1.2);
      tl.set('.door-stage', { display: 'none' }, 2);

      tl.fromTo(pick('[data-hero="thiruman"] [data-draw="u"]'), { scaleY: 0, opacity: 0, transformOrigin: '50% 0%' }, { scaleY: 1, opacity: 1, duration: 1, ease: 'power1.inOut' }, 0.9);
      tl.fromTo(pick('[data-hero="thiruman"] [data-draw="line"]'), { scaleY: 0, opacity: 0, transformOrigin: '50% 100%' }, { scaleY: 1, opacity: 1, duration: 0.5, ease: 'power1.out' }, 1.9);
      tl.fromTo(pick('[data-hero="thiruman"] [data-draw="base"]'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.9);

      tl.fromTo(pick('[data-hero="chakra"]'), { x: -90, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, 2);
      tl.fromTo(pick('[data-hero="shanku"]'), { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, 2);

      tl.fromTo(pick('[data-hero="lamp-left"] [data-lamp="flames"]'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.5);
      tl.fromTo(pick('[data-hero="lamp-right"] [data-lamp="flames"]'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 3);
      tl.call(() => petals.current(), [], 2.8);

      tl.fromTo(pick('[data-hero="garuda"]'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.4 }, 3);
      tl.fromTo(pick('[data-hero="title"]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.15 }, 3.3);

      typed.forEach(({ parts, shown, rest }, i) => {
        const state = { n: 0 };
        tl.to(
          state,
          {
            n: parts.length,
            duration: 0.75,
            ease: 'none',
            onUpdate: () => {
              const count = Math.round(state.n);
              shown.textContent = parts.slice(0, count).join('');
              rest.textContent = parts.slice(count).join('');
            },
          },
          4 + i * 0.8,
        );
      });

      tl.fromTo(pick('[data-hero="verse"], [data-hero="cta"]'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 }, 5.1);
      if (mobile) tl.timeScale(1.95);
    }, root);

    return () => {
      ctx.revert();
      restoreText();
      timeline.current = null;
    };
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[45]">
      <div className="door-stage absolute inset-0" aria-hidden="true">
        <div className="door door--left">
          <BellIcon className="bell-swing absolute right-6 top-10 h-12 w-auto" />
          <BellIcon className="bell-swing absolute right-24 top-10 h-9 w-auto" style={{ animationDelay: '-0.8s' }} />
          <span className="absolute right-4 top-1/2 h-16 w-16 -translate-y-1/2 rounded-full border-[6px] border-[#d4af37] shadow-[inset_0_0_0_2px_#6b4d10,0_4px_10px_rgb(0_0_0/0.6)]" />
        </div>
        <div className="door door--right">
          <BellIcon className="bell-swing absolute left-6 top-10 h-12 w-auto" style={{ animationDelay: '-0.4s' }} />
          <BellIcon className="bell-swing absolute left-24 top-10 h-9 w-auto" style={{ animationDelay: '-1.2s' }} />
          <span className="absolute left-4 top-1/2 h-16 w-16 -translate-y-1/2 rounded-full border-[6px] border-[#d4af37] shadow-[inset_0_0_0_2px_#6b4d10,0_4px_10px_rgb(0_0_0/0.6)]" />
        </div>
      </div>
      <button type="button" onClick={() => timeline.current?.progress(1)} className="btn-chip pointer-events-auto absolute right-4 top-[calc(var(--header-h)+12px)] z-10 text-gold-light">
        {t('skip')}
      </button>
    </div>
  );
};
