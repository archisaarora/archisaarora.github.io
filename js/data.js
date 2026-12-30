/* ------------------------------------------------------------------
   Project deep dives are in builds.js. Other portfolio content lives here.
   Add a project: push an object onto `projects`. Set `demo` to the id a file in js/demos/
   registers, or leave it out for a project with no live demo.
------------------------------------------------------------------ */
window.PORTFOLIO = {
  profile: {
    name: "Archisa Arora",
    line: "Software engineer studying computer science at Penn. I build backend systems and secure hardware, and I co-direct the club that builds Penn's rockets.",
    email: "archisaarora@gmail.com",
    github: "https://github.com/archisaarora",
    linkedin: "https://linkedin.com/in/archisaarora",
    resumePdf: "assets/Archisa_Arora_Resume.pdf?v=74b4a63"
  },

  /* The first screen. Keep these short: the projects below do the talking. */
  hero: {
    tagline: "At Penn, I co-direct four aerospace teams and lead engineering advocacy workshops through the Society of Women Engineers.",
    highlights: [
      { big: "180+", small: "Penn Aerospace members", href: "#resume-leadership", link: "View leadership roles",
        note: "I co-direct four teams building rockets, aircraft, weather balloons and jet engines across 18 project groups." },
      { big: "3rd", small: "Trading challenge", href: "#resume-awards", link: "View all awards",
        note: "I placed third in the Interactive Trading Challenge at Penn, hosted by Citadel and Citadel Securities." },
      { big: "Top 6", small: "NYC Tech Week", href: "#resume-awards", link: "View all awards",
        note: "I was a finalist at the a16z NYC Tech Week hackathon with Lightning AI and The Sentience Company." },
      { big: "200+", small: "Students I built for", href: "#p-swipemeet", link: "Explore SwipeMeet",
        note: "I co-developed SwipeMeet for Penn’s 200+ member Hack4Impact community. Students used it to share dining swipes and schedule at least ten meals." }
    ]
  },

  /* Skills, sorted by type. Shown as boxes near the bottom of the page and at the end of the resume. */
  skills: [
    { group: "Languages", items: ["TypeScript", "Python", "Java", "C++", "JavaScript", "SQL"] },
    { group: "Frameworks", items: ["Next.js", "React", "React Native", "FastAPI", "Flask", "Laravel", "PyQt5"] },
    { group: "Databases and data", items: ["PostgreSQL", "Supabase", "SQLAlchemy", "Firebase", "pandas", "PyTorch", "scikit-learn"] },
    { group: "DevOps and cloud", items: ["Cloudflare R2", "Cloudflare Stream", "AWS EC2"] },
    { group: "Security and APIs", items: ["JWT auth", "Row-level security", "REST API design", "Webhooks", "WebSockets"] },
    { group: "Testing", items: ["Vitest", "Playwright", "PGlite"] },
    { group: "Hardware and embedded", items: ["Raspberry Pi", "Teensy / FreeRTOS", "LoRa telemetry", "UART", "PWM servo control"] }
  ],

  /* Every project in the Work deck. `demo` is the id a file in js/demos/ registers.
     `wide: true` gives the demo the full width. `tag` is the short label on its tab. */
  featured: ["slot-bert", "digidetect", "securesafe", "tools", "telemetry"],
  projects: [
    {
      id: "slot-bert", name: "Slot-BERT", tag: "Computer vision", resume: true,
      resumeName: "Slot-BERT Video Segmentation", resumeStack: "Python | PyTorch | Computer Vision",
      status: "Penn course research · Not peer reviewed",
      hook: "On 606 synthetic videos, temporal K-means tracked objects better than our best neural model.",
      finding: "On 606 held-out synthetic MOVi-A videos, temporal K-means scored 34.2 mBO-V. The best learned model scored 26.4. Both benefited from remembering the previous frame.",
      summary: "We isolated Slot-BERT-inspired ideas in an ablation ladder. Each step added one change, with the same 1,024 patches per frame and the same number of segments across methods.",
      built: [
        "Carrying slots between frames added 23.8 points (95% CI 23.1–24.5). Masked prediction and a penalty for similar slots each lowered the score.",
        "Temporal K-means simply starts each frame with the previous frame’s cluster centers. It needs no learned parameters.",
        "We froze the evaluation protocol before downloading the test set and ran each method with three seeds. These results apply to synthetic scenes."
      ],
      resumePoints: [
        "Co-implemented two slot autoencoders and built the PyTorch training loop for video segmentation.",
        "Co-authored an ablation study in which a zero-parameter baseline beat the best neural model, 34.2 to 26.4 mBO-V.",
        "Implemented 5-fold cross-validation and an oracle benchmark to measure the potential gain from better tracking."
      ],
      stack: ["Video segmentation", "PyTorch", "MOVi-A"],
      links: [
        { text: "Paper (PDF)", href: "https://raw.githubusercontent.com/archisaarora/slot-bert-video-segmentation/main/paper/slot-bert-vs-kmeans-video-object-segmentation.pdf" },
        { text: "5-minute video", href: "https://youtu.be/MqnseM76ZJ8" },
        { text: "Code & results", href: "https://github.com/archisaarora/slot-bert-video-segmentation" }
      ],
      demo: "slot-bert", demoLabel: "Video segmentation · MOVi-A sample",
      demoNote: "Video-level mean best overlap (mBO-V) rewards accurate outlines and consistent object IDs across frames."
    },
    {
      id: "swipemeet", name: "SwipeMeet", tag: "Full stack", status: "Archived web app · Penn Hack4Impact", resume: false,
      hook: "Penn students used SwipeMeet to schedule at least ten meals through shared dining hall guest swipes.",
      /* Bullets shown on the Resume tab. */
      resumeStack: "TypeScript | Next.js | React | PostgreSQL | Supabase",
      resumePoints: [
        "Co-developed a full-stack dining-swipe platform for a 200+ member student organization, leading to 10+ scheduled meals.",
        "Implemented 8 row-level security policies and 6 database triggers in PostgreSQL to enforce access control and content moderation.",
        "Engineered the propose, accept and rate meal flow with calendar export, tested with Vitest, PGlite and Playwright."
      ],
      summary: "Guests, usually upperclassmen who would like to be swiped in, post when they are free for a meal. Swipers, usually underclassmen with guest swipes to share, browse those posts and send a short request.",
      /* Each entry is [technology, what it does in this project]. */
      stack: [
        ["Next.js", "pages and server routes"],
        ["TypeScript", "typed end to end"],
        ["Supabase Auth", "@upenn.edu email sign-in"],
        ["PostgreSQL", "row-level security policies, triggers, language masking"],
        ["Supabase Storage", "file uploads"],
        ["Vitest", "unit tests on in-memory Postgres"],
        ["Playwright", "end-to-end tests"]
      ],
      links: [],

    },
    {
      id: "securesafe", name: "SecureSafe", tag: "Hardware", status: "Senior project · Raspberry Pi", resume: true,
      hook: "A Raspberry Pi door lock that requires both an emailed one-time PIN and a fingerprint match.",
      /* Bullets shown on the Resume tab. */
      resumeStack: "Python | Flask | Firebase | UART serial | SMTP",
      resumePoints: [
        "Engineered a dual-servo Raspberry Pi lock with two-factor authentication via one-time PIN and fingerprint biometrics.",
        "Developed a Flask and Firebase admin dashboard enforcing three access levels and auditing entry attempts."
      ],
      summary: "A two-factor door lock on a Raspberry Pi: an emailed one-time PIN, then a fingerprint scan, then a servo drives a rack-and-pinion bolt. Senior capstone built with Nandini Venkatesh.",
      built: [
        "Flask backend that talks to an optical fingerprint sensor over UART and to servos through a PCA9685 PWM driver",
        "Firebase accounts with role-based access, root approval of new users and a login audit dashboard",
        "One-time PINs generated with Python's secrets module and delivered over SMTP"
      ],
      stack: [
        ["Python", "all backend logic"],
        ["Flask", "web app and API"],
        ["Firebase", "accounts, roles and login logs"],
        ["UART", "talks to the fingerprint sensor"],
        ["SMTP", "emails the one-time PIN"],
        ["Raspberry Pi", "runs the lock and drives the servos"]
      ],
      links: [{ text: "Code on GitHub", href: "https://github.com/archisaarora/SecureSafe" }],
      videos: [
        {label:"Lock mechanism", mechanism:true, src:"assets/securesafe/gears.mp4", caption:"After the email PIN and fingerprint match, two pinion gears slide the toothed bars (racks) to unlock the door. A four-bar linkage swings it open. After a short delay, the lock re-engages automatically."},
        {label:"V1 prototype", src:"assets/securesafe/v1.mp4", caption:"SecureSafe V1 · With the PIN and fingerprint checks in place, we tested different ways to swing the door open. We had to account for how the weight was distributed and where the motors and electronics would fit."}
      ],
    },
    {
      id: "cotraveler", name: "Co-traveler detection", tag: "Research", status: "NJIT · Data science research",
      hook: "I analyzed location records to distinguish shared routes from chance crossings.",
      summary: "Finding people who move together in spatiotemporal location data, from a research internship in NJIT's data science department with Professor David Bader.",
      built: [
        "Pipelines that preprocess up to 1.28M location records into per-entity paths",
        "Path-matching logic that flags pairs sharing multiple time-and-place points",
        "Validation against a labelled ground-truth set"
      ],
      stack: [
        ["Python", "the whole pipeline"],
        ["pandas", "loads and reshapes the pings"],
        ["scikit-learn KDTree", "explored for nearby-point search"],
        ["NetworkX", "co-travel graph"]
      ],
      links: [{ text: "Code on GitHub", href: "https://github.com/archisaarora/Archisa-Cotraveler-Algorithm" }],

    },
    {
      id: "telemetry", name: "Rocket telemetry", tag: "Aerospace software", status: "Aerospace software, Penn rocketry team", wide: true, resume: true,
      resumeName: "Rocket Live Telemetry Dashboard",
      resumeStack: "C++ | JavaScript | Teensy 4.1 | SPI | WebSockets",
      hook: "I built flight firmware and a live dashboard that streamed sensor readings at 10 Hz for Penn’s 30-person rocketry team.",
      finding: "For Penn’s 30-member IREC rocketry team, I built flight computer firmware and a live dashboard that streamed nine-axis inertial and barometric data at 10 Hz.",
      resumePoints: [
        "Engineered FreeRTOS fault tolerance with watchdog recovery and mid-flight state restoration, validated in simulation.",
        "Integrated barometer, magnetometer and IMU over SPI in C++, using quaternions to estimate 3D trajectories."
      ],
      summary: "The flight computer reads pressure and motion sensors. The ground station plots the data as it arrives so the team can review the flight and tune the rocket.",
      built: [
        "I integrated the barometer and magnetometer over SPI and used gyro readings to track orientation with quaternions.",
        "Rotating acceleration into a fixed reference frame let me estimate the flight path, vertical velocity and peak G-loads.",
        "I analyzed earlier L1 flight data for calibration errors. The new FreeRTOS watchdog and mid-flight state restoration were validated in simulation. This version has not flown."
      ],
      stack: ["C++", "JavaScript", "Teensy 4.1", "SPI", "WebSockets"],
      links: [
        { text: "Dashboard on GitHub", href: "https://github.com/UPennRocketry/live-telemetry-dashboard-v2" },
        { text: "Flight computer and ground station on GitHub", href: "https://github.com/UPennRocketry/flightcomputer-v3-rtos" }
      ],

    },
    {
      id:"digidetect", name:"DigiDetect", tag:"Machine learning", status:"Neural network · Python and NumPy",
      hook:"Draw a digit to see how my neural network reads handwriting.",
      summary:"I built a handwritten digit classifier from scratch, including the forward pass, backpropagation and gradient checks.",
      built:["Reached 95.2% accuracy on held-out digits from the project’s sample dataset.", "Compared hidden layers of 32, 64 and 128 neurons.", "Connected a drawing canvas to the Python model through a JSON API."],
      stack:["NumPy","Python","JavaScript"], links:[{text:"Code on GitHub",href:"https://github.com/archisaarora/DigiDetect"}],
      demo:"digidetect", demoLabel:"Draw a digit from 0 to 9",
      demoNote:"This browser version uses a 64-unit network trained on 5,000 MNIST samples from DigiDetect. Your drawing stays on this device."
    },
    {
      id:"tools", name:"Archisa’s Tools", tag:"macOS", status:"Native Swift app · 13 utilities",
      hook:"I built 13 native Mac utilities into the notch. Pick a tool to see it in action.",
      summary:"I built a native launcher for tasks like grabbing text, sampling colors and compressing files, all on the Mac.",
      built:["Built in ~7,400 lines of Swift, with one-line installation.", "Added a global shortcut to open the launcher.", "Grouped screen and file tools into secondary arcs."],
      stack:["Swift","macOS"], links:[{text:"Code and installation",href:"https://github.com/archisaarora/archisas-tools"}],
      screenshots: [
        ["home", "Launcher", "Archisa’s Tools arranged in an arc under the MacBook notch"],
        ["nowPlaying", "Now playing", "Music playback controls for Apple Music and Spotify"],
        ["notes", "Quick notes", "A scratchpad below the notch"],
        ["keepAwake", "Keep awake", "Options for keeping the Mac awake"],
        ["mirror", "Mirror", "Camera mirror with frame styles"],
        ["timer", "Timer", "Pomodoro focus timer with break settings"],
        ["clipboard", "Clipboard", "Searchable clipboard history"],
        ["shelf", "Shelf", "Three spaces for temporarily storing files"],
        ["textGrab", "Text grab", "Keyboard shortcut to capture text from a screen selection"],
        ["convert-filled", "Convert", "File conversion options and output formats"],
        ["pdfSign-filled", "PDF sign", "PDF page preview with signature tools"],
        ["colorPicker", "Color picker", "Color picker with HEX and RGB output options"],
        ["compress-done", "Compression", "Completed PDF compression with the file size reduction"],
        ["pdfMerge-filled", "PDF merge", "Two PDFs queued with a preview of the merged page order"]
      ],
    },
  ],

  /* The Path timeline, newest first. kind "work" entries appear under Experience, "school" under Education. */
  experience: [
    {
      kind: "work", org: "Smarttwigs", role: "Software Engineering Intern", when: "May to November 2026", dates: "May 2026 – Nov 2026",
      spotlight: "https://lnkd.in/p/gSK_Bdzh",
      points: [
        "Architected a unified identity model, migrating 18 MySQL tables through 90 versioned changesets with zero data loss.",
        "Led photo and video posting from product decisions to App Store release using Cloudflare Stream and adaptive HLS.",
        "Migrated media storage to Cloudflare R2 with zero downtime and engineered an instant rollback path."
      ]
    },
    {
      kind: "work", org: "Altheros Capital", role: "Backend Development Intern", when: "February to August 2026", dates: "Feb 2026 – Aug 2026",
      points: [
        "Engineered a FastAPI prompt-delivery engine with variant rotation, 7-day anti-repetition and an LLM fallback.",
        "Rebuilt authentication with short-lived JWTs, hashed refresh tokens, token rotation and server-side revocation.",
        "Authored 100+ automated tests spanning authentication, rate limiting, error handling and prompt delivery."
      ]
    },
    {
      kind: "school", org: "University of Pennsylvania", when: "Expected May 2028", dates: "Expected May 2028", role: "BSE in Computer Science, Minor in Statistics and Data Science",
      moreLabel: "See my campus activities",
      points: [
        "Coursework: Data Structures & Algorithms, Computer Systems, Applied Machine Learning, Linear Algebra, Statistics for Data Science, Probability, Automata & Time Complexity, Java, C++.",
        "Co-director, Penn Aerospace Club",
        "Advocacy Co-director, Penn Society of Women Engineers",
        "Developer, Hack4Impact"
      ]
    },
    {
      kind: "work", org: "New Jersey Institute of Technology", role: "Research Intern", when: "April 2024 to June 2025", dates: "Apr 2024 – Jun 2025",
      points: [
        "Engineered a pandas pipeline processing up to 1.28M spatiotemporal records to detect co-traveling individuals.",
        "Validated detections against ground-truth data, presented to 150+ scholars and faculty, and mentored 5+ students."
      ]
    },
    {
      kind: "school", org: "Middlesex County College", role: "Associate's in Mathematics", when: "2023 to 2025", dates: "2023 – 2025",
      moreLabel: "More about the program",
      points: ["Graduated with Highest Honors.", "I earned my associate’s degree in high school through the High School Scholars Program."]
    }
  ],

  resume: {
    education: [
      {
        title: "BSE in Computer Science, Minor in Statistics and Data Science",
        org: "University of Pennsylvania", when: "Expected May 2028",
        detail: "Coursework: Data Structures & Algorithms, Computer Systems, Applied Machine Learning, Linear Algebra, Statistics for Data Science, Probability, Automata & Time Complexity, Java, C++."
      },
      {
        title: "Associate's in Mathematics",
        org: "Middlesex County College", when: "2023 – 2025",
        detail: "Completed through the High School Scholars Program. Graduated with Highest Honors."
      }
    ],
    leadership: [
      {
        title: "Co-director, Penn Aerospace Club", when: "May 2026 – Present",
        detail: "Lead 180+ members across four build teams and 18 project groups. Coordinate funding, facilities and recruiting."
      },
      {
        title: "Advocacy Co-director, Penn Society of Women Engineers (SWE)",
        detail: "Represent Penn SWE in meetings with congressional offices and lead advocacy workshops at Penn Engineering."
      },
      {
        title: "Class President, Edison Academy Magnet School", when: "10/2022 – 06/2025",
        detail: "Raised $6,000+ and organized 20+ events for a school of 176 students."
      }
    ],
    awards: [
      ["Startup Internship Award", "University of Pennsylvania Venture Lab"],
      ["3rd Place, Interactive Trading Challenge at UPenn", "Citadel & Citadel Securities"],
      ["Finalist (Top 6), a16z NYC Tech Week Hackathon", "with Lightning AI and The Sentience Company"],
      ["National Merit Scholar", "$2,500 scholarship · PSAT 1520/1520"],
      ["10th Place National, Partnership with Business Project", "Future Business Leaders of America (FBLA)"],
      ["AWS EC2 Basics Certification", "Amazon Web Services"]
    ]
  }
};
