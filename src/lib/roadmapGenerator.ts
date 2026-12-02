import { CAREER_MAP } from '../data/careers';
import { ROADMAP_TEMPLATES } from '../data/roadmaps';
import { SKILL_MAP } from '../data/skills';
import {
  GeneratedRoadmap,
  GeneratedRoadmapPhase,
  GeneratedRoadmapTopic,
  RoadmapConfig,
  SkillRatings,
  TopicStatusTag,
} from '../types';

export function generateRoadmap(
  config: RoadmapConfig,
  skills: SkillRatings,
  currentSemester = 5,
  reviewAnywayTopicIds: string[] = []
): GeneratedRoadmap {
  const template = ROADMAP_TEMPLATES[config.careerId];
  const career = CAREER_MAP[config.careerId];
  const reviewSet = new Set(reviewAnywayTopicIds);
  const careerRequiredSkillIds = new Set(career.requiredSkills.map((s) => s.skillId));

  const safeHoursPerDay = Math.min(12, Math.max(0.5, Number(config.hoursPerDay) || 2));
  const safeTargetWeeks = Math.min(52, Math.max(4, Math.round(Number(config.targetWeeks) || 12)));
  const safeSemester = Math.min(8, Math.max(1, Math.round(Number(currentSemester) || 5)));

  // Rule: Available hours = hours/day * 6 study days/week * weeks
  const availableHours = Math.round(safeHoursPerDay * 6 * safeTargetWeeks);

  let coreOnlyHours = 0;
  let totalRequiredHours = 0;

  const phases: GeneratedRoadmapPhase[] = template.phases.map((phase) => {
    const processed: GeneratedRoadmapTopic[] = [];

    for (const topic of phase.topics) {
      if (config.coreOnlyMode && !topic.core) {
        continue;
      }

      const mappedSkill = topic.mappedSkill;
      const rating = mappedSkill ? skills[mappedSkill] ?? 0 : null;
      const skillLabel = mappedSkill ? SKILL_MAP[mappedSkill].label : null;

      let statusTag: TopicStatusTag = 'Standard';
      let skipped = false;
      let adjustedHours = topic.estimatedHours;
      const reasons: string[] = [];

      if (rating !== null && skillLabel) {
        if (rating <= 1) {
          statusTag = 'Priority (0-1)';
          adjustedHours = Math.max(2, Math.round(topic.estimatedHours * 1.25));
          reasons.push(
            `${skillLabel} rated ${rating}/5 (0–1): allocated 1.25x hours (${adjustedHours}h) as priority.`
          );
        } else if (rating <= 3) {
          statusTag = 'Standard';
          adjustedHours = topic.estimatedHours;
          reasons.push(`${skillLabel} rated ${rating}/5 (2–3): standard ${adjustedHours}h allocation.`);
        } else if (rating === 4) {
          statusTag = 'Quick review';
          adjustedHours = Math.max(1, Math.round(topic.estimatedHours * 0.5));
          reasons.push(
            `${skillLabel} rated 4/5: marked "Quick review" with 0.5x hours (${adjustedHours}h).`
          );
        } else {
          // rating === 5
          statusTag = 'Skipped (Mastered 5)';
          if (reviewSet.has(topic.id)) {
            skipped = false;
            adjustedHours = Math.max(1, Math.round(topic.estimatedHours * 0.5));
            reasons.push(`${skillLabel} rated 5/5: restored via "Review anyway" (${adjustedHours}h).`);
          } else {
            skipped = true;
            adjustedHours = 0;
            reasons.push(`${skillLabel} rated 5/5: skipped automatically (click "Review anyway" to include).`);
          }
        }
      } else {
        reasons.push(`Core milestone for ${career.title} (${adjustedHours}h).`);
      }

      const aheadOfSyllabus = safeSemester < topic.recommendedSemesters[0];
      const prerequisiteCheck = safeSemester > topic.recommendedSemesters[1];

      if (aheadOfSyllabus) {
        reasons.push(
          `Typical for Sem ${topic.recommendedSemesters[0]}–${topic.recommendedSemesters[1]} (Ahead of your Sem ${safeSemester} syllabus).`
        );
      } else if (prerequisiteCheck && rating !== null && rating <= 2) {
        reasons.push(
          `Earlier-semester foundation (Sem ${topic.recommendedSemesters[0]}–${topic.recommendedSemesters[1]}): verify as prerequisite.`
        );
      }

      const isMissingCareerSkill =
        mappedSkill !== null && careerRequiredSkillIds.has(mappedSkill) && rating === 0;
      if (isMissingCareerSkill) {
        reasons.push(`Missing career-required skill (${skillLabel} = 0): prioritized earlier.`);
      }

      if (!skipped) {
        totalRequiredHours += adjustedHours;
        if (topic.core) {
          coreOnlyHours += adjustedHours;
        }
      }

      processed.push({
        ...topic,
        adjustedHours,
        statusTag,
        skipped,
        aheadOfSyllabus,
        prerequisiteCheck,
        reason: reasons.join(' '),
      });
    }

    // Order within phase:
    // 1) Missing required career skills & prerequisite checks earlier (when not ahead of syllabus)
    // 2) Standard / priority topics
    // 3) Topics "Ahead of your syllabus" ordered later
    // 4) Skipped topics at end
    const orderedTopics = [...processed].sort((a, b) => {
      if (a.skipped !== b.skipped) return a.skipped ? 1 : -1;
      if (a.aheadOfSyllabus !== b.aheadOfSyllabus) return a.aheadOfSyllabus ? 1 : -1;

      const aMissingReq =
        a.mappedSkill && careerRequiredSkillIds.has(a.mappedSkill) && (skills[a.mappedSkill] ?? 0) === 0
          ? 0
          : 1;
      const bMissingReq =
        b.mappedSkill && careerRequiredSkillIds.has(b.mappedSkill) && (skills[b.mappedSkill] ?? 0) === 0
          ? 0
          : 1;
      if (aMissingReq !== bMissingReq) return aMissingReq - bMissingReq;

      if (a.prerequisiteCheck !== b.prerequisiteCheck) return a.prerequisiteCheck ? -1 : 1;
      return 0;
    });

    const estimatedHours = orderedTopics.reduce((sum, t) => sum + t.adjustedHours, 0);

    return {
      id: phase.id,
      phaseNumber: phase.phaseNumber,
      title: phase.title,
      summary: phase.summary,
      estimatedHours,
      topics: orderedTopics,
    };
  });

  // Also compute coreOnlyHours cleanly even if coreOnlyMode is false
  if (config.coreOnlyMode) {
    coreOnlyHours = totalRequiredHours;
  }

  const isFeasible = totalRequiredHours <= availableHours;
  const shortfallHours = Math.max(0, totalRequiredHours - availableHours);

  const assumptionNote = `Available hours = ${safeHoursPerDay} hrs/day × 6 study days/week × ${safeTargetWeeks} weeks = ${availableHours} hrs.`;
  const planReasoning =
    `Deterministic rule-based plan for ${career.title} (Sem ${safeSemester}, ${config.skillLevel}` +
    `${config.coreOnlyMode ? ', Core Topics Only' : ''}). ` +
    `${assumptionNote} Required study hours = ${totalRequiredHours} hrs` +
    `${isFeasible ? ' (fits comfortably within your timeline).' : ` (exceeds budget by ${shortfallHours} hrs).'`} ` +
    `Skills rated 0–1 receive 1.25x hours, 2–3 standard hours, 4 receive 0.5x quick review, and 5 are skipped with a "Review anyway" option.`;

  return {
    config: {
      careerId: config.careerId,
      skillLevel: config.skillLevel,
      hoursPerDay: safeHoursPerDay,
      targetWeeks: safeTargetWeeks,
      coreOnlyMode: config.coreOnlyMode,
    },
    generatedAt: new Date().toISOString(),
    phases,
    feasibility: {
      availableHours,
      requiredHours: totalRequiredHours,
      coreOnlyHours,
      isFeasible,
      shortfallHours,
      assumptionNote,
    },
    planReasoning,
  };
}
