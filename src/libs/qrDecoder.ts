import { ERROR_MESSAGES } from "@/assets/models/errorMessages";
import {
  MAX_CANVAS_DIMENSION,
  MIN_THAI_SLIP_QR_LENGTH,
} from "@/assets/models/instant";
import { QrDecodeResult } from "@/types/qrDecoder";
import jsQR, { QRCode } from "jsqr";

const BOT_SLIP_SUB_AID = "000001";
const LEGACY_EMV_AID = "A000000677010112";
const LEGACY_EMV_HEADER = "000201";
const VALID_CRC_TAGS = new Set(["9104", "6304"]);
const PAYMENT_QR_TAGS = ["29", "30", "31"];
const HEIC_MIME_TYPES = new Set(["image/heic", "image/heif"]);


type EmvTagMap = Record<string, string>;

interface ScanPassConfig {
  cropStartRatioY: number;
  useFullResolution: boolean;
  enhanceContrast: boolean;
}

function isHeicFile(file: File): boolean {
  const mimeType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();
  return (
    HEIC_MIME_TYPES.has(mimeType) ||
    fileName.endsWith(".heic") ||
    fileName.endsWith(".heif")
  );
}

async function toBrowserReadableBlob(file: File): Promise<Blob> {
  if (!isHeicFile(file)) return file;

  const { default: heic2any } = await import("heic2any");
  const result = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.92,
  });

  const blob = Array.isArray(result) ? result[0] : result;
  if (!blob) throw new Error("HEIC conversion returned empty blob");
  return blob;
}

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = (): void => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };

    img.onerror = (): void => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to decode image blob"));
    };

    img.src = objectUrl;
  });
}

function parseEmvTlv(raw: string): EmvTagMap | null {
  const tags: EmvTagMap = {};
  let cursor = 0;

  while (cursor < raw.length) {
    if (cursor + 4 > raw.length) return null;

    const tag = raw.slice(cursor, cursor + 2);
    const length = Number.parseInt(raw.slice(cursor + 2, cursor + 4), 10);

    if (Number.isNaN(length) || cursor + 4 + length > raw.length) {
      return null;
    }

    tags[tag] = raw.slice(cursor + 4, cursor + 4 + length);
    cursor += 4 + length;
  }

  return tags;
}

function isValidSlipCrc16(payload: string): boolean {
  if (payload.length < 8 || !VALID_CRC_TAGS.has(payload.slice(-8, -4))) {
    return false;
  }

  const dataToHash = payload.slice(0, -4);
  const expectedCrc = payload.slice(-4).toUpperCase();

  let crc = 0xffff;
  for (let i = 0; i < dataToHash.length; i += 1) {
    crc ^= dataToHash.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0") === expectedCrc;
}

function isValidThaiSlipQrPayload(payload: string): boolean {
  const trimmed = payload.trim();
  if (trimmed.length < MIN_THAI_SLIP_QR_LENGTH || !isValidSlipCrc16(trimmed)) {
    return false;
  }

  const rootTags = parseEmvTlv(trimmed);
  if (!rootTags?.["00"]) return false;

  // ป้องกัน QR รับเงินพร้อมเพย์ทั่วไป (ขึ้นต้นด้วย 000201 และมี Tag 29/30/31)
  if (
    trimmed.startsWith(LEGACY_EMV_HEADER) &&
    PAYMENT_QR_TAGS.some((tag) => Boolean(rootTags[tag]))
  ) {
    return false;
  }

  const slipTags = parseEmvTlv(rootTags["00"]);
  if (!slipTags) return false;

  const subAid = slipTags["00"]?.toUpperCase();
  const bankCode = slipTags["01"];
  const transRef = slipTags["02"];

  const hasValidAid = subAid === BOT_SLIP_SUB_AID || subAid === LEGACY_EMV_AID;
  const hasValidBankCode = typeof bankCode === "string" && /^\d{3}$/.test(bankCode);
  const hasValidTransRef = typeof transRef === "string" && /^[A-Za-z0-9]{6,}$/.test(transRef);

  return hasValidAid && hasValidBankCode && hasValidTransRef;
}

function enhanceImageContrast(imageData: ImageData): ImageData {
  const pixels = new Uint8ClampedArray(imageData.data);
  const contrast = 1.6;

  for (let i = 0; i < pixels.length; i += 4) {
    const gray = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    const adjusted = Math.min(255, Math.max(0, (gray - 128) * contrast + 128));
    pixels[i] = adjusted;
    pixels[i + 1] = adjusted;
    pixels[i + 2] = adjusted;
  }

  return new ImageData(pixels, imageData.width, imageData.height);
}

function getScaledDimensions(width: number, height: number): { width: number; height: number } {
  if (width <= MAX_CANVAS_DIMENSION && height <= MAX_CANVAS_DIMENSION) {
    return { width, height };
  }
  const ratio = Math.min(MAX_CANVAS_DIMENSION / width, MAX_CANVAS_DIMENSION / height);
  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio),
  };
}

function findQrCodeInImage(img: HTMLImageElement): QRCode | null {
  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  const isTallSlip = naturalHeight > naturalWidth * 1.2;

  const passes: ScanPassConfig[] = [
    { cropStartRatioY: 0, useFullResolution: false, enhanceContrast: false },
    ...(isTallSlip
      ? [{ cropStartRatioY: 0.45, useFullResolution: true, enhanceContrast: false }]
      : []),
    { cropStartRatioY: 0.4, useFullResolution: true, enhanceContrast: true },
  ];

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;

  for (const pass of passes) {
    const sy = Math.floor(naturalHeight * pass.cropStartRatioY);
    const sh = naturalHeight - sy;
    const target = pass.useFullResolution
      ? { width: naturalWidth, height: sh }
      : getScaledDimensions(naturalWidth, sh);

    canvas.width = target.width;
    canvas.height = target.height;
    ctx.drawImage(img, 0, sy, naturalWidth, sh, 0, 0, target.width, target.height);

    let imageData = ctx.getImageData(0, 0, target.width, target.height);
    if (pass.enhanceContrast) {
      imageData = enhanceImageContrast(imageData);
    }

    const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "attemptBoth",
    });

    if (decoded?.data) return decoded;
  }

  return null;
}

export async function decodeSlipQrFromFile(file: File): Promise<QrDecodeResult> {
  let imageBlob: Blob;
  try {
    imageBlob = await toBrowserReadableBlob(file);
  } catch {
    return { success: false, errorMessage: ERROR_MESSAGES.HEIC_CONVERT_FAILED };
  }

  let img: HTMLImageElement;
  try {
    img = await loadImageFromBlob(imageBlob);
  } catch {
    return {
      success: false,
      errorMessage: ERROR_MESSAGES.IMAGE_LOAD_FAILED,
      previewBlob: imageBlob,
    };
  }

  try {
    const qrCode = findQrCodeInImage(img);
    if (!qrCode?.data) {
      return {
        success: false,
        errorMessage: ERROR_MESSAGES.QR_NOT_FOUND,
        previewBlob: imageBlob,
      };
    }

    const trimmedPayload = qrCode.data.trim();
    if (!isValidThaiSlipQrPayload(trimmedPayload)) {
      return {
        success: false,
        errorMessage: ERROR_MESSAGES.INVALID_SLIP_QR,
        previewBlob: imageBlob,
      };
    }

    return {
      success: true,
      qrPayload: trimmedPayload,
      previewBlob: imageBlob,
    };
  } catch {
    return {
      success: false,
      errorMessage: ERROR_MESSAGES.PROCESS_FAILED,
      previewBlob: imageBlob,
    };
  }
}
