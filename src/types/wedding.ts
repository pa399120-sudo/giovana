export type PixKeyType = 'cpf' | 'email' | 'phone' | 'random';

export interface ForbiddenColorItem {
  name: string;
  color: string;
  reason: string;
}

export interface CoupleProfile {
  partner1: string;
  partner2: string;
  weddingDate: string;
  tagline: string;
  ourStoryTitle: string;
  ourStoryText: string;
  heroImage: string;
  storyImage: string;
  venueImage: string;
  monogram: string;
  rsvpDeadline: string;
  ceremonyTime: string;
  ceremonyVenue: string;
  ceremonyAddress: string;
  ceremonyMapUrl: string;
  receptionTime: string;
  receptionVenue: string;
  receptionAddress: string;
  receptionMapUrl: string;
  dressCode: string;
  dressCodeDescription: string;
  dressCodePalette: string[];
  dressCodeForbiddenPalette: ForbiddenColorItem[];
  dressCodeForbiddenNotes: string;
  pixKeyType: PixKeyType;
  pixKey: string;
  pixAccountName: string;
  pixBankName: string;
  pixQrCodePlaceholder: string;
  creditCardEnabled: boolean;
  creditCardMaxInstallments: number;
  creditCardPaymentLink: string;
  creditCardProviderName: string;
  themeAccent: string;
  themeBg: string;
  themeDark: string;
  themeGold: string;
  musicTitle: string;
  musicArtist: string;
  musicUrl: string;
  musicAutoplay: boolean;
  adminPin: string;
  lastPublishedAt: string;
}

export type GuestStatus = 'confirmed' | 'declined' | 'pending';

export interface Guest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  status: GuestStatus;
  adultsCount: number;
  childrenCount: number;
  companionNames?: string[];
  allowedMembers?: string[];
  confirmedMembers?: string[];
  isStrictNominal?: boolean;
  maxGuests: number;
  invitationCode?: string;
  dietaryRestrictions?: string;
  tableNumber?: string | number;
  songRequest?: string;
  notes?: string;
  confirmedAt?: string;
  invitationSentAt?: string;
  invitationSendCount?: number;
  invitationSendStatus?: 'unsent' | 'sent' | 'queued';
  invitationSendMethod?: 'whatsapp' | 'email' | 'both';
}

export interface MessageItem {
  id: string;
  guestName: string;
  guestEmail?: string;
  content: string;
  status: 'approved' | 'pending' | 'hidden';
  isPinned?: boolean;
  createdAt: string;
  likesCount: number;
  replyFromCouple?: string;
}

export type GiftCategory = 'honeymoon' | 'home' | 'experiences' | 'fun';

export interface GiftItem {
  id: string;
  title: string;
  description: string;
  price: number;
  category: GiftCategory;
  imageUrl: string;
  isPopular?: boolean;
  totalReceived?: number;
  paymentLink?: string;
}

export interface GiftTransaction {
  id: string;
  giftId?: string;
  giftTitle: string;
  donorName: string;
  donorEmail?: string;
  donorMessage?: string;
  amount: number;
  status: 'confirmed' | 'pending';
  createdAt: string;
  paymentMethod: 'PIX' | 'CREDIT_CARD';
  installments?: number;
  installmentValue?: number;
  authCode?: string;
  cardBrand?: string;
}

export interface WeddingData {
  profile: CoupleProfile;
  guests: Guest[];
  messages: MessageItem[];
  giftItems: GiftItem[];
  transactions: GiftTransaction[];
}
