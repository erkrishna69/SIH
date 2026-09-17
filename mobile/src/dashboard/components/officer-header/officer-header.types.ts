import { OfficerProfile } from '../../../types/auth.types';

export interface OfficerHeaderProps {
  officer: OfficerProfile;
  onEndDuty?: () => void;
  onPressProfile?: () => void;
}
