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
    details: 'Camera • GPS • QR • Local Cache',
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
  { label: 'Field Evidence', value: 'Geo-tagged Media' },
  { label: 'Cloud Storage', value: 'Cloudinary' },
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

export const faqItems = [
  {
    id: '01',
    question: 'How does NIRIKSHAN prevent proxy inspections?',
    answer:
      'The officer must scan the facility-specific QR code while physically inside the 150-meter GPS geofence. The inspection cannot start if location verification fails.',
  },
  {
    id: '02',
    question: 'Can inspections be performed during poor network connectivity?',
    answer:
      'The platform is built with an offline-first workflow, allowing officers to capture inspection data locally and sync once network connectivity is restored.',
  },
  {
    id: '03',
    question: 'How are inspection duties assigned to officers?',
    answer:
      'Supervisors assign duties directly through the admin portal by selecting registered officers and facilities, enabling unannounced or scheduled visits.',
  },
  {
    id: '04',
    question: 'How does live CCTV monitoring work?',
    answer:
      'Enrolled facility cameras connect through the NIRIKSHAN media gateway, providing authorized supervisors with live camera feeds directly on the admin dashboard.',
  },
  {
    id: '05',
    question: 'How does NIRIKSHAN maintain compliance records?',
    answer:
      'Every operational event—from duty assignment to violation resolution—is logged with officer IDs, timestamps, and locations for administrative review.',
  },
  {
    id: '06',
    question: 'Who has access to the monitoring portal?',
    answer:
      'Access is restricted to authorized administrators and zonal supervisors, who can assign duties, view live feeds, and review reported issues.',
  },
] as const;
