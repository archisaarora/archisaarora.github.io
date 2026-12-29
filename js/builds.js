// Each branch has a stage, a source path (or private component), a question and an explanation.
const builds = {
  "slot-bert": {
    repo:"slot-bert-video-segmentation",
    intro:"Does a model need to learn what an object looks like to follow it across frames? In our three-person Penn study, I co-implemented the slot autoencoder and its recurrent version, built the PyTorch training loop and implemented five-fold cross-validation and an oracle benchmark.",
    branches:[
      ["Experiment design","PROTOCOL.md","How do you isolate one idea?","We kept the patch count and number of segments fixed, then changed one component at a time. We froze the protocol before scoring 606 held-out MOVi-A videos."],
      ["Object memory","src/slotcourse/models/slots.py","What happens between frames?","Our recurrent model carries the previous frame’s object representations into the next frame. That single change raised video mask overlap from 2.6 to 26.4 mBO-V."],
      ["Control","src/slotcourse/baselines/kmeans.py","Could clustering use that same memory?","Our temporal K-means baseline starts with the previous cluster centers. It scored 34.2 without training. Comparing against fresh clusters alone would have overstated the value of learning."],
      ["Evaluation","src/slotcourse/metrics.py","Why score a whole video?","A mask can look right in every frame while its identity keeps changing. Video-level overlap rewards consistent identities. The results describe synthetic scenes and may differ on real footage."]
    ]
  },
  swipemeet:{
    intro:"Our team built a way for Penn students to share guest dining swipes. I worked across the Next.js interface, Supabase backend and tests. Students scheduled at least ten meals.",
    branches:[
      ["Sign in","Supabase Auth","Who can join?","A one-time code verifies a Penn email address. After sign-in, students choose whether to share a swipe or request one. Those roles determine which side of the matching flow they see."],
      ["Requests","PostgreSQL","Where do permissions belong?","Our database enforces access through row-level security policies backed by triggers. A client can change its interface, but it still has to pass database checks. The extra work is testing each role and request state."],
      ["Meetup","Next.js · Leaflet","When does a request become a plan?","Acceptance opens a private chat. Either person can suggest a dining hall and time. Once they agree, a map and calendar export help them follow through without retyping the details."],
      ["Verification","Vitest · PGlite · Playwright","Why use two kinds of tests?","PGlite runs database checks in memory during development. Playwright exercises the browser flow, where a correct database update can still leave a student looking at the wrong screen."]
    ]
  },
  securesafe:{
    repo:"SecureSafe",
    intro:"Nandini Venkatesh and I built a Raspberry Pi door lock for our senior capstone. The challenge was connecting a web account to a physical bolt without letting a single credential open the door.",
    branches:[
      ["Access","backend/firebase_utils.py","Who gets to use the lock?","Firebase stores accounts, roles and login records. An administrator approves new users, so registering an email address alone does not grant access."],
      ["Email code","backend/smtp_utils.py","What does the first check prove?","Python generates a one-time PIN and SMTP delivers it to the account’s inbox. This checks access to the email account, at the cost of depending on mail delivery."],
      ["Fingerprint","backend/fingerprint_logic.py","Why add a physical check?","The Pi communicates with an optical fingerprint reader over UART. A valid email code gets the user to this step. A matching scan is still required at the door."],
      ["Actuation","backend/servo_controller.py","How does software move the bolt?","A PCA9685 driver generates the servo control pulses. A rack and pinion converts rotation into linear bolt travel, so mechanical alignment matters even when both checks succeed."]
    ]
  },
  cotraveler:{
    repo:"Archisa-Cotraveler-Algorithm",
    intro:"At NJIT, I studied how to find people who travel together in location records. The public implementation keeps the pipeline in one file. Explore its functions below.",
    branches:[
      ["Group","create_paths()","What counts as a path?","Each identifier maps to a list of latitude, longitude and time tuples. Grouping first makes it possible to compare two people’s observations across a trip."],
      ["Index","build_kdtree()","How can a search narrow the field?","A KDTree indexes coordinates for nearby-point queries. The published pair comparison still loops over pairs, so the index alone does not eliminate that scaling cost."],
      ["Compare","find_overlapping_paths()","Is one crossing enough?","The published function intersects sets of recorded tuples and defaults to two shared observations. Exact matching can miss slightly offset readings."],
      ["Review","visualize_network()","How do you inspect the pairs?","NetworkX represents travelers as nodes and candidate matches as edges. A cluster can suggest a shared route, but location overlap alone cannot establish why people traveled together."]
    ]
  },
  telemetry:{
    repo:"PennHPRFlightTelemetryDashboard",
    base:"flightcomputerv1_code-dashboard-with-platformio/flightcomputerv1_code-dashboard-with-platformio/",
    intro:"I built flight firmware and a live dashboard for Penn’s 30-person rocketry team. The flight computer streams motion and pressure data ten times a second. These branches follow my earlier PlatformIO build.",
    branches:[
      ["Board setup","platformio.ini","Where does the firmware run?","PlatformIO defines the build environment for the Teensy 4.1. Keeping the target configuration with the code gives teammates a shared starting point for compiling the firmware."],
      ["Sensor reads","src/main.cpp","How do readings reach the processor?","The firmware reads the accelerometer and gyroscope over SPI. It converts the gyro readings from radians to degrees per second, so the dashboard has to use the same units."],
      ["Orientation","Rocket Dashboard.html","Which way is up?","The accelerometer rotates with the rocket. I used gyro rates to update a quaternion, then rotated acceleration into a fixed world frame. Small orientation errors can accumulate as velocity and position drift."],
      ["Ground station","Rocket Dashboard.html","What did the team learn after flight?","The dashboard makes it possible to compare measurements over time. I used L1 flight data to locate apogee and diagnose sensor calibration problems before the competition flight."]
    ]
  },
  digidetect:{
    name:"DigiDetect", tag:"Machine learning", repo:"DigiDetect",
    intro:"I built a digit recognizer in Python and NumPy to understand how a network learns. I wrote the forward pass and backpropagation, then connected the model to a drawing canvas.",
    branches:[
      ["Pixels","digidetect/data.py","Why use 196 inputs?","Pooling a 28 × 28 MNIST image into a 14 × 14 grid cuts the input count by three quarters. Training gets cheaper, but a thin stroke can disappear in the process."],
      ["Network","digidetect/nn.py","How does a drawing become a digit?","A hidden layer uses ReLU to combine pixels into features. Softmax converts the output scores into probabilities for digits zero through nine. I compared hidden widths of 32, 64 and 128."],
      ["Gradient check","tests/test_nn.py","How do you catch a wrong derivative?","I compared gradients from backpropagation with numerical estimates made by nudging parameters and measuring the change in loss. The extra evaluations are expensive, so this belongs in a small test."],
      ["Prediction","digidetect/server.py","What happens when someone draws?","The browser sends the drawing through a JSON API to the Python model. Trying handwriting outside MNIST exposes differences in stroke width and placement that a test-set score can hide."]
    ]
  },
  tools:{
    name:"Archisa’s Tools", tag:"Native macOS", repo:"archisas-tools", base:"Sources/ArchisaTools/",
    intro:"I built a Swift utility that puts 13 everyday tools in the MacBook notch. A global shortcut opens the panel, and files and screen captures stay on the Mac.",
    branches:[
      ["Shortcuts","Core/HotKeys.swift","How do you reach a tool mid-task?","Control–Option–Space opens the launcher from another app. Keyboard access also gives people a way in without aiming at the narrow area around the camera."],
      ["Launcher","Core/Notch.swift","How do 13 tools fit in a small space?","The launcher groups related screen and file tools into secondary arcs. That adds a step for some actions but keeps the first set of choices easy to scan."],
      ["Text capture","Tools/TextGrab.swift","Why read text locally?","Optical character recognition turns a selected screen region into text. Processing on the Mac keeps the screenshot on the device, including any private details inside the selection."],
      ["Video","Tools/VideoShrinker.swift","What if a file has to fit an upload limit?","The user specifies a target size. Longer videos have less room per second at the same size, so fitting a strict limit can cost picture quality."]
    ]
  }
};
