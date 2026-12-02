import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const EASE_CURTAIN = [0.22, 1, 0.36, 1] as const;

/**
 * 莫兰迪书桌开场加载帷幕（约 1.15s，丝滑揭幕，点击任意处可立即跳过）
 */
export function DeskIntroLoader({ onFinish }: { onFinish?: () => void }) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) {
      onFinish?.();
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [visible, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="desk-intro-curtain"
          onClick={() => {
            setVisible(false);
            onFinish?.();
          }}
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.96 }}
          transition={{ duration: 0.65, ease: EASE_CURTAIN }}
          className="fixed inset-0 z-[60] bg-[#EAE1D5] flex flex-col items-center justify-center px-6 select-none cursor-pointer"
        >
          {/* 细腻纸张颗粒 */}
          <div aria-hidden="true" className="paper-grain pointer-events-none absolute inset-0" />

          <div className="relative flex flex-col items-center text-center">
            {/* 羽毛笔与标题优雅上浮 */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_CURTAIN }}
              className="font-editorial text-3xl sm:text-4xl tracking-[0.03em] text-[#2B211B]"
            >
              ☕ Yulia&apos;s <span className="italic text-[#9C6B53]">Desk</span>
            </motion.div>

            {/* 极细赤陶棕进度线 */}
            <div className="mt-5 w-44 h-[1.5px] bg-[#4B3A2E]/15 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.95, ease: [0.4, 0, 0.2, 1] }}
                className="h-full w-full origin-left bg-[#9C6B53]"
              />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="mt-3 text-[10px] tracking-[0.22em] uppercase text-[#8B796B]"
            >
              Arranging the desk
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
