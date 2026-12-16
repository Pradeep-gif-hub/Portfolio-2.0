export const GRADE_POINTS = { S: 10, A: 9, B: 8, C: 7, D: 6, E: 5 } as const;

export type Grade = keyof typeof GRADE_POINTS;
export type CourseKind = "Theory" | "Lab" | "Elective" | "Project";

export interface Course {
  code: string;
  title: string;
  professors: string[];
  kind: CourseKind;
  credits: number;
  grade?: Grade;
  outline: string[];
}

export interface Semester {
  number: number;
  session: string;
  term: string;
  sgpa?: number;
  courses: Course[];
}

export const semesters: Semester[] = [
  {
    number: 1,
    session: "2024–25",
    term: "July–December 2024",
    sgpa: 8.67,
    courses: [
      {
        code: "PHFC0107",
        title: "Applied Physics",
        professors: ["Dr. Shishram Rebari"],
        kind: "Theory",
        credits: 3,
        grade: "A",
        outline: [
          "Quantum theory. Wave functions, Born interpretation, the Schrödinger equation, and a particle in a one-dimensional infinite well.",
          "Engineering optics. Einstein coefficients, ruby, He–Ne and semiconductor lasers, and optical fibres: acceptance angle, numerical aperture, attenuation and dispersion.",
          "Crystal structure and defects. Crystal systems, Miller indices, dislocations, and Bragg’s law.",
          "Semiconductor physics. Metals, semiconductors and insulators, drift and conductivity, the Fermi level, and the p–n junction.",
        ],
      },
      {
        code: "PHFC0137",
        title: "Applied Physics Laboratory",
        professors: ["Dr. Praveen Malik"],
        kind: "Lab",
        credits: 1,
        grade: "S",
        outline: [
          "Quantum and semiconductor experiments. Planck’s constant by LED, Franck–Hertz, band gap, four-probe resistivity, and the Hall coefficient.",
          "Optics. Spectrometer, diffraction grating, Newton’s rings, Malus’s law, and resolving power of a telescope.",
          "Optical fibre. Numerical aperture, splicing, bending and air-gap losses, and single-mode versus multi-mode fibre.",
        ],
      },
      {
        code: "ICDC0101",
        title: "Basics of Electrical Engineering",
        professors: ["Dr. Kuldeep Singh Nagla"],
        kind: "Theory",
        credits: 4,
        grade: "B",
        outline: [
          "DC circuits. Ohm’s and Kirchhoff’s laws, mesh and nodal analysis, star–delta conversion, and Thevenin, Norton, superposition and maximum power transfer.",
          "AC circuits. Phasors, power and power factor, series and parallel RLC, resonance, and balanced three-phase star and delta.",
          "Magnetic circuits and transformers. Coupled coils, the ideal and practical transformer, OC and SC tests, regulation and efficiency.",
          "Machines, installations and safety. DC machines, single-phase and three-phase induction motors, wiring, earthing and hazard control.",
        ],
      },
      {
        code: "HMFC0102",
        title: "Management Principles and Indian Constitutional Values",
        professors: ["Kiran Bajwa"],
        kind: "Theory",
        credits: 3,
        grade: "A",
        outline: [
          "Nature of management. Managerial roles, classical and humanistic schools, systems theory, and ethics.",
          "Organisational environment. General and task environments, culture, and managing across borders.",
          "Functions. Planning, organising, leading and controlling, including motivation and the balanced scorecard.",
          "The Constitution. Citizenship, fundamental rights and duties, directive principles, Union and State institutions, and panchayats.",
        ],
      },
      {
        code: "WPFC0100",
        title: "Manufacturing Processes (Workshop)",
        professors: ["Central Workshop Staff"],
        kind: "Lab",
        credits: 2,
        grade: "S",
        outline: [
          "Carpentry and fitting. Joints in wood, marking, filing, sawing, drilling and tapping.",
          "Foundry and machine shop. Sand moulds, and turning, facing, knurling and taper work on the lathe.",
          "Sheet metal, smithy and welding. Trays and riveted joints, hand forging, and arc and gas welding.",
          "Electrical shop. Kirchhoff’s laws, a single-phase energy meter, and transformer and motor construction.",
        ],
      },
      {
        code: "MAFC0101",
        title: "Mathematics-I",
        professors: ["Dr. Ravinder Singh", "Dr. Vipin Tyagi"],
        kind: "Theory",
        credits: 4,
        grade: "S",
        outline: [
          "Ordinary differential equations. First-order equations, linear equations with constant coefficients, and Cauchy and Legendre equations.",
          "Fourier series. Even and odd functions, half-range expansions, and practical harmonic analysis.",
          "Laplace transforms. Properties, convolution, the unit step and impulse, and solution of differential equations.",
          "Z-transforms and Fourier transforms. Difference equations, Fourier integrals, and Parseval’s identity.",
        ],
      },
      {
        code: "PDFE0102",
        title: "NSS",
        professors: ["Dr. Kiran Singh"],
        kind: "Elective",
        credits: 1,
        grade: "A",
        outline: [
          "National Service Scheme, taken as the one-credit foundation elective.",
          "Community work under the faculty coordinator, kept separate from the graded theory courses.",
        ],
      },
      {
        code: "ITFC0101",
        title: "Problem Solving using Python",
        professors: ["Dr. Nisha Chaurasiya"],
        kind: "Theory",
        credits: 2,
        grade: "B",
        outline: [
          "Computational thinking. Algorithms, flowcharts, iteration and recursion.",
          "Data, control and functions. Types, conditions, loops, scope, and strings.",
          "Collections. Lists, tuples, dictionaries and list comprehensions.",
          "Files and modules. Reading and writing text files, exceptions, and packages.",
        ],
      },
      {
        code: "ITFC0131",
        title: "Python Laboratory",
        professors: ["Dr. Nisha Chaurasiya"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "Interpreter, types, and small programs: search, sort, gcd, and exchanging values.",
          "Functions, modules, and a few data-handling scripts with files and Pandas.",
        ],
      },
    ],
  },
  {
    number: 2,
    session: "2024–25",
    term: "January–May 2025",
    sgpa: 9,
    courses: [
      {
        code: "ICDC0102",
        title: "Basic Electronics and Instrumentation Engineering",
        professors: ["Dr. Deblina Biswas"],
        kind: "Theory",
        credits: 4,
        grade: "A",
        outline: [
          "Semiconductors. Intrinsic and extrinsic materials, energy levels, and p-type and n-type doping.",
          "Analog electronics. Diode rectifiers, clippers and clampers, the BJT, and the ideal op-amp.",
          "Digital electronics. Boolean algebra, adders, encoders, multiplexers, flip-flops, counters and shift registers.",
          "Measurement and instrumentation. Errors, static and dynamic characteristics, calibration, and resistive, capacitive and inductive sensors.",
        ],
      },
      {
        code: "CSFC0101",
        title: "Computer Programming",
        professors: ["Dr. Swarnima Singh Gautam"],
        kind: "Theory",
        credits: 3,
        grade: "E",
        outline: [
          "The machine and the language. Number representation, compilers, and the shape of a C program.",
          "C basics. Types, operators, decisions, loops, and pointers.",
          "Arrays, strings and functions. Searching and sorting, recursion, and pass by value and reference.",
          "Structures and files. Linked lists, dynamic memory, and sequential and random file access.",
        ],
      },
      {
        code: "CSFC0131",
        title: "Computer Programming Laboratory",
        professors: ["Dr. Swarnima Singh Gautam"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "C programs for number conversion, GCD, primes, arrays, matrices and strings.",
          "Structures, a stack and a queue, and reading and writing files.",
        ],
      },
      {
        code: "MEFC0102",
        title: "Elements of Mechanical Engineering",
        professors: ["Dr. Satyendra Singh"],
        kind: "Theory",
        credits: 3,
        grade: "A",
        outline: [
          "Solid mechanics. Forces, free-body diagrams, trusses, centroids, and stress and strain.",
          "Thermal science. Properties, the laws of thermodynamics, entropy, gas and refrigeration cycles, and heat transfer.",
          "Fluids. Pressure, Pascal’s law, hydrostatic force, buoyancy and metacentric height.",
        ],
      },
      {
        code: "MEFC0132",
        title: "Elements of Mechanical Engineering Laboratory",
        professors: ["Dr. Satyendra Singh"],
        kind: "Lab",
        credits: 1,
        grade: "B",
        outline: [
          "Boilers and their mountings, and two-stroke and four-stroke petrol and diesel engines.",
          "Dynamometers, a tensile and compression test on the UTM, and a refrigeration cycle with its COP.",
        ],
      },
      {
        code: "HMFC0101",
        title: "English Communication and Report Writing",
        professors: ["Dr. Anupriya", "Yashna Rajkumari"],
        kind: "Theory",
        credits: 2,
        grade: "A",
        outline: [
          "Communication. Process, barriers, etiquette, and technology-enabled communication.",
          "Business writing. Letters, memos, résumés, and the research report.",
          "Phonetics and grammar. Speech sounds, stress, intonation, and sentence transformation.",
          "Listening and speaking. Meetings, minutes, telephone skills, and oral presentation.",
        ],
      },
      {
        code: "HMFC0131",
        title: "English Communication Laboratory",
        professors: ["Dr. Anupriya", "Yashna Rajkumari"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "Business letters, comprehension, précis, and applied grammar.",
          "Phonetics, role play, interviews, telephone etiquette, and group discussion.",
          "A short project that collects, analyses and reports data.",
        ],
      },
      {
        code: "IDFC0101",
        title: "Environmental Sciences",
        professors: ["Dr. Nitin Naresh Pandhare"],
        kind: "Theory",
        credits: 3,
        grade: "S",
        outline: [
          "Resources and development. Water, minerals, energy, and the idea of sustainable development.",
          "Pollution and climate. Air, water, soil and noise standards, global warming, and mitigation.",
          "Biodiversity and law. Indian ecosystems, in-situ and ex-situ conservation, and the main environmental acts.",
          "Campus work. One national and one international case, and a look at waste, water and sanitation on campus.",
        ],
      },
      {
        code: "IDFC0131",
        title: "Environmental Sciences Laboratory",
        professors: ["Dr. N. Kothriyal"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "Water. Odour, BOD, COD, solids, turbidity, pH, conductivity, and hardness.",
          "Nutrients and metals. Phosphate, nitrate, chloride, and heavy metals.",
          "Air and soil. Suspended particulate matter, AQI, soil pH and texture, and coliforms.",
        ],
      },
      {
        code: "MAFC0102",
        title: "Mathematics-II",
        professors: ["Dr. Sukhjeet Singh"],
        kind: "Theory",
        credits: 4,
        grade: "A",
        outline: [
          "Linear algebra. Rank, eigenvalues, Cayley–Hamilton, and systems of linear equations.",
          "Functions of several variables. Partial derivatives, Taylor’s theorem, and Lagrange multipliers.",
          "Multiple integrals. Change of order and of variables, and area and volume.",
          "Vector calculus and PDEs. Gradient, divergence, curl, the integral theorems, and heat, wave and Laplace equations.",
        ],
      },
      {
        code: "PDFE0118",
        title: "NSS",
        professors: ["Dr. Vijay Mishra"],
        kind: "Elective",
        credits: 1,
        grade: "S",
        outline: [
          "Second foundation elective, again with the National Service Scheme.",
          "One credit, graded on the work done with the coordinator through the semester.",
        ],
      },
    ],
  },
  {
    number: 3,
    session: "2025–26",
    term: "July–December 2025",
    sgpa: 9,
    courses: [
      {
        code: "ECDC0213",
        title: "Analog and Digital Electronics",
        professors: ["Dr. Barjinder Singh Saini"],
        kind: "Theory",
        credits: 3,
        grade: "S",
        outline: [
          "Transistors. Hybrid model of the BJT, and construction and characteristics of JFET and MOSFET.",
          "Power stages, feedback and oscillators. Classes A, B, AB and C, and the Barkhausen criterion.",
          "Op-amps and the 555. Summing and instrumentation amplifiers, integrator, differentiator, Schmitt trigger, and monostable and astable timers.",
          "Digital circuits. Encoders, flip-flops, counters, shift registers, and weighted and R–2R converters, plus counter-type and successive-approximation ADCs.",
        ],
      },
      {
        code: "ECDC0243",
        title: "Analog and Digital Electronics Laboratory",
        professors: ["Dr. Deepti Kakkar"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "BJT as a switch and as a CE amplifier, the load line, and JFET characteristics.",
          "Op-amp configurations, the summing amplifier, and the 555 as monostable and astable.",
          "Gates, half adder, code converters, multiplexer, and D and JK flip-flops, plus a 3-bit counter.",
        ],
      },
      {
        code: "ICDC0201",
        title: "Circuit Theory",
        professors: ["Dr. Karan Jain"],
        kind: "Theory",
        credits: 4,
        grade: "B",
        outline: [
          "Network theorems. Thevenin, Norton, reciprocity, Millman, Tellegen and maximum power transfer, including dependent sources and magnetic coupling.",
          "Graph theory. Trees, incidence, cut-set and tie-set matrices, and duality.",
          "Transients. First- and second-order circuits in the time and frequency domains, with initial conditions.",
          "Two-port networks and filters. Z, Y, h and transmission parameters, constant-k and m-derived filters.",
          "Network functions. Poles and zeros, positive-real functions, and Foster and Cauer synthesis of LC, RL and RC networks.",
        ],
      },
      {
        code: "ICDC0231",
        title: "Circuit Theory Laboratory",
        professors: ["Dr. Karan Veer"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "Network theorems, transients of RL, RC and RLC, and Z and Y parameters of a two-port, checked against simulation.",
          "Low-pass, high-pass, band-pass and band-stop filters, constant-k filters, and Q of a coil.",
          "Butterworth and Chebyshev active filters, and a full-wave rectifier with L, C and π filters.",
        ],
      },
      {
        code: "ICDC0203",
        title: "Electrical Measurements and Measuring Instruments",
        professors: ["Dr. Rajesh Singhla"],
        kind: "Theory",
        credits: 4,
        grade: "A",
        outline: [
          "Measurement systems. Architecture, errors, and electrical, time and physical standards.",
          "Indicating instruments. PMMC, moving iron, dynamometer, wattmeter and energy meter.",
          "AC and DC bridges. Wheatstone, Kelvin, Maxwell, Hay, Schering, Wien and Anderson, and the megger.",
          "Magnetic measurements, instrument transformers, and the CRO, including Lissajous figures and the digital storage oscilloscope.",
        ],
      },
      {
        code: "ICDC0233",
        title: "Electrical Measurements and Measuring Instruments Laboratory",
        professors: ["Dr. Anil Yadav"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "CRO measurements of amplitude, frequency and phase, and Lissajous patterns.",
          "Wheatstone, Kelvin and megger for resistance, and Maxwell, Schering and Wien bridges.",
          "Calibration of PMMC, moving-iron and dynamometer meters, two-wattmeter power, and a B–H loop.",
        ],
      },
      {
        code: "MCDC0203",
        title: "Numerical Methods",
        professors: ["Dr. Mohammad Zafar"],
        kind: "Theory",
        credits: 4,
        grade: "A",
        outline: [
          "Roots. Bisection, regula falsi, Newton–Raphson, and Bairstow’s method.",
          "Linear systems. Gauss elimination, Jacobi and Gauss–Seidel, and the power method for eigenvalues.",
          "Interpolation and integration. Newton, Lagrange, Stirling and Bessel formulas, and the trapezoidal and Simpson rules.",
          "Differential equations. Euler and Runge–Kutta, and finite differences for boundary-value and partial differential equations.",
        ],
      },
      {
        code: "ICDC0205",
        title: "Transducers and Signal Conditioning",
        professors: ["Dr. Roop Pahuja"],
        kind: "Theory",
        credits: 3,
        grade: "A",
        outline: [
          "Transducer characteristics. Static and dynamic behaviour, selection, and calibration.",
          "Displacement, strain, force and pressure. Potentiometers, LVDT, piezoelectric pickups, strain gauges, load cells and manometers.",
          "Temperature and other sensors. Thermometers, RTDs, thermistors, optical sensors, encoders and Hall-effect devices.",
          "Signal conditioning. Bridges, instrumentation and charge amplifiers, filters, grounding and shielding.",
        ],
      },
      {
        code: "ICDC0235",
        title: "Transducers and Signal Conditioning Laboratory",
        professors: ["Dr. Richa Sharma"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "LVDT displacement, thermocouple and RTD temperature, thermistor, load cell and strain-gauge force.",
          "Proximity speed sensing, a solar trainer, and conditioning of an irradiance sensor.",
          "Simulated Wheatstone and half-bridge circuits, and ADC and DAC conditioning.",
        ],
      },
    ],
  },
  {
    number: 4,
    session: "2025–26",
    term: "January–May 2026",
    sgpa: 8.95,
    courses: [
      {
        code: "ICDC0206",
        title: "Control System Engineering",
        professors: ["Dr. Afzal Sikander"],
        kind: "Theory",
        credits: 4,
        grade: "A",
        outline: [
          "What a control system is. Open and closed loop, regulation, and linear and nonlinear plants.",
          "Modelling. Block diagrams, signal-flow graphs, electrical and mechanical analogies, and the transfer function.",
          "Time response. First- and second-order transients, steady-state error, and the Routh–Hurwitz test.",
          "Root locus and frequency response. Asymptotes, Bode plots, Nyquist, and lag and lead compensation.",
          "Components. Potentiometers, synchros, servo motors, tachogenerators and stepper motors.",
        ],
      },
      {
        code: "ICDC0236",
        title: "Control System Engineering Laboratory",
        professors: ["Dr. Afzal Sikander"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "Potentiometer and synchro error detectors, and speed–torque curves of AC and DC servo motors.",
          "First-order simulation, a DC motor–generator transfer function, and a linear system simulator.",
          "Analog PID on a temperature model, relay control with dead zone, and a programmed digital loop.",
        ],
      },
      {
        code: "CSDC0201",
        title: "Data Structure and Algorithms",
        professors: ["Dr. Lallatendu Singh Behra"],
        kind: "Theory",
        credits: 3,
        grade: "A",
        outline: [
          "Complexity. Big-O, Omega and Theta, and abstract data types.",
          "Linear structures. Arrays, linked lists, stacks, expression conversion, and queues.",
          "Trees and graphs. Traversals, BST and AVL trees, DFS and BFS, spanning trees and shortest paths.",
          "Hashing, heaps, sorting, and string matching with Knuth–Morris–Pratt, Rabin–Karp and Boyer–Moore.",
        ],
      },
      {
        code: "ICDC0202",
        title: "Electrical Machines",
        professors: ["Dr. Dilbagh Singh"],
        kind: "Theory",
        credits: 4,
        grade: "A",
        outline: [
          "Magnetics. Hysteresis, eddy currents, motor and generator action, and multi-polar machines.",
          "Transformers. Equivalent circuit, regulation, efficiency, the auto-transformer, and parallel operation.",
          "Three-phase induction motors. Slip–torque, equivalent circuit, starting and speed control.",
          "Fractional-kilowatt motors, DC machines, and the construction of synchronous machines.",
        ],
      },
      {
        code: "ICDC0232",
        title: "Electrical Machines Laboratory",
        professors: ["Dr. Anil Yadav"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "Polarity, load, open-circuit and short-circuit tests on a single-phase transformer, and parallel operation.",
          "Magnetisation of a DC shunt generator, and no-load, blocked-rotor and load tests on induction motors.",
          "Three-point starter, reversal and speed control, and star and delta voltage and current relations.",
        ],
      },
      {
        code: "ICDC0208",
        title: "Industrial Measurement Systems",
        professors: ["Dr. Anil Yadav"],
        kind: "Theory",
        credits: 3,
        grade: "A",
        outline: [
          "Dynamic error, compensation, and noise and interference in a plant instrument.",
          "Temperature. Fixed points, filled-system thermometers, thermocouples and radiation pyrometers.",
          "Pressure and vacuum. Manometers, Bourdon, diaphragm and bellows gauges, and McLeod and ionisation gauges.",
          "Flow, level and humidity. Orifice, venturi, rotameter, magnetic and ultrasonic meters, and level probes.",
        ],
      },
      {
        code: "ICDC0204",
        title: "Signal Processing",
        professors: ["Dr. Shravan Kumar Pahuja"],
        kind: "Theory",
        credits: 3,
        grade: "A",
        outline: [
          "Signals and systems. Energy and power, convolution, correlation, sampling and quantisation.",
          "Fourier. Continuous- and discrete-time transforms, DFT, and decimation-in-time and decimation-in-frequency FFT.",
          "The z-transform. Region of convergence, pole-zero plots, stability and causality.",
          "Filter design. Linear-phase FIR by windows, and IIR by impulse invariance and the bilinear transform.",
          "Finite word length, and the architecture of a digital signal processor.",
        ],
      },
      {
        code: "ICDC0234",
        title: "Signal Processing Laboratory",
        professors: ["Dr. Om Prakash Verma"],
        kind: "Lab",
        credits: 1,
        grade: "A",
        outline: [
          "Plotting discrete signals, energy and power, and the impulse and step response of a difference equation.",
          "Sampling above and below the Nyquist rate, DFT and its inverse, and convolution.",
          "A notch filter on an acquired ECG, and FIR and IIR low-pass, high-pass, band-pass and band-stop designs.",
        ],
      },
      {
        code: "PDFE0212",
        title: "Value Education and Professional Ethics",
        professors: ["Dr. Ravi Verma"],
        kind: "Elective",
        credits: 1,
        grade: "A",
        outline: [
          "Need for value education, self-exploration, and the priority of right understanding, relationship and physical facilities.",
          "Harmony in the self and the body, and in the family and society: trust, respect, and an undivided society.",
          "Harmony in nature, and what that asks of professional ethics and of eco-friendly production.",
        ],
      },
    ],
  },
  {
    number: 5,
    session: "2026–27",
    term: "July–December 2026",
    courses: [
      {
        code: "ICDC0305",
        title: "Analytical and Optical Instrumentation",
        professors: ["Dr. Deblina Biswas"],
        kind: "Theory",
        credits: 3,
        outline: [
          "What an analytical instrument has to do. Accuracy, precision, signal-to-noise, and PC-based and microfluidic instruments.",
          "Chromatography. GC, GC–MS, HPLC, LC–MS and ion chromatography.",
          "Gas analysis and composition. Thermal-conductivity and paramagnetic analysers, pH, conductivity and density.",
          "Optical measurements. Lenses, gratings, monochromators, sources and detectors, and the basics of fibre optics.",
          "Colorimeters and spectrophotometers. Beer–Lambert’s law, UV, IR, NMR, mass and atomic absorption.",
        ],
      },
      {
        code: "ICDC0335",
        title: "Analytical and Optical Instrumentation Laboratory",
        professors: ["Dr. Deblina Biswas"],
        kind: "Lab",
        credits: 1,
        outline: [
          "pH, flame photometry, viscosity, dissolved oxygen, and a gas analyser.",
          "Fluoride, Karl Fischer moisture, turbidity and conductivity.",
          "Ultrasonic flaw detection, an infrared gas analyser, and nitrate by colorimeter.",
        ],
      },
      {
        code: "ICTR0300",
        title: "Industrial Practical Training",
        professors: ["Dr. Karan Veer"],
        kind: "Project",
        credits: 2,
        outline: [
          "Training taken after the fourth semester and credited in the fifth. Two credits, with no classroom hours.",
          "Work in industry or a laboratory, written up as a report and assessed by the department.",
        ],
      },
      {
        code: "ICDC0301",
        title: "Microprocessors and Embedded Systems",
        professors: ["Dr. Sheela Tiwari"],
        kind: "Theory",
        credits: 3,
        outline: [
          "Architectures. Von Neumann and Harvard, RISC and CISC, and word lengths from 8 to 64 bits.",
          "The 8085. Pinout, instruction set, addressing, timing, the stack and interrupts.",
          "Peripherals. Memory and I/O mapping, and the 8255, 8253 and 8251.",
          "The 8086 and the 8051. Segmentation, and timers, serial communication and display interfacing on the 8051.",
          "Embedded systems. Constraints, quality attributes, hardware–software co-design, Arduino and Raspberry Pi.",
        ],
      },
      {
        code: "ICDC0331",
        title: "Microprocessors and Embedded Systems Laboratory",
        professors: ["Dr. Mahendra Kumar"],
        kind: "Lab",
        credits: 1,
        outline: [
          "Programs on the 8085 trainer, and the 8255, 8253 and 8251 cards.",
          "DC-motor and traffic-light cards, then the 8086 and 8051 trainers.",
          "Arduino with sensors, and a small board-level project.",
        ],
      },
      {
        code: "ICPR0301",
        title: "Minor Project (Phase-I)",
        professors: ["Dr. Ravi Verma"],
        kind: "Project",
        credits: 2,
        outline: [
          "An independent problem in instrumentation and control: analytical, computational, experimental, or a mix.",
          "Objectives, scope, a literature review, and early implementation of a published result.",
          "Progress reviews with the department committee, and a report before the external evaluation. The work can continue into the later project semesters.",
        ],
      },
      {
        code: "ICDC0303",
        title: "Modern Control System",
        professors: ["Dr. Mahendra Kumar"],
        kind: "Theory",
        credits: 4,
        outline: [
          "State space. Conversion to and from a transfer function, and the state transition matrix.",
          "Controllability, observability, pole placement, and full- and reduced-order observers.",
          "Nonlinear systems. Linearisation, the phase plane, singular points, and describing functions.",
          "Stability. Lyapunov’s methods and Popov’s criterion.",
          "Optimal control. Calculus of variations, Pontryagin’s principle, and the Riccati equation.",
        ],
      },
      {
        code: "ICDC0307",
        title: "Process Dynamics and Control",
        professors: ["Dr. Om Prakash Verma"],
        kind: "Theory",
        credits: 4,
        outline: [
          "Process models. Degrees of freedom, lumped and distributed models, tanks, heat exchangers, reactors and distillation.",
          "Empirical models. Step tests, first- and second-order fits, and the Padé approximation of dead time.",
          "PID. Series and parallel forms, quarter-amplitude decay, and Ziegler–Nichols and Cohen–Coon tuning.",
          "Valves and actuators. Air-to-open and air-to-close, valve characteristics and sizing, and electropneumatic converters.",
          "Applications and safety. Hazard identification, risk ranking, and a process safety management system.",
        ],
      },
      {
        code: "ICDC0339",
        title: "Simulation Laboratory",
        professors: ["Dr. Amit Kumar"],
        kind: "Lab",
        credits: 1,
        outline: [
          "Lissajous figures, first-order step and impulse response, and PID on first- and second-order plants.",
          "RLC circuits and a mass–spring–damper, then an inverted pendulum and a stirred-tank reactor.",
          "A DC motor, a DFIG wind farm, and the I–V and P–V curves of a solar panel.",
        ],
      },
      {
        code: "ICDE0305",
        title: "Testing and Calibration",
        professors: ["Dr. Karan Veer"],
        kind: "Elective",
        credits: 3,
        outline: [
          "Indian electricity rules and the Electricity Act, safety equipment, and the national electricity plan.",
          "Resolution, accuracy, precision, calibration, and Type A and Type B uncertainty.",
          "Standards. BIS, NIST, traceability, and what a working standard is for.",
          "Installation and commissioning. Site safety, power quality, and domestic and plant equipment.",
          "Maintenance and calibration practice. Tests on motors and relays, and calibration of multimeters, RTDs, pressure gauges and the dead-weight tester.",
        ],
      },
    ],
  },
];

export interface SemesterTotals {
  credits: number;
  points: number | null;
  sgpa: number | null;
}

export const semesterTotals = (semester: Semester): SemesterTotals => {
  const credits = semester.courses.reduce((sum, course) => sum + course.credits, 0);
  if (typeof semester.sgpa === "number") {
    return { credits, points: semester.sgpa * credits, sgpa: semester.sgpa };
  }
  const graded = semester.courses.every((course) => course.grade);
  if (!graded) return { credits, points: null, sgpa: null };
  const points = semester.courses.reduce(
    (sum, course) => sum + course.credits * GRADE_POINTS[course.grade!],
    0,
  );
  return { credits, points, sgpa: points / credits };
};

export const cumulativeThrough = (index: number) => {
  let points = 0;
  let credits = 0;
  for (let i = 0; i <= index; i += 1) {
    const totals = semesterTotals(semesters[i]);
    if (totals.points === null) break;
    points += totals.points;
    credits += totals.credits;
  }
  return credits === 0 ? null : points / credits;
};

export const formatGpa = (value: number) => value.toFixed(2);

export interface TaughtCourse {
  semester: number;
  session: string;
  course: Course;
}

export const coursesByProfessor = (name: string): TaughtCourse[] =>
  semesters.flatMap((semester) =>
    semester.courses
      .filter((course) => course.professors.includes(name))
      .map((course) => ({ semester: semester.number, session: semester.session, course })),
  );
