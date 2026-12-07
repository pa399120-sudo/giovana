import { Guest } from '../types/wedding';

interface CompactGuestPayload {
  id: string;
  n: string; // name
  c: string; // code
  a: number; // adultsCount
  ch: number; // childrenCount
  m?: string[]; // allowedMembers
  cm?: string[]; // confirmedMembers
  s?: 'confirmed' | 'declined' | 'pending'; // status
  sn?: boolean; // isStrictNominal
  t?: number | string; // tableNumber
  p?: string; // phone
  e?: string; // email
  d?: string; // dietaryRestrictions
}

/**
 * Compactly encodes guest essentials into a URL-safe base64 string
 */
export const encodeGuestPayload = (guest: Guest): string => {
  try {
    const compact: CompactGuestPayload = {
      id: guest.id,
      n: guest.name,
      c: guest.invitationCode || guest.id,
      a: guest.adultsCount || 1,
      ch: guest.childrenCount || 0,
      m: guest.allowedMembers,
      cm: guest.confirmedMembers,
      s: guest.status,
      sn: guest.isStrictNominal,
      t: guest.tableNumber,
      p: guest.phone,
      e: guest.email,
      d: guest.dietaryRestrictions,
    };
    const json = JSON.stringify(compact);
    // URL-safe base64 encoding with Unicode support
    const base64 = btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    return base64;
  } catch (err) {
    console.warn('Failed to encode guest payload', err);
    return '';
  }
};

/**
 * Decodes guest essentials from the URL-safe base64 string
 */
export const decodeGuestPayload = (token: string): Guest | null => {
  try {
    if (!token) return null;
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const json = decodeURIComponent(escape(atob(base64)));
    const c: CompactGuestPayload = JSON.parse(json);
    if (!c || !c.n) return null;

    return {
      id: c.id || `g_${Date.now()}`,
      name: c.n,
      email: c.e || '',
      phone: c.p || '',
      status: c.s || 'pending',
      adultsCount: c.a || 1,
      childrenCount: c.ch || 0,
      companionNames: c.cm || [],
      allowedMembers: c.m || [c.n],
      confirmedMembers: c.cm || [],
      isStrictNominal: c.sn !== undefined ? c.sn : true,
      maxGuests: (c.a || 1) + (c.ch || 0),
      invitationCode: c.c || c.id,
      dietaryRestrictions: c.d,
      tableNumber: c.t,
    };
  } catch (err) {
    console.warn('Failed to decode guest payload', err);
    return null;
  }
};

/**
 * Resolves the public shareable domain.
 * When inside Google AI Studio dev container (ais-dev-), transforms to the shared public domain (ais-pre-).
 */
export const getCanonicalShareOrigin = (): string => {
  if (typeof window === 'undefined') return '';
  const origin = window.location.origin;
  if (origin.includes('ais-dev-')) {
    return origin.replace('ais-dev-', 'ais-pre-');
  }
  return origin;
};

/**
 * Returns the public website URL for the wedding
 */
export const getPublicShareUrl = (): string => {
  const origin = getCanonicalShareOrigin();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  return `${origin}${pathname}`;
};

/**
 * Returns the personalized, unique invitation URL for a given guest.
 * Contains both `?convidado=<invitationCode | id>` and `&g=<payload>`
 * for instant 0-latency decoding on any phone/device + WhatsApp/email/QR Code.
 */
export const getGuestInvitationUrl = (guest: Guest): string => {
  const code = guest.invitationCode || guest.id;
  const origin = getCanonicalShareOrigin();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  const payload = encodeGuestPayload(guest);
  
  if (payload) {
    return `${origin}${pathname}?convidado=${encodeURIComponent(code)}&g=${encodeURIComponent(payload)}`;
  }
  return `${origin}${pathname}?convidado=${encodeURIComponent(code)}`;
};

