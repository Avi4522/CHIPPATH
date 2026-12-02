import { CAREERS } from '../data/careers';
import { SKILL_MAP } from '../data/skills';
import { analyzeSkillGap } from './scoring';
import { CareerRecommendation, StudentProfile } from '../types';

export function scoreCareerForStudent(
  profile: StudentProfile,
  career: (typeof CAREERS)[number]
): CareerRecommendation {
  // 1. 40% Skill Fit (career's weighted readiness 0..100)
  const gap = analyzeSkillGap(profile.skills, career.id);
  const skillFitScore = Number(((gap.readinessPercentage / 100) * 40).toFixed(2));

  // 2. 25% Interest Match (primary goal = 25, additional interest = 15, none = 0)
  const isPrimaryGoal = profile.preferredCareer === career.id;
  const isAdditionalInterest = profile.additionalInterests.includes(career.id);
  const interestScore = isPrimaryGoal ? 25 : isAdditionalInterest ? 15 : 0;

  // 3. 20% Key-Skill Overlap (share of career's key skills rated >= 2)
  const keySkillsTotal = career.keySkillIds.length;
  const matchedKeySkills = career.keySkillIds.filter(
    (skillId) => (profile.skills[skillId] ?? 0) >= 2
  );
  const overlapRatio = keySkillsTotal > 0 ? matchedKeySkills.length / keySkillsTotal : 0;
  const overlapScore = Number((overlapRatio * 20).toFixed(2));

  // 4. 15% Semester & Knowledge Level Fit
  const [minSem, maxSem] = career.recommendedSemesters;
  let semesterPoints = 10;
  if (profile.semester < minSem) {
    semesterPoints = Math.max(2, 10 - (minSem - profile.semester) * 2.5);
  } else if (profile.semester > maxSem) {
    semesterPoints = Math.max(4, 10 - (profile.semester - maxSem) * 2);
  }
  const levelPoints = career.recommendedLevels.includes(profile.knowledgeLevel) ? 5 : 2;
  const semesterLevelScore = Number((semesterPoints + levelPoints).toFixed(2));

  const matchScore = Math.min(
    100,
    Math.round(skillFitScore + interestScore + overlapScore + semesterLevelScore)
  );

  // Build deterministic, input-grounded reasons
  const reasons: string[] = [];
  const ratedStrongOrBasic = career.requiredSkills
    .map((req) => ({
      label: SKILL_MAP[req.skillId].label,
      score: profile.skills[req.skillId] ?? 0,
      weight: req.weight,
    }))
    .filter((s) => s.score >= 2)
    .sort((a, b) => b.score * b.weight - a.score * a.weight);

  if (ratedStrongOrBasic.length > 0) {
    const topSkillsText = ratedStrongOrBasic
      .slice(0, 2)
      .map((s) => `${s.label} (${s.score}/5)`)
      .join(' and ');
    if (isPrimaryGoal) {
      reasons.push(
        `${career.title} is recommended because you rated ${topSkillsText} and selected it as your primary career goal.`
      );
    } else if (isAdditionalInterest) {
      reasons.push(
        `${career.title} fits your profile because you rated ${topSkillsText} and added it to your interests.`
      );
    } else {
      reasons.push(
        `${career.title} aligns with your ratings in ${topSkillsText} (${gap.readinessPercentage}% skill readiness).`
      );
    }
  } else {
    if (isPrimaryGoal) {
      reasons.push(
        `${career.title} is your selected primary goal; ${career.recommendedSemesters[0]}–${career.recommendedSemesters[1]} semester foundation tracks will build your core skills from scratch.`
      );
    } else {
      reasons.push(
        `${career.title} matches your Semester ${profile.semester} (${profile.knowledgeLevel}) starting range as an exploratory track.`
      );
    }
  }

  reasons.push(
    `Key-skill overlap: ${matchedKeySkills.length}/${keySkillsTotal} core skills rated ≥ 2; Semester ${profile.semester} & ${profile.knowledgeLevel} fit = ${semesterLevelScore}/15.`
  );

  return {
    career,
    matchScore,
    skillFitScore,
    interestScore,
    overlapScore,
    semesterLevelScore,
    isPrimaryGoal,
    reasons,
  };
}

export function recommendCareers(profile: StudentProfile): {
  ranked: CareerRecommendation[];
  primaryFirstList: CareerRecommendation[];
  higherScoringAlternative: CareerRecommendation | null;
} {
  const scored = CAREERS.map((career) => scoreCareerForStudent(profile, career));

  // Deterministic sort: matchScore desc -> primary goal first -> alphabetical title
  const ranked = [...scored].sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    if (a.isPrimaryGoal !== b.isPrimaryGoal) return a.isPrimaryGoal ? -1 : 1;
    return a.career.title.localeCompare(b.career.title);
  });

  const primary = ranked.find((r) => r.isPrimaryGoal) ?? ranked[0];
  const primaryFirstList = [primary, ...ranked.filter((r) => r.career.id !== primary.career.id)];

  const top = ranked[0];
  const higherScoringAlternative =
    top && !top.isPrimaryGoal && top.matchScore > primary.matchScore ? top : null;

  return {
    ranked,
    primaryFirstList,
    higherScoringAlternative,
  };
}
