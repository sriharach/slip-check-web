import { describe, expect, it } from "vitest";
import { parseThaiBankSlipQr } from "./slipQrParser";

function tlv(tag: string, value: string): string {
  return `${tag}${value.length.toString().padStart(2, "0")}${value}`;
}

describe("parseThaiBankSlipQr", () => {
  it("parses a valid Thai bank slip Mini QR payload", () => {
    const slipInfo = tlv("00", "000001") + tlv("01", "004") + tlv("02", "ABC1234567");
    const payload = tlv("00", slipInfo) + tlv("51", "TH") + tlv("91", "1234");

    expect(parseThaiBankSlipQr(payload)).toEqual({
      isValid: true,
      sendingBankCode: "004",
      transRef: "ABC1234567",
      rawPayload: payload,
    });
  });

  it("trims surrounding whitespace without changing the raw payload", () => {
    const slipInfo = tlv("00", "000001") + tlv("01", "014") + tlv("02", "SCB123456789");
    const payload = tlv("00", slipInfo) + tlv("51", "TH") + tlv("91", "ABCD");

    expect(parseThaiBankSlipQr(`  ${payload}\n`)).toEqual({
      isValid: true,
      sendingBankCode: "014",
      transRef: "SCB123456789",
      rawPayload: payload,
    });
  });

  it("rejects payloads without required outer tags", () => {
    const payload = tlv("00", tlv("00", "000001") + tlv("01", "004") + tlv("02", "ABC1234567"));

    expect(parseThaiBankSlipQr(payload)).toEqual({
      isValid: false,
      sendingBankCode: null,
      transRef: null,
      rawPayload: payload,
    });
  });

  it("rejects a non-Thai country code", () => {
    const slipInfo = tlv("00", "000001") + tlv("01", "004") + tlv("02", "ABC1234567");
    const payload = tlv("00", slipInfo) + tlv("51", "US") + tlv("91", "1234");

    expect(parseThaiBankSlipQr(payload).isValid).toBe(false);
  });

  it("rejects invalid bank codes and short transaction references", () => {
    const invalidBank = tlv("00", tlv("00", "000001") + tlv("01", "04") + tlv("02", "ABC1234567")) + tlv("51", "TH") + tlv("91", "1234");
    const shortRef = tlv("00", tlv("00", "000001") + tlv("01", "004") + tlv("02", "ABC123")) + tlv("51", "TH") + tlv("91", "1234");

    expect(parseThaiBankSlipQr(invalidBank).isValid).toBe(false);
    expect(parseThaiBankSlipQr(shortRef).isValid).toBe(false);
  });

  it("rejects malformed TLV lengths", () => {
    const payload = "000099broken";

    expect(parseThaiBankSlipQr(payload)).toEqual({
      isValid: false,
      sendingBankCode: null,
      transRef: null,
      rawPayload: payload,
    });
  });
});
