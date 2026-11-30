import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Adds `is-visible` to the element the first time it scrolls into view.
 * Elements styled with `.reveal` (theme.css) fade and rise in when that happens.
 */
export function useReveal<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add('is-visible');
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

export function Reveal({
  children,
  className = '',
  style,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: 'div' | 'section' | 'li' | 'ol' | 'footer';
}) {
  const ref = useReveal<HTMLElement>();
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal ${className}`} style={style}>
      {children}
    </Tag>
  );
}

/**
 * Tilts its child in 3D toward the pointer, with a soft glare that follows it.
 * Only active for fine pointers (mouse/trackpad) and when motion is allowed.
 */
export function Tilt({ children, max = 14, className = '' }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion());
  }, []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !enabled) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; // 0..1
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * max * 2}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * max * 2}deg`);
    el.style.setProperty('--gx', `${x * 100}%`);
    el.style.setProperty('--gy', `${y * 100}%`);
    el.style.setProperty('--glare', '1');
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glare', '0');
  };

  return (
    <div className={`tilt-scene ${className}`}>
      <div ref={ref} className="tilt" onPointerMove={onMove} onPointerLeave={onLeave}>
        {children}
        <div className="tilt-glare" aria-hidden />
      </div>
    </div>
  );
}

/**
 * A slowly turning globe of dots, drawn on a 2D canvas with a simple 3D projection.
 * Dragging or moving the pointer nudges its spin. Reads the accent color from CSS so
 * it follows the light/dark theme. Pauses when off screen or the tab is hidden.
 */
export function DotGlobe({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();

    // Fibonacci sphere: evenly spread points
    const N = 520;
    const pts: [number, number, number][] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }

    // A few orbiting "satellites" on tilted rings
    const rings = [
      { tilt: 0.45, speed: 0.6, radius: 1.32, phase: 0 },
      { tilt: -0.9, speed: -0.42, radius: 1.5, phase: 2.1 },
    ];

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let accent = '#1f6b63';
    let ink = '#1d1b17';
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      accent = cs.getPropertyValue('--accent').trim() || accent;
      ink = cs.getPropertyValue('--ink-faint').trim() || ink;
    };
    readColors();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', readColors);

    let rotY = 0.6;
    let rotX = -0.35;
    let velY = 0.0022;
    let targetTiltX = -0.35;
    const onPointer = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      velY = 0.0022 + nx * 0.006;
      targetTiltX = -0.35 + ny * 0.5;
    };
    if (!reduced) window.addEventListener('pointermove', onPointer, { passive: true });

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.36;
      const cx = w / 2;
      const cy = h / 2;
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const persp = 3.2;

      for (const [x0, y0, z0] of pts) {
        // rotate around Y, then X
        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;
        const s = persp / (persp - z2);
        const depth = (z2 + 1) / 2; // 0 back .. 1 front
        ctx.globalAlpha = 0.12 + depth * 0.78;
        ctx.fillStyle = depth > 0.55 ? accent : ink;
        ctx.beginPath();
        ctx.arc(cx + x1 * R * s, cy + y2 * R * s, 0.6 + depth * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // orbit rings + satellites
      for (const ring of rings) {
        const ct = Math.cos(ring.tilt), st = Math.sin(ring.tilt);
        ctx.globalAlpha = 0.22;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.06) {
          const x = Math.cos(a) * ring.radius;
          const z = Math.sin(a) * ring.radius;
          const y = z * st;
          const zz = z * ct;
          const s = persp / (persp - zz);
          const px = cx + x * R * s, py = cy + y * R * s;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const a = ring.phase + (time / 1000) * ring.speed;
        const x = Math.cos(a) * ring.radius;
        const z = Math.sin(a) * ring.radius;
        const s = persp / (persp - z * ct);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(cx + x * R * s, cy + z * st * R * s, 2.2 + s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let running = false;
    const loop = (t: number) => {
      rotY += velY;
      rotX += (targetTiltX - rotX) * 0.03;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    draw(0);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()));
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener('change', readColors);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}

/** Splits text into letters that rise in one after another. */
export function LetterRise({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span aria-label={text} className="inline-block">
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden className="letter" style={{ '--d': `${delay + i * 45}ms` } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}
