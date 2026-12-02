import { InterviewQuestion } from '../types';

export interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export const RESUME_CHECKLIST: ChecklistItem[] = [
  {
    id: 'res-chk-1',
    title: 'Single-page, reverse-chronological technical layout',
    detail: 'Keep formatting clean and ATS-friendly with clear Education, Skills, Projects, and Coursework sections.',
  },
  {
    id: 'res-chk-2',
    title: 'Quantified semiconductor project bullets',
    detail: 'Include clock frequency, bit-width, LUT/gate utilization, verification coverage %, or ISA instructions supported.',
  },
  {
    id: 'res-chk-3',
    title: 'Explicit HDL, EDA tool & scripting proficiency',
    detail: 'Separate HDLs (Verilog, SystemVerilog), Tools (Vivado, Icarus, GTKWave, OpenLane), and Languages (C, C++, Python, Tcl).',
  },
  {
    id: 'res-chk-4',
    title: 'Relevant ECE core coursework listed cleanly',
    detail: 'Highlight Digital Logic, Computer Architecture, CMOS VLSI, Analog Circuits, and Microcontrollers.',
  },
  {
    id: 'res-chk-5',
    title: 'Verified GitHub repository links on every hardware project',
    detail: 'Ensure repositories have a README, block diagram, simulation commands, and sample waveform screenshots.',
  },
];

export const PORTFOLIO_CHECKLIST: ChecklistItem[] = [
  {
    id: 'port-chk-1',
    title: 'At least 1 foundational RTL + self-checking testbench repo',
    detail: 'For example: parameterized ALU, UART, or synchronous/asynchronous FIFO with automated pass/fail checks.',
  },
  {
    id: 'port-chk-2',
    title: 'Architecture diagram & state transition documentation',
    detail: 'Draw clear datapath/FSM diagrams (SVG/Draw.io) so reviewers understand your hardware partitioning in 30 seconds.',
  },
  {
    id: 'port-chk-3',
    title: 'Waveform & synthesis / timing report screenshots',
    detail: 'Include annotated GTKWave/ILA captures and Vivado/OpenSTA utilization & slack summaries.',
  },
  {
    id: 'port-chk-4',
    title: '1 capstone system-level project (e.g., RISC-V core or FPGA DSP)',
    detail: 'Demonstrate end-to-end integration from specification and simulation to hardware or timing closure.',
  },
];

export const INTERVIEW_TOPICS = [
  {
    area: 'Digital Electronics & Timing',
    topics: [
      'Setup time, hold time, clock skew & max operating frequency (Fmax)',
      'Metastability, 2-FF synchronizers & MTBF',
      'Mealy vs. Moore FSMs, glitch avoidance & one-hot vs. binary encoding',
      'Async FIFO depth calculation & Gray-code pointers',
    ],
  },
  {
    area: 'Verilog & SystemVerilog',
    topics: [
      'Blocking (=) vs. non-blocking (<=) assignments & race conditions',
      'Latch inference in combinational always blocks & how to prevent it',
      'always_comb, always_ff, tasks vs. functions, generate loops',
      'Constrained randomization, interfaces, SVA & UVM phase flow',
    ],
  },
  {
    area: 'Computer Organization & Architecture',
    topics: [
      '5-stage RISC-V pipeline hazards (structural, data, control) & forwarding',
      'Cache mapping (direct, set-associative), write-back vs. write-through',
      'Virtual memory, TLB hit/miss flow & page faults',
      'Little-endian vs. big-endian, interrupts vs. exceptions',
    ],
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // Verilog
  {
    id: 'iq-ver-1',
    category: 'Verilog',
    difficulty: 'Beginner',
    question: 'Why should non-blocking assignments (<=) be used for sequential logic and blocking (=) for combinational logic?',
    answerHint:
      'Non-blocking assignments schedule RHS evaluation first and update LHS at the end of the active time step (NBA region), preventing simulation race conditions between chained flip-flops. Blocking assignments execute sequentially inside a procedural block, matching combinational evaluation order.',
    keyConcepts: ['Event Queue', 'Race Conditions', 'always_ff vs always_comb'],
  },
  {
    id: 'iq-ver-2',
    category: 'Verilog',
    difficulty: 'Beginner',
    question: 'How does an unintentional latch get inferred in Verilog, and why is it problematic in ASIC/FPGA design?',
    answerHint:
      'When an output signal in a combinational always @(*) block is not assigned on every control branch (e.g., missing else or default in case), synthesis infers a level-sensitive latch to hold the previous value. Latches complicate static timing analysis and are prone to glitches.',
    keyConcepts: ['Incomplete Case/If', 'Default Assignment', 'Synthesis'],
  },
  {
    id: 'iq-ver-3',
    category: 'Verilog',
    difficulty: 'Intermediate',
    question: 'What is the difference between a Verilog function and a task, and when is each synthesizable?',
    answerHint:
      'A function executes in zero simulation time, cannot contain timing controls (#, @, wait), and returns a single value—making pure combinational functions synthesizable. A task can consume simulation time and have multiple output/inout arguments, primarily used in testbenches.',
    keyConcepts: ['Zero-Time Execution', 'Testbench Reuse', 'Combinational Logic'],
  },
  {
    id: 'iq-ver-4',
    category: 'Verilog',
    difficulty: 'Advanced',
    question: 'Compare synchronous reset vs. asynchronous reset in flip-flop RTL. What is an asynchronous assert, synchronous deassert reset?',
    answerHint:
      'Synchronous reset is sampled only at clock edges (cleaner timing, needs active clock); asynchronous reset acts immediately regardless of clock (works without clock, needs recovery/removal check). A reset synchronizer asserts asynchronously and releases synchronously to prevent metastability.',
    keyConcepts: ['Reset Synchronizer', 'Recovery & Removal', 'Metastability'],
  },

  // Digital Electronics
  {
    id: 'iq-de-1',
    category: 'Digital Electronics',
    difficulty: 'Beginner',
    question: 'Derive the maximum clock frequency condition using setup time, clock-to-Q delay, combinational delay, and clock skew.',
    answerHint:
      'T_clk >= T_clk2q + T_comb_max + T_setup - T_skew (where T_skew = T_capture - T_launch). Hold time does NOT depend on clock period: T_clk2q + T_comb_min >= T_hold + T_skew.',
    keyConcepts: ['Setup Equation', 'Hold Equation', 'Clock Skew'],
  },
  {
    id: 'iq-de-2',
    category: 'Digital Electronics',
    difficulty: 'Intermediate',
    question: 'Why do we convert binary pointers to Gray code before passing them across clock domains in an async FIFO?',
    answerHint:
      'Adjacent Gray-code values differ by only 1 bit. If a multi-bit binary pointer transitions (e.g., 0111 -> 1000) near a destination clock edge, skew across bits can cause the synchronizer to sample an invalid intermediate value. Gray code limits synchronization uncertainty to at most +/- 1 count.',
    keyConcepts: ['CDC', 'Single-Bit Transition', 'Async FIFO'],
  },
  {
    id: 'iq-de-3',
    category: 'Digital Electronics',
    difficulty: 'Intermediate',
    question: 'Design a frequency divider by 3 with a 50% duty cycle. Explain the key trick.',
    answerHint:
      'Use a mod-3 counter triggered on posedge clk, plus a second flip-flop capturing the counter signal on negedge clk. OR-ing the posedge and negedge delayed waveforms stretches the high pulse by 0.5 clock cycle, producing 1.5 high / 1.5 low = 50% duty cycle.',
    keyConcepts: ['Odd Clock Divider', 'Dual-Edge Sampling', 'Duty Cycle'],
  },
  {
    id: 'iq-de-4',
    category: 'Digital Electronics',
    difficulty: 'Beginner',
    question: 'How do you implement any 2-input logic gate (AND, OR, NOT, XOR) using only 2:1 multiplexers?',
    answerHint:
      'Set select S = A. For AND(A,B): I0=0, I1=B. For OR(A,B): I0=B, I1=1. For NOT(A): I0=1, I1=0. For XOR(A,B): I0=B, I1=~B. This directly mirrors how FPGA LUTs implement arbitrary logic.',
    keyConcepts: ['Shannon Expansion', 'Universal Gate', 'FPGA LUT'],
  },

  // COA
  {
    id: 'iq-coa-1',
    category: 'COA',
    difficulty: 'Intermediate',
    question: 'In a 5-stage pipelined processor, which data hazards can be resolved by forwarding alone, and which still require a 1-cycle stall?',
    answerHint:
      'ALU-to-ALU (RAW) dependencies (EX/MEM -> EX and MEM/WB -> EX) are resolved by forwarding without stalling. A load-use hazard (LW followed immediately by a dependent ALU instruction) requires a 1-cycle stall (bubble) because the memory data is only available at the end of the MEM stage.',
    keyConcepts: ['RAW Hazard', 'EX-to-EX Forwarding', 'Load-Use Stall'],
  },
  {
    id: 'iq-coa-2',
    category: 'COA',
    difficulty: 'Intermediate',
    question: 'Explain how a 32-bit address is split into Tag, Index, and Block Offset for a 32 KB, 4-way set-associative cache with 64-byte blocks.',
    answerHint:
      'Block size = 64 B -> Offset = log2(64) = 6 bits. Number of sets = (32 KB) / (4 ways * 64 B) = 128 sets -> Index = log2(128) = 7 bits. Remaining bits = 32 - 7 - 6 = 19 bits for the Tag.',
    keyConcepts: ['Cache Geometry', 'Set Associativity', 'Address Breakdown'],
  },
  {
    id: 'iq-coa-3',
    category: 'COA',
    difficulty: 'Beginner',
    question: 'What is the difference between a hardware interrupt and a processor exception, and how does the pipeline handle them?',
    answerHint:
      'Exceptions (e.g., illegal instruction, page fault, division by zero) are synchronous events caused by the executing instruction itself, whereas interrupts (e.g., timer, UART RX) are asynchronous external events. For precise handling, instructions younger than the faulting PC are flushed and control jumps to the trap vector.',
    keyConcepts: ['Precise Exceptions', 'Trap Vector', 'Pipeline Flush'],
  },
  {
    id: 'iq-coa-4',
    category: 'COA',
    difficulty: 'Advanced',
    question: 'Why does a Translation Lookaside Buffer (TLB) sit in front of L1 cache, and what is VIPT (Virtually Indexed, Physically Tagged)?',
    answerHint:
      'Virtual memory translation via multi-level page tables is too slow for single-cycle L1 access, so the TLB caches recent VPN-to-PPN translations. VIPT indexes the L1 cache using virtual page offset bits in parallel with TLB lookup, then compares physical tags—hiding translation latency.',
    keyConcepts: ['Virtual Memory', 'TLB', 'VIPT Cache'],
  },
];

