import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Sliders,
  TriangleAlert,
} from 'lucide-react';
import {
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { motion } from 'framer-motion';
import { CAREERS } from '../data/careers';
import { useApp } from '../context/AppContext';
import { analyzeSkillGap } from '../lib/scoring';
import { CareerId } from '../types';

export const SkillGapPage: React.FC = () => {
  const { state, dispatch } = useApp();

  const analysis = useMemo(
    () => analyzeSkillGap(state.profile.skills, state.profile.preferredCareer),
    [state.profile.skills, state.profile.preferredCareer]
  );

  const radialData = useMemo(
    () =>
      [...analysis.items]
        .sort((a, b) => a.weight - b.weight)
        .map((item) => ({
          name: item.label,
          scorePct: Math.round((item.score / 5) * 100),
          fill:
            item.status === 'Completed'
              ? '#22C55E'
              : item.status === 'Needs Improvement'
              ? '#F59E0B'
              : '#EF4444',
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
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
            <Activity className="h-3.5 w-3.5" /> Weighted Readiness Diagnostics
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Skill Gap Analyzer
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Score 4–5 = Completed, 2–3 = Needs Improvement, 0–1 = Missing. Readiness % is the weighted average for your selected career.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="gap-career" className="text-xs font-medium text-text-muted">
            Analyze for:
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

      {/* Top Overview: Readiness + Radial Progress Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 chip-card p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
              Overall Skill Readiness ({analysis.careerTitle})
            </p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-heading text-5xl font-bold text-primary">
                {analysis.readinessPercentage}%
              </span>
              <span className="text-xs text-text-muted">weighted match</span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-success/30 bg-success/10 p-3">
                <p className="font-heading text-xl font-bold text-success">
                  {analysis.completed.length}
                </p>
                <p className="text-[11px] text-text-muted">Completed (4–5)</p>
              </div>
              <div className="rounded-xl border border-warning/30 bg-warning/10 p-3">
                <p className="font-heading text-xl font-bold text-warning">
                  {analysis.needsImprovement.length}
                </p>
                <p className="text-[11px] text-text-muted">Needs Work (2–3)</p>
              </div>
              <div className="rounded-xl border border-danger/30 bg-danger/10 p-3">
                <p className="font-heading text-xl font-bold text-danger">
                  {analysis.missing.length}
                </p>
                <p className="text-[11px] text-text-muted">Missing (0–1)</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border flex flex-wrap gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-xs font-semibold text-text hover:border-primary/50"
            >
              <Sliders className="h-3.5 w-3.5 text-accent" /> Update Skill Sliders
            </Link>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              Open Personalized Roadmap <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 chip-card p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-heading text-lg font-semibold text-text">
              Skill Radial Profile
            </h2>
            <span className="font-mono text-xs text-text-muted">Green ≥4 • Amber 2–3 • Red ≤1</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="22%"
                outerRadius="95%"
                barSize={12}
                data={radialData}
                startAngle={180}
                endAngle={-180}
              >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar background={{ fill: 'var(--color-border)' }} dataKey="scorePct" cornerRadius={6} />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Skill Mastery']}
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '12px',
                    color: 'var(--color-text)',
                    fontSize: '12px',
                  }}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* 3 Status Columns */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Completed */}
        <div className="chip-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="font-heading text-base font-bold">Completed (4–5)</h2>
          </div>
          {analysis.completed.length === 0 ? (
            <p className="text-xs text-text-muted py-3">
              No skills rated 4 or higher yet. Keep building momentum!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {analysis.completed.map((item) => (
                <li key={item.key} className="rounded-xl border border-success/30 bg-success/5 p-3">
                  <div className="flex items-center justify-between text-sm font-semibold text-text">
                    <span>{item.label}</span>
                    <span className="font-mono text-success">{item.score}/5</span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-text-muted">
                    Weight: {item.weight}% • Contributes {item.weightedContributionPct}%
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Needs Improvement */}
        <div className="chip-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-warning">
            <TriangleAlert className="h-5 w-5" />
            <h2 className="font-heading text-base font-bold">Needs Improvement (2–3)</h2>
          </div>
          {analysis.needsImprovement.length === 0 ? (
            <p className="text-xs text-text-muted py-3">No skills in the 2–3 range.</p>
          ) : (
            <ul className="space-y-2.5">
              {analysis.needsImprovement.map((item) => (
                <li key={item.key} className="rounded-xl border border-warning/30 bg-warning/5 p-3">
                  <div className="flex items-center justify-between text-sm font-semibold text-text">
                    <span>{item.label}</span>
                    <span className="font-mono text-warning">{item.score}/5</span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-text-muted">
                    Weight: {item.weight}% • Contributes {item.weightedContributionPct}%
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Missing */}
        <div className="chip-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-danger">
            <AlertCircle className="h-5 w-5" />
            <h2 className="font-heading text-base font-bold">Missing (0–1)</h2>
          </div>
          {analysis.missing.length === 0 ? (
            <p className="text-xs text-text-muted py-3">
              Zero missing skills — you have a baseline across every area!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {analysis.missing.map((item) => (
                <li key={item.key} className="rounded-xl border border-danger/30 bg-danger/5 p-3">
                  <div className="flex items-center justify-between text-sm font-semibold text-text">
                    <span>{item.label}</span>
                    <span className="font-mono text-danger">{item.score}/5</span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-text-muted">
                    Weight: {item.weight}% • Contributes {item.weightedContributionPct}%
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Transparent Weighted Math Table + Next Steps */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 chip-card p-6 space-y-3 overflow-x-auto">
          <h2 className="font-heading text-lg font-semibold text-text">
            Weighted Calculation Breakdown
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border font-mono text-text-muted">
                <th className="py-2 pr-3">Skill</th>
                <th className="py-2 pr-3">Rating</th>
                <th className="py-2 pr-3">Career Weight</th>
                <th className="py-2 text-right">Contribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {analysis.items.map((item) => (
                <tr key={item.key}>
                  <td className="py-2.5 pr-3 font-medium text-text">{item.label}</td>
                  <td className="py-2.5 pr-3 font-mono text-text-muted">{item.score}/5</td>
                  <td className="py-2.5 pr-3 font-mono text-text-muted">{item.weight}%</td>
                  <td className="py-2.5 text-right font-mono font-semibold text-accent">
                    {item.weightedContributionPct}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border font-mono font-bold text-text">
                <td className="pt-3" colSpan={3}>
                  Total Weighted Readiness (rounded)
                </td>
                <td className="pt-3 text-right text-primary">{analysis.readinessPercentage}%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="lg:col-span-5 chip-card p-6 space-y-4">
          <h2 className="font-heading text-lg font-semibold text-text">
            Recommended Next Steps
          </h2>
          <ul className="space-y-3">
            {analysis.recommendedNextSteps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-border bg-bg p-3.5 text-sm text-text-muted"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </motion.div>
  );
};

