import { VerificationResult } from "./slip";

export interface SlipResultCardProps {
  result: VerificationResult;
  onReset: () => void;
}
