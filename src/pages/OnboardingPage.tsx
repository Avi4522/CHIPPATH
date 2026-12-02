import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Cpu, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { CAREERS, SKILL_KEYS, SKILL_LABELS } from '../data/careers';
import { useApp } from '../context/AppContext';
import { getSkillStatus } from '../lib/scoring';
import { Branch, CareerId, KnowledgeLevel, SkillRatings } from '../types';

const BRANCHES: Branch[] = ['ECE', 'Electrical', 'Computer Engineering', 'Other'];
const LEVELS: KnowledgeLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const OnboardingPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState(state.profile.name);
  const [branch, setBranch] = useState<Branch>(state.profile.branch);
  const [semester, setSemester] = useState<string>(String(state.profile.semester));
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel>(
    state.profile.knowledgeLevel
  );
  const [skills, setSkills] = useState<SkillRatings>({ ...state.profile.skills });
  const [preferredCareer, setPreferredCareer] = useState<CareerId>(
    state.profile.preferredCareer
  );

  const [errors, setErrors] = useState<{ name?: string; semester?: string }>({});

  const validateStep1 = (): boolean => {
    const nextErrors: { name?: string; semester?: string } = {};
    const trimmedName = name.trim();
    if (!trimmedName) {
      nextErrors.name = 'Please enter your full name.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    } else if (trimmedName.length > 60) {
      nextErrors.name = 'Name must be 60 characters or fewer.';
    }

    const semNum = Number(semester);
    if (!semester.trim() || !Number.isInteger(semNum) || semNum < 1 || semNum > 8) {
      nextErrors.semester = 'Enter a valid semester between 1 and 8.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step < 3) setStep((s) => (s + 1) as 1 | 2 | 3);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => (s - 1) as 1 | 2 | 3);
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    dispatch({
      type: 'COMPLETE_ONBOARDING',
      payload: {
        name: name.trim(),
        branch,
        semester: Number(semester),
        knowledgeLevel,
        skills,
        preferredCareer,
        onboardingCompleted: true,
      },
    });
    pushToast({
      type: 'success',
      title: 'Profile & Roadmap Personalized',
      description: `Generated a tailored ${knowledgeLevel} roadmap for ${CAREERS.find((c) => c.id === preferredCareer)?.title}.`,
    });
    navigate('/dashboard');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-xs text-accent">
          <Sparkles className="h-3.5 w-3.5" /> Student Onboarding Wizard
        </span>
        <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-text">
          Calibrate Your Semiconductor Baseline
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Tell CHIPPATH your academic stage and current skill confidence so we can personalize your roadmap and skill gap score.
        </p>
      </div>

      {/* Stepper Indicator */}
      <div className="chip-card p-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, title: 'Academic Profile' },
            { num: 2, title: 'Skill Self-Rating' },
            { num: 3, title: 'Career Goal' },
          ].map((item) => {
            const active = step === item.num;
            const completed = step > item.num;
            return (
              <div
                key={item.num}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 border transition ${
                  active
                    ? 'border-primary bg-primary/10 text-text'
                    : completed
                    ? 'border-success/40 bg-success/10 text-success'
                    : 'border-border bg-bg/50 text-text-muted'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                    active
                      ? 'bg-primary text-white'
                      : completed
                      ? 'bg-success text-white'
                      : 'bg-surface border border-border'
                  }`}
                >
                  {completed ? '✓' : item.num}
                </span>
                <span className="truncate text-xs sm:text-sm font-medium">{item.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleFinish} noValidate className="chip-card p-6 sm:p-8 space-y-6">
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-heading text-lg font-semibold text-text">
              Step 1: Academic Details
            </h2>

            <div>
              <label htmlFor="onb-name" className="block text-sm font-medium text-text">
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                id="onb-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="e.g., Aarav Kulkarni"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'onb-name-error' : undefined}
                className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:outline-none ${
                  errors.name ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              />
              {errors.name && (
                <p id="onb-name-error" className="mt-1.5 text-xs font-medium text-danger" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="onb-branch" className="block text-sm font-medium text-text">
                  Branch / Major
                </label>
                <select
                  id="onb-branch"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value as Branch)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="onb-semester" className="block text-sm font-medium text-text">
                  Current Semester (1–8) <span className="text-danger">*</span>
                </label>
                <input
                  id="onb-semester"
                  type="number"
                  min={1}
                  max={8}
                  value={semester}
                  onChange={(e) => {
                    setSemester(e.target.value);
                    if (errors.semester) setErrors((prev) => ({ ...prev, semester: undefined }));
                  }}
                  aria-invalid={Boolean(errors.semester)}
                  aria-describedby={errors.semester ? 'onb-sem-error' : undefined}
                  className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                    errors.semester ? 'border-danger' : 'border-border focus:border-primary'
                  }`}
                />
                {errors.semester && (
                  <p id="onb-sem-error" className="mt-1.5 text-xs font-medium text-danger" role="alert">
                    {errors.semester}
                  </p>
                )}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-text mb-2">
                Overall Semiconductor Knowledge Level
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setKnowledgeLevel(lvl)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      knowledgeLevel === lvl
                        ? 'border-primary bg-primary/15 shadow-glow'
                        : 'border-border bg-bg hover:border-primary/40'
                    }`}
                  >
                    <p className="font-heading text-sm font-semibold text-text">{lvl}</p>
                    <p className="mt-1 text-xs text-text-muted">
                      {lvl === 'Beginner'
                        ? 'Starting digital logic & basic coding'
                        : lvl === 'Intermediate'
                        ? 'Knows core gates, HDL basics, or C'
                        : 'Built RTL/circuits & ready for specialization'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-heading text-lg font-semibold text-text">
                Step 2: Self-Rate Core Skills (0–5)
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                0–1 = Missing, 2–3 = Needs Improvement, 4–5 = Completed (topics in strong skills will be shortened or skipped).
              </p>
            </div>

            <div className="space-y-4">
              {SKILL_KEYS.map((key) => {
                const value = skills[key];
                const status = getSkillStatus(value);
                const badgeClass =
                  status === 'Completed'
                    ? 'bg-success/15 text-success border-success/30'
                    : status === 'Needs Improvement'
                    ? 'bg-warning/15 text-warning border-warning/30'
                    : 'bg-danger/15 text-danger border-danger/30';

                return (
                  <div
                    key={key}
                    className="rounded-xl border border-border bg-bg/60 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor={`skill-${key}`} className="text-sm font-medium text-text">
                        {SKILL_LABELS[key]}
                      </label>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${badgeClass}`}
                        >
                          {status}
                        </span>
                        <span className="font-mono text-sm font-bold text-accent w-10 text-right">
                          {value}/5
                        </span>
                      </div>
                    </div>
                    <input
                      id={`skill-${key}`}
                      type="range"
                      min={0}
                      max={5}
                      step={1}
                      value={value}
                      onChange={(e) =>
                        setSkills((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                      }
                      className="chip-slider w-full"
                    />
                    <div className="flex justify-between font-mono text-[10px] text-text-muted">
                      <span>0 (None)</span>
                      <span>1</span>
                      <span>2</span>
                      <span>3</span>
                      <span>4</span>
                      <span>5 (Strong)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-heading text-lg font-semibold text-text">
                Step 3: Choose Preferred Semiconductor Career
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                You can explore all 8 careers anytime and switch goals later.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CAREERS.map((career) => {
                const selected = preferredCareer === career.id;
                return (
                  <button
                    key={career.id}
                    type="button"
                    onClick={() => setPreferredCareer(career.id)}
                    className={`rounded-xl border p-4 text-left transition ${
                      selected
                        ? 'border-primary bg-primary/15 shadow-glow'
                        : 'border-border bg-bg hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                        {career.category}
                      </span>
                      {selected && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                    </div>
                    <p className="mt-1 font-heading text-sm font-semibold text-text">
                      {career.title}
                    </p>
                    <p className="mt-1 text-xs text-text-muted line-clamp-2">{career.tagline}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-border bg-surface-elevated p-4 flex items-start gap-3">
              <Cpu className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <div className="text-xs text-text-muted leading-relaxed">
                <strong className="text-text">Ready to build:</strong> {name.trim() || 'Student'} ({branch}, Sem {semester}) targeting{' '}
                <strong className="text-accent">
                  {CAREERS.find((c) => c.id === preferredCareer)?.title}
                </strong>{' '}
                at <strong className="text-text">{knowledgeLevel}</strong> level.
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text hover:border-primary/50 disabled:opacity-40 disabled:pointer-events-none"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
            >
              Generate My Dashboard & Roadmap <Sparkles className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>
    </motion.div>
  );
};

