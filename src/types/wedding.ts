export interface CoupleProfile {
  partner1: string;
  partner2: string;
  weddingDate: string; // ISO string or YYYY-MM-DDTHH:mm
  tagline: string;
  ourStoryTitle: string;
  ourStoryText: string;
  heroImage: string;
  storyImage: string;
  venueImage: string;
  monogram: string;
  rsvpDeadline?: string;
  
  // Ceremony & Reception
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
  dressCodeForbiddenPalette?: { name: string; color: string; reason: string }[];
  dressCodeForbiddenNotes?: string;
  
  // Financial & PIX / Credit Card
  pixKeyType: 'cpf' | 'email' | 'phone' | 'random';
  pixKey: string;
  pixAccountName: string;
  pixBankName: string;
  pixQrCodePlaceholder?: string;
  
  // Credit Card & Security Options
  creditCardEnabled?: boolean;
  creditCardMaxInstallments?: number;
  creditCardPaymentLink?: string; // Optional external payment link (e.g. Mercado Pago, PagBank, PicPay)
  creditCardProviderName?: string; // e.g. 'Mercado Pago', 'PagBank', 'Stripe', 'PicPay'
  
  // Theme & Music
  themeAccent: string; // hex
  themeBg: string;
  themeDark: string;
  themeGold: string;
  musicTitle: string;
  musicArtist: string;
  musicUrl?: string; // Direct audio URL, YouTube, Drive or preset
  musicAutoplay?: boolean; // Autoplay audio upon entering invitation

  // Security & Admin Access
  adminPin?: string;
  lastPublishedAt?: string;
}

export interface Guest {
  id: string;
  name: string; // Title / family name (e.g. "Pedro & Mary" or "Carolina Mendes")
  email?: string;
  phone: string;
  status: 'confirmed' | 'pending' | 'declined';
  adultsCount: number;
  childrenCount: number;
  companionNames: string[]; // Extra companion names or free companions
  allowedMembers: string[]; // Explicit nominal list (e.g. ["Pedro Silva", "Mary Santos"])
  confirmedMembers?: string[]; // Specific members who confirmed attendance
  isStrictNominal: boolean; // If true, ONLY allowedMembers can be confirmed
  maxGuests?: number; // Maximum quota allowed
  invitationCode?: string;
  dietaryRestrictions?: string;
  tableNumber?: number | string;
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

export interface GiftItem {
  id: string;
  title: string;
  description: string;
  price: number;
  category: 'honeymoon' | 'home' | 'experiences' | 'fun';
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
  paymentMethod?: 'PIX' | 'CREDIT_CARD' | string;
  installments?: number;
  installmentValue?: number;
  authCode?: string;
  cardBrand?: string;
  cardLast4?: string;
  payerCpfMasked?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  category: '12_months' | '6_months' | '3_months' | '1_month' | 'week' | 'day_of';
  dueDate: string;
  completed: boolean;
  assignedTo: 'Noiva' | 'Noivo' | 'Ambos' | 'Cerimonialista';
  priority: 'high' | 'medium' | 'low';
}

export interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  location: string;
  description: string;
  icon?: string;
  isCompleted?: boolean;
}

export interface TableItem {
  id: string;
  number: number;
  name: string;
  capacity: number;
  guestIds: string[];
}

export interface BudgetItem {
  id: string;
  category: string;
  vendorName: string;
  estimatedCost: number;
  actualCost: number;
  paidAmount: number;
  status: 'quoted' | 'contracted' | 'paid';
  dueDate?: string;
}
