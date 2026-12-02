import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, Clock, Info, Sliders, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { CAREERS, SKILL_LABELS } from '../data/careers';
import { useApp } from '../context/AppContext';
import { generateRoadmap } from '../lib/roadmapGenerator';
import { CareerId, KnowledgeLevel } from '../types';

const LEVELS: KnowledgeLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const RoadmapGeneratorPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const navigate = useNavigate();

  const [careerId, setCareerId] = useState<CareerId>(state.roadmapConfig.careerId);
  const [skillLevel, setSkillLevel] = useState<KnowledgeLevel>(state.roadmapConfig.skillLevel);
  const [hoursPerDay, setHoursPerDay] = useState<string>(String(state.roadmapConfig.hoursPerDay));
  const [targetWeeks, setTargetWeeks] = useState<string>(String(state.roadmapConfig.targetWeeks));
  const [errors, setErrors] = useState<{ hours?: string; weeks?: string }>({});

  const validate = (): boolean => {
    const next: { hours?: string; weeks?: string } = {};
    const h = Number(hoursPerDay);
    const w = Number(targetWeeks);

    if (!hoursPerDay.trim() || Number.isNaN(h) || h < 0.5 || h > 12) {
      next.hours = 'Enter study hours per day between 0.5 and 12.';
    }
    if (!targetWeeks.trim() || !Number.isInteger(w) || w < 4 || w > 52) {
      next.weeks = 'Enter target completion duration between 4 and 52 weeks.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const previewRoadmap = useMemo(() => {
    const h = Math.min(12, Math.max(0.5, Number(hoursPerDay) || 2));
    const w = Math.min(52, Math.max(4, Math.round(Number(targetWeeks) || 12)));
    return generateRoadmap(
      { careerId, skillLevel, hoursPerDay: h, targetWeeks: w },
      state.profile.skills
    );
  }, [careerId, skillLevel, hoursPerDay, targetWeeks, state.profile.skills]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    dispatch({
      type: 'GENERATE_ROADMAP',
      payload: {
        careerId,
        skillLevel,
        hoursPerDay: Number(hoursPerDay),
        targetWeeks: Number(targetWeeks),
      },
    });
    pushToast({
      type: 'success',
      title: 'Personalized Roadmap Generated',
      description: `${previewRoadmap.summary.targetBudgetHours} study hours distributed across 6 phases.`,
    });
    navigate('/roadmap');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
          <Sliders className="h-3.5 w-3.5" /> Rule-Based Plan Engine
        </span>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
          Roadmap Generator
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Configure your target career, current skill level, and weekly study bandwidth. Topics adapt automatically to your skill ratings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-6 chip-card p-6 space-y-5">
          <div>
            <label htmlFor="gen-career" className="block text-sm font-medium text-text">
              Target Semiconductor Career
            </label>
            <select
              id="gen-career"
              value={careerId}
              onChange={(e) => setCareerId(e.target.value as CareerId)}
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              {CAREERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-sm font-medium text-text mb-2">Current Skill Level</span>
            <div className="grid grid-cols-3 gap-2.5">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSkillLevel(lvl)}
                  className={`rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition ${
                    skillLevel === lvl
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-bg text-text-muted hover:text-text'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="gen-hours" className="block text-sm font-medium text-text">
                Study Hours / Day (0.5–12)
              </label>
              <input
                id="gen-hours"
                type="number"
                step="0.5"
                min={0.5}
                max={12}
                value={hoursPerDay}
                onChange={(e) => {
                  setHoursPerDay(e.target.value);
                  if (errors.hours) setErrors((p) => ({ ...p, hours: undefined }));
                }}
                aria-invalid={Boolean(errors.hours)}
                className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                  errors.hours ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              />
              {errors.hours && (
                <p className="mt-1.5 text-xs font-medium text-danger" role="alert">
                  {errors.hours}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="gen-weeks" className="block text-sm font-medium text-text">
                Target Duration (4–52 Weeks)
              </label>
              <input
                id="gen-weeks"
                type="number"
                min={4}
                max={52}
                value={targetWeeks}
                onChange={(e) => {
                  setTargetWeeks(e.target.value);
                  if (errors.weeks) setErrors((p) => ({ ...p, weeks: undefined }));
                }}
                aria-invalid={Boolean(errors.weeks)}
                className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                  errors.weeks ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              />
              {errors.weeks && (
                <p className="mt-1.5 text-xs font-medium text-danger" role="alert">
                  {errors.weeks}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-bg p-4 flex items-start gap-3">
            <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <p className="text-xs text-text-muted leading-relaxed">
              Personalization uses your saved skill sliders (Strong ≥ 4:{' '}
              {previewRoadmap.summary.strongSkills.length > 0
                ? previewRoadmap.summary.strongSkills.map((k) => SKILL_LABELS[k]).join(', ')
                : 'None'}
              ; Weak ≤ 2:{' '}
              {previewRoadmap.summary.weakSkills.length > 0
                ? previewRoadmap.summary.weakSkills.map((k) => SKILL_LABELS[k]).join(', ')
                : 'None'}
              ). Edit sliders anytime in Profile.
            </p>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
          >
            <Sparkles className="h-4 w-4" /> Save & View My Learning Roadmap
          </button>
        </form>

        {/* Live Calculation Preview */}
        <div className="lg:col-span-6 chip-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-accent" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Why This Plan (Live Preview)
              </h2>
            </div>
            <span className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[11px] text-primary">
              Rule-Based Engine
            </span>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-text-muted rounded-xl border border-border bg-bg p-4">
            {previewRoadmap.summary.explanation}
          </p>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-border bg-bg p-3">
              <p className="font-mono text-[11px] text-text-muted">Skipped (≥4)</p>
              <p className="mt-1 font-heading text-xl font-bold text-success">
                {previewRoadmap.summary.skippedCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-bg p-3">
              <p className="font-mono text-[11px] text-text-muted">Shortened (≥4)</p>
              <p className="mt-1 font-heading text-xl font-bold text-accent">
                {previewRoadmap.summary.shortenedCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-bg p-3">
              <p className="font-mono text-[11px] text-text-muted">Expanded (≤2)</p>
              <p className="mt-1 font-heading text-xl font-bold text-warning">
                {previewRoadmap.summary.expandedCount}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
              Phase Time Allocation Preview
            </p>
            {previewRoadmap.phases.map((phase) => (
              <div
                key={phase.id}
                className="flex items-center justify-between rounded-xl border border-border bg-bg/70 px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-text truncate pr-2">
                  Phase {phase.phaseNumber}: {phase.title}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-accent shrink-0">
                  <Clock className="h-3.5 w-3.5" />
                  {phase.estimatedHours}h (~{phase.estimatedWeeks}w)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

