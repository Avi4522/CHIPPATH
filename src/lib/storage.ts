import { CAREERS } from '../data/careers';
import { CERTIFICATIONS } from '../data/certifications';
import { PROJECTS } from '../data/projects';
import { RESOURCES } from '../data/resources';
import { createEmptySkillRatings, SKILLS } from '../data/skills';
import { generateRoadmap } from './roadmapGenerator';
import {
  AcademicYear,
  AppState,
  Branch,
  CareerId,
  KnowledgeLevel,
  ProjectStatus,
  ProjectTrackerEntry,
  RoadmapConfig,
  SkillId,
  StudentProfile,
} from '../types';

export const STORAGE_KEY = 'chippath_state_v2';
export const LEGACY_V1_KEY = 'chippath_state_v1';
export const MIGRATION_BACKUP_KEY = 'chippath_state_v1_backup';
export const CURRENT_VERSION = 2;

const VALID_BRANCHES: Branch[] = ['EC', 'ECE'];
const VALID_YEARS: AcademicYear[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const VALID_LEVELS: KnowledgeLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const VALID_CAREER_IDS = new Set<CareerId>(CAREERS.map((c) => c.id));
const VALID_SKILL_IDS = new Set<SkillId>(SKILLS.map((s) => s.id));

export function semesterToAcademicYear(semester: number): AcademicYear {
  if (semester <= 2) return '1st Year';
  if (semester <= 4) return '2nd Year';
  if (semester <= 6) return '3rd Year';
  return '4th Year';
}

function createInitialProjectTrackers(isDemo: boolean): Record<string, ProjectTrackerEntry> {
  const trackers: Record<string, ProjectTrackerEntry> = {};
  for (const project of PROJECTS) {
    trackers[project.id] = {
      status: 'Not started',
      saved: false,
      portfolioUrl: '',
    };
  }
  if (isDemo) {
    trackers['verilog-alu'] = { status: 'Completed', saved: true, portfolioUrl: '' };
    trackers['fifo-memory'] = { status: 'In progress', saved: true, portfolioUrl: '' };
    trackers['uart-comm'] = { status: 'In progress', saved: true, portfolioUrl: '' };
  }
  return trackers;
}

export function createSeedDemoState(): AppState {
  const skills = createEmptySkillRatings();
  skills.c = 3;
  skills.cpp = 1;
  skills.python = 3;
  skills.basicElectronics = 4;
  skills.digitalElectronics = 4;
  skills.digitalLogicDesign = 4;
  skills.verilogHdl = 3;
  skills.rtlDesign = 3;
  skills.systemVerilog = 2;
  skills.microcontrollers = 2;

  const selectedSkillIds = (Object.keys(skills) as SkillId[]).filter((k) => skills[k] > 0);

  const profile: StudentProfile = {
    name: 'Aarav Kulkarni',
    college: 'National Institute of Electronics & Tech',
    branch: 'ECE',
    semester: 5,
    academicYear: '3rd Year',
    knowledgeLevel: 'Intermediate',
    skills,
    selectedSkillIds,
    customSkills: [],
    justStarting: false,
    preferredCareer: 'rtl-design',
    additionalInterests: ['design-verification', 'fpga-design'],
    customCareerTitle: null,
    studyPreferences: {
      hoursPerDay: 2,
      learningMethod: 'Mixed',
      targetTimelineWeeks: 16,
      preferredLanguage: 'English',
      courseBudget: 'Free Only',
    },
    onboardingCompleted: true,
    isDemoProfile: true,
  };

  const roadmapConfig: RoadmapConfig = {
    careerId: 'rtl-design',
    skillLevel: 'Intermediate',
    hoursPerDay: 2,
    targetWeeks: 16,
    coreOnlyMode: false,
  };

  const generatedRoadmap = generateRoadmap(roadmapConfig, profile.skills, profile.semester);

  return {
    version: CURRENT_VERSION,
    reducedMotion: false,
    profile,
    roadmapConfig,
    generatedRoadmap,
    completedTopicIds: ['rtl-p1-t1', 'rtl-p1-t2', 'rtl-p2-t1'],
    reviewAnywayTopicIds: [],
    completedResourceIds: ['res-de-1', 'res-ver-1', 'res-ver-2'],
    savedResourceIds: ['res-coa-1', 'res-sv-1'],
    completedCourseIds: ['cert-nptel-digital'],
    savedCourseIds: ['cert-nptel-verilog', 'cert-coursera-nand2tetris'],
    projectTrackers: createInitialProjectTrackers(true),
    quizProgress: {
      'Digital Electronics': {
        selectedAnswers: { 'de-1': 1, 'de-2': 1, 'de-3': 1 },
        submitted: false,
        score: 0,
        total: 10,
      },
    },
    resumeChecklistIds: ['res-chk-1', 'res-chk-3'],
    portfolioChecklistIds: ['port-chk-1'],
    weeklyProgress: [
      { week: 'W1', hours: 8, topicsCompleted: 1 },
      { week: 'W2', hours: 10, topicsCompleted: 1 },
      { week: 'W3', hours: 9, topicsCompleted: 1 },
      { week: 'W4', hours: 12, topicsCompleted: 2 },
    ],
    lastActivityLabel: 'Completed "Mealy & Moore FSM Design & Datapath Partitioning"',
  };
}

export function createFirstTimeState(): AppState {
  const skills = createEmptySkillRatings();
  const profile: StudentProfile = {
    name: '',
    college: '',
    branch: 'ECE',
    semester: 3,
    academicYear: '2nd Year',
    knowledgeLevel: 'Beginner',
    skills,
    selectedSkillIds: [],
    customSkills: [],
    justStarting: false,
    preferredCareer: 'rtl-design',
    additionalInterests: [],
    customCareerTitle: null,
    studyPreferences: {
      hoursPerDay: 2,
      learningMethod: 'Mixed',
      targetTimelineWeeks: 16,
      preferredLanguage: 'English',
      courseBudget: 'Free Only',
    },
    onboardingCompleted: false,
    isDemoProfile: false,
  };

  const roadmapConfig: RoadmapConfig = {
    careerId: 'rtl-design',
    skillLevel: 'Beginner',
    hoursPerDay: 2,
    targetWeeks: 16,
    coreOnlyMode: false,
  };

  return {
    version: CURRENT_VERSION,
    reducedMotion: false,
    profile,
    roadmapConfig,
    generatedRoadmap: generateRoadmap(roadmapConfig, skills, profile.semester),
    completedTopicIds: [],
    reviewAnywayTopicIds: [],
    completedResourceIds: [],
    savedResourceIds: [],
    completedCourseIds: [],
    savedCourseIds: [],
    projectTrackers: createInitialProjectTrackers(false),
    quizProgress: {},
    resumeChecklistIds: [],
    portfolioChecklistIds: [],
    weeklyProgress: [],
    lastActivityLabel: 'Profile not started yet — complete onboarding to begin',
  };
}

function clampSkill(val: unknown): number {
  const num = Number(val);
  if (Number.isNaN(num)) return 0;
  return Math.min(5, Math.max(0, Math.round(num)));
}

export function migrateV1ToV2(v1Raw: Record<string, unknown>): AppState | null {
  try {
    const oldProfile = v1Raw.profile as Record<string, unknown> | undefined;
    if (!oldProfile || typeof oldProfile !== 'object') return null;
    if (typeof oldProfile.name !== 'string' || !oldProfile.name.trim()) return null;

    const skills = createEmptySkillRatings();
    const oldSkills = (oldProfile.skills as Record<string, unknown>) ?? {};
    skills.c = clampSkill(oldSkills.c);
    skills.cpp = clampSkill(oldSkills.cpp);
    skills.python = clampSkill(oldSkills.python);
    skills.digitalElectronics = clampSkill(oldSkills.digitalElectronics);
    skills.digitalLogicDesign = clampSkill(oldSkills.digitalElectronics);
    skills.verilogHdl = clampSkill(oldSkills.verilog);
    skills.rtlDesign = clampSkill(oldSkills.verilog);
    skills.microprocessors = clampSkill(oldSkills.computerArchitecture);

    const selectedSkillIds = (Object.keys(skills) as SkillId[]).filter((k) => skills[k] > 0);

    const semester = Math.min(8, Math.max(1, Number(oldProfile.semester) || 5));
    const oldBranch = String(oldProfile.branch ?? 'ECE');
    const branch: Branch = oldBranch === 'EC' || oldBranch === 'Electrical' ? 'EC' : 'ECE';

    const oldLevel = String(oldProfile.knowledgeLevel ?? 'Intermediate');
    const knowledgeLevel: KnowledgeLevel = VALID_LEVELS.includes(oldLevel as KnowledgeLevel)
      ? (oldLevel as KnowledgeLevel)
      : 'Intermediate';

    const oldCareer = String(oldProfile.preferredCareer ?? 'rtl-design') as CareerId;
    const preferredCareer: CareerId = VALID_CAREER_IDS.has(oldCareer) ? oldCareer : 'rtl-design';

    const oldRc = (v1Raw.roadmapConfig as Record<string, unknown>) ?? {};
    const hoursPerDay = Math.min(12, Math.max(0.5, Number(oldRc.hoursPerDay) || 2));
    const targetWeeks = Math.min(52, Math.max(4, Math.round(Number(oldRc.targetWeeks) || 12)));

    const profile: StudentProfile = {
      name: oldProfile.name.trim(),
      college: '',
      branch,
      semester,
      academicYear: semesterToAcademicYear(semester),
      knowledgeLevel,
      skills,
      selectedSkillIds,
      customSkills: [],
      justStarting: false,
      preferredCareer,
      additionalInterests: [],
      customCareerTitle: null,
      studyPreferences: {
        hoursPerDay,
        learningMethod: 'Mixed',
        targetTimelineWeeks: targetWeeks,
        preferredLanguage: 'English',
        courseBudget: 'Free Only',
      },
      onboardingCompleted: Boolean(oldProfile.onboardingCompleted ?? true),
      isDemoProfile: false,
    };

    const roadmapConfig: RoadmapConfig = {
      careerId: preferredCareer,
      skillLevel: knowledgeLevel,
      hoursPerDay,
      targetWeeks,
      coreOnlyMode: false,
    };

    const projectTrackers = createInitialProjectTrackers(false);
    const oldStatuses = (v1Raw.projectStatuses as Record<string, string>) ?? {};
    const projectIdMap: Record<string, string> = {
      'alu-verilog': 'verilog-alu',
      'uart-trx': 'uart-comm',
      'spi-controller': 'spi-controller',
      'fifo-memory': 'fifo-memory',
      'traffic-light': 'traffic-light',
      'riscv-pipelined': 'riscv-pipelined',
      'sram-controller': 'sram-controller',
      'digital-clock': 'digital-clock',
    };

    for (const [oldId, newId] of Object.entries(projectIdMap)) {
      const st = oldStatuses[oldId];
      if (st === 'Done' || st === 'Completed') {
        projectTrackers[newId] = { ...projectTrackers[newId], status: 'Completed' };
      } else if (st === 'In progress') {
        projectTrackers[newId] = { ...projectTrackers[newId], status: 'In progress' };
      }
    }

    const oldCompletedTopics = Array.isArray(v1Raw.completedTopicIds)
      ? v1Raw.completedTopicIds.filter((x): x is string => typeof x === 'string')
      : [];
    const oldCompletedResources = Array.isArray(v1Raw.completedResourceIds)
      ? v1Raw.completedResourceIds.filter((x): x is string => typeof x === 'string')
      : [];

    const validResourceSet = new Set(RESOURCES.map((r) => r.id));
    const migratedResources = oldCompletedResources.filter((id) => validResourceSet.has(id));

    return {
      version: CURRENT_VERSION,
      reducedMotion: false,
      profile,
      roadmapConfig,
      generatedRoadmap: generateRoadmap(roadmapConfig, profile.skills, profile.semester),
      completedTopicIds: oldCompletedTopics,
      reviewAnywayTopicIds: [],
      completedResourceIds: migratedResources,
      savedResourceIds: [],
      completedCourseIds: [],
      savedCourseIds: [],
      projectTrackers,
      quizProgress: {},
      resumeChecklistIds: Array.isArray(v1Raw.resumeChecklistIds)
        ? v1Raw.resumeChecklistIds.filter((x): x is string => typeof x === 'string')
        : [],
      portfolioChecklistIds: Array.isArray(v1Raw.portfolioChecklistIds)
        ? v1Raw.portfolioChecklistIds.filter((x): x is string => typeof x === 'string')
        : [],
      weeklyProgress: Array.isArray(v1Raw.weeklyProgress) ? v1Raw.weeklyProgress : [],
      lastActivityLabel:
        typeof v1Raw.lastActivityLabel === 'string' && v1Raw.lastActivityLabel
          ? v1Raw.lastActivityLabel
          : 'Migrated profile from CHIPPATH v1',
    };
  } catch {
    return null;
  }
}

export function parseAndValidateState(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;

    if (parsed.version === 1) {
      return migrateV1ToV2(parsed);
    }

    if (parsed.version !== CURRENT_VERSION) return null;
    const p = parsed.profile as Partial<StudentProfile> | undefined;
    if (!p || typeof p !== 'object') return null;

    const onboardingCompleted = Boolean(p.onboardingCompleted);
    if (onboardingCompleted && (typeof p.name !== 'string' || !p.name.trim())) {
      return null;
    }

    const branch: Branch = VALID_BRANCHES.includes(p.branch as Branch)
      ? (p.branch as Branch)
      : 'ECE';
    const semester = Math.min(8, Math.max(1, Number(p.semester) || 3));
    const academicYear: AcademicYear = VALID_YEARS.includes(p.academicYear as AcademicYear)
      ? (p.academicYear as AcademicYear)
      : semesterToAcademicYear(semester);
    const knowledgeLevel: KnowledgeLevel = VALID_LEVELS.includes(
      p.knowledgeLevel as KnowledgeLevel
    )
      ? (p.knowledgeLevel as KnowledgeLevel)
      : 'Beginner';
    const preferredCareer: CareerId = VALID_CAREER_IDS.has(p.preferredCareer as CareerId)
      ? (p.preferredCareer as CareerId)
      : 'rtl-design';

    const skills = createEmptySkillRatings();
    if (p.skills && typeof p.skills === 'object') {
      for (const skill of SKILLS) {
        skills[skill.id] = clampSkill((p.skills as Record<string, unknown>)[skill.id]);
      }
    }

    const selectedSkillIds: SkillId[] = Array.isArray(p.selectedSkillIds)
      ? p.selectedSkillIds.filter((id): id is SkillId => VALID_SKILL_IDS.has(id as SkillId))
      : (Object.keys(skills) as SkillId[]).filter((k) => skills[k] > 0);

    const customSkills = Array.isArray(p.customSkills)
      ? p.customSkills
          .filter(
            (cs): cs is StudentProfile['customSkills'][number] =>
              Boolean(cs && typeof cs.name === 'string' && cs.name.trim())
          )
          .map((cs) => ({
            id: cs.id || `cs-${cs.name}`,
            name: cs.name.trim(),
            category: cs.category || 'Custom',
            rating: clampSkill(cs.rating),
          }))
      : [];

    const additionalInterests = Array.isArray(p.additionalInterests)
      ? p.additionalInterests.filter((id): id is CareerId => VALID_CAREER_IDS.has(id as CareerId))
      : [];

    const sp = p.studyPreferences;
    const studyPreferences: StudentProfile['studyPreferences'] = {
      hoursPerDay: Math.min(12, Math.max(0.5, Number(sp?.hoursPerDay) || 2)),
      learningMethod: sp?.learningMethod || 'Mixed',
      targetTimelineWeeks: Math.min(52, Math.max(4, Math.round(Number(sp?.targetTimelineWeeks) || 16))),
      preferredLanguage: sp?.preferredLanguage || 'English',
      courseBudget: sp?.courseBudget === 'Open to Paid' ? 'Open to Paid' : 'Free Only',
    };

    const safeProfile: StudentProfile = {
      name: typeof p.name === 'string' ? p.name.trim() : '',
      college: typeof p.college === 'string' ? p.college.trim() : '',
      branch,
      semester,
      academicYear,
      knowledgeLevel,
      skills,
      selectedSkillIds,
      customSkills,
      justStarting: Boolean(p.justStarting),
      preferredCareer,
      additionalInterests,
      customCareerTitle: typeof p.customCareerTitle === 'string' ? p.customCareerTitle : null,
      studyPreferences,
      onboardingCompleted,
      isDemoProfile: Boolean(p.isDemoProfile),
    };

    const rc = parsed.roadmapConfig as Partial<RoadmapConfig> | undefined;
    const safeConfig: RoadmapConfig = {
      careerId:
        rc && VALID_CAREER_IDS.has(rc.careerId as CareerId)
          ? (rc.careerId as CareerId)
          : preferredCareer,
      skillLevel:
        rc && VALID_LEVELS.includes(rc.skillLevel as KnowledgeLevel)
          ? (rc.skillLevel as KnowledgeLevel)
          : knowledgeLevel,
      hoursPerDay: Math.min(12, Math.max(0.5, Number(rc?.hoursPerDay) || studyPreferences.hoursPerDay)),
      targetWeeks: Math.min(
        52,
        Math.max(4, Math.round(Number(rc?.targetWeeks) || studyPreferences.targetTimelineWeeks))
      ),
      coreOnlyMode: Boolean(rc?.coreOnlyMode),
    };

    const reviewAnywayTopicIds = Array.isArray(parsed.reviewAnywayTopicIds)
      ? parsed.reviewAnywayTopicIds.filter((id): id is string => typeof id === 'string')
      : [];

    const generatedRoadmap = generateRoadmap(
      safeConfig,
      safeProfile.skills,
      safeProfile.semester,
      reviewAnywayTopicIds
    );

    const validResourceSet = new Set(RESOURCES.map((r) => r.id));
    const validCourseSet = new Set(CERTIFICATIONS.map((c) => c.id));

    const projectTrackers = createInitialProjectTrackers(false);
    const rawTrackers = parsed.projectTrackers as Record<string, Partial<ProjectTrackerEntry>> | undefined;
    if (rawTrackers && typeof rawTrackers === 'object') {
      for (const proj of PROJECTS) {
        const entry = rawTrackers[proj.id];
        if (entry && typeof entry === 'object') {
          const st: ProjectStatus =
            entry.status === 'In progress' || entry.status === 'Completed'
              ? entry.status
              : 'Not started';
          projectTrackers[proj.id] = {
            status: st,
            saved: Boolean(entry.saved),
            portfolioUrl: typeof entry.portfolioUrl === 'string' ? entry.portfolioUrl : '',
          };
        }
      }
    }

    return {
      version: CURRENT_VERSION,
      reducedMotion: Boolean(parsed.reducedMotion),
      profile: safeProfile,
      roadmapConfig: safeConfig,
      generatedRoadmap,
      completedTopicIds: Array.isArray(parsed.completedTopicIds)
        ? parsed.completedTopicIds.filter((id): id is string => typeof id === 'string')
        : [],
      reviewAnywayTopicIds,
      completedResourceIds: Array.isArray(parsed.completedResourceIds)
        ? parsed.completedResourceIds.filter((id): id is string => validResourceSet.has(id))
        : [],
      savedResourceIds: Array.isArray(parsed.savedResourceIds)
        ? parsed.savedResourceIds.filter((id): id is string => validResourceSet.has(id))
        : [],
      completedCourseIds: Array.isArray(parsed.completedCourseIds)
        ? parsed.completedCourseIds.filter((id): id is string => validCourseSet.has(id))
        : [],
      savedCourseIds: Array.isArray(parsed.savedCourseIds)
        ? parsed.savedCourseIds.filter((id): id is string => validCourseSet.has(id))
        : [],
      projectTrackers,
      quizProgress:
        parsed.quizProgress && typeof parsed.quizProgress === 'object'
          ? (parsed.quizProgress as AppState['quizProgress'])
          : {},
      resumeChecklistIds: Array.isArray(parsed.resumeChecklistIds)
        ? parsed.resumeChecklistIds.filter((id): id is string => typeof id === 'string')
        : [],
      portfolioChecklistIds: Array.isArray(parsed.portfolioChecklistIds)
        ? parsed.portfolioChecklistIds.filter((id): id is string => typeof id === 'string')
        : [],
      weeklyProgress: Array.isArray(parsed.weeklyProgress)
        ? (parsed.weeklyProgress as AppState['weeklyProgress'])
        : [],
      lastActivityLabel:
        typeof parsed.lastActivityLabel === 'string' && parsed.lastActivityLabel
          ? parsed.lastActivityLabel
          : 'Ready to learn',
    };
  } catch {
    return null;
  }
}

export function loadState(): AppState {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = parseAndValidateState(rawV2);
      if (parsed) return parsed;
    }

    // Safe backward-compatible migration from v1
    const rawV1 = window.localStorage.getItem(LEGACY_V1_KEY);
    if (rawV1) {
      // Back up raw v1 payload before attempting migration
      window.localStorage.setItem(MIGRATION_BACKUP_KEY, rawV1);
      const migrated = parseAndValidateState(rawV1);
      if (migrated) {
        saveState(migrated);
        return migrated;
      }
    }
  } catch {
    // Fallback gracefully
  }

  const fresh = createFirstTimeState();
  saveState(fresh);
  return fresh;
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
