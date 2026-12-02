import { CAREERS } from '../data/careers';
import { PROJECTS } from '../data/projects';
import { RESOURCES } from '../data/resources';
import { generateRoadmap } from './roadmapGenerator';
import {
  AppState,
  Branch,
  CareerId,
  KnowledgeLevel,
  ProjectStatus,
  RoadmapConfig,
  StudentProfile,
  ThemeMode,
} from '../types';

export const STORAGE_KEY = 'chippath_state_v1';
export const CURRENT_VERSION = 1;

const VALID_BRANCHES: Branch[] = ['ECE', 'Electrical', 'Computer Engineering', 'Other'];
const VALID_LEVELS: KnowledgeLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const VALID_THEMES: ThemeMode[] = ['dark', 'light'];
const VALID_CAREER_IDS = new Set<CareerId>(CAREERS.map((c) => c.id));

export function createSeedState(): AppState {
  const profile: StudentProfile = {
    name: 'Aarav Kulkarni',
    branch: 'ECE',
    semester: 5,
    knowledgeLevel: 'Intermediate',
    skills: {
      c: 3,
      cpp: 1,
      python: 3,
      digitalElectronics: 4,
      verilog: 3,
      computerArchitecture: 2,
    },
    preferredCareer: 'rtl-design',
    onboardingCompleted: true,
  };

  const roadmapConfig: RoadmapConfig = {
    careerId: 'rtl-design',
    skillLevel: 'Intermediate',
    hoursPerDay: 2,
    targetWeeks: 12,
  };

  const generatedRoadmap = generateRoadmap(roadmapConfig, profile.skills);

  const projectStatuses: Record<string, ProjectStatus> = {};
  for (const project of PROJECTS) {
    projectStatuses[project.id] = 'Not started';
  }
  projectStatuses['alu-verilog'] = 'Done';
  projectStatuses['fifo-memory'] = 'In progress';
  projectStatuses['uart-trx'] = 'In progress';

  return {
    version: CURRENT_VERSION,
    theme: 'dark',
    profile,
    roadmapConfig,
    generatedRoadmap,
    completedTopicIds: ['rtl-p1-t2', 'rtl-p2-t1', 'rtl-p3-t2'],
    completedResourceIds: ['res-de-nptel', 'res-ver-hdlbits', 'res-ver-chipverify'],
    projectStatuses,
    resumeChecklistIds: ['res-chk-1', 'res-chk-3'],
    portfolioChecklistIds: ['port-chk-1'],
    weeklyProgress: [
      { week: 'W1', hours: 8, topicsCompleted: 1 },
      { week: 'W2', hours: 11, topicsCompleted: 2 },
      { week: 'W3', hours: 9, topicsCompleted: 1 },
      { week: 'W4', hours: 14, topicsCompleted: 3 },
      { week: 'W5', hours: 12, topicsCompleted: 2 },
      { week: 'W6', hours: 15, topicsCompleted: 3 },
    ],
    lastActivityLabel: 'Completed "Latches, Flip-Flops & Setup/Hold Timing Equations"',
  };
}

export function parseAndValidateState(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== CURRENT_VERSION) return null;
    if (!parsed.profile || typeof parsed.profile !== 'object') return null;

    const p = parsed.profile;
    if (typeof p.name !== 'string' || !p.name.trim()) return null;
    if (!VALID_BRANCHES.includes(p.branch)) return null;
    if (!VALID_LEVELS.includes(p.knowledgeLevel)) return null;
    if (!VALID_CAREER_IDS.has(p.preferredCareer)) return null;

    const theme: ThemeMode = VALID_THEMES.includes(parsed.theme as ThemeMode)
      ? (parsed.theme as ThemeMode)
      : 'dark';

    const seed = createSeedState();

    const safeSkills = {
      c: clampSkill(p.skills?.c ?? seed.profile.skills.c),
      cpp: clampSkill(p.skills?.cpp ?? seed.profile.skills.cpp),
      python: clampSkill(p.skills?.python ?? seed.profile.skills.python),
      digitalElectronics: clampSkill(
        p.skills?.digitalElectronics ?? seed.profile.skills.digitalElectronics
      ),
      verilog: clampSkill(p.skills?.verilog ?? seed.profile.skills.verilog),
      computerArchitecture: clampSkill(
        p.skills?.computerArchitecture ?? seed.profile.skills.computerArchitecture
      ),
    };

    const safeProfile: StudentProfile = {
      name: p.name.trim(),
      branch: p.branch,
      semester: Math.min(8, Math.max(1, Number(p.semester) || 5)),
      knowledgeLevel: p.knowledgeLevel,
      skills: safeSkills,
      preferredCareer: p.preferredCareer,
      onboardingCompleted: Boolean(p.onboardingCompleted),
    };

    const rc = parsed.roadmapConfig;
    const safeConfig: RoadmapConfig = {
      careerId:
        rc && VALID_CAREER_IDS.has(rc.careerId) ? rc.careerId : safeProfile.preferredCareer,
      skillLevel:
        rc && VALID_LEVELS.includes(rc.skillLevel) ? rc.skillLevel : safeProfile.knowledgeLevel,
      hoursPerDay: Math.min(12, Math.max(0.5, Number(rc?.hoursPerDay) || 2)),
      targetWeeks: Math.min(52, Math.max(4, Math.round(Number(rc?.targetWeeks) || 12))),
    };

    const regenerated = generateRoadmap(safeConfig, safeProfile.skills);

    const validResourceSet = new Set(RESOURCES.map((r) => r.id));
    const completedResourceIds = Array.isArray(parsed.completedResourceIds)
      ? parsed.completedResourceIds.filter((id): id is string => validResourceSet.has(id))
      : seed.completedResourceIds;

    const completedTopicIds = Array.isArray(parsed.completedTopicIds)
      ? parsed.completedTopicIds.filter((id): id is string => typeof id === 'string')
      : [];

    const projectStatuses: Record<string, ProjectStatus> = { ...seed.projectStatuses };
    if (parsed.projectStatuses && typeof parsed.projectStatuses === 'object') {
      for (const proj of PROJECTS) {
        const st = parsed.projectStatuses[proj.id];
        if (st === 'Not started' || st === 'In progress' || st === 'Done') {
          projectStatuses[proj.id] = st;
        }
      }
    }

    return {
      version: CURRENT_VERSION,
      theme,
      profile: safeProfile,
      roadmapConfig: safeConfig,
      generatedRoadmap:
        parsed.generatedRoadmap &&
        Array.isArray(parsed.generatedRoadmap.phases) &&
        parsed.generatedRoadmap.phases.length === 6
          ? parsed.generatedRoadmap
          : regenerated,
      completedTopicIds,
      completedResourceIds,
      projectStatuses,
      resumeChecklistIds: Array.isArray(parsed.resumeChecklistIds)
        ? parsed.resumeChecklistIds.filter((id): id is string => typeof id === 'string')
        : seed.resumeChecklistIds,
      portfolioChecklistIds: Array.isArray(parsed.portfolioChecklistIds)
        ? parsed.portfolioChecklistIds.filter((id): id is string => typeof id === 'string')
        : seed.portfolioChecklistIds,
      weeklyProgress:
        Array.isArray(parsed.weeklyProgress) && parsed.weeklyProgress.length > 0
          ? parsed.weeklyProgress
          : seed.weeklyProgress,
      lastActivityLabel:
        typeof parsed.lastActivityLabel === 'string' && parsed.lastActivityLabel
          ? parsed.lastActivityLabel
          : seed.lastActivityLabel,
    };
  } catch {
    return null;
  }
}

function clampSkill(val: number): number {
  const num = Number(val);
  if (Number.isNaN(num)) return 0;
  return Math.min(5, Math.max(0, Math.round(num)));
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = parseAndValidateState(raw);
    if (parsed) return parsed;
  } catch {
    // Fallback to seed state if storage is inaccessible or corrupted
  }
  const seed = createSeedState();
  saveState(seed);
  return seed;
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

