export type Branch = 'ECE' | 'Electrical' | 'Computer Engineering' | 'Other';

export type KnowledgeLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ThemeMode = 'dark' | 'light';

export type SkillKey =
  | 'c'
  | 'cpp'
  | 'python'
  | 'digitalElectronics'
  | 'verilog'
  | 'computerArchitecture';

export type SkillRatings = Record<SkillKey, number>;

export type CareerId =
  | 'rtl-design'
  | 'design-verification'
  | 'physical-design'
  | 'analog-design'
  | 'dft-engineer'
  | 'fpga-design'
  | 'semiconductor-device'
  | 'embedded-systems';

export type CareerCategory =
  | 'Front-End Digital'
  | 'Back-End & Silicon'
  | 'Analog & Device'
  | 'Systems & Hardware';

export interface CareerProfile {
  id: CareerId;
  title: string;
  shortTitle: string;
  category: CareerCategory;
  tagline: string;
  overview: string;
  skillWeights: Record<SkillKey, number>;
  requiredTechnicalSkills: string[];
  requiredSubjects: string[];
  recommendedTools: string[];
  recommendedProjectIds: string[];
  learningSequence: string[];
  careerOpportunities: string[];
  typicalRoles: string[];
  keyTags: string[];
}

export type RoadmapPhaseTitle =
  | 'Fundamentals'
  | 'Core Technical Subjects'
  | 'Programming and Tools'
  | 'Advanced Technical Skills'
  | 'Practical Projects'
  | 'Internship and Interview Preparation';

export interface BaseRoadmapTopic {
  id: string;
  title: string;
  learningObjective: string;
  relatedSkill: SkillKey | null;
  tier: 'intro' | 'core' | 'advanced';
  baseHours: number;
  recommendedResourceIds: string[];
}

export interface BaseRoadmapPhase {
  id: string;
  phaseNumber: 1 | 2 | 3 | 4 | 5 | 6;
  title: RoadmapPhaseTitle;
  summary: string;
  topics: BaseRoadmapTopic[];
}

export interface CareerRoadmapTemplate {
  careerId: CareerId;
  phases: BaseRoadmapPhase[];
}

export type TopicAdaptation =
  | 'Core'
  | 'Shortened (Strong skill >= 4)'
  | 'Expanded (Focus area <= 2)'
  | 'Skipped (Mastered >= 4)';

export interface GeneratedRoadmapTopic extends BaseRoadmapTopic {
  adjustedHours: number;
  adaptation: TopicAdaptation;
  skipped: boolean;
}

export interface GeneratedRoadmapPhase {
  id: string;
  phaseNumber: 1 | 2 | 3 | 4 | 5 | 6;
  title: RoadmapPhaseTitle;
  summary: string;
  estimatedHours: number;
  estimatedWeeks: number;
  topics: GeneratedRoadmapTopic[];
  skippedTopics: GeneratedRoadmapTopic[];
}

export interface RoadmapConfig {
  careerId: CareerId;
  skillLevel: KnowledgeLevel;
  hoursPerDay: number;
  targetWeeks: number;
}

export interface RoadmapPlanSummary {
  totalBaseHours: number;
  totalAdaptedHours: number;
  targetBudgetHours: number;
  scalingFactor: number;
  skippedCount: number;
  shortenedCount: number;
  expandedCount: number;
  strongSkills: SkillKey[];
  weakSkills: SkillKey[];
  explanation: string;
}

export interface GeneratedRoadmap {
  config: RoadmapConfig;
  generatedAt: string;
  phases: GeneratedRoadmapPhase[];
  summary: RoadmapPlanSummary;
}

export type ResourceTopicGroup =
  | 'Digital Electronics'
  | 'Computer Organization and Architecture'
  | 'Verilog HDL'
  | 'SystemVerilog'
  | 'CMOS and VLSI Design'
  | 'Static Timing Analysis'
  | 'Design Verification'
  | 'FPGA Design';

export type ResourceSourceType =
  | 'NPTEL'
  | 'Free Course'
  | 'YouTube Channel'
  | 'Official Docs'
  | 'Book'
  | 'Practice Platform';

export interface LearningResource {
  id: string;
  name: string;
  topic: ResourceTopicGroup;
  sourceType: ResourceSourceType;
  level: KnowledgeLevel;
  description: string;
  url: string | null;
  searchHint?: string;
}

export type ProjectStatus = 'Not started' | 'In progress' | 'Done';

export interface SemiconductorProject {
  id: string;
  title: string;
  description: string;
  difficulty: KnowledgeLevel;
  requiredSkills: string[];
  skillKeys: SkillKey[];
  toolsRequired: string[];
  expectedOutcome: string;
  recommendedCareers: CareerId[];
}

export interface SemiconductorCompany {
  id: string;
  name: string;
  focusAreas: string[];
  typicalEceRoles: string[];
  headquartersNote: string;
  officialCareersDomain: string;
  disclaimer: 'Illustrative - verify on the official careers page';
}

export type InterviewCategory = 'Verilog' | 'Digital Electronics' | 'COA';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  difficulty: KnowledgeLevel;
  question: string;
  answerHint: string;
  keyConcepts: string[];
}

export interface WeeklyActivityPoint {
  week: string;
  hours: number;
  topicsCompleted: number;
}

export interface StudentProfile {
  name: string;
  branch: Branch;
  semester: number;
  knowledgeLevel: KnowledgeLevel;
  skills: SkillRatings;
  preferredCareer: CareerId;
  onboardingCompleted: boolean;
}

export interface AppState {
  version: number;
  theme: ThemeMode;
  profile: StudentProfile;
  roadmapConfig: RoadmapConfig;
  generatedRoadmap: GeneratedRoadmap;
  completedTopicIds: string[];
  completedResourceIds: string[];
  projectStatuses: Record<string, ProjectStatus>;
  resumeChecklistIds: string[];
  portfolioChecklistIds: string[];
  weeklyProgress: WeeklyActivityPoint[];
  lastActivityLabel: string;
}

export type SkillStatusLabel = 'Completed' | 'Needs Improvement' | 'Missing';

export interface SkillAnalysisItem {
  key: SkillKey;
  label: string;
  score: number;
  weight: number;
  status: SkillStatusLabel;
  weightedContributionPct: number;
}

export interface SkillGapResult {
  careerId: CareerId;
  careerTitle: string;
  readinessPercentage: number;
  items: SkillAnalysisItem[];
  completed: SkillAnalysisItem[];
  needsImprovement: SkillAnalysisItem[];
  missing: SkillAnalysisItem[];
  recommendedNextSteps: string[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

