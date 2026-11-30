import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Github, Mail, MapPin, Moon, Sun } from 'lucide-react';
import { DotGlobe, LetterRise, Reveal, Tilt, useReveal } from './effects';

const EMAIL = 'nishiimizo@gmail.com';

type Entry = { date: string; title: string; org: string; team?: string; current?: boolean };

const work: Entry[] = [
  { date: '2026.07 – Now', title: 'AI Eval Product Manager', org: 'ByteDance', team: 'Douyin · Search', current: true },
  { date: '2024.06 – 2026.06', title: 'AI Product Manager', org: 'Alibaba', team: 'Taobao & Tmall Group' },
  { date: '2023.09 – 2024.04', title: 'Product Manager Intern', org: 'Shopee', team: 'Core Service' },
  { date: '2023.06 – 2023.08', title: 'Platform Product Manager Intern', org: 'Tencent', team: 'Tencent Cloud' },
  { date: '2022.12 – 2023.05', title: 'Platform Product Manager Intern', org: 'Shanghai AI Lab', team: 'DataLab' },
  { date: '2022.06 – 2022.11', title: 'Technical Product Manager Intern', org: 'ByteDance', team: 'PDI' },
  { date: '2021.10 – 2022.06', title: 'Platform Product Manager Intern', org: 'Tencent', team: 'Tencent Cloud' },
];

const education: Entry[] = [
  { date: '2023.08 – 2024.11', title: 'M.E., Software Engineering', org: 'University of Singapore' },
  {
    date: '2019.09 – 2023.07',
    title: 'B.Eng., Software Engineering',
    org: 'University of Electronic Science and Technology of China',
  },
];

// Index for the staggered entrance animation (see .rise in theme.css)
const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-clip font-sans text-ink">
      <div className="ambient" aria-hidden />
      {/* on phones the globe sits in the empty space beside the photo */}
      <DotGlobe className="globe pointer-events-none absolute -right-16 top-2 h-[300px] w-[300px] md:hidden" />
      <div className="relative mx-auto max-w-[1080px] px-5 py-12 sm:px-8 md:py-20">
        <div className="flex flex-col gap-14 md:flex-row md:gap-16 lg:gap-20">
          <Sidebar />

          <main className="min-w-0 flex-1 space-y-16 md:pt-2">
            <section className="rise" style={stagger(2)}>
              <SectionTitle index="01">About</SectionTitle>
              <div className="space-y-5">
                <p className="font-display text-[1.45rem] font-light leading-[1.45] tracking-[-0.01em] text-ink sm:text-[1.6rem]">
                  I'm a product manager specializing in AI products, currently working on{' '}
                  <em className="sweep font-normal text-accent">AI evaluation for Douyin Search</em> at ByteDance.
                </p>
                <p className="max-w-[62ch] text-[0.95rem] leading-[1.8] text-ink-soft">
                  Before that, I spent two years at Alibaba building{' '}
                  <strong className="font-semibold text-ink">AI agents for design and DevOps</strong>. Earlier, as a
                  Technical Product Manager Intern at Tencent and ByteDance, I built{' '}
                  <strong className="font-semibold text-ink">developer tools</strong> aimed at improving engineering
                  efficiency. I've shipped multiple products from concept to scale, which gave me solid insights into
                  developer workflows and what they actually struggle with.
                </p>
              </div>
            </section>

            <section>
              <Reveal>
                <SectionTitle index="02">Experience</SectionTitle>
              </Reveal>
              <Timeline entries={work} />
            </section>

            <section>
              <Reveal>
                <SectionTitle index="03">Education</SectionTitle>
              </Reveal>
              <Timeline entries={education} />
            </section>

            <footer className="flex items-center justify-between border-t border-rule pt-8 text-xs text-ink-faint">
              <span>© {new Date().getFullYear()} Zhiying Xiang</span>
              <span className="font-display italic">Singapore · Hangzhou</span>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="md:w-[260px] md:flex-shrink-0">
      <div className="space-y-7 md:sticky md:top-20">
        <div className="rise" style={stagger(0)}>
          <div className="relative mb-7 inline-block">
            <div className="orbit absolute -inset-2 rounded-full border border-dashed border-accent/40" aria-hidden />
            <Tilt>
            <img
              src={`${import.meta.env.BASE_URL}avatar.jpg`}
              alt="Portrait of Zhiying Xiang"
              width={640}
              height={640}
              className="relative h-32 w-32 rounded-full object-cover shadow-[0_8px_30px_-12px_rgba(0,0,0,0.35)] md:h-36 md:w-36"
            />
            </Tilt>
          </div>

          <h1 className="font-display text-[2.4rem] font-normal leading-[1.05] tracking-[-0.02em] text-ink">
            <LetterRise text="Zhiying" delay={150} />
            <br />
            <LetterRise text="Xiang" delay={480} />
          </h1>
          <p className="mt-3 text-[0.95rem] text-ink-soft">
            AI Eval Product Manager
            <br />
            <span className="font-medium text-accent">@ ByteDance</span>
          </p>
        </div>

        <div className="rise space-y-2.5 text-sm text-ink-soft" style={stagger(1)}>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
            <span>Singapore & Hangzhou, China</span>
          </div>
          <a
            href={`mailto:${EMAIL}`}
            className="group flex items-center gap-2.5 transition-colors hover:text-accent"
          >
            <Mail className="h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-accent" aria-hidden />
            <span className="underline decoration-rule underline-offset-4 transition-colors group-hover:decoration-accent">
              {EMAIL}
            </span>
          </a>
        </div>

        <div className="rise flex items-center gap-2" style={stagger(1)}>
          <IconLink href="https://github.com/Yulia-X" label="GitHub">
            <Github className="h-4 w-4" />
          </IconLink>
          <IconLink href={`mailto:${EMAIL}`} label="Email">
            <Mail className="h-4 w-4" />
          </IconLink>
          <span className="mx-1 h-5 w-px bg-rule" aria-hidden />
          <ThemeToggle />
        </div>

        {/* on desktop it fills the sidebar below the contact details */}
        <div className="relative hidden md:block">
          <DotGlobe className="globe pointer-events-none -ml-10 -mt-4 h-[340px] w-[340px]" />
        </div>
      </div>
    </aside>
  );
}

function SectionTitle({ index, children }: { index: string; children: ReactNode }) {
  return (
    <div className="mb-8 flex items-baseline gap-4">
      <span className="font-display text-sm italic text-accent tabular-nums">{index}</span>
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">{children}</h2>
      <div className="h-px flex-grow translate-y-[-3px] bg-rule" />
    </div>
  );
}

function Timeline({ entries }: { entries: Entry[] }) {
  const ref = useReveal<HTMLOListElement>(0.05);
  return (
    <ol ref={ref} className="timeline relative">
      {/* the vertical rule; draws itself downward when the list scrolls into view */}
      <div className="timeline-rule absolute bottom-3 left-[5px] top-2 w-px bg-rule md:left-[171px]" aria-hidden />
      {entries.map((e, i) => (
        <li
          key={e.date + e.title}
          style={{ '--i': i } as CSSProperties}
          className="timeline-item group relative grid grid-cols-1 gap-1 pb-7 pl-8 last:pb-0 md:grid-cols-[150px_1fr] md:gap-8 md:pl-0"
        >
          <span
            className={`absolute left-0 top-[7px] h-[11px] w-[11px] rounded-full border-2 md:left-[166px] ${
              e.current
                ? 'border-accent bg-accent'
                : 'border-ink-faint/60 bg-paper transition-colors group-hover:border-accent'
            }`}
            aria-hidden
          >
            {e.current && <span className="ping-soft absolute inset-0 rounded-full bg-accent" />}
          </span>

          <div className="text-[0.8rem] tabular-nums tracking-wide text-ink-faint md:pt-[3px] md:text-right">
            {e.date}
          </div>
          <div className="transition-transform duration-300 ease-out group-hover:translate-x-1 md:pl-2">
            <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.98rem] font-semibold leading-snug text-ink">
              {e.title}
              {e.current && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-accent">
                  Now
                </span>
              )}
            </h3>
            <p className="mt-1 text-sm text-ink-soft">
              <span className="font-display text-[0.95rem] italic text-ink">{e.org}</span>
              {e.team && <span className="text-ink-faint"> · {e.team}</span>}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function IconLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-rule text-ink-soft transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
    >
      {children}
    </a>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const explicit = document.documentElement.dataset.theme;
    setDark(explicit ? explicit === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable; the choice just won't persist */
    }
    setDark(!dark);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-rule text-ink-soft transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
