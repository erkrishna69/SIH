/**
 * NIRIKSHAN — Content & Operational Data Specifications
 * Designed for enterprise and government inspection digital infrastructure.
 */

export const LINKS = {
  portal: 'https://adminaccess.kxoproduction.in',
  login: 'https://adminaccess.kxoproduction.in',
  app: 'https://github.com/erkrishna69/SIH/releases/download/v1.0.0/NIRIKSHAN-Officer-App.apk',
  github: 'https://github.com/erkrishna69/SIH',
  report: 'https://nirikshan.kxoproduction.in/report.pdf',
  demo: 'https://youtu.be/nirikshan-sih-demo',
} as const;

// 01. The Problem — Why Old Paper Inspections Fail
export const problems = [
  {
    num: '01',
    title: 'Ghost visits & fake check-ins',
    desc: 'Inspectors can fill out paper reports claiming they visited a school or hospital without ever stepping foot on site.',
  },
  {
    num: '02',
    title: 'Unverified photos & paperwork',
    desc: 'Paper forms can be altered, lost, or backdated. Photos can be downloaded from the internet or taken days before the audit.',
  },
  {
    num: '03',
    title: 'Weeks of postal delay',
    desc: 'Paper reports take 1 to 2 weeks to reach government supervisors by mail, leaving urgent safety violations unaddressed.',
  },
  {
    num: '04',
    title: 'Guesswork & personal bias',
    desc: 'Without a clear standard, different inspectors give completely different ratings based on memory or personal mood.',
  },
] as const;

// 02. How NIRIKSHAN Works — 5 Simple Steps From Start to Finish
export const workflowSteps = [
  {
    step: '01',
    name: 'Assign',
    category: 'STEP 1: DUTY ORDERS',
    desc: 'Supervisors assign facility visits directly to the inspector’s verified government smartphone.',
  },
  {
    step: '02',
    name: 'Arrive',
    category: 'STEP 2: LOCATION LOCK',
    desc: 'App confirms the officer is within 150 meters and scans the wall QR code before unlocking.',
  },
  {
    step: '03',
    name: 'Inspect',
    category: 'STEP 3: SIMPLE CHECKLIST',
    desc: 'Officer checks fire safety, hygiene, and facilities with easy one-tap Pass, Attention, or Fail buttons.',
  },
  {
    step: '04',
    name: 'Secure',
    category: 'STEP 4: TAMPER-PROOF STAMP',
    desc: 'Photos are stamped with exact GPS coordinates and time, locked so they cannot be edited or faked.',
  },
  {
    step: '05',
    name: 'Notify',
    category: 'STEP 5: INSTANT REPORT',
    desc: 'Supervisors receive the full report in seconds and get instant alerts if safety rules are broken.',
  },
] as const;

// 03. Product Capabilities — Showcase items with compact specs
export interface CapabilityItem {
  id: string;
  stepNumber: string;
  category: string;
  title: string;
  description: string;
  image: string;
  specs: {
    label: string;
    value: string;
  }[];
}

export const productCapabilities: CapabilityItem[] = [
  {
    id: 'auth',
    stepNumber: '01',
    category: 'VERIFIED SIGN-IN',
    title: 'Verified Officer Sign-In',
    description:
      'Every officer logs in using their government ID on their assigned phone. The app locks to their phone hardware so nobody else can take their place.',
    image: '/app-screen-1-login.png',
    specs: [
      {
        label: 'PHONE LOCK',
        value: 'App binds to the officer’s phone hardware to prevent sharing logins or faking accounts.',
      },
      {
        label: 'SECURE SESSIONS',
        value: 'Automatic session security protects official records even if the phone is lost.',
      },
      {
        label: 'ANTI-CHEAT',
        value: 'Detects and immediately blocks fake-location apps, mock GPS, and computer emulators.',
      },
      {
        label: 'AUDIT LOG',
        value: 'Every sign-in attempt is recorded with time and location in the central government ledger.',
      },
    ],
  },
  {
    id: 'presence',
    stepNumber: '02',
    category: 'PHYSICAL ARRIVAL',
    title: 'Arrival at Facility (150m GPS + Wall QR)',
    description:
      'To prevent fake check-ins from home, the officer must physically reach the building within 150 meters and scan the official QR code on site.',
    image: '/app-screen-2-dashboard.png',
    specs: [
      {
        label: '150m GPS LOCK',
        value: 'The inspection form stays locked until satellite GPS confirms the officer is at the building.',
      },
      {
        label: 'WALL QR CODE',
        value: 'Scanning the facility wall QR code proves the inspector is standing directly at the entrance.',
      },
      {
        label: 'PHONE HEALTH',
        value: 'Phone battery, GPS signal quality, and network status are visible to supervisors.',
      },
      {
        label: 'DIRECT DISPATCH',
        value: 'Supervisors can assign urgent or surprise inspections that appear on the officer’s phone instantly.',
      },
    ],
  },
  {
    id: 'checklist',
    stepNumber: '03',
    category: 'DIGITAL AUDIT',
    title: 'One-Tap Checklist & Automatic Scoring',
    description:
      'The officer inspects fire exits, clean water, first aid, and registers using clear yes/no buttons. The safety score updates automatically without guesswork.',
    image: '/app-screen-3-audit.png',
    specs: [
      {
        label: 'STANDARD RULES',
        value: 'Clear guidelines covering Fire Safety, Cleanliness, First Aid, and Emergency Exits.',
      },
      {
        label: 'INSTANT SCORE',
        value: 'Scores are calculated automatically by computer—preventing biased grades or altered results.',
      },
      {
        label: 'WORKS OFFLINE',
        value: 'Inspectors can complete the checklist even in underground basements with zero phone signal.',
      },
      {
        label: 'MANDATORY PROOF',
        value: 'Any failed item requires snapping a live photo on the spot before the report can be submitted.',
      },
    ],
  },
  {
    id: 'report',
    stepNumber: '04',
    category: 'INSTANT DELIVERY',
    title: 'Instant Report Delivered to Head Office',
    description:
      'The completed inspection is sealed with a digital tamper-proof lock and delivered to the central state dashboard in seconds.',
    image: '/app-screen-4-report.png',
    specs: [
      {
        label: 'PERMANENT RECORD',
        value: 'The inspection report is sealed digitally and cannot be altered or deleted afterwards.',
      },
      {
        label: 'INSTANT ALERT',
        value: 'Headquarters receives an immediate red-flag alert if critical safety violations are found.',
      },
      {
        label: 'GPS PROOF',
        value: 'Certifies the exact satellite location and time when the report was submitted.',
      },
      {
        label: 'CLOUD BACKUP',
        value: 'Safely saved to government cloud servers with encrypted photo storage.',
      },
    ],
  },
];

// 04. Security Architecture Specifications
export interface SecurityFeature {
  title: string;
  category: string;
  description: string;
  standard: string;
}

export const securityArchitecture: SecurityFeature[] = [
  {
    title: 'Locked to Registered Government Phones',
    category: 'DEVICE SECURITY',
    description: 'Each officer login is tied strictly to their assigned smartphone. It cannot be used from random laptops, personal tablets, or shared accounts.',
    standard: 'Device Fingerprint',
  },
  {
    title: 'Must Be On Site (150m GPS + QR Code)',
    category: 'LOCATION PROOF',
    description: 'Officers must stand within 150 meters of the building and scan the physical wall QR code before the checklist can even open.',
    standard: '150m GPS Boundary',
  },
  {
    title: 'Tamper-Proof Live Photos',
    category: 'PHOTO EVIDENCE',
    description: 'Photos must be snapped live inside the app. Time, date, and exact GPS coordinates are watermarked directly on the image so old gallery pictures cannot be used.',
    standard: 'Live Watermarking',
  },
  {
    title: 'Permanent Tamper-Proof Audit Trail',
    category: 'TRANSPARENCY',
    description: 'Every inspection report is locked with a permanent digital seal. Reports cannot be secretly altered or deleted after submission.',
    standard: 'Tamper-Proof Seal',
  },
  {
    title: 'Clear Roles for Every Level',
    category: 'ACCESS CONTROL',
    description: 'Field officers conduct visits, zonal directors review reports, and ministry heads oversee state-wide compliance with protected permissions.',
    standard: 'Secure Permissions',
  },
  {
    title: 'Works Completely Without Internet',
    category: 'OFFLINE READY',
    description: 'If an inspector is in a remote village or underground basement with zero signal, the app works smoothly offline and syncs safely when signal returns.',
    standard: 'Offline Storage',
  },
];

// 05. Measurable Outcomes / Real-World Benefits
export const impactMetrics = [
  {
    metric: 'Instant',
    label: 'Immediate Delivery',
    description: 'Inspection reports arrive at headquarters in seconds, replacing 2-week postal mail delays.',
  },
  {
    metric: '100%',
    label: 'Fair & Standardized',
    description: 'Every hospital, school, and facility is evaluated using the exact same transparent rules.',
  },
  {
    metric: 'Zero',
    label: 'No Fake Check-ins',
    description: 'Inspectors must physically be within 150 meters of the building to unlock the checklist.',
  },
  {
    metric: '< 1s',
    label: 'Instant Safety Alerts',
    description: 'Dangerous violations trigger immediate red-flag warnings directly on the supervisor’s screen.',
  },
] as const;

// 06. Common Questions in Plain English
export const faqItems = [
  {
    id: '01',
    question: 'How does NIRIKSHAN prove an inspector actually visited the building?',
    answer:
      'NIRIKSHAN uses two foolproof checks: First, the officer’s phone must be confirmed within 150 meters of the building via satellite GPS. Second, the officer must physically scan a unique QR code mounted on the facility wall. The inspection checklist cannot open unless both checks pass.',
  },
  {
    id: '02',
    question: 'What happens if there is no mobile network or internet on site?',
    answer:
      'NIRIKSHAN works 100% offline. Once assigned, the officer can complete the entire inspection, score the facility, and snap evidence photos even in basements or remote rural areas with zero signal. Everything automatically syncs to headquarters the moment an internet connection is found.',
  },
  {
    id: '03',
    question: 'Can someone else take the inspection on the officer’s behalf?',
    answer:
      'No. The app is securely locked to the officer’s specific registered government smartphone. It cannot be opened on any other phone or computer, and built-in anti-cheat tools block fake GPS apps and emulator software.',
  },
  {
    id: '04',
    question: 'Can an officer upload old photos from their phone gallery or WhatsApp?',
    answer:
      'No. All photos must be captured live inside the NIRIKSHAN app camera. Each photo is permanently stamped with the exact date, time, and GPS coordinates right on the image, making it impossible to upload old or fake photos.',
  },
  {
    id: '05',
    question: 'Who can see the inspection reports and scores?',
    answer:
      'Only authorized government officials. Field officers only see their own assigned duties, while District and State Supervisors have a secure online portal to review scores, inspect photos, and monitor city-wide compliance in real time.',
  },
  {
    id: '06',
    question: 'Why does NIRIKSHAN include live facility cameras?',
    answer:
      'Authorized government facilities have live video feeds connected to the supervisor’s central dashboard. Supervisors can check real-time conditions on site during or before visits to confirm activity without traveling.',
  },
] as const;

// Technology stack references for the technical architecture section
export interface TechItem {
  layer: string;
  tech: string;
  role: string;
  specs: string;
}

export const techStackData: TechItem[] = [
  {
    layer: 'Field Officer App',
    tech: 'React Native (Android)',
    role: 'Mobile Inspection App',
    specs: 'Works offline, checks 150m GPS distance, locks to phone hardware, takes watermarked photos.',
  },
  {
    layer: 'Secure Head Office API',
    tech: 'Fastify & Node.js',
    role: 'Central Server',
    specs: 'Receives reports securely, blocks unauthorized access, instantly alerts supervisors of violations.',
  },
  {
    layer: 'Live Communication',
    tech: 'WebSockets & WebRTC',
    role: 'Live Cameras & Radar',
    specs: 'Streams live CCTV facility camera feeds and real-time officer check-in alerts to headquarters.',
  },
  {
    layer: 'Central Database',
    tech: 'MongoDB Atlas Cloud',
    role: 'Permanent Record Ledger',
    specs: 'Stores inspection scores, GPS history, and photo archives with high-security encryption.',
  },
];

// Backward compatibility exports for legacy imports
export const impactCards = impactMetrics.map((m) => ({
  title: m.label,
  desc: m.description,
}));

export const technologyCards = techStackData.map((t, idx) => ({
  id: String(idx),
  category: t.layer,
  primaryTech: t.tech,
  capabilities: t.specs,
  logo: 'react' as const,
}));

export const verificationItems = securityArchitecture.map((s) => ({
  label: s.category,
  value: s.standard,
  icon: 'jwt' as const,
}));

export const techStack = techStackData;
export const techSpecs = verificationItems;

