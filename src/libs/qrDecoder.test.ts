import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  jsqr: vi.fn(),
  heic2any: vi.fn(),
  imageLoadError: false,
}));

vi.mock("jsqr", () => ({
  default: mocks.jsqr,
}));

vi.mock("heic2any", () => ({
  default: mocks.heic2any,
}));

import { ERROR_MESSAGES } from "@/assets/models/errorMessages";
import { decodeSlipQrFromFile } from "./qrDecoder";

function tlv(tag: string, value: string): string {
  return `${tag}${value.length.toString().padStart(2, "0")}${value}`;
}

function crc16(payload: string): string {
  let crc = 0xffff;
  for (let index = 0; index < payload.length; index += 1) {
    crc ^= payload.charCodeAt(index) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0
        ? ((crc << 1) ^ 0x1021) & 0xffff
        : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function createValidSlipPayload(): string {
  const slipInfo = tlv("00", "000001") + tlv("01", "004") + tlv("02", "ABC123456789");
  const data = tlv("00", slipInfo) + "6304";
  return data + crc16(data);
}

class MockImage {
  naturalWidth = 100;
  naturalHeight = 100;
  width = 100;
  height = 100;
  onload: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  set src(_value: string) {
    queueMicrotask(() => {
      if (mocks.imageLoadError) {
        this.onerror?.(new Event("error"));
      } else {
        this.onload?.(new Event("load"));
      }
    });
  }
}

describe("decodeSlipQrFromFile", () => {
  beforeEach(() => {
    mocks.imageLoadError = false;
    mocks.jsqr.mockReturnValue(null);

    vi.stubGlobal("Image", MockImage);
    vi.stubGlobal("ImageData", class MockImageData {
      data = new Uint8ClampedArray(4);
      width = 1;
      height = 1;
      colorSpace = "srgb";
    });

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:test-image"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });

    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
      if (tagName.toLowerCase() === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: vi.fn(() => ({
            imageSmoothingEnabled: false,
            drawImage: vi.fn(),
            getImageData: vi.fn(() => new ImageData(1, 1)),
          })),
        } as unknown as HTMLCanvasElement;
      }
      return {} as HTMLElement;
    }) as typeof document.createElement);
  });

  it("returns HEIC conversion error when conversion throws", async () => {
    mocks.heic2any.mockRejectedValue(new Error("conversion failed"));
    const file = new File(["heic"], "slip.heic", { type: "image/heic" });

    await expect(decodeSlipQrFromFile(file)).resolves.toEqual({
      success: false,
      errorMessage: ERROR_MESSAGES.HEIC_CONVERT_FAILED,
    });
  });

  it("returns image load error for a damaged image", async () => {
    mocks.imageLoadError = true;
    const file = new File(["broken"], "slip.png", { type: "image/png" });

    await expect(decodeSlipQrFromFile(file)).resolves.toEqual({
      success: false,
      errorMessage: ERROR_MESSAGES.IMAGE_LOAD_FAILED,
      previewBlob: file,
    });
  });

  it("returns QR not found when the canvas scan finds no QR", async () => {
    mocks.jsqr.mockReturnValue(null);
    const file = new File(["image"], "slip.png", { type: "image/png" });

    await expect(decodeSlipQrFromFile(file)).resolves.toEqual({
      success: false,
      errorMessage: ERROR_MESSAGES.QR_NOT_FOUND,
      previewBlob: file,
    });
  });

  it("rejects QR payloads that are not valid Thai bank slips", async () => {
    mocks.jsqr.mockReturnValue({ data: "000201not-a-bank-slip" });
    const file = new File(["image"], "slip.png", { type: "image/png" });

    await expect(decodeSlipQrFromFile(file)).resolves.toEqual({
      success: false,
      errorMessage: ERROR_MESSAGES.INVALID_SLIP_QR,
      previewBlob: file,
    });
  });

  it("returns the decoded valid slip payload", async () => {
    const payload = createValidSlipPayload();
    mocks.jsqr.mockReturnValue({ data: payload });
    const file = new File(["image"], "slip.png", { type: "image/png" });

    await expect(decodeSlipQrFromFile(file)).resolves.toEqual({
      success: true,
      qrPayload: payload,
      previewBlob: file,
    });
  });

  it("returns process failed when canvas scanning throws", async () => {
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
      if (tagName.toLowerCase() === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: vi.fn(() => ({
            imageSmoothingEnabled: false,
            drawImage: vi.fn(),
            getImageData: vi.fn(() => {
              throw new Error("canvas read failed");
            }),
          })),
        } as unknown as HTMLCanvasElement;
      }
      return {} as HTMLElement;
    }) as typeof document.createElement);
    const file = new File(["image"], "slip.png", { type: "image/png" });

    await expect(decodeSlipQrFromFile(file)).resolves.toEqual({
      success: false,
      errorMessage: ERROR_MESSAGES.PROCESS_FAILED,
      previewBlob: file,
    });
  });
});
