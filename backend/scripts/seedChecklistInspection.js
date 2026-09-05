const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });
require('../models/facility.model');
require('../models/officer.model');
const Inspection = require('../models/inspection.model');

async function updateInspection() {
  await mongoose.connect(process.env.MONGO_URI);

  const checklistAnswers = [
    {
      questionId: 'FS-01',
      category: 'FIRE_SAFETY',
      questionText: 'Fire extinguishers inspected, pressurized & within valid certification date.',
      response: 'PASS',
      observationNotes: 'All 6 ABC multi-purpose fire extinguishers inspected on ground and 1st floor. Pressure gauges in green zone; ISI mark and annual maintenance certification valid up to Dec 2026.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'FS-02',
      category: 'FIRE_SAFETY',
      questionText: 'Emergency evacuation routes, fire exits & stairwells clear and unblocked.',
      response: 'PASS',
      observationNotes: 'Both primary and secondary emergency stairwells unobstructed. Exit pathways clear of storage and emergency route maps mounted at 1.5m eye level.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'FS-03',
      category: 'FIRE_SAFETY',
      questionText: 'Smoke alarms, electrical breaker boxes & emergency lights functional.',
      response: 'PASS',
      observationNotes: 'Tested residential wing optical smoke sensors and auto-cut MCB distribution panel. Battery-backed emergency lights activated within 2 seconds of test power-cut.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'SN-01',
      category: 'SANITATION',
      questionText: 'Potable drinking water supply certified and tested safe for occupants.',
      response: 'PASS',
      observationNotes: 'Commercial 50 LPH reverse osmosis water filtration unit operational. On-site TDS measured at 114 ppm (standard 50-150 ppm); municipal water testing report on record.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'SN-02',
      category: 'SANITATION',
      questionText: 'Sanitation facilities, washrooms & residential wards clean and hygienic.',
      response: 'PASS',
      observationNotes: 'All 8 resident washrooms sanitized, anti-skid floor tiles installed, liquid soap and ventilation exhausts in proper order. Daily sanitation checklist signed by warden.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'SN-03',
      category: 'SANITATION',
      questionText: 'Biohazard & medical waste segregation protocol followed properly.',
      response: 'PASS',
      observationNotes: 'Triple-bin color-coded system (Yellow, Red, Blue) actively used in dispensary. Bio-medical waste handling authorization MOU with authorized municipal vendor verified.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'RC-01',
      category: 'COMPLIANCE',
      questionText: 'Valid Government Department Registration & State Operating License displayed.',
      response: 'PASS',
      observationNotes: 'Ministry of Social Justice and Empowerment registration certificate (MOSJE-001) framed and visibly displayed at main reception along with state license.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'RC-02',
      category: 'COMPLIANCE',
      questionText: 'Building fitness certificate & municipal fire NOC up to date.',
      response: 'PASS',
      observationNotes: 'Structural stability audit certificate and Municipal Fire Safety NOC renewed; valid through March 2027.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'MR-01',
      category: 'MEDICAL',
      questionText: 'First-aid station stocked with emergency medicines & lifesaving equipment.',
      response: 'PASS',
      observationNotes: 'First-aid station fully equipped with sterile bandages, burn dressing, emergency naloxone supply, BP monitor, and calibrated pulse oximeter.',
      photoEvidenceUrls: [],
    },
    {
      questionId: 'MR-02',
      category: 'MEDICAL',
      questionText: 'Qualified medical/counseling personnel present on duty as per roster.',
      response: 'PASS',
      observationNotes: 'Duty roster verified on-site: 1 Visiting Medical Doctor, 2 full-time psychiatric social workers, and 2 nursing assistants present on active shift.',
      photoEvidenceUrls: [],
    },
  ];

  const doc = await Inspection.findOne({ inspectionId: 'INSP-040129-786' });
  if (!doc) {
    console.error('Inspection INSP-040129-786 not found!');
    await mongoose.disconnect();
    return;
  }

  doc.checklistAnswers = checklistAnswers;
  doc.overallScore = 100;
  doc.notes =
    'Field inspection conducted under National NIRIKSHAN Guidelines. Physical presence verified via geofence lock & QR scan. Facility adheres to mandatory statutory protocols. All 10 checklist items verified compliant on-site.';
  doc.status = 'COMPLETED';
  // Actual completion time: Sep 5, 2026 02:05 AM IST (which is 2026-09-04T20:35:00.000Z in UTC)
  doc.completedAt = new Date('2026-09-04T20:35:00.000Z');
  doc.verificationProof = {
    verifiedSuccessfully: true,
    verifiedAt: new Date('2026-09-04T20:30:00.000Z'),
    qrScanned: 'NIRIKSHAN:MOSJE-001',
    qrFacilityCode: 'MOSJE-001',
    method: 'QR_GPS',
    distanceMeters: 0,
    distanceFromFacilityMeters: 0,
    location: {
      latitude: 28.557753,
      longitude: 77.374533,
      accuracy: 8.5,
      timestamp: new Date('2026-09-04T20:30:00.000Z'),
    },
  };

  await doc.save();

  console.log('SUCCESS! Updated Inspection:');
  console.log('ID:', doc.inspectionId);
  console.log('Score:', doc.overallScore);
  console.log('Total checklist items count in MongoDB:', doc.checklistAnswers.length);
  await mongoose.disconnect();
}

updateInspection().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
