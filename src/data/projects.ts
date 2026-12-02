import { SemiconductorProject } from '../types';

export const PROJECTS: SemiconductorProject[] = [
  // BEGINNER (5)
  {
    id: 'logic-gates',
    title: 'Logic Gate Projects',
    problemStatement:
      'Bridge Boolean algebra theory to real hardware behavior by implementing combinational gates, half/full adders, and 2:1 multiplexers.',
    overview:
      'Simulate and verify elementary combinational logic circuits (AND, OR, XOR, NAND-universal equivalents, 4-bit Ripple Carry Adder) using both structural Verilog and truth-table testbenches.',
    difficulty: 'Beginner',
    requiredComponents: ['Logic gate truth tables', '4-bit Ripple Carry Adder', '2:1 & 4:1 MUX blocks'],
    technicalPrerequisites: ['Binary number systems', 'Boolean algebra & K-Maps'],
    toolsAndSoftware: ['Icarus Verilog', 'GTKWave', 'HDLBits'],
    implementationSteps: [
      'Derive minimized sum-of-products equations using Karnaugh maps.',
      'Write structural Verilog modules using primitive gates and continuous assignments.',
      'Build an exhaustive testbench stepping through all input combinations.',
      'Inspect propagation paths and verify zero X/Z states in GTKWave.',
    ],
    expectedOutput:
      'Exhaustively verified gate library and 4-bit adder passing 100% of truth-table test vectors.',
    learningOutcomes: [
      'Translate Boolean equations into clean structural HDL.',
      'Read multi-signal timing waveforms and verify carry propagation.',
    ],
    githubReference: null,
    recommendedCareers: ['rtl-design', 'semiconductor-device', 'dft-engineer'],
    mappedSkills: ['basicElectronics', 'digitalElectronics', 'digitalLogicDesign'],
  },
  {
    id: 'traffic-light',
    title: 'Traffic Light Controller',
    problemStatement:
      'Coordinate multi-way traffic safely without conflicting green lights while handling asynchronous pedestrian requests.',
    overview:
      'Design a deterministic Moore/Mealy finite state machine controlling North-South and East-West signals with yellow transition delays, pedestrian walk interrupts, and emergency override.',
    difficulty: 'Beginner',
    requiredComponents: ['FSM state register', 'Programmable countdown timer', '2-FF button synchronizer'],
    technicalPrerequisites: ['Flip-flops', 'Moore vs. Mealy state machines'],
    toolsAndSoftware: ['Icarus Verilog', 'GTKWave', 'Vivado (optional FPGA)'],
    implementationSteps: [
      'Draw the complete state transition diagram with explicit reset and emergency states.',
      'Code a clean 2-always-block or 3-always-block synchronous FSM in Verilog.',
      'Add a 2-FF synchronizer on pedestrian and emergency inputs.',
      'Verify every transition sequence and invalid-state recovery in simulation.',
    ],
    expectedOutput:
      'Glitch-free FSM simulation trace demonstrating safe mutual exclusion and pedestrian servicing.',
    learningOutcomes: [
      'Master synthesizable FSM coding without inferred latches.',
      'Prevent metastability on asynchronous external push-buttons.',
    ],
    githubReference: null,
    recommendedCareers: ['fpga-design', 'dft-engineer', 'robotics-automation'],
    mappedSkills: ['digitalElectronics', 'digitalLogicDesign', 'verilogHdl'],
  },
  {
    id: 'battery-indicator',
    title: 'Battery Level Indicator',
    problemStatement:
      'Monitor Li-ion or lead-acid battery state of charge visually using comparator thresholds without draining the battery.',
    overview:
      'Design an analog comparator ladder (or MCU ADC voltage divider) that maps battery voltage across 4 LED thresholds with hysteresis to prevent flicker.',
    difficulty: 'Beginner',
    requiredComponents: ['Resistor voltage divider', 'Quad comparator / op-amp', 'Zener/bandgap reference', 'LED array'],
    technicalPrerequisites: ['Ohm’s law & voltage dividers', 'Op-amp comparator basics'],
    toolsAndSoftware: ['LTspice / ngspice', 'KiCad'],
    implementationSteps: [
      'Compute resistor divider ratios for 25%, 50%, 75%, and 100% voltage thresholds.',
      'Add positive feedback resistors for ~50 mV Schmitt-trigger hysteresis.',
      'Sweep input voltage from 3.0V to 4.2V in LTspice DC simulation.',
      'Draft a clean schematic and 2-layer PCB footprint layout in KiCad.',
    ],
    expectedOutput:
      'LTspice sweep showing clean threshold switching with hysteresis and a DRC-clean KiCad schematic.',
    learningOutcomes: [
      'Apply hysteresis to suppress noisy comparator chatter.',
      'Practice schematic capture and component derating.',
    ],
    githubReference: null,
    recommendedCareers: ['analog-design', 'hardware-design', 'pcb-design', 'iot-engineering'],
    mappedSkills: ['basicElectronics', 'analogElectronics'],
  },
  {
    id: 'arduino-projects',
    title: 'Arduino Projects',
    problemStatement:
      'Bridge microcontroller C firmware with physical sensors, PWM actuators, and serial telemetry.',
    overview:
      'Build an automated sensor-actuator node (e.g., ultrasonic obstacle detector + PWM servo/fan controller + serial LCD/UART telemetry) using non-blocking millis() state scheduling.',
    difficulty: 'Beginner',
    requiredComponents: ['Arduino Uno / Nano or ESP32', 'Ultrasonic / DHT sensor', 'PWM actuator / LEDs'],
    technicalPrerequisites: ['C fundamentals', 'Basic GPIO & voltage levels'],
    toolsAndSoftware: ['Arduino IDE / PlatformIO', 'Serial Plotter'],
    implementationSteps: [
      'Wire sensors with proper pull-ups and current-limiting resistors.',
      'Replace blocking delay() calls with millis() non-blocking state machine timing.',
      'Stream formatted CSV telemetry over UART at 115200 baud.',
      'Validate edge cases such as sensor timeout and out-of-range readings.',
    ],
    expectedOutput:
      'Responsive non-blocking embedded firmware streaming real-time sensor telemetry and driving PWM outputs.',
    learningOutcomes: [
      'Write event-driven microcontroller firmware without blocking delays.',
      'Interface digital/analog sensors and debug over UART.',
    ],
    githubReference: null,
    recommendedCareers: ['embedded-systems', 'iot-engineering', 'robotics-automation', 'hardware-design'],
    mappedSkills: ['arduino', 'c', 'microcontrollers'],
  },
  {
    id: 'digital-clock',
    title: 'Digital Clock',
    problemStatement:
      'Maintain accurate HH:MM:SS timekeeping from a high-frequency crystal clock without clock-gating timing hazards.',
    overview:
      'Implement a 24-hour digital clock using synchronous clock-enable prescalers, BCD counters, alarm comparison, and multiplexed 7-segment display drivers.',
    difficulty: 'Beginner',
    requiredComponents: ['Clock-enable prescaler', 'Mod-60 & Mod-24 BCD counters', '7-segment decoder & mux'],
    technicalPrerequisites: ['Counters & flip-flops', 'Verilog basics'],
    toolsAndSoftware: ['Icarus Verilog', 'GTKWave', 'KiCad (optional display board)'],
    implementationSteps: [
      'Generate a single-cycle 1 Hz enable pulse rather than dividing the clock wire directly.',
      'Chain BCD counters for seconds, minutes, and 24-hour rollover.',
      'Add time-set push-button debounce and alarm match flag.',
      'Simulate fast-forwarded 24-hour rollover in a self-checking Verilog testbench.',
    ],
    expectedOutput:
      'Verified 24-hour rollover waveform demonstrating zero clock-domain skew across counters.',
    learningOutcomes: [
      'Prefer synchronous clock-enable pulses over ripple/gated clocks.',
      'Design modular hierarchical RTL with clean parameter overrides.',
    ],
    githubReference: null,
    recommendedCareers: ['fpga-design', 'hardware-design', 'pcb-design'],
    mappedSkills: ['digitalElectronics', 'verilogHdl'],
  },

  // INTERMEDIATE (6)
  {
    id: 'uart-comm',
    title: 'UART Communication System',
    problemStatement:
      'Exchange asynchronous serial frames reliably between devices without a shared clock wire.',
    overview:
      'Build a full-duplex UART Transmitter and Receiver featuring programmable baud-rate division, 16x RX oversampling, start-bit glitch rejection, parity checking, and SystemVerilog scoreboard verification.',
    difficulty: 'Intermediate',
    requiredComponents: ['Baud tick generator', 'TX shift FSM', '16x oversampling RX FSM'],
    technicalPrerequisites: ['FSM design', 'Verilog HDL', 'Serial frame structure'],
    toolsAndSoftware: ['Icarus Verilog / Verilator', 'EDA Playground', 'GTKWave'],
    implementationSteps: [
      'Compute baud divisor for 16x oversampling from a 50 MHz system clock.',
      'Implement TX frame serializer (start, 8 data bits, optional parity, stop).',
      'Implement RX mid-bit sampler with 2-FF input synchronizer and framing-error flag.',
      'Verify loopback and randomized byte bursts with a self-checking scoreboard.',
    ],
    expectedOutput:
      'Zero-error full-duplex UART simulation passing randomized frame, parity, and baud tests.',
    learningOutcomes: [
      'Implement clock-free asynchronous serial synchronization.',
      'Author protocol scoreboards checking TX-to-RX data integrity.',
    ],
    githubReference: null,
    recommendedCareers: ['rtl-design', 'design-verification', 'fpga-design', 'embedded-systems'],
    mappedSkills: ['verilogHdl', 'rtlDesign', 'digitalElectronics'],
  },
  {
    id: 'fpga-digital-clock',
    title: 'FPGA-Based Digital Clock',
    problemStatement:
      'Map a real-time digital clock onto FPGA fabric with deterministic MMCM clocking and XDC pin/timing constraints.',
    overview:
      'Extend the digital clock RTL for AMD/Intel FPGA deployment using PLL/MMCM clock generation, XDC timing constraints, debounced switches, and Integrated Logic Analyzer (ILA) probing.',
    difficulty: 'Intermediate',
    requiredComponents: ['FPGA fabric (LUTs/FFs)', 'MMCM/PLL IP', '7-segment/OLED driver', 'XDC constraints'],
    technicalPrerequisites: ['Digital Clock RTL', 'FPGA architecture basics'],
    toolsAndSoftware: ['AMD Vivado / Intel Quartus', 'Verilator', 'GTKWave'],
    implementationSteps: [
      'Instantiate a clocking wizard / MMCM to derive a clean 10 MHz or 50 MHz logic clock.',
      'Write XDC constraints defining create_clock, input/output delays, and pin packages.',
      'Run synthesis and implementation and verify positive WNS/WHS slack.',
      'Inspect resource utilization (LUT/FF count) and test alarm/reset behavior.',
    ],
    expectedOutput:
      'Synthesis-clean Vivado/Quartus bitstream report with zero timing violations and clean utilization summary.',
    learningOutcomes: [
      'Write production XDC timing constraints for FPGA designs.',
      'Interpret post-implementation utilization and timing slack reports.',
    ],
    githubReference: null,
    recommendedCareers: ['fpga-design', 'rtl-design'],
    mappedSkills: ['fpgaDesign', 'verilogHdl', 'sta'],
  },
  {
    id: 'smart-energy',
    title: 'Smart Energy Monitoring',
    problemStatement:
      'Measure real-time AC/DC voltage, current, and power consumption accurately and publish telemetry to a local/cloud dashboard.',
    overview:
      'Combine current/voltage sensing (ACS712 / INA219) with an ESP32 or ARM MCU running RMS sampling, power-factor calculation, and MQTT telemetry logging.',
    difficulty: 'Intermediate',
    requiredComponents: ['ESP32 / STM32', 'INA219 / CT current sensor', 'OLED display', 'MQTT broker'],
    technicalPrerequisites: ['Embedded C', 'ADC sampling', 'I2C/UART'],
    toolsAndSoftware: ['ESP-IDF / PlatformIO', 'Python telemetry logger', 'LTspice'],
    implementationSteps: [
      'Condition sensor output into the MCU ADC safe voltage range (0–3.3V).',
      'Sample voltage and current synchronously via timer-triggered ADC/I2C.',
      'Compute RMS voltage, RMS current, real power, and kWh energy accumulation.',
      'Publish JSON packets via MQTT with watchdog recovery on Wi-Fi drops.',
    ],
    expectedOutput:
      'Calibrated energy monitor reporting voltage, current, and kWh within ±3% of reference meter.',
    learningOutcomes: [
      'Perform embedded DSP RMS calculations and sensor calibration.',
      'Build resilient IoT telemetry with offline buffering and reconnect logic.',
    ],
    githubReference: null,
    recommendedCareers: ['iot-engineering', 'embedded-systems', 'hardware-design', 'signal-processing'],
    mappedSkills: ['esp32', 'iot', 'embeddedC', 'microcontrollers'],
  },
  {
    id: 'verilog-alu',
    title: 'Verilog-Based ALU',
    problemStatement:
      'Execute multi-width arithmetic, logical, shift, and signed comparison operations in a single cycle with accurate status flags.',
    overview:
      'Design a parameterized N-bit (default 32-bit) Arithmetic Logic Unit supporting ADD, SUB, SLT, SLTU, shifts, and bitwise ops with Zero, Carry, Negative, and Signed Overflow flags.',
    difficulty: 'Intermediate',
    requiredComponents: ['Parameterized N-bit datapath', 'Flag logic', 'Randomized SV/Verilog testbench'],
    technicalPrerequisites: ['Two’s complement arithmetic', 'Verilog HDL'],
    toolsAndSoftware: ['Icarus Verilog', 'Verilator', 'OpenLane (optional GDSII)', 'GTKWave'],
    implementationSteps: [
      'Define clean opcode localparams matching RISC-V ALU operations.',
      'Implement signed overflow detection carefully using MSB carry/sign rules.',
      'Create a self-checking testbench sweeping edge cases (0, -1, INT_MAX, INT_MIN).',
      'Optionally synthesize through OpenLane/Vivado to inspect area and critical path.',
    ],
    expectedOutput:
      'Parameterized ALU passing 10,000+ randomized vector checks with zero flag discrepancies.',
    learningOutcomes: [
      'Handle signed vs. unsigned arithmetic and overflow flags accurately.',
      'Write parameterized, synthesis-clean datapath RTL.',
    ],
    githubReference: null,
    recommendedCareers: ['rtl-design', 'physical-design', 'dft-engineer'],
    mappedSkills: ['verilogHdl', 'rtlDesign', 'digitalLogicDesign'],
  },
  {
    id: 'spi-controller',
    title: 'SPI Controller',
    problemStatement:
      'Communicate reliably with high-speed off-chip flash, ADCs, and sensors across all four SPI clock polarity and phase modes.',
    overview:
      'Design a configurable SPI Master Controller supporting CPOL/CPHA modes 0–3, programmable SCLK divider, multi-slave chip select, and SystemVerilog functional coverage.',
    difficulty: 'Intermediate',
    requiredComponents: ['SCLK generator', 'Shift register & edge detector', 'Behavioral SPI slave'],
    technicalPrerequisites: ['FSM design', 'SystemVerilog / Verilog'],
    toolsAndSoftware: ['EDA Playground', 'Icarus Verilog', 'GTKWave'],
    implementationSteps: [
      'Map launch vs. sample clock edges across all 4 (CPOL, CPHA) combinations.',
      'Implement FSM states: IDLE, SETUP, TRANSFER, HOLD.',
      'Connect to a behavioral SPI slave model in a SystemVerilog testbench.',
      'Write covergroups verifying 100% coverage across all 4 modes and byte patterns.',
    ],
    expectedOutput:
      'Verified SPI master passing full-duplex transfers in modes 0, 1, 2, and 3 with 100% mode coverage.',
    learningOutcomes: [
      'Handle configurable serial clock phase/polarity timing cleanly.',
      'Build coverage-driven verification testbenches for standard protocols.',
    ],
    githubReference: null,
    recommendedCareers: ['design-verification', 'fpga-design', 'embedded-systems', 'rtl-design'],
    mappedSkills: ['verilogHdl', 'systemVerilog', 'designVerification'],
  },
  {
    id: 'fifo-memory',
    title: 'FIFO Memory',
    problemStatement:
      'Buffer bursty data safely between producer and consumer blocks—including across unrelated asynchronous clock domains.',
    overview:
      'Implement both Synchronous and Asynchronous (Dual-Clock) FIFOs using dual-port RAM arrays, binary-to-Gray pointer converters, 2-FF CDC synchronizers, and full/empty flag logic.',
    difficulty: 'Intermediate',
    requiredComponents: ['Dual-port memory array', 'Gray-code pointer logic', '2-FF CDC synchronizers'],
    technicalPrerequisites: ['Digital timing', 'Metastability & CDC basics'],
    toolsAndSoftware: ['Verilator / Icarus Verilog', 'EDA Playground', 'GTKWave'],
    implementationSteps: [
      'Build and verify a synchronous circular-buffer FIFO first.',
      'Add separate write and read clock domains with Gray-code pointer conversion.',
      'Synchronize pointers via 2-FF chains and derive full (MSB-inverted) and empty flags.',
      'Stress-test with asymmetric clock ratios (fast-to-slow and slow-to-fast) plus SVA assertions.',
    ],
    expectedOutput:
      'CDC-safe Async FIFO passing fast/slow clock stress tests with zero overflow or data loss.',
    learningOutcomes: [
      'Prevent multi-bit CDC corruption using Gray-code pointers.',
      'Write temporal SVA checks for FIFO invariants.',
    ],
    githubReference: null,
    recommendedCareers: ['rtl-design', 'design-verification', 'physical-design', 'dft-engineer'],
    mappedSkills: ['rtlDesign', 'verilogHdl', 'digitalElectronics'],
  },

  // ADVANCED (6)
  {
    id: 'riscv-pipelined',
    title: '5-Stage Pipelined RISC-V Processor',
    problemStatement:
      'Achieve near-1.0 IPC execution on the RV32I ISA while resolving structural, data, and control hazards in hardware.',
    overview:
      'Architect a 5-stage (IF, ID, EX, MEM, WB) RV32I pipelined CPU in Verilog/SystemVerilog featuring EX-to-EX and MEM-to-EX forwarding, load-use hazard stalling, and branch flush control.',
    difficulty: 'Advanced',
    requiredComponents: ['IF/ID/EX/MEM/WB pipeline registers', 'Forwarding unit', 'Hazard detection unit', 'RISC-V ALU & RegFile'],
    technicalPrerequisites: ['RISC-V ISA', 'Computer Organization & Architecture', 'RTL Design'],
    toolsAndSoftware: ['Verilator', 'RISC-V GCC Toolchain', 'GTKWave'],
    implementationSteps: [
      'Implement and verify a clean single-cycle RV32I core as your golden baseline.',
      'Insert pipeline registers between the 5 stages and align control signals.',
      'Add data forwarding multiplexers in the EX stage and 1-cycle stall logic for load-use.',
      'Compile C programs (Fibonacci, bubble sort) with RISC-V GCC and verify register/memory state.',
    ],
    expectedOutput:
      'Hazard-free 5-stage RV32I processor executing compiled C tests with verified forwarding and branch flushes.',
    learningOutcomes: [
      'Implement real processor microarchitecture and hazard resolution.',
      'Co-verify hardware RTL against compiled RISC-V software binaries.',
    ],
    githubReference: 'https://riscv.org',
    recommendedCareers: ['rtl-design', 'design-verification', 'physical-design'],
    mappedSkills: ['rtlDesign', 'verilogHdl', 'digitalLogicDesign'],
  },
  {
    id: 'fpga-image-processing',
    title: 'FPGA-Based Image Processing',
    problemStatement:
      'Perform real-time 2D spatial filtering (Sobel edge detection / Gaussian blur) at streaming pixel rates using minimal FPGA BRAM.',
    overview:
      'Design a pipelined 3x3 sliding-window convolution engine using BRAM line buffers and AXI4-Stream interfaces, verified bit-accurately against a Python reference.',
    difficulty: 'Advanced',
    requiredComponents: ['BRAM line buffers', '3x3 shift window', 'Pipelined MAC/Sobel kernel', 'AXI4-Stream wrapper'],
    technicalPrerequisites: ['FPGA BRAM/DSP', 'Signal/Image processing basics', 'Verilog HDL'],
    toolsAndSoftware: ['AMD Vivado', 'Python (OpenCV/NumPy golden check)', 'Verilator'],
    implementationSteps: [
      'Build a Python script converting test images into hex pixel streams and computing golden Sobel edges.',
      'Design 2 BRAM line buffers + 3x3 register window storing neighborhood pixels.',
      'Pipeline gradient X/Y arithmetic and thresholding to close timing above 120 MHz.',
      'Compare Verilog output frame pixel-by-pixel against the Python golden image.',
    ],
    expectedOutput:
      'Bit-accurate edge-detected output image matching Python reference with >100 MHz FPGA Fmax.',
    learningOutcomes: [
      'Architect streaming line-buffer memory hierarchies on FPGAs.',
      'Bridge Python algorithm prototyping with fixed-point hardware RTL.',
    ],
    githubReference: null,
    recommendedCareers: ['fpga-design', 'signal-processing', 'communication-engineering'],
    mappedSkills: ['fpgaDesign', 'signalProcessing', 'python', 'verilogHdl'],
  },
  {
    id: 'axi4-lite-interface',
    title: 'AXI4-Lite Interface Design',
    problemStatement:
      'Connect custom RTL accelerators to industry-standard ARM/RISC-V SoC buses without ready/valid deadlocks.',
    overview:
      'Implement an AMBA AXI4-Lite slave register file and master transaction generator respecting all 5 independent channels (AW, W, B, AR, R) and formal SVA handshake rules.',
    difficulty: 'Advanced',
    requiredComponents: ['5-channel AXI4-Lite slave', 'Memory-mapped CSR bank', 'SVA protocol assertions'],
    technicalPrerequisites: ['FSM & handshake protocols', 'SystemVerilog'],
    toolsAndSoftware: ['Verilator / EDA Playground', 'GTKWave'],
    implementationSteps: [
      'Study ARM AMBA AXI4-Lite channel dependencies (valid must not wait for ready).',
      'Design a slave register bank supporting simultaneous AW/W arrival or skewed arrival.',
      'Write SVA assertions verifying valid stability until ready handshake completes.',
      'Verify randomized backpressure stalls across read and write transactions.',
    ],
    expectedOutput:
      'Protocol-compliant AXI4-Lite slave passing randomized backpressure and SVA checks.',
    learningOutcomes: [
      'Master industry-standard valid/ready SoC bus handshaking.',
      'Apply SystemVerilog assertions to prove protocol compliance.',
    ],
    githubReference: null,
    recommendedCareers: ['rtl-design', 'design-verification', 'fpga-design'],
    mappedSkills: ['rtlDesign', 'systemVerilog', 'designVerification'],
  },
  {
    id: 'cache-controller',
    title: 'Cache Controller',
    problemStatement:
      'Bridge fast CPU execution cycles with slow main memory using an SRAM tag/data cache hierarchy.',
    overview:
      'Design a 2-way set-associative write-back L1 cache controller with LRU replacement, dirty-bit eviction FSM, and byte-enable write masking.',
    difficulty: 'Advanced',
    requiredComponents: ['Tag & Data SRAM arrays', 'Comparator & way-select mux', 'LRU tracker', 'Miss-handling FSM'],
    technicalPrerequisites: ['Cache geometry (Tag/Index/Offset)', 'FSM & Memory timing'],
    toolsAndSoftware: ['Verilator / Icarus Verilog', 'GTKWave', 'OpenLane (optional)'],
    implementationSteps: [
      'Decompose 32-bit addresses into Tag, Set Index, and Block Offset.',
      'Design the lookup hit path (1-cycle hit) and miss-handling FSM (write-back + refill).',
      'Implement pseudo-LRU or true-LRU replacement bit updates on every access.',
      'Verify conflict misses, dirty evictions, and streaming bursts against a golden memory model.',
    ],
    expectedOutput:
      'Verified 2-way set-associative cache controller matching golden memory across randomized read/write traces.',
    learningOutcomes: [
      'Architect multi-way tag comparison and dirty write-back FSMs.',
      'Analyze hit-rate and miss-penalty latency trade-offs in hardware.',
    ],
    githubReference: null,
    recommendedCareers: ['rtl-design', 'physical-design', 'design-verification'],
    mappedSkills: ['rtlDesign', 'verilogHdl', 'digitalLogicDesign'],
  },
  {
    id: 'hardware-accelerator',
    title: 'Hardware Accelerator',
    problemStatement:
      'Accelerate matrix multiplication / 1D convolution orders of magnitude faster than scalar CPUs using systolic arrays.',
    overview:
      'Build a 4x4 parameterized systolic Multiply-Accumulate (MAC) matrix accelerator with weight-stationary dataflow, input skew buffers, and Python golden verification.',
    difficulty: 'Advanced',
    requiredComponents: ['4x4 Processing Element (PE) grid', 'Input skew shift registers', 'Accumulator memory'],
    technicalPrerequisites: ['Pipelining & fixed-point MAC', 'Verilog HDL', 'Python'],
    toolsAndSoftware: ['Verilator', 'AMD Vivado', 'Python NumPy'],
    implementationSteps: [
      'Design a single pipelined INT8/INT16 Processing Element (PE) passing weights/activations.',
      'Wire a 4x4 2D generate array with staggered input shift registers.',
      'Verify matrix multiplication C = A * B against Python NumPy golden outputs.',
      'Measure throughput (MACs/cycle) and DSP/LUT utilization in Vivado.',
    ],
    expectedOutput:
      'Verified 4x4 systolic matrix accelerator matching NumPy outputs at 16 MACs/cycle peak throughput.',
    learningOutcomes: [
      'Design parallel spatial AI/DSP hardware architectures.',
      'Use Verilog generate loops to scale regular PE arrays.',
    ],
    githubReference: null,
    recommendedCareers: ['rtl-design', 'fpga-design', 'signal-processing', 'robotics-automation'],
    mappedSkills: ['rtlDesign', 'fpgaDesign', 'verilogHdl', 'python'],
  },
  {
    id: 'sram-controller',
    title: 'SRAM Controller',
    problemStatement:
      'Interface deterministic SoC buses with synchronous/asynchronous SRAM chips while respecting strict setup/hold timing and testability.',
    overview:
      'Implement a burst-capable SRAM memory controller managing address setup, write-enable pulses, tristate data turnaround, and an optional March-C MBIST test wrapper.',
    difficulty: 'Advanced',
    requiredComponents: ['Memory timing FSM', 'Address/Data tristate control', 'March-C MBIST test wrapper'],
    technicalPrerequisites: ['Memory timing diagrams', 'Digital timing', 'Verilog / DFT basics'],
    toolsAndSoftware: ['Icarus Verilog', 'GTKWave', 'OpenSTA / OpenLane'],
    implementationSteps: [
      'Map SRAM datasheet read/write timing constraints (tAA, tWP, tDH) to FSM wait states.',
      'Handle read-to-write bus turnaround cycle to prevent bus contention.',
      'Wrap the controller with a BIST mux running March-C fault patterns.',
      'Inject synthetic stuck-at faults in simulation and confirm BIST fail flag assertion.',
    ],
    expectedOutput:
      'Timing-clean SRAM controller + MBIST wrapper catching injected memory faults in simulation.',
    learningOutcomes: [
      'Translate memory datasheet timing diagrams into cycle-accurate FSMs.',
      'Integrate March-C self-test logic for silicon memory arrays.',
    ],
    githubReference: null,
    recommendedCareers: ['dft-engineer', 'physical-design', 'design-verification', 'analog-design', 'semiconductor-device'],
    mappedSkills: ['verilogHdl', 'sta', 'digitalElectronics'],
  },
];
