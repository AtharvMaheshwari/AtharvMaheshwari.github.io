/* =========================================================
   PROJECT DATA — edit this file to add / change projects.
   Each project gets a card on the Projects tab and its own
   detail page (#/project/<id>) generated automatically.

   viewer: "rover" | "saddle" | undefined  (3D viewer on the page)
   To use a real CAD export later, add  model: "models/rover.glb"
   ========================================================= */
window.PROJECTS = [
  {
    id: "btp",
    cat: "physics",
    featured: true,
    title: "B.Tech Project: Superconductivity & the Josephson Effect",
    short: "Final-year project on superconducting Josephson junctions. Write-up coming soon.",
    meta: "B.Tech Project · IIT Bombay · In progress (Present)",
    tags: ["Superconductivity", "Josephson junctions", "RCSJ model"],
    viewer: "josephson",
    viewerHint: "A toy model of one Josephson junction (the RCSJ model). Raise the bias current past the critical value and the phase starts to run, which is a voltage appearing across the junction.",
    sections: [
      { h: "The physics, briefly", items: [
        "In a <strong>superconductor</strong>, electrons form Cooper pairs that share one macroscopic phase, and current flows with zero resistance",
        "A <strong>Josephson junction</strong> is two superconductors separated by a thin barrier. Pairs tunnel across with no voltage applied: <strong>I = I<sub>c</sub> sin φ</strong>, where φ is the phase difference",
        "With a voltage across it, the phase winds at a fixed rate: <strong>dφ/dt = 2eV/ħ</strong>. This is the AC Josephson effect",
        "In the RCSJ picture the phase behaves like a particle sliding in a tilted <strong>washboard potential</strong>. Trapped in a well means zero voltage, rolling down the slope means a finite voltage. This is the figure above"
      ]},
      { h: "The project", items: [
        "<em>Details coming soon. This page will be filled in once the project write-up is ready.</em>"
      ]}
    ],
    links: []
  },
  {
    id: "mars-rover",
    cat: "engineering",
    featured: true,
    title: "Mars Rover Team",
    short: "Semi-autonomous rover for extreme terrain. 5-DOF arm, custom gearboxes, new suspension.",
    meta: "IIT Bombay · Guide: Prof. P. J. Guruprasad · Oct 2023 – Present",
    tags: ["SolidWorks", "Cycloidal drive", "Inverse kinematics", "PID", "ORFL suspension"],
    stats: [
      { n: 1, suffix: "st", label: "in India · URC 2023" },
      { n: 2, suffix: "nd", label: "ERC 2025" },
      { n: 40, suffix: "", label: "team members" },
      { n: 12, suffix: "", label: "engineers mentored" }
    ],
    viewer: "rover",
    model: "models/rover.glb",   // drop your CAD export here (GLB). Falls back to the stylised rover if missing.
    viewerHint: "Interactive model — a stylised rover built in code. Drag to orbit, scroll to zoom. Swap in the real CAD export any time.",
    sections: [
      { h: "Team achievements", items: [
        "Part of a 40-member team building a semi-autonomous rover for extreme terrains",
        "Ranked <strong>1st in India</strong> at <strong>University Rover Challenge 2023</strong>, USA",
        "Ranked <strong>2nd</strong> at <strong>European Rover Challenge (ERC) 2025</strong>",
        "Secured <strong>1st place</strong> in <strong>Astrobiology Expedition Mission</strong> at IRC 2023, BITS Pilani"
      ]},
      { h: "Senior Design Engineer · Robotic Arm Subsystem", sub: "Oct 2023 – Apr 2025", items: [
        "Designed a <strong>5-DOF high-precision robotic arm</strong> using a custom zero-backlash cycloidal gearbox, replacing a bulkier 6-DOF arm",
        "Achieved millimeter-level precision using <strong>encoder feedback</strong>, <strong>inverse kinematics</strong>, and <strong>PID control</strong>, enabling tasks such as autonomous keyboard typing",
        "Developed a <strong>differential gearbox</strong> and a <strong>4-bar linkage differential</strong> to improve rover stability",
        "Enhanced suspension performance by switching from Rocker-Bogie to <strong>ORFL suspension</strong>",
        "Designed a split-wheel system reducing camber in the rover suspension, reducing bending loads and increasing chassis lifetime"
      ]},
      { h: "Mechanical & R&D Lead", sub: "May 2025 – Present", items: [
        "Mentoring a team of <strong>12 engineers</strong> across Robotic Arm, Life Detection & Mobility subsystems",
        "Engineering a compact <strong>zero-backlash strain-wave gearbox</strong> as an upgrade to the cycloidal system",
        "Implementing <strong>explicit steering control</strong> for enhanced yaw dynamics and chassis stability",
        "Developing a <strong>multilayered gearbox</strong> to increase reduction ratio while reducing size, and a <strong>BLDC-driven belt system</strong> for arm stabilization"
      ]}
    ],
    links: []
  },
  {
    id: "ion-trap",
    cat: "physics",
    featured: true,
    title: "Ion Traps & Mechanical Analog",
    short: "A 3D-printed rotating saddle that traps a ball the way a Paul trap traps an ion.",
    meta: "Research · Prof. Kantimay Das Gupta · IIT Bombay · Jan 2025 – Jul 2025",
    tags: ["Paul trap", "Floquet theory", "Numerical analysis", "Fusion 360", "3D printing"],
    stats: [
      { n: 280, suffix: " s", label: "bound trajectory achieved" }
    ],
    viewer: "saddle",
    viewerHint: "Live simulation of the rotating-saddle trap. Change the angular velocity and watch the ball escape or stay trapped.",
    sections: [
      { h: "What I did", items: [
        "Studied systems that trap ions in oscillating electric fields (<strong>Paul traps</strong>), creating a 3D pseudo-potential well using electrodes of specific geometries, and applied concepts from Floquet theory and numerical analysis",
        "Designed and fabricated a <strong>3D-printed rotating-saddle</strong> mechanical analog of an ion trap, using Fusion360 software",
        "Analytically determined and experimentally verified the angular velocity required for stability of a sphere on a rotating saddle",
        "Experimentally achieved a <strong>bound trajectory</strong> for a sphere lasting nearly <strong>280 seconds</strong> at optimal angular velocity",
        "Derived the <strong>effective trajectory</strong> of the <strong>centre of mass</strong> for an extended object and refined the surface geometry so that the centre of mass follows the desired hyperbolic-paraboloid (saddle) path"
      ]}
    ],
    links: [{ t: "Project docs", u: "https://drive.google.com/drive/folders/1RZL29PEBHscIB5iPaX2fxlUUSOwS8Cmf?usp=drive_link" }]
  },
  {
    id: "qubits",
    cat: "physics",
    featured: true,
    title: "Nonlinear Resonances & Qubit Protection",
    short: "Using KAM theory and stable fixed points in Josephson junctions to suppress decoherence.",
    meta: "Research · Prof. Sudhir Ranjan Jain · UM-DAE CBS · Aug 2024 – Present",
    tags: ["Josephson junctions", "KAM theorem", "Decoherence", "Nonlinear dynamics"],
    sections: [
      { h: "What I'm doing", items: [
        "Analyzing stable <strong>elliptical</strong> and unstable <strong>hyperbolic fixed points</strong> in macroscopic quantum systems, such as <strong>Josephson junctions</strong>, to understand system dynamics under varying parameters and optimize stability",
        "Studying effects of perturbations in the system based on fundamentals of the <strong>Kolmogorov-Arnold-Moser (KAM)</strong> theorem",
        "Optimizing parameters to inhibit <strong>information leakage</strong> and suppress <strong>decoherence</strong> caused by quantum tunneling"
      ]}
    ],
    links: [{ t: "Project docs", u: "https://drive.google.com/drive/folders/1HFPn3pBd4mlQ3tofxoQ-okUgR5Z5DSKl?usp=drive_link" }]
  },
  {
    id: "surface-states",
    cat: "physics",
    title: "Surface States in Periodic Potentials",
    short: "Shockley vs Tamm states in finite 1-D crystals, extended to 3-D surface bands.",
    meta: "Course project · Prof. Hridis Pal · Condensed Matter Physics · Aug – Nov 2025",
    tags: ["Condensed matter", "Band inversion", "Shockley states", "Tamm states"],
    sections: [{ h: "Highlights", items: [
      "Analyzed the conditions for <strong>Shockley surface states</strong> in finite 1-D periodic potentials, incorporating physically correct <em>decaying-wavefunction</em> boundary conditions at crystal edges",
      "Differentiated <strong>Shockley</strong> and <strong>Tamm</strong> states by studying their distinct origins: band inversion versus surface potential discontinuities",
      "Extended the model to three dimensions, presenting theoretical <strong>surface bands</strong> and explaining their implications for electronic conductivity in materials such as diamond and metals"
    ]}],
    links: [{ t: "Project docs", u: "https://drive.google.com/drive/folders/1nk-7GmqD-V8RLlTT0aw0bUeXHAgEGVTK" }]
  },
  {
    id: "star-clusters",
    cat: "physics",
    title: "Star Clusters with GROWTH-India Telescope",
    short: "Photometry of open clusters to get distance, mass function and age.",
    meta: "Course project · Prof. Varun Bhalerao · Astrophysics · Aug – Nov 2025",
    tags: ["Photometry", "H-R diagram", "Isochrones", "Astrophysics"],
    sections: [{ h: "Highlights", items: [
      "Procured live <strong>GIT</strong> observations of two open clusters and performed photometric reduction in the <em>u, g, r, i</em> bands to extract apparent magnitudes and compute <strong>stellar temperatures</strong> from color indices (g-r, g-i, u-g)",
      "Estimated <strong>cluster distances</strong> and <strong>absolute magnitudes</strong> of stars by aligning the observed sequence with the standard <strong>Hertzsprung-Russell (H-R) diagram</strong>, and plotted absolute magnitude against temperature",
      "Determined the <strong>Spectral Type</strong> and <strong>Luminosity Class</strong> of each star to estimate its <strong>stellar mass</strong>",
      "Constructed the <strong>cluster mass function</strong> and fitted theoretical isochrones to estimate the <strong>age of the cluster</strong>"
    ]}],
    links: [{ t: "Project docs", u: "https://drive.google.com/drive/folders/1A_FQBPFfBGAy_gLLGw70J83VYa1khj9m" }]
  },
  {
    id: "impact-circuit",
    cat: "physics",
    title: "Electronic Circuit for a Mechanical Impact System",
    short: "Chaos between period-1 and period-2 in soft/hard impacting oscillators, in circuit form.",
    meta: "Course project · Prof. Punit Parmananda · Non-Linear Dynamics · Aug – Nov 2024",
    tags: ["Chaos", "Bifurcations", "Analog circuits"],
    sections: [{ h: "Highlights", items: [
      "Performed stability analysis of mechanical <strong>soft</strong> and <strong>hard</strong> impact systems and developed their corresponding <strong>electrical circuit analogs</strong>",
      "Observed a narrow band of <strong>chaos</strong> between period-1 and period-2 regimes of displacement amplitudes, with bifurcations arising from variations in soft-impact distance or system energy",
      "Presented the work as part of a three-member team to a class of 65 students, illustrating how <strong>chaotic behavior</strong> manifests in nonlinear systems"
    ]}],
    links: [{ t: "Project docs", u: "https://drive.google.com/drive/folders/1lfOzaXCqHNLfUTIKyEZ1M0EY2NAypU2-" }]
  },
  {
    id: "grover",
    cat: "physics",
    title: "Grover's Quantum Search · Qiskit",
    short: "n-qubit Grover search with custom oracles and diffusion operators.",
    meta: "Course project · Prof. Siddhartha Santra · Quantum Information & Computing · Aug – Nov 2025",
    tags: ["Qiskit", "Python", "Quantum algorithms"],
    sections: [{ h: "Highlights", items: [
      "Implemented <strong>Grover's Quantum Search Algorithm</strong> for <em>n</em>-qubit systems (search space of size <strong>2<sup>n</sup></strong>) using the QISKIT framework in Python",
      "Designed custom <strong>oracles</strong> and <strong>diffusion operators</strong> to detect one or more marked states in an unsorted quantum database",
      "Explored practical challenges in implementing Grover's algorithm on existing <strong>quantum hardware</strong> and compared its performance with classical search methods"
    ]}],
    links: [{ t: "Project docs", u: "https://drive.google.com/drive/folders/1IpcOO9ZUJ7aat4ft4y0939lnbu3oFc8u" }]
  },
  {
    id: "gyro-controller",
    cat: "engineering",
    title: "Gyroscopic Motion Controller",
    short: "Kalman-filtered IMU controller driving a custom 3+1 DOF arm.",
    meta: "Digital Electronics Lab · Jan – Apr 2025",
    tags: ["MPU6050", "Kalman filter", "Embedded", "Robotics"],
    sections: [{ h: "Highlights", items: [
      "Built a motion-sensing controller using <strong>MPU6050</strong> (gyro + accelerometer)",
      "Applied a <strong>Kalman Filter</strong> for noise reduction and stable estimation",
      "Designed and controlled a custom 3+1 DOF actuated arm using the self-built controller"
    ]}],
    links: []
  },
  {
    id: "braillify",
    cat: "entrepreneurship",
    featured: true,
    title: "Braillify · Electronic Braille Device",
    short: "Low-cost 8-dot refreshable Braille display with electromagnetic pin actuation.",
    meta: "Entrepreneurship project · Dec 2024 – Present",
    tags: ["Product design", "Electromagnetics", "Bluetooth / Wi-Fi", "Accessibility"],
    sections: [{ h: "Highlights", items: [
      "Innovating a <strong>digital Braille</strong> device featuring <strong>8-dot Braille</strong> for expanded character representation",
      "Developed an <strong>electromagnetic actuation system</strong> for individual Braille pins, enabling dynamic real-time text display",
      "Integrated <strong>Bluetooth</strong> and <strong>Wi-Fi</strong> for wireless connectivity and added a built-in multipurpose Braille keyboard",
      "Optimized device design for <strong>cost-effective manufacturing</strong> by refining components, reducing complexity, and minimizing material use, making the device more accessible and affordable"
    ]}],
    links: []
  }
];

window.CATS = {
  all: "All",
  physics: "Physics",
  engineering: "Engineering",
  entrepreneurship: "Entrepreneurship & Design"
};

/* =========================================================
   RESOURCES PAGE
   - Project documents are pulled automatically: any project
     link whose label contains "doc" (e.g. "Project docs")
     shows up on the Resources page. To add a Drive folder for
     a project, add  { t: "Project docs", u: "<drive link>" }
     to that project's `links`.
   - Extra items go here. type: "pdf" | "drive" | "link" | "code"
   ========================================================= */
window.RESOURCES = [
  { title: "Curriculum Vitae", desc: "Latest CV (PDF)", url: "./Atharv_Maheshwari_CV.pdf", type: "pdf" }
  // { title: "QM notes", desc: "My notes for Quantum Mechanics I & II", url: "https://drive.google.com/...", type: "drive" },
];

/* =========================================================
   FIGURES (project pages)
   By default each project page looks for:
     images/projects/<id>/fig1.jpg
   and shows it if the file exists (hidden otherwise).
   For more / custom images add to the project:
     figures: [ { src: "images/projects/ion-trap/saddle.jpg", cap: "3D-printed rotating saddle" }, ... ]
   ========================================================= */

/* =========================================================
   COURSE NOTES (Resources tab)
   Empty url = shows "notes coming soon". When a scanned PDF is
   ready, drop it in /notes and set url: "notes/<file>.pdf"
   (or paste a Google Drive link). key:true adds a star.
   ========================================================= */
window.COURSE_NOTES = [
  { group: "Physics", course: "Quantum Mechanics I & II", key: true, url: "" },
  { group: "Physics", course: "Classical Mechanics", url: "" },
  { group: "Physics", course: "Electromagnetic Theory", url: "" },
  { group: "Physics", course: "Statistical Mechanics", url: "" },
  { group: "Physics", course: "Nonlinear Dynamics", url: "" },
  { group: "Physics", course: "Waves and Oscillations", url: "" },
  { group: "Physics", course: "Condensed Matter Physics", url: "" },
  { group: "Physics", course: "Thermodynamics", url: "" },
  { group: "Physics", course: "Quantum Information Computing", url: "" },
  { group: "Physics", course: "Astrophysics", url: "" },
  { group: "Mathematics", course: "Linear Algebra", url: "" },
  { group: "Mathematics", course: "Differential Equations", url: "" },
  { group: "Mathematics", course: "Complex Analysis & Integral Transforms", url: "" },
  { group: "Mathematics", course: "Multivariable Calculus", url: "" },
  { group: "Mathematics", course: "Numerical Analysis", url: "" },
  { group: "Electronics", course: "Electronics Engineering", url: "" }
];
