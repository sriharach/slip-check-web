import { VerificationResult, VerifySlipPayload } from "./slip";

export interface UseVerifySlipReturn {
  verifySlip: (payload: VerifySlipPayload) => void;
  reset: () => void;
  result: VerificationResult;
}
