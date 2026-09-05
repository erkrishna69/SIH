export interface VerificationModalProps {
  visible: boolean;
  facilityCode: string;
  facilityName?: string;
  distanceMeters?: number;
  onProceed: () => void;
}
