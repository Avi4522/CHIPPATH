import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  Download,
  FolderKanban,
  Map,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ChipLogo } from '../components/ChipLogo';
import { useApp } from '../context/AppContext';
import { CAREERS } from '../data/careers';

const FEATURES = [
  {
    icon: Compass,
    title: '8 Semiconductor Career Tracks',
    desc: 'Deep breakdowns of RTL, Design Verification, Physical Design, Analog, DFT, FPGA, Device Physics, and Embedded Systems.',
  },
  {
    icon: Map,
    title: 'Rule-Based 6-Phase Roadmaps',
    desc: 'Skips mastered basics (≥4/5), expands weak areas (≤2/5), and scales study hours to your target timeline.',
  },
  {
    icon: Activity,
    title: 'Weighted Skill Gap Analyzer',
    desc: 'Computes readiness % from career-specific skill weights and visualizes Completed, Needs Improvement, and Missing gaps.',
  },
  {
    icon: FolderKanban,
    title: '10 Silicon Hardware Projects',
    desc: 'From ALU and Async FIFO to 5-Stage Pipelined RISC-V cores and FPGA DSP pipelines with persistent progress tracking.',
  },
  {
    icon: BookOpen,
    title: 'Verified Resource Library',
    desc: 'Curated NPTEL courses, HDLBits, ChipVerify, RISC-V specs, and classic textbooks organized across 8 core topics.',
  },
  {
    icon: Download,
    title: 'PDF Export & Offline Persistence',
    desc: 'Export your personalized 6-phase roadmap as a crisp PDF and keep every checkbox saved locally in your browser.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Rate Your ECE Baseline',
    detail: 'Complete the 3-step onboarding wizard with your semester, C/C++/Python/Digital/Verilog/COA ratings, and target track.',
  },
  {
    step: '02',
    title: 'Diagnose Weighted Gaps',
    detail: 'Inspect how your ratings align with industry skill weights for RTL, Verification, Physical Design, or Analog roles.',
  },
  {
    step: '03',
    title: 'Generate & Execute Your Plan',
    detail: 'Follow your 6-phase roadmap, ship recommended Verilog/FPGA projects, drill interview cards, and export your plan to PDF.',
  },
];

export const LandingPage: React.FC = () => {
  const { state, dispatch } = useApp();

  return (
    <div className="min-h-screen bg-bg circuit-bg text-text flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center">
            <ChipLogo size={34} showWordmark />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-text-muted">
            <Link to="/dashboard" className="hover:text-text transition">
              Dashboard
            </Link>
            <Link to="/careers" className="hover:text-text transition">
              Careers
            </Link>
            <Link to="/roadmap" className="hover:text-text transition">
              Roadmap
            </Link>
            <Link to="/projects" className="hover:text-text transition">
              Projects
            </Link>
            <Link to="/internship" className="hover:text-text transition">
              Interview Prep
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
              aria-label={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} theme`}
              className="rounded-xl border border-border bg-bg p-2 text-text hover:border-primary/50 transition"
            >
              {state.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-warning" />
              ) : (
                <Moon className="h-4 w-4 text-primary" />
              )}
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
            >
              Open App <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 space-y-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 font-mono text-xs text-accent">
                <Cpu className="h-3.5 w-3.5" /> Built for ECE & Hardware Engineering Students
              </span>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text leading-[1.08]">
                Your Structured Roadmap to the{' '}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Semiconductor Industry
                </span>
              </h1>

              <p className="text-base sm:text-lg text-text-muted max-w-2xl leading-relaxed">
                Move from undergraduate Digital Electronics and C coursework to silicon-ready RTL, Verification, Physical Design, Analog, and Embedded capabilities with rule-based roadmaps, skill-gap diagnostics, and hardware project tracking.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/onboarding"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-primary-hover shadow-glow transition"
                >
                  <Sparkles className="h-4 w-4" /> Start Personalized Onboarding
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3.5 text-sm sm:text-base font-semibold text-text hover:border-primary/60 transition"
                >
                  Explore Demo Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* Die-inspired preview card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="chip-card p-6 space-y-4 border-primary/40 shadow-glow">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="font-mono text-xs text-accent">SILICON TRACK MATRIX</span>
                  <span className="rounded-md bg-success/15 border border-success/30 px-2 py-0.5 font-mono text-[11px] text-success">
                    Seeded Demo Live
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {CAREERS.map((c) => (
                    <Link
                      key={c.id}
                      to={`/careers/${c.id}`}
                      className="rounded-xl border border-border bg-bg p-3 hover:border-primary/60 transition group"
                    >
                      <p className="font-mono text-[10px] text-accent">{c.category}</p>
                      <p className="mt-0.5 text-xs font-semibold text-text group-hover:text-primary transition">
                        {c.shortTitle}
                      </p>
                    </Link>
                  ))}
                </div>
                <div className="rounded-xl border border-border bg-bg/80 p-3.5 flex items-center justify-between text-xs">
                  <span className="text-text-muted">6-Phase Personalized Plans</span>
                  <span className="font-mono font-semibold text-primary">PDF + LocalStorage</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="border-t border-border bg-surface/40 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="font-mono text-xs uppercase tracking-widest text-accent">
                Everything You Need
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text">
                Engineered Like a Hardware Verification Flow
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="chip-card chip-card-hover p-6 space-y-3">
                    <div className="inline-flex rounded-xl border border-primary/30 bg-primary/10 p-2.5 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-text">{feat.title}</h3>
                    <p className="text-sm text-text-muted leading-relaxed">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-accent">
              Workflow
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text">
              How CHIPPATH Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="chip-card p-6 space-y-3">
                <span className="font-mono text-2xl font-bold text-accent">{item.step}</span>
                <h3 className="font-heading text-lg font-bold text-text">{item.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="chip-card p-8 sm:p-10 text-center space-y-5 border-primary/40 shadow-glow">
            <Briefcase className="h-8 w-8 text-accent mx-auto" />
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text">
              Ready to Map Your Semiconductor Career?
            </h2>
            <p className="text-sm sm:text-base text-text-muted max-w-xl mx-auto">
              Jump straight into the pre-loaded ECE Semester 5 demo workspace or calibrate your own baseline in 60 seconds.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
              >
                Start Onboarding <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/careers"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-6 py-3 text-sm font-semibold text-text hover:border-primary/50 transition"
              >
                Browse 8 Careers
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface/60 py-6 text-center text-xs text-text-muted">
        CHIPPATH — University ECE Innovation MVP • Static client-side app with rule-based roadmaps & LocalStorage persistence.
      </footer>
    </div>
  );
};

