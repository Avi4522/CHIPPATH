import React, { useRef, useState } from 'react';
import {
  Accessibility,
  Download,
  RotateCcw,
  Settings,
  Sparkles,
  Upload,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ConfirmModal } from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import { parseAndValidateState, STORAGE_KEY } from '../lib/storage';

export const SettingsPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chippath-v2-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      type: 'success',
      title: 'Profile & Progress Exported',
      description: 'Downloaded JSON snapshot safely.',
    });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validated = parseAndValidateState(text);
      if (!validated) {
        setImportError('Invalid CHIPPATH JSON schema or corrupted file.');
        pushToast({
          type: 'error',
          title: 'Import Failed',
          description: 'Please upload a valid CHIPPATH v1 or v2 JSON backup.',
        });
        return;
      }
      setImportError(null);
      dispatch({ type: 'IMPORT_STATE', payload: validated });
      pushToast({
        type: 'success',
        title: 'Backup Imported',
        description: `Restored profile for ${validated.profile.name || 'Student'}.`,
      });
    } catch {
      setImportError('Could not read the selected file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmReset = () => {
    dispatch({ type: 'RESET_ALL_DATA' });
    setConfirmResetOpen(false);
    pushToast({
      type: 'info',
      title: 'All Progress Reset',
      description: 'Cleared profile and trackers to a clean first-time state.',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-3xl"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
          <Settings className="h-3.5 w-3.5 text-primary" /> Application Preferences &amp; Backups
        </span>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">Settings</h1>
        <p className="mt-1 text-sm text-text-muted">
          Manage accessibility preferences, export/import LocalStorage JSON backups, or reset progress.
        </p>
      </div>

      {/* Accessibility */}
      <section className="chip-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Accessibility className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-text">Accessibility</h2>
        </div>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-border bg-bg p-4 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-text">Reduced Motion</p>
            <p className="text-xs text-text-muted">
              Minimizes page transitions and hover/ring animations (also respects OS prefers-reduced-motion).
            </p>
          </div>
          <input
            type="checkbox"
            checked={state.reducedMotion}
            onChange={() => dispatch({ type: 'TOGGLE_REDUCED_MOTION' })}
            className="h-4 w-4 accent-primary shrink-0"
          />
        </label>
      </section>

      {/* JSON Backup & Restore */}
      <section className="chip-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold text-text">
          Data Backup, Import &amp; Demo Workspace
        </h2>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          All student progress is saved locally in your browser under{' '}
          <code className="font-mono text-primary-light">{STORAGE_KEY}</code>. Backward-compatible migration automatically preserves v1 backups before upgrading.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text hover:border-primary/50"
          >
            <Download className="h-4 w-4 text-primary" /> Export JSON
          </button>

          <label className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text hover:border-primary/50 cursor-pointer">
            <Upload className="h-4 w-4 text-primary-light" /> Import JSON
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
            onClick={() => {
              dispatch({ type: 'LOAD_DEMO_DATA' });
              pushToast({
                type: 'info',
                title: 'Seeded Demo Workspace Restored',
                description: 'Loaded ECE Semester 5 RTL Design demo profile.',
              });
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/15 px-4 py-2.5 text-sm font-semibold text-primary-light hover:bg-primary/25"
          >
            <Sparkles className="h-4 w-4" /> Load Seeded Demo Data
          </button>
        </div>

        {importError && (
          <p className="text-xs font-medium text-danger" role="alert">
            {importError}
          </p>
        )}
      </section>

      {/* Danger Zone */}
      <section className="chip-card p-6 border-danger/35 space-y-3">
        <h2 className="font-heading text-lg font-semibold text-danger">Reset Progress</h2>
        <p className="text-xs sm:text-sm text-text-muted">
          Clears your current profile, roadmap checkboxes, course completions, project trackers, and quiz scores back to a fresh student baseline.
        </p>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-danger/45 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger hover:bg-danger/20"
        >
          <RotateCcw className="h-4 w-4" /> Reset All Progress
        </button>
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset All Progress?"
        description="This will erase your current profile, roadmap ticks, saved courses, projects, and quiz scores from LocalStorage. Export a JSON backup first if you want to keep your data."
        confirmLabel="Yes, Reset Progress"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </motion.div>
  );
};
