import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, Info, Sliders, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREERS } from '../data/careers';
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
  const [coreOnlyMode, setCoreOnlyMode] = useState<boolean>(state.roadmapConfig.coreOnlyMode);
  const [errors, setErrors] = useState<{ hours?: string; weeks?: string }>({});

  const validate = (): boolean => {
    const next: typeof errors = {};
    const h = Number(hoursPerDay);
    const w = Number(targetWeeks);
    if (!hoursPerDay.trim() || Number.isNaN(h) || h < 0.5 || h > 12) {
      next.hours = 'Enter study hours per day between 0.5 and 12.';
    }
    if (!targetWeeks.trim() || !Number.isInteger(w) || w < 4 || w > 52) {
      next.weeks = 'Enter target weeks between 4 and 52.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const preview = useMemo(() => {
    const h = Math.min(12, Math.max(0.5, Number(hoursPerDay) || 2));
    const w = Math.min(52, Math.max(4, Math.round(Number(targetWeeks) || 16)));
    return generateRoadmap(
      { careerId, skillLevel, hoursPerDay: h, targetWeeks: w, coreOnlyMode },
      state.profile.skills,
      state.profile.semester,
      state.reviewAnywayTopicIds
    );
  }, [
    careerId,
    skillLevel,
    hoursPerDay,
    targetWeeks,
    coreOnlyMode,
    state.profile.skills,
    state.profile.semester,
    state.reviewAnywayTopicIds,
  ]);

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
        coreOnlyMode,
      },
    });
    pushToast({
      type: 'success',
      title: '7-Phase Roadmap Generated',
      description: `${preview.feasibility.requiredHours} hrs across 7 phases.`,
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
        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
          <Sliders className="h-3.5 w-3.5 text-primary" /> Deterministic Roadmap Configurator
        </span>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
          Customize &amp; Regenerate Roadmap
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Tune your career specialization, daily study hours, and target timeline (assuming 6 study days per week).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-6 chip-card p-6 space-y-5">
          <div>
            <label htmlFor="gen-career" className="block text-sm font-medium text-text">
              Target Career Specialization (14 Tracks)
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
            <span className="block text-sm font-medium text-text mb-2">Current Level</span>
            <div className="grid grid-cols-3 gap-2.5">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSkillLevel(lvl)}
                  className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium transition ${
                    skillLevel === lvl
                      ? 'border-primary bg-primary/15 text-primary-light'
                      : 'border-border bg-bg text-text-muted'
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
                Hours / Day (0.5–12)
              </label>
              <input
                id="gen-hours"
                type="number"
                step="0.5"
                min={0.5}
                max={12}
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(e.target.value)}
                className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                  errors.hours ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              />
              {errors.hours && (
                <p className="mt-1 text-xs text-danger" role="alert">
                  {errors.hours}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="gen-weeks" className="block text-sm font-medium text-text">
                Target Weeks (4–52)
              </label>
              <input
                id="gen-weeks"
                type="number"
                min={4}
                max={52}
                value={targetWeeks}
                onChange={(e) => setTargetWeeks(e.target.value)}
                className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                  errors.weeks ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              />
              {errors.weeks && (
                <p className="mt-1 text-xs text-danger" role="alert">
                  {errors.weeks}
                </p>
              )}
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-border bg-bg p-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-text">Focus on Core Topics Only</p>
              <p className="text-xs text-text-muted">
                Filters out optional modules to fit tighter schedules.
              </p>
            </div>
            <input
              type="checkbox"
              checked={coreOnlyMode}
              onChange={(e) => setCoreOnlyMode(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
          </label>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl purple-gradient-bg px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
          >
            <Sparkles className="h-4 w-4" /> Save &amp; Open 7-Phase Roadmap
          </button>
        </form>

        {/* Preview */}
        <div className="lg:col-span-6 chip-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">
              Live Plan &amp; Feasibility Preview
            </h2>
          </div>

          <p className="rounded-xl border border-border bg-bg p-4 text-xs sm:text-sm text-text-muted leading-relaxed">
            {preview.planReasoning}
          </p>

          {!preview.feasibility.isFeasible && (
            <div className="rounded-xl border border-warning/40 bg-warning/10 p-3.5 flex items-start gap-2.5 text-xs text-warning">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Shortfall of {preview.feasibility.shortfallHours} hrs ({preview.feasibility.requiredHours}h required vs. {preview.feasibility.availableHours}h available). Consider increasing hours, extending weeks, or enabling Core Topics Only.
              </span>
            </div>
          )}

          <div className="space-y-2">
            {preview.phases.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-border bg-bg/70 px-3.5 py-2 text-xs"
              >
                <span className="font-medium text-text truncate pr-2">
                  Phase {p.phaseNumber}: {p.title}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-primary-light shrink-0">
                  <Clock className="h-3.5 w-3.5" /> {p.estimatedHours}h
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
