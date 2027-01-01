import QRCode from 'qrcode';
import { buildPayload, PayloadError, type StickerType, type StickerValue } from './payloads';

/** Shared error correction and digital quiet zone for preview and PNG. */
export const QR_RENDER_OPTIONS = { errorCorrectionLevel: 'M', margin: 4 } as const;

export class QrEncodingError extends PayloadError {}

export function inspectQr(type: StickerType, value: StickerValue): { payload: string; moduleCount: number } {
  // Match the established API string limit; escaping may expand the payload.
  if (typeof value === 'string' && value.length > 2000) {
    throw new QrEncodingError('QR content is too long. Shorten the content and try again.');
  }
  const payload = buildPayload(type, value);
  // Even the highest-capacity QR at correction level M cannot hold 10000
  // UTF-16 code units. Bound segmentation work; the encoder decides capacity.
  if (payload.length > 10000) {
    throw new QrEncodingError('QR content is too long. Shorten the content and try again.');
  }
  try {
    const symbol = QRCode.create(payload, { errorCorrectionLevel: QR_RENDER_OPTIONS.errorCorrectionLevel });
    return { payload, moduleCount: symbol.modules.size };
  } catch {
    // Never expose the potentially sensitive encoded content.
    throw new QrEncodingError('QR content cannot be encoded. Shorten the content and try again.');
  }
}
