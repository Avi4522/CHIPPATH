import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREERS } from '../data/careers';
import {
  createEmptySkillRatings,
  SKILL_CATEGORIES,
  SKILL_RATING_LABELS,
  SKILLS,
} from '../data/skills';
import { semesterToAcademicYear } from '../lib/storage';
import {
  AcademicYear,
  Branch,
  CareerId,
  CourseBudgetPreference,
  CustomSkill,
  KnowledgeLevel,
  LearningMethod,
  SkillId,
  SkillRatings,
} from '../types';

const BRANCHES: Branch[] = ['EC', 'ECE'];
const YEARS: AcademicYear[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const LEVELS: KnowledgeLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const LEARNING_METHODS: LearningMethod[] = [
  'Video Lectures',
  'Hands-On Projects',
  'Reading & Docs',
  'Mixed',
];
const LANGUAGES = ['English', 'Hindi + English', 'Any'];
const TIMELINE_OPTIONS = [
  { label: '8 weeks (~2 months)', weeks: 8 },
  { label: '12 weeks (~3 months)', weeks: 12 },
  { label: '16 weeks (~4 months)', weeks: 16 },
  { label: '24 weeks (~6 months)', weeks: 24 },
  { label: '36 weeks (~9 months)', weeks: 36 },
];

export const OnboardingPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Personal
  const [name, setName] = useState(state.profile.name);
  const [college, setCollege] = useState(state.profile.college);
  const [branch, setBranch] = useState<Branch>(state.profile.branch);
  const [semester, setSemester] = useState<string>(String(state.profile.semester));
  const [academicYear, setAcademicYear] = useState<AcademicYear>(state.profile.academicYear);
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel>(
    state.profile.knowledgeLevel
  );

  // Step 2: Skill Assessment
  const [skills, setSkills] = useState<SkillRatings>({ ...state.profile.skills });
  const [selectedSkillIds, setSelectedSkillIds] = useState<SkillId[]>(
    state.profile.selectedSkillIds
  );
  const [justStarting, setJustStarting] = useState<boolean>(state.profile.justStarting);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    Programming: true,
    Electronics: true,
    'VLSI and Semiconductors': false,
    'Embedded Systems': false,
    'Communication and Signal Processing': false,
  });
  const [customSkills, setCustomSkills] = useState<CustomSkill[]>(state.profile.customSkills);
  const [customSkillName, setCustomSkillName] = useState('');
  const [customSkillRating, setCustomSkillRating] = useState<number>(3);

  // Step 3: Career Goal
  const [preferredCareer, setPreferredCareer] = useState<CareerId>(
    state.profile.preferredCareer
  );
  const [additionalInterests, setAdditionalInterests] = useState<CareerId[]>(
    state.profile.additionalInterests
  );
  const [useCustomCareer, setUseCustomCareer] = useState<boolean>(
    Boolean(state.profile.customCareerTitle)
  );
  const [customCareerTitle, setCustomCareerTitle] = useState<string>(
    state.profile.customCareerTitle ?? ''
  );

  // Step 4: Study Preferences
  const [hoursPerDay, setHoursPerDay] = useState<string>(
    String(state.profile.studyPreferences.hoursPerDay)
  );
  const [learningMethod, setLearningMethod] = useState<LearningMethod>(
    state.profile.studyPreferences.learningMethod
  );
  const [targetTimelineWeeks, setTargetTimelineWeeks] = useState<number>(
    state.profile.studyPreferences.targetTimelineWeeks
  );
  const [preferredLanguage, setPreferredLanguage] = useState<string>(
    state.profile.studyPreferences.preferredLanguage
  );
  const [courseBudget, setCourseBudget] = useState<CourseBudgetPreference>(
    state.profile.studyPreferences.courseBudget
  );

  const [errors, setErrors] = useState<{
    name?: string;
    semester?: string;
    customSkill?: string;
    customCareer?: string;
    hours?: string;
  }>({});

  const validateStep1 = (): boolean => {
    const next: typeof errors = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Please enter your full name (at least 2 characters).';
    }
    const sem = Number(semester);
    if (!semester.trim() || !Number.isInteger(sem) || sem < 1 || sem > 8) {
      next.semester = 'Semester must be an integer between 1 and 8.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep3 = (): boolean => {
    if (useCustomCareer && !customCareerTitle.trim()) {
      setErrors({ customCareer: 'Please enter your custom career goal title.' });
      return false;
    }
    setErrors({});
    return true;
  };

  const validateStep4 = (): boolean => {
    const h = Number(hoursPerDay);
    if (!hoursPerDay.trim() || Number.isNaN(h) || h < 0.5 || h > 12) {
      setErrors({ hours: 'Study hours per day must be between 0.5 and 12.' });
      return false;
    }
    setErrors({});
    return true;
  };

  const handleToggleSkill = (skillId: SkillId) => {
    if (justStarting) setJustStarting(false);
    setSelectedSkillIds((prev) => {
      if (prev.includes(skillId)) {
        setSkills((s) => ({ ...s, [skillId]: 0 }));
        return prev.filter((id) => id !== skillId);
      }
      setSkills((s) => ({ ...s, [skillId]: s[skillId] > 0 ? s[skillId] : 2 }));
      return [...prev, skillId];
    });
  };

  const handleJustStartingToggle = () => {
    const next = !justStarting;
    setJustStarting(next);
    if (next) {
      setSelectedSkillIds([]);
      setSkills(createEmptySkillRatings());
    }
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillName.trim();
    if (!trimmed) {
      setErrors((p) => ({ ...p, customSkill: 'Enter a skill name before adding.' }));
      return;
    }
    if (customSkills.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setErrors((p) => ({ ...p, customSkill: 'This custom skill is already added.' }));
      return;
    }
    setErrors((p) => ({ ...p, customSkill: undefined }));
    setCustomSkills((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: trimmed,
        category: 'Custom',
        rating: customSkillRating,
      },
    ]);
    setCustomSkillName('');
  };

  const toggleAdditionalInterest = (id: CareerId) => {
    if (id === preferredCareer) return;
    setAdditionalInterests((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 3 && !validateStep3()) return;
    if (step < 4) setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
  };

  const handleBack = () => {
    setErrors({});
    if (step > 1) setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep3()) {
      setStep(3);
      return;
    }
    if (!validateStep4()) return;

    dispatch({
      type: 'COMPLETE_ONBOARDING',
      payload: {
        name: name.trim(),
        college: college.trim(),
        branch,
        semester: Number(semester),
        academicYear,
        knowledgeLevel,
        skills,
        selectedSkillIds,
        customSkills,
        justStarting,
        preferredCareer,
        additionalInterests: additionalInterests.filter((id) => id !== preferredCareer),
        customCareerTitle: useCustomCareer ? customCareerTitle.trim() : null,
        studyPreferences: {
          hoursPerDay: Number(hoursPerDay),
          learningMethod,
          targetTimelineWeeks,
          preferredLanguage,
          courseBudget,
        },
        onboardingCompleted: true,
        isDemoProfile: false,
      },
    });

    pushToast({
      type: 'success',
      title: 'Profile Saved & Recommendations Ready',
      description: 'Explore your ranked EC/ECE career matches now.',
    });
    navigate('/careers');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-xs text-primary-light">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> 4-Step Student Onboarding
        </span>
        <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-text">
          Personalize Your EC / ECE Career Path
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Your answers power deterministic career matching, weighted skill gaps, and a 7-phase personalized roadmap.
        </p>
      </div>

      {/* Progress Stepper */}
      <div className="chip-card p-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { num: 1, title: 'Personal' },
            { num: 2, title: 'Skills (0–5)' },
            { num: 3, title: 'Career Goal' },
            { num: 4, title: 'Preferences' },
          ].map((item) => {
            const active = step === item.num;
            const completed = step > item.num;
            return (
              <div
                key={item.num}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 border transition ${
                  active
                    ? 'border-primary bg-primary/15 text-text'
                    : completed
                    ? 'border-success/40 bg-success/10 text-success'
                    : 'border-border bg-bg text-text-muted'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                    active
                      ? 'purple-gradient-bg text-white'
                      : completed
                      ? 'bg-success text-bg'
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
        {/* STEP 1: PERSONAL */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-heading text-lg font-semibold text-text">
              Step 1: Personal &amp; Academic Profile
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder="e.g., Aarav Kulkarni"
                  aria-invalid={Boolean(errors.name)}
                  className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:outline-none ${
                    errors.name ? 'border-danger' : 'border-border focus:border-primary'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-danger" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="onb-college" className="block text-sm font-medium text-text">
                  College / University <span className="text-text-muted text-xs">(optional)</span>
                </label>
                <input
                  id="onb-college"
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g., NIT / State Engineering College"
                  className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="onb-branch" className="block text-sm font-medium text-text">
                  Branch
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
                  Semester (1–8) <span className="text-danger">*</span>
                </label>
                <input
                  id="onb-semester"
                  type="number"
                  min={1}
                  max={8}
                  value={semester}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSemester(val);
                    const n = Number(val);
                    if (Number.isInteger(n) && n >= 1 && n <= 8) {
                      setAcademicYear(semesterToAcademicYear(n));
                    }
                    if (errors.semester) setErrors((p) => ({ ...p, semester: undefined }));
                  }}
                  aria-invalid={Boolean(errors.semester)}
                  className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                    errors.semester ? 'border-danger' : 'border-border focus:border-primary'
                  }`}
                />
                {errors.semester && (
                  <p className="mt-1 text-xs font-medium text-danger" role="alert">
                    {errors.semester}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="onb-year" className="block text-sm font-medium text-text">
                  Academic Year
                </label>
                <select
                  id="onb-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-text mb-2">Knowledge Level</span>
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
                        ? 'Starting electronics, C, or digital basics'
                        : lvl === 'Intermediate'
                        ? 'Knows core subjects & built starter labs'
                        : 'Ready for advanced architecture & tape-out prep'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SKILL ASSESSMENT ACCORDION */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-semibold text-text">
                  Step 2: Skill Assessment (Tap What You Know)
                </h2>
                <p className="mt-1 text-xs text-text-muted">
                  Tap any skill to reveal its 0–5 rating. Unselected skills automatically count as 0 (No Knowledge).
                </p>
              </div>
              <button
                type="button"
                onClick={handleJustStartingToggle}
                className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  justStarting
                    ? 'border-primary bg-primary/20 text-primary-light'
                    : 'border-border bg-bg text-text-muted hover:text-text'
                }`}
              >
                {justStarting ? '✓ I’m just starting (All 0)' : 'I’m just starting'}
              </button>
            </div>

            <div className="space-y-3">
              {SKILL_CATEGORIES.map((category) => {
                const catSkills = SKILLS.filter((s) => s.category === category);
                const isOpen = Boolean(openCategories[category]);
                const selectedInCat = catSkills.filter((s) => selectedSkillIds.includes(s.id)).length;

                return (
                  <div key={category} className="rounded-xl border border-border bg-bg/60 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenCategories((prev) => ({ ...prev, [category]: !isOpen }))
                      }
                      className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-surface/60 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-heading text-sm font-semibold text-text">
                          {category}
                        </span>
                        <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-primary-light">
                          {selectedInCat}/{catSkills.length} selected
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-text-muted" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-text-muted" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border/60">
                        <div className="flex flex-wrap gap-2 pt-2">
                          {catSkills.map((skill) => {
                            const selected = selectedSkillIds.includes(skill.id);
                            return (
                              <button
                                key={skill.id}
                                type="button"
                                onClick={() => handleToggleSkill(skill.id)}
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                                  selected
                                    ? 'border-primary bg-primary/15 text-text'
                                    : 'border-border bg-surface text-text-muted hover:text-text'
                                }`}
                              >
                                {selected && <Check className="h-3.5 w-3.5 text-primary" />}
                                {skill.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Rating sliders for selected skills in this category */}
                        {catSkills
                          .filter((s) => selectedSkillIds.includes(s.id))
                          .map((skill) => {
                            const val = skills[skill.id];
                            return (
                              <div
                                key={skill.id}
                                className="rounded-xl border border-border bg-surface p-3 space-y-1.5"
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <label
                                    htmlFor={`onb-skill-${skill.id}`}
                                    className="font-medium text-text"
                                  >
                                    {skill.label}
                                  </label>
                                  <span className="font-mono text-primary-light">
                                    {val}/5 — {SKILL_RATING_LABELS[val]}
                                  </span>
                                </div>
                                <input
                                  id={`onb-skill-${skill.id}`}
                                  type="range"
                                  min={0}
                                  max={5}
                                  step={1}
                                  value={val}
                                  onChange={(e) =>
                                    setSkills((prev) => ({
                                      ...prev,
                                      [skill.id]: Number(e.target.value),
                                    }))
                                  }
                                  className="chip-slider w-full"
                                />
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Custom Skills */}
            <div className="rounded-xl border border-border bg-bg/60 p-4 space-y-3">
              <div>
                <h3 className="font-heading text-sm font-semibold text-text">
                  Add Custom Skills (Optional)
                </h3>
                <p className="text-xs text-text-muted">
                  Custom skills appear on your Profile and Charts without altering standardized career match scoring.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customSkillName}
                  onChange={(e) => setCustomSkillName(e.target.value)}
                  placeholder="e.g., ROS 2, KiCad, FreeRTOS, LTspice"
                  className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
                />
                <select
                  value={customSkillRating}
                  onChange={(e) => setCustomSkillRating(Number(e.target.value))}
                  aria-label="Custom skill rating"
                  className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:outline-none"
                >
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} — {SKILL_RATING_LABELS[n]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddCustomSkill}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/50 bg-primary/15 px-3.5 py-2 text-xs font-semibold text-primary-light hover:bg-primary/25"
                >
                  <Plus className="h-4 w-4" /> Add Skill
                </button>
              </div>
              {errors.customSkill && (
                <p className="text-xs font-medium text-danger" role="alert">
                  {errors.customSkill}
                </p>
              )}
              {customSkills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {customSkills.map((cs) => (
                    <span
                      key={cs.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1 text-xs text-text"
                    >
                      {cs.name} ({cs.rating}/5)
                      <button
                        type="button"
                        onClick={() =>
                          setCustomSkills((prev) => prev.filter((item) => item.id !== cs.id))
                        }
                        aria-label={`Remove ${cs.name}`}
                        className="text-text-muted hover:text-danger"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: CAREER GOAL */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-heading text-lg font-semibold text-text">
                Step 3: Select Primary Career Goal &amp; Additional Interests
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Choose one primary specialization (or enter a custom career goal mapped to a template) and toggle any additional interests.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-bg p-3.5">
              <div>
                <p className="text-sm font-medium text-text">Custom Career Goal?</p>
                <p className="text-xs text-text-muted">
                  Type a custom role (e.g., VLSI Design Engineer, R&amp;D Engineer) and select the closest roadmap template below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUseCustomCareer((v) => !v);
                  setErrors({});
                }}
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                  useCustomCareer
                    ? 'border-primary bg-primary/15 text-primary-light'
                    : 'border-border bg-surface text-text-muted'
                }`}
              >
                {useCustomCareer ? 'Using Custom Goal' : 'Enter Custom Goal'}
              </button>
            </div>

            {useCustomCareer && (
              <div>
                <label htmlFor="onb-custom-career" className="block text-sm font-medium text-text">
                  Custom Career Goal Title <span className="text-danger">*</span>
                </label>
                <input
                  id="onb-custom-career"
                  type="text"
                  value={customCareerTitle}
                  onChange={(e) => {
                    setCustomCareerTitle(e.target.value);
                    if (errors.customCareer) setErrors({});
                  }}
                  placeholder="e.g., VLSI Design Engineer or R&D Engineer"
                  className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                    errors.customCareer ? 'border-danger' : 'border-border focus:border-primary'
                  }`}
                />
                {errors.customCareer && (
                  <p className="mt-1 text-xs font-medium text-danger" role="alert">
                    {errors.customCareer}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
                {useCustomCareer
                  ? 'Select Closest Predefined Career as Roadmap Template'
                  : 'Primary Career Goal (14 Tracks)'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CAREERS.map((career) => {
                  const isPrimary = preferredCareer === career.id;
                  const isInterest = additionalInterests.includes(career.id);
                  return (
                    <div
                      key={career.id}
                      className={`rounded-xl border p-3.5 transition ${
                        isPrimary
                          ? 'border-primary bg-primary/15 shadow-glow'
                          : 'border-border bg-bg'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPreferredCareer(career.id);
                            setAdditionalInterests((prev) =>
                              prev.filter((id) => id !== career.id)
                            );
                          }}
                          className="text-left flex-1"
                        >
                          <span className="font-mono text-[10px] uppercase text-primary-light">
                            {career.category}
                          </span>
                          <p className="font-heading text-sm font-bold text-text">
                            {career.roleTitle}
                          </p>
                        </button>
                        <button
                          type="button"
                          disabled={isPrimary}
                          onClick={() => toggleAdditionalInterest(career.id)}
                          className={`rounded-lg border px-2 py-1 font-mono text-[10px] transition ${
                            isPrimary
                              ? 'border-primary bg-primary text-white'
                              : isInterest
                              ? 'border-primary/50 bg-primary/20 text-primary-light'
                              : 'border-border bg-surface text-text-muted hover:text-text'
                          }`}
                        >
                          {isPrimary ? 'Primary' : isInterest ? '✓ Interest' : '+ Interest'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: STUDY PREFERENCES */}
        {step === 4 && (
          <div className="space-y-5">
            <h2 className="font-heading text-lg font-semibold text-text">
              Step 4: Study Preferences &amp; Timeline
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="onb-hours" className="block text-sm font-medium text-text">
                  Study Hours Per Day (0.5–12)
                </label>
                <input
                  id="onb-hours"
                  type="number"
                  step="0.5"
                  min={0.5}
                  max={12}
                  value={hoursPerDay}
                  onChange={(e) => {
                    setHoursPerDay(e.target.value);
                    if (errors.hours) setErrors({});
                  }}
                  aria-invalid={Boolean(errors.hours)}
                  className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                    errors.hours ? 'border-danger' : 'border-border focus:border-primary'
                  }`}
                />
                {errors.hours && (
                  <p className="mt-1 text-xs font-medium text-danger" role="alert">
                    {errors.hours}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="onb-timeline" className="block text-sm font-medium text-text">
                  Target Internship / Job Timeline
                </label>
                <select
                  id="onb-timeline"
                  value={targetTimelineWeeks}
                  onChange={(e) => setTargetTimelineWeeks(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
                >
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt.weeks} value={opt.weeks}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="onb-method" className="block text-sm font-medium text-text">
                  Preferred Learning Method
                </label>
                <select
                  id="onb-method"
                  value={learningMethod}
                  onChange={(e) => setLearningMethod(e.target.value as LearningMethod)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
                >
                  {LEARNING_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="onb-lang" className="block text-sm font-medium text-text">
                  Preferred Learning Language
                </label>
                <select
                  id="onb-lang"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-text mb-2">
                Course Budget Preference
              </span>
              <div className="grid grid-cols-2 gap-3">
                {(['Free Only', 'Open to Paid'] as CourseBudgetPreference[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setCourseBudget(opt)}
                    className={`rounded-xl border p-3 text-left text-sm font-medium transition ${
                      courseBudget === opt
                        ? 'border-primary bg-primary/15 text-text'
                        : 'border-border bg-bg text-text-muted'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text hover:border-primary/50 disabled:opacity-40 disabled:pointer-events-none"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl purple-gradient-bg px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl purple-gradient-bg px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
            >
              Finish &amp; Explore Recommended Careers <Sparkles className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>
    </motion.div>
  );
};
