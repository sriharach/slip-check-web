import axios from "axios";
import { apiClient } from "@/services/apiClient";
import {
  VerifySlipPayload,
  VerifySlipApiResponse,
  VerifySlipErrorResponse,
  SlipVerificationData,
} from "@/types/slip";
import { ERROR_MESSAGES } from "@/assets/models/errorMessages";

function isVerifySlipErrorResponse(
  data: unknown,
): data is VerifySlipErrorResponse {
  if (typeof data !== "object" || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return candidate.success === false && typeof candidate.code === "string";
}

export async function verifySlipRequest(
  payload: VerifySlipPayload,
): Promise<SlipVerificationData> {
  try {
    // ยิงไปที่ baseURL (SLIP_VERIFY_ENDPOINT) โดยตรง หรือระบุ path เช่น '/verify' ตามที่หลังบ้านกำหนด
    const response = await apiClient.post<VerifySlipApiResponse>("/v1/slips/verify", payload);
    const result = response.data;

    if (!result.success) {
      const friendlyMessage = ERROR_MESSAGES[result.code] ?? result.message;
      throw new Error(friendlyMessage);
    }

    return result.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.data) {
      const errorData: unknown = error.response.data;
      if (isVerifySlipErrorResponse(errorData)) {
        const friendlyMessage =
          ERROR_MESSAGES[errorData.code] ?? errorData.message;
        throw new Error(friendlyMessage);
      }
    }

    // กรณี Error ทั่วไป (เช่น Timeout หรือไม่มีอินเทอร์เน็ต)
    if (error instanceof Error) {
      throw new Error(error.message || "ไม่สามารถเชื่อมต่อระบบตรวจสอบสลิปได้");
    }

    throw new Error("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ กรุณาลองใหม่อีกครั้ง");
  }
}
