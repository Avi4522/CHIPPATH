import { describe, expect, it } from 'vitest';
import { CAREERS } from '../../data/careers';
import { createEmptySkillRatings } from '../../data/skills';
import { recommendCareers } from '../recommendations';
import { generateRoadmap } from '../roadmapGenerator';
import { analyzeSkillGap, calculateRoadmapProgress, getSkillGapStatus } from '../scoring';
import { createFirstTimeState, createSeedDemoState, LEGACY_V1_KEY, loadState, MIGRATION_BACKUP_KEY, migrateV1ToV2, parseAndValidateState, STORAGE_KEY } from '../storage';
import { StudentProfile } from '../../types';

describe('V2 Skill Gap Analyzer', () => {
  it('classifies Strong, Needs Improvement, and Missing accurately', () => {
    expect(getSkillGapStatus(0, 4)).toBe('Missing');
    expect(getSkillGapStatus(1, 4)).toBe('Needs Improvement');
    expect(getSkillGapStatus(3, 4)).toBe('Needs Improvement');
    expect(getSkillGapStatus(4, 4)).toBe('Strong');
    expect(getSkillGapStatus(5, 4)).toBe('Strong');
  });

  it('computes exact weighted readiness formula manually', () => {
    const skills = createEmptySkillRatings();
    // RTL Design requiredSkills:
    // digitalElectronics (req 4, wt 22) -> 4/4 = 1.0 * 22 = 22
    // digitalLogicDesign (req 4, wt 18) -> 2/4 = 0.5 * 18 = 9
    // verilogHdl (req 4, wt 24) -> 5/4 capped at 1.0 * 24 = 24
    // rtlDesign (req 4, wt 18) -> 0/4 = 0 * 18 = 0
    // systemVerilog (req 3, wt 10) -> 3/3 = 1.0 * 10 = 10
    // python (req 3, wt 8) -> 0/3 = 0 * 8 = 0
    // Total = (22 + 9 + 24 + 0 + 10 + 0) / 100 * 100 = 65%
    skills.digitalElectronics = 4;
    skills.digitalLogicDesign = 2;
    skills.verilogHdl = 5;
    skills.rtlDesign = 0;
    skills.systemVerilog = 3;
    skills.python = 0;

    const result = analyzeSkillGap(skills, 'rtl-design');
    expect(result.readinessPercentage).toBe(65);
    expect(result.strong.map((s) => s.skillId)).toEqual([
      'digitalElectronics',
      'verilogHdl',
      'systemVerilog',
    ]);
    expect(result.needsImprovement.map((s) => s.skillId)).toEqual(['digitalLogicDesign']);
    expect(result.missing.map((s) => s.skillId)).toEqual(['rtlDesign', 'python']);
  });
});

describe('V2 Career Recommendation Engine', () => {
  function makeProfile(overrides: Partial<StudentProfile>): StudentProfile {
    const base = createFirstTimeState().profile;
    return {
      ...base,
      name: 'Test Student',
      onboardingCompleted: true,
      ...overrides,
    };
  }

  it('recommends matching tracks across 3 distinct student profiles with accurate reasons', () => {
    // Profile 1: VLSI RTL student
    const rtlSkills = createEmptySkillRatings();
    rtlSkills.digitalElectronics = 5;
    rtlSkills.digitalLogicDesign = 4;
    rtlSkills.verilogHdl = 4;
    rtlSkills.rtlDesign = 4;
    rtlSkills.systemVerilog = 3;
    rtlSkills.python = 3;
    const p1 = makeProfile({
      semester: 6,
      knowledgeLevel: 'Intermediate',
      skills: rtlSkills,
      preferredCareer: 'rtl-design',
    });
    const rec1 = recommendCareers(p1);
    expect(rec1.ranked[0].career.id).toBe('rtl-design');
    expect(rec1.ranked[0].reasons[0]).toContain('Verilog HDL');

    // Profile 2: Embedded Firmware student
    const embSkills = createEmptySkillRatings();
    embSkills.c = 5;
    embSkills.embeddedC = 5;
    embSkills.microcontrollers = 4;
    embSkills.armMicrocontrollers = 4;
    embSkills.cpp = 4;
    embSkills.digitalElectronics = 3;
    const p2 = makeProfile({
      semester: 5,
      knowledgeLevel: 'Intermediate',
      skills: embSkills,
      preferredCareer: 'embedded-systems',
    });
    const rec2 = recommendCareers(p2);
    expect(rec2.ranked[0].career.id).toBe('embedded-systems');
    expect(rec2.ranked[0].reasons[0]).toContain('Embedded C');

    // Profile 3: DSP / Signal Processing student
    const dspSkills = createEmptySkillRatings();
    dspSkills.signalProcessing = 5;
    dspSkills.matlab = 5;
    dspSkills.matlabSimulation = 4;
    dspSkills.python = 4;
    dspSkills.c = 3;
    dspSkills.fpgaDesign = 3;
    const p3 = makeProfile({
      semester: 6,
      knowledgeLevel: 'Advanced',
      skills: dspSkills,
      preferredCareer: 'signal-processing',
    });
    const rec3 = recommendCareers(p3);
    expect(rec3.ranked[0].career.id).toBe('signal-processing');
    expect(rec3.ranked[0].reasons[0]).toContain('Signal Processing');
  });

  it('flags a higher-scoring alternative when primary goal scores lower', () => {
    const skills = createEmptySkillRatings();
    skills.c = 5;
    skills.embeddedC = 5;
    skills.microcontrollers = 5;
    skills.armMicrocontrollers = 4;
    skills.cpp = 4;
    skills.digitalElectronics = 4;
    const p = makeProfile({
      semester: 5,
      knowledgeLevel: 'Intermediate',
      skills,
      preferredCareer: 'analog-design', // 0 analog skills, strong embedded skills
    });
    const rec = recommendCareers(p);
    expect(rec.primaryFirstList[0].career.id).toBe('analog-design');
    expect(rec.higherScoringAlternative).not.toBeNull();
    expect(rec.higherScoringAlternative?.career.id).toBe('embedded-systems');
  });
});

describe('V2 Roadmap Generator', () => {
  it('applies exact rating rules (0-1 x1.25, 2-3 x1, 4 x0.5, 5 skipped + review anyway) and 6-day feasibility', () => {
    const skills = createEmptySkillRatings();
    skills.digitalElectronics = 5; // skipped unless reviewAnyway
    skills.digitalLogicDesign = 4; // Quick review 0.5x
    skills.verilogHdl = 3; // Standard
    skills.rtlDesign = 0; // Priority 1.25x

    const roadmap = generateRoadmap(
      {
        careerId: 'rtl-design',
        skillLevel: 'Beginner',
        hoursPerDay: 1,
        targetWeeks: 8,
        coreOnlyMode: false,
      },
      skills,
      2
    );

    expect(roadmap.phases).toHaveLength(7);
    expect(roadmap.feasibility.availableHours).toBe(48); // 1 * 6 * 8
    expect(roadmap.feasibility.isFeasible).toBe(false);

    const allTopics = roadmap.phases.flatMap((p) => p.topics);
    const skippedTopic = allTopics.find((t) => t.id === 'rtl-p1-t1');
    expect(skippedTopic?.skipped).toBe(true);
    expect(skippedTopic?.statusTag).toBe('Skipped (Mastered 5)');

    const quickReviewTopic = allTopics.find((t) => t.id === 'rtl-p1-t2');
    expect(quickReviewTopic?.statusTag).toBe('Quick review');
    expect(quickReviewTopic?.adjustedHours).toBe(5); // 10 * 0.5

    const priorityTopic = allTopics.find((t) => t.id === 'rtl-p2-t2');
    expect(priorityTopic?.statusTag).toBe('Priority (0-1)');
    expect(priorityTopic?.adjustedHours).toBe(18); // Math.round(14 * 1.25)
    expect(priorityTopic?.aheadOfSyllabus).toBe(true); // Sem 2 < [4, 6]

    // Review anyway restores skipped topic
    const restored = generateRoadmap(
      {
        careerId: 'rtl-design',
        skillLevel: 'Beginner',
        hoursPerDay: 1,
        targetWeeks: 8,
        coreOnlyMode: false,
      },
      skills,
      2,
      ['rtl-p1-t1']
    );
    const restoredTopic = restored.phases.flatMap((p) => p.topics).find((t) => t.id === 'rtl-p1-t1');
    expect(restoredTopic?.skipped).toBe(false);
    expect(restoredTopic?.adjustedHours).toBe(5);
  });

  it('produces 14 meaningfully distinct 7-phase career roadmaps', () => {
    const seed = createSeedDemoState();
    const signatures = new Set<string>();
    for (const career of CAREERS) {
      const rm = generateRoadmap(
        {
          careerId: career.id,
          skillLevel: 'Intermediate',
          hoursPerDay: 2,
          targetWeeks: 16,
          coreOnlyMode: false,
        },
        seed.profile.skills,
        5
      );
      expect(rm.phases).toHaveLength(7);
      signatures.add(rm.phases.flatMap((p) => p.topics.map((t) => t.name)).join('|'));
    }
    expect(signatures.size).toBe(14);
  });

  it('calculates consistent roadmap progress excluding skipped topics', () => {
    const seed = createSeedDemoState();
    const prog = calculateRoadmapProgress(seed.generatedRoadmap, seed.completedTopicIds);
    expect(prog.totalCount).toBeGreaterThan(0);
    expect(prog.completedCount).toBe(seed.completedTopicIds.length);
  });
});

describe('V1 -> V2 Migration & Storage Validation', () => {
  it('migrates v1 state safely preserving student name, skills, and project progress', () => {
    const v1Sample = {
      version: 1,
      theme: 'dark',
      profile: {
        name: 'Meera Iyer',
        branch: 'ECE',
        semester: 6,
        knowledgeLevel: 'Intermediate',
        skills: {
          c: 4,
          cpp: 2,
          python: 3,
          digitalElectronics: 5,
          verilog: 4,
          computerArchitecture: 3,
        },
        preferredCareer: 'rtl-design',
        onboardingCompleted: true,
      },
      roadmapConfig: {
        careerId: 'rtl-design',
        skillLevel: 'Intermediate',
        hoursPerDay: 2.5,
        targetWeeks: 14,
      },
      completedTopicIds: ['rtl-p1-t2'],
      completedResourceIds: ['res-de-1'],
      projectStatuses: {
        'alu-verilog': 'Done',
        'uart-trx': 'In progress',
      },
      resumeChecklistIds: ['res-chk-1'],
      portfolioChecklistIds: [],
      weeklyProgress: [{ week: 'W1', hours: 10, topicsCompleted: 2 }],
      lastActivityLabel: 'Saved v1 progress',
    };

    const migrated = migrateV1ToV2(v1Sample);
    expect(migrated).not.toBeNull();
    expect(migrated?.version).toBe(2);
    expect(migrated?.profile.name).toBe('Meera Iyer');
    expect(migrated?.profile.branch).toBe('ECE');
    expect(migrated?.profile.academicYear).toBe('3rd Year');
    expect(migrated?.profile.skills.verilogHdl).toBe(4);
    expect(migrated?.profile.skills.digitalElectronics).toBe(5);
    expect(migrated?.projectTrackers['verilog-alu'].status).toBe('Completed');
    expect(migrated?.projectTrackers['uart-comm'].status).toBe('In progress');
    expect(migrated?.completedTopicIds).toEqual(['rtl-p1-t2']);

    // Also ensure parseAndValidateState handles v1 JSON string directly
    const parsedFromRaw = parseAndValidateState(JSON.stringify(v1Sample));
    expect(parsedFromRaw?.version).toBe(2);
    expect(parsedFromRaw?.profile.name).toBe('Meera Iyer');
  });

  it('rejects corrupted JSON gracefully', () => {
    expect(parseAndValidateState('{bad-json')).toBeNull();
    expect(parseAndValidateState(JSON.stringify({ version: 99 }))).toBeNull();
  });

  it('backs up v1 data under chippath_state_v1_backup during loadState migration', () => {
    const store: Record<string, string> = {};
    const v1Json = JSON.stringify({
      version: 1,
      profile: {
        name: 'Kiran Patel',
        branch: 'ECE',
        semester: 4,
        knowledgeLevel: 'Intermediate',
        skills: { c: 3, cpp: 2, python: 4, digitalElectronics: 4, verilog: 3, computerArchitecture: 2 },
        preferredCareer: 'fpga-design',
        onboardingCompleted: true,
      },
    });
    store[LEGACY_V1_KEY] = v1Json;

    const fakeWindow = {
      localStorage: {
        getItem: (k: string) => (k in store ? store[k] : null),
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
      },
    };
    const origWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = fakeWindow;
    try {
      const loaded = loadState();
      expect(loaded.version).toBe(2);
      expect(loaded.profile.name).toBe('Kiran Patel');
      expect(store[MIGRATION_BACKUP_KEY]).toBe(v1Json);
      expect(store[STORAGE_KEY]).toBeDefined();
    } finally {
      (globalThis as { window?: unknown }).window = origWindow;
    }
  });
});
