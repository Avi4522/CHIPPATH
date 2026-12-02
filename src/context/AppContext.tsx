import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { generateRoadmap } from '../lib/roadmapGenerator';
import { createSeedState, loadState, saveState } from '../lib/storage';
import {
  AppState,
  CareerId,
  ProjectStatus,
  RoadmapConfig,
  StudentProfile,
  ThemeMode,
  ToastMessage,
} from '../types';

type AppAction =
  | { type: 'SET_THEME'; payload: ThemeMode }
  | { type: 'TOGGLE_THEME' }
  | { type: 'UPDATE_PROFILE'; payload: Partial<StudentProfile>; regenerateRoadmap?: boolean }
  | { type: 'COMPLETE_ONBOARDING'; payload: StudentProfile }
  | { type: 'GENERATE_ROADMAP'; payload: RoadmapConfig }
  | { type: 'RESET_ROADMAP' }
  | { type: 'TOGGLE_TOPIC'; payload: { topicId: string; topicTitle: string } }
  | { type: 'TOGGLE_RESOURCE'; payload: { resourceId: string; resourceName: string } }
  | { type: 'SET_PROJECT_STATUS'; payload: { projectId: string; status: ProjectStatus } }
  | { type: 'TOGGLE_RESUME_CHECKLIST'; payload: string }
  | { type: 'TOGGLE_PORTFOLIO_CHECKLIST'; payload: string }
  | { type: 'SET_TARGET_CAREER'; payload: CareerId }
  | { type: 'IMPORT_STATE'; payload: AppState }
  | { type: 'RESET_TO_DEMO' };

function updateLatestWeekActivity(
  weeklyProgress: AppState['weeklyProgress'],
  deltaTopics: number,
  deltaHours: number
): AppState['weeklyProgress'] {
  if (weeklyProgress.length === 0) return weeklyProgress;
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
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case 'UPDATE_PROFILE': {
      const nextProfile: StudentProfile = {
        ...state.profile,
        ...action.payload,
        skills: action.payload.skills
          ? { ...state.profile.skills, ...action.payload.skills }
          : state.profile.skills,
      };
      const nextConfig: RoadmapConfig = {
        ...state.roadmapConfig,
        careerId: action.payload.preferredCareer ?? state.roadmapConfig.careerId,
        skillLevel: action.payload.knowledgeLevel ?? state.roadmapConfig.skillLevel,
      };
      const shouldRegenerate =
        action.regenerateRoadmap ??
        Boolean(
          action.payload.preferredCareer ||
            action.payload.knowledgeLevel ||
            action.payload.skills
        );

      return {
        ...state,
        profile: nextProfile,
        roadmapConfig: nextConfig,
        generatedRoadmap: shouldRegenerate
          ? generateRoadmap(nextConfig, nextProfile.skills)
          : state.generatedRoadmap,
        lastActivityLabel: 'Updated student profile & skill ratings',
      };
    }
    case 'COMPLETE_ONBOARDING': {
      const config: RoadmapConfig = {
        ...state.roadmapConfig,
        careerId: action.payload.preferredCareer,
        skillLevel: action.payload.knowledgeLevel,
      };
      const generatedRoadmap = generateRoadmap(config, action.payload.skills);
      return {
        ...state,
        profile: { ...action.payload, onboardingCompleted: true },
        roadmapConfig: config,
        generatedRoadmap,
        lastActivityLabel: `Completed onboarding for ${action.payload.preferredCareer}`,
      };
    }
    case 'GENERATE_ROADMAP': {
      const generatedRoadmap = generateRoadmap(action.payload, state.profile.skills);
      return {
        ...state,
        profile: {
          ...state.profile,
          preferredCareer: action.payload.careerId,
          knowledgeLevel: action.payload.skillLevel,
        },
        roadmapConfig: action.payload,
        generatedRoadmap,
        lastActivityLabel: `Generated ${action.payload.targetWeeks}-week roadmap`,
      };
    }
    case 'RESET_ROADMAP': {
      const generatedRoadmap = generateRoadmap(state.roadmapConfig, state.profile.skills);
      const activeIds = new Set(
        generatedRoadmap.phases.flatMap((p) => p.topics.map((t) => t.id))
      );
      return {
        ...state,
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
        weeklyProgress: updateLatestWeekActivity(
          state.weeklyProgress,
          exists ? -1 : 1,
          exists ? -1.5 : 1.5
        ),
        lastActivityLabel: exists
          ? `Unmarked "${action.payload.topicTitle}"`
          : `Completed "${action.payload.topicTitle}"`,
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
        weeklyProgress: updateLatestWeekActivity(state.weeklyProgress, 0, exists ? -0.5 : 0.5),
        lastActivityLabel: exists
          ? `Removed completion for "${action.payload.resourceName}"`
          : `Completed resource "${action.payload.resourceName}"`,
      };
    }
    case 'SET_PROJECT_STATUS': {
      const prev = state.projectStatuses[action.payload.projectId] ?? 'Not started';
      const next = action.payload.status;
      const hoursDelta =
        next === 'Done' && prev !== 'Done' ? 3 : prev === 'Done' && next !== 'Done' ? -3 : 0;
      return {
        ...state,
        projectStatuses: {
          ...state.projectStatuses,
          [action.payload.projectId]: next,
        },
        weeklyProgress: updateLatestWeekActivity(state.weeklyProgress, 0, hoursDelta),
        lastActivityLabel: `Updated project status to ${next}`,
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
        generatedRoadmap: generateRoadmap(nextConfig, state.profile.skills),
        lastActivityLabel: `Switched target career`,
      };
    }
    case 'IMPORT_STATE':
      return action.payload;
    case 'RESET_TO_DEMO':
      return createSeedState();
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
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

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

