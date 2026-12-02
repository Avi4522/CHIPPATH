import { CAREER_MAP, SKILL_KEYS, SKILL_LABELS } from '../data/careers';
import {
  CareerId,
  GeneratedRoadmap,
  SkillAnalysisItem,
  SkillGapResult,
  SkillRatings,
  SkillStatusLabel,
} from '../types';

export function getSkillStatus(score: number): SkillStatusLabel {
  if (score >= 4) return 'Completed';
  if (score >= 2) return 'Needs Improvement';
  return 'Missing';
}

export function analyzeSkillGap(skills: SkillRatings, careerId: CareerId): SkillGapResult {
  const career = CAREER_MAP[careerId];
  const totalWeight = SKILL_KEYS.reduce((sum, key) => sum + (career.skillWeights[key] ?? 0), 0);

  let weightedScoreSum = 0;
  const items: SkillAnalysisItem[] = SKILL_KEYS.map((key) => {
    const rawScore = Math.min(5, Math.max(0, Number(skills[key] ?? 0)));
    const weight = career.skillWeights[key] ?? 0;
    const normalized = rawScore / 5;
    const weightedContributionPct =
      totalWeight > 0 ? Number(((weight * normalized) / totalWeight * 100).toFixed(1)) : 0;

    weightedScoreSum += weight * normalized;

    return {
      key,
      label: SKILL_LABELS[key],
      score: rawScore,
      weight,
      status: getSkillStatus(rawScore),
      weightedContributionPct,
    };
  });

  const readinessPercentage =
    totalWeight > 0 ? Math.round((weightedScoreSum / totalWeight) * 100) : 0;

  const completed = items.filter((item) => item.status === 'Completed');
  const needsImprovement = items.filter((item) => item.status === 'Needs Improvement');
  const missing = items.filter((item) => item.status === 'Missing');

  const prioritizedGaps = [...missing, ...needsImprovement].sort((a, b) => b.weight - a.weight);

  const recommendedNextSteps: string[] = [];
  for (const gap of prioritizedGaps.slice(0, 3)) {
    if (gap.status === 'Missing') {
      recommendedNextSteps.push(
        `Build foundational fluency in ${gap.label} (weight ${gap.weight}% for ${career.shortTitle}) starting with Phase 1 resources.`
      );
    } else {
      recommendedNextSteps.push(
        `Raise ${gap.label} from ${gap.score}/5 to 4+/5 (weight ${gap.weight}%) through targeted practice and a ${career.shortTitle} project.`
      );
    }
  }

  if (recommendedNextSteps.length === 0) {
    recommendedNextSteps.push(
      `All core skill weights are at 4+/5 for ${career.title}. Focus on advanced projects and interview drills in Phases 5–6.`
    );
  }

  return {
    careerId,
    careerTitle: career.title,
    readinessPercentage,
    items,
    completed,
    needsImprovement,
    missing,
    recommendedNextSteps,
  };
}

export function calculateRoadmapProgress(
  roadmap: GeneratedRoadmap,
  completedTopicIds: string[]
): { completedCount: number; totalCount: number; percentage: number } {
  const completedSet = new Set(completedTopicIds);
  const activeTopics = roadmap.phases.flatMap((phase) => phase.topics);
  const totalCount = activeTopics.length;
  const completedCount = activeTopics.filter((topic) => completedSet.has(topic.id)).length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return { completedCount, totalCount, percentage };
}

