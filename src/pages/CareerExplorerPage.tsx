import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Compass, Filter, Search, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { CAREERS, SKILL_KEYS, SKILL_LABELS } from '../data/careers';
import { useApp } from '../context/AppContext';
import { analyzeSkillGap } from '../lib/scoring';
import { CareerCategory, SkillKey } from '../types';

const CATEGORIES: Array<'All' | CareerCategory> = [
  'All',
  'Front-End Digital',
  'Back-End & Silicon',
  'Analog & Device',
  'Systems & Hardware',
];

export const CareerExplorerPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | CareerCategory>('All');
  const [skillFilter, setSkillFilter] = useState<'All' | SkillKey>('All');

  const filteredCareers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CAREERS.filter((career) => {
      if (category !== 'All' && career.category !== category) return false;
      if (skillFilter !== 'All' && (career.skillWeights[skillFilter] ?? 0) < 15) {
        return false;
      }
      if (!q) return true;
      return (
        career.title.toLowerCase().includes(q) ||
        career.tagline.toLowerCase().includes(q) ||
        career.keyTags.some((t) => t.toLowerCase().includes(q)) ||
        career.requiredTechnicalSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [search, category, skillFilter]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
            <Compass className="h-3.5 w-3.5" /> 8 Core Semiconductor Tracks
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Career Explorer
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Explore roles across front-end digital, physical silicon, analog, verification, and embedded firmware.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="chip-card p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search careers, tools, or skills (e.g., Verilog, STA, SPICE, UVM)..."
              aria-label="Search careers"
              className="w-full rounded-xl border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-text-muted shrink-0" />
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value as 'All' | SkillKey)}
              aria-label="Filter by primary skill"
              className="rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              <option value="All">All High-Impact Skills</option>
              {SKILL_KEYS.map((key) => (
                <option key={key} value={key}>
                  Strong {SKILL_LABELS[key]} (≥15% wt)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition ${
                category === cat
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border bg-bg text-text-muted hover:text-text'
              }`}
            >
              {cat}
            </button>
          ))}
          {(search || category !== 'All' || skillFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setSkillFilter('All');
              }}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/10"
            >
              <X className="h-3.5 w-3.5" /> Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Career Cards */}
      {filteredCareers.length === 0 ? (
        <div className="chip-card p-10 text-center">
          <p className="font-heading text-lg font-semibold text-text">No matching career tracks</p>
          <p className="mt-1 text-sm text-text-muted">
            Try clearing the skill filter or broadening your search term.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setSkillFilter('All');
            }}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Show All 8 Careers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCareers.map((career) => {
            const isTarget = state.profile.preferredCareer === career.id;
            const readiness = analyzeSkillGap(state.profile.skills, career.id).readinessPercentage;

            return (
              <article
                key={career.id}
                className={`chip-card chip-card-hover p-6 flex flex-col justify-between ${
                  isTarget ? 'border-primary/60' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-lg border border-border bg-bg px-2.5 py-1 font-mono text-[11px] text-accent">
                      {career.category}
                    </span>
                    <span className="font-mono text-xs text-text-muted">
                      Your match: <strong className="text-text">{readiness}%</strong>
                    </span>
                  </div>

                  <h2 className="mt-3 font-heading text-xl font-bold text-text">
                    {career.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-text-muted leading-relaxed">
                    {career.tagline}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {career.keyTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-bg border border-border px-2 py-0.5 font-mono text-[11px] text-text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={`/careers/${career.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    View Career Details <ArrowRight className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: 'SET_TARGET_CAREER', payload: career.id });
                      pushToast({
                        type: 'success',
                        title: `Target Career: ${career.title}`,
                        description: 'Updated your personalized roadmap & skill gap analysis.',
                      });
                    }}
                    disabled={isTarget}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      isTarget
                        ? 'bg-success/15 text-success border border-success/30 cursor-default'
                        : 'border border-border bg-surface-elevated text-text hover:border-primary/60'
                    }`}
                  >
                    {isTarget ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Active Target
                      </>
                    ) : (
                      'Set as Target'
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

