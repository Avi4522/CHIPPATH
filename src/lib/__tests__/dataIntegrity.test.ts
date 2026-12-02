import { describe, expect, it } from 'vitest';
import { CAREERS, SKILL_KEYS } from '../../data/careers';
import { COMPANIES } from '../../data/companies';
import { INTERVIEW_QUESTIONS } from '../../data/interviewQuestions';
import { PROJECTS } from '../../data/projects';
import { RESOURCE_TOPIC_GROUPS, RESOURCES } from '../../data/resources';
import { ROADMAP_TEMPLATES } from '../../data/roadmaps';
import { generateRoadmap } from '../roadmapGenerator';
import { analyzeSkillGap } from '../scoring';
import { createSeedState, parseAndValidateState } from '../storage';

describe('CHIPPATH data integrity & requirements', () => {
  it('defines all 8 required careers with 100% total skill weights', () => {
    expect(CAREERS.map((c) => c.title)).toEqual([
      'RTL Design Engineer',
      'Design Verification Engineer',
      'Physical Design Engineer',
      'Analog Design Engineer',
      'DFT Engineer',
      'FPGA Design Engineer',
      'Semiconductor Device Engineer',
      'Embedded Systems Engineer',
    ]);

    for (const career of CAREERS) {
      const weightSum = SKILL_KEYS.reduce((s, k) => s + career.skillWeights[k], 0);
      expect(weightSum).toBe(100);
    }
  });

  it('defines 6 exact phases for all 8 career roadmaps and produces distinct plans', () => {
    const expectedPhaseTitles = [
      'Fundamentals',
      'Core Technical Subjects',
      'Programming and Tools',
      'Advanced Technical Skills',
      'Practical Projects',
      'Internship and Interview Preparation',
    ];

    const seed = createSeedState();
    const signatureSet = new Set<string>();

    for (const career of CAREERS) {
      const template = ROADMAP_TEMPLATES[career.id];
      expect(template.phases.map((p) => p.title)).toEqual(expectedPhaseTitles);

      const generated = generateRoadmap(
        { careerId: career.id, skillLevel: 'Intermediate', hoursPerDay: 2, targetWeeks: 12 },
        seed.profile.skills
      );
      expect(generated.phases).toHaveLength(6);
      const topicSignature = generated.phases
        .flatMap((p) => p.topics.map((t) => t.title))
        .join('|');
      signatureSet.add(topicSignature);
    }

    expect(signatureSet.size).toBe(8);
  });

  it('includes all 10 required hardware projects', () => {
    expect(PROJECTS.map((p) => p.title)).toEqual([
      'ALU Design using Verilog',
      'UART Transmitter and Receiver',
      'SPI Controller',
      'FIFO Memory Design',
      'Traffic Light Controller',
      'RISC-V Single-Cycle Processor',
      'Five-Stage Pipelined RISC-V Processor',
      'SRAM Controller',
      'Digital Clock',
      'FPGA-Based Signal Processing System',
    ]);
  });

  it('includes all 10 companies with illustrative disclaimer', () => {
    expect(COMPANIES.map((c) => c.name)).toEqual([
      'Intel',
      'AMD',
      'Qualcomm',
      'NVIDIA',
      'Texas Instruments',
      'Broadcom',
      'Micron',
      'MediaTek',
      'Synopsys',
      'Cadence',
    ]);

    for (const company of COMPANIES) {
      expect(company.disclaimer).toBe('Illustrative - verify on the official careers page');
    }
  });

  it('covers all 8 resource topic groups with verified official domains or null', () => {
    const topicsCovered = new Set(RESOURCES.map((r) => r.topic));
    for (const group of RESOURCE_TOPIC_GROUPS) {
      expect(topicsCovered.has(group)).toBe(true);
    }

    const allowedDomains = [
      'nptel.ac.in',
      'hdlbits.01xz.net',
      'chipverify.com',
      'riscv.org',
      'docs.amd.com',
      'edaplayground.com',
      'nand2tetris.org',
      'theopenroadproject.org',
      'accellera.org',
      'fpga4fun.com',
    ];

    for (const res of RESOURCES) {
      if (res.url !== null) {
        const hostname = new URL(res.url).hostname.replace(/^www\./, '');
        expect(allowedDomains.includes(hostname)).toBe(true);
      }
    }
  });

  it('covers Verilog, Digital Electronics, and COA interview questions', () => {
    const cats = new Set(INTERVIEW_QUESTIONS.map((q) => q.category));
    expect(cats.has('Verilog')).toBe(true);
    expect(cats.has('Digital Electronics')).toBe(true);
    expect(cats.has('COA')).toBe(true);
  });

  it('persists updated progress, theme, and project statuses through storage validation', () => {
    const seed = createSeedState();
    seed.theme = 'light';
    seed.completedTopicIds.push('rtl-p4-t1');
    seed.projectStatuses['riscv-single-cycle'] = 'Done';

    const restored = parseAndValidateState(JSON.stringify(seed));
    expect(restored?.theme).toBe('light');
    expect(restored?.completedTopicIds).toContain('rtl-p4-t1');
    expect(restored?.projectStatuses['riscv-single-cycle']).toBe('Done');
  });

  it('matches manual weighted calculation for Physical Design Engineer', () => {
    // PD weights: c:5, cpp:5, python:25, digitalElectronics:30, verilog:20, computerArchitecture:15
    const skills = {
      c: 2,
      cpp: 0,
      python: 4,
      digitalElectronics: 5,
      verilog: 3,
      computerArchitecture: 2,
    };
    // Manual: 5*(2/5) + 5*(0/5) + 25*(4/5) + 30*(5/5) + 20*(3/5) + 15*(2/5)
    // = 2 + 0 + 20 + 30 + 12 + 6 = 70%
    const res = analyzeSkillGap(skills, 'physical-design');
    expect(res.readinessPercentage).toBe(70);
  });
});

