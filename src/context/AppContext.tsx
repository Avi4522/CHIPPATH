import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { generateRoadmap } from '../lib/roadmapGenerator';
import {
  createFirstTimeState,
  createSeedDemoState,
  loadState,
  saveState,
} from '../lib/storage';
import {
  AppState,
  CareerId,
  ProjectTrackerEntry,
  QuizProgressEntry,
  RoadmapConfig,
  StudentProfile,
  ToastMessage,
} from '../types';

type AppAction =
  | { type: 'TOGGLE_REDUCED_MOTION' }
  | { type: 'SET_REDUCED_MOTION'; payload: boolean }
  | { type: 'UPDATE_PROFILE'; payload: Partial<StudentProfile>; regenerateRoadmap?: boolean }
  | { type: 'COMPLETE_ONBOARDING'; payload: StudentProfile }
  | { type: 'GENERATE_ROADMAP'; payload: RoadmapConfig }
  | { type: 'RESET_ROADMAP' }
  | { type: 'TOGGLE_TOPIC'; payload: { topicId: string; topicTitle: string } }
  | { type: 'TOGGLE_REVIEW_ANYWAY'; payload: { topicId: string; topicName: string } }
  | { type: 'TOGGLE_RESOURCE'; payload: { resourceId: string; resourceName: string } }
  | { type: 'TOGGLE_SAVE_RESOURCE'; payload: { resourceId: string } }
  | { type: 'TOGGLE_COURSE'; payload: { courseId: string; courseTitle: string } }
  | { type: 'TOGGLE_SAVE_COURSE'; payload: { courseId: string } }
  | { type: 'UPDATE_PROJECT_TRACKER'; payload: { projectId: string; patch: Partial<ProjectTrackerEntry> } }
  | { type: 'SAVE_QUIZ_PROGRESS'; payload: { area: string; entry: QuizProgressEntry } }
  | { type: 'TOGGLE_RESUME_CHECKLIST'; payload: string }
  | { type: 'TOGGLE_PORTFOLIO_CHECKLIST'; payload: string }
  | { type: 'SET_TARGET_CAREER'; payload: CareerId }
  | { type: 'IMPORT_STATE'; payload: AppState }
  | { type: 'LOAD_DEMO_DATA' }
  | { type: 'RESET_ALL_DATA' };

function recordWeeklyActivity(
  weeklyProgress: AppState['weeklyProgress'],
  deltaTopics: number,
  deltaHours: number
): AppState['weeklyProgress'] {
  if (weeklyProgress.length === 0) {
    if (deltaTopics <= 0 && deltaHours <= 0) return weeklyProgress;
    return [
      {
        week: 'W1',
        hours: Math.max(0.5, Number(deltaHours.toFixed(1))),
        topicsCompleted: Math.max(0, deltaTopics),
      },
    ];
  }
  const copy = [...weeklyProgress];
  const lastIndex = copy.length - 1;
  const last = copy[lastIndex];
  copy[lastIndex] = {
    ...last,
    topicsCompleted: Math.max(0, last.topicsCompleted + deltaTopics),
    hours: Math.max(0, Number((last.hours + deltaHours).toFixed(1))),
  };
  return copy;
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'TOGGLE_REDUCED_MOTION':
      return { ...state, reducedMotion: !state.reducedMotion };
    case 'SET_REDUCED_MOTION':
      return { ...state, reducedMotion: action.payload };
    case 'UPDATE_PROFILE': {
      const nextProfile: StudentProfile = {
        ...state.profile,
        ...action.payload,
        skills: action.payload.skills
          ? { ...state.profile.skills, ...action.payload.skills }
          : state.profile.skills,
        studyPreferences: action.payload.studyPreferences
          ? { ...state.profile.studyPreferences, ...action.payload.studyPreferences }
          : state.profile.studyPreferences,
      };
      const nextConfig: RoadmapConfig = {
        ...state.roadmapConfig,
        careerId: action.payload.preferredCareer ?? state.roadmapConfig.careerId,
        skillLevel: action.payload.knowledgeLevel ?? state.roadmapConfig.skillLevel,
        hoursPerDay: nextProfile.studyPreferences.hoursPerDay,
        targetWeeks: nextProfile.studyPreferences.targetTimelineWeeks,
      };
      const shouldRegenerate =
        action.regenerateRoadmap ??
        Boolean(
          action.payload.preferredCareer ||
            action.payload.knowledgeLevel ||
            action.payload.skills ||
            action.payload.semester ||
            action.payload.studyPreferences
        );

      return {
        ...state,
        profile: nextProfile,
        roadmapConfig: nextConfig,
        generatedRoadmap: shouldRegenerate
          ? generateRoadmap(
              nextConfig,
              nextProfile.skills,
              nextProfile.semester,
              state.reviewAnywayTopicIds
            )
          : state.generatedRoadmap,
        lastActivityLabel: 'Updated student profile & skill ratings',
      };
    }
    case 'COMPLETE_ONBOARDING': {
      const config: RoadmapConfig = {
        careerId: action.payload.preferredCareer,
        skillLevel: action.payload.knowledgeLevel,
        hoursPerDay: action.payload.studyPreferences.hoursPerDay,
        targetWeeks: action.payload.studyPreferences.targetTimelineWeeks,
        coreOnlyMode: false,
      };
      const generatedRoadmap = generateRoadmap(
        config,
        action.payload.skills,
        action.payload.semester,
        []
      );
      return {
        ...state,
        profile: { ...action.payload, onboardingCompleted: true, isDemoProfile: false },
        roadmapConfig: config,
        generatedRoadmap,
        lastActivityLabel: `Completed onboarding for ${action.payload.name}`,
      };
    }
    case 'GENERATE_ROADMAP': {
      const nextProfile: StudentProfile = {
        ...state.profile,
        preferredCareer: action.payload.careerId,
        knowledgeLevel: action.payload.skillLevel,
        studyPreferences: {
          ...state.profile.studyPreferences,
          hoursPerDay: action.payload.hoursPerDay,
          targetTimelineWeeks: action.payload.targetWeeks,
        },
      };
      const generatedRoadmap = generateRoadmap(
        action.payload,
        nextProfile.skills,
        nextProfile.semester,
        state.reviewAnywayTopicIds
      );
      return {
        ...state,
        profile: nextProfile,
        roadmapConfig: action.payload,
        generatedRoadmap,
        lastActivityLabel: `Generated ${action.payload.targetWeeks}-week roadmap`,
      };
    }
    case 'RESET_ROADMAP': {
      const generatedRoadmap = generateRoadmap(
        state.roadmapConfig,
        state.profile.skills,
        state.profile.semester,
        []
      );
      const activeIds = new Set(
        generatedRoadmap.phases.flatMap((p) => p.topics.map((t) => t.id))
      );
      return {
        ...state,
        reviewAnywayTopicIds: [],
        generatedRoadmap,
        completedTopicIds: state.completedTopicIds.filter((id) => !activeIds.has(id)),
        lastActivityLabel: 'Reset & regenerated current roadmap',
      };
    }
    case 'TOGGLE_TOPIC': {
      const exists = state.completedTopicIds.includes(action.payload.topicId);
      const completedTopicIds = exists
        ? state.completedTopicIds.filter((id) => id !== action.payload.topicId)
        : [...state.completedTopicIds, action.payload.topicId];

      return {
        ...state,
        completedTopicIds,
        weeklyProgress: recordWeeklyActivity(
          state.weeklyProgress,
          exists ? -1 : 1,
          exists ? -1.5 : 1.5
        ),
        lastActivityLabel: exists
          ? `Unmarked "${action.payload.topicTitle}"`
          : `Completed "${action.payload.topicTitle}"`,
      };
    }
    case 'TOGGLE_REVIEW_ANYWAY': {
      const exists = state.reviewAnywayTopicIds.includes(action.payload.topicId);
      const reviewAnywayTopicIds = exists
        ? state.reviewAnywayTopicIds.filter((id) => id !== action.payload.topicId)
        : [...state.reviewAnywayTopicIds, action.payload.topicId];

      const generatedRoadmap = generateRoadmap(
        state.roadmapConfig,
        state.profile.skills,
        state.profile.semester,
        reviewAnywayTopicIds
      );

      return {
        ...state,
        reviewAnywayTopicIds,
        generatedRoadmap,
        lastActivityLabel: exists
          ? `Re-skipped "${action.payload.topicName}"`
          : `Enabled review for "${action.payload.topicName}"`,
      };
    }
    case 'TOGGLE_RESOURCE': {
      const exists = state.completedResourceIds.includes(action.payload.resourceId);
      const completedResourceIds = exists
        ? state.completedResourceIds.filter((id) => id !== action.payload.resourceId)
        : [...state.completedResourceIds, action.payload.resourceId];

      return {
        ...state,
        completedResourceIds,
        weeklyProgress: recordWeeklyActivity(state.weeklyProgress, 0, exists ? -0.5 : 0.5),
        lastActivityLabel: exists
          ? `Unmarked resource "${action.payload.resourceName}"`
          : `Completed resource "${action.payload.resourceName}"`,
      };
    }
    case 'TOGGLE_SAVE_RESOURCE': {
      const exists = state.savedResourceIds.includes(action.payload.resourceId);
      return {
        ...state,
        savedResourceIds: exists
          ? state.savedResourceIds.filter((id) => id !== action.payload.resourceId)
          : [...state.savedResourceIds, action.payload.resourceId],
      };
    }
    case 'TOGGLE_COURSE': {
      const exists = state.completedCourseIds.includes(action.payload.courseId);
      const completedCourseIds = exists
        ? state.completedCourseIds.filter((id) => id !== action.payload.courseId)
        : [...state.completedCourseIds, action.payload.courseId];

      return {
        ...state,
        completedCourseIds,
        weeklyProgress: recordWeeklyActivity(state.weeklyProgress, 0, exists ? -1 : 1),
        lastActivityLabel: exists
          ? `Unmarked course "${action.payload.courseTitle}"`
          : `Completed course "${action.payload.courseTitle}"`,
      };
    }
    case 'TOGGLE_SAVE_COURSE': {
      const exists = state.savedCourseIds.includes(action.payload.courseId);
      return {
        ...state,
        savedCourseIds: exists
          ? state.savedCourseIds.filter((id) => id !== action.payload.courseId)
          : [...state.savedCourseIds, action.payload.courseId],
      };
    }
    case 'UPDATE_PROJECT_TRACKER': {
      const current = state.projectTrackers[action.payload.projectId] ?? {
        status: 'Not started',
        saved: false,
        portfolioUrl: '',
      };
      const updated: ProjectTrackerEntry = { ...current, ...action.payload.patch };
      const hoursDelta =
        updated.status === 'Completed' && current.status !== 'Completed'
          ? 3
          : updated.status !== 'Completed' && current.status === 'Completed'
          ? -3
          : 0;
      return {
        ...state,
        projectTrackers: {
          ...state.projectTrackers,
          [action.payload.projectId]: updated,
        },
        weeklyProgress: recordWeeklyActivity(state.weeklyProgress, 0, hoursDelta),
        lastActivityLabel: `Updated project tracker (${updated.status})`,
      };
    }
    case 'SAVE_QUIZ_PROGRESS': {
      const prev = state.quizProgress[action.payload.area];
      const deltaHrs = action.payload.entry.submitted && !prev?.submitted ? 0.5 : 0;
      return {
        ...state,
        quizProgress: {
          ...state.quizProgress,
          [action.payload.area]: action.payload.entry,
        },
        weeklyProgress: recordWeeklyActivity(state.weeklyProgress, 0, deltaHrs),
        lastActivityLabel: action.payload.entry.submitted
          ? `Submitted ${action.payload.area} quiz (${action.payload.entry.score}/${action.payload.entry.total})`
          : state.lastActivityLabel,
      };
    }
    case 'TOGGLE_RESUME_CHECKLIST': {
      const exists = state.resumeChecklistIds.includes(action.payload);
      return {
        ...state,
        resumeChecklistIds: exists
          ? state.resumeChecklistIds.filter((id) => id !== action.payload)
          : [...state.resumeChecklistIds, action.payload],
      };
    }
    case 'TOGGLE_PORTFOLIO_CHECKLIST': {
      const exists = state.portfolioChecklistIds.includes(action.payload);
      return {
        ...state,
        portfolioChecklistIds: exists
          ? state.portfolioChecklistIds.filter((id) => id !== action.payload)
          : [...state.portfolioChecklistIds, action.payload],
      };
    }
    case 'SET_TARGET_CAREER': {
      const nextConfig: RoadmapConfig = {
        ...state.roadmapConfig,
        careerId: action.payload,
      };
      return {
        ...state,
        profile: { ...state.profile, preferredCareer: action.payload },
        roadmapConfig: nextConfig,
        generatedRoadmap: generateRoadmap(
          nextConfig,
          state.profile.skills,
          state.profile.semester,
          state.reviewAnywayTopicIds
        ),
        lastActivityLabel: 'Switched primary career goal',
      };
    }
    case 'IMPORT_STATE':
      return action.payload;
    case 'LOAD_DEMO_DATA':
      return createSeedDemoState();
    case 'RESET_ALL_DATA':
      return createFirstTimeState();
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, undefined, loadState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', state.reducedMotion);
  }, [state.reducedMotion]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      dismissToast(id);
    }, 3800);
  };

  return (
    <AppContext.Provider value={{ state, dispatch, toasts, pushToast, dismissToast }}>
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
