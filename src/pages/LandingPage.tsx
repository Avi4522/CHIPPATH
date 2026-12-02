import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  FolderKanban,
  Layers,
  Map,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ChipLogo } from '../components/ChipLogo';
import { useApp } from '../context/AppContext';
import { CAREERS } from '../data/careers';
import { SKILL_CATEGORIES, SKILLS } from '../data/skills';

const BENEFITS = [
  {
    icon: Compass,
    title: 'Deterministic Career Matching',
    desc: 'Weighted 0–100 scoring across 14 EC/ECE tracks using your skill fit, interests, key-skill overlap, and semester readiness.',
  },
  {
    icon: Map,
    title: '7-Phase Adaptive Roadmaps',
    desc: 'Prioritizes 0–1 skills (1.25x), fast-tracks 4/5 topics (0.5x), skips mastered 5/5 skills, and checks 6-day timeline feasibility.',
  },
  {
    icon: Activity,
    title: 'Transparent Skill Gap Math',
    desc: 'Inspect exact required vs. current levels across weighted skills with plain-language readiness scoring and interactive charts.',
  },
  {
    icon: FolderKanban,
    title: '17 Graded Hardware Projects',
    desc: 'From Logic Gates and Arduino to Pipelined RISC-V, AXI4-Lite, and FPGA Image Processing with portfolio link validation.',
  },
  {
    icon: Award,
    title: 'NPTEL & Certification Tracker',
    desc: 'Curated courses across NPTEL, SWAYAM, Coursera, edX, Udemy, Cisco NetAcad, and MATLAB Academy with official domain links.',
  },
  {
    icon: Briefcase,
    title: '110+ Interview MCQs & Prep',
    desc: 'Timed practice quizzes across 11 technical/aptitude/HR areas, 5 career prep guides, and illustrative employer profiles.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Assess Your EC/ECE Baseline',
    detail: 'Share your semester, tap skills you know across 5 EC/ECE categories, pick career goals, and set weekly study bandwidth.',
  },
  {
    step: '02',
    title: 'Match & Analyze Skill Gaps',
    detail: 'See why specific specializations fit your inputs and inspect weighted skill gaps against industry expectations.',
  },
  {
    step: '03',
    title: 'Execute Your 7-Phase Plan',
    detail: 'Follow your feasibility-checked roadmap, build portfolio projects, earn certifications, drill MCQs, and export PDF.',
  },
];

const ROADMAP_PHASES_PREVIEW = [
  '1. Fundamentals',
  '2. Core Electronics & Technical Subjects',
  '3. Programming & Industry Tools',
  '4. Specialization Skills',
  '5. Practical Projects',
  '6. Advanced Projects & Portfolio',
  '7. Internship & Interview Preparation',
];

export const LandingPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const navigate = useNavigate();
  const isReturningUser = state.profile.onboardingCompleted;

  const handleLoadDemo = () => {
    dispatch({ type: 'LOAD_DEMO_DATA' });
    pushToast({
      type: 'info',
      title: 'Demo Workspace Loaded',
      description: 'Exploring seeded ECE Semester 5 RTL Design student profile.',
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-bg circuit-bg text-text flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-bg-secondary/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center">
            <ChipLogo size={34} showWordmark />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-text-muted">
            <Link to="/careers" className="hover:text-text transition">
              Careers
            </Link>
            <Link to="/roadmap" className="hover:text-text transition">
              Roadmap
            </Link>
            <Link to="/resources" className="hover:text-text transition">
              Resources
            </Link>
            <Link to="/projects" className="hover:text-text transition">
              Projects
            </Link>
            <Link to="/internship" className="hover:text-text transition">
              Interview Prep
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!isReturningUser && (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text hover:border-primary/50 transition"
              >
                Try Demo Profile
              </button>
            )}
            <Link
              to={isReturningUser ? '/dashboard' : '/onboarding'}
              className="inline-flex items-center gap-1.5 rounded-xl purple-gradient-bg px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
            >
              {isReturningUser ? 'Continue to Dashboard' : 'Get Started'}{' '}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 space-y-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 font-mono text-xs text-primary-light">
                <Cpu className="h-3.5 w-3.5 text-primary" />
                Discover Your Skills. Explore Your Future. Build Your Career.
              </span>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text leading-[1.08]">
                Precision Career Guidance for{' '}
                <span className="purple-gradient-text">EC &amp; ECE Engineers</span>
              </h1>

              <p className="text-base sm:text-lg text-text-muted max-w-2xl leading-relaxed">
                <strong className="text-text">CHIPPATH</strong> helps Electronics and Communication students—from first-year beginners to final-year job seekers—discover high-fit tracks across VLSI, Embedded, Hardware, Communication, and DSP, quantify skill gaps, and execute deterministic 7-phase roadmaps.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={isReturningUser ? '/dashboard' : '/onboarding'}
                  className="inline-flex items-center gap-2 rounded-xl purple-gradient-bg px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-glow transition hover:opacity-95"
                >
                  <Sparkles className="h-4 w-4" />
                  {isReturningUser ? 'Continue to Dashboard' : 'Get Started'}
                </Link>
                <Link
                  to="/careers"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3.5 text-sm sm:text-base font-semibold text-text hover:border-primary/60 transition"
                >
                  Explore Careers <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* Custom Semiconductor Circuit-Trace SVG Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="chip-card p-6 border-primary/40 shadow-glow space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="font-mono text-xs text-primary-light">
                    SILICON ARCHITECTURE MATRIX
                  </span>
                  <span className="rounded-md bg-primary/15 border border-primary/35 px-2 py-0.5 font-mono text-[11px] text-primary-light">
                    14 Career Tracks
                  </span>
                </div>

                {/* Custom SVG Silicon Die Illustration */}
                <div className="rounded-xl border border-border bg-bg-secondary p-4 flex items-center justify-center">
                  <svg
                    viewBox="0 0 320 180"
                    className="w-full h-40"
                    role="img"
                    aria-label="Semiconductor die and circuit trace illustration"
                  >
                    <defs>
                      <linearGradient id="diePurple" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#8A6BFF" />
                        <stop offset="100%" stopColor="#B49CFF" />
                      </linearGradient>
                    </defs>
                    {/* Circuit traces */}
                    <path
                      d="M16 42H84L104 62H124 M16 90H124 M16 138H84L104 118H124"
                      stroke="#252A3A"
                      strokeWidth="2.5"
                      fill="none"
                    />
                    <path
                      d="M304 42H236L216 62H196 M304 90H196 M304 138H236L216 118H196"
                      stroke="#252A3A"
                      strokeWidth="2.5"
                      fill="none"
                    />
                    <path
                      d="M160 12V46 M160 134V168"
                      stroke="#8A6BFF"
                      strokeOpacity="0.6"
                      strokeWidth="2"
                    />
                    {/* Signal nodes */}
                    <circle cx="16" cy="42" r="4" fill="#8A6BFF" />
                    <circle cx="16" cy="90" r="4" fill="#B49CFF" />
                    <circle cx="16" cy="138" r="4" fill="#8A6BFF" />
                    <circle cx="304" cy="42" r="4" fill="#B49CFF" />
                    <circle cx="304" cy="90" r="4" fill="#8A6BFF" />
                    <circle cx="304" cy="138" r="4" fill="#B49CFF" />

                    {/* IC Package & Core Die */}
                    <rect
                      x="116"
                      y="46"
                      width="88"
                      height="88"
                      rx="12"
                      fill="#111522"
                      stroke="#8A6BFF"
                      strokeWidth="2"
                    />
                    <rect
                      x="132"
                      y="62"
                      width="56"
                      height="56"
                      rx="8"
                      fill="url(#diePurple)"
                      fillOpacity="0.22"
                      stroke="#B49CFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x="160"
                      y="88"
                      textAnchor="middle"
                      fill="#C9D2DC"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                    >
                      CHIPPATH
                    </text>
                    <text
                      x="160"
                      y="104"
                      textAnchor="middle"
                      fill="#B49CFF"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      EC / ECE v2
                    </text>
                  </svg>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                  <div className="rounded-xl border border-border bg-bg p-2.5">
                    <p className="text-lg font-bold text-primary-light">28</p>
                    <p className="text-[11px] text-text-muted">Core Skills</p>
                  </div>
                  <div className="rounded-xl border border-border bg-bg p-2.5">
                    <p className="text-lg font-bold text-primary-light">7</p>
                    <p className="text-[11px] text-text-muted">Plan Phases</p>
                  </div>
                  <div className="rounded-xl border border-border bg-bg p-2.5">
                    <p className="text-lg font-bold text-primary-light">110+</p>
                    <p className="text-[11px] text-text-muted">Prep MCQs</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. Platform Benefits */}
        <section className="border-t border-border bg-bg-secondary/60 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <span className="font-mono text-xs uppercase tracking-widest text-primary-light">
                Why CHIPPATH for EC / ECE
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text">
                Built Around Real Electronics &amp; Semiconductor Workflows
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="chip-card chip-card-hover p-6 space-y-3">
                    <div className="inline-flex rounded-xl border border-primary/35 bg-primary/10 p-2.5 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-text">{item.title}</h3>
                    <p className="text-sm text-text-muted leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. How CHIPPATH Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-primary-light">
              How It Builds Skills
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text">
              Three Deterministic Steps from Classroom to Industry
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.step} className="chip-card p-6 space-y-3">
                <span className="font-mono text-2xl font-bold text-primary">{step.step}</span>
                <h3 className="font-heading text-lg font-bold text-text">{step.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Career Specialization Overview (14 tracks) */}
        <section className="border-t border-border bg-bg-secondary/60 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-primary-light">
                  Career Paths
                </span>
                <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
                  14 EC &amp; Semiconductor Specializations
                </h2>
              </div>
              <Link
                to="/careers"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Explore &amp; Compare Careers <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {CAREERS.map((c) => (
                <Link
                  key={c.id}
                  to={`/careers/${c.id}`}
                  className="chip-card chip-card-hover p-4 space-y-1.5"
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary-light">
                    {c.category}
                  </span>
                  <h3 className="font-heading text-sm font-bold text-text">{c.title}</h3>
                  <p className="text-xs text-text-muted line-clamp-2">{c.tagline}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 5 & 6. Roadmap Preview + Technical Skills Overview */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="chip-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Map className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-xl font-bold text-text">7-Phase Roadmap Preview</h2>
              </div>
              <Link to="/roadmap" className="text-xs font-semibold text-primary hover:underline">
                View Roadmap →
              </Link>
            </div>
            <p className="text-sm text-text-muted">
              Every track generates a transparent, feasibility-checked plan structured across seven sequential engineering stages:
            </p>
            <ul className="space-y-2">
              {ROADMAP_PHASES_PREVIEW.map((phase) => (
                <li
                  key={phase}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs sm:text-sm text-text"
                >
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>{phase}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="chip-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-xl font-bold text-text">
                  Technical Skills Taxonomy
                </h2>
              </div>
              <Link to="/skill-gap" className="text-xs font-semibold text-primary hover:underline">
                Skill Gap Analyzer →
              </Link>
            </div>
            <p className="text-sm text-text-muted">
              Rate 28 EC/ECE competencies across 5 domains (0–5 scale) plus custom skills:
            </p>
            <div className="space-y-2.5">
              {SKILL_CATEGORIES.map((cat) => {
                const catSkills = SKILLS.filter((s) => s.category === cat);
                return (
                  <div key={cat} className="rounded-xl border border-border bg-bg p-3">
                    <p className="font-mono text-xs font-semibold text-primary-light">{cat}</p>
                    <p className="mt-1 text-xs text-text-muted">
                      {catSkills.map((s) => s.label).join(' • ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7 & 8. Projects & Certifications + Internship Preparation Preview */}
        <section className="border-t border-border bg-bg-secondary/60 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="chip-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-xl font-bold text-text">
                  Projects &amp; Certifications Preview
                </h2>
              </div>
              <p className="text-sm text-text-muted leading-relaxed">
                Progress from <strong className="text-text">Logic Gates</strong> and{' '}
                <strong className="text-text">Arduino</strong> to{' '}
                <strong className="text-text">UART, SPI, Async FIFO, AXI4-Lite</strong>, and{' '}
                <strong className="text-text">5-Stage Pipelined RISC-V</strong>, paired with NPTEL, SWAYAM, Coursera, edX, Cisco, and MATLAB Academy certifications.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-4 py-2 text-xs font-semibold text-text hover:border-primary/50"
                >
                  Browse 17 Projects <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/certifications"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-4 py-2 text-xs font-semibold text-text hover:border-primary/50"
                >
                  NPTEL &amp; Certifications <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="chip-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-xl font-bold text-text">
                  Internship Preparation Preview
                </h2>
              </div>
              <p className="text-sm text-text-muted leading-relaxed">
                Become industry-ready with 110+ MCQs across Digital Electronics, COA, Verilog, SystemVerilog, VLSI, Embedded, Analog, Communication, Programming, Aptitude, and HR—plus 5 role guides and resume/portfolio checklists.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/internship"
                  className="inline-flex items-center gap-1.5 rounded-xl purple-gradient-bg px-4 py-2 text-xs font-semibold text-white shadow-glow"
                >
                  Open Interview Center <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to={isReturningUser ? '/dashboard' : '/onboarding'}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-4 py-2 text-xs font-semibold text-text hover:border-primary/50"
                >
                  {isReturningUser ? 'Go to Dashboard' : 'Start Onboarding'}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <footer className="border-t border-border bg-bg-secondary py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <ChipLogo size={24} showWordmark={false} />
            <span>
              <strong className="text-text">CHIPPATH</strong> — Discover Your Skills. Explore Your Future. Build Your Career.
            </span>
          </div>
          <span>Deterministic rule-based EC/ECE career guidance • LocalStorage persistence</span>
        </div>
      </footer>
    </div>
  );
};
