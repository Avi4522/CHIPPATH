import { SemiconductorProject } from '../types';

export const PROJECTS: SemiconductorProject[] = [
  {
    id: 'alu-verilog',
    title: 'ALU Design using Verilog',
    description:
      'Design and verify a parameterized N-bit Arithmetic Logic Unit supporting arithmetic, bitwise, shift, and comparison operations along with Zero, Carry, Overflow, and Negative status flags.',
    difficulty: 'Beginner',
    requiredSkills: ['Digital Logic', 'Verilog HDL', 'Self-Checking Testbenches'],
    skillKeys: ['digitalElectronics', 'verilog'],
    toolsRequired: ['Icarus Verilog', 'GTKWave', 'HDLBits / Vivado'],
    expectedOutcome:
      'Synthesizable parameterized ALU module, randomized testbench covering corner cases (overflow/carry), and clean timing waveform report.',
    recommendedCareers: ['rtl-design', 'physical-design', 'dft-engineer'],
  },
  {
    id: 'uart-trx',
    title: 'UART Transmitter and Receiver',
    description:
      'Implement a full-duplex Universal Asynchronous Receiver-Transmitter with configurable baud-rate generator, 16x oversampling on RX, parity checking, and FSM control.',
    difficulty: 'Intermediate',
    requiredSkills: ['FSM Design', 'Baud Clock Division', 'Verilog / SystemVerilog'],
    skillKeys: ['digitalElectronics', 'verilog', 'c'],
    toolsRequired: ['Icarus Verilog', 'Verilator', 'GTKWave', 'Vivado'],
    expectedOutcome:
      'Loopback-verified UART TX/RX pair with protocol scoreboard confirming zero framing errors across variable baud rates.',
    recommendedCareers: ['rtl-design', 'design-verification', 'fpga-design', 'embedded-systems'],
  },
  {
    id: 'spi-controller',
    title: 'SPI Controller',
    description:
      'Build a configurable Serial Peripheral Interface master controller supporting all 4 CPOL/CPHA modes, programmable clock divider, and multi-slave chip select.',
    difficulty: 'Intermediate',
    requiredSkills: ['Protocol Timing', 'FSM Design', 'SystemVerilog Testbench'],
    skillKeys: ['digitalElectronics', 'verilog', 'c'],
    toolsRequired: ['EDA Playground', 'Icarus Verilog', 'GTKWave'],
    expectedOutcome:
      'Verified SPI master interacting with a behavioral slave model across all 4 clock polarity/phase modes with functional coverage.',
    recommendedCareers: ['design-verification', 'fpga-design', 'embedded-systems', 'rtl-design'],
  },
  {
    id: 'fifo-memory',
    title: 'FIFO Memory Design',
    description:
      'Design both synchronous and asynchronous (dual-clock) First-In First-Out queues using Gray-code pointer synchronization and full/empty flag generation.',
    difficulty: 'Intermediate',
    requiredSkills: ['Clock Domain Crossing', 'Gray Code Counters', 'Memory Arrays'],
    skillKeys: ['digitalElectronics', 'verilog'],
    toolsRequired: ['Icarus Verilog / Verilator', 'GTKWave', 'OpenLane (optional)'],
    expectedOutcome:
      'CDC-safe asynchronous FIFO passing stress tests under mismatched read/write clock frequencies with assertion checks for overflow/underflow.',
    recommendedCareers: ['rtl-design', 'design-verification', 'physical-design', 'dft-engineer'],
  },
  {
    id: 'traffic-light',
    title: 'Traffic Light Controller',
    description:
      'Create a multi-intersection Moore/Mealy finite state machine with pedestrian request interrupts, emergency override, and timer countdown modules.',
    difficulty: 'Beginner',
    requiredSkills: ['Moore & Mealy FSM', 'Counters', 'State Encoding'],
    skillKeys: ['digitalElectronics', 'verilog'],
    toolsRequired: ['Icarus Verilog', 'GTKWave', 'FPGA Dev Board / Vivado'],
    expectedOutcome:
      'Glitch-free FSM implementation with state transition diagram, testbench covering pedestrian & emergency transitions, and optional FPGA LED demo.',
    recommendedCareers: ['fpga-design', 'dft-engineer', 'embedded-systems'],
  },
  {
    id: 'riscv-single-cycle',
    title: 'RISC-V Single-Cycle Processor',
    description:
      'Implement a 32-bit RV32I single-cycle CPU supporting arithmetic, load/store, branch, and jump instructions with instruction/data memories and control decoder.',
    difficulty: 'Intermediate',
    requiredSkills: ['RISC-V ISA', 'Datapath & Control', 'Verilog HDL'],
    skillKeys: ['computerArchitecture', 'verilog', 'digitalElectronics', 'c'],
    toolsRequired: ['RISC-V GCC Toolchain', 'Verilator', 'GTKWave'],
    expectedOutcome:
      'Processor executing compiled C/assembly programs in simulation with automated instruction trace comparison against a golden reference.',
    recommendedCareers: ['rtl-design', 'physical-design', 'embedded-systems'],
  },
  {
    id: 'riscv-pipelined',
    title: 'Five-Stage Pipelined RISC-V Processor',
    description:
      'Upgrade the RV32I core into a classic 5-stage pipeline (IF, ID, EX, MEM, WB) featuring data forwarding paths, load-use hazard stalling, and branch flush logic.',
    difficulty: 'Advanced',
    requiredSkills: ['Pipelining & Hazards', 'Data Forwarding', 'SystemVerilog / Verification'],
    skillKeys: ['computerArchitecture', 'verilog', 'digitalElectronics', 'cpp'],
    toolsRequired: ['Verilator', 'RISC-V ISA Simulator (Spike)', 'GTKWave'],
    expectedOutcome:
      'Hazard-free 5-stage RV32I CPU verified on sorting/recursion C benchmarks with IPC and critical-path analysis.',
    recommendedCareers: ['rtl-design', 'design-verification', 'physical-design'],
  },
  {
    id: 'sram-controller',
    title: 'SRAM Controller',
    description:
      'Design a synchronous/asynchronous SRAM memory controller managing read/write timing cycles, address multiplexing, tristate data bus control, and burst transfers.',
    difficulty: 'Intermediate',
    requiredSkills: ['Memory Timing Diagrams', 'Bus Arbitration', 'Verification / DFT'],
    skillKeys: ['digitalElectronics', 'verilog', 'computerArchitecture'],
    toolsRequired: ['Icarus Verilog', 'GTKWave', 'OpenSTA / OpenLane'],
    expectedOutcome:
      'Cycle-accurate SRAM controller meeting setup/hold timing windows with SVA assertions and optional MBIST-ready wrapper.',
    recommendedCareers: ['design-verification', 'physical-design', 'dft-engineer', 'analog-design', 'semiconductor-device'],
  },
  {
    id: 'digital-clock',
    title: 'Digital Clock',
    description:
      'Build a modular 24-hour digital clock with clock-enable prescalers, BCD counters, alarm comparator, debounced push-button inputs, and 7-segment display multiplexing.',
    difficulty: 'Beginner',
    requiredSkills: ['Counters & Prescalers', 'Switch Debouncing', '7-Segment Multiplexing'],
    skillKeys: ['digitalElectronics', 'verilog'],
    toolsRequired: ['Icarus Verilog', 'Vivado / Quartus', 'GTKWave'],
    expectedOutcome:
      'Clean hierarchical RTL design avoiding gated-clock pitfalls, validated in simulation and ready for FPGA synthesis.',
    recommendedCareers: ['fpga-design', 'analog-design', 'semiconductor-device', 'embedded-systems'],
  },
  {
    id: 'fpga-dsp',
    title: 'FPGA-Based Signal Processing System',
    description:
      'Implement a fixed-point FIR/IIR digital filter or FFT pipeline on FPGA fabric using pipelined multiply-accumulate units and AXI-Stream handshaking.',
    difficulty: 'Advanced',
    requiredSkills: ['Fixed-Point Arithmetic', 'DSP Pipelining', 'Python & Verilog'],
    skillKeys: ['verilog', 'python', 'digitalElectronics', 'cpp'],
    toolsRequired: ['AMD Vivado', 'Python (SciPy filter design)', 'Verilator'],
    expectedOutcome:
      'Bit-accurate fixed-point filter matching Python floating-point frequency response within target SQNR and meeting 100+ MHz Fmax.',
    recommendedCareers: ['fpga-design', 'analog-design', 'rtl-design'],
  },
];

