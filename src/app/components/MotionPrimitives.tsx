import React, { useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * 3D 鼠标追踪微倾 + 动态纸面高光层
 * 放在可拖拽外框内部，与 drag 互不冲突
 */
export function TiltSurface({
  children,
  className = '',
  intensity = 5.5,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hovering = useMotionValue(0);

  const sx = useSpring(px, { stiffness: 220, damping: 24 });
  const sy = useSpring(py, { stiffness: 220, damping: 24 });
  const glareOpacity = useSpring(hovering, { stiffness: 180, damping: 24 });

  const rotateY = useTransform(sx, [0, 1], [-intensity, intensity]);
  const rotateX = useTransform(sy, [0, 1], [intensity, -intensity]);
  const glareX = useTransform(sx, [0, 1], [0, 100]);
  const glareY = useTransform(sy, [0, 1], [0, 100]);
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${glareX}% ${glareY}%, rgba(255, 252, 245, 0.55) 0%, rgba(255, 246, 232, 0.14) 45%, transparent 72%)`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
    hovering.set(1);
  };

  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    hovering.set(0);
  };

  return (
    <div style={{ perspective: 900 }} className="w-full h-full">
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative w-full h-full ${className}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: glareBg, opacity: glareOpacity }}
          className="pointer-events-none absolute inset-0 z-20"
        />
        {children}
      </motion.div>
    </div>
  );
}

/** 轻磁吸交互容器（按钮/徽章靠近鼠标时轻微吸附） */
export function Magnetic({
  children,
  strength = 0.28,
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

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x: sx, y: sy }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** weatherLike 专属动态迷你天气微场景（旋转暖阳 + 漂浮云朵 + 轻风滴露） */
export function WeatherMicroScene() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex items-center justify-center w-7 h-5 align-middle ml-1"
    >
      {/* 旋转暖阳 */}
      <motion.svg
        viewBox="0 0 24 24"
        className="w-4 h-4 text-[#C6865A] absolute -top-0.5 right-0.5"
        animate={{ rotate: 360 }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="12" cy="12" r="4.2" fill="currentColor" opacity="0.9" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="12"
            y1="2.5"
            x2="12"
            y2="5.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            transform={`rotate(${deg} 12 12)`}
          />
        ))}
      </motion.svg>

      {/* 缓缓飘过的云朵 */}
      <motion.svg
        viewBox="0 0 28 16"
        className="w-5 h-3 text-[#9C6B53] absolute bottom-0 left-0 drop-shadow-[0_1px_1px_rgba(249,245,239,0.9)]"
        animate={{ x: [-1.5, 2.5, -1.5], y: [0, -0.8, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M7.5 14h12.2a4.3 4.3 0 0 0 .5-8.57A5.6 5.6 0 0 0 9.4 4.2 4.5 4.5 0 0 0 7.5 14Z"
          fill="#F9F5EF"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </motion.svg>
    </span>
  );
}

/** 复制邮箱时的赤陶纸屑火花爆发 */
const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function CopySparks({ trigger }: { trigger: boolean }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
      <AnimatePresence>
        {trigger &&
          SPARK_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const dist = idx % 2 === 0 ? 22 : 16;
            return (
              <motion.span
                key={deg}
                className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: idx % 2 === 0 ? '#9C6B53' : '#D5A77B',
                }}
                initial={{ x: -3, y: -3, scale: 0.4, opacity: 1 }}
                animate={{
                  x: Math.cos(rad) * dist - 3,
                  y: Math.sin(rad) * dist - 3,
                  scale: [0.6, 1.15, 0],
                  opacity: [1, 0.9, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })}
      </AnimatePresence>
    </span>
  );
}

/** Education 虚线分隔条上的流光小点 */
export function TimelineGlowLine() {
  return (
    <div className="relative mt-2.5 pt-2.5 border-t border-dashed border-[#4B3A2E]/18">
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[2.5px] left-0 w-10 h-[4px] rounded-full bg-gradient-to-r from-transparent via-[#9C6B53]/70 to-transparent blur-[0.5px]"
        animate={{ left: ['-8%', '100%'] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.2 }}
      />
    </div>
  );
}
