export interface QrDecodeResult {
  success: boolean;
  qrPayload?: string;
  errorMessage?: string;
  previewBlob?: Blob;
}
