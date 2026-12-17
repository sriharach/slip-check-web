import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  useMutation: vi.fn(),
  mutate: vi.fn(),
  reset: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({
  useMutation: mocks.useMutation,
}));

vi.mock("@/services/slipService", () => ({
  verifySlipRequest: vi.fn(),
}));

import { useVerifySlip } from "./useVerifySlip";

const slipData = {
  transRef: "TRANS123",
  amount: 100,
  transDateTime: "2026-12-17T10:00:00Z",
  sender: {
    bankName: "Test Bank",
    accountName: "Sender",
    maskedAccountNumber: "xxx-x-x1234-x",
  },
  receiver: {
    bankName: "Test Bank",
    accountName: "Receiver",
    maskedAccountNumber: "xxx-x-x5678-x",
  },
};

describe("useVerifySlip", () => {
  beforeEach(() => {
    mocks.useMutation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
      isSuccess: false,
      data: undefined,
      error: null,
    });
  });

  it("returns idle before a verification starts", () => {
    const { result } = renderHook(() => useVerifySlip());

    expect(result.current.result).toEqual({ status: "idle" });
  });

  it("returns processing while mutation is pending", () => {
    mocks.useMutation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: true,
      isError: false,
      isSuccess: false,
      data: undefined,
      error: null,
    });

    const { result } = renderHook(() => useVerifySlip());

    expect(result.current.result).toEqual({ status: "processing" });
  });

  it("returns the mutation error message", () => {
    mocks.useMutation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: true,
      isSuccess: false,
      data: undefined,
      error: new Error("ไม่สามารถตรวจสอบสลิปได้"),
    });

    const { result } = renderHook(() => useVerifySlip());

    expect(result.current.result).toEqual({
      status: "invalid",
      errorMessage: "ไม่สามารถตรวจสอบสลิปได้",
    });
  });

  it("returns verified result with bank data", () => {
    mocks.useMutation.mockReturnValue({
      mutate: mocks.mutate,
      reset: mocks.reset,
      isPending: false,
      isError: false,
      isSuccess: true,
      data: slipData,
      error: null,
    });

    const { result } = renderHook(() => useVerifySlip());

    expect(result.current.result).toEqual({ status: "verified", data: slipData });
  });

  it("exposes verify and reset actions", () => {
    const { result } = renderHook(() => useVerifySlip());

    act(() => {
      result.current.verifySlip({ qrPayload: "000201TEST" });
      result.current.reset();
    });

    expect(mocks.mutate).toHaveBeenCalledWith({ qrPayload: "000201TEST" });
    expect(mocks.reset).toHaveBeenCalledOnce();
  });
});
