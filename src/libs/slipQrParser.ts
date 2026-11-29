export interface ParsedThaiSlipQr {
  isValid: boolean;
  sendingBankCode: string | null;
  transRef: string | null;
  rawPayload: string;
}

/**
 * แกะข้อมูลโครงสร้าง TLV (Tag-Length-Value) มาตรฐาน QR ตรวจสอบสลิป ธปท.
 */
function parseTlv(data: string): Record<string, string> {
  const result: Record<string, string> = {};
  let index = 0;

  while (index + 4 <= data.length) {
    const tag = data.substring(index, index + 2);
    const lengthStr = data.substring(index + 2, index + 4);
    const length = Number.parseInt(lengthStr, 10);

    if (Number.isNaN(length) || index + 4 + length > data.length) {
      break;
    }

    const value = data.substring(index + 4, index + 4 + length);
    result[tag] = value;
    index += 4 + length;
  }

  return result;
}

/**
 * ตรวจสอบและดึงข้อมูลจาก Mini QR สลิปโอนเงิน รองรับทุกธนาคารในประเทศไทย
 */
export function parseThaiBankSlipQr(payload: string): ParsedThaiSlipQr {
  const trimmed = payload.trim();

  // 1. แกะ Tag ชั้นนอกสุด (Outer TLV)
  const outerTags = parseTlv(trimmed);

  // ต้องมี Tag '00' (ข้อมูลสลิป), Tag '51' (รหัสประเทศ = TH) และ Tag '91' (CRC Checksum 4 หลัก)
  const slipInfoRaw = outerTags['00'];
  const countryCode = outerTags['51'];
  const crc = outerTags['91'];

  if (!slipInfoRaw || countryCode !== 'TH' || !crc || crc.length !== 4) {
    return {
      isValid: false,
      sendingBankCode: null,
      transRef: null,
      rawPayload: trimmed,
    };
  }

  // 2. แกะ Sub-tag ภายใน Tag '00'
  const innerTags = parseTlv(slipInfoRaw);

  // Sub-tag '00': รหัสบริการตรวจสอบสลิปของ ธปท. ('000001')
  // Sub-tag '01': รหัสธนาคารผู้โอน 3 หลัก (เช่น '004' = KBANK, '014' = SCB, '006' = KTB, '002' = BBL)
  // Sub-tag '02': เลขที่อ้างอิงรายการ (Transaction Reference ID)
  const apiId = innerTags['00'];
  const sendingBankCode = innerTags['01'] ?? null;
  const transRef = innerTags['02'] ?? null;

  const isBankCodeValid = sendingBankCode !== null && /^\d{3}$/.test(sendingBankCode);
  const isTransRefValid = transRef !== null && transRef.length >= 10;

  if (apiId !== '000001' || !isBankCodeValid || !isTransRefValid) {
    return {
      isValid: false,
      sendingBankCode: null,
      transRef: null,
      rawPayload: trimmed,
    };
  }

  return {
    isValid: true,
    sendingBankCode,
    transRef,
    rawPayload: trimmed,
  };
}
