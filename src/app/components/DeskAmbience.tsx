import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';

/** 午后摇曳窗影光束 + 丰富浮尘 + 光标拖尾 + 点击火花涟漪 */
export function DeskAmbience() {
  const motes = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: (i * 13.7 + 4) % 100,
        top: (i * 19.3 + 8) % 100,
        size: 3 + (i % 5) * 1.4,
        dur: 8 + (i % 6) * 1.8,
        delay: -(i * 0.9),
        dx: (i % 2 === 0 ? 1 : -1) * (45 + (i % 5) * 18),
        dy: -(70 + (i % 6) * 22),
      })),
    []
  );

  const mx = useMotionValue(-120);
  const my = useMotionValue(-120);
  const sx = useSpring(mx, { stiffness: 280, damping: 24, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 280, damping: 24, mass: 0.5 });

  // 柔和拖尾点（两层不同延迟弹簧）
  const t1x = useSpring(mx, { stiffness: 150, damping: 22, mass: 0.7 });
  const t1y = useSpring(my, { stiffness: 150, damping: 22, mass: 0.7 });
  const t2x = useSpring(mx, { stiffness: 90, damping: 20, mass: 0.9 });
  const t2y = useSpring(my, { stiffness: 90, damping: 20, mass: 0.9 });

  const [hovering, setHovering] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    setFine(window.matchMedia('(pointer: fine)').matches);
    const move = (e: MouseEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
      const t = e.target as HTMLElement | null;
      setHovering(!!t?.closest('a,button,[class*="cursor-grab"],[class*="cursor-pointer"]'));
    };
    const down = (e: MouseEvent) => {
      setPressing(true);
      const id = Date.now() + Math.random();
      setBursts((b) => [...b.slice(-5), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => setBursts((b) => b.filter((p) => p.id !== id)), 750);
    };
    const up = () => setPressing(false);

    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, [mx, my]);

  return (
    <>
      {/* 摇曳的斜射午后窗光光束 */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.div
          animate={{
            x: [-40, 50, -25, -40],
            rotate: [-22, -18, -24, -22],
            opacity: [0.22, 0.38, 0.22],
          }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 left-[18%] w-[260px] h-[140vh] bg-gradient-to-b from-[#FFFBF4]/75 via-[#FFF6E8]/35 to-transparent blur-2xl origin-top"
        />
        <motion.div
          animate={{
            x: [30, -45, 20, 30],
            rotate: [-20, -25, -19, -20],
            opacity: [0.16, 0.32, 0.16],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute -top-40 left-[54%] w-[220px] h-[140vh] bg-gradient-to-b from-[#FFF9EE]/65 via-[#E8D5BF]/30 to-transparent blur-2xl origin-top"
        />
      </div>

      {/* 午后窗光漂浮微尘 */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        {motes.map((m) => (
          <motion.span
            key={m.id}
            className="absolute rounded-full bg-[#FFFDF8]"
            style={{
              left: `${m.left}%`,
              top: `${m.top}%`,
              width: m.size,
              height: m.size,
              boxShadow: '0 0 10px rgba(255, 240, 212, 0.95)',
            }}
            animate={{
              x: [0, m.dx, m.dx * 0.4, 0],
              y: [0, m.dy, m.dy * 0.5, 0],
              opacity: [0, 0.85, 0.45, 0],
              scale: [0.7, 1.25, 0.9, 0.7],
            }}
            transition={{ duration: m.dur, delay: m.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* 弹簧光标环 + 两层丝滑拖尾 */}
      {fine && (
        <>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[59] w-2.5 h-2.5 rounded-full bg-[#9C6B53]/25"
            style={{ x: t2x, y: t2y, translateX: '-50%', translateY: '-50%' }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[59] w-3.5 h-3.5 rounded-full bg-[#9C6B53]/30"
            style={{ x: t1x, y: t1y, translateX: '-50%', translateY: '-50%' }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[60] rounded-full border border-[#9C6B53]/65"
            style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
            animate={{
              width: pressing ? 18 : hovering ? 46 : 24,
              height: pressing ? 18 : hovering ? 46 : 24,
              backgroundColor: hovering ? 'rgba(156, 107, 83, 0.12)' : 'rgba(156, 107, 83, 0)',
            }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          />
        </>
      )}

      {/* 点击水墨涟漪 + 暖金火花粒子 */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[61]">
        <AnimatePresence>
          {bursts.map((b) => (
            <div key={b.id} className="absolute" style={{ left: b.x, top: b.y }}>
              <motion.span
                className="absolute rounded-full border border-[#9C6B53]/55"
                style={{ translateX: '-50%', translateY: '-50%' }}
                initial={{ width: 6, height: 6, opacity: 0.85 }}
                animate={{ width: 78, height: 78, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              />
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const angle = (idx / 6) * Math.PI * 2 + 0.3;
                const dist = 26 + (idx % 2) * 14;
                return (
                  <motion.span
                    key={idx}
                    className="absolute w-1.5 h-1.5 rounded-full bg-[#9C6B53]/75"
                    style={{ translateX: '-50%', translateY: '-50%' }}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 0.9 }}
                    animate={{
                      x: Math.cos(angle) * dist,
                      y: Math.sin(angle) * dist,
                      scale: 0,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  />
                );
              })}
            </div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}

/** 鼠标跟随 3D 立体倾斜 + 动态表面高光反射包装器 */
export function TiltSurface({
  children,
  className = '',
  intensity = 7,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spx = useSpring(px, { stiffness: 260, damping: 24 });
  const spy = useSpring(py, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(spy, [0, 1], [intensity, -intensity]);
  const rotateY = useTransform(spx, [0, 1], [-intensity, intensity]);
  const glareX = useTransform(spx, [0, 1], ['0%', '100%']);
  const glareY = useTransform(spy, [0, 1], ['0%', '100%']);
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${glareX} ${glareY}, rgba(255, 251, 244, 0.42), transparent 70%)`;

  const [active, setActive] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    setActive(false);
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div style={{ perspective: 1000 }} className="w-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseEnter={() => setActive(true)}
        onMouseLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative ${className}`}
      >
        {children}
        <motion.div
          aria-hidden="true"
          style={{ background: glareBg }}
          animate={{ opacity: active ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute inset-0 z-20"
        />
      </motion.div>
    </div>
  );
}

/** 底部书桌垫无缝滚动丝带（持续动态生命力） */
export function DeskMarquee() {
  const items = [
    'AI PRODUCT MANAGER',
    'EVALUATION PLATFORM',
    'DESIGN & DEVOPS AGENTS',
    'DEVELOPER TOOLS',
    'SINGAPORE & HANGZHOU',
    'CONCEPT TO SCALE',
  ];

  return (
    <div
      aria-hidden="true"
      className="relative mt-6 pt-3 border-t border-[#4B3A2E]/12 overflow-hidden select-none"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#F3EDE4] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#F3EDE4] to-transparent z-10" />
      <motion.div
        className="flex w-max gap-8 text-[10px] tracking-[0.24em] uppercase text-[#8B796B]/85"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {[...items, ...items].map((label, idx) => (
          <span key={idx} className="inline-flex items-center gap-8 shrink-0">
            <span>{label}</span>
            <span className="w-1 h-1 rounded-full bg-[#9C6B53]/55" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/** 字母逐个浮现 + 悬停弹簧跳动 */
export function SplitText({
  text,
  delay = 0,
  ready = true,
  className = '',
}: {
  text: string;
  delay?: number;
  ready?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-block ${className}`}>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 14, rotate: 6, filter: 'blur(4px)' }}
          animate={
            ready
              ? { opacity: 1, y: 0, rotate: 0, filter: 'blur(0px)' }
              : { opacity: 0, y: 14, rotate: 6, filter: 'blur(4px)' }
          }
          whileHover={{
            y: -6,
            scale: 1.12,
            color: '#9C6B53',
            transition: { type: 'spring', stiffness: 480, damping: 12 },
          }}
          transition={{ delay: delay + i * 0.038, duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      ))}
    </span>
  );
}

/** 咖啡杯袅袅热气 */
export function Steam() {
  return (
    <span
      aria-hidden="true"
      className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex gap-[2.5px] pointer-events-none"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block w-[2px] h-2.5 rounded-full bg-[#9C6B53]/55"
          animate={{
            y: [1, -9],
            x: [0, i === 1 ? -2 : 2, 0],
            opacity: [0, 0.85, 0],
            scaleY: [0.6, 1.45],
          }}
          transition={{ duration: 1.7, delay: i * 0.4, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
    </span>
  );
}

/** 手绘赤陶下划线（随入场绘制） */
export function HandUnderline({ ready = true, delay = 0.5 }: { ready?: boolean; delay?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 10"
      fill="none"
      className="pointer-events-none absolute -bottom-1 left-0 w-full h-[7px] overflow-visible"
      preserveAspectRatio="none"
    >
      <motion.path
        d="M2 7.5 C 28 2.5, 72 2.5, 108 6.5"
        stroke="#9C6B53"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.7"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={ready ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/** 磁吸按钮包装器：鼠标靠近时向指针轻微吸附 */
export function Magnetic({
  children,
  strength = 0.25,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 320, damping: 18, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** 复制成功时绽放的小火花粒子 */
export function CopySparks({ trigger }: { trigger: boolean }) {
  return (
    <AnimatePresence>
      {trigger && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const angle = (i / 8) * Math.PI * 2;
            const dist = 18 + (i % 2) * 8;
            return (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 w-1 h-1 rounded-full bg-[#9C6B53]"
                initial={{ x: 0, y: 0, scale: 1.1, opacity: 1 }}
                animate={{
                  x: Math.cos(angle) * dist,
                  y: Math.sin(angle) * dist,
                  scale: 0,
                  opacity: 0,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })}
        </span>
      )}
    </AnimatePresence>
  );
}

/** weatherLike 标题旁的迷你动态晴云微场景 */
export function WeatherMicroScene() {
  return (
    <span aria-hidden="true" className="relative inline-flex items-center ml-2 w-6 h-5 align-middle">
      <motion.span
        animate={{ rotate: 360, scale: [0.95, 1.1, 0.95] }}
        transition={{
          rotate: { duration: 14, repeat: Infinity, ease: 'linear' },
          scale: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute right-0.5 top-0 w-3 h-3 rounded-full bg-[#D99B52]/85 shadow-[0_0_8px_rgba(217,155,82,0.7)]"
      />
      <motion.span
        animate={{ x: [-2, 2.5, -2] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 mt-1.5 inline-block w-4 h-2 rounded-full bg-[#F9F5EF] border border-[#9C6B53]/35 shadow-xs"
      />
    </span>
  );
}

/** Education 展开区域的流光时间轴分隔线 */
export function TimelineGlowLine() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-3.5 mb-3.5 h-[1px] w-full bg-[#4B3A2E]/14 overflow-hidden"
    >
      <motion.div
        animate={{ x: ['-40%', '140%'] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
        className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#9C6B53]/80 to-transparent"
      />
    </div>
  );
}
