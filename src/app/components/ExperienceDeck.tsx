import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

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

/**
 * 大比重、高可发现性的莫兰迪「Work Experience 实体档案卡叠」
 * - 清晰的可点击按钮、折角翘起微动效、底部 7 段履历快速索引条
 */
export function ExperienceDeck({ items }: { items: WorkItem[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = (targetIdx: number) => {
    if (targetIdx === index) return;
    setDirection(targetIdx > index ? 1 : -1);
    setIndex(targetIdx);
  };

  const next = () => {
    setDirection(1);
    setIndex((i) => (i + 1) % items.length);
  };

  const prev = () => {
    setDirection(-1);
    setIndex((i) => (i - 1 + items.length) % items.length);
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
    <div className="w-full select-none flex flex-col">
      {/* 顶部大标题与翻页控制 */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-baseline gap-3">
          <h2 className="font-editorial text-3xl text-[#2B211B] leading-none">
            💼 Work Experience
          </h2>
          <span className="font-editorial text-lg text-[#8B796B]">
            {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Previous experience"
            className="w-8 h-8 flex items-center justify-center border border-[#4B3A2E]/20 bg-[#F9F5EF] text-[#5B4C41] hover:border-[#9C6B53] hover:text-[#2B211B] hover:bg-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Next experience"
            className="h-8 px-3 inline-flex items-center gap-1.5 border border-[#9C6B53]/50 bg-[#9C6B53] text-[#F9F5EF] text-[10px] tracking-[0.16em] uppercase hover:bg-[#855842] transition-colors cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 大尺寸 3D 档案卡叠区 */}
      <div className="relative h-[300px] sm:h-[315px] w-full" style={{ perspective: 1200 }}>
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
                  initial={{
                    scale: 0.93,
                    y: 22,
                    opacity: 0,
                    rotate: offset * 2.2,
                  }}
                  animate={{
                    scale: 1 - offset * 0.035,
                    y: offset * 12,
                    x: offset * 8,
                    rotate: offset === 0 ? 0 : offset === 1 ? 1.8 : -1.4,
                    opacity: 1 - offset * 0.14,
                    zIndex: 10 - offset,
                  }}
                  exit={{
                    x: direction > 0 ? 280 : -280,
                    y: -26,
                    rotate: direction > 0 ? 14 : -14,
                    rotateY: direction > 0 ? 22 : -22,
                    opacity: 0,
                    scale: 0.92,
                  }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.85 }}
                  onPointerDown={(e) => {
                    if (isTop) e.stopPropagation();
                  }}
                  onClick={(e) => {
                    if (isTop) {
                      e.stopPropagation();
                      next();
                    }
                  }}
                  whileHover={
                    isTop
                      ? {
                          y: -5,
                          rotate: -0.4,
                          boxShadow: '0 26px 46px -20px rgba(43, 33, 27, 0.28)',
                        }
                      : undefined
                  }
                  whileTap={isTop ? { scale: 0.988 } : undefined}
                  className={`group absolute inset-x-0 top-0 h-[272px] sm:h-[285px] border p-6 sm:p-7 flex flex-col justify-between shadow-[0_18px_36px_-20px_rgba(43,33,27,0.22)] transition-colors ${tone} ${
                    isTop
                      ? 'cursor-pointer hover:border-[#9C6B53]/70'
                      : 'pointer-events-none'
                  }`}
                >
                  {/* 右下角实体纸张微折角（直观传达可点击翻页） */}
                  {isTop && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 bottom-0 w-7 h-7 bg-gradient-to-tl from-[#D9C7B4] via-[#EAE0D3] to-transparent opacity-70 group-hover:w-9 group-hover:h-9 group-hover:opacity-100 transition-all duration-300"
                      style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                    />
                  )}

                  {/* 顶部：日期 + 当前/归档标记 */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-editorial text-[18px] tracking-[0.02em] text-[#9C6B53] font-medium">
                      {item.date}
                    </span>
                    {item.current ? (
                      <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase px-2.5 py-0.5 border border-[#9C6B53]/45 text-[#9C6B53] bg-[#9C6B53]/[0.08]">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9C6B53] opacity-60" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#9C6B53]" />
                        </span>
                        Present
                      </span>
                    ) : (
                      <span className="text-[10px] tracking-[0.18em] uppercase text-[#8B796B]">
                        Card {String(itemIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  {/* 中部：大号职位与机构名 */}
                  <div className="space-y-2 my-auto py-2">
                    <h3 className="font-editorial text-[32px] sm:text-[38px] leading-[1.08] text-[#2B211B] tracking-[-0.015em]">
                      {item.title}
                    </h3>
                    <p className="text-[15px] sm:text-[16px] text-[#5B4C41] font-normal">
                      {item.subtitle}
                    </p>
                    {item.focus && (
                      <p className="text-[12.5px] tracking-[0.02em] text-[#8B796B] pt-0.5">
                        {item.focus}
                      </p>
                    )}
                  </div>

                  {/* 底部：明确可点击的翻卡交互条 */}
                  <div className="flex items-center justify-between pt-4 border-t border-[#4B3A2E]/12">
                    <span className="text-[10px] tracking-[0.16em] uppercase text-[#8B796B]">
                      Click card to flip next
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] tracking-[0.16em] uppercase border border-[#4B3A2E]/20 bg-[#F3EDE4] text-[#2B211B] group-hover:border-[#9C6B53] group-hover:bg-[#9C6B53] group-hover:text-[#F9F5EF] transition-colors">
                      <span>Draw Card</span>
                      <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>

      {/* 底部快速索引目录条：一眼看到全部 7 段经历，且每项都可直接点击切换 */}
      <div className="mt-5 pt-4 border-t border-[#4B3A2E]/12">
        <div className="text-[9px] tracking-[0.18em] uppercase text-[#8B796B] mb-2.5">
          Quick Jump · Click any milestone
        </div>
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => {
            const active = idx === index;
            return (
              <motion.button
                key={item.date + item.subtitle}
                type="button"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.96 }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(idx);
                }}
                className={`relative px-2.5 py-1 text-[11px] border transition-colors cursor-pointer overflow-hidden ${
                  active
                    ? 'border-[#9C6B53] text-[#F9F5EF] font-medium'
                    : 'border-[#4B3A2E]/16 bg-[#F9F5EF]/80 text-[#5B4C41] hover:border-[#9C6B53]/60 hover:text-[#2B211B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeMilestonePill"
                    transition={{ type: 'spring', stiffness: 340, damping: 28 }}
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
