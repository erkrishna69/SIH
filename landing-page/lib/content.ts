export const LINKS = {
  portal: 'https://nirikshan.gov.in',
  app: 'https://github.com/erkrishna69/SIH/releases/download/v1.0.0/NIRIKSHAN-Officer-App.apk',
  github: 'https://github.com/erkrishna69/SIH',
  report: 'https://nirikshan.kxoproduction.in/report.pdf',
  demo: 'https://youtu.be/nirikshan-sih-demo',
} as const;

export const problems = [
  {
    num: '01',
    title: 'Unverified presence',
    desc: 'Inspections may be reported without reliable proof of physical presence.',
  },
  {
    num: '02',
    title: 'Proxy verification',
    desc: 'Beneficiary and facility records may be difficult to verify on site.',
  },
  {
    num: '03',
    title: 'Advance notice',
    desc: 'Planned inspections can allow conditions to be prepared before a visit.',
  },
  {
    num: '04',
    title: 'Delayed reporting',
    desc: 'Paper-based and offline reporting can delay supervisory action.',
  },
] as const;

export const workflowSteps = [
  {
    step: '01',
    name: 'Assign',
    desc: 'Inspection duty is assigned to an officer.',
  },
  {
    step: '02',
    name: 'Verify',
    desc: 'QR and GPS verify field presence.',
  },
  {
    step: '03',
    name: 'Inspect',
    desc: 'Officer completes the digital checklist.',
  },
  {
    step: '04',
    name: 'Report',
    desc: 'Evidence is uploaded with location data.',
  },
  {
    step: '05',
    name: 'Resolve',
    desc: 'Supervisor reviews issues and records action.',
  },
] as const;

export const techStack = [
  {
    layer: 'Mobile',
    framework: 'React Native / Expo',
    details: 'Camera • GPS • QR • SQLite',
  },
  {
    layer: 'Backend',
    framework: 'Node.js / Fastify',
    details: 'REST API • Authentication • WebSockets',
  },
  {
    layer: 'Data',
    framework: 'MongoDB Atlas',
    details: 'Cloudinary media storage',
  },
  {
    layer: 'Communication',
    framework: 'WebSockets • WebRTC',
    details: 'Real-time alerts • Voice/Video',
  },
] as const;

export const techSpecs = [
  { label: 'Authentication', value: 'JWT' },
  { label: 'Presence', value: 'QR + GPS' },
  { label: 'Offline capture', value: 'SQLite' },
  { label: 'Media', value: 'Cloudinary' },
] as const;

export const impactCards = [
  {
    title: 'Accountability',
    desc: 'Better evidence for inspection records.',
  },
  {
    title: 'Faster Response',
    desc: 'Supervisors can receive inspection issues without waiting for paper reports.',
  },
  {
    title: 'Traceability',
    desc: 'Actions and inspection events remain available in an audit trail.',
  },
] as const;
