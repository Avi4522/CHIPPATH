export type Branch = 'EC' | 'ECE';

export type AcademicYear = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';

export type KnowledgeLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillCategory =
  | 'Programming'
  | 'Electronics'
  | 'VLSI and Semiconductors'
  | 'Embedded Systems'
  | 'Communication and Signal Processing';

export type SkillId =
  | 'c'
  | 'cpp'
  | 'python'
  | 'matlab'
  | 'dsa'
  | 'basicElectronics'
  | 'analogElectronics'
  | 'digitalElectronics'
  | 'digitalLogicDesign'
  | 'microprocessors'
  | 'microcontrollers'
  | 'verilogHdl'
  | 'systemVerilog'
  | 'vhdl'
  | 'rtlDesign'
  | 'cmosDesign'
  | 'fpgaDesign'
  | 'sta'
  | 'designVerification'
  | 'arduino'
  | 'esp32'
  | 'embeddedC'
  | 'armMicrocontrollers'
  | 'iot'
  | 'analogCommunication'
  | 'digitalCommunication'
  | 'signalProcessing'
  | 'matlabSimulation';

export interface SkillDefinition {
  id: SkillId;
  label: string;
  category: SkillCategory;
}

export type SkillRatings = Record<SkillId, number>;

export interface CustomSkill {
  id: string;
  name: string;
  category: SkillCategory | 'Custom';
  rating: number;
}

export type CareerId =
  | 'rtl-design'
  | 'design-verification'
  | 'physical-design'
  | 'analog-design'
  | 'dft-engineer'
  | 'fpga-design'
  | 'semiconductor-device'
  | 'embedded-systems'
  | 'hardware-design'
  | 'pcb-design'
  | 'communication-engineering'
  | 'signal-processing'
  | 'iot-engineering'
  | 'robotics-automation';

export type CareerCategory =
  | 'VLSI & Silicon'
  | 'Embedded & Hardware'
  | 'Communication & DSP'
  | 'Automation & Systems';

export interface CareerRequiredSkill {
  skillId: SkillId;
  requiredLevel: 1 | 2 | 3 | 4 | 5;
  weight: number;
}

export interface CareerProfile {
  id: CareerId;
  title: string;
  shortTitle: string;
  roleTitle: string;
  category: CareerCategory;
  tagline: string;
  introduction: string;
  responsibilities: string[];
  requiredSkills: CareerRequiredSkill[];
  keySkillIds: SkillId[];
  recommendedSemesters: [number, number];
  recommendedLevels: KnowledgeLevel[];
  academicSubjects: string[];
  programmingLanguages: string[];
  industryTools: string[];
  recommendedProjectIds: string[];
  learningResourceIds: string[];
  internshipPreparation: string[];
  careerProgression: string[];
  keyTags: string[];
}

export interface CareerRecommendation {
  career: CareerProfile;
  matchScore: number;
  skillFitScore: number;
  interestScore: number;
  overlapScore: number;
  semesterLevelScore: number;
  isPrimaryGoal: boolean;
  reasons: string[];
}

export type LearningMethod =
  | 'Video Lectures'
  | 'Hands-On Projects'
  | 'Reading & Docs'
  | 'Mixed';

export type CourseBudgetPreference = 'Free Only' | 'Open to Paid';

export interface StudyPreferences {
  hoursPerDay: number;
  learningMethod: LearningMethod;
  targetTimelineWeeks: number;
  preferredLanguage: string;
  courseBudget: CourseBudgetPreference;
}

export interface StudentProfile {
  name: string;
  college: string;
  branch: Branch;
  semester: number;
  academicYear: AcademicYear;
  knowledgeLevel: KnowledgeLevel;
  skills: SkillRatings;
  selectedSkillIds: SkillId[];
  customSkills: CustomSkill[];
  justStarting: boolean;
  preferredCareer: CareerId;
  additionalInterests: CareerId[];
  customCareerTitle: string | null;
  studyPreferences: StudyPreferences;
  onboardingCompleted: boolean;
  isDemoProfile: boolean;
}

export type RoadmapPhaseTitle =
  | 'Fundamentals'
  | 'Core Electronics and Technical Subjects'
  | 'Programming and Industry Tools'
  | 'Specialization Skills'
  | 'Practical Projects'
  | 'Advanced Projects and Portfolio'
  | 'Internship and Interview Preparation';

export interface BaseRoadmapTopic {
  id: string;
  name: string;
  explanation: string;
  whyItMatters: string;
  prerequisites: string[];
  resources: string[];
  recommendedCourses: string[];
  practicalExercises: string[];
  miniProjects: string[];
  estimatedHours: number;
  mappedSkill: SkillId | null;
  core: boolean;
  recommendedSemesters: [number, number];
}

export interface BaseRoadmapPhase {
  id: string;
  phaseNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: RoadmapPhaseTitle;
  summary: string;
  topics: BaseRoadmapTopic[];
}

export interface CareerRoadmapTemplate {
  careerId: CareerId;
  phases: BaseRoadmapPhase[];
}

export type TopicStatusTag =
  | 'Priority (0-1)'
  | 'Standard'
  | 'Quick review'
  | 'Skipped (Mastered 5)';

export interface GeneratedRoadmapTopic extends BaseRoadmapTopic {
  adjustedHours: number;
  statusTag: TopicStatusTag;
  skipped: boolean;
  aheadOfSyllabus: boolean;
  prerequisiteCheck: boolean;
  reason: string;
}

export interface GeneratedRoadmapPhase {
  id: string;
  phaseNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: RoadmapPhaseTitle;
  summary: string;
  estimatedHours: number;
  topics: GeneratedRoadmapTopic[];
}

export interface RoadmapConfig {
  careerId: CareerId;
  skillLevel: KnowledgeLevel;
  hoursPerDay: number;
  targetWeeks: number;
  coreOnlyMode: boolean;
}

export interface RoadmapFeasibility {
  availableHours: number;
  requiredHours: number;
  coreOnlyHours: number;
  isFeasible: boolean;
  shortfallHours: number;
  assumptionNote: string;
}

export interface GeneratedRoadmap {
  config: RoadmapConfig;
  generatedAt: string;
  phases: GeneratedRoadmapPhase[];
  feasibility: RoadmapFeasibility;
  planReasoning: string;
}

export type CertificationPlatform =
  | 'NPTEL'
  | 'SWAYAM'
  | 'Coursera'
  | 'edX'
  | 'Udemy'
  | 'Cisco Networking Academy'
  | 'MATLAB Academy';

export interface CertificationCourse {
  id: string;
  title: string;
  platform: CertificationPlatform;
  specialization: CareerId;
  description: string;
  difficulty: KnowledgeLevel;
  duration: string | null;
  url: string | null;
  certificateInfo: string | null;
  isFreeFriendly: boolean;
}

export type ResourceCategory =
  | 'Basic Electronics'
  | 'Analog Electronics'
  | 'Digital Electronics'
  | 'Computer Organization and Architecture'
  | 'Digital Communication'
  | 'Signal Processing'
  | 'C and C++'
  | 'Data Structures'
  | 'Verilog HDL'
  | 'SystemVerilog'
  | 'VLSI Design'
  | 'CMOS Design'
  | 'FPGA Design'
  | 'Embedded Systems'
  | 'Microcontrollers';

export type ResourceType =
  | 'Video Lectures'
  | 'Free Course'
  | 'Reference Book'
  | 'Documentation'
  | 'Practice Platform'
  | 'Simulation Tool'
  | 'Official Software';

export interface LearningResource {
  id: string;
  name: string;
  category: ResourceCategory;
  resourceType: ResourceType;
  difficulty: KnowledgeLevel;
  description: string;
  url: string | null;
}

export type ProjectStatus = 'Not started' | 'In progress' | 'Completed';

export interface SemiconductorProject {
  id: string;
  title: string;
  problemStatement: string;
  overview: string;
  difficulty: KnowledgeLevel;
  requiredComponents: string[];
  technicalPrerequisites: string[];
  toolsAndSoftware: string[];
  implementationSteps: string[];
  expectedOutput: string;
  learningOutcomes: string[];
  githubReference: string | null;
  recommendedCareers: CareerId[];
  mappedSkills: SkillId[];
}

export interface ProjectTrackerEntry {
  status: ProjectStatus;
  saved: boolean;
  portfolioUrl: string;
}

export type InterviewArea =
  | 'Digital Electronics'
  | 'COA'
  | 'Verilog HDL'
  | 'SystemVerilog'
  | 'VLSI'
  | 'Embedded Systems'
  | 'Analog Electronics'
  | 'Communication Systems'
  | 'Programming'
  | 'Aptitude'
  | 'HR';

export interface InterviewMcq {
  id: string;
  area: InterviewArea;
  difficulty: KnowledgeLevel;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizProgressEntry {
  selectedAnswers: Record<string, number>;
  submitted: boolean;
  score: number;
  total: number;
}

export interface CareerPrepGuide {
  id: string;
  careerTitle: string;
  focusTopics: string[];
  roundStructure: string[];
  proTips: string[];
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

export interface WeeklyActivityPoint {
  week: string;
  hours: number;
  topicsCompleted: number;
}

export type SkillStatusLabel = 'Strong' | 'Needs Improvement' | 'Missing';

export interface SkillAnalysisItem {
  skillId: SkillId;
  label: string;
  category: SkillCategory;
  currentLevel: number;
  requiredLevel: number;
  weight: number;
  status: SkillStatusLabel;
  weightedContributionPct: number;
}

export interface SkillGapResult {
  careerId: CareerId;
  careerTitle: string;
  readinessPercentage: number;
  items: SkillAnalysisItem[];
  strong: SkillAnalysisItem[];
  needsImprovement: SkillAnalysisItem[];
  missing: SkillAnalysisItem[];
  recommendedNextActions: string[];
  calculationExplanation: string;
}

export interface AppState {
  version: number;
  reducedMotion: boolean;
  profile: StudentProfile;
  roadmapConfig: RoadmapConfig;
  generatedRoadmap: GeneratedRoadmap;
  completedTopicIds: string[];
  reviewAnywayTopicIds: string[];
  completedResourceIds: string[];
  savedResourceIds: string[];
  completedCourseIds: string[];
  savedCourseIds: string[];
  projectTrackers: Record<string, ProjectTrackerEntry>;
  quizProgress: Record<string, QuizProgressEntry>;
  resumeChecklistIds: string[];
  portfolioChecklistIds: string[];
  weeklyProgress: WeeklyActivityPoint[];
  lastActivityLabel: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
