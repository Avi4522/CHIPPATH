import React, { useRef, useState } from 'react';
import {
  Download,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Upload,
  UserCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ConfirmModal } from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import { CAREERS, SKILL_KEYS, SKILL_LABELS } from '../data/careers';
import { getSkillStatus } from '../lib/scoring';
import { parseAndValidateState } from '../lib/storage';
import { Branch, CareerId, KnowledgeLevel, SkillRatings } from '../types';

const BRANCHES: Branch[] = ['ECE', 'Electrical', 'Computer Engineering', 'Other'];
const LEVELS: KnowledgeLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const ProfilePage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(state.profile.name);
  const [branch, setBranch] = useState<Branch>(state.profile.branch);
  const [semester, setSemester] = useState<string>(String(state.profile.semester));
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel>(
    state.profile.knowledgeLevel
  );
  const [preferredCareer, setPreferredCareer] = useState<CareerId>(
    state.profile.preferredCareer
  );
  const [skills, setSkills] = useState<SkillRatings>({ ...state.profile.skills });
  const [errors, setErrors] = useState<{ name?: string; semester?: string; import?: string }>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; semester?: string } = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }
    const sem = Number(semester);
    if (!semester.trim() || !Number.isInteger(sem) || sem < 1 || sem > 8) {
      nextErrors.semester = 'Semester must be an integer between 1 and 8.';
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
        branch,
        semester: sem,
        knowledgeLevel,
        preferredCareer,
        skills,
      },
      regenerateRoadmap: true,
    });
    pushToast({
      type: 'success',
      title: 'Profile Saved',
      description: 'Updated skills, target career, and recalculated your roadmap.',
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chippath-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      type: 'success',
      title: 'Progress Exported',
      description: 'Saved your CHIPPATH profile and progress as JSON.',
    });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validated = parseAndValidateState(text);
      if (!validated) {
        setErrors((prev) => ({
          ...prev,
          import: 'Invalid CHIPPATH JSON file or unsupported schema version.',
        }));
        pushToast({
          type: 'error',
          title: 'Import Failed',
          description: 'The selected file does not match the CHIPPATH v1 JSON format.',
        });
        return;
      }

      dispatch({ type: 'IMPORT_STATE', payload: validated });
      setName(validated.profile.name);
      setBranch(validated.profile.branch);
      setSemester(String(validated.profile.semester));
      setKnowledgeLevel(validated.profile.knowledgeLevel);
      setPreferredCareer(validated.profile.preferredCareer);
      setSkills({ ...validated.profile.skills });
      setErrors((prev) => ({ ...prev, import: undefined }));

      pushToast({
        type: 'success',
        title: 'Progress Imported',
        description: `Restored data for ${validated.profile.name}.`,
      });
    } catch {
      setErrors((prev) => ({
        ...prev,
        import: 'Unable to read the selected file as JSON.',
      }));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmResetDemo = () => {
    dispatch({ type: 'RESET_TO_DEMO' });
    setConfirmResetOpen(false);
    // Sync local form fields to demo seed after state reset
    window.setTimeout(() => {
      setName('Aarav Kulkarni');
      setBranch('ECE');
      setSemester('5');
      setKnowledgeLevel('Intermediate');
      setPreferredCareer('rtl-design');
      setSkills({
        c: 3,
        cpp: 1,
        python: 3,
        digitalElectronics: 4,
        verilog: 3,
        computerArchitecture: 2,
      });
    }, 0);
    pushToast({
      type: 'info',
      title: 'Demo Data Restored',
      description: 'Reset profile, roadmap, projects, and checklists to the seeded ECE Sem 5 demo.',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-4xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
            <UserCircle className="h-3.5 w-3.5" /> Student Profile & Persistence
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            My Profile & Settings
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Edit your academic profile, skill ratings, theme preference, or export/import LocalStorage backups.
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:border-primary/50 transition self-start"
        >
          {state.theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-warning" /> Switch to Light Theme
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-primary" /> Switch to Dark Theme
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSaveProfile} noValidate className="chip-card p-6 space-y-6">
        <h2 className="font-heading text-lg font-semibold text-text">
          Academic & Skill Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium text-text">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              aria-invalid={Boolean(errors.name)}
              className={`mt-1.5 w-full rounded-xl border bg-bg px-4 py-2.5 text-sm text-text focus:outline-none ${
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
              Current Semester (1–8)
            </label>
            <input
              id="prof-sem"
              type="number"
              min={1}
              max={8}
              value={semester}
              onChange={(e) => {
                setSemester(e.target.value);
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
        </div>

        <div>
          <label htmlFor="prof-career" className="block text-sm font-medium text-text">
            Preferred Semiconductor Career
          </label>
          <select
            id="prof-career"
            value={preferredCareer}
            onChange={(e) => setPreferredCareer(e.target.value as CareerId)}
            className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
          >
            {CAREERS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.category})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="font-heading text-base font-semibold text-text">
            Skill Self-Ratings (0–5)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SKILL_KEYS.map((key) => {
              const val = skills[key];
              const status = getSkillStatus(val);
              return (
                <div key={key} className="rounded-xl border border-border bg-bg/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`prof-skill-${key}`} className="font-medium text-text">
                      {SKILL_LABELS[key]}
                    </label>
                    <span className="font-mono text-accent">
                      {val}/5 ({status})
                    </span>
                  </div>
                  <input
                    id={`prof-skill-${key}`}
                    type="range"
                    min={0}
                    max={5}
                    step={1}
                    value={val}
                    onChange={(e) =>
                      setSkills((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="chip-slider w-full"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
          >
            <Save className="h-4 w-4" /> Save Profile & Update Roadmap
          </button>
        </div>
      </form>

      {/* Data Backup & Reset */}
      <section className="chip-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold text-text">
          Data Backup, Import & Reset
        </h2>
        <p className="text-xs sm:text-sm text-text-muted">
          All CHIPPATH state is saved locally in your browser under{' '}
          <code className="font-mono text-accent">chippath_state_v1</code>. Export a JSON snapshot anytime or restore the seeded ECE Semester 5 demo profile.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text hover:border-primary/50 transition"
          >
            <Download className="h-4 w-4 text-accent" /> Export Progress JSON
          </button>

          <label className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text hover:border-primary/50 transition cursor-pointer">
            <Upload className="h-4 w-4 text-primary" /> Import Progress JSON
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger hover:bg-danger/20 transition"
          >
            <RotateCcw className="h-4 w-4" /> Reset All / Restore Demo Data
          </button>
        </div>

        {errors.import && (
          <p className="text-xs font-medium text-danger" role="alert">
            {errors.import}
          </p>
        )}
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset All Data to Seeded Demo?"
        description="This will overwrite your current LocalStorage progress and restore the seeded ECE Semester 5 RTL Design Engineer demo profile."
        confirmLabel="Reset Demo Data"
        onConfirm={handleConfirmResetDemo}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </motion.div>
  );
};

