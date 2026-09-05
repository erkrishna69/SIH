/**
 * QR Code Verification Service
 * File: mobile/src/scanner/scanner.service.ts
 */

export interface QRScanResult {
  valid: boolean;
  facilityCode?: string;
  timestamp?: string;
  error?: string;
}

export const validateFacilityQRCode = (scannedData: string, expectedFacilityCode?: string): QRScanResult => {
  try {
    if (!scannedData || scannedData.trim() === '') {
      return { valid: false, error: 'Empty QR code payload.' };
    }

    // Example payload format: NIRIKSHAN:DEL-HOSP-012:SIGNATURE
    if (scannedData.startsWith('NIRIKSHAN:')) {
      const parts = scannedData.split(':');
      const facilityCode = parts[1];

      if (expectedFacilityCode && facilityCode !== expectedFacilityCode) {
        return {
          valid: false,
          error: `Mismatched QR Code: Scanned ${facilityCode}, but expected ${expectedFacilityCode}.`,
        };
      }

      return {
        valid: true,
        facilityCode,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      valid: true,
      facilityCode: scannedData,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    return { valid: false, error: 'Invalid QR format.' };
  }
};
