/**
 * Date and Location Formatting Utilities for Wedding Invitations
 * Handles ISO strings, YYYY-MM-DD, DD/MM/YYYY, and datetime strings smoothly.
 */

const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

/**
 * Resolves the exact target timestamp (in ms) for countdown timers.
 * Handles DD/MM/YYYY, YYYY-MM-DD, ISO, and combines with ceremonyTime if hours are missing.
 * Guarantees a valid, future-capable numeric timestamp, never NaN.
 */
export function getWeddingTargetTimestamp(dateString?: string, timeString?: string): number {
  if (!dateString || typeof dateString !== 'string') {
    // Default fallback: October 24, 2026 at 16:30 local time
    return new Date(2026, 9, 24, 16, 30, 0, 0).getTime();
  }

  const clean = dateString.trim();

  // Extract hours and minutes from timeString (e.g. "16:30" or "18:00")
  let defaultHours = 16;
  let defaultMinutes = 30;
  if (timeString && timeString.includes(':')) {
    const parts = timeString.split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (!isNaN(h)) defaultHours = h;
    if (!isNaN(m)) defaultMinutes = m;
  }

  // 1. Check DD/MM/YYYY or DD-MM-YYYY (with optional time)
  // e.g. "24/10/2026", "24/10/2026 16:30", "24/10/2026 às 16:30"
  const brMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[^\d]+(\d{1,2})[:h](\d{1,2}))?/i);
  if (brMatch) {
    const day = parseInt(brMatch[1], 10);
    const month = parseInt(brMatch[2], 10) - 1;
    const year = parseInt(brMatch[3], 10);
    const hours = brMatch[4] !== undefined ? parseInt(brMatch[4], 10) : defaultHours;
    const minutes = brMatch[5] !== undefined ? parseInt(brMatch[5], 10) : defaultMinutes;
    const target = new Date(year, month, day, hours, minutes, 0, 0).getTime();
    if (!isNaN(target)) return target;
  }

  // 2. Check YYYY-MM-DD or YYYY/MM/DD (with optional time or typos like 2027-05-08Q 16:30)
  // e.g. "2027-05-08", "2027-05-08T16:30", "2027-05-08 16:30:00"
  const isoMatch = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[^\d]+(\d{1,2})[:h](\d{1,2}))?/i);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    const hours = isoMatch[4] !== undefined ? parseInt(isoMatch[4], 10) : defaultHours;
    const minutes = isoMatch[5] !== undefined ? parseInt(isoMatch[5], 10) : defaultMinutes;
    const target = new Date(year, month, day, hours, minutes, 0, 0).getTime();
    if (!isNaN(target)) return target;
  }

  // 3. Fallback standard Date parsing
  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    return parsed.getTime();
  }

  return new Date(2027, 4, 8, 16, 30, 0, 0).getTime();
}

/**
 * Parses diverse date string formats into year, month (0-indexed), day, hours, minutes
 */
export function parseWeddingDateString(input?: string): {
  year: number;
  month: number;
  day: number;
  hours?: number;
  minutes?: number;
  isValid: boolean;
} {
  if (!input || typeof input !== 'string') {
    return { year: 2027, month: 4, day: 8, hours: 16, minutes: 30, isValid: false };
  }

  const clean = input.trim();

  // 1. Handle DD/MM/YYYY or DD-MM-YYYY (with optional time)
  const brMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[^\d]+(\d{1,2})[:h](\d{1,2}))?/i);
  if (brMatch) {
    const day = parseInt(brMatch[1], 10);
    const month = parseInt(brMatch[2], 10) - 1;
    const year = parseInt(brMatch[3], 10);
    const hours = brMatch[4] !== undefined ? parseInt(brMatch[4], 10) : undefined;
    const minutes = brMatch[5] !== undefined ? parseInt(brMatch[5], 10) : undefined;
    return { year, month, day, hours, minutes, isValid: true };
  }

  // 2. Handle YYYY-MM-DD or YYYY/MM/DD (with optional time or typos)
  const isoMatch = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[^\d]+(\d{1,2})[:h](\d{1,2}))?/i);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    const hours = isoMatch[4] !== undefined ? parseInt(isoMatch[4], 10) : undefined;
    const minutes = isoMatch[5] !== undefined ? parseInt(isoMatch[5], 10) : undefined;
    return { year, month, day, hours, minutes, isValid: true };
  }

  // 3. Try standard Date parsing
  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    return {
      year: parsed.getFullYear(),
      month: parsed.getMonth(),
      day: parsed.getDate(),
      hours: parsed.getHours(),
      minutes: parsed.getMinutes(),
      isValid: true,
    };
  }

  return { year: 2026, month: 9, day: 24, hours: 16, minutes: 30, isValid: false };
}

/**
 * Formats a wedding date string into Portuguese.
 * Example: "24 de Outubro de 2026" or "24 DE OUTUBRO DE 2026"
 */
export function formatWeddingDate(
  dateString?: string,
  mode: 'full' | 'uppercase' | 'short' | 'with-time' = 'full',
  customTime?: string
): string {
  const { year, month, day, hours, minutes } = parseWeddingDateString(dateString);
  const monthName = MONTHS_PT[month] || 'Outubro';
  const dayStr = String(day).padStart(2, '0');

  if (mode === 'uppercase') {
    return `${dayStr} DE ${monthName.toUpperCase()} DE ${year}`;
  }

  if (mode === 'short') {
    return `${dayStr}/${String(month + 1).padStart(2, '0')}/${year}`;
  }

  const base = `${dayStr} de ${monthName} de ${year}`;
  if (mode === 'with-time') {
    const timeStr = customTime || (hours !== undefined && minutes !== undefined
      ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
      : '16:30');
    return `${base} às ${timeStr}`;
  }

  return base;
}

/**
 * Formats RSVP deadline date.
 * Example: "24 de Setembro de 2026"
 */
export function formatRsvpDeadline(deadlineString?: string): string {
  if (!deadlineString) return '24 de Setembro de 2026';
  return formatWeddingDate(deadlineString, 'full');
}

/**
 * Extracts city/state or simplified venue location for badges
 */
export function formatVenueBadge(ceremonyAddress?: string, fallback = 'SERRA DA CANTAREIRA - SP'): string {
  if (!ceremonyAddress) return fallback;

  // Look for city - state pattern e.g. "São Paulo - SP", "Serra da Cantareira - SP"
  const dashMatch = ceremonyAddress.match(/([A-Za-zÀ-ÿ\s]+)\s*-\s*([A-Za-z]{2})/i);
  if (dashMatch) {
    return `${dashMatch[1].trim().toUpperCase()} - ${dashMatch[2].toUpperCase()}`;
  }

  // Look for last segment after comma
  const parts = ceremonyAddress.split(',');
  if (parts.length > 1) {
    return parts[parts.length - 1].trim().toUpperCase();
  }

  return ceremonyAddress.slice(0, 32).toUpperCase();
}
