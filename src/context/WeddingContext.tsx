import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import {
  CoupleProfile,
  GiftItem,
  GiftTransaction,
  Guest,
  MessageItem,
} from '../types/wedding';
import {
  DEFAULT_GIFTS,
  DEFAULT_GUESTS,
  DEFAULT_MESSAGES,
  DEFAULT_PROFILE,
  DEFAULT_TRANSACTIONS,
} from '../data/defaultWeddingData';
import { AUTHORITATIVE_PIX_CONFIG } from '../utils/pix';

interface WeddingContextValue {
  profile: CoupleProfile;
  guests: Guest[];
  messages: MessageItem[];
  giftItems: GiftItem[];
  transactions: GiftTransaction[];
  isLoading: boolean;
  isSyncing: boolean;
  updateProfile: (next: Partial<CoupleProfile>) => Promise<void>;
  upsertGuest: (guest: Guest) => Promise<void>;
  deleteGuest: (guestId: string) => Promise<void>;
  addMessage: (msg: Omit<MessageItem, 'id' | 'createdAt' | 'likesCount' | 'status'>) => Promise<void>;
  updateMessage: (msg: MessageItem) => Promise<void>;
  deleteMessage: (msgId: string) => Promise<void>;
  likeMessage: (msgId: string) => Promise<void>;
  upsertGift: (gift: GiftItem) => Promise<void>;
  deleteGift: (giftId: string) => Promise<void>;
  recordGiftPayment: (
    tx: Omit<GiftTransaction, 'id' | 'createdAt' | 'status'>
  ) => Promise<GiftTransaction>;
  resetPixToOfficialInter: () => Promise<void>;
  syncFamilyListToCloud: () => Promise<number>;
  syncGiftListToCloud: () => Promise<number>;
}

const WeddingContext = createContext<WeddingContextValue | undefined>(undefined);

const LOCAL_CACHE_KEY = 'ga_wedding_cache_v8';

const LEGACY_DEMO_TX_IDS = new Set(['tx1', 'tx2', 'tx3', 'tx_1791999130303']);
const LEGACY_DEMO_GUEST_IDS = new Set(['g_pedro_mary', 'g1', 'g2', 'g3']);
const LEGACY_DEMO_GIFT_IDS = new Set(['gift1', 'gift2', 'gift3', 'gift4', 'gift5', 'gift6']);
const GENERIC_PHOTO_KEYS = new Set([
  'photo:glassware',
  'photo:tableware',
  'photo:appliances',
  'photo:linens',
  'photo:living',
  'photo:major',
]);

function mergeGuestsWithFamilies(cloudGuests: Guest[]): Guest[] {
  const cloudMap = new Map<string, Guest>();
  const customExtras: Guest[] = [];

  for (const g of cloudGuests) {
    if (!g || !g.id || LEGACY_DEMO_GUEST_IDS.has(g.id)) continue;
    cloudMap.set(g.id, g);
  }

  const mergedFamilies = DEFAULT_GUESTS.map((fam) => cloudMap.get(fam.id) ?? fam);
  const defaultIds = new Set(DEFAULT_GUESTS.map((fam) => fam.id));

  for (const g of cloudMap.values()) {
    if (!defaultIds.has(g.id)) {
      customExtras.push(g);
    }
  }

  return [...customExtras, ...mergedFamilies];
}

function mergeGiftsWithCatalog(cloudGifts: GiftItem[]): GiftItem[] {
  const cloudMap = new Map<string, GiftItem>();
  const customExtras: GiftItem[] = [];

  for (const g of cloudGifts) {
    if (!g || !g.id || LEGACY_DEMO_GIFT_IDS.has(g.id)) continue;
    cloudMap.set(g.id, normalizeGift(g));
  }

  const mergedCatalog = DEFAULT_GIFTS.map((item) => {
    const cloudItem = cloudMap.get(item.id);
    if (!cloudItem) return item;
    const shouldUpgradeImage =
      !cloudItem.imageUrl ||
      cloudItem.imageUrl.startsWith('svg:') ||
      GENERIC_PHOTO_KEYS.has(cloudItem.imageUrl);
    return {
      ...cloudItem,
      imageUrl: shouldUpgradeImage ? item.imageUrl : cloudItem.imageUrl,
    };
  });
  const defaultIds = new Set(DEFAULT_GIFTS.map((item) => item.id));

  for (const g of cloudMap.values()) {
    if (!defaultIds.has(g.id)) {
      customExtras.push(g);
    }
  }

  return [...customExtras, ...mergedCatalog];
}

function isRealTransaction(tx: GiftTransaction): boolean {
  if (!tx || !tx.id) return false;
  if (LEGACY_DEMO_TX_IDS.has(tx.id)) return false;
  if (tx.donorName?.trim().toLowerCase() === 'teste verificação') return false;
  return true;
}

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  if (cleaned.length >= 1) return cleaned;
  return `${prefix}_${Date.now()}`;
}

/**
 * Normalizes legacy profile data (for instance replacing old email PIX key 'pa99120@gmail.com'
 * or broken '/src/assets/images/...' image links from prior builds).
 */
function normalizeProfile(raw: Partial<CoupleProfile> | null | undefined): CoupleProfile {
  const merged: CoupleProfile = {
    ...DEFAULT_PROFILE,
    ...(raw || {}),
  };

  // Replace legacy email key from earlier build with the couple's official Banco Inter CPF key
  if (!merged.pixKey || merged.pixKey.trim().toLowerCase() === 'pa99120@gmail.com') {
    merged.pixKeyType = AUTHORITATIVE_PIX_CONFIG.pixKeyType;
    merged.pixKey = AUTHORITATIVE_PIX_CONFIG.pixKey;
    merged.pixAccountName = AUTHORITATIVE_PIX_CONFIG.pixAccountName;
    merged.pixBankName = AUTHORITATIVE_PIX_CONFIG.pixBankName;
    if (merged.pixQrCodePlaceholder === undefined) {
      merged.pixQrCodePlaceholder = AUTHORITATIVE_PIX_CONFIG.pixQrCodePlaceholder;
    }
  }

  // User requested zero photos of the couple in the invitation; ignore old broken /src/assets paths
  if (merged.heroImage?.startsWith('/src/assets/images/')) merged.heroImage = '';
  if (merged.storyImage?.startsWith('/src/assets/images/')) merged.storyImage = '';
  if (merged.venueImage?.startsWith('/src/assets/images/')) merged.venueImage = '';

  // Upgrade legacy template dress code & venue placeholders to match printed invitation
  if (
    merged.dressCodeDescription?.startsWith('Sugerimos tons suaves') ||
    !merged.dressCodeDescription
  ) {
    merged.dressCode = DEFAULT_PROFILE.dressCode;
    merged.dressCodeDescription = DEFAULT_PROFILE.dressCodeDescription;
    merged.dressCodeForbiddenPalette = DEFAULT_PROFILE.dressCodeForbiddenPalette;
    merged.dressCodeForbiddenNotes = DEFAULT_PROFILE.dressCodeForbiddenNotes;
  }
  if (merged.ceremonyVenue?.toLowerCase() === 'a fazendinha') {
    merged.ceremonyVenue = DEFAULT_PROFILE.ceremonyVenue;
    merged.receptionVenue = DEFAULT_PROFILE.receptionVenue;
  }
  if (merged.ceremonyAddress?.includes('Josafa abreu') || merged.ceremonyAddress === 'Josafá Abreu, 169 - São João 1') {
    merged.ceremonyAddress = DEFAULT_PROFILE.ceremonyAddress;
  }
  if (Array.isArray(merged.dressCodeForbiddenPalette)) {
    merged.dressCodeForbiddenPalette = merged.dressCodeForbiddenPalette.map((item) =>
      item?.name?.trim().toLowerCase() === 'azul' &&
      item?.reason?.trim().toLowerCase() === 'reservado ao cortejo'
        ? { ...item, reason: 'Evitar no evento' }
        : item
    );
  }
  if (!merged.rsvpDeadline || merged.rsvpDeadline === '2027-04-01') {
    merged.rsvpDeadline = DEFAULT_PROFILE.rsvpDeadline;
  }

  return merged;
}

function normalizeGift(item: GiftItem): GiftItem {
  const safeImageUrl =
    item.imageUrl && !item.imageUrl.startsWith('/src/assets/images/')
      ? item.imageUrl
      : 'photo:tableware';
  return {
    ...item,
    imageUrl: safeImageUrl,
    totalReceived: typeof item.totalReceived === 'number' ? item.totalReceived : 0,
  };
}

function buildProfilePayload(p: CoupleProfile): CoupleProfile {
  return {
    partner1: (p.partner1 || 'Giovana').slice(0, 100),
    partner2: (p.partner2 || 'Alex').slice(0, 100),
    weddingDate: (p.weddingDate || '2027-05-08T16:30').slice(0, 50),
    tagline: (p.tagline || '').slice(0, 500),
    monogram: (p.monogram || 'G & A').slice(0, 20),
    ceremonyVenue: (p.ceremonyVenue || '').slice(0, 200),
    ceremonyAddress: (p.ceremonyAddress || '').slice(0, 300),
    ceremonyTime: (p.ceremonyTime || '').slice(0, 20),
    ceremonyMapUrl: (p.ceremonyMapUrl || '').slice(0, 500),
    receptionVenue: (p.receptionVenue || '').slice(0, 200),
    receptionAddress: (p.receptionAddress || '').slice(0, 300),
    receptionTime: (p.receptionTime || '').slice(0, 20),
    receptionMapUrl: (p.receptionMapUrl || '').slice(0, 500),
    heroImage: (p.heroImage || '').slice(0, 950000),
    storyImage: (p.storyImage || '').slice(0, 950000),
    venueImage: (p.venueImage || '').slice(0, 950000),
    ourStoryTitle: (p.ourStoryTitle || '').slice(0, 200),
    ourStoryText: (p.ourStoryText || '').slice(0, 2000),
    dressCode: (p.dressCode || '').slice(0, 100),
    dressCodeDescription: (p.dressCodeDescription || '').slice(0, 500),
    dressCodePalette: Array.isArray(p.dressCodePalette) ? p.dressCodePalette.slice(0, 20) : [],
    dressCodeForbiddenPalette: Array.isArray(p.dressCodeForbiddenPalette)
      ? p.dressCodeForbiddenPalette.slice(0, 20)
      : [],
    dressCodeForbiddenNotes: (p.dressCodeForbiddenNotes || '').slice(0, 500),
    rsvpDeadline: (p.rsvpDeadline || '').slice(0, 50),
    pixKey: (p.pixKey || AUTHORITATIVE_PIX_CONFIG.pixKey).slice(0, 100),
    pixKeyType: ['cpf', 'email', 'phone', 'random'].includes(p.pixKeyType)
      ? p.pixKeyType
      : 'cpf',
    pixAccountName: (p.pixAccountName || AUTHORITATIVE_PIX_CONFIG.pixAccountName).slice(0, 150),
    pixBankName: (p.pixBankName || AUTHORITATIVE_PIX_CONFIG.pixBankName).slice(0, 100),
    pixQrCodePlaceholder: (p.pixQrCodePlaceholder ?? '').slice(0, 250000),
    creditCardEnabled: Boolean(p.creditCardEnabled),
    creditCardMaxInstallments: Math.min(12, Math.max(1, Number(p.creditCardMaxInstallments) || 12)),
    creditCardPaymentLink: (p.creditCardPaymentLink || '').slice(0, 500),
    creditCardProviderName: (p.creditCardProviderName || 'Mercado Pago').slice(0, 50),
    themeAccent: (p.themeAccent || '#8B6E4E').slice(0, 30),
    themeBg: (p.themeBg || '#FAF7F2').slice(0, 30),
    themeDark: (p.themeDark || '#2E1E16').slice(0, 30),
    themeGold: (p.themeGold || '#C5A059').slice(0, 30),
    adminPin: (p.adminPin || '2026').slice(0, 20),
    musicUrl: (p.musicUrl || '').slice(0, 2000),
    musicTitle: (p.musicTitle || '').slice(0, 200),
    musicArtist: (p.musicArtist || '').slice(0, 200),
    musicAutoplay: Boolean(p.musicAutoplay),
    lastPublishedAt: new Date().toISOString().slice(0, 50),
  };
}

export const WeddingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<CoupleProfile>(DEFAULT_PROFILE);
  const [guests, setGuests] = useState<Guest[]>(DEFAULT_GUESTS);
  const [messages, setMessages] = useState<MessageItem[]>(DEFAULT_MESSAGES);
  const [giftItems, setGiftItems] = useState<GiftItem[]>(DEFAULT_GIFTS);
  const [transactions, setTransactions] = useState<GiftTransaction[]>(DEFAULT_TRANSACTIONS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const persistLocalCache = (next: {
    profile: CoupleProfile;
    guests: Guest[];
    messages: MessageItem[];
    giftItems: GiftItem[];
    transactions: GiftTransaction[];
  }) => {
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors in localStorage
    }
  };

  useEffect(() => {
    let mounted = true;

    async function loadInitialData() {
      // Load local cache first for immediate render
      try {
        const cached = localStorage.getItem(LOCAL_CACHE_KEY);
        if (cached && mounted) {
          const parsed = JSON.parse(cached);
          if (parsed.profile) setProfile(normalizeProfile(parsed.profile));
          if (Array.isArray(parsed.guests) && parsed.guests.length > 0) {
            setGuests(mergeGuestsWithFamilies(parsed.guests));
          }
          if (Array.isArray(parsed.messages) && parsed.messages.length > 0) setMessages(parsed.messages);
          if (Array.isArray(parsed.giftItems) && parsed.giftItems.length > 0) {
            setGiftItems(mergeGiftsWithCatalog(parsed.giftItems));
          }
          if (Array.isArray(parsed.transactions)) setTransactions(parsed.transactions);
        }
      } catch {
        // Ignore malformed local cache
      }

      try {
        await testConnection();

        const [profileSnap, guestsSnap, messagesSnap, giftsSnap, txSnap] = await Promise.all([
          getDoc(doc(db, 'wedding_settings', 'profile')),
          getDocs(query(collection(db, 'guests'), limit(500))),
          getDocs(query(collection(db, 'messages'), limit(200))),
          getDocs(query(collection(db, 'gift_items'), limit(200))),
          getDocs(query(collection(db, 'transactions'), limit(200))),
        ]);

        if (!mounted) return;

        const nextProfile = profileSnap.exists()
          ? normalizeProfile(profileSnap.data() as CoupleProfile)
          : DEFAULT_PROFILE;

        const cloudGuests = !guestsSnap.empty ? guestsSnap.docs.map((d) => d.data() as Guest) : [];
        const nextGuests = mergeGuestsWithFamilies(cloudGuests);

        const nextMessages = !messagesSnap.empty
          ? (messagesSnap.docs.map((d) => d.data() as MessageItem).sort((a, b) =>
              b.createdAt.localeCompare(a.createdAt)
            ))
          : DEFAULT_MESSAGES;

        const cloudGifts = !giftsSnap.empty
          ? giftsSnap.docs.map((d) => normalizeGift(d.data() as GiftItem))
          : [];
        const nextGifts = mergeGiftsWithCatalog(cloudGifts);

        const nextTransactions = !txSnap.empty
          ? txSnap.docs
              .map((d) => d.data() as GiftTransaction)
              .filter(isRealTransaction)
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          : DEFAULT_TRANSACTIONS;

        setProfile(nextProfile);
        setGuests(nextGuests);
        setMessages(nextMessages);
        setGiftItems(nextGifts);
        setTransactions(nextTransactions);

        persistLocalCache({
          profile: nextProfile,
          guests: nextGuests,
          messages: nextMessages,
          giftItems: nextGifts,
          transactions: nextTransactions,
        });
      } catch (err) {
        console.warn('Firestore initial load fallback:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    loadInitialData();

    const profileRef = doc(db, 'wedding_settings', 'profile');
    const unsubscribeProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (!mounted || !snap.exists()) return;
        const liveProfile = normalizeProfile(snap.data() as CoupleProfile);
        setProfile(liveProfile);
      },
      (error) => {
        console.warn('Firestore live profile listener fallback:', error);
      }
    );

    const txQuery = query(collection(db, 'transactions'), limit(200));
    const unsubscribeTx = onSnapshot(
      txQuery,
      (snap) => {
        if (!mounted) return;
        const liveTx = snap.docs
          .map((d) => d.data() as GiftTransaction)
          .filter(isRealTransaction)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setTransactions(liveTx);
      },
      (error) => {
        console.warn('Firestore live transactions listener fallback:', error);
      }
    );

    return () => {
      mounted = false;
      unsubscribeProfile();
      unsubscribeTx();
    };
  }, []);

  const updateProfile = async (next: Partial<CoupleProfile>) => {
    setIsSyncing(true);
    const merged = buildProfilePayload({ ...profile, ...next });
    setProfile(merged);
    persistLocalCache({ profile: merged, guests, messages, giftItems, transactions });
    try {
      await setDoc(doc(db, 'wedding_settings', 'profile'), merged);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'wedding_settings/profile');
    } finally {
      setIsSyncing(false);
    }
  };

  const resetPixToOfficialInter = async () => {
    await updateProfile({
      pixKeyType: AUTHORITATIVE_PIX_CONFIG.pixKeyType,
      pixKey: AUTHORITATIVE_PIX_CONFIG.pixKey,
      pixAccountName: AUTHORITATIVE_PIX_CONFIG.pixAccountName,
      pixBankName: AUTHORITATIVE_PIX_CONFIG.pixBankName,
      pixQrCodePlaceholder: AUTHORITATIVE_PIX_CONFIG.pixQrCodePlaceholder,
    });
  };

  const buildCleanGuest = (guest: Guest): Guest => {
    const id = sanitizeId(guest.id, 'guest');
    return {
      id,
      name: (guest.name || 'Convidado').slice(0, 200),
      email: (guest.email || '').slice(0, 200),
      phone: (guest.phone || '').slice(0, 50),
      status: guest.status,
      adultsCount: Math.max(0, Math.min(50, Number(guest.adultsCount) || 0)),
      childrenCount: Math.max(0, Math.min(50, Number(guest.childrenCount) || 0)),
      companionNames: (guest.companionNames || []).slice(0, 30),
      allowedMembers: (guest.allowedMembers || []).slice(0, 30),
      confirmedMembers: (guest.confirmedMembers || []).slice(0, 30),
      isStrictNominal: Boolean(guest.isStrictNominal),
      maxGuests: Math.max(1, Math.min(50, Number(guest.maxGuests) || 1)),
      invitationCode: (guest.invitationCode || '').slice(0, 100),
      dietaryRestrictions: (guest.dietaryRestrictions || '').slice(0, 500),
      tableNumber: guest.tableNumber !== undefined ? String(guest.tableNumber).slice(0, 50) : '',
      songRequest: (guest.songRequest || '').slice(0, 200),
      notes: (guest.notes || '').slice(0, 1000),
      confirmedAt: (guest.confirmedAt || '').slice(0, 50),
    };
  };

  const upsertGuest = async (guest: Guest) => {
    setIsSyncing(true);
    const cleanGuest = buildCleanGuest(guest);
    const id = cleanGuest.id;

    const nextGuests = guests.some((g) => g.id === id)
      ? guests.map((g) => (g.id === id ? cleanGuest : g))
      : [cleanGuest, ...guests];

    setGuests(nextGuests);
    persistLocalCache({ profile, guests: nextGuests, messages, giftItems, transactions });

    try {
      await setDoc(doc(db, 'guests', id), cleanGuest);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `guests/${id}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const syncFamilyListToCloud = async (): Promise<number> => {
    setIsSyncing(true);
    const listToSync = guests.filter((g) => !LEGACY_DEMO_GUEST_IDS.has(g.id));
    setGuests(listToSync);
    persistLocalCache({ profile, guests: listToSync, messages, giftItems, transactions });

    try {
      const batch = writeBatch(db);
      for (const fam of listToSync) {
        const clean = buildCleanGuest(fam);
        batch.set(doc(db, 'guests', clean.id), clean);
      }
      for (const legacyId of LEGACY_DEMO_GUEST_IDS) {
        batch.delete(doc(db, 'guests', legacyId));
      }
      await batch.commit();
      return listToSync.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'guests/batch_sync');
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteGuest = async (guestId: string) => {
    setIsSyncing(true);
    const id = sanitizeId(guestId, 'guest');
    const nextGuests = guests.filter((g) => g.id !== id);
    setGuests(nextGuests);
    persistLocalCache({ profile, guests: nextGuests, messages, giftItems, transactions });
    try {
      await deleteDoc(doc(db, 'guests', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `guests/${id}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const addMessage = async (
    msg: Omit<MessageItem, 'id' | 'createdAt' | 'likesCount' | 'status'>
  ) => {
    setIsSyncing(true);
    const id = `msg_${Date.now()}`;
    const cleanMsg: MessageItem = {
      id,
      guestName: msg.guestName.trim().slice(0, 200),
      guestEmail: (msg.guestEmail || '').trim().slice(0, 200),
      content: msg.content.trim().slice(0, 1000),
      status: 'approved',
      isPinned: false,
      createdAt: new Date().toISOString().slice(0, 50),
      likesCount: 0,
      replyFromCouple: '',
    };

    const nextMessages = [cleanMsg, ...messages];
    setMessages(nextMessages);
    persistLocalCache({ profile, guests, messages: nextMessages, giftItems, transactions });

    try {
      await setDoc(doc(db, 'messages', id), cleanMsg);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `messages/${id}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const updateMessage = async (msg: MessageItem) => {
    setIsSyncing(true);
    const id = sanitizeId(msg.id, 'msg');
    const cleanMsg: MessageItem = {
      id,
      guestName: msg.guestName.slice(0, 200),
      guestEmail: (msg.guestEmail || '').slice(0, 200),
      content: msg.content.slice(0, 1000),
      status: msg.status,
      isPinned: Boolean(msg.isPinned),
      createdAt: msg.createdAt.slice(0, 50),
      likesCount: Math.max(0, Number(msg.likesCount) || 0),
      replyFromCouple: (msg.replyFromCouple || '').slice(0, 1000),
    };
    const nextMessages = messages.map((m) => (m.id === id ? cleanMsg : m));
    setMessages(nextMessages);
    persistLocalCache({ profile, guests, messages: nextMessages, giftItems, transactions });
    try {
      await setDoc(doc(db, 'messages', id), cleanMsg);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteMessage = async (msgId: string) => {
    setIsSyncing(true);
    const id = sanitizeId(msgId, 'msg');
    const nextMessages = messages.filter((m) => m.id !== id);
    setMessages(nextMessages);
    persistLocalCache({ profile, guests, messages: nextMessages, giftItems, transactions });
    try {
      await deleteDoc(doc(db, 'messages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const likeMessage = async (msgId: string) => {
    const target = messages.find((m) => m.id === msgId);
    if (!target) return;
    await updateMessage({ ...target, likesCount: (target.likesCount || 0) + 1 });
  };

  const upsertGift = async (gift: GiftItem) => {
    setIsSyncing(true);
    const id = sanitizeId(gift.id, 'gift');
    const cleanPaymentLink =
      gift.paymentLink && gift.paymentLink.trim().startsWith('https://')
        ? gift.paymentLink.trim().slice(0, 500)
        : '';

    const cleanGift: GiftItem = {
      id,
      title: (gift.title || 'Presente Especial').trim().slice(0, 200),
      description: (gift.description || '').trim().slice(0, 500),
      price: Math.max(1, Math.min(100000, Number(gift.price) || 50)),
      category: ['honeymoon', 'home', 'experiences', 'fun'].includes(gift.category)
        ? gift.category
        : 'honeymoon',
      imageUrl: (gift.imageUrl || 'svg:honeymoon').slice(0, 490000),
      isPopular: Boolean(gift.isPopular),
      totalReceived: Math.max(0, Number(gift.totalReceived) || 0),
      paymentLink: cleanPaymentLink,
    };

    const nextGifts = giftItems.some((g) => g.id === id)
      ? giftItems.map((g) => (g.id === id ? cleanGift : g))
      : [cleanGift, ...giftItems];

    setGiftItems(nextGifts);
    persistLocalCache({ profile, guests, messages, giftItems: nextGifts, transactions });

    try {
      await setDoc(doc(db, 'gift_items', id), cleanGift);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `gift_items/${id}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteGift = async (giftId: string) => {
    setIsSyncing(true);
    const id = sanitizeId(giftId, 'gift');
    const nextGifts = giftItems.filter((g) => g.id !== id);
    setGiftItems(nextGifts);
    persistLocalCache({ profile, guests, messages, giftItems: nextGifts, transactions });
    try {
      await deleteDoc(doc(db, 'gift_items', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `gift_items/${id}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const syncGiftListToCloud = async (): Promise<number> => {
    setIsSyncing(true);
    const listToSync = giftItems
      .filter((g) => !LEGACY_DEMO_GIFT_IDS.has(g.id))
      .map(normalizeGift);
    setGiftItems(listToSync);
    persistLocalCache({ profile, guests, messages, giftItems: listToSync, transactions });

    try {
      const batch = writeBatch(db);
      for (const item of listToSync) {
        const cleanPaymentLink =
          item.paymentLink && item.paymentLink.trim().startsWith('https://')
            ? item.paymentLink.trim().slice(0, 500)
            : '';
        const cleanGift: GiftItem = {
          id: sanitizeId(item.id, 'gift'),
          title: (item.title || 'Presente Especial').trim().slice(0, 200),
          description: (item.description || '').trim().slice(0, 500),
          price: Math.max(1, Math.min(100000, Number(item.price) || 50)),
          category: ['honeymoon', 'home', 'experiences', 'fun'].includes(item.category)
            ? item.category
            : 'home',
          imageUrl: (item.imageUrl || 'svg:home').slice(0, 490000),
          isPopular: Boolean(item.isPopular),
          totalReceived: Math.max(0, Number(item.totalReceived) || 0),
          paymentLink: cleanPaymentLink,
        };
        batch.set(doc(db, 'gift_items', cleanGift.id), cleanGift);
      }
      for (const legacyId of LEGACY_DEMO_GIFT_IDS) {
        batch.delete(doc(db, 'gift_items', legacyId));
      }
      await batch.commit();
      return listToSync.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'gift_items/batch_sync');
    } finally {
      setIsSyncing(false);
    }
  };

  const recordGiftPayment = async (
    tx: Omit<GiftTransaction, 'id' | 'createdAt' | 'status'>
  ): Promise<GiftTransaction> => {
    setIsSyncing(true);
    const id = `tx_${Date.now()}`;
    const donorName = tx.donorName.trim().slice(0, 200);
    const safeDonorName = donorName.length >= 2 ? donorName : 'Convidado Especial';
    const amount = Math.max(1, Math.min(100000, Number(tx.amount) || 1));

    const generatedCode =
      tx.authCode ||
      `${tx.paymentMethod === 'CREDIT_CARD' ? 'CC' : 'PIX'}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`;

    const cleanTx: GiftTransaction = {
      id,
      ...(tx.giftId ? { giftId: sanitizeId(tx.giftId, 'gift') } : {}),
      giftTitle: (tx.giftTitle || 'Presente Livre').slice(0, 200),
      donorName: safeDonorName,
      donorEmail: (tx.donorEmail || '').slice(0, 200),
      donorMessage: (tx.donorMessage || '').slice(0, 500),
      amount,
      status: 'confirmed',
      createdAt: new Date().toISOString().slice(0, 50),
      paymentMethod: tx.paymentMethod === 'CREDIT_CARD' ? 'CREDIT_CARD' : 'PIX',
      ...(tx.installments
        ? { installments: Math.max(1, Math.min(12, Number(tx.installments))) }
        : {}),
      ...(tx.installmentValue
        ? { installmentValue: Math.max(1, Math.min(100000, Number(tx.installmentValue))) }
        : {}),
      authCode: generatedCode.slice(0, 100),
      ...(tx.cardBrand ? { cardBrand: tx.cardBrand.slice(0, 50) } : {}),
    };

    const nextTransactions = [cleanTx, ...transactions];
    let nextGifts = giftItems;

    if (cleanTx.giftId) {
      const targetGift = giftItems.find((g) => g.id === cleanTx.giftId);
      if (targetGift) {
        const updatedGift: GiftItem = {
          ...targetGift,
          totalReceived: (targetGift.totalReceived || 0) + amount,
        };
        nextGifts = giftItems.map((g) => (g.id === cleanTx.giftId ? updatedGift : g));
        setGiftItems(nextGifts);
      }
    }

    setTransactions(nextTransactions);
    persistLocalCache({
      profile,
      guests,
      messages,
      giftItems: nextGifts,
      transactions: nextTransactions,
    });

    try {
      await setDoc(doc(db, 'transactions', id), cleanTx);
      if (cleanTx.giftId) {
        const updatedGift = nextGifts.find((g) => g.id === cleanTx.giftId);
        if (updatedGift) {
          await setDoc(doc(db, 'gift_items', updatedGift.id), updatedGift);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `transactions/${id}`);
    } finally {
      setIsSyncing(false);
    }

    return cleanTx;
  };

  return (
    <WeddingContext.Provider
      value={{
        profile,
        guests,
        messages,
        giftItems,
        transactions,
        isLoading,
        isSyncing,
        updateProfile,
        upsertGuest,
        deleteGuest,
        addMessage,
        updateMessage,
        deleteMessage,
        likeMessage,
        upsertGift,
        deleteGift,
        recordGiftPayment,
        resetPixToOfficialInter,
        syncFamilyListToCloud,
        syncGiftListToCloud,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
};

export function useWedding(): WeddingContextValue {
  const ctx = useContext(WeddingContext);
  if (!ctx) {
    throw new Error('useWedding must be used inside WeddingProvider');
  }
  return ctx;
}
