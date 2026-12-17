import { CoupleProfile, GiftItem, GiftTransaction, Guest, MessageItem, WeddingData } from '../types/wedding';
import { AUTHORITATIVE_PIX_CONFIG } from '../utils/pix';
import { WEDDING_FAMILY_GUESTS } from './weddingGuestsList';
import { WEDDING_GIFTS_LIST } from './weddingGiftsList';

export const DEFAULT_PROFILE: CoupleProfile = {
  partner1: 'Giovana',
  partner2: 'Alex',
  weddingDate: '2027-05-08T16:30',
  tagline: 'Com grande alegria e amor, convidamos você para celebrar conosco o início do nosso para sempre.',
  ourStoryTitle: 'O destino nos uniu sob as estrelas',
  ourStoryText:
    'Nos conhecemos em uma tarde despretensiosa de outono. O que começou como uma xícara de café compartilhada e conversas sobre viagens se transformou no amor mais puro e cúmplice de nossas vidas. Ao longo de 6 anos, construímos memórias, superamos desafios de mãos dadas e agora daremos o passo mais importante: celebrar nossa união cercados por todos aqueles que amamos.',
  heroImage: '',
  storyImage: '',
  venueImage: '',
  monogram: 'G & A',
  rsvpDeadline: '2027-04-05',
  ceremonyTime: '16:30',
  ceremonyVenue: 'Espaço A Fazendinha',
  ceremonyAddress: 'Josafá Abreu 169, São João 1, Prudente de Morais - MG',
  ceremonyMapUrl: 'https://maps.google.com/?q=Josafa+Abreu+169,+Prudente+de+Morais+-+MG',
  receptionTime: '18:00',
  receptionVenue: 'Espaço A Fazendinha',
  receptionAddress: 'Mesmo local da cerimônia',
  receptionMapUrl: 'https://maps.google.com/?q=Josafa+Abreu+169,+Prudente+de+Morais+-+MG',
  dressCode: 'Traje Esporte Fino',
  dressCodeDescription:
    'Queremos ver todo mundo confortável e lindo! Sintam-se livres para escolher o modelo que preferirem, pedimos apenas que evitem usar as cores: BRANCO, AMARELO, NUDE E AZUL.',
  dressCodePalette: ['#8B6E4E', '#C5A059', '#A3B18A', '#5B4636', '#2E1E16'],
  dressCodeForbiddenPalette: [
    { name: 'Branco', color: '#FFFFFF', reason: 'Exclusivo da Noiva' },
    { name: 'Amarelo', color: '#ECE39F', reason: 'Evitar no evento' },
    { name: 'Nude', color: '#B59B82', reason: 'Evitar no evento' },
    { name: 'Azul', color: '#4B6F93', reason: 'Reservado ao cortejo' },
  ],
  dressCodeForbiddenNotes:
    'Sintam-se livres para escolher o modelo que preferirem, pedimos apenas que evitem usar as cores branco, amarelo, nude e azul.',
  pixKeyType: AUTHORITATIVE_PIX_CONFIG.pixKeyType,
  pixKey: AUTHORITATIVE_PIX_CONFIG.pixKey,
  pixAccountName: AUTHORITATIVE_PIX_CONFIG.pixAccountName,
  pixBankName: AUTHORITATIVE_PIX_CONFIG.pixBankName,
  pixQrCodePlaceholder: AUTHORITATIVE_PIX_CONFIG.pixQrCodePlaceholder,
  creditCardEnabled: true,
  creditCardMaxInstallments: 12,
  creditCardPaymentLink: '',
  creditCardProviderName: 'Mercado Pago',
  themeAccent: '#8B6E4E',
  themeBg: '#FAF7F2',
  themeDark: '#2E1E16',
  themeGold: '#C5A059',
  musicTitle: 'Universo Conspirou',
  musicArtist: 'Henrique e Juliano',
  musicUrl: 'https://youtu.be/FpsTsW408s4?si=5XgkXk3NP2fssn3z',
  musicAutoplay: false,
  adminPin: '2026',
  lastPublishedAt: '2026-12-07T17:30:00.000Z',
};

export const DEFAULT_GUESTS: Guest[] = WEDDING_FAMILY_GUESTS;

export const DEFAULT_MESSAGES: MessageItem[] = [
  {
    id: 'm1',
    guestName: 'Carolina Mendes (Madrinha)',
    guestEmail: 'carol.mendes@email.com',
    content:
      'Giovana e Alex, ver a história de vocês se desdobrar é um privilégio imenso! Que o casamento de vocês seja repleto de amor, paz e muitas risadas!',
    status: 'approved',
    isPinned: true,
    createdAt: '2026-09-15T14:35:00Z',
    likesCount: 14,
    replyFromCouple: 'Carol, você faz parte de cada pedacinho dessa trajetória. Amamos você!',
  },
  {
    id: 'm2',
    guestName: 'Tia Sônia & Tio Jorge',
    content:
      'Que Deus abençoe ricamente essa nova família que se inicia. Desejamos carinho mútuo, paciência e sabedoria todos os dias.',
    status: 'approved',
    isPinned: false,
    createdAt: '2026-09-21T09:20:00Z',
    likesCount: 8,
  },
];

export const DEFAULT_GIFTS: GiftItem[] = WEDDING_GIFTS_LIST;

export const DEFAULT_TRANSACTIONS: GiftTransaction[] = [];

export const DEFAULT_WEDDING_DATA: WeddingData = {
  profile: DEFAULT_PROFILE,
  guests: DEFAULT_GUESTS,
  messages: DEFAULT_MESSAGES,
  giftItems: DEFAULT_GIFTS,
  transactions: DEFAULT_TRANSACTIONS,
};
