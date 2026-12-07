import { PixKeyType } from '../types/wedding';

export const AUTHORITATIVE_PIX_CONFIG = {
  pixKeyType: 'cpf' as PixKeyType,
  pixKey: '138.271.636-25',
  pixAccountName: 'PEDRO ANTONIO MATEUS IGNACIO ROSA',
  pixBankName: 'Banco Inter',
  pixQrCodePlaceholder: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_14.18.13_e3997445.jpeg',
};

function stripAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .\-@/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizePixKey(rawKey: string, type: PixKeyType): string {
  const trimmed = rawKey.trim();
  if (type === 'cpf') {
    return trimmed.replace(/\D/g, '');
  }
  if (type === 'phone') {
    const digits = trimmed.replace(/\D/g, '');
    if (digits.startsWith('55') && digits.length >= 12) return `+${digits}`;
    if (digits.length === 10 || digits.length === 11) return `+55${digits}`;
    return trimmed.startsWith('+') ? trimmed : `+${digits}`;
  }
  if (type === 'email') {
    return trimmed.toLowerCase();
  }
  return trimmed;
}

export function formatPixKeyForDisplay(rawKey: string, type: PixKeyType): string {
  if (type === 'cpf') {
    const digits = rawKey.replace(/\D/g, '');
    if (digits.length === 11) {
      return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
    }
  }
  return rawKey.trim();
}

function tlv(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Generates a compliant BCB Static EMV BR Code for PIX.
 * Uses lowercase 'br.gov.bcb.pix' and txid '***' (never expires).
 * If amount is omitted or <= 0, generates an open-value static QR code
 * where the payer enters the amount directly in their bank app.
 */
export function buildStaticPixPayload(params: {
  pixKey: string;
  pixKeyType: PixKeyType;
  merchantName: string;
  merchantCity?: string;
  amount?: number;
  txid?: string;
}): string {
  const normalizedKey = normalizePixKey(params.pixKey, params.pixKeyType);
  const merchantAccountInfo = tlv(
    '26',
    tlv('00', 'br.gov.bcb.pix') + tlv('01', normalizedKey)
  );

  const cleanName = (stripAccents(params.merchantName).toUpperCase() || 'PEDRO ANTONIO').slice(0, 25);
  const cleanCity = (stripAccents(params.merchantCity || 'BRASILIA').toUpperCase() || 'BRASILIA').slice(0, 15);
  const cleanTxid = (params.txid || '***').replace(/[^a-zA-Z0-9*]/g, '').slice(0, 25) || '***';

  const parts = [
    tlv('00', '01'),
    merchantAccountInfo,
    tlv('52', '0000'),
    tlv('53', '986'),
  ];

  if (typeof params.amount === 'number' && Number.isFinite(params.amount) && params.amount > 0) {
    parts.push(tlv('54', params.amount.toFixed(2)));
  }

  parts.push(
    tlv('58', 'BR'),
    tlv('59', cleanName),
    tlv('60', cleanCity),
    tlv('62', tlv('05', cleanTxid)),
    '6304'
  );

  const basePayload = parts.join('');
  return basePayload + crc16Ccitt(basePayload);
}

export function isOfficialInterStaticKey(pixKey: string): boolean {
  const digits = (pixKey || '').replace(/\D/g, '');
  return digits === '13827163625';
}
