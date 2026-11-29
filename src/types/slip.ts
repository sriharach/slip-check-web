export type VerificationStatus = "idle" | "processing" | "verified" | "invalid";

export interface BankAccountInfo {
  bankName: string;
  accountName: string;
  maskedAccountNumber: string;
}

export interface SlipVerificationData {
  transRef: string;
  amount: number;
  transDateTime: string;
  sender: BankAccountInfo;
  receiver: BankAccountInfo;
}

export interface VerifySlipPayload {
  qrPayload: string;
}

export interface VerifySlipSuccessResponse {
  success: true;
  data: SlipVerificationData;
}

export type SlipErrorCode =
  | "HEIC_CONVERT_FAILED"
  | "IMAGE_LOAD_FAILED"
  | "QR_NOT_FOUND"
  | "INVALID_SLIP_QR"
  | "PROCESS_FAILED";

export interface VerifySlipErrorResponse {
  success: false;
  code: SlipErrorCode;
  message: string;
}

export type VerifySlipApiResponse =
  | VerifySlipSuccessResponse
  | VerifySlipErrorResponse;

export interface VerificationResult {
  status: VerificationStatus;
  errorMessage?: string;
  data?: SlipVerificationData;
}
