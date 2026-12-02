import { CareerId, CareerRoadmapTemplate } from '../types';
import { SYSTEMS_ROADMAP_TEMPLATES } from './roadmapsSystems';
import { VLSI_ROADMAP_TEMPLATES } from './roadmapsVlsi';

export const ROADMAP_TEMPLATES: Record<CareerId, CareerRoadmapTemplate> = {
  ...VLSI_ROADMAP_TEMPLATES,
  ...SYSTEMS_ROADMAP_TEMPLATES,
} as Record<CareerId, CareerRoadmapTemplate>;
