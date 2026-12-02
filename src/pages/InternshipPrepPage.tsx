import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  HelpCircle,
  Info,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { COMPANIES } from '../data/companies';
import {
  INTERVIEW_QUESTIONS,
  INTERVIEW_TOPICS,
  PORTFOLIO_CHECKLIST,
  RESUME_CHECKLIST,
} from '../data/interviewQuestions';
import { useApp } from '../context/AppContext';
import { InterviewCategory } from '../types';

const IQ_CATEGORIES: Array<'All' | InterviewCategory> = [
  'All',
  'Verilog',
  'Digital Electronics',
  'COA',
];

export const InternshipPrepPage: React.FC = () => {
  const { state, dispatch } = useApp();
  const [iqFilter, setIqFilter] = useState<'All' | InterviewCategory>('All');
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    if (iqFilter === 'All') return INTERVIEW_QUESTIONS;
    return INTERVIEW_QUESTIONS.filter((q) => q.category === iqFilter);
  }, [iqFilter]);

  const resumeDone = state.resumeChecklistIds.length;
  const portfolioDone = state.portfolioChecklistIds.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
          <Briefcase className="h-3.5 w-3.5" /> Career Readiness & Interview Drills
        </span>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
          Internship & Placement Preparation
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Prepare your semiconductor resume, hardware portfolio, core interview topics, and practice questions across Verilog, Digital Electronics, and COA.
        </p>
      </div>

      {/* Resume & Portfolio Checklists */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-semibold text-text">Resume Checklist</h2>
            </div>
            <span className="font-mono text-xs text-accent">
              {resumeDone}/{RESUME_CHECKLIST.length} checked
            </span>
          </div>
          <ul className="space-y-2.5">
            {RESUME_CHECKLIST.map((item) => {
              const checked = state.resumeChecklistIds.includes(item.id);
              return (
                <li
                  key={item.id}
                  className={`rounded-xl border p-3.5 transition ${
                    checked ? 'border-success/40 bg-success/5' : 'border-border bg-bg/60'
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        dispatch({ type: 'TOGGLE_RESUME_CHECKLIST', payload: item.id })
                      }
                      className="mt-1 h-4 w-4 rounded accent-primary shrink-0"
                    />
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          checked ? 'line-through text-text-muted' : 'text-text'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-text-muted">{item.detail}</p>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-accent" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Project Portfolio Checklist
              </h2>
            </div>
            <span className="font-mono text-xs text-accent">
              {portfolioDone}/{PORTFOLIO_CHECKLIST.length} checked
            </span>
          </div>
          <ul className="space-y-2.5">
            {PORTFOLIO_CHECKLIST.map((item) => {
              const checked = state.portfolioChecklistIds.includes(item.id);
              return (
                <li
                  key={item.id}
                  className={`rounded-xl border p-3.5 transition ${
                    checked ? 'border-success/40 bg-success/5' : 'border-border bg-bg/60'
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        dispatch({ type: 'TOGGLE_PORTFOLIO_CHECKLIST', payload: item.id })
                      }
                      className="mt-1 h-4 w-4 rounded accent-primary shrink-0"
                    />
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          checked ? 'line-through text-text-muted' : 'text-text'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-text-muted">{item.detail}</p>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="rounded-xl border border-border bg-bg p-4 space-y-1.5">
            <h3 className="font-heading text-sm font-semibold text-text">
              Internship Application Strategy
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Target summer internships 4–6 months ahead via campus placement cells and official university-hiring portals. Tailor your top 3 projects to the role (RTL/FPGA vs. DV/UVM vs. Analog/SPICE) and keep simulation waveforms ready to screen-share.
            </p>
          </div>
        </div>
      </section>

      {/* Core Technical Interview Topics */}
      <section className="chip-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold text-text">
          Core Technical Interview Topics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INTERVIEW_TOPICS.map((group) => (
            <div key={group.area} className="rounded-xl border border-border bg-bg p-4 space-y-2.5">
              <h3 className="font-heading text-sm font-bold text-primary">{group.area}</h3>
              <ul className="space-y-1.5">
                {group.topics.map((t) => (
                  <li key={t} className="flex items-start gap-2 text-xs text-text-muted">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Expandable Interview Question Cards */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-accent" />
            <h2 className="font-heading text-xl font-bold text-text">
              Technical Interview Practice Cards
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {IQ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setIqFilter(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  iqFilter === cat
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-surface text-text-muted hover:text-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredQuestions.map((q) => {
            const expanded = Boolean(expandedHints[q.id]);
            return (
              <article key={q.id} className="chip-card p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md border border-border bg-bg px-2.5 py-0.5 font-mono text-[11px] text-accent">
                      {q.category}
                    </span>
                    <span className="font-mono text-[11px] text-text-muted">{q.difficulty}</span>
                  </div>
                  <h3 className="font-heading text-sm sm:text-base font-semibold text-text leading-snug">
                    {q.question}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {q.keyConcepts.map((kc) => (
                      <span
                        key={kc}
                        className="rounded bg-bg border border-border px-2 py-0.5 font-mono text-[10px] text-text-muted"
                      >
                        {kc}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedHints((prev) => ({ ...prev, [q.id]: !expanded }))
                    }
                    aria-expanded={expanded}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    {expanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" /> Hide Answer Hint
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" /> Reveal Answer Hint
                      </>
                    )}
                  </button>

                  {expanded && (
                    <div className="mt-2.5 rounded-xl border border-primary/30 bg-primary/5 p-3.5 text-xs sm:text-sm leading-relaxed text-text-muted">
                      {q.answerHint}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Semiconductor Companies (Illustrative) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-xl font-bold text-text">
              Semiconductor Employers Overview
            </h2>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-warning/40 bg-warning/10 px-3 py-1 text-xs text-warning">
            <Info className="h-3.5 w-3.5 shrink-0" />
            Illustrative profiles — no live job vacancy claims
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMPANIES.map((company) => (
            <article key={company.id} className="chip-card p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-bold text-text">{company.name}</h3>
                </div>
                <p className="text-xs text-text-muted">{company.headquartersNote}</p>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    Focus Areas
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {company.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded border border-border bg-bg px-2 py-0.5 text-[11px] text-text"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    Typical ECE Tracks
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {company.typicalEceRoles.join(' • ')}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-border space-y-1">
                <p className="font-mono text-[11px] text-accent">
                  Portal: {company.officialCareersDomain}
                </p>
                <p className="text-[11px] font-medium text-warning">{company.disclaimer}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </motion.div>
  );
};

