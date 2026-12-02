import { describe, expect, it } from 'vitest';
import { CAREERS } from '../../data/careers';
import { generateRoadmap } from '../roadmapGenerator';
import { analyzeSkillGap, calculateRoadmapProgress, getSkillStatus } from '../scoring';
import { createSeedState, parseAndValidateState } from '../storage';
import { SkillRatings } from '../../types';

describe('scoring logic', () => {
  it('maps skill scores to the exact required status buckets', () => {
    expect(getSkillStatus(0)).toBe('Missing');
    expect(getSkillStatus(1)).toBe('Missing');
    expect(getSkillStatus(2)).toBe('Needs Improvement');
    expect(getSkillStatus(3)).toBe('Needs Improvement');
    expect(getSkillStatus(4)).toBe('Completed');
    expect(getSkillStatus(5)).toBe('Completed');
  });

  it('computes weighted skill readiness percentage accurately against manual calculation', () => {
    const skills: SkillRatings = {
      c: 3,
      cpp: 1,
      python: 3,
      digitalElectronics: 4,
      verilog: 3,
      computerArchitecture: 2,
    };
    // RTL Design weights: c:10, cpp:5, python:10, digitalElectronics:30, verilog:30, computerArchitecture:15 (sum=100)
    // Manual: 10*(3/5) + 5*(1/5) + 10*(3/5) + 30*(4/5) + 30*(3/5) + 15*(2/5)
    // = 6 + 1 + 6 + 24 + 18 + 6 = 61%
    const result = analyzeSkillGap(skills, 'rtl-design');
    expect(result.readinessPercentage).toBe(61);
    expect(result.completed.map((i) => i.key)).toEqual(['digitalElectronics']);
    expect(result.missing.map((i) => i.key)).toEqual(['cpp']);
    expect(result.needsImprovement.map((i) => i.key)).toEqual([
      'c',
      'python',
      'verilog',
      'computerArchitecture',
    ]);
  });

  it('returns 100% readiness when all skills are 5 and 0% when all are 0', () => {
    const maxed: SkillRatings = {
      c: 5,
      cpp: 5,
      python: 5,
      digitalElectronics: 5,
      verilog: 5,
      computerArchitecture: 5,
    };
    const zeroed: SkillRatings = {
      c: 0,
      cpp: 0,
      python: 0,
      digitalElectronics: 0,
      verilog: 0,
      computerArchitecture: 0,
    };

    for (const career of CAREERS) {
      expect(analyzeSkillGap(maxed, career.id).readinessPercentage).toBe(100);
      expect(analyzeSkillGap(zeroed, career.id).readinessPercentage).toBe(0);
    }
  });
});

describe('roadmap generator', () => {
  const sampleSkills: SkillRatings = {
    c: 2,
    cpp: 1,
    python: 4,
    digitalElectronics: 5,
    verilog: 2,
    computerArchitecture: 3,
  };

  it('skips intro topics for score >= 4, expands topics for score <= 2, and scales to budget', () => {
    const roadmap = generateRoadmap(
      {
        careerId: 'rtl-design',
        skillLevel: 'Intermediate',
        hoursPerDay: 2,
        targetWeeks: 10,
      },
      sampleSkills
    );

    expect(roadmap.phases).toHaveLength(6);
    expect(roadmap.summary.targetBudgetHours).toBe(140);
    expect(roadmap.summary.skippedCount).toBeGreaterThanOrEqual(1);
    expect(roadmap.summary.shortenedCount).toBeGreaterThanOrEqual(1);
    expect(roadmap.summary.expandedCount).toBeGreaterThanOrEqual(1);
    expect(roadmap.summary.explanation).toContain('Rule-based personalization');
  });

  it('generates meaningfully different roadmaps across careers', () => {
    const rtl = generateRoadmap(
      { careerId: 'rtl-design', skillLevel: 'Intermediate', hoursPerDay: 2, targetWeeks: 12 },
      sampleSkills
    );
    const dv = generateRoadmap(
      { careerId: 'design-verification', skillLevel: 'Intermediate', hoursPerDay: 2, targetWeeks: 12 },
      sampleSkills
    );
    const analog = generateRoadmap(
      { careerId: 'analog-design', skillLevel: 'Intermediate', hoursPerDay: 2, targetWeeks: 12 },
      sampleSkills
    );

    const rtlTitles = rtl.phases.flatMap((p) => p.topics.map((t) => t.title));
    const dvTitles = dv.phases.flatMap((p) => p.topics.map((t) => t.title));
    const analogTitles = analog.phases.flatMap((p) => p.topics.map((t) => t.title));

    expect(rtlTitles).not.toEqual(dvTitles);
    expect(dvTitles).not.toEqual(analogTitles);
    expect(rtlTitles).not.toEqual(analogTitles);
  });

  it('calculates consistent roadmap progress percentages', () => {
    const seed = createSeedState();
    const progress = calculateRoadmapProgress(seed.generatedRoadmap, seed.completedTopicIds);
    const expectedTotal = seed.generatedRoadmap.phases.reduce((acc, p) => acc + p.topics.length, 0);
    expect(progress.totalCount).toBe(expectedTotal);
    expect(progress.completedCount).toBe(seed.completedTopicIds.length);
    expect(progress.percentage).toBe(Math.round((progress.completedCount / expectedTotal) * 100));
  });
});

describe('storage validation', () => {
  it('safely rejects corrupted JSON and validates clean exported state', () => {
    expect(parseAndValidateState('not-json{')).toBeNull();
    expect(parseAndValidateState(JSON.stringify({ version: 999 }))).toBeNull();

    const seed = createSeedState();
    const parsed = parseAndValidateState(JSON.stringify(seed));
    expect(parsed).not.toBeNull();
    expect(parsed?.profile.name).toBe(seed.profile.name);
    expect(parsed?.profile.preferredCareer).toBe('rtl-design');
  });
});

