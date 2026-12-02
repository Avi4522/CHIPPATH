import { SkillCategory, SkillDefinition, SkillId, SkillRatings } from '../types';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'Electronics',
  'VLSI and Semiconductors',
  'Embedded Systems',
  'Communication and Signal Processing',
];

export const SKILLS: SkillDefinition[] = [
  // Programming
  { id: 'c', label: 'C', category: 'Programming' },
  { id: 'cpp', label: 'C++', category: 'Programming' },
  { id: 'python', label: 'Python', category: 'Programming' },
  { id: 'matlab', label: 'MATLAB', category: 'Programming' },
  { id: 'dsa', label: 'Data Structures and Algorithms', category: 'Programming' },

  // Electronics
  { id: 'basicElectronics', label: 'Basic Electronics', category: 'Electronics' },
  { id: 'analogElectronics', label: 'Analog Electronics', category: 'Electronics' },
  { id: 'digitalElectronics', label: 'Digital Electronics', category: 'Electronics' },
  { id: 'digitalLogicDesign', label: 'Digital Logic Design', category: 'Electronics' },
  { id: 'microprocessors', label: 'Microprocessors', category: 'Electronics' },
  { id: 'microcontrollers', label: 'Microcontrollers', category: 'Electronics' },

  // VLSI and Semiconductors
  { id: 'verilogHdl', label: 'Verilog HDL', category: 'VLSI and Semiconductors' },
  { id: 'systemVerilog', label: 'SystemVerilog', category: 'VLSI and Semiconductors' },
  { id: 'vhdl', label: 'VHDL', category: 'VLSI and Semiconductors' },
  { id: 'rtlDesign', label: 'RTL Design', category: 'VLSI and Semiconductors' },
  { id: 'cmosDesign', label: 'CMOS Design', category: 'VLSI and Semiconductors' },
  { id: 'fpgaDesign', label: 'FPGA Design', category: 'VLSI and Semiconductors' },
  { id: 'sta', label: 'Static Timing Analysis', category: 'VLSI and Semiconductors' },
  { id: 'designVerification', label: 'Design Verification', category: 'VLSI and Semiconductors' },

  // Embedded Systems
  { id: 'arduino', label: 'Arduino', category: 'Embedded Systems' },
  { id: 'esp32', label: 'ESP32', category: 'Embedded Systems' },
  { id: 'embeddedC', label: 'Embedded C', category: 'Embedded Systems' },
  { id: 'armMicrocontrollers', label: 'ARM Microcontrollers', category: 'Embedded Systems' },
  { id: 'iot', label: 'IoT', category: 'Embedded Systems' },

  // Communication and Signal Processing
  {
    id: 'analogCommunication',
    label: 'Analog Communication',
    category: 'Communication and Signal Processing',
  },
  {
    id: 'digitalCommunication',
    label: 'Digital Communication',
    category: 'Communication and Signal Processing',
  },
  {
    id: 'signalProcessing',
    label: 'Signal Processing',
    category: 'Communication and Signal Processing',
  },
  {
    id: 'matlabSimulation',
    label: 'MATLAB Simulation',
    category: 'Communication and Signal Processing',
  },
];

export const SKILL_MAP: Record<SkillId, SkillDefinition> = SKILLS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SkillId, SkillDefinition>
);

export const SKILL_RATING_LABELS: Record<number, string> = {
  0: 'No Knowledge',
  1: 'Beginner',
  2: 'Basic',
  3: 'Intermediate',
  4: 'Advanced',
  5: 'Expert',
};

export function createEmptySkillRatings(): SkillRatings {
  return SKILLS.reduce((acc, s) => {
    acc[s.id] = 0;
    return acc;
  }, {} as SkillRatings);
}
