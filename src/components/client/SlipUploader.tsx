"use client";

import UploadIcon from "@/assets/svg/uploadIcon.svg.";
import { SlipResultCard } from "@/components/ui/SlipResultCard";
import useSlipUploader from "@/hooks/useSlipUploader";

export function SlipUploader(): React.JSX.Element {
  const {
    fileInputRef,
    previewUrl,
    currentResult,
    handleFileChange,
    handleReset,
  } = useSlipUploader();

  return (
    <div className="mx-auto w-full max-w-md space-y-5">
      {/* พื้นที่อัปโหลดสลิป */}
      {currentResult.status === "idle" && (
        <div
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ")
              fileInputRef.current?.click();
          }}
          className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-qc-border bg-qc-surface px-6 py-12 text-center shadow-sm transition hover:border-qc-action hover:bg-qc-info-bg focus:outline-none focus:ring-2 focus:ring-qc-action"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-qc-info-bg text-qc-info-text transition group-hover:scale-105 group-hover:bg-qc-surface-subtle">
            <UploadIcon className="size-8" />
          </div>
          <p className="text-base font-semibold text-qc-text-main">
            อัปโหลดรูปภาพสลิปเพื่อตรวจสอบ
          </p>
          <p className="mt-1.5 text-xs text-qc-text-muted">
            แตะเพื่อเลือกรูปสลิปที่มี Mini QR Code (JPG, PNG, WEBP, HEIC, HEIF ไม่เกิน
            5MB)
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* แสดงพรีวิวรูปสลิปขนาดย่อระหว่างตรวจสอบ */}
      {previewUrl && currentResult.status !== "idle" && (
        <div className="flex items-center gap-3 rounded-xl border border-qc-border bg-qc-surface p-3 shadow-sm">
          <img
            src={previewUrl}
            alt="ตัวอย่างสลิปที่อัปโหลด"
            className="h-14 w-14 rounded-lg border border-qc-border-subtle object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-qc-text-main">
              ไฟล์สลิปที่กำลังตรวจสอบ
            </p>
            <p className="text-xs text-qc-text-muted">
              ข้อมูลภาพจะถูกประมวลผลชั่วคราวและไม่ถูกบันทึก
            </p>
          </div>
        </div>
      )}

      {/* แสดงการ์ดผลลัพธ์ */}
      <SlipResultCard result={currentResult} onReset={handleReset} />
    </div>
  );
}
