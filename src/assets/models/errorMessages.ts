import { SlipErrorCode } from "@/types/slip";

export const ERROR_MESSAGES: Record<SlipErrorCode, string> = {
  HEIC_CONVERT_FAILED: "ไม่สามารถอ่านไฟล์ HEIC/HEIF ได้ กรุณาลองบันทึกหรือแปลงเป็น JPG แล้วอัปโหลดอีกครั้ง",
  IMAGE_LOAD_FAILED: "ไม่สามารถเปิดไฟล์รูปภาพได้ ไฟล์อาจเสียหาย",
  QR_NOT_FOUND: "ไม่พบ QR Code ในรูปภาพ กรุณาอัปโหลดรูปสลิปที่เห็น QR Code ชัดเจน",
  INVALID_SLIP_QR: "QR Code นี้ไม่ใช่สลิปโอนเงินของธนาคารหรือข้อมูลไม่สมบูรณ์",
  PROCESS_FAILED: "เกิดข้อผิดพลาดระหว่างอ่านข้อมูลรูปภาพ กรุณาลองใหม่อีกครั้ง",
};
