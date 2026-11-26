import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

interface Petal {
  x: number;
  y: number;
  kind: number;
  size: number;
  fall: number;
  phase: number;
  spin: number;
  turn: number;
  depth: number;
}

const COLORS = [
  ['#fffdf5', '#e9dfc6'],
  ['#f7b9c4', '#e58fa0'],
  ['#3f9a44', '#2e7d32'],
];

const draw = (ctx: CanvasRenderingContext2D, petal: Petal) => {
  const s = petal.size;
  const [light, dark] = COLORS[petal.kind];
  ctx.fillStyle = light;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  if (petal.kind === 0) {
    ctx.ellipse(0, 0, s * 0.34, s * 0.52, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(0, -s * 0.6);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.1, 0, s * 0.6);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.1, 0, -s * 0.6);
  }
  ctx.fill();
  ctx.stroke();
  if (petal.kind === 2) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.lineTo(0, s * 0.5);
    ctx.stroke();
  }
};

export const PetalShower = ({ active }: { active: boolean }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!active || reduced || !canvas || !ctx) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const count = window.innerWidth < 768 ? 22 : 40;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = true;

    const spawn = (anywhere: boolean): Petal => {
      const depth = 0.45 + Math.random() * 0.55;
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -20,
        kind: Math.floor(Math.random() * 3),
        size: (9 + Math.random() * 9) * depth,
        fall: (22 + Math.random() * 30) * depth,
        phase: Math.random() * Math.PI * 2,
        spin: Math.random() * Math.PI * 2,
        turn: (Math.random() - 0.5) * 1.4,
        depth,
      };
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const petals = Array.from({ length: count }, () => spawn(true));

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      ctx.clearRect(0, 0, width, height);
      petals.forEach((petal, i) => {
        petal.y += petal.fall * dt;
        petal.phase += dt * 0.9;
        petal.spin += petal.turn * dt;
        petal.x += Math.sin(petal.phase) * 14 * dt;
        if (petal.y > height + 24) petals[i] = spawn(false);
        ctx.save();
        ctx.globalAlpha = 0.35 + petal.depth * 0.55;
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.spin);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(petal.phase * 1.3)));
        draw(ctx, petal);
        ctx.restore();
      });
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('resize', resize);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, reduced]);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
};
