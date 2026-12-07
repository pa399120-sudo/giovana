/**
 * Payment & Financial Security Utilities
 * 1. Banco Central do Brasil (BCB) Official Static EMV PIX Payload Generator with CRC16
 * 2. PIX Key Normalization & Validation (Email, CPF, CNPJ, Phone +55, EVP Random Key)
 * 3. Installment calculation (1x up to 12x)
 * 4. Brazilian CPF / CNPJ Validation & HTTPS Gateway Link Validation
 * 5. Secure Auth Code generation for gift receipts
 */

// 1. Standard CRC-16/CCITT-FALSE (Polynomial 0x1021, Initial 0xFFFF)
export function calculateCRC16(payload: string): string {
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

function emvFormat(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

export type PixKeyType = 'cpf' | 'email' | 'phone' | 'random';

/**
 * Normalizes a PIX key to the exact format expected by Banco Central do Brasil (DICT)
 */
export function normalizePixKey(rawKey: string, keyType?: PixKeyType): string {
  const trimmed = (rawKey || '').trim();
  if (!trimmed) return '';

  if (keyType === 'email' || (!keyType && trimmed.includes('@'))) {
    return trimmed.toLowerCase();
  }

  if (keyType === 'random') {
    return trimmed.toLowerCase();
  }

  if (keyType === 'cpf') {
    const digits = trimmed.replace(/\D/g, '');
    return digits;
  }

  if (keyType === 'phone') {
    const digits = trimmed.replace(/\D/g, '');
    if (!digits) return '';
    // Brazilian phone without country code (10 or 11 digits) -> +55DDDNNNNNNNNN
    if (digits.length === 10 || digits.length === 11) {
      return `+55${digits}`;
    }
    // Already includes 55 country code
    if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
      return `+${digits}`;
    }
    return trimmed.startsWith('+') ? `+${digits}` : `+${digits}`;
  }

  return trimmed;
}

export function validateCPF(cpf: string): boolean {
  const clean = cpf.replace(/\D/g, '');
  if (clean.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(clean)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(clean.charAt(i), 10) * (10 - i);
  }
  let rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== parseInt(clean.charAt(9), 10)) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(clean.charAt(i), 10) * (11 - i);
  }
  rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== parseInt(clean.charAt(10), 10)) return false;

  return true;
}

export function validateCNPJ(cnpj: string): boolean {
  const clean = cnpj.replace(/\D/g, '');
  if (clean.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(clean)) return false;

  const calcDigit = (base: string, weights: number[]) => {
    let total = 0;
    for (let i = 0; i < weights.length; i++) {
      total += parseInt(base.charAt(i), 10) * weights[i];
    }
    const rem = total % 11;
    return rem < 2 ? 0 : 11 - rem;
  };

  const d1 = calcDigit(clean, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calcDigit(clean, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return d1 === parseInt(clean.charAt(12), 10) && d2 === parseInt(clean.charAt(13), 10);
}

export function validatePixKey(
  rawKey: string,
  keyType: PixKeyType
): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizePixKey(rawKey, keyType);
  if (!normalized) {
    return { valid: false, normalized: '', error: 'Informe a chave PIX para gerar o QR Code.' };
  }

  switch (keyType) {
    case 'email': {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized) && normalized.length <= 77;
      return ok
        ? { valid: true, normalized }
        : { valid: false, normalized, error: 'Formato de e-mail PIX inválido.' };
    }
    case 'cpf': {
      if (normalized.length === 11 && validateCPF(normalized)) {
        return { valid: true, normalized };
      }
      if (normalized.length === 14 && validateCNPJ(normalized)) {
        return { valid: true, normalized };
      }
      return {
        valid: false,
        normalized,
        error: 'CPF (11 dígitos) ou CNPJ (14 dígitos) inválido.',
      };
    }
    case 'phone': {
      const ok = /^\+55\d{10,11}$/.test(normalized) || /^\+\d{8,15}$/.test(normalized);
      return ok
        ? { valid: true, normalized }
        : {
            valid: false,
            normalized,
            error: 'Informe o celular com DDD (ex: (11) 99999-8888).',
          };
    }
    case 'random': {
      const ok =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(normalized) ||
        normalized.length >= 24;
      return ok
        ? { valid: true, normalized }
        : {
            valid: false,
            normalized,
            error: 'Chave aleatória EVP inválida (esperado formato UUID com 36 caracteres).',
          };
    }
    default:
      return { valid: true, normalized };
  }
}

export interface PixPayloadParams {
  pixKey: string;
  pixKeyType?: PixKeyType;
  recipientName: string;
  recipientCity?: string;
  amount: number;
  txId?: string;
}

/**
 * Generates an official, bank-compatible static EMV PIX payload (BR Code / BCB).
 * Uses Point of Initiation Method '11' (static BR Code with optional Tag 54 amount),
 * which is accepted across all Brazilian banking apps (Inter, Nubank, Itaú, Bradesco, BB, etc.).
 */
export function generatePixPayload({
  pixKey,
  pixKeyType,
  recipientName,
  recipientCity = 'SAO PAULO',
  amount,
  txId = '***',
}: PixPayloadParams): string {
  const cleanKey = normalizePixKey(pixKey, pixKeyType);
  if (!cleanKey) return '';

  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const formattedAmount = safeAmount.toFixed(2);

  // Normalize recipient name (max 25 characters, ASCII only)
  const normalizedName =
    recipientName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 25)
      .toUpperCase() || 'NOIVOS';

  // Normalize city (max 15 characters, ASCII only)
  const normalizedCity =
    recipientCity
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 15)
      .toUpperCase() || 'SAO PAULO';

  // Merchant Account Information (Tag 26)
  const gui = emvFormat('00', 'BR.GOV.BCB.PIX');
  const keyField = emvFormat('01', cleanKey.substring(0, 77));
  const merchantAccountInfo = emvFormat('26', `${gui}${keyField}`);

  // Reference Label / Transaction ID (Tag 62 -> Subtag 05)
  const sanitizedTx = txId.replace(/[^a-zA-Z0-9]/g, '').substring(0, 25);
  const safeTxId = sanitizedTx || '***';
  const additionalDataField = emvFormat('62', emvFormat('05', safeTxId));

  // Assemble full EMV payload without CRC
  const rawPayload =
    emvFormat('00', '01') + // Payload Format Indicator
    emvFormat('01', '11') + // Static BR Code (Tag 26-01 key works across all BCB banks)
    merchantAccountInfo +
    emvFormat('52', '0000') + // Merchant Category Code
    emvFormat('53', '986') + // Transaction Currency (BRL = 986)
    (safeAmount > 0 ? emvFormat('54', formattedAmount) : '') + // Transaction Amount
    emvFormat('58', 'BR') + // Country Code
    emvFormat('59', normalizedName) + // Merchant Name
    emvFormat('60', normalizedCity) + // Merchant City
    additionalDataField +
    '6304'; // CRC16 Tag header

  const crc = calculateCRC16(rawPayload);
  return `${rawPayload}${crc}`;
}

// Strict HTTPS URL validator for payment gateway links (prevents javascript: or malformed URLs)
export function isValidHttpsUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function formatCPF(value: string): string {
  const digits = value.replace(/\D/g, '').substring(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

// Installments Calculator
export interface InstallmentOption {
  count: number;
  installmentValue: number;
  totalValue: number;
  hasInterest: boolean;
  interestRateText: string;
}

export function calculateInstallments(
  amount: number,
  maxInstallments: number = 12
): InstallmentOption[] {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const options: InstallmentOption[] = [];
  const safeMax = Math.min(Math.max(1, maxInstallments), 12);

  for (let count = 1; count <= safeMax; count++) {
    let totalValue = safeAmount;
    let hasInterest = false;
    let interestRateText = 'Sem juros';

    if (count > 3) {
      hasInterest = true;
      const interestRate = 0.015 * (count - 3);
      totalValue = safeAmount * (1 + interestRate);
      interestRateText = `acréscimo est. ${(interestRate * 100).toFixed(1).replace('.', ',')}%`;
    }

    const installmentValue = totalValue / count;

    if (installmentValue >= 15 || count === 1) {
      options.push({
        count,
        installmentValue,
        totalValue,
        hasInterest,
        interestRateText,
      });
    }
  }

  return options;
}

// Secure non-sensitive Auth Code for wedding receipts
export function generateAuthCode(prefix: 'PIX' | 'CC' = 'PIX'): string {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${randomPart}-${Date.now().toString().slice(-4)}`;
}
