import React from "react";
import CloseErrorIcon from "@/assets/svg/closeErrorIcon.svg";
import CheckSuccessIcon from "@/assets/svg/checkSuccessIcon.svg";
import { SlipResultCardProps } from "@/types/slipResultCard";

export function SlipResultCard({
  result,
  onReset,
}: SlipResultCardProps): React.JSX.Element | null {
  if (result.status === "idle") {
    return null;
  }

  if (result.status === "processing") {
    return (
      <div className="w-full rounded-2xl border border-qc-warn-border bg-qc-warn-bg p-6 text-center shadow-sm">
        <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-qc-warn-border border-t-qc-warn-text" />
        <h3 className="text-base font-semibold text-qc-warn-text">
          กำลังตรวจสอบข้อมูลสลิป...
        </h3>
        <p className="mt-1 text-sm text-qc-warn-text">
          กรุณารอสักครู่ ระบบกำลังอ่าน QR Code และยืนยันยอดเงิน
        </p>
      </div>
    );
  }

  if (result.status === "invalid") {
    return (
      <div className="w-full rounded-2xl border border-qc-fail-border bg-qc-fail-bg p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-qc-fail-border text-qc-fail-text">
            <CloseErrorIcon className="size-6" />
          </div>
          <div className="flex-1">
            <span className="inline-flex items-center rounded-full bg-qc-fail-border px-2.5 py-0.5 text-xs font-medium text-qc-fail-text">
              ตรวจสอบไม่ผ่าน
            </span>
            <h3 className="mt-1 text-base font-semibold text-qc-fail-text">
              ไม่สามารถยืนยันรายการโอนเงินได้
            </h3>
            <p className="mt-1 text-sm text-qc-fail-text">
              {result.errorMessage ?? "ข้อมูลสลิปไม่ถูกต้อง หรือสลิปนี้ถูกใช้งานไปแล้ว"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="mt-5 w-full rounded-xl bg-qc-danger px-4 py-2.5 text-sm font-medium text-qc-text-inverse transition hover:bg-qc-danger-hover focus:outline-none focus:ring-2 focus:ring-qc-danger focus:ring-offset-2"
        >
          อัปโหลดสลิปใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  // สถานะ Verified (emerald)
  const { data } = result;
  if (!data) return null;

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-qc-pass-border bg-qc-surface shadow-sm">
      {/* Header สถานะสำเร็จ */}
      <div className="border-b border-qc-pass-border bg-qc-pass-bg px-6 py-5 text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-qc-pass-border text-qc-pass-text">
          <CheckSuccessIcon className="size-6" />
        </div>
        <span className="inline-flex items-center rounded-full bg-qc-pass-border px-3 py-0.5 text-xs font-semibold text-qc-pass-text">
          สลิปถูกต้อง • ยืนยันยอดเงินแล้ว
        </span>
        <div className="mt-3 text-3xl font-bold tracking-tight text-qc-text-main">
          {data.amount.toLocaleString("th-TH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          บาท
        </div>
        <p className="mt-1 text-xs text-qc-text-muted">{data.transDateTime}</p>
      </div>

      {/* รายละเอียดผู้โอน - ผู้รับ */}
      <div className="space-y-4 p-6 text-sm">
        <div className="flex justify-between gap-4 border-b border-qc-border-subtle pb-3">
          <span className="text-qc-text-muted">ผู้โอน</span>
          <div className="text-right">
            <p className="font-medium text-qc-text-main">
              {data.sender.accountName}
            </p>
            <p className="text-xs text-qc-text-muted">
              {data.sender.bankName} • {data.sender.maskedAccountNumber}
            </p>
          </div>
        </div>

        <div className="flex justify-between gap-4 border-b border-qc-border-subtle pb-3">
          <span className="text-qc-text-muted">ผู้รับเงิน</span>
          <div className="text-right">
            <p className="font-medium text-qc-text-main">
              {data.receiver.accountName}
            </p>
            <p className="text-xs text-qc-text-muted">
              {data.receiver.bankName} • {data.receiver.maskedAccountNumber}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-qc-text-muted">รหัสอ้างอิง</span>
          <span className="font-mono text-xs font-medium text-qc-brand">
            {data.transRef}
          </span>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="mt-2 w-full rounded-xl border border-qc-border bg-qc-surface-subtle px-4 py-2.5 text-sm font-medium text-qc-brand transition hover:bg-qc-secondary focus:outline-none focus:ring-2 focus:ring-qc-action"
        >
          ตรวจสอบสลิปถัดไป
        </button>
      </div>
    </div>
  );
}
