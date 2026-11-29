"use client";

import { useMutation } from "@tanstack/react-query";
import { verifySlipRequest } from "@/services/slipService";
import {
  VerifySlipPayload,
  SlipVerificationData,
  VerificationResult,
} from "@/types/slip";
import { UseVerifySlipReturn } from "@/types/useVerifySlip";

export function useVerifySlip(): UseVerifySlipReturn {
  const mutation = useMutation<SlipVerificationData, Error, VerifySlipPayload>({
    mutationFn: verifySlipRequest,
  });

  // แปลงสถานะจาก TanStack Query ให้เป็น VerificationResult ที่ SlipResultCard ใช้งานได้ทันที
  const getVerificationResult = (): VerificationResult => {
    if (mutation.isPending) {
      return { status: "processing" };
    }

    if (mutation.isError) {
      return {
        status: "invalid",
        errorMessage: mutation.error.message,
      };
    }

    if (mutation.isSuccess && mutation.data) {
      return {
        status: "verified",
        data: mutation.data,
      };
    }

    return { status: "idle" };
  };

  return {
    verifySlip: (payload: VerifySlipPayload) => mutation.mutate(payload),
    reset: () => mutation.reset(),
    result: getVerificationResult(),
  };
}
