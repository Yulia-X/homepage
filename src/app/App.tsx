import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, MapPin, RotateCcw, Shuffle } from 'lucide-react';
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
import {
  DeskAmbience,
  DeskMarquee,
  HandUnderline,
  SplitText,
  Steam,
} from './components/DeskAmbience';
import {
  CopySparks,
  Magnetic,
  TiltSurface,
  TimelineGlowLine,
  WeatherMicroScene,
} from './components/MotionPrimitives';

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

const PROJECT_HIGHLIGHTS = [
  { icon: '🌤', label: 'Live Forecast' },
  { icon: '🧥', label: 'Digital Closet' },
  { icon: '✦', label: 'Tailored Outfits' },
];

const EASE = [0.22, 1, 0.36, 1] as const;

type ScatterMap = Record<string, { x: number; y: number; rotate: number }>;

const BASE_ROTATE: Record<string, number> = {
  profile: -0.8,
  about: 1,
  project: -0.8,
  edu: -0.4,
  work: 0.5,
};

export default function App() {
  const deskRef = useRef<HTMLDivElement>(null);
  const [introDone, setIntroDone] = useState(false);
  const [tidyKey, setTidyKey] = useState(0);
  const [scatter, setScatter] = useState<ScatterMap>({});
  const [shuffleCount, setShuffleCount] = useState(0);
  const [zOrder, setZOrder] = useState<string[]>(['profile', 'about', 'edu', 'work', 'project']);
  const [eduOpen, setEduOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState('');

  // 桌面柔和自然窗光 + 3D 微视角倾斜跟随鼠标
  const lightX = useMotionValue(50);
  const lightY = useMotionValue(40);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 75, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 75, damping: 22 });
  const deskRotateY = useTransform(smoothX, [-1, 1], [-3.2, 3.2]);
  const deskRotateX = useTransform(smoothY, [-1, 1], [2.4, -2.4]);
  const deskLight = useMotionTemplate`radial-gradient(780px circle at ${lightX}% ${lightY}%, rgba(255, 250, 242, 0.72) 0%, rgba(232, 221, 206, 0.2) 45%, transparent 72%)`;

  const handleScatter = () => {
    const rand = (min: number, max: number) => Math.round(min + Math.random() * (max - min));
    setScatter({
      profile: { x: rand(-26, 26), y: rand(-16, 22), rotate: rand(-7, 7) },
      about: { x: rand(-30, 28), y: rand(-18, 22), rotate: rand(-8, 8) },
      project: { x: rand(-26, 30), y: rand(-20, 18), rotate: rand(-7, 7) },
      edu: { x: rand(-28, 28), y: rand(-18, 20), rotate: rand(-6, 6) },
      work: { x: rand(-22, 24), y: rand(-14, 18), rotate: rand(-5, 5) },
    });
    setShuffleCount((c) => c + 1);
  };

  const handleTidy = () => {
    setScatter({});
    setTidyKey((k) => k + 1);
  };

  const cardTarget = (id: string) => ({
    opacity: 1,
    x: scatter[id]?.x ?? 0,
    y: scatter[id]?.y ?? 0,
    scale: 1,
    rotate: scatter[id]?.rotate ?? BASE_ROTATE[id],
  });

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
  const [timeHour, timeMin] = localTime ? localTime.split(':') : ['', ''];

  return (
    <div className="relative min-h-screen bg-[#ECE4D9] text-[#2B211B] font-body flex flex-col overflow-x-clip">
      {/* 开场加载帷幕 */}
      <DeskIntroLoader onFinish={() => setIntroDone(true)} />

      {/* 午后微尘、光标环与点击涟漪 */}
      <DeskAmbience />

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
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-12 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-xl tracking-[0.02em] text-[#2B211B] inline-flex items-center gap-1.5">
              <motion.span
                animate={{ rotate: [0, -8, 6, 0] }}
                whileHover={{ rotate: -14, scale: 1.12 }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 3 }}
                className="relative inline-block origin-bottom cursor-default"
              >
                <Steam />
                ☕
              </motion.span>
              <span>Yulia&apos;s Desk</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center text-[11px] tracking-[0.16em] uppercase text-[#8B796B]">
              <span>SG / HZ ·&nbsp;</span>
              {timeHour ? (
                <span className="inline-flex items-center tabular-nums">
                  <span>{timeHour}</span>
                  <motion.span
                    animate={{ opacity: [1, 0.25, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="mx-[1px]"
                  >
                    :
                  </motion.span>
                  <span>{timeMin}</span>
                </span>
              ) : (
                <span>GMT+8</span>
              )}
            </span>
            <div className="flex items-center gap-2">
              <Magnetic strength={0.26}>
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleScatter}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] tracking-[0.16em] uppercase border border-[#4B3A2E]/20 bg-[#F3EDE4] text-[#5B4C41] hover:border-[#9C6B53] hover:text-[#2B211B] transition-colors cursor-pointer"
                >
                  <motion.span
                    key={shuffleCount}
                    initial={{ rotate: 0 }}
                    animate={{ rotate: shuffleCount > 0 ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    className="inline-flex"
                  >
                    <Shuffle className="w-3 h-3" />
                  </motion.span>
                  <span>Scatter</span>
                </motion.button>
              </Magnetic>
              <Magnetic strength={0.26}>
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleTidy}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] tracking-[0.16em] uppercase border border-[#4B3A2E]/20 bg-[#F9F5EF] text-[#5B4C41] hover:border-[#9C6B53] hover:text-[#2B211B] transition-colors cursor-pointer"
                >
                  <motion.span
                    key={tidyKey}
                    initial={{ rotate: 0 }}
                    animate={{ rotate: tidyKey > 0 ? -360 : 0 }}
                    transition={{ duration: 0.65, ease: EASE }}
                    className="inline-flex"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </motion.span>
                  <span>Tidy Desk</span>
                </motion.button>
              </Magnetic>
            </div>
          </div>
        </div>
      </header>

      {/* 俯视 3D 书桌主舞台（5 : 7 不对称布局，整张桌板随鼠标轻微 3D 俯仰） */}
      <main
        ref={deskRef}
        style={{ perspective: 1600 }}
        className="relative z-10 flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-7 py-3.5 sm:py-5 flex items-center"
      >
        <motion.div
          style={{
            rotateX: deskRotateX,
            rotateY: deskRotateY,
            transformStyle: 'preserve-3d',
          }}
          className="relative w-full border border-[#4B3A2E]/12 bg-[#F3EDE4]/75 p-4 sm:p-5 lg:p-6 shadow-[inset_0_1px_18px_rgba(43,33,27,0.04),0_30px_60px_-36px_rgba(43,33,27,0.18)]"
        >
          {/* 桌垫动态微移点阵 + 缓缓流淌的暖阳微光 */}
          <motion.div
            aria-hidden="true"
            animate={{ backgroundPosition: ['0px 0px', '28px 28px'] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(125, 90, 68, 0.34) 1.1px, transparent 1.1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <motion.div
            aria-hidden="true"
            animate={{
              x: ['-18%', '115%'],
              opacity: [0, 0.5, 0],
            }}
            transition={{ duration: 9, repeat: Infinity, repeatDelay: 3.5, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFFBF3]/65 to-transparent skew-x-[-16deg]"
          />

          {/* 点击 Tidy Desk 时的暖金扫光整理波纹 */}
          <AnimatePresence>
            {tidyKey > 0 && (
              <motion.div
                key={`tidy-sweep-${tidyKey}`}
                aria-hidden="true"
                initial={{ x: '-110%', opacity: 0.85 }}
                animate={{ x: '110%', opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.95, ease: EASE }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-30 bg-gradient-to-r from-transparent via-[#FFF9EE]/70 to-transparent skew-x-[-18deg]"
              />
            )}
          </AnimatePresence>

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            {/* 左列（5 列）：名片 + About 便签 + Project 卡片 */}
            <div className="lg:col-span-5 space-y-4">
              {/* 物件 1：实体相纸名片 */}
              <motion.div
                key={`profile-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('profile')}
                initial={{ opacity: 0, x: -32, y: 28, scale: 0.92, rotate: -6 }}
                animate={
                  introDone
                    ? cardTarget('profile')
                    : { opacity: 0, x: -32, y: 28, scale: 0.92, rotate: -6 }
                }
                whileHover={{
                  y: -5,
                  rotate: 0,
                  boxShadow: '0 26px 48px -22px rgba(43, 33, 27, 0.28)',
                }}
                whileDrag={{
                  scale: 1.03,
                  rotate: 0.8,
                  boxShadow: '0 34px 58px -20px rgba(43, 33, 27, 0.36)',
                  cursor: 'grabbing',
                }}
                transition={{ type: 'spring', stiffness: 175, damping: 19, delay: 0.04 }}
                style={{ zIndex: getZ('profile') }}
                className="relative cursor-grab bg-[#F9F5EF] border border-[#4B3A2E]/16 shadow-[0_16px_32px_-20px_rgba(43,33,27,0.2)]"
              >
                <TiltSurface intensity={5.5} className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                    {/* 精致小头像（人物居中，纯净拍立得留白底边 + 悬停微倾与纸面反光） */}
                    <motion.div
                      animate={{ rotate: [-1.2, 0.8, -1.2] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                      whileHover={{ rotate: -5, scale: 1.08, y: -3 }}
                      className="group relative shrink-0 w-[96px] bg-[#EFE7DC] p-1.5 pb-4 border border-[#4B3A2E]/12 shadow-xs overflow-hidden"
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden bg-[#E5DACD]">
                        <img
                          src={avatarSrc}
                          alt="Zhiying Xiang"
                          draggable={false}
                          className="w-full h-full object-cover object-[50%_55%] filter contrast-[0.98] sepia-[0.05] transition-transform duration-500 group-hover:scale-108"
                        />
                      </div>
                      <span aria-hidden="true" className="photo-shine pointer-events-none absolute inset-0" />
                    </motion.div>

                    {/* 身份与联系方式 */}
                    <div className="flex-1 text-center sm:text-left space-y-2.5">
                      <div>
                        <h1 className="font-editorial text-[34px] leading-none text-[#2B211B] flex flex-wrap items-baseline justify-center sm:justify-start gap-x-2 gap-y-1">
                          <span>
                            <SplitText text="Zhiying" delay={0.12} ready={introDone} />{' '}
                            <SplitText
                              text="Xiang"
                              delay={0.34}
                              ready={introDone}
                              className="italic text-[#7D5A44]"
                            />
                          </span>
                          <motion.span
                            initial={{ opacity: 0, x: -6 }}
                            animate={introDone ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
                            transition={{ duration: 0.45, delay: 0.55, ease: EASE }}
                            className="font-editorial italic text-[20px] text-[#8B796B] font-normal"
                          >
                            (Yulia)
                          </motion.span>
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
                          <motion.span
                            animate={{ y: [0, -2.5, 0] }}
                            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                            className="inline-flex"
                          >
                            <MapPin className="w-3 h-3 text-[#9C6B53] shrink-0" strokeWidth={1.7} />
                          </motion.span>
                          <span>Singapore &amp; Hangzhou, China</span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <a
                            href="mailto:nishiimizo@gmail.com"
                            onPointerDown={(e) => e.stopPropagation()}
                            className="group/mail inline-flex items-center gap-1 border-b border-[#4B3A2E]/30 pb-0.5 text-[#2B211B] hover:border-[#9C6B53] hover:text-[#9C6B53] transition-colors"
                          >
                            <span>nishiimizo@gmail.com</span>
                            <ArrowUpRight className="w-3 h-3 transition-transform duration-300 group-hover/mail:translate-x-0.5 group-hover/mail:-translate-y-0.5" />
                          </a>
                          <Magnetic strength={0.25}>
                            <motion.button
                              type="button"
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.92 }}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={handleCopyEmail}
                              className={`relative inline-flex items-center gap-1 px-2 py-0.5 text-[9px] tracking-[0.12em] uppercase border transition-colors cursor-pointer ${
                                copied
                                  ? 'border-[#9C6B53] bg-[#9C6B53]/12 text-[#9C6B53]'
                                  : 'border-[#4B3A2E]/18 bg-[#F3EDE4] text-[#5B4C41] hover:border-[#9C6B53]'
                              }`}
                            >
                              <CopySparks trigger={copied} />
                              <AnimatePresence mode="wait" initial={false}>
                                {copied ? (
                                  <motion.span
                                    key="copied"
                                    initial={{ opacity: 0, y: 4, scale: 0.85 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -4, scale: 0.85 }}
                                    transition={{ duration: 0.18 }}
                                    className="inline-flex items-center gap-1"
                                  >
                                    <Check className="w-2.5 h-2.5 text-[#9C6B53]" />
                                    <span>Copied</span>
                                  </motion.span>
                                ) : (
                                  <motion.span
                                    key="copy"
                                    initial={{ opacity: 0, y: 4, scale: 0.85 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -4, scale: 0.85 }}
                                    transition={{ duration: 0.18 }}
                                    className="inline-flex items-center gap-1"
                                  >
                                    <Copy className="w-2.5 h-2.5" />
                                    <span>Copy</span>
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </motion.button>
                          </Magnetic>
                        </div>
                      </div>
                    </div>
                  </div>
                </TiltSurface>
              </motion.div>

              {/* 物件 2：贴着和纸胶带的 About Me 便签纸 */}
              <motion.div
                key={`about-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('about')}
                initial={{ opacity: 0, x: -24, y: 36, scale: 0.92, rotate: 6 }}
                animate={
                  introDone
                    ? cardTarget('about')
                    : { opacity: 0, x: -24, y: 36, scale: 0.92, rotate: 6 }
                }
                whileHover={{
                  y: -5,
                  rotate: 0,
                  boxShadow: '0 24px 44px -22px rgba(43, 33, 27, 0.26)',
                }}
                whileDrag={{
                  scale: 1.03,
                  rotate: -0.8,
                  boxShadow: '0 32px 54px -20px rgba(43, 33, 27, 0.34)',
                  cursor: 'grabbing',
                }}
                transition={{ type: 'spring', stiffness: 170, damping: 19, delay: 0.12 }}
                style={{ zIndex: getZ('about') }}
                className="group/about relative cursor-grab bg-[#EFE5D7] border border-[#4B3A2E]/14 shadow-[0_14px_28px_-18px_rgba(43,33,27,0.18)]"
              >
                <motion.div
                  aria-hidden="true"
                  animate={{ rotate: [-2.4, -1.2, -2.4] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#D5BEAA]/75 border-x border-[#9C6B53]/15 z-30 transition-transform duration-300 group-hover/about:-translate-y-1 group-hover/about:rotate-1"
                />
                <TiltSurface intensity={5} className="p-4 sm:p-5">
                  <p className="text-[9px] tracking-[0.2em] uppercase text-[#9C6B53] mb-2 flex items-center gap-1">
                    <motion.span
                      className="inline-block origin-[70%_70%]"
                      animate={{ rotate: [0, 18, -10, 15, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
                    >
                      👋
                    </motion.span>
                    <span>About Note</span>
                  </p>
                  <p className="font-editorial text-[19px] leading-[1.35] text-[#2B211B] mb-2.5">
                    AI Product Manager at ByteDance, focusing on{' '}
                    <span className="relative inline-block italic text-[#9C6B53]">
                      Evaluation
                      <HandUnderline ready={introDone} delay={0.55} />
                    </span>
                    .
                  </p>
                  <p className="text-[12.5px] leading-[1.72] text-[#5B4C41]">
                    Previously at Alibaba, I built{' '}
                    <strong className="font-medium text-[#2B211B]">Agents for Design &amp; DevOps</strong>,
                    and earlier worked on{' '}
                    <strong className="font-medium text-[#2B211B]">Developer Tools</strong> at Tencent
                    and ByteDance—shipping products from concept to scale.
                  </p>
                </TiltSurface>
              </motion.div>

              {/* 物件 3：Project 卡片（左三） */}
              <motion.div
                key={`project-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('project')}
                initial={{ opacity: 0, x: -28, y: 40, scale: 0.92, rotate: -5 }}
                animate={
                  introDone
                    ? cardTarget('project')
                    : { opacity: 0, x: -28, y: 40, scale: 0.92, rotate: -5 }
                }
                whileHover={{
                  y: -5,
                  rotate: 0,
                  boxShadow: '0 24px 44px -20px rgba(43, 33, 27, 0.26)',
                }}
                whileDrag={{
                  scale: 1.03,
                  rotate: 0.9,
                  boxShadow: '0 32px 54px -20px rgba(43, 33, 27, 0.32)',
                  cursor: 'grabbing',
                }}
                transition={{ type: 'spring', stiffness: 165, damping: 19, delay: 0.2 }}
                style={{ zIndex: getZ('project') }}
                className="group relative overflow-hidden cursor-grab bg-[#F9F5EF] border border-[#4B3A2E]/16 shadow-[0_14px_28px_-18px_rgba(43,33,27,0.18)]"
              >
                <TiltSurface intensity={5.5} className="p-4 sm:p-5">
                  <span aria-hidden="true" className="photo-shine pointer-events-none absolute inset-0" />
                  <p className="relative text-[9px] tracking-[0.2em] uppercase text-[#9C6B53] mb-2 flex items-center gap-1">
                    <span className="animate-twinkle">✨</span>
                    <span>Project</span>
                  </p>
                  <a
                    href="https://weatherlike.site/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerDown={(e) => e.stopPropagation()}
                    className="block focus:outline-none focus-visible:ring-1 focus-visible:ring-[#9C6B53]/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h2 className="font-editorial text-[26px] leading-none text-[#2B211B] group-hover:text-[#9C6B53] transition-colors inline-flex items-center">
                          <span>weatherLike</span>
                          <WeatherMicroScene />
                        </h2>
                        <span className="text-[11px] tracking-[0.04em] text-[#8B796B] group-hover:text-[#9C6B53] transition-colors">
                          weatherlike.site
                        </span>
                      </div>
                      <Magnetic strength={0.25} className="shrink-0">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase border border-[#9C6B53]/40 bg-[#F3EDE4] text-[#9C6B53] group-hover:bg-[#9C6B53] group-hover:text-[#F9F5EF] transition-colors">
                          <span>Visit</span>
                          <ArrowUpRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </Magnetic>
                    </div>

                    {/* 一句话核心定位（突出重点） */}
                    <p className="mt-2.5 font-editorial text-[18px] leading-[1.35] text-[#2B211B]">
                      Pairs{' '}
                      <span className="italic text-[#9C6B53] font-medium">real-time forecasts</span>{' '}
                      with your{' '}
                      <span className="border-b border-[#9C6B53]/45 pb-[1px]">personal closet</span>{' '}
                      for tailored daily outfits.
                    </p>

                    {/* 3 个可视化核心卖点标签 */}
                    <div className="mt-3 pt-2.5 border-t border-dashed border-[#4B3A2E]/14 flex flex-wrap gap-1.5">
                      {PROJECT_HIGHLIGHTS.map((item, idx) => (
                        <motion.span
                          key={item.label}
                          animate={{
                            borderColor: [
                              'rgba(156,107,83,0.18)',
                              'rgba(156,107,83,0.55)',
                              'rgba(156,107,83,0.18)',
                            ],
                          }}
                          transition={{
                            duration: 3.6,
                            delay: idx * 1.1,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] tracking-[0.02em] bg-[#F3EDE4]/90 border border-[#9C6B53]/20 text-[#5B4C41] group-hover:bg-[#EFE5D7] transition-colors"
                        >
                          <span className="text-[11px] leading-none text-[#9C6B53]">{item.icon}</span>
                          <span>{item.label}</span>
                        </motion.span>
                      ))}
                    </div>
                  </a>
                </TiltSurface>
              </motion.div>
            </div>

            {/* 右列（7 列）：Education 信笺（右一） + Work Experience 档案卡叠 */}
            <div className="lg:col-span-7 space-y-4">
              {/* 物件 4：可点击展开的 Education 学院信笺（右一） */}
              <motion.div
                key={`edu-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.14}
                onPointerDown={() => bringToFront('edu')}
                initial={{ opacity: 0, x: 32, y: 24, scale: 0.92, rotate: 5 }}
                animate={
                  introDone
                    ? cardTarget('edu')
                    : { opacity: 0, x: 32, y: 24, scale: 0.92, rotate: 5 }
                }
                whileHover={{
                  y: -5,
                  rotate: 0,
                  boxShadow: '0 22px 42px -20px rgba(43, 33, 27, 0.24)',
                }}
                whileDrag={{
                  scale: 1.02,
                  rotate: 0.6,
                  cursor: 'grabbing',
                }}
                transition={{ type: 'spring', stiffness: 175, damping: 19, delay: 0.08 }}
                style={{ zIndex: getZ('edu'), perspective: 900 }}
                className="relative cursor-grab bg-[#F9F5EF] border border-[#4B3A2E]/16 shadow-[0_14px_28px_-18px_rgba(43,33,27,0.18)]"
              >
                <TiltSurface intensity={4.5} className="px-4 py-3.5 sm:px-5 sm:py-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h2 className="font-editorial text-[24px] text-[#2B211B] leading-none">
                        🎓 Education
                      </h2>
                      <span className="text-[10px] tracking-[0.18em] uppercase text-[#9C6B53]">
                        2019 — 2024
                      </span>
                    </div>
                    <Magnetic strength={0.25}>
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.94 }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEduOpen((v) => !v);
                        }}
                        className="shrink-0 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase border border-[#4B3A2E]/18 bg-[#F3EDE4] text-[#5B4C41] hover:border-[#9C6B53] hover:text-[#2B211B] transition-colors cursor-pointer"
                      >
                        {eduOpen ? 'Fold' : 'Open'}
                      </motion.button>
                    </Magnetic>
                  </div>

                  <AnimatePresence initial={false}>
                    {eduOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, rotateX: -20 }}
                        animate={{ opacity: 1, height: 'auto', rotateX: 0 }}
                        exit={{ opacity: 0, height: 0, rotateX: -20 }}
                        transition={{ duration: 0.38, ease: EASE }}
                        style={{ transformOrigin: 'top center' }}
                        className="overflow-hidden"
                      >
                        <TimelineGlowLine />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                          {EDUCATIONS.map((edu, idx) => (
                            <motion.div
                              key={edu.date}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.38, delay: idx * 0.09, ease: EASE }}
                              className={`space-y-1 transition-transform duration-300 hover:translate-x-1 ${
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
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </TiltSurface>
              </motion.div>

              {/* 物件 5：Work Experience 档案卡叠 */}
              <motion.div
                key={`work-${tidyKey}`}
                drag
                dragConstraints={deskRef}
                dragElastic={0.12}
                onPointerDown={() => bringToFront('work')}
                initial={{ opacity: 0, x: 34, y: 38, scale: 0.92, rotate: -4 }}
                animate={
                  introDone
                    ? cardTarget('work')
                    : { opacity: 0, x: 34, y: 38, scale: 0.92, rotate: -4 }
                }
                whileHover={{ rotate: 0 }}
                whileDrag={{
                  scale: 1.015,
                  rotate: -0.5,
                  boxShadow: '0 34px 62px -22px rgba(43, 33, 27, 0.32)',
                  cursor: 'grabbing',
                }}
                transition={{ type: 'spring', stiffness: 165, damping: 19, delay: 0.16 }}
                style={{ zIndex: getZ('work') }}
                className="relative cursor-grab bg-[#EAE0D3]/85 border border-[#4B3A2E]/16 p-4 sm:p-5 shadow-[0_22px_44px_-22px_rgba(43,33,27,0.24)]"
              >
                <ExperienceDeck items={WORK_EXPERIENCE} />
              </motion.div>
            </div>
          </div>
          <DeskMarquee />
        </motion.div>
      </main>
    </div>
  );
}
