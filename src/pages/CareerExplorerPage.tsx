import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Columns3,
  Compass,
  Info,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { SKILL_MAP } from '../data/skills';
import { recommendCareers } from '../lib/recommendations';
import { analyzeSkillGap } from '../lib/scoring';
import { CareerCategory, CareerId } from '../types';

const CATEGORIES: Array<'All' | CareerCategory> = [
  'All',
  'VLSI & Silicon',
  'Embedded & Hardware',
  'Communication & DSP',
  'Automation & Systems',
];

export const CareerExplorerPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | CareerCategory>('All');
  const [compareIds, setCompareIds] = useState<CareerId[]>([]);

  const { primaryFirstList, higherScoringAlternative } = useMemo(
    () => recommendCareers(state.profile),
    [state.profile]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return primaryFirstList.filter(({ career }) => {
      if (category !== 'All' && career.category !== category) return false;
      if (!q) return true;
      return (
        career.title.toLowerCase().includes(q) ||
        career.roleTitle.toLowerCase().includes(q) ||
        career.tagline.toLowerCase().includes(q) ||
        career.keyTags.some((t) => t.toLowerCase().includes(q)) ||
        career.industryTools.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [primaryFirstList, search, category]);

  const toggleCompare = (id: CareerId) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        pushToast({
          type: 'warning',
          title: 'Comparison Limit Reached',
          description: 'You can compare up to 3 career specializations side by side.',
        });
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedItems = useMemo(
    () =>
      compareIds
        .map((id) => primaryFirstList.find((r) => r.career.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [compareIds, primaryFirstList]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
            <Compass className="h-3.5 w-3.5 text-primary" /> 14 Ranked EC / ECE Specializations
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Career Explorer &amp; Recommendations
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Deterministic 0–100 matching (40% skill fit + 25% interest + 20% key-skill overlap + 15% semester/level fit). Compare up to 3 careers side by side.
          </p>
        </div>

        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={() => setCompareIds([])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-muted hover:text-text self-start"
          >
            <X className="h-3.5 w-3.5" /> Clear Comparison ({compareIds.length}/3)
          </button>
        )}
      </div>

      {/* Higher-Scoring Alternative Notice */}
      {higherScoringAlternative && (
        <div className="chip-card p-4 border-primary/40 bg-primary/5 flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-text-muted">
            <strong className="text-text">Profile Insight:</strong> Your primary career goal is listed first below, while{' '}
            <strong className="text-primary-light">
              {higherScoringAlternative.career.title} ({higherScoringAlternative.matchScore}/100)
            </strong>{' '}
            currently scores higher based on your skill ratings and semester fit.
          </div>
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="chip-card p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search all 14 tracks, tools, or keywords (e.g., Verilog, KiCad, OFDM, FreeRTOS)..."
            aria-label="Search careers"
            className="w-full rounded-xl border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border bg-bg text-text-muted hover:text-text'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      {comparedItems.length >= 2 && (
        <section className="chip-card p-5 space-y-4 border-primary/40 overflow-x-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Columns3 className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-bold text-text">
                Side-by-Side Career Comparison ({comparedItems.length}/3)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-text-muted hover:text-text"
            >
              Close
            </button>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2.5 pr-4 font-mono text-text-muted w-40">Criteria</th>
                {comparedItems.map(({ career }) => (
                  <th key={career.id} className="py-2.5 pr-4 font-heading text-sm font-bold text-text">
                    {career.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              <tr>
                <td className="py-2.5 pr-4 font-mono text-text-muted">Match Score</td>
                {comparedItems.map((rec) => (
                  <td key={rec.career.id} className="py-2.5 pr-4 font-mono font-bold text-primary-light">
                    {rec.matchScore}/100
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-text-muted">Skill Readiness</td>
                {comparedItems.map(({ career }) => (
                  <td key={career.id} className="py-2.5 pr-4 font-mono text-text">
                    {analyzeSkillGap(state.profile.skills, career.id).readinessPercentage}%
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-text-muted">Recommended Sem</td>
                {comparedItems.map(({ career }) => (
                  <td key={career.id} className="py-2.5 pr-4 text-text">
                    Sem {career.recommendedSemesters[0]}–{career.recommendedSemesters[1]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-text-muted">Key Skills</td>
                {comparedItems.map(({ career }) => (
                  <td key={career.id} className="py-2.5 pr-4 text-text-muted">
                    {career.keySkillIds.map((id) => SKILL_MAP[id].label).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-text-muted">Industry Tools</td>
                {comparedItems.map(({ career }) => (
                  <td key={career.id} className="py-2.5 pr-4 text-text-muted">
                    {career.industryTools.slice(0, 3).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-text-muted">Languages</td>
                {comparedItems.map(({ career }) => (
                  <td key={career.id} className="py-2.5 pr-4 text-text-muted">
                    {career.programmingLanguages.join(', ')}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
      )}

      {/* Career Cards */}
      {filtered.length === 0 ? (
        <div className="chip-card p-10 text-center space-y-2">
          <p className="font-heading text-lg font-semibold text-text">No matching specializations</p>
          <p className="text-sm text-text-muted">Try clearing your search or selecting All categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((rec) => {
            const { career, matchScore, isPrimaryGoal, reasons } = rec;
            const isComparing = compareIds.includes(career.id);
            return (
              <article
                key={career.id}
                className={`chip-card chip-card-hover p-6 flex flex-col justify-between ${
                  isPrimaryGoal ? 'border-primary/60 shadow-glow' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-border bg-bg px-2.5 py-1 font-mono text-[11px] text-primary-light">
                        {career.category}
                      </span>
                      {isPrimaryGoal && (
                        <span className="rounded-lg purple-gradient-bg px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                          Primary Goal
                        </span>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-heading text-xl font-bold text-primary-light">
                        {matchScore}
                      </span>
                      <span className="font-mono text-xs text-text-muted">/100</span>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-heading text-xl font-bold text-text">{career.title}</h2>
                    <p className="mt-1 text-sm text-text-muted leading-relaxed">{career.tagline}</p>
                  </div>

                  <div className="rounded-xl border border-border bg-bg/70 p-3 space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-primary-light flex items-center gap-1">
                      <Info className="h-3 w-3" /> Why Recommended
                    </p>
                    <p className="text-xs text-text leading-relaxed">{reasons[0]}</p>
                    <p className="font-mono text-[11px] text-text-muted">{reasons[1]}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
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

                <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2.5">
                  <Link
                    to={`/careers/${career.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Details &amp; Roadmap <ArrowRight className="h-4 w-4" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(career.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        isComparing
                          ? 'border-primary bg-primary/15 text-primary-light'
                          : 'border-border bg-bg text-text-muted hover:text-text'
                      }`}
                    >
                      {isComparing ? '✓ Comparing' : 'Compare'}
                    </button>

                    <button
                      type="button"
                      disabled={isPrimaryGoal}
                      onClick={() => {
                        dispatch({ type: 'SET_TARGET_CAREER', payload: career.id });
                        pushToast({
                          type: 'success',
                          title: `Primary Goal: ${career.title}`,
                          description: 'Updated recommendations, skill gap, and 7-phase roadmap.',
                        });
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        isPrimaryGoal
                          ? 'bg-success/15 text-success border border-success/30 cursor-default'
                          : 'purple-gradient-bg text-white hover:opacity-95'
                      }`}
                    >
                      {isPrimaryGoal ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Active Goal
                        </>
                      ) : (
                        'Set Primary'
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
