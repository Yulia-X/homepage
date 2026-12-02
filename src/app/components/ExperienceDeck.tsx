import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { Magnetic } from './MotionPrimitives';

export interface WorkItem {
  date: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  focus?: string;
  current?: boolean;
}

const CARD_TONES = [
  'bg-[#F9F5EF] border-[#9C6B53]/35',
  'bg-[#F4EDE3] border-[#4B3A2E]/20',
  'bg-[#EEE4D8] border-[#4B3A2E]/18',
];

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_CYCLE_MS = 5200;

/**
 * 大比重、高可发现性的莫兰迪「Work Experience 实体档案卡叠」
 * - 支持自动轮播（带底部进度流光线，悬停自动暂停，可手动暂停/恢复）
 * - 支持点击翻页、左右拖拽甩卡翻页、键盘左右键翻页
 * - 数字滚动计数器、折角翘起与纸面反光微动效、底部 7 段履历快速索引条
 */
export function ExperienceDeck({ items }: { items: WorkItem[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [pausedByHover, setPausedByHover] = useState(false);
  const draggedRef = useRef(false);

  const isAutoRunning = autoPlay && !pausedByHover;

  const goTo = useCallback(
    (targetIdx: number) => {
      if (targetIdx === index) return;
      setDirection(targetIdx > index ? 1 : -1);
      setIndex(targetIdx);
    },
    [index]
  );

  const next = useCallback(() => {
    setDirection(1);
    setIndex((i) => (i + 1) % items.length);
  }, [items.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setIndex((i) => (i - 1 + items.length) % items.length);
  }, [items.length]);

  // 自动轮播定时器（悬停时自动暂停）
  useEffect(() => {
    if (!isAutoRunning) return;
    const timer = window.setTimeout(() => {
      next();
    }, AUTO_CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [isAutoRunning, index, next]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, prev]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 75;
    const velocityThreshold = 420;
    if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      draggedRef.current = true;
      next();
    } else if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
      draggedRef.current = true;
      prev();
    } else if (Math.abs(info.offset.x) > 10) {
      draggedRef.current = true;
    }
    window.setTimeout(() => {
      draggedRef.current = false;
    }, 80);
  };

  const visibleCards = [0, 1, 2].map((offset) => {
    const itemIdx = (index + offset) % items.length;
    return {
      offset,
      itemIdx,
      item: items[itemIdx],
    };
  });

  return (
    <div
      className="w-full select-none flex flex-col"
      onMouseEnter={() => setPausedByHover(true)}
      onMouseLeave={() => setPausedByHover(false)}
    >
      {/* 顶部大标题与翻页控制 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-editorial text-[24px] sm:text-[26px] text-[#2B211B] leading-none">
            💼 Work Experience
          </h2>
          <span className="font-editorial text-base text-[#8B796B] inline-flex items-baseline overflow-hidden">
            <span className="relative inline-block w-[1.35em] h-[1.25em] overflow-hidden align-bottom">
              <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                <motion.span
                  key={index}
                  initial={{ y: direction > 0 ? 16 : -16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: direction > 0 ? -16 : 16, opacity: 0 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="absolute inset-0 text-right tabular-nums"
                >
                  {String(index + 1).padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="ml-1">/ {String(items.length).padStart(2, '0')}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Magnetic strength={0.22}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setAutoPlay((v) => !v);
              }}
              aria-label={autoPlay ? 'Pause auto flip' : 'Resume auto flip'}
              title={autoPlay ? 'Pause auto-flip' : 'Auto-flip cards'}
              className={`w-7 h-7 flex items-center justify-center border transition-colors cursor-pointer ${
                autoPlay
                  ? 'border-[#9C6B53]/45 bg-[#9C6B53]/10 text-[#9C6B53]'
                  : 'border-[#4B3A2E]/20 bg-[#F9F5EF] text-[#8B796B] hover:border-[#9C6B53] hover:text-[#2B211B]'
              }`}
            >
              {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </motion.button>
          </Magnetic>
          <Magnetic strength={0.22}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous experience"
              className="w-7 h-7 flex items-center justify-center border border-[#4B3A2E]/20 bg-[#F9F5EF] text-[#5B4C41] hover:border-[#9C6B53] hover:text-[#2B211B] hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </motion.button>
          </Magnetic>
          <Magnetic strength={0.24}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next experience"
              className="h-7 px-2.5 inline-flex items-center gap-1 border border-[#9C6B53]/50 bg-[#9C6B53] text-[#F9F5EF] text-[10px] tracking-[0.15em] uppercase hover:bg-[#855842] transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3 h-3" />
            </motion.button>
          </Magnetic>
        </div>
      </div>

      {/* 紧凑自适应 3D 档案卡叠区（确保小屏一屏完整可见） */}
      <div className="relative h-[212px] sm:h-[224px] w-full" style={{ perspective: 1200 }}>
        <AnimatePresence mode="popLayout" custom={direction}>
          {visibleCards
            .slice()
            .reverse()
            .map(({ offset, itemIdx, item }) => {
              const isTop = offset === 0;
              const tone = CARD_TONES[offset] || CARD_TONES[2];

              return (
                <motion.div
                  key={itemIdx}
                  custom={direction}
                  drag={isTop ? 'x' : false}
                  dragSnapToOrigin
                  dragElastic={0.45}
                  onDragEnd={isTop ? handleDragEnd : undefined}
                  initial={{
                    scale: 0.92,
                    y: 22,
                    opacity: 0,
                    rotate: offset * 2.2,
                  }}
                  animate={{
                    scale: 1 - offset * 0.032,
                    y: offset * 8,
                    x: offset * 6,
                    rotate: offset === 0 ? 0 : offset === 1 ? 1.8 : -1.4,
                    opacity: 1 - offset * 0.14,
                    zIndex: 10 - offset,
                  }}
                  exit={{
                    x: direction > 0 ? 310 : -310,
                    y: -24,
                    rotate: direction > 0 ? 15 : -15,
                    rotateY: direction > 0 ? 24 : -24,
                    opacity: 0,
                    scale: 0.9,
                  }}
                  transition={{ type: 'spring', stiffness: 230, damping: 23, mass: 0.85 }}
                  onPointerDown={(e) => {
                    if (isTop) e.stopPropagation();
                  }}
                  onClick={(e) => {
                    if (isTop && !draggedRef.current) {
                      e.stopPropagation();
                      next();
                    }
                  }}
                  whileHover={
                    isTop
                      ? {
                          y: -5,
                          rotate: -0.4,
                          boxShadow: '0 24px 44px -20px rgba(43, 33, 27, 0.28)',
                        }
                      : undefined
                  }
                  whileDrag={
                    isTop
                      ? {
                          scale: 1.025,
                          rotate: 3,
                          boxShadow: '0 32px 52px -20px rgba(43, 33, 27, 0.34)',
                          cursor: 'grabbing',
                        }
                      : undefined
                  }
                  whileTap={isTop ? { scale: 0.986 } : undefined}
                  className={`group absolute inset-x-0 top-0 h-[192px] sm:h-[204px] overflow-hidden border p-4 sm:p-5 flex flex-col justify-between shadow-[0_16px_32px_-18px_rgba(43,33,27,0.22)] transition-colors ${tone} ${
                    isTop
                      ? 'cursor-pointer hover:border-[#9C6B53]/70'
                      : 'pointer-events-none'
                  }`}
                >
                  {/* 顶层卡片纸面斜光扫过 */}
                  {isTop && (
                    <span
                      aria-hidden="true"
                      className="photo-shine pointer-events-none absolute inset-0"
                    />
                  )}

                  {/* 自动翻页进度流光线（仅顶层卡显示） */}
                  {isTop && autoPlay && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[#9C6B53]/10 overflow-hidden"
                    >
                      <motion.div
                        key={`progress-${index}-${isAutoRunning ? 'run' : 'pause'}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isAutoRunning ? 1 : 0 }}
                        transition={
                          isAutoRunning
                            ? { duration: AUTO_CYCLE_MS / 1000, ease: 'linear' }
                            : { duration: 0.2 }
                        }
                        className="h-full w-full origin-left bg-gradient-to-r from-[#C89F7B] via-[#9C6B53] to-[#7D513B]"
                      />
                    </div>
                  )}

                  {/* 右下角实体纸张微折角（呼吸微动 + 悬停放大） */}
                  {isTop && (
                    <motion.div
                      aria-hidden="true"
                      animate={{ scale: [1, 1.12, 1] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="pointer-events-none origin-bottom-right absolute right-0 bottom-0 w-7 h-7 bg-gradient-to-tl from-[#D9C7B4] via-[#EAE0D3] to-transparent opacity-75 group-hover:w-10 group-hover:h-10 group-hover:opacity-100 transition-all duration-300"
                      style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                    />
                  )}

                  {/* 顶部：日期 + 当前/归档标记 */}
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="font-editorial text-[16px] tracking-[0.02em] text-[#9C6B53] font-medium">
                      {item.date}
                    </span>
                    {item.current ? (
                      <span className="inline-flex items-center gap-1.5 text-[9.5px] tracking-[0.18em] uppercase px-2 py-0.5 border border-[#9C6B53]/45 text-[#9C6B53] bg-[#9C6B53]/[0.08]">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9C6B53] opacity-60" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#9C6B53]" />
                        </span>
                        Present
                      </span>
                    ) : (
                      <span className="text-[9.5px] tracking-[0.16em] uppercase text-[#8B796B]">
                        Card {String(itemIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  {/* 中部：大号职位与机构名（错落上浮显现） */}
                  <motion.div
                    initial={isTop ? { opacity: 0, y: 8 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.42, delay: 0.06, ease: EASE }}
                    className="relative space-y-1 my-auto py-1"
                  >
                    <h3 className="font-editorial text-[26px] sm:text-[31px] leading-[1.08] text-[#2B211B] tracking-[-0.015em]">
                      {item.title}
                    </h3>
                    <p className="text-[14px] sm:text-[15px] text-[#5B4C41] font-normal">
                      {item.subtitle}
                    </p>
                    {item.focus && (
                      <p className="text-[12px] tracking-[0.02em] text-[#8B796B]">
                        {item.focus}
                      </p>
                    )}
                  </motion.div>

                  {/* 底部：明确可点击/拖拽的翻卡交互条 */}
                  <div className="relative flex items-center justify-between pt-2.5 border-t border-[#4B3A2E]/12">
                    <span className="text-[9.5px] tracking-[0.14em] uppercase text-[#8B796B]">
                      {isAutoRunning ? 'Auto-flipping · Click or swipe' : 'Click or swipe to flip'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[9.5px] tracking-[0.15em] uppercase border border-[#4B3A2E]/20 bg-[#F3EDE4] text-[#2B211B] group-hover:border-[#9C6B53] group-hover:bg-[#9C6B53] group-hover:text-[#F9F5EF] transition-colors">
                      <span>Draw Card</span>
                      <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>

      {/* 底部快速索引目录条：一眼看到全部 7 段经历，且每项都可直接点击切换 */}
      <div className="mt-3 pt-2.5 border-t border-[#4B3A2E]/12">
        <div className="text-[9px] tracking-[0.18em] uppercase text-[#8B796B] mb-1.5">
          Quick Jump · Click any milestone
        </div>
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => {
            const active = idx === index;
            return (
              <motion.button
                key={item.date + item.subtitle}
                type="button"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(idx);
                }}
                className={`relative px-2 py-0.5 text-[10.5px] border transition-colors cursor-pointer overflow-hidden ${
                  active
                    ? 'border-[#9C6B53] text-[#F9F5EF] font-medium'
                    : 'border-[#4B3A2E]/16 bg-[#F9F5EF]/80 text-[#5B4C41] hover:border-[#9C6B53]/60 hover:text-[#2B211B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeMilestonePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 bg-[#9C6B53] -z-0"
                  />
                )}
                <span className="relative z-10">{item.shortLabel}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
