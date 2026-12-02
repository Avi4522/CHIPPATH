import { CareerPrepGuide, InterviewArea, InterviewMcq } from '../types';
import { MCQ_PART_1 } from './mcqPart1';
import { MCQ_PART_2 } from './mcqPart2';

export interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export const INTERVIEW_AREAS: InterviewArea[] = [
  'Digital Electronics',
  'COA',
  'Verilog HDL',
  'SystemVerilog',
  'VLSI',
  'Embedded Systems',
  'Analog Electronics',
  'Communication Systems',
  'Programming',
  'Aptitude',
  'HR',
];

export const ALL_INTERVIEW_MCQS: InterviewMcq[] = [...MCQ_PART_1, ...MCQ_PART_2];

export const CAREER_PREP_GUIDES: CareerPrepGuide[] = [
  {
    id: 'prep-rtl',
    careerTitle: 'RTL Design',
    focusTopics: [
      'Blocking vs. non-blocking, latch-free FSM coding, and reset synchronizers',
      'Setup/hold equations, clock dividers (odd & even 50% duty), and edge detectors',
      'CDC 2-FF synchronizers, Gray-code Async FIFO depth calculation, and AXI valid/ready',
    ],
    roundStructure: [
      'Round 1: Digital logic + aptitude + Verilog coding online test',
      'Round 2: Live whiteboard RTL design (FSM, FIFO, arbiter) & timing puzzles',
      'Round 3: Project deep-dive (RISC-V / UART) + behavioral fit',
    ],
    proTips: [
      'Always draw the block diagram and wave timing before writing Verilog on a whiteboard.',
    ],
  },
  {
    id: 'prep-dv',
    careerTitle: 'Verification',
    focusTopics: [
      'SystemVerilog OOP (virtual methods, polymorphism, shallow vs. deep copy)',
      'Constrained randomization (rand/randc, solve-before, soft) & covergroups',
      'UVM phases, TLM analysis ports, scoreboards, and SVA (|-> vs |=>)',
    ],
    roundStructure: [
      'Round 1: Digital logic + C++/SV OOP + puzzle test',
      'Round 2: Constraint writing, SVA assertions & bug-hunting scenarios',
      'Round 3: UVM architecture walkthrough + Python/scripting discussion',
    ],
    proTips: [
      'Practice writing SystemVerilog constraints for arrays, unique values, and protocol bursts.',
    ],
  },
  {
    id: 'prep-pd',
    careerTitle: 'Physical Design',
    focusTopics: [
      'CMOS delay, Elmore RC, setup/hold slack with skew, jitter, and OCV/CRPR',
      'Floorplanning, power grid IR drop, CTS topologies, and routing congestion',
      'DRC, LVS, antenna fixes, and ECO timing fixes (VT swap, upsizing, buffering)',
    ],
    roundStructure: [
      'Round 1: Digital timing + CMOS VLSI + aptitude/scripting test',
      'Round 2: Numerical STA path analysis & PNR flow trade-offs',
      'Round 3: Tcl/Python automation + layout signoff debugging',
    ],
    proTips: [
      'Be fast at drawing launch/capture waveforms and computing setup/hold margins.',
    ],
  },
  {
    id: 'prep-emb',
    careerTitle: 'Embedded Systems',
    focusTopics: [
      'Embedded C: volatile, const, pointers, bit manipulation, struct padding, endianness',
      'Interrupt latency, DMA ring buffers, UART/SPI/I2C electrical & protocol timing',
      'FreeRTOS scheduling, priority inversion, stack sizing, and linker scripts',
    ],
    roundStructure: [
      'Round 1: C pointers/bitwise MCQs + aptitude + basic digital interfacing',
      'Round 2: Live C coding (ring buffer, bit count, register driver) + protocol debug',
      'Round 3: Hardware bring-up & RTOS architecture deep-dive',
    ],
    proTips: [
      'Practice writing bug-free C bit-manipulation and ring-buffer code without an IDE.',
    ],
  },
  {
    id: 'prep-hw',
    careerTitle: 'Hardware Design',
    focusTopics: [
      'RC/RLC transients, op-amp stability, voltage dividers, LDO vs. buck efficiency',
      'Pull-up/pull-down sizing, open-drain I2C, level shifting, and ESD protection',
      'PCB ground planes, decoupling placement, and oscilloscope/logic analyzer debug',
    ],
    roundStructure: [
      'Round 1: Analog/Digital circuit analysis & network theory test',
      'Round 2: Schematic review, power rail design & lab troubleshooting scenarios',
      'Round 3: PCB/Hardware prototype walkthrough + systems fit',
    ],
    proTips: [
      'Always verify decoupling capacitor values, return current paths, and thermal limits.',
    ],
  },
];

export const RESUME_CHECKLIST: ChecklistItem[] = [
  {
    id: 'res-chk-1',
    title: 'Single-page, reverse-chronological technical layout',
    detail: 'Keep formatting clean and ATS-friendly with Education, Skills, Projects, and Coursework.',
  },
  {
    id: 'res-chk-2',
    title: 'Quantified hardware/EC project bullets',
    detail: 'Include clock frequency, bit-width, LUT/gate count, verification coverage %, or power budget.',
  },
  {
    id: 'res-chk-3',
    title: 'Explicit HDL, EDA tool & programming proficiency',
    detail: 'Group Languages (C, C++, Python, Verilog), Tools (Vivado, KiCad, LTspice, OpenLane), and Protocols.',
  },
  {
    id: 'res-chk-4',
    title: 'Relevant EC/ECE core coursework listed cleanly',
    detail: 'Highlight Digital Electronics, COA, Analog Circuits, VLSI, Embedded Systems, and DSP.',
  },
  {
    id: 'res-chk-5',
    title: 'Verified GitHub repository links on every technical project',
    detail: 'Ensure repositories have a README, block diagram, simulation commands, and waveforms.',
  },
];

export const PORTFOLIO_CHECKLIST: ChecklistItem[] = [
  {
    id: 'port-chk-1',
    title: 'At least 1 foundational RTL/embedded repo with self-checking tests',
    detail: 'Example: parameterized ALU, UART, Async FIFO, or bare-metal SPI driver.',
  },
  {
    id: 'port-chk-2',
    title: 'Architecture diagram & state transition documentation',
    detail: 'Include clear block/FSM diagrams so reviewers grasp your design in 30 seconds.',
  },
  {
    id: 'port-chk-3',
    title: 'Waveform, schematic, or timing report screenshots',
    detail: 'Attach GTKWave captures, KiCad 3D/layout previews, or Vivado/OpenSTA slack summaries.',
  },
  {
    id: 'port-chk-4',
    title: '1 capstone system-level project (e.g., Pipelined RISC-V or FPGA DSP)',
    detail: 'Demonstrate end-to-end integration from specification to verification.',
  },
];
