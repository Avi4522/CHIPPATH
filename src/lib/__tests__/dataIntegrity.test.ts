import { describe, expect, it } from 'vitest';
import { CAREERS } from '../../data/careers';
import { CERTIFICATIONS } from '../../data/certifications';
import { COMPANIES } from '../../data/companies';
import { ALL_INTERVIEW_MCQS, CAREER_PREP_GUIDES, INTERVIEW_AREAS } from '../../data/interviewQuestions';
import { PROJECTS } from '../../data/projects';
import { RESOURCE_CATEGORIES, RESOURCES } from '../../data/resources';
import { ROADMAP_TEMPLATES } from '../../data/roadmaps';
import { SKILL_CATEGORIES, SKILLS } from '../../data/skills';

describe('CHIPPATH V2 Data Integrity', () => {
  it('defines 28 skills across all 5 categories', () => {
    expect(SKILL_CATEGORIES).toHaveLength(5);
    expect(SKILLS).toHaveLength(28);
  });

  it('defines all 14 required specializations with 100% skill weights', () => {
    expect(CAREERS).toHaveLength(14);
    for (const career of CAREERS) {
      const weightSum = career.requiredSkills.reduce((sum, req) => sum + req.weight, 0);
      expect(weightSum).toBe(100);
      expect(ROADMAP_TEMPLATES[career.id].phases).toHaveLength(7);
    }
  });

  it('defines >= 4 resources for every one of the 15 resource categories', () => {
    expect(RESOURCE_CATEGORIES).toHaveLength(15);
    for (const category of RESOURCE_CATEGORIES) {
      const count = RESOURCES.filter((r) => r.category === category).length;
      expect(count).toBeGreaterThanOrEqual(4);
    }
  });

  it('only links verified official domains or null in resources and certifications', () => {
    const allowedDomains = [
      'nptel.ac.in',
      'swayam.gov.in',
      'coursera.org',
      'edx.org',
      'udemy.com',
      'netacad.com',
      'matlabacademy.mathworks.com',
      'mathworks.com',
      'allaboutcircuits.com',
      'kicad.org',
      'analog.com',
      'ti.com',
      'ngspice.sourceforge.io',
      'nand2tetris.org',
      'electronics-tutorials.ws',
      'riscv.org',
      'ocw.mit.edu',
      'en.cppreference.com',
      'gcc.gnu.org',
      'freecodecamp.org',
      'geeksforgeeks.org',
      'hdlbits.01xz.net',
      'chipverify.com',
      'veripool.org',
      'edaplayground.com',
      'accellera.org',
      'theopenroadproject.org',
      'klayout.de',
      'docs.amd.com',
      'fpga4fun.com',
      'intel.com',
      'freertos.org',
      'docs.espressif.com',
      'developer.arm.com',
      'docs.arduino.cc',
    ];

    for (const item of [...RESOURCES, ...CERTIFICATIONS]) {
      if (item.url !== null) {
        const host = new URL(item.url).hostname.replace(/^www\./, '');
        expect(allowedDomains).toContain(host);
      }
    }
  });

  it('includes all 17 Beginner/Intermediate/Advanced hardware projects', () => {
    expect(PROJECTS).toHaveLength(17);
    const titles = PROJECTS.map((p) => p.title);
    expect(titles).toContain('Logic Gate Projects');
    expect(titles).toContain('UART Communication System');
    expect(titles).toContain('5-Stage Pipelined RISC-V Processor');
    expect(titles).toContain('AXI4-Lite Interface Design');
    expect(titles).toContain('SRAM Controller');
  });

  it('provides >= 10 MCQs in every one of the 11 interview areas plus 5 career prep guides', () => {
    expect(INTERVIEW_AREAS).toHaveLength(11);
    for (const area of INTERVIEW_AREAS) {
      const questions = ALL_INTERVIEW_MCQS.filter((q) => q.area === area);
      expect(questions.length).toBeGreaterThanOrEqual(10);
    }
    expect(CAREER_PREP_GUIDES).toHaveLength(5);
    for (const c of COMPANIES) {
      expect(c.disclaimer).toBe('Illustrative - verify on the official careers page');
    }
  });
});
