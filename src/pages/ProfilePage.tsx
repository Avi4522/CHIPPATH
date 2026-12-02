import React, { useEffect, useState } from 'react';
import { Award, FolderKanban, Save, UserCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREERS } from '../data/careers';
import { CERTIFICATIONS } from '../data/certifications';
import { PROJECTS } from '../data/projects';
import { SKILL_CATEGORIES, SKILL_RATING_LABELS, SKILLS } from '../data/skills';
import { semesterToAcademicYear } from '../lib/storage';
import {
  AcademicYear,
  Branch,
  CareerId,
  KnowledgeLevel,
  SkillRatings,
} from '../types';

const BRANCHES: Branch[] = ['EC', 'ECE'];
const YEARS: AcademicYear[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const LEVELS: KnowledgeLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const ProfilePage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();

  const [name, setName] = useState(state.profile.name);
  const [college, setCollege] = useState(state.profile.college);
  const [branch, setBranch] = useState<Branch>(state.profile.branch);
  const [semester, setSemester] = useState<string>(String(state.profile.semester));
  const [academicYear, setAcademicYear] = useState<AcademicYear>(state.profile.academicYear);
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel>(
    state.profile.knowledgeLevel
  );
  const [preferredCareer, setPreferredCareer] = useState<CareerId>(
    state.profile.preferredCareer
  );
  const [customCareerTitle, setCustomCareerTitle] = useState(
    state.profile.customCareerTitle ?? ''
  );
  const [hoursPerDay, setHoursPerDay] = useState(
    String(state.profile.studyPreferences.hoursPerDay)
  );
  const [targetWeeks, setTargetWeeks] = useState(
    String(state.profile.studyPreferences.targetTimelineWeeks)
  );
  const [skills, setSkills] = useState<SkillRatings>({ ...state.profile.skills });
  const [errors, setErrors] = useState<{ name?: string; semester?: string; hours?: string }>({});

  // Sync local form fields cleanly whenever external profile changes (import/reset)
  useEffect(() => {
    setName(state.profile.name);
    setCollege(state.profile.college);
    setBranch(state.profile.branch);
    setSemester(String(state.profile.semester));
    setAcademicYear(state.profile.academicYear);
    setKnowledgeLevel(state.profile.knowledgeLevel);
    setPreferredCareer(state.profile.preferredCareer);
    setCustomCareerTitle(state.profile.customCareerTitle ?? '');
    setHoursPerDay(String(state.profile.studyPreferences.hoursPerDay));
    setTargetWeeks(String(state.profile.studyPreferences.targetTimelineWeeks));
    setSkills({ ...state.profile.skills });
  }, [state.profile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    const sem = Number(semester);
    if (!semester.trim() || !Number.isInteger(sem) || sem < 1 || sem > 8) {
      nextErrors.semester = 'Semester must be between 1 and 8.';
    }
    const hrs = Number(hoursPerDay);
    if (!hoursPerDay.trim() || Number.isNaN(hrs) || hrs < 0.5 || hrs > 12) {
      nextErrors.hours = 'Hours/day must be between 0.5 and 12.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    dispatch({
      type: 'UPDATE_PROFILE',
      payload: {
        name: name.trim(),
        college: college.trim(),
        branch,
        semester: sem,
        academicYear,
        knowledgeLevel,
        preferredCareer,
        customCareerTitle: customCareerTitle.trim() || null,
        skills,
        selectedSkillIds: SKILLS.filter((s) => skills[s.id] > 0).map((s) => s.id),
        studyPreferences: {
          ...state.profile.studyPreferences,
          hoursPerDay: hrs,
          targetTimelineWeeks: Math.min(52, Math.max(4, Math.round(Number(targetWeeks) || 16))),
        },
        onboardingCompleted: true,
      },
      regenerateRoadmap: true,
    });

    pushToast({
      type: 'success',
      title: 'Profile Saved & Roadmap Regenerated',
      description: 'Updated recommendations, skill gaps, and 7-phase roadmap.',
    });
  };

  const completedCourses = CERTIFICATIONS.filter((c) => state.completedCourseIds.includes(c.id));
  const completedProjects = PROJECTS.filter(
    (p) => state.projectTrackers[p.id]?.status === 'Completed'
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-5xl"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
          <UserCircle className="h-3.5 w-3.5 text-primary" /> Academic &amp; Skill Profile
        </span>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Edit your semester, skill ratings across all 28 skills, career goal, and regenerate your roadmap anytime.
        </p>
      </div>

      <form onSubmit={handleSave} noValidate className="chip-card p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium text-text">
              Full Name <span className="text-danger">*</span>
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                errors.name ? 'border-danger' : 'border-border focus:border-primary'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-danger" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="prof-college" className="block text-sm font-medium text-text">
              College
            </label>
            <input
              id="prof-college"
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-branch" className="block text-sm font-medium text-text">
              Branch
            </label>
            <select
              id="prof-branch"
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
            <label htmlFor="prof-sem" className="block text-sm font-medium text-text">
              Semester (1–8)
            </label>
            <input
              id="prof-sem"
              type="number"
              min={1}
              max={8}
              value={semester}
              onChange={(e) => {
                setSemester(e.target.value);
                const n = Number(e.target.value);
                if (Number.isInteger(n) && n >= 1 && n <= 8) {
                  setAcademicYear(semesterToAcademicYear(n));
                }
              }}
              className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
                errors.semester ? 'border-danger' : 'border-border focus:border-primary'
              }`}
            />
            {errors.semester && (
              <p className="mt-1 text-xs text-danger" role="alert">
                {errors.semester}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="prof-year" className="block text-sm font-medium text-text">
              Academic Year
            </label>
            <select
              id="prof-year"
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

          <div>
            <label htmlFor="prof-level" className="block text-sm font-medium text-text">
              Knowledge Level
            </label>
            <select
              id="prof-level"
              value={knowledgeLevel}
              onChange={(e) => setKnowledgeLevel(e.target.value as KnowledgeLevel)}
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-career" className="block text-sm font-medium text-text">
              Primary Career Goal
            </label>
            <select
              id="prof-career"
              value={preferredCareer}
              onChange={(e) => setPreferredCareer(e.target.value as CareerId)}
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              {CAREERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-custom-career" className="block text-sm font-medium text-text">
              Custom Career Title (optional)
            </label>
            <input
              id="prof-custom-career"
              type="text"
              value={customCareerTitle}
              onChange={(e) => setCustomCareerTitle(e.target.value)}
              placeholder="e.g., R&D Engineer"
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-hours" className="block text-sm font-medium text-text">
              Study Hours / Day (0.5–12)
            </label>
            <input
              id="prof-hours"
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
            <label htmlFor="prof-weeks" className="block text-sm font-medium text-text">
              Target Timeline (Weeks)
            </label>
            <input
              id="prof-weeks"
              type="number"
              min={4}
              max={52}
              value={targetWeeks}
              onChange={(e) => setTargetWeeks(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Grouped Skill Ratings */}
        <div className="space-y-4 pt-2 border-t border-border">
          <h2 className="font-heading text-lg font-semibold text-text">
            Skill Self-Ratings (0–5)
          </h2>

          {SKILL_CATEGORIES.map((category) => (
            <div key={category} className="space-y-2.5">
              <p className="font-mono text-xs uppercase tracking-wider text-primary-light">
                {category}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SKILLS.filter((s) => s.category === category).map((skill) => {
                  const val = skills[skill.id];
                  return (
                    <div
                      key={skill.id}
                      className="rounded-xl border border-border bg-bg/60 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor={`prof-skill-${skill.id}`} className="font-medium text-text">
                          {skill.label}
                        </label>
                        <span className="font-mono text-primary-light">
                          {val}/5 ({SKILL_RATING_LABELS[val]})
                        </span>
                      </div>
                      <input
                        id={`prof-skill-${skill.id}`}
                        type="range"
                        min={0}
                        max={5}
                        step={1}
                        value={val}
                        onChange={(e) =>
                          setSkills((prev) => ({ ...prev, [skill.id]: Number(e.target.value) }))
                        }
                        className="chip-slider w-full"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {state.profile.customSkills.length > 0 && (
            <div className="rounded-xl border border-border bg-bg p-3.5 space-y-2">
              <p className="font-mono text-xs uppercase text-text-muted">
                Custom Skills (Display Only)
              </p>
              <div className="flex flex-wrap gap-2">
                {state.profile.customSkills.map((cs) => (
                  <span
                    key={cs.id}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-text"
                  >
                    {cs.name} ({cs.rating}/5)
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl purple-gradient-bg px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
          >
            <Save className="h-4 w-4" /> Save Profile &amp; Regenerate Roadmap
          </button>
        </div>
      </form>

      {/* Completed Courses & Projects Summary */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">
              Completed Courses ({completedCourses.length})
            </h2>
          </div>
          {completedCourses.length === 0 ? (
            <p className="text-xs text-text-muted">No courses marked completed yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {completedCourses.map((c) => (
                <li key={c.id} className="rounded-xl border border-border bg-bg p-3 text-text">
                  <strong className="text-primary-light">{c.platform}:</strong> {c.title}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="chip-card p-6 space-y-3">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">
              Completed Projects ({completedProjects.length})
            </h2>
          </div>
          {completedProjects.length === 0 ? (
            <p className="text-xs text-text-muted">No projects marked completed yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {completedProjects.map((p) => (
                <li key={p.id} className="rounded-xl border border-border bg-bg p-3 text-text">
                  <span className="font-semibold">{p.title}</span>
                  {state.projectTrackers[p.id]?.portfolioUrl && (
                    <span className="block mt-0.5 font-mono text-[11px] text-primary-light truncate">
                      {state.projectTrackers[p.id].portfolioUrl}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </motion.div>
  );
};
