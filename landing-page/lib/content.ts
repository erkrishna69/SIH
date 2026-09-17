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

// 01. The Problem — Editorial / Enterprise Analysis
export const problems = [
  {
    num: '01',
    title: 'Unstructured inspections',
    desc: 'Paper-based checklists and subjective notes cause wide variance in facility evaluations across jurisdictions.',
  },
  {
    num: '02',
    title: 'Weak evidence trails',
    desc: 'Traditional reports lack cryptographic binding between physical premises, verified timestamps, and captured photos.',
  },
  {
    num: '03',
    title: 'Delayed verification',
    desc: 'Supervisory headquarters often receive inspection findings days or weeks after field visits, delaying corrective action.',
  },
  {
    num: '04',
    title: 'Limited accountability',
    desc: 'Without automated dual-factor geo-presence gates, physical attendance at remote facilities cannot be definitively proven.',
  },
] as const;

// 02. How NIRIKSHAN Works — Connected Operational Timeline
export const workflowSteps = [
  {
    step: '01',
    name: 'Capture',
    category: 'ASSIGNMENT',
    desc: 'Unannounced or scheduled duty orders are cryptographically pushed to the officer’s bound device.',
  },
  {
    step: '02',
    name: 'Verify',
    category: 'GEOFENCE GATE',
    desc: 'Physical presence is confirmed via 150m GPS boundary check and premises QR token validation.',
  },
  {
    step: '03',
    name: 'Inspect',
    category: 'STATUTORY AUDIT',
    desc: 'Officer completes standardized Ministry checklists with real-time on-device compliance scoring.',
  },
  {
    step: '04',
    name: 'Review',
    category: 'EVIDENCE SEAL',
    desc: 'Geo-tagged media and checklist logs are compiled into an immutable SHA-256 sealed audit package.',
  },
  {
    step: '05',
    name: 'Act',
    category: 'SUPERVISION',
    desc: 'High-risk violations trigger instantaneous WebSockets alerts on the central administrative console.',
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
    category: 'IDENTITY & ACCESS',
    title: 'Zero-Trust Officer Login & Device Binding',
    description:
      'Multi-tier authentication verifying field inspector credentials before granting access to sensitive statutory facility audits.',
    image: '/app-screen-1-login.png',
    specs: [
      {
        label: 'DEVICE BINDING',
        value: 'App binds to device hardware UUID to prevent proxy logins and credential sharing.',
      },
      {
        label: 'BEARER TOKENS',
        value: 'Short-lived JWT tokens with automatic rotation and cryptographic signing.',
      },
      {
        label: 'ANTI-SPOOFING',
        value: 'Active root, emulator, and mock-GPS application detection blocks tampered runs.',
      },
      {
        label: 'AUDIT TRAIL',
        value: 'Every login attempt is timestamped and geo-recorded in the central security ledger.',
      },
    ],
  },
  {
    id: 'presence',
    stepNumber: '02',
    category: 'PHYSICAL PRESENCE',
    title: 'Live Task Allocation & Geo-Presence Gate',
    description:
      'Dynamic duty dispatch calculating real-time distance from target facilities and enforcing physical premises verification.',
    image: '/app-screen-2-dashboard.png',
    specs: [
      {
        label: 'GEO-PRESENCE',
        value: 'Inspection checklist unlock requires active presence within 150-meter GPS radius.',
      },
      {
        label: 'PREMISES QR',
        value: 'Encrypted facility QR code scan prevents remote or pre-recorded audit submissions.',
      },
      {
        label: 'LIVE TELEMETRY',
        value: 'Device battery, network strength, and GPS accuracy stream securely to supervisory HQ.',
      },
      {
        label: 'DUTY DISPATCH',
        value: 'Supervisors assign unannounced visits pushed instantly without manual app reloads.',
      },
    ],
  },
  {
    id: 'checklist',
    stepNumber: '03',
    category: 'COMPLIANCE AUDIT',
    title: 'Standardized Checklist & Real-Time Scoring',
    description:
      'Interactive digital inspection framework enforcing mandatory statutory guidelines with instant compliance calculation and offline resilience.',
    image: '/app-screen-3-audit.png',
    specs: [
      {
        label: 'STATUTORY RULES',
        value: 'Ministry-approved evaluation criteria covering Fire & Safety, Sanitation, and Infrastructure.',
      },
      {
        label: 'REAL-TIME SCORING',
        value: 'Weighted scoring engine calculates compliance metrics deterministically on-device.',
      },
      {
        label: 'OFFLINE CACHE',
        value: 'Encrypted local cache allows uninterrupted audits in basements and remote dead zones.',
      },
      {
        label: 'MANDATORY MEDIA',
        value: 'Deficiencies and violations mandate photographic evidence stamped with EXIF metadata.',
      },
    ],
  },
  {
    id: 'report',
    stepNumber: '04',
    category: 'VERIFICATION & HQ OVERSIGHT',
    title: 'Geo-Verified Audit Report & Instant Oversight',
    description:
      'Cryptographically sealed inspection summary certifying physical presence and streaming findings immediately to the ministry portal.',
    image: '/app-screen-4-report.png',
    specs: [
      {
        label: 'IMMUTABLE RECORD',
        value: 'Inspection bundle sealed with SHA-256 hash and officer digital signature.',
      },
      {
        label: 'ZERO-LATENCY ALERT',
        value: 'Central dashboard alerted in sub-second latency when critical violations are flagged.',
      },
      {
        label: 'PRESENCE LOCK',
        value: 'Certifies verified on-site presence at the exact moment of audit submission.',
      },
      {
        label: 'CLOUD REPLICATION',
        value: 'Automatic synchronization to MongoDB Atlas and encrypted Cloudinary media archives.',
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
    title: 'Device-Bound Authentication',
    category: 'ACCESS CONTROL',
    description: 'Hardware UUID fingerprinting ensures officer credentials can only operate on authorized physical hardware.',
    standard: 'FIPS 140-2 / PKI',
  },
  {
    title: 'Dual-Factor Geo-Presence',
    category: 'LOCATION VERIFICATION',
    description: 'Requires synchronous validation of 150m GPS geofencing and physical facility QR code challenge.',
    standard: 'WGS-84 / Euclidean Gate',
  },
  {
    title: 'Timestamped EXIF Evidence',
    category: 'DATA INTEGRITY',
    description: 'All captured photographs are watermarked and cryptographically tagged with GPS coordinates and network UTC time.',
    standard: 'EXIF 2.32 / ISO 8601',
  },
  {
    title: 'Immutable Audit Trail',
    category: 'COMPLIANCE',
    description: 'Every operational action—from assignment to resolution—is logged in a tamper-resistant sequential ledger.',
    standard: 'SHA-256 Hashing',
  },
  {
    title: 'Role-Based Access Control',
    category: 'GOVERNANCE',
    description: 'Strict administrative segregation between Field Officers, Zonal Supervisors, and National Overseers.',
    standard: 'RBAC / JWT Bearer',
  },
  {
    title: 'Offline-First Encrypted Cache',
    category: 'AVAILABILITY',
    description: 'Local SQLite/AsyncStorage storage encrypted at rest for continuous operations without active network connectivity.',
    standard: 'AES-256 Local Vault',
  },
];

// 05. Measurable Outcomes / Impact
export const impactMetrics = [
  {
    metric: 'Instant',
    label: 'Digital Dispatch vs Paper',
    description: 'Eliminates 7–14 day turnaround delays inherent in paper checklists and manual data entry.',
  },
  {
    metric: '100%',
    label: 'Standardized Compliance',
    description: 'Rigid statutory checklists prevent subjective reporting variance across field officers.',
  },
  {
    metric: 'Zero',
    label: 'Proxy Inspection Tolerance',
    description: 'Mandatory 150m geofence and premises QR code prevents off-site or falsified visits.',
  },
  {
    metric: '< 1s',
    label: 'HQ Violation Notification',
    description: 'Real-time WebSocket alerts allow immediate supervisory escalation for severe non-compliance.',
  },
] as const;

// 06. Stakeholder FAQ
export const faqItems = [
  {
    id: '01',
    question: 'How does NIRIKSHAN verify an inspector’s physical presence?',
    answer:
      'NIRIKSHAN enforces a dual-factor physical presence gate. The officer must physically scan an encrypted facility QR code while their mobile device is confirmed inside a 150-meter GPS geofence. The inspection checklist cannot be opened if either verification factor fails.',
  },
  {
    id: '02',
    question: 'How does the platform operate in areas with no cellular network?',
    answer:
      'NIRIKSHAN is designed with an offline-first architecture. Once duty orders are received, the full statutory checklist, facility parameters, and scoring logic operate entirely offline. When connection is restored, data and photos are securely synced with verified timestamps.',
  },
  {
    id: '03',
    question: 'Can an officer share or swap login credentials to fake an audit?',
    answer:
      'No. The application binds directly to the authorized mobile device’s hardware UUID. Login attempts from unapproved or spoofed hardware are blocked, and mock-GPS / developer emulator detection actively stops location falsification.',
  },
  {
    id: '04',
    question: 'How is photographic evidence secured against alteration or gallery uploads?',
    answer:
      'All inspection photographs must be taken directly through the app’s controlled camera interface. The image is immediately watermarked and tagged with GPS coordinates, elevation, timestamp, and officer ID before being cryptographically hashed.',
  },
  {
    id: '05',
    question: 'Who has access to inspection data and real-time alerts?',
    answer:
      'Access is strictly governed through Role-Based Access Control (RBAC). Field officers only see assigned duties, while designated Zonal Supervisors and Central Ministry Administrators monitor live progress, review flagged deficiencies, and access full audit logs.',
  },
  {
    id: '06',
    question: 'How does live CCTV facility monitoring integrate with the inspection suite?',
    answer:
      'Authorized facilities feature integrated WebRTC/RTSP video gateways. Supervisors can observe live premises feeds from the admin command center during or prior to field inspections to verify occupancy and activity.',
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
    layer: 'Field Client',
    tech: 'React Native & Expo',
    role: 'Mobile Inspection Engine',
    specs: 'Hardware UUID binding, on-device geofence calculation, offline storage, camera control.',
  },
  {
    layer: 'Application Gateway',
    tech: 'Fastify & Node.js',
    role: 'High-Throughput API Gateway',
    specs: 'Asynchronous event pipeline, schema validation, rate limiting, JWT authentication.',
  },
  {
    layer: 'Real-Time Sync',
    tech: 'WebSockets & WebRTC',
    role: 'Telemetry & Media Feeds',
    specs: 'Low-latency officer dispatch, violation event broadcast, live CCTV video streaming.',
  },
  {
    layer: 'Database & Ledger',
    tech: 'MongoDB Atlas',
    role: 'Document & Audit Ledger',
    specs: 'Geospatial indexing (2dsphere), encrypted audit logging, high-availability replication.',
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

