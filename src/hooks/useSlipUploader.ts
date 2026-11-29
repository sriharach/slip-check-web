import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "@/assets/models/instant";
import { VerificationResult } from "@/types/slip";
import React, { useRef, useState } from "react";
import { useVerifySlip } from "./apis/useVerifySlip";
import { decodeSlipQrFromFile } from "@/libs/qrDecoder";

const useSlipUploader = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [preCheckError, setPreCheckError] = useState<string | null>(null);
  const [isDecoding, setIsDecoding] = useState<boolean>(false);

  const { verifySlip, reset: resetApi, result: apiResult } = useVerifySlip();

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    // ล้างสถานะเก่าก่อนเริ่มใหม่
    setPreCheckError(null);
    resetApi();

    // 1. ตรวจสอบประเภทและขนาดไฟล์
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setPreCheckError("รองรับไฟล์ JPG, PNG, WEBP, HEIC และ HEIF เท่านั้น");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setPreCheckError("ขนาดไฟล์ใหญ่เกินไป กรุณาอัปโหลดรูปภาพขนาดไม่เกิน 5MB");
      return;
    }

    // สร้างพรีวิวชั่วคราว
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const filePreviewUrl = URL.createObjectURL(file);
    setPreviewUrl(filePreviewUrl);

    // 2. ถอดรหัส QR Code ฝั่ง Client
    setIsDecoding(true);
    const decodeResult = await decodeSlipQrFromFile(file);
    if (decodeResult.previewBlob && decodeResult.previewBlob !== file) {
      URL.revokeObjectURL(filePreviewUrl);
      setPreviewUrl(URL.createObjectURL(decodeResult.previewBlob));
    }
    setIsDecoding(false);

    if (!decodeResult.success || !decodeResult.qrPayload) {
      setPreCheckError(decodeResult.errorMessage ?? "ไม่สามารถอ่าน QR Code ได้");
      return;
    }

    // 3. ส่ง qrPayload ไปตรวจสอบที่ Backend ผ่าน TanStack Query + Axios
    verifySlip({ qrPayload: decodeResult.qrPayload });
  };

  const handleReset = (): void => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreCheckError(null);
    setIsDecoding(false);
    resetApi();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // รวมสถานะจากฝั่ง Client Pre-check และฝั่ง API เป็น VerificationResult เดียว
  const currentResult: VerificationResult = isDecoding
    ? { status: "processing" }
    : preCheckError
      ? { status: "invalid", errorMessage: preCheckError }
      : apiResult;

  return {
    fileInputRef,
    previewUrl,
    currentResult,
    handleFileChange,
    handleReset,
  };
};

export default useSlipUploader;
