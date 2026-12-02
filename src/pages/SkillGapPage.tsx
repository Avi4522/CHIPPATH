import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Sliders,
  TriangleAlert,
} from 'lucide-react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREERS } from '../data/careers';
import { analyzeSkillGap } from '../lib/scoring';
import { CareerId } from '../types';

export const SkillGapPage: React.FC = () => {
  const { state, dispatch } = useApp();

  const analysis = useMemo(
    () => analyzeSkillGap(state.profile.skills, state.profile.preferredCareer),
    [state.profile.skills, state.profile.preferredCareer]
  );

  const radarData = useMemo(
    () =>
      analysis.items.map((item) => ({
        skill: item.label,
        current: item.currentLevel,
        required: item.requiredLevel,
      })),
    [analysis.items]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
            <Activity className="h-3.5 w-3.5 text-primary" /> Career-Weighted Readiness Diagnostics
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Skill Gap Analyzer
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Compares your current ratings against career-specific required levels (1–5) and weights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="gap-career" className="text-xs font-medium text-text-muted">
            Target Specialization:
          </label>
          <select
            id="gap-career"
            value={state.profile.preferredCareer}
            onChange={(e) =>
              dispatch({ type: 'SET_TARGET_CAREER', payload: e.target.value as CareerId })
            }
            className="rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-primary focus:outline-none"
          >
            {CAREERS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Readiness Summary & Radar Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 chip-card p-6 flex flex-col justify-between space-y-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
              Readiness for {analysis.careerTitle}
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-heading text-5xl font-bold text-primary-light">
                {analysis.readinessPercentage}%
              </span>
              <span className="text-xs text-text-muted">weighted readiness</span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-success/35 bg-success/10 p-3">
                <p className="font-heading text-xl font-bold text-success">
                  {analysis.strong.length}
                </p>
                <p className="text-[11px] text-text-muted">Strong</p>
              </div>
              <div className="rounded-xl border border-warning/35 bg-warning/10 p-3">
                <p className="font-heading text-xl font-bold text-warning">
                  {analysis.needsImprovement.length}
                </p>
                <p className="text-[11px] text-text-muted">Needs Work</p>
              </div>
              <div className="rounded-xl border border-danger/35 bg-danger/10 p-3">
                <p className="font-heading text-xl font-bold text-danger">
                  {analysis.missing.length}
                </p>
                <p className="text-[11px] text-text-muted">Missing</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-4 py-2 text-xs font-semibold text-text hover:border-primary/50"
            >
              <Sliders className="h-3.5 w-3.5 text-primary" /> Edit Skill Ratings
            </Link>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1.5 rounded-xl purple-gradient-bg px-4 py-2 text-xs font-semibold text-white shadow-glow"
            >
              Open Roadmap <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 chip-card p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-heading text-lg font-semibold text-text">
              Current vs. Required Skill Radar
            </h2>
            <span className="font-mono text-xs text-text-muted">Scale 0–5</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarData}>
                <PolarGrid stroke="#252A3A" />
                <PolarAngleAxis
                  dataKey="skill"
                  tick={{ fill: '#C9D2DC', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 5]}
                  tick={{ fill: '#8993A4', fontSize: 10 }}
                />
                <Radar
                  name="Required Level"
                  dataKey="required"
                  stroke="#8993A4"
                  fill="#8993A4"
                  fillOpacity={0.18}
                />
                <Radar
                  name="Your Current"
                  dataKey="current"
                  stroke="#8A6BFF"
                  fill="#B49CFF"
                  fillOpacity={0.45}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#C9D2DC' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111522',
                    borderColor: '#252A3A',
                    borderRadius: '12px',
                    color: '#C9D2DC',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Progress Bars: Required vs Current */}
      <section className="chip-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold text-text">
          Skill-by-Skill Progress vs. Required Target
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis.items.map((item) => {
            const barColor =
              item.status === 'Strong'
                ? 'bg-success'
                : item.status === 'Needs Improvement'
                ? 'bg-warning'
                : 'bg-danger';
            return (
              <div key={item.skillId} className="rounded-xl border border-border bg-bg p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text">
                    {item.label}{' '}
                    <span className="font-mono text-text-muted">({item.weight}% wt)</span>
                  </span>
                  <span className="font-mono text-primary-light">
                    {item.currentLevel}/5 vs. Req {item.requiredLevel}/5
                  </span>
                </div>
                <div className="relative h-2.5 rounded-full bg-surface border border-border overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all duration-300`}
                    style={{ width: `${(item.currentLevel / 5) * 100}%` }}
                  />
                  {/* Required target marker */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-text"
                    style={{ left: `${(item.requiredLevel / 5) * 100}%` }}
                    title={`Required level: ${item.requiredLevel}/5`}
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-[11px] text-text-muted">
                  <span>Status: {item.status}</span>
                  <span>Contributes: {item.weightedContributionPct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3 Status Columns */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="chip-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="font-heading text-base font-bold">Strong (Current ≥ Required)</h2>
          </div>
          {analysis.strong.length === 0 ? (
            <p className="text-xs text-text-muted">No skills meet the required target yet.</p>
          ) : (
            <ul className="space-y-2">
              {analysis.strong.map((s) => (
                <li key={s.skillId} className="rounded-xl border border-success/30 bg-success/5 p-3 text-xs">
                  <div className="flex justify-between font-semibold text-text">
                    <span>{s.label}</span>
                    <span className="font-mono text-success">
                      {s.currentLevel}/{s.requiredLevel}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="chip-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-warning">
            <TriangleAlert className="h-5 w-5" />
            <h2 className="font-heading text-base font-bold">Needs Improvement</h2>
          </div>
          {analysis.needsImprovement.length === 0 ? (
            <p className="text-xs text-text-muted">No partial-gap skills.</p>
          ) : (
            <ul className="space-y-2">
              {analysis.needsImprovement.map((s) => (
                <li key={s.skillId} className="rounded-xl border border-warning/30 bg-warning/5 p-3 text-xs">
                  <div className="flex justify-between font-semibold text-text">
                    <span>{s.label}</span>
                    <span className="font-mono text-warning">
                      {s.currentLevel}/{s.requiredLevel}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="chip-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-danger">
            <AlertCircle className="h-5 w-5" />
            <h2 className="font-heading text-base font-bold">Missing (Rating = 0)</h2>
          </div>
          {analysis.missing.length === 0 ? (
            <p className="text-xs text-text-muted">Zero missing skills for this specialization.</p>
          ) : (
            <ul className="space-y-2">
              {analysis.missing.map((s) => (
                <li key={s.skillId} className="rounded-xl border border-danger/30 bg-danger/5 p-3 text-xs">
                  <div className="flex justify-between font-semibold text-text">
                    <span>{s.label}</span>
                    <span className="font-mono text-danger">
                      0/{s.requiredLevel}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* How readiness is calculated + Next Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 chip-card p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">
              How Readiness Is Calculated
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
            {analysis.calculationExplanation}
          </p>
        </div>

        <div className="lg:col-span-5 chip-card p-6 space-y-3">
          <h2 className="font-heading text-lg font-semibold text-text">
            Recommended Next Actions
          </h2>
          <ul className="space-y-2.5">
            {analysis.recommendedNextActions.map((act, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-border bg-bg p-3 text-xs sm:text-sm text-text-muted"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full purple-gradient-bg font-mono text-[11px] font-bold text-white">
                  {idx + 1}
                </span>
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </motion.div>
  );
};
