import { CAREER_MAP } from '../data/careers';
import { SKILL_MAP } from '../data/skills';
import {
  CareerId,
  GeneratedRoadmap,
  SkillAnalysisItem,
  SkillGapResult,
  SkillRatings,
  SkillStatusLabel,
} from '../types';

export function getSkillGapStatus(currentLevel: number, requiredLevel: number): SkillStatusLabel {
  if (currentLevel <= 0) return 'Missing';
  if (currentLevel >= requiredLevel) return 'Strong';
  return 'Needs Improvement';
}

export function analyzeSkillGap(skills: SkillRatings, careerId: CareerId): SkillGapResult {
  const career = CAREER_MAP[careerId];
  const totalWeight = career.requiredSkills.reduce((sum, req) => sum + req.weight, 0);

  let weightedRatioSum = 0;
  const items: SkillAnalysisItem[] = career.requiredSkills.map((req) => {
    const skillDef = SKILL_MAP[req.skillId];
    const current = Math.min(5, Math.max(0, Number(skills[req.skillId] ?? 0)));
    const ratio = Math.min(current / req.requiredLevel, 1);
    const weightedContributionPct =
      totalWeight > 0 ? Number((((req.weight * ratio) / totalWeight) * 100).toFixed(1)) : 0;

    weightedRatioSum += req.weight * ratio;

    return {
      skillId: req.skillId,
      label: skillDef.label,
      category: skillDef.category,
      currentLevel: current,
      requiredLevel: req.requiredLevel,
      weight: req.weight,
      status: getSkillGapStatus(current, req.requiredLevel),
      weightedContributionPct,
    };
  });

  const readinessPercentage =
    totalWeight > 0 ? Math.round((weightedRatioSum / totalWeight) * 100) : 0;

  const strong = items.filter((i) => i.status === 'Strong');
  const needsImprovement = items.filter((i) => i.status === 'Needs Improvement');
  const missing = items.filter((i) => i.status === 'Missing');

  const prioritizedGaps = [...missing, ...needsImprovement].sort((a, b) => b.weight - a.weight);
  const recommendedNextActions: string[] = prioritizedGaps.slice(0, 4).map((gap) => {
    if (gap.status === 'Missing') {
      return `Start ${gap.label} from Fundamentals (0/${gap.requiredLevel} required, ${gap.weight}% career weight).`;
    }
    return `Advance ${gap.label} from ${gap.currentLevel}/5 to ${gap.requiredLevel}/5 (${gap.weight}% weight) using guided exercises and projects.`;
  });

  if (recommendedNextActions.length === 0) {
    recommendedNextActions.push(
      `You meet or exceed every required skill target for ${career.title}. Focus on Advanced Projects (Phase 6) and Interview Prep (Phase 7).`
    );
  }

  const calculationExplanation =
    `Readiness % = sum(weight × min(current / required, 1)) / sum(weight) × 100. ` +
    `For ${career.title}, each of the ${items.length} required skills contributes up to its assigned weight (total weight = ${totalWeight}%). ` +
    `Exceeding a required level caps that skill's contribution at 100% of its weight so strong skills never hide missing prerequisites.`;

  return {
    careerId,
    careerTitle: career.title,
    readinessPercentage,
    items,
    strong,
    needsImprovement,
    missing,
    recommendedNextActions,
    calculationExplanation,
  };
}

export function calculateRoadmapProgress(
  roadmap: GeneratedRoadmap,
  completedTopicIds: string[]
): { completedCount: number; totalCount: number; percentage: number } {
  const completedSet = new Set(completedTopicIds);
  const activeTopics = roadmap.phases.flatMap((phase) =>
    phase.topics.filter((t) => !t.skipped)
  );
  const totalCount = activeTopics.length;
  const completedCount = activeTopics.filter((topic) => completedSet.has(topic.id)).length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return { completedCount, totalCount, percentage };
}
