import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  verifySlip: vi.fn(),
  resetApi: vi.fn(),
  decodeSlipQrFromFile: vi.fn(),
}));

vi.mock("./apis/useVerifySlip", () => ({
  useVerifySlip: () => ({
    verifySlip: mocks.verifySlip,
    reset: mocks.resetApi,
    result: { status: "idle" },
  }),
}));

vi.mock("@/libs/qrDecoder", () => ({
  decodeSlipQrFromFile: mocks.decodeSlipQrFromFile,
}));

import useSlipUploader from "./useSlipUploader";

function createFile(type = "image/png", size = 1024): File {
  const blob = new Blob([new Uint8Array(size)], { type });
  return new File([blob], "slip.png", { type });
}

function createChangeEvent(file?: File): React.ChangeEvent<HTMLInputElement> {
  return {
    target: { files: file ? [file] : [] },
  } as unknown as React.ChangeEvent<HTMLInputElement>;
}

describe("useSlipUploader", () => {
  beforeEach(() => {
    let urlIndex = 0;
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => `blob:test-preview-${++urlIndex}`),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    mocks.decodeSlipQrFromFile.mockResolvedValue({
      success: true,
      qrPayload: "000201TESTPAYLOAD",
    });
  });

  it("does nothing when no file is selected", async () => {
    const { result } = renderHook(() => useSlipUploader());

    await act(async () => {
      await result.current.handleFileChange(createChangeEvent());
    });

    expect(mocks.verifySlip).not.toHaveBeenCalled();
    expect(mocks.decodeSlipQrFromFile).not.toHaveBeenCalled();
  });

  it("rejects unsupported MIME types before decoding", async () => {
    const { result } = renderHook(() => useSlipUploader());

    await act(async () => {
      await result.current.handleFileChange(createChangeEvent(createFile("text/plain")));
    });

    expect(result.current.currentResult).toEqual({
      status: "invalid",
      errorMessage: "รองรับไฟล์ JPG, PNG, WEBP, HEIC และ HEIF เท่านั้น",
    });
    expect(mocks.decodeSlipQrFromFile).not.toHaveBeenCalled();
    expect(mocks.verifySlip).not.toHaveBeenCalled();
  });

  it("rejects files larger than 5 MB before decoding", async () => {
    const { result } = renderHook(() => useSlipUploader());

    await act(async () => {
      await result.current.handleFileChange(
        createChangeEvent(createFile("image/jpeg", 5 * 1024 * 1024 + 1)),
      );
    });

    expect(result.current.currentResult).toEqual({
      status: "invalid",
      errorMessage: "ขนาดไฟล์ใหญ่เกินไป กรุณาอัปโหลดรูปภาพขนาดไม่เกิน 5MB",
    });
    expect(mocks.decodeSlipQrFromFile).not.toHaveBeenCalled();
    expect(mocks.verifySlip).not.toHaveBeenCalled();
  });

  it("shows QR decode errors without calling the API", async () => {
    mocks.decodeSlipQrFromFile.mockResolvedValue({
      success: false,
      errorMessage: "ไม่พบ QR Code ในรูปภาพ",
    });
    const { result } = renderHook(() => useSlipUploader());

    await act(async () => {
      await result.current.handleFileChange(createChangeEvent(createFile()));
    });

    expect(result.current.currentResult).toEqual({
      status: "invalid",
      errorMessage: "ไม่พบ QR Code ในรูปภาพ",
    });
    expect(mocks.verifySlip).not.toHaveBeenCalled();
  });

  it("creates a preview and submits the decoded QR payload", async () => {
    const file = createFile();
    const { result } = renderHook(() => useSlipUploader());

    await act(async () => {
      await result.current.handleFileChange(createChangeEvent(file));
    });

    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    expect(result.current.previewUrl).toBe("blob:test-preview-1");
    expect(result.current.currentResult).toEqual({ status: "idle" });
    expect(mocks.verifySlip).toHaveBeenCalledWith({ qrPayload: "000201TESTPAYLOAD" });
  });

  it("replaces the preview when HEIC decoding returns a readable blob", async () => {
    const file = createFile("image/heic");
    const readableBlob = new Blob(["converted"], { type: "image/jpeg" });
    mocks.decodeSlipQrFromFile.mockResolvedValue({
      success: true,
      qrPayload: "000201TESTPAYLOAD",
      previewBlob: readableBlob,
    });
    const { result } = renderHook(() => useSlipUploader());

    await act(async () => {
      await result.current.handleFileChange(createChangeEvent(file));
    });

    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-preview-1");
    expect(URL.createObjectURL).toHaveBeenCalledWith(readableBlob);
    expect(result.current.previewUrl).toBe("blob:test-preview-2");
  });

  it("reset clears preview and API state", async () => {
    const { result } = renderHook(() => useSlipUploader());

    await act(async () => {
      await result.current.handleFileChange(createChangeEvent(createFile()));
    });

    act(() => {
      result.current.handleReset();
    });

    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-preview-1");
    expect(result.current.previewUrl).toBeNull();
    expect(result.current.currentResult).toEqual({ status: "idle" });
    expect(mocks.resetApi).toHaveBeenCalled();
  });
});
