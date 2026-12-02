import { LearningResource, ResourceTopicGroup } from '../types';

export const RESOURCE_TOPIC_GROUPS: ResourceTopicGroup[] = [
  'Digital Electronics',
  'Computer Organization and Architecture',
  'Verilog HDL',
  'SystemVerilog',
  'CMOS and VLSI Design',
  'Static Timing Analysis',
  'Design Verification',
  'FPGA Design',
];

export const RESOURCES: LearningResource[] = [
  // Digital Electronics
  {
    id: 'res-de-nptel',
    name: 'NPTEL Digital Electronic Circuits',
    topic: 'Digital Electronics',
    sourceType: 'NPTEL',
    level: 'Beginner',
    description:
      'Foundational university lecture series covering Boolean algebra, Karnaugh maps, combinational circuits, flip-flops, counters, and FSM synthesis.',
    url: 'https://nptel.ac.in',
  },
  {
    id: 'res-de-morris-mano',
    name: 'Digital Design — M. Morris Mano & Michael D. Ciletti',
    topic: 'Digital Electronics',
    sourceType: 'Book',
    level: 'Beginner',
    description:
      'Classic undergraduate textbook bridging gate-level logic minimization, synchronous sequential circuits, and introductory Verilog.',
    url: null,
    searchHint: 'Search this on the official publisher site or university library',
  },
  {
    id: 'res-de-neso',
    name: 'Neso Academy — Digital Electronics Playlist',
    topic: 'Digital Electronics',
    sourceType: 'YouTube Channel',
    level: 'Beginner',
    description:
      'Concise problem-solving videos on number systems, multiplexers, latches vs. flip-flops, and state machine minimization.',
    url: null,
    searchHint: 'Search this on the official YouTube channel',
  },
  {
    id: 'res-de-nand2tetris',
    name: 'Nand2Tetris (From Nand to Tetris)',
    topic: 'Digital Electronics',
    sourceType: 'Free Course',
    level: 'Beginner',
    description:
      'Hands-on hardware-to-software curriculum starting from elementary NAND gates up to an ALU, RAM, and a working computer.',
    url: 'https://www.nand2tetris.org',
  },

  // Computer Organization and Architecture
  {
    id: 'res-coa-patterson',
    name: 'Computer Organization and Design (RISC-V Edition) — Patterson & Hennessy',
    topic: 'Computer Organization and Architecture',
    sourceType: 'Book',
    level: 'Intermediate',
    description:
      'Industry-standard reference on RISC-V ISA, datapath & control, 5-stage pipelining, hazards, caches, and virtual memory.',
    url: null,
    searchHint: 'Search this on the official publisher site',
  },
  {
    id: 'res-coa-riscv',
    name: 'RISC-V International Specifications & ISA Manuals',
    topic: 'Computer Organization and Architecture',
    sourceType: 'Official Docs',
    level: 'Intermediate',
    description:
      'Official unprivileged and privileged RISC-V ISA specifications for implementing single-cycle and pipelined cores.',
    url: 'https://riscv.org',
  },
  {
    id: 'res-coa-nptel',
    name: 'NPTEL Computer Organization and Architecture',
    topic: 'Computer Organization and Architecture',
    sourceType: 'NPTEL',
    level: 'Intermediate',
    description:
      'Structured IIT lectures on instruction sets, microprogramming, pipeline hazards, branch prediction, and memory hierarchy.',
    url: 'https://nptel.ac.in',
  },
  {
    id: 'res-coa-onur',
    name: 'ETH Zurich Digital Design & Computer Architecture (Prof. Onur Mutlu)',
    topic: 'Computer Organization and Architecture',
    sourceType: 'YouTube Channel',
    level: 'Advanced',
    description:
      'Deep architectural lectures covering out-of-order execution, cache coherence, DRAM internals, and hardware security.',
    url: null,
    searchHint: 'Search this on the official ETH Zurich / YouTube channel',
  },

  // Verilog HDL
  {
    id: 'res-ver-hdlbits',
    name: 'HDLBits — Verilog Practice Platform',
    topic: 'Verilog HDL',
    sourceType: 'Practice Platform',
    level: 'Beginner',
    description:
      'Interactive browser-based Verilog problem sets ranging from basic gates and vectors to complex FSMs and verification testbenches.',
    url: 'https://hdlbits.01xz.net',
  },
  {
    id: 'res-ver-chipverify',
    name: 'ChipVerify — Verilog & RTL Tutorials',
    topic: 'Verilog HDL',
    sourceType: 'Free Course',
    level: 'Intermediate',
    description:
      'Clear syntax guides and worked waveform examples on blocking vs. non-blocking assignments, generate blocks, and synthesis rules.',
    url: 'https://www.chipverify.com',
  },
  {
    id: 'res-ver-nptel',
    name: 'NPTEL Hardware Modeling using Verilog',
    topic: 'Verilog HDL',
    sourceType: 'NPTEL',
    level: 'Intermediate',
    description:
      'Comprehensive NPTEL course covering behavioral modeling, datapath-controller partitioning, and synthesizable RTL practices.',
    url: 'https://nptel.ac.in',
  },
  {
    id: 'res-ver-palnitkar',
    name: 'Verilog HDL: A Guide to Digital Design and Synthesis — Samir Palnitkar',
    topic: 'Verilog HDL',
    sourceType: 'Book',
    level: 'Beginner',
    description:
      'Foundational guide to Verilog constructs, race conditions, timing controls, and logic synthesis concepts.',
    url: null,
    searchHint: 'Search this on the official publisher site',
  },

  // SystemVerilog
  {
    id: 'res-sv-chipverify',
    name: 'ChipVerify — SystemVerilog Guide',
    topic: 'SystemVerilog',
    sourceType: 'Free Course',
    level: 'Intermediate',
    description:
      'Structured tutorials covering SystemVerilog data types, logic/always_ff, interfaces, classes, randomization, and assertions.',
    url: 'https://www.chipverify.com',
  },
  {
    id: 'res-sv-edaplayground',
    name: 'EDA Playground — Online SystemVerilog Simulator',
    topic: 'SystemVerilog',
    sourceType: 'Practice Platform',
    level: 'Intermediate',
    description:
      'Zero-setup browser sandbox to compile and simulate Verilog, SystemVerilog, and UVM testbenches with waveform viewing.',
    url: 'https://www.edaplayground.com',
  },
  {
    id: 'res-sv-sutherland',
    name: 'RTL Modeling with SystemVerilog for Simulation and Synthesis — Stuart Sutherland',
    topic: 'SystemVerilog',
    sourceType: 'Book',
    level: 'Advanced',
    description:
      'Authoritative reference on always_comb/always_ff/always_latch, enum FSMs, interfaces, and avoiding simulation-synthesis mismatches.',
    url: null,
    searchHint: 'Search this on the official publisher site',
  },

  // CMOS and VLSI Design
  {
    id: 'res-vlsi-weste',
    name: 'CMOS VLSI Design: A Circuits and Systems Perspective — Weste & Harris',
    topic: 'CMOS and VLSI Design',
    sourceType: 'Book',
    level: 'Intermediate',
    description:
      'Standard reference on CMOS transistor theory, logical effort, delay modeling, power dissipation, SRAM, and interconnect.',
    url: null,
    searchHint: 'Search this on the official publisher site',
  },
  {
    id: 'res-vlsi-nptel',
    name: 'NPTEL CMOS Digital VLSI Design',
    topic: 'CMOS and VLSI Design',
    sourceType: 'NPTEL',
    level: 'Intermediate',
    description:
      'In-depth IIT lecture series on MOSFET I-V characteristics, static/dynamic logic families, stick diagrams, and physical layout.',
    url: 'https://nptel.ac.in',
  },
  {
    id: 'res-vlsi-razavi',
    name: 'Design of Analog CMOS Integrated Circuits — Behzad Razavi',
    topic: 'CMOS and VLSI Design',
    sourceType: 'Book',
    level: 'Advanced',
    description:
      'Essential analog IC design textbook covering single-stage amplifiers, current mirrors, differential pairs, stability, and noise.',
    url: null,
    searchHint: 'Search this on the official publisher site',
  },

  // Static Timing Analysis
  {
    id: 'res-sta-bhasker',
    name: 'Static Timing Analysis for Nanometer Designs — J. Bhasker & Rakesh Chadha',
    topic: 'Static Timing Analysis',
    sourceType: 'Book',
    level: 'Advanced',
    description:
      'Detailed coverage of setup/hold checks, SDC constraints, false paths, multicycle paths, crosstalk, and OCV derates.',
    url: null,
    searchHint: 'Search this on the official publisher site',
  },
  {
    id: 'res-sta-nptel',
    name: 'NPTEL VLSI Physical Design & Timing Closure',
    topic: 'Static Timing Analysis',
    sourceType: 'NPTEL',
    level: 'Intermediate',
    description:
      'Covers partitioning, floorplanning, placement, global/detailed routing, clock tree synthesis, and timing verification.',
    url: 'https://nptel.ac.in',
  },
  {
    id: 'res-sta-openroad',
    name: 'OpenROAD / OpenLane RTL-to-GDSII Documentation',
    topic: 'Static Timing Analysis',
    sourceType: 'Official Docs',
    level: 'Advanced',
    description:
      'Official documentation for open-source ASIC synthesis, placement, CTS, routing, and OpenSTA timing analysis.',
    url: 'https://theopenroadproject.org',
  },

  // Design Verification
  {
    id: 'res-dv-chipverify',
    name: 'ChipVerify — UVM & Verification Methodology',
    topic: 'Design Verification',
    sourceType: 'Free Course',
    level: 'Intermediate',
    description:
      'Step-by-step walkthrough of UVM drivers, monitors, agents, sequences, TLM ports, scoreboards, and virtual sequencers.',
    url: 'https://www.chipverify.com',
  },
  {
    id: 'res-dv-spear',
    name: 'SystemVerilog for Verification — Chris Spear & Greg Tumbush',
    topic: 'Design Verification',
    sourceType: 'Book',
    level: 'Intermediate',
    description:
      'Practical guide to OOP testbench architecture, constrained-random stimulus generation, and functional coverage.',
    url: null,
    searchHint: 'Search this on the official publisher site',
  },
  {
    id: 'res-dv-accellera',
    name: 'Accellera UVM Standard Documentation',
    topic: 'Design Verification',
    sourceType: 'Official Docs',
    level: 'Advanced',
    description:
      'Official IEEE 1800.2 / Accellera reference documentation for Universal Verification Methodology class libraries.',
    url: 'https://www.accellera.org',
  },

  // FPGA Design
  {
    id: 'res-fpga-amd',
    name: 'AMD (Xilinx) Vivado & FPGA Design Documentation',
    topic: 'FPGA Design',
    sourceType: 'Official Docs',
    level: 'Intermediate',
    description:
      'Official user guides on Vivado synthesis, XDC timing constraints, UltraRAM/BRAM inference, and Integrated Logic Analyzer (ILA).',
    url: 'https://docs.amd.com',
  },
  {
    id: 'res-fpga-fpga4fun',
    name: 'FPGA4fun — Practical FPGA Projects',
    topic: 'FPGA Design',
    sourceType: 'Practice Platform',
    level: 'Beginner',
    description:
      'Hands-on tutorials explaining UART, SPI, VGA/HDMI timing, and clock synthesis on real FPGA hardware.',
    url: 'https://www.fpga4fun.com',
  },
  {
    id: 'res-fpga-nandland',
    name: 'Nandland — FPGA & Verilog Tutorials',
    topic: 'FPGA Design',
    sourceType: 'YouTube Channel',
    level: 'Beginner',
    description:
      'Practical walkthroughs on LUTs, flip-flops, metastability, UART, and debugging hardware on beginner FPGA boards.',
    url: null,
    searchHint: 'Search this on the official Nandland website or YouTube channel',
  },
];

