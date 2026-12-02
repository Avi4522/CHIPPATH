import { CAREER_MAP, SKILL_KEYS, SKILL_LABELS } from '../data/careers';
import { ROADMAP_TEMPLATES } from '../data/roadmaps';
import {
  GeneratedRoadmap,
  GeneratedRoadmapPhase,
  GeneratedRoadmapTopic,
  RoadmapConfig,
  SkillKey,
  SkillRatings,
  TopicAdaptation,
} from '../types';

export function generateRoadmap(
  config: RoadmapConfig,
  skills: SkillRatings
): GeneratedRoadmap {
  const template = ROADMAP_TEMPLATES[config.careerId];
  const career = CAREER_MAP[config.careerId];

  const safeHoursPerDay = Math.min(12, Math.max(0.5, Number(config.hoursPerDay) || 2));
  const safeTargetWeeks = Math.min(52, Math.max(4, Math.round(Number(config.targetWeeks) || 12)));
  const targetBudgetHours = Math.round(safeHoursPerDay * 7 * safeTargetWeeks);

  const levelMultiplier =
    config.skillLevel === 'Beginner' ? 1.15 : config.skillLevel === 'Advanced' ? 0.85 : 1.0;

  let totalBaseHours = 0;
  let totalAdaptedHoursBeforeScale = 0;
  let skippedCount = 0;
  let shortenedCount = 0;
  let expandedCount = 0;

  const strongSkillsSet = new Set<SkillKey>();
  const weakSkillsSet = new Set<SkillKey>();

  for (const key of SKILL_KEYS) {
    const val = skills[key] ?? 0;
    if (val >= 4) strongSkillsSet.add(key);
    if (val <= 2) weakSkillsSet.add(key);
  }

  // First pass: apply rule-based skip / shorten / expand adjustments
  const draftPhases = template.phases.map((phase) => {
    const activeTopics: GeneratedRoadmapTopic[] = [];
    const skippedTopics: GeneratedRoadmapTopic[] = [];

    for (const topic of phase.topics) {
      totalBaseHours += topic.baseHours;
      const skillScore = topic.relatedSkill ? skills[topic.relatedSkill] ?? 0 : null;

      let adaptation: TopicAdaptation = 'Core';
      let skipped = false;
      let rawHours = topic.baseHours * levelMultiplier;

      if (skillScore !== null) {
        if (skillScore >= 4 && topic.tier === 'intro') {
          adaptation = 'Skipped (Mastered >= 4)';
          skipped = true;
          rawHours = 0;
          skippedCount += 1;
        } else if (skillScore >= 4) {
          adaptation = 'Shortened (Strong skill >= 4)';
          rawHours = topic.baseHours * 0.5;
          shortenedCount += 1;
        } else if (skillScore <= 2) {
          adaptation = 'Expanded (Focus area <= 2)';
          rawHours = topic.baseHours * 1.4 * levelMultiplier;
          expandedCount += 1;
        }
      }

      const roundedAdapted = skipped ? 0 : Math.max(2, Math.round(rawHours));
      totalAdaptedHoursBeforeScale += roundedAdapted;

      const generatedTopic: GeneratedRoadmapTopic = {
        ...topic,
        adjustedHours: roundedAdapted,
        adaptation,
        skipped,
      };

      if (skipped) {
        skippedTopics.push(generatedTopic);
      } else {
        activeTopics.push(generatedTopic);
      }
    }

    return {
      phase,
      activeTopics,
      skippedTopics,
    };
  });

  // Second pass: scale active phase durations to match hoursPerDay * 7 * targetWeeks
  const scalingFactor =
    totalAdaptedHoursBeforeScale > 0
      ? Number((targetBudgetHours / totalAdaptedHoursBeforeScale).toFixed(2))
      : 1;

  const weeklyHours = safeHoursPerDay * 7;

  const phases: GeneratedRoadmapPhase[] = draftPhases.map(({ phase, activeTopics, skippedTopics }) => {
    const scaledTopics = activeTopics.map((t) => ({
      ...t,
      adjustedHours: Math.max(1, Math.round(t.adjustedHours * scalingFactor)),
    }));

    const estimatedHours = scaledTopics.reduce((sum, t) => sum + t.adjustedHours, 0);
    const estimatedWeeks =
      weeklyHours > 0 ? Number((estimatedHours / weeklyHours).toFixed(1)) : 0;

    return {
      id: phase.id,
      phaseNumber: phase.phaseNumber,
      title: phase.title,
      summary: phase.summary,
      estimatedHours,
      estimatedWeeks,
      topics: scaledTopics,
      skippedTopics,
    };
  });

  const strongSkills = Array.from(strongSkillsSet);
  const weakSkills = Array.from(weakSkillsSet);

  const strongLabelList =
    strongSkills.length > 0
      ? strongSkills.map((k) => SKILL_LABELS[k]).join(', ')
      : 'None >= 4 yet';
  const weakLabelList =
    weakSkills.length > 0 ? weakSkills.map((k) => SKILL_LABELS[k]).join(', ') : 'None <= 2';

  const explanation =
    `Rule-based personalization (not an external AI model) for ${career.title} (${config.skillLevel}): ` +
    `Base curriculum = ${totalBaseHours} hrs. ` +
    `Skipped ${skippedCount} intro topic(s) and shortened ${shortenedCount} topic(s) for strong skills [${strongLabelList}] (score >= 4); ` +
    `expanded ${expandedCount} topic(s) for focus skills [${weakLabelList}] (score <= 2), yielding ${totalAdaptedHoursBeforeScale} adapted hrs. ` +
    `Scaled by ${scalingFactor}x to fit your study budget of ${safeHoursPerDay} hrs/day x 7 days x ${safeTargetWeeks} weeks = ${targetBudgetHours} hrs.`;

  return {
    config: {
      careerId: config.careerId,
      skillLevel: config.skillLevel,
      hoursPerDay: safeHoursPerDay,
      targetWeeks: safeTargetWeeks,
    },
    generatedAt: new Date().toISOString(),
    phases,
    summary: {
      totalBaseHours,
      totalAdaptedHours: totalAdaptedHoursBeforeScale,
      targetBudgetHours,
      scalingFactor,
      skippedCount,
      shortenedCount,
      expandedCount,
      strongSkills,
      weakSkills,
      explanation,
    },
  };
}

