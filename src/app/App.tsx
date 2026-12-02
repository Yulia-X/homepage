import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, MapPin, RotateCcw } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { ExperienceDeck, type WorkItem } from './components/ExperienceDeck';
import { DeskIntroLoader } from './components/DeskIntroLoader';

const WORK_EXPERIENCE: WorkItem[] = [
  {
    date: '2026.07 — Now',
    shortLabel: '2026 · ByteDance',
    title: 'AI Product Manager',
    subtitle: 'ByteDance · Douyin Search',
    focus: 'Evaluation Platform',
    current: true,
  },
  {
    date: '2024.06 — 2026.06',
    shortLabel: '2024 · Alibaba',
    title: 'AI Product Manager',
    subtitle: 'Alibaba · Taobao & Tmall Group',
    focus: 'Design Platform/Agent & SRE Agent',
  },
  {
    date: '2023.09 — 2024.04',
    shortLabel: '2023 · Shopee',
    title: 'Product Manager Intern',
    subtitle: 'Shopee · Core Service',
    focus: 'Video',
  },
  {
    date: '2023.06 — 2023.08',
    shortLabel: '2023 · Tencent',
    title: 'Platform Product Manager Intern',
    subtitle: 'Tencent · Tencent Cloud',
    focus: 'EdgeOne',
  },
  {
    date: '2022.12 — 2023.05',
    shortLabel: '2022 · AI Lab',
    title: 'Platform Product Manager Intern',
    subtitle: 'Shanghai AI Lab · DataLab',
    focus: 'Data',
  },
  {
    date: '2022.06 — 2022.11',
    shortLabel: '2022 · ByteDance',
    title: 'Technical Product Manager Intern',
    subtitle: 'ByteDance · PDI',
    focus: 'API Gateway & API Management',
  },
  {
    date: '2021.10 — 2022.06',
    shortLabel: '2021 · Tencent',
    title: 'Platform Product Manager Intern',
    subtitle: 'Tencent · Tencent Cloud',
    focus: 'Performance Optimization',
  },
];

const EDUCATIONS = [
  {
    date: '2023.08 — 2024.11',
    degree: 'M.E.',
    school: 'University of Singapore · Software Engineering',
  },
  {
    date: '2019.09 — 2023.07',
    degree: 'B.Eng.',
    school: 'University of Electronic Science and Technology of China · Software Engineering',
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export default function App() {
  const deskRef = useRef<HTMLDivElement>(null);
  const [tidyKey, setTidyKey] = useState(0);
  const [zOrder, setZOrder] = useState<string[]>(['profile', 'about', 'edu', 'work', 'project']);
  const [eduOpen, setEduOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState('');

  // 桌面柔和自然窗光 + 3D 微视角倾斜跟随鼠标
  const lightX = useMotionValue(50);
  const lightY = useMotionValue(40);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 24 });
  const deskRotateY = useTransform(smoothX, [-1, 1], [-1.8, 1.8]);
  const deskRotateX = useTransform(smoothY, [-1, 1], [1.4, -1.4]);
  const deskLight = useMotionTemplate`radial-gradient(780px circle at ${lightX}% ${lightY}%, rgba(255, 250, 242, 0.62) 0%, rgba(232, 221, 206, 0.16) 45%, transparent 72%)`;

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      lightX.set((e.clientX / window.innerWidth) * 100);
      lightY.set((e.clientY / window.innerHeight) * 100);
      pointerX.set((e.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [lightX, lightY, pointerX, pointerY]);

  useEffect(() => {
    const updateTime = () => {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Singapore',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      setLocalTime(formatter.format(new Date()));
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  const bringToFront = (id: string) => {
    setZOrder((prev) => [...prev.filter((k) => k !== id), id]);
  };

  const getZ = (id: string) => 10 + zOrder.indexOf(id);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText('nishiimizo@gmail.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = 'mailto:nishiimizo@gmail.com';
    }
  };

  const avatarSrc = `${import.meta.env.BASE_URL}avatar-web.jpg`;

  return (
    <div className="relative min-h-screen bg-[#ECE4D9] text-[#2B211B] font-body flex flex-col overflow-x-clip">
      {/* 开场加载帷幕 */}
      <DeskIntroLoader />

      {/* 极细亚麻/纸张颗粒纹理 */}
      <div aria-hidden="true" className="paper-grain pointer-events-none fixed inset-0 z-40" />

      {/* 柔和自然窗光 + 缓慢摇曳的午后日光斑 */}
      <motion.div
        aria-hidden="true"
        style={{ background: deskLight }}
        className="pointer-events-none fixed inset-0 z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, 28, -18, 0],
          y: [0, -16, 14, 0],
          opacity: [0.35, 0.52, 0.35],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -top-24 left-[12%] w-[480px] h-[480px] rounded-full bg-[#FFF9F0]/60 blur-3xl z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, -24, 18, 0],
          y: [0, 18, -12, 0],
          opacity: [0.28, 0.45, 0.28],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="pointer-events-none fixed -bottom-24 right-[10%] w-[520px] h-[520px] rounded-full bg-[#DFCBB5]/55 blur-3xl z-0"
      />

      {/* 顶部极简书桌边栏 */}
      <header className="relative z-30 border-b border-[#4B3A2E]/12 bg-[#ECE4D9]/85 backdrop-blur-md">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-xl tracking-[0.02em] text-[#2B211B] inline-flex items-center gap-1.5">
              <motion.span
                animate={{ rotate: [0, -8, 6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 3 }}
                className="inline-block origin-bottom"
              >
                ☕
              </motion.span>
              <span>Yulia&apos;s Desk</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-[11px] tracking-[0.16em] uppercase text-[#8B796B]">
              SG / HZ · {localTime || 'GMT+8'}
            </span>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setTidyKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] tracking-[0.16em] uppercase border border-[#4B3A2E]/20 bg-[#F9F5EF] text-[#5B4C41] hover:border-[#9C6B53] hover:text-[#2B211B] transition-colors cursor-pointer"
            >
              <motion.span
                key={tidyKey}
                initial={{ rotate: 0 }}
                animate={{ rotate: tidyKey > 0 ? -360 : 0 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="inline-flex"
              >
                <RotateCcw className="w-3 h-3" />
              </motion.span>
              <span>Tidy Desk</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* 俯视 3D 书桌主舞台（5 : 7 不对称布局，整张桌板随鼠标轻微 3D 俯仰） */}
      <main
        ref={deskRef}
        style={{ perspective: 1600 }}
        className="relative z-10 flex-1 max-w-[1360px] w-full mx-auto px-5 sm:px-8 py-7 sm:py-9 flex items-center"
      >
        <motion.div
          style={{
            rotateX: deskRotateX,
            rotateY: deskRotateY,
            transformStyle: 'preserve-3d',
          }}
          className="relative w-full border border-[#4B3A2E]/12 bg-[#F3EDE4]/75 p-5 sm:p-7 lg:p-9 shadow-[inset_0_1px_18px_rgba(43,33,27,0.04),0_30px_60px_-36px_rgba(43,33,27,0.18)]"
        >
          {/* 桌垫微弱十字点阵 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(91, 76, 65, 0.25) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* 左列（5 列）：名片 + About 便签 + 可折叠 Education 信笺 */}
            <div className="lg:col-span-5 space-y-5">
              {/* 物件 1：实体相纸名片 */}
              <motion.div
                key={`profile-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('profile')}
                initial={{ opacity: 0, y: 16, rotate: -0.8 }}
                animate={{ opacity: 1, y: 0, rotate: -0.8 }}
                whileHover={{
                  y: -3,
                  rotate: 0,
                  boxShadow: '0 24px 44px -22px rgba(43, 33, 27, 0.26)',
                }}
                whileDrag={{
                  scale: 1.03,
                  rotate: 0.6,
                  boxShadow: '0 32px 54px -20px rgba(43, 33, 27, 0.34)',
                  cursor: 'grabbing',
                }}
                transition={{ duration: 0.48, ease: EASE }}
                style={{ zIndex: getZ('profile') }}
                className="relative cursor-grab bg-[#F9F5EF] border border-[#4B3A2E]/16 p-4 sm:p-5 shadow-[0_16px_32px_-20px_rgba(43,33,27,0.2)]"
              >
                <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                  {/* 精致小头像（人物居中，纯净拍立得留白底边） */}
                  <div className="shrink-0 w-[96px] bg-[#EFE7DC] p-1.5 pb-4 border border-[#4B3A2E]/12 shadow-xs">
                    <div className="aspect-[4/5] w-full overflow-hidden bg-[#E5DACD]">
                      <img
                        src={avatarSrc}
                        alt="Zhiying Xiang"
                        draggable={false}
                        className="w-full h-full object-cover object-[50%_55%] filter contrast-[0.98] sepia-[0.05]"
                      />
                    </div>
                  </div>

                  {/* 身份与联系方式 */}
                  <div className="flex-1 text-center sm:text-left space-y-2.5">
                    <div>
                      <h1 className="font-editorial text-[34px] leading-none text-[#2B211B] flex flex-wrap items-baseline justify-center sm:justify-start gap-x-2 gap-y-1">
                        <span>
                          Zhiying <span className="italic text-[#7D5A44]">Xiang</span>
                        </span>
                        <span className="font-editorial italic text-[20px] text-[#8B796B] font-normal">
                          (Yulia)
                        </span>
                      </h1>
                      <p className="text-[13px] text-[#5B4C41] mt-1">
                        AI Product Manager{' '}
                        <span className="font-editorial italic text-[16px] text-[#9C6B53]">
                          @ByteDance
                        </span>
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#4B3A2E]/12 space-y-1.5 text-[12px] text-[#6D5D51]">
                      <div className="flex items-center justify-center sm:justify-start gap-1.5">
                        <MapPin className="w-3 h-3 text-[#9C6B53] shrink-0" strokeWidth={1.7} />
                        <span>Singapore &amp; Hangzhou, China</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <a
                          href="mailto:nishiimizo@gmail.com"
                          onPointerDown={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 border-b border-[#4B3A2E]/30 pb-0.5 text-[#2B211B] hover:border-[#9C6B53] hover:text-[#9C6B53] transition-colors"
                        >
                          <span>nishiimizo@gmail.com</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] tracking-[0.12em] uppercase border border-[#4B3A2E]/18 bg-[#F3EDE4] text-[#5B4C41] hover:border-[#9C6B53] transition-colors cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="w-2.5 h-2.5 text-[#9C6B53]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-2.5 h-2.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* 物件 2：贴着和纸胶带的 About Me 便签纸 */}
              <motion.div
                key={`about-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('about')}
                initial={{ opacity: 0, y: 20, rotate: 1 }}
                animate={{ opacity: 1, y: 0, rotate: 1 }}
                whileHover={{
                  y: -3,
                  rotate: 0,
                  boxShadow: '0 22px 40px -22px rgba(43, 33, 27, 0.24)',
                }}
                whileDrag={{
                  scale: 1.03,
                  rotate: -0.6,
                  boxShadow: '0 30px 50px -20px rgba(43, 33, 27, 0.32)',
                  cursor: 'grabbing',
                }}
                transition={{ duration: 0.52, delay: 0.05, ease: EASE }}
                style={{ zIndex: getZ('about') }}
                className="relative cursor-grab bg-[#EFE5D7] border border-[#4B3A2E]/14 p-4 sm:p-5 shadow-[0_14px_28px_-18px_rgba(43,33,27,0.18)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#D5BEAA]/70 border-x border-[#9C6B53]/15 -rotate-2"
                />
                <p className="text-[9px] tracking-[0.2em] uppercase text-[#9C6B53] mb-2">
                  👋 About Note
                </p>
                <p className="font-editorial text-[19px] leading-[1.35] text-[#2B211B] mb-2.5">
                  AI Product Manager at ByteDance, focusing on{' '}
                  <span className="italic text-[#9C6B53]">Evaluation</span>.
                </p>
                <p className="text-[12.5px] leading-[1.72] text-[#5B4C41]">
                  Previously at Alibaba, I built{' '}
                  <strong className="font-medium text-[#2B211B]">Agents for Design &amp; DevOps</strong>,
                  and earlier worked on{' '}
                  <strong className="font-medium text-[#2B211B]">Developer Tools</strong> at Tencent
                  and ByteDance—shipping products from concept to scale.
                </p>
              </motion.div>

              {/* 物件 3：Project 卡片（左三） */}
              <motion.div
                key={`project-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('project')}
                initial={{ opacity: 0, y: 22, rotate: -0.8 }}
                animate={{ opacity: 1, y: 0, rotate: -0.8 }}
                whileHover={{
                  y: -3,
                  rotate: 0,
                  boxShadow: '0 22px 40px -20px rgba(43, 33, 27, 0.24)',
                }}
                whileDrag={{
                  scale: 1.03,
                  rotate: 0.7,
                  boxShadow: '0 30px 50px -20px rgba(43, 33, 27, 0.3)',
                  cursor: 'grabbing',
                }}
                transition={{ duration: 0.52, delay: 0.1, ease: EASE }}
                style={{ zIndex: getZ('project') }}
                className="relative cursor-grab bg-[#F9F5EF] border border-[#4B3A2E]/16 p-4 sm:p-5 shadow-[0_14px_28px_-18px_rgba(43,33,27,0.18)]"
              >
                <p className="text-[9px] tracking-[0.2em] uppercase text-[#9C6B53] mb-2">
                  ✨ Project
                </p>
                <a
                  href="https://weatherlike.site/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerDown={(e) => e.stopPropagation()}
                  className="group block"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h2 className="font-editorial text-[24px] leading-none text-[#2B211B] group-hover:text-[#9C6B53] transition-colors">
                          weatherLike
                        </h2>
                        <span className="text-[11px] tracking-[0.04em] text-[#8B796B] group-hover:text-[#9C6B53] transition-colors">
                          weatherlike.site
                        </span>
                      </div>
                      <p className="text-[12.5px] leading-[1.68] text-[#5B4C41]">
                        A weather-aware outfit &amp; digital wardrobe web app that pairs real-time
                        local forecasts with your personal closet. Manage wardrobe items, explore
                        daily styling inspiration, and get tailored outfit suggestions for whatever
                        the day brings.
                      </p>
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase border border-[#9C6B53]/40 bg-[#F3EDE4] text-[#9C6B53] group-hover:bg-[#9C6B53] group-hover:text-[#F9F5EF] transition-colors">
                      <span>Visit</span>
                      <ArrowUpRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </a>
              </motion.div>
            </div>

            {/* 右列（7 列）：Education 信笺（右一） + Work Experience 档案卡叠 */}
            <div className="lg:col-span-7 space-y-6">
              {/* 物件 4：可点击展开的 Education 学院信笺（右一） */}
              <motion.div
                key={`edu-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('edu')}
                initial={{ opacity: 0, y: 16, rotate: -0.4 }}
                animate={{ opacity: 1, y: 0, rotate: -0.4 }}
                whileHover={{
                  y: -3,
                  rotate: 0,
                  boxShadow: '0 20px 38px -20px rgba(43, 33, 27, 0.22)',
                }}
                whileDrag={{
                  scale: 1.02,
                  rotate: 0.5,
                  cursor: 'grabbing',
                }}
                transition={{ duration: 0.5, delay: 0.06, ease: EASE }}
                style={{ zIndex: getZ('edu') }}
                className="relative cursor-grab bg-[#F9F5EF] border border-[#4B3A2E]/16 p-5 sm:p-6 shadow-[0_14px_28px_-18px_rgba(43,33,27,0.18)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <h2 className="font-editorial text-[24px] text-[#2B211B] leading-none">
                      🎓 Education
                    </h2>
                    <span className="text-[10px] tracking-[0.18em] uppercase text-[#9C6B53]">
                      2019 — 2024
                    </span>
                  </div>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEduOpen((v) => !v);
                    }}
                    className="shrink-0 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase border border-[#4B3A2E]/18 bg-[#F3EDE4] text-[#5B4C41] hover:border-[#9C6B53] hover:text-[#2B211B] transition-colors cursor-pointer"
                  >
                    {eduOpen ? 'Fold' : 'Open'}
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {eduOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pt-4 border-t border-dashed border-[#4B3A2E]/16 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                        {EDUCATIONS.map((edu, idx) => (
                          <div
                            key={edu.date}
                            className={`space-y-1 ${
                              idx === 1 ? 'sm:border-l sm:border-[#4B3A2E]/12 sm:pl-5' : ''
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-editorial text-[19px] text-[#2B211B] leading-none">
                                {edu.degree}
                              </span>
                              <span className="font-editorial text-[13px] text-[#9C6B53]">
                                {edu.date}
                              </span>
                            </div>
                            <p className="text-[12px] leading-[1.6] text-[#6D5D51]">
                              {edu.school}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* 物件 5：Work Experience 档案卡叠 */}
              <motion.div
                key={`work-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.12}
                onPointerDown={() => bringToFront('work')}
                initial={{ opacity: 0, y: 18, rotate: 0.5 }}
                animate={{ opacity: 1, y: 0, rotate: 0.5 }}
                whileHover={{ rotate: 0 }}
                whileDrag={{
                  scale: 1.015,
                  rotate: -0.4,
                  boxShadow: '0 32px 60px -22px rgba(43, 33, 27, 0.3)',
                  cursor: 'grabbing',
                }}
                transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
                style={{ zIndex: getZ('work') }}
                className="relative cursor-grab bg-[#EAE0D3]/85 border border-[#4B3A2E]/16 p-6 sm:p-7 shadow-[0_22px_44px_-22px_rgba(43,33,27,0.24)]"
              >
                <ExperienceDeck items={WORK_EXPERIENCE} />
              </motion.div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
