---
applyTo: "src/**/*.{ts,tsx}"
---

# Thai Bank Slip Authenticity Verification Rules

The core feature of this application is **Thai bank slip authenticity verification**. Its purpose is only to determine whether an uploaded image represents a real, verifiable bank transfer slip rather than an AI-generated, edited, or unrelated image. It does not decide whether a payment should be accepted by a merchant. The same slip may be submitted and verified repeatedly.

## 1. Backend Proxy & API Security

- **External Backend / Edge Proxy Only:** Never call third-party slip verification providers (e.g., SlipOK, EasySlip, Thunder) directly from the frontend, and never store their secret API keys in this repo.
- **Proxy Communication:** Send slip images or decoded QR payloads only to our designated external backend or serverless proxy (configured via `SLIP_VERIFY_ENDPOINT` in `src/config/env.ts`), which securely holds API keys and verifies the slip against a trusted banking/slip verification provider. Do not reject a submission because its transaction reference was submitted before.

## 2. Client-Side QR & File Pre-Validation

- **File Validation:** Restrict uploads to standard image MIME types (`image/jpeg`, `image/png`, `image/webp`, `image/heic`, `image/heif`) and enforce a maximum file size limit (e.g., 5MB) before processing.
- **Decode QR Before API Call:** Use a browser-compatible library (e.g., `jsqr`, `html5-qrcode`, or `zxing`) to decode the **Mini QR (EMVCo Standard)** on the Thai bank slip client-side first. If no QR code is found or it is unreadable, notify the user immediately without calling the external API.
- **Payload Format Check:** Verify that the decoded QR string follows the Thai bank slip structure (contains a 3-digit Sending Bank Code and a Transaction Reference ID) before asking the proxy to verify that the transfer exists in the banking system. A QR code by itself does not prove that the image is an authentic slip.

## 3. Slip Authenticity Validation

Only report whether the slip is **Authentic / Not Authentic** based on the trusted verification API response:

1. **Bank Verification:** Confirm the transfer represented by the slip exists and is verifiable in the banking system, rather than trusting image appearance or QR presence alone.
2. **No Payment Acceptance Rules:** Do not compare receiver details or amount against merchant expectations, enforce transaction time windows, or mark a slip invalid because its `transRef` was previously submitted. These are outside this application's authenticity-checking purpose.
3. **Repeat Submissions Allowed:** Each submission, including the same slip and `transRef`, may be verified again. Do not maintain or consult a duplicate-submission list for this feature.

## 4. Privacy, UI & User Experience (UX)

- **No Persistent Slip Storage:** Never save slip images or sensitive sender personal data in `localStorage` or `sessionStorage`.
- **Mask Sensitive Data:** Partially mask bank account numbers when displaying them on screen (e.g., `xxx-x-x1234-x`).
- **Semantic Status Colors:** Use consistent semantic colors for slip statuses (`emerald` for verified/valid, `rose` for invalid/duplicate, `amber` for pending/processing).
- **Clear Error States:** Provide clear, actionable error messages tailored to the specific failure reason (e.g., _No QR code detected in image_, _QR code is unreadable or invalid_, _This image could not be verified as a bank transfer slip_). Never show a duplicate-slip error for a previously submitted slip.

## 5. Domain Verification Checklist

1. Slip verification enforces **client-side file/QR pre-validation + trusted verification that the transfer exists in the banking system**.
2. The same authentic slip can be submitted repeatedly; no receiver/amount matching, timestamp-window, or duplicate-reference checks are performed.
3. Sensitive data is masked in the UI and never persisted in browser storage.
