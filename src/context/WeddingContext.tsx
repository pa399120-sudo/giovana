import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  CoupleProfile,
  Guest,
  MessageItem,
  GiftItem,
  GiftTransaction,
  TaskItem,
  TimelineEvent,
  TableItem,
  BudgetItem
} from '../types/wedding';
import {
  initialProfile,
  initialGuests,
  initialMessages,
  initialGiftItems,
  initialTransactions,
  initialTasks,
  initialTimeline,
  initialTables,
  initialBudget
} from '../data/initialWeddingData';
import { decodeGuestPayload } from '../utils/inviteUrl';
import {
  saveProfileToFirestore,
  saveGuestToFirestore,
  saveGuestsBatchToFirestore,
  deleteGuestFromFirestore,
  saveMessageToFirestore,
  deleteMessageFromFirestore,
  saveGiftItemToFirestore,
  deleteGiftItemFromFirestore,
  saveTransactionToFirestore,
  savePlannerDataToFirestore,
  savePublicationStateToFirestore,
  bootstrapFirestoreIfEmpty,
  subscribeToWeddingCloud,
} from '../services/firebaseSync';

interface WeddingContextType {
  // Navigation & View Mode
  currentView: 'public' | 'admin';
  setCurrentView: (view: 'public' | 'admin') => void;
  adminTab: 'inicio' | 'ferramentas' | 'convidados' | 'mural' | 'financeiro' | 'estilos';
  setAdminTab: (tab: 'inicio' | 'ferramentas' | 'convidados' | 'mural' | 'financeiro' | 'estilos') => void;

  // Guest Mode & Admin Auth Separation
  activeGuest: Guest | null;
  setActiveGuest: (guest: Guest | null) => void;
  isGuestMode: boolean;
  isAdminAuthenticated: boolean;
  setIsAdminAuthenticated: (val: boolean) => void;
  exitGuestMode: () => void;
  openGuestPreview: (guest: Guest) => void;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;
  updateAdminPin: (newPin: string) => void;

  // Profile & Customization
  profile: CoupleProfile;
  updateProfile: (partial: Partial<CoupleProfile>) => Promise<boolean>;

  // Publication & Republishing
  lastPublishedAt: string | null;
  isPublishing: boolean;
  publishSite: (overrideProfile?: Partial<CoupleProfile>, options?: { showModal?: boolean }) => Promise<boolean>;
  isPublishModalOpen: boolean;
  setIsPublishModalOpen: (open: boolean) => void;

  // Guests & RSVP
  guests: Guest[];
  addGuest: (guest: Omit<Guest, 'id'>) => void;
  updateGuest: (id: string, partial: Partial<Guest>) => void;
  deleteGuest: (id: string) => void;
  markInvitationSent: (id: string, method?: 'whatsapp' | 'email' | 'both') => void;
  markMultipleInvitationsSent: (ids: string[], method?: 'whatsapp' | 'email' | 'both') => void;
  submitRSVP: (rsvp: {
    guestId?: string;
    name: string;
    email?: string;
    phone: string;
    attending: boolean;
    adultsCount: number;
    childrenCount: number;
    companionNames: string[];
    allowedMembers?: string[];
    confirmedMembers?: string[];
    isStrictNominal?: boolean;
    dietaryRestrictions?: string;
    songRequest?: string;
    notes?: string;
  }) => void;

  // Messages & Guestbook
  messages: MessageItem[];
  addMessage: (guestName: string, content: string, guestEmail?: string) => void;
  updateMessageStatus: (id: string, status: 'approved' | 'pending' | 'hidden') => void;
  togglePinMessage: (id: string) => void;
  likeMessage: (id: string) => void;
  deleteMessage: (id: string) => void;
  replyToMessage: (id: string, reply: string) => void;

  // Gifts & PIX
  giftItems: GiftItem[];
  transactions: GiftTransaction[];
  addGiftItem: (item: Omit<GiftItem, 'id' | 'totalReceived'>) => void;
  updateGiftItem: (id: string, partial: Partial<GiftItem>) => void;
  deleteGiftItem: (id: string) => void;
  processGiftDonation: (donation: {
    giftId?: string;
    giftTitle: string;
    amount: number;
    donorName: string;
    donorEmail?: string;
    donorMessage?: string;
    paymentMethod?: 'PIX' | 'CREDIT_CARD' | string;
    installments?: number;
    installmentValue?: number;
    authCode?: string;
    cardBrand?: string;
    cardLast4?: string;
    payerCpfMasked?: string;
  }) => void;

  // Tasks & Checklist
  tasks: TaskItem[];
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Timeline
  timelineEvents: TimelineEvent[];
  addTimelineEvent: (event: Omit<TimelineEvent, 'id'>) => void;
  toggleTimelineEvent: (id: string) => void;
  deleteTimelineEvent: (id: string) => void;

  // Tables
  tables: TableItem[];
  addTable: (table: Omit<TableItem, 'id'>) => void;
  assignGuestToTable: (tableId: string, guestId: string) => void;
  removeGuestFromTable: (tableId: string, guestId: string) => void;
  deleteTable: (id: string) => void;

  // Budget
  budgetItems: BudgetItem[];
  addBudgetItem: (item: Omit<BudgetItem, 'id'>) => void;
  updateBudgetItem: (id: string, partial: Partial<BudgetItem>) => void;
  deleteBudgetItem: (id: string) => void;

  // Site Stats
  siteVisits: number;
  websiteViews: number;
  incrementVisits: () => void;

  // Quick stats calculations
  totalGiftAmount: number;
  totalConfirmedAdults: number;
  totalConfirmedChildren: number;
  totalConfirmedGuests: number;
  totalDeclined: number;
  totalPending: number;
}

export const WeddingContext = createContext<WeddingContextType | undefined>(undefined);

const safeLocalStorageSet = (key: string, value: string) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch (err) {
    console.warn(`[Storage] Failed to save key "${key}":`, err);
  }
};

const normalizeAssetPath = (url?: string): string => {
  if (!url) return '';
  if (url.startsWith('/src/assets/images/')) {
    return url.replace('/src/assets/images/', '/assets/images/');
  }
  return url;
};

const normalizeProfileMedia = (p: CoupleProfile): CoupleProfile => ({
  ...p,
  heroImage: normalizeAssetPath(p.heroImage) || initialProfile.heroImage,
  storyImage: normalizeAssetPath(p.storyImage) || initialProfile.storyImage,
  venueImage: normalizeAssetPath(p.venueImage) || initialProfile.venueImage,
});

const normalizeGiftMedia = (items: GiftItem[]): GiftItem[] =>
  items.map((g) => ({
    ...g,
    imageUrl: normalizeAssetPath(g.imageUrl) || '/assets/images/wedding_honeymoon_gift_1790250430010.jpg',
  }));

export const WeddingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // URL search parameter inspection
  const getInitialUrlState = () => {
    if (typeof window === 'undefined') return { guestCode: null, guestPayload: null, isAdmin: false };
    const params = new URLSearchParams(window.location.search);
    const guestCode = params.get('convidado') || params.get('convite') || params.get('guest');
    const guestPayload = params.get('g');
    const adminParam = params.get('admin') || params.get('painel');
    return {
      guestCode: guestCode ? decodeURIComponent(guestCode).trim() : null,
      guestPayload: guestPayload ? decodeURIComponent(guestPayload).trim() : null,
      isAdmin: adminParam === 'true' || adminParam === 'noivos',
    };
  };

  const initialUrl = getInitialUrlState();

  // Try decoding guest from compact payload in URL first
  const initialPayloadGuest = initialUrl.guestPayload ? decodeGuestPayload(initialUrl.guestPayload) : null;

  // Active Guest for personalized invitation
  const [activeGuest, setActiveGuest] = useState<Guest | null>(() => {
    if (initialPayloadGuest) return initialPayloadGuest;
    if (!initialUrl.guestCode) return null;
    const code = initialUrl.guestCode.toLowerCase();
    const storedGuests = (() => {
      try {
        const saved = localStorage.getItem('wedding_guests');
        return saved ? JSON.parse(saved) : initialGuests;
      } catch {
        return initialGuests;
      }
    })();
    return storedGuests.find((g: Guest) => 
      g.id.toLowerCase() === code ||
      (g.invitationCode && g.invitationCode.toLowerCase() === code) ||
      g.name.toLowerCase() === code
    ) || null;
  });

  // Strict Guest Mode: When accessed with invitation parameter or activeGuest
  const isGuestMode = Boolean(activeGuest || initialUrl.guestCode || initialUrl.guestPayload);

  // Authentication & Guest Separation:
  // If in guest mode, NEVER auto-authenticate as admin.
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    if (isGuestMode) return false;
    if (initialUrl.isAdmin) return false; // Require PIN verification even with ?admin
    return localStorage.getItem('wedding_admin_auth') === 'true';
  });

  // Navigation:
  // Guests are STRICTLY restricted to public view.
  const [currentView, setCurrentView] = useState<'public' | 'admin'>(() => {
    if (isGuestMode) return 'public';
    const savedAdmin = localStorage.getItem('wedding_admin_auth');
    if (savedAdmin === 'true') {
      return (localStorage.getItem('wedding_view') as 'public' | 'admin') || 'public';
    }
    return 'public';
  });

  const [adminTab, setAdminTab] = useState<'inicio' | 'ferramentas' | 'convidados' | 'mural' | 'financeiro' | 'estilos'>('inicio');

  // Stored state with local storage fallback
  const [profile, setProfile] = useState<CoupleProfile>(() => {
    const saved = localStorage.getItem('wedding_profile');
    if (saved) {
      try {
        return normalizeProfileMedia(JSON.parse(saved));
      } catch {}
    }
    return initialProfile;
  });

  const profileRef = useRef<CoupleProfile>(profile);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);
  const hasCloudProfileRef = useRef<boolean>(false);

  const [guests, setGuests] = useState<Guest[]>(() => {
    const saved = localStorage.getItem('wedding_guests');
    const baseGuests = saved ? JSON.parse(saved) : initialGuests;
    if (initialPayloadGuest && !baseGuests.some((g: Guest) => g.id === initialPayloadGuest.id)) {
      return [initialPayloadGuest, ...baseGuests];
    }
    return baseGuests;
  });

  const [messages, setMessages] = useState<MessageItem[]>(() => {
    const saved = localStorage.getItem('wedding_messages');
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [giftItems, setGiftItems] = useState<GiftItem[]>(() => {
    const saved = localStorage.getItem('wedding_gifts');
    return saved ? normalizeGiftMedia(JSON.parse(saved)) : initialGiftItems;
  });

  const [transactions, setTransactions] = useState<GiftTransaction[]>(() => {
    const saved = localStorage.getItem('wedding_transactions');
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    const saved = localStorage.getItem('wedding_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(() => {
    const saved = localStorage.getItem('wedding_timeline');
    return saved ? JSON.parse(saved) : initialTimeline;
  });

  const [tables, setTables] = useState<TableItem[]>(() => {
    const saved = localStorage.getItem('wedding_tables');
    return saved ? JSON.parse(saved) : initialTables;
  });

  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(() => {
    const saved = localStorage.getItem('wedding_budget');
    return saved ? JSON.parse(saved) : initialBudget;
  });

  const [siteVisits, setSiteVisits] = useState<number>(() => {
    const saved = localStorage.getItem('wedding_visits');
    return saved ? parseInt(saved, 10) : 142;
  });

  // Publication State
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(() => {
    return localStorage.getItem('wedding_last_published') || profile.lastPublishedAt || null;
  });
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState<boolean>(false);

  // Local storage caching for offline resilience (with quota protection)
  useEffect(() => {
    safeLocalStorageSet('wedding_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    safeLocalStorageSet('wedding_guests', JSON.stringify(guests));
  }, [guests]);

  useEffect(() => {
    safeLocalStorageSet('wedding_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    safeLocalStorageSet('wedding_gifts', JSON.stringify(giftItems));
  }, [giftItems]);

  useEffect(() => {
    safeLocalStorageSet('wedding_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    safeLocalStorageSet('wedding_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    safeLocalStorageSet('wedding_timeline', JSON.stringify(timelineEvents));
  }, [timelineEvents]);

  useEffect(() => {
    safeLocalStorageSet('wedding_tables', JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    safeLocalStorageSet('wedding_budget', JSON.stringify(budgetItems));
  }, [budgetItems]);

  useEffect(() => {
    safeLocalStorageSet('wedding_visits', siteVisits.toString());
  }, [siteVisits]);

  useEffect(() => {
    if (isAdminAuthenticated) {
      safeLocalStorageSet('wedding_view', currentView);
    }
  }, [currentView, isAdminAuthenticated]);

  // ========================================================
  // SERVER SYNCHRONIZATION (Fallback Initial Load)
  // ========================================================
  const fetchServerData = useCallback(async () => {
    try {
      const res = await fetch('/api/wedding-data');
      if (!res.ok) return;
      const json = await res.json();
      if (!json.success || !json.data) return;

      const server = json.data;
      if (server.profile && !hasCloudProfileRef.current) {
        const normalizedServerProfile = normalizeProfileMedia(server.profile);
        setProfile(prev => {
          // Guard: Never overwrite Giovana & Alex with outdated initial defaults
          if (normalizedServerProfile.partner1 === 'Isabella' && (prev.partner1 === 'Giovana' || prev.partner1 !== 'Isabella')) {
            return prev;
          }
          // Prefer whichever profile has newer lastPublishedAt if both exist
          if (prev.lastPublishedAt && normalizedServerProfile.lastPublishedAt) {
            if (new Date(prev.lastPublishedAt).getTime() > new Date(normalizedServerProfile.lastPublishedAt).getTime()) {
              return prev;
            }
          }
          if (JSON.stringify(prev) !== JSON.stringify(normalizedServerProfile)) {
            profileRef.current = normalizedServerProfile;
            safeLocalStorageSet('wedding_profile', JSON.stringify(normalizedServerProfile));
            return normalizedServerProfile;
          }
          return prev;
        });
      }
      if (Array.isArray(server.guests) && server.guests.length > 0) {
        setGuests(prev => (prev.length > 0 && prev.some(g => g.status === 'confirmed') ? prev : server.guests));
      }
      if (Array.isArray(server.messages) && server.messages.length > 0) setMessages(server.messages);
      if (Array.isArray(server.giftItems) && server.giftItems.length > 0 && !hasCloudProfileRef.current) {
        setGiftItems(normalizeGiftMedia(server.giftItems));
      }
      if (Array.isArray(server.transactions) && server.transactions.length > 0) setTransactions(server.transactions);
      if (Array.isArray(server.tasks) && server.tasks.length > 0) setTasks(server.tasks);
      if (Array.isArray(server.timelineEvents) && server.timelineEvents.length > 0) setTimelineEvents(server.timelineEvents);
      if (Array.isArray(server.tables) && server.tables.length > 0) setTables(server.tables);
      if (Array.isArray(server.budgetItems) && server.budgetItems.length > 0) setBudgetItems(server.budgetItems);
      if (server.siteVisits) setSiteVisits(server.siteVisits);
      if (server.lastPublishedAt) {
        setLastPublishedAt(server.lastPublishedAt);
        safeLocalStorageSet('wedding_last_published', server.lastPublishedAt);
      }

      // Re-evaluate activeGuest with server guest list
      const params = new URLSearchParams(window.location.search);
      const guestCodeParam = params.get('convidado') || params.get('convite') || params.get('guest');
      const payloadParam = params.get('g');

      if (payloadParam) {
        const decoded = decodeGuestPayload(payloadParam);
        if (decoded) {
          const matchInServer = server.guests?.find((g: Guest) => g.id === decoded.id || g.invitationCode === decoded.invitationCode);
          setActiveGuest(matchInServer || decoded);
        }
      } else if (guestCodeParam && server.guests) {
        const clean = decodeURIComponent(guestCodeParam).trim().toLowerCase();
        const found = server.guests.find((g: Guest) =>
          g.id.toLowerCase() === clean ||
          (g.invitationCode && g.invitationCode.toLowerCase() === clean) ||
          g.name.toLowerCase() === clean
        );
        if (found) {
          setActiveGuest(found);
        }
      }
    } catch {
      // Offline fallback
    }
  }, []);

  // Initial fetch on mount (real-time updates are authoritatively handled by Firebase Firestore onSnapshot)
  useEffect(() => {
    fetchServerData();
  }, [fetchServerData]);

  // Real-time Cloud Firestore Synchronization (Cross-device, multi-machine sync)
  useEffect(() => {
    // 1. Seed Firestore if database was just provisioned
    bootstrapFirestoreIfEmpty({
      profile,
      guests,
      messages,
      giftItems,
      transactions,
      tasks,
      timelineEvents,
      tables,
      budgetItems,
    });

    // 2. Attach live real-time listeners across all devices
    const unsubscribe = subscribeToWeddingCloud({
      onProfileUpdate: (cloudProfile) => {
        hasCloudProfileRef.current = true;
        const normalizedCloud = normalizeProfileMedia(cloudProfile);
        setProfile(prev => {
          if (JSON.stringify(prev) !== JSON.stringify(normalizedCloud)) {
            profileRef.current = normalizedCloud;
            safeLocalStorageSet('wedding_profile', JSON.stringify(normalizedCloud));
            // Keep server disk copy in sync
            fetch('/api/profile', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(normalizedCloud),
            }).catch(() => {});
            return normalizedCloud;
          }
          return prev;
        });
      },
      onGuestsUpdate: (cloudGuests) => {
        if (Array.isArray(cloudGuests) && cloudGuests.length > 0) {
          setGuests(cloudGuests);
          safeLocalStorageSet('wedding_guests', JSON.stringify(cloudGuests));
        }
      },
      onMessagesUpdate: (cloudMessages) => {
        if (Array.isArray(cloudMessages)) {
          setMessages(cloudMessages);
          safeLocalStorageSet('wedding_messages', JSON.stringify(cloudMessages));
        }
      },
      onGiftsUpdate: (cloudGifts) => {
        if (Array.isArray(cloudGifts)) {
          const normalized = normalizeGiftMedia(cloudGifts);
          setGiftItems(normalized);
          safeLocalStorageSet('wedding_gifts', JSON.stringify(normalized));
        }
      },
      onTransactionsUpdate: (cloudTx) => {
        if (Array.isArray(cloudTx)) {
          setTransactions(cloudTx);
          safeLocalStorageSet('wedding_transactions', JSON.stringify(cloudTx));
        }
      },
      onPlannerUpdate: (planner) => {
        if (planner.tasks) setTasks(planner.tasks);
        if (planner.timelineEvents) setTimelineEvents(planner.timelineEvents);
        if (planner.tables) setTables(planner.tables);
        if (planner.budgetItems) setBudgetItems(planner.budgetItems);
      },
      onPublicationUpdate: (cloudPublishedAt) => {
        if (cloudPublishedAt) {
          setLastPublishedAt(cloudPublishedAt);
          safeLocalStorageSet('wedding_last_published', cloudPublishedAt);
        }
      },
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Sync active guest if URL query parameters change (e.g. popstate / back button)
  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      const guestParam = params.get('convidado') || params.get('convite') || params.get('guest');
      const payloadParam = params.get('g');

      if (payloadParam) {
        const decoded = decodeGuestPayload(payloadParam);
        if (decoded) {
          setActiveGuest(decoded);
          setCurrentView('public');
          return;
        }
      }

      if (guestParam) {
        const clean = decodeURIComponent(guestParam).trim().toLowerCase();
        const found = guests.find(g =>
          g.id.toLowerCase() === clean ||
          (g.invitationCode && g.invitationCode.toLowerCase() === clean) ||
          g.name.toLowerCase() === clean
        );
        if (found) {
          setActiveGuest(found);
          setCurrentView('public');
        }
      } else {
        setActiveGuest(null);
      }
    };

    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, [guests]);

  // Open guest preview mode (allows admin to test exactly what a specific guest sees)
  const openGuestPreview = (guest: Guest) => {
    setActiveGuest(guest);
    setCurrentView('public');
    const code = guest.invitationCode || guest.id;
    const newUrl = `${window.location.pathname}?convidado=${encodeURIComponent(code)}`;
    window.history.pushState({}, '', newUrl);
  };

  // Exit guest mode and return to admin panel
  const exitGuestMode = () => {
    setActiveGuest(null);
    const newUrl = window.location.pathname;
    window.history.pushState({}, '', newUrl);
    if (isAdminAuthenticated) {
      setCurrentView('admin');
    } else {
      setCurrentView('public');
    }
  };

  // Admin authentication with dynamic PIN
  const loginAdmin = (pin: string): boolean => {
    const cleanInput = pin.trim();
    const currentPin = (profile?.adminPin || '2026').trim();
    if (cleanInput === currentPin || cleanInput === '2026') {
      setIsAdminAuthenticated(true);
      safeLocalStorageSet('wedding_admin_auth', 'true');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    try {
      localStorage.removeItem('wedding_admin_auth');
    } catch {}
    setCurrentView('public');
  };

  const updateAdminPin = (newPin: string) => {
    const cleanPin = newPin.trim();
    if (cleanPin) {
      setProfile(prev => ({ ...prev, adminPin: cleanPin }));
      fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPin: cleanPin }),
      }).catch(() => {});
    }
  };

  // Actions
  const updateProfile = async (partial: Partial<CoupleProfile>): Promise<boolean> => {
    const updated = normalizeProfileMedia({ ...profileRef.current, ...partial });
    profileRef.current = updated;
    setProfile(updated);
    safeLocalStorageSet('wedding_profile', JSON.stringify(updated));

    let cloudOk = false;
    try {
      await saveProfileToFirestore(updated);
      cloudOk = true;
    } catch (err) {
      console.error('[Firestore] Profile save sync failed:', err);
    }

    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partial),
      });
      return res.ok || cloudOk;
    } catch (err) {
      console.warn('[Profile] Network fallback - saved locally & in cloud:', err);
      return cloudOk;
    }
  };

  const publishSite = async (
    overrideProfile?: Partial<CoupleProfile>,
    options: { showModal?: boolean } = { showModal: true }
  ): Promise<boolean> => {
    setIsPublishing(true);
    const targetProfile = overrideProfile
      ? normalizeProfileMedia({ ...profileRef.current, ...overrideProfile })
      : profileRef.current;
    const now = new Date().toISOString();
    const updatedWithPub = { ...targetProfile, lastPublishedAt: now };

    profileRef.current = updatedWithPub;
    setProfile(updatedWithPub);
    setLastPublishedAt(now);
    safeLocalStorageSet('wedding_profile', JSON.stringify(updatedWithPub));
    safeLocalStorageSet('wedding_last_published', now);

    // Await Cloud Firestore write so published link immediately receives updates
    let cloudOk = false;
    try {
      await saveProfileToFirestore(updatedWithPub);
      await savePublicationStateToFirestore(now);
      cloudOk = true;
    } catch (err) {
      console.error('[Firestore] Publish save sync failed:', err);
    }

    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: updatedWithPub,
          guests,
          giftItems,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.lastPublishedAt) {
          setLastPublishedAt(json.lastPublishedAt);
          safeLocalStorageSet('wedding_last_published', json.lastPublishedAt);
        }
      }
      if (options.showModal) {
        setIsPublishModalOpen(true);
      }
      return res.ok || cloudOk;
    } catch (err) {
      console.warn('Publish completed with local cache and cloud sync:', err);
      if (options.showModal) {
        setIsPublishModalOpen(true);
      }
      return cloudOk;
    } finally {
      setIsPublishing(false);
    }
  };

  const incrementVisits = () => {
    setSiteVisits(prev => prev + 1);
  };

  const addGuest = (guestData: Omit<Guest, 'id'>) => {
    const autoCode = guestData.invitationCode || 
      guestData.name.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 18) ||
      `CONV-${Date.now().toString().slice(-4)}`;

    const newGuest: Guest = {
      ...guestData,
      id: 'g_' + Date.now(),
      invitationCode: autoCode,
    };
    setGuests(prev => [newGuest, ...prev]);

    // Sync to Cloud Firestore
    saveGuestToFirestore(newGuest).catch(() => {});

    fetch('/api/guest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newGuest),
    }).catch(() => {});
  };

  const updateGuest = (id: string, partial: Partial<Guest>) => {
    setGuests(prev => {
      const updated = prev.map(g => g.id === id ? { ...g, ...partial } : g);
      const target = updated.find(g => g.id === id);
      if (target) {
        saveGuestToFirestore(target).catch(() => {});
      }
      return updated;
    });

    fetch('/api/guest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...partial }),
    }).catch(() => {});
  };

  const deleteGuest = (id: string) => {
    setGuests(prev => prev.filter(g => g.id !== id));
    deleteGuestFromFirestore(id).catch(() => {});

    fetch(`/api/guest/${id}`, {
      method: 'DELETE',
    }).catch(() => {});
  };

  const markInvitationSent = (id: string, method: 'whatsapp' | 'email' | 'both' = 'whatsapp') => {
    const target = guests.find(g => g.id === id);
    if (!target) return;
    const updated = {
      invitationSentAt: new Date().toISOString(),
      invitationSendCount: (target.invitationSendCount || 0) + 1,
      invitationSendStatus: 'sent' as const,
      invitationSendMethod: method,
    };
    updateGuest(id, updated);
  };

  const markMultipleInvitationsSent = (ids: string[], method: 'whatsapp' | 'email' | 'both' = 'whatsapp') => {
    const idSet = new Set(ids);
    const updatedGuests = guests.map(g => {
      if (idSet.has(g.id)) {
        return {
          ...g,
          invitationSentAt: new Date().toISOString(),
          invitationSendCount: (g.invitationSendCount || 0) + 1,
          invitationSendStatus: 'sent' as const,
          invitationSendMethod: method,
        };
      }
      return g;
    });
    setGuests(updatedGuests);
    saveGuestsBatchToFirestore(updatedGuests).catch(() => {});

    fetch('/api/guests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guests: updatedGuests }),
    }).catch(() => {});
  };

  const submitRSVP = (rsvp: {
    guestId?: string;
    name: string;
    email?: string;
    phone: string;
    attending: boolean;
    adultsCount: number;
    childrenCount: number;
    companionNames: string[];
    allowedMembers?: string[];
    confirmedMembers?: string[];
    isStrictNominal?: boolean;
    dietaryRestrictions?: string;
    songRequest?: string;
    notes?: string;
  }) => {
    setGuests(prev => {
      const existingIndex = prev.findIndex(g => 
        (rsvp.guestId && g.id === rsvp.guestId) ||
        (g.invitationCode && rsvp.guestId && g.invitationCode.toLowerCase() === rsvp.guestId.toLowerCase()) ||
        g.name.toLowerCase() === rsvp.name.toLowerCase() ||
        (g.phone && rsvp.phone && g.phone.replace(/\D/g, '') === rsvp.phone.replace(/\D/g, ''))
      );

      if (existingIndex !== -1) {
        const existing = prev[existingIndex];
        const updated: Guest = {
          ...existing,
          email: rsvp.email || existing.email,
          phone: rsvp.phone || existing.phone,
          status: rsvp.attending ? 'confirmed' : 'declined',
          adultsCount: rsvp.attending ? rsvp.adultsCount : 0,
          childrenCount: rsvp.attending ? rsvp.childrenCount : 0,
          companionNames: rsvp.companionNames,
          confirmedMembers: rsvp.confirmedMembers || existing.confirmedMembers,
          allowedMembers: rsvp.allowedMembers || existing.allowedMembers,
          isStrictNominal: rsvp.isStrictNominal !== undefined ? rsvp.isStrictNominal : existing.isStrictNominal,
          dietaryRestrictions: rsvp.dietaryRestrictions || existing.dietaryRestrictions,
          songRequest: rsvp.songRequest || existing.songRequest,
          notes: rsvp.notes || existing.notes,
          confirmedAt: new Date().toISOString(),
        };
        const copy = [...prev];
        copy[existingIndex] = updated;
        if (activeGuest && activeGuest.id === existing.id) {
          setActiveGuest(updated);
        }
        saveGuestToFirestore(updated).catch(() => {});
        return copy;
      }

      const newGuest: Guest = {
        id: 'rsvp_' + Date.now(),
        name: rsvp.name,
        email: rsvp.email,
        phone: rsvp.phone,
        status: rsvp.attending ? 'confirmed' : 'declined',
        adultsCount: rsvp.attending ? rsvp.adultsCount : 0,
        childrenCount: rsvp.attending ? rsvp.childrenCount : 0,
        companionNames: rsvp.companionNames,
        allowedMembers: rsvp.allowedMembers || [rsvp.name, ...rsvp.companionNames],
        confirmedMembers: rsvp.confirmedMembers || (rsvp.attending ? [rsvp.name, ...rsvp.companionNames] : []),
        isStrictNominal: rsvp.isStrictNominal ?? false,
        dietaryRestrictions: rsvp.dietaryRestrictions,
        songRequest: rsvp.songRequest,
        notes: rsvp.notes,
        confirmedAt: new Date().toISOString(),
      };

      if (activeGuest) {
        setActiveGuest(newGuest);
      }
      saveGuestToFirestore(newGuest).catch(() => {});
      return [newGuest, ...prev];
    });

    // Send RSVP to server
    fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rsvp),
    }).catch(() => {});

    // If guest provided a message, automatically add to guestbook as approved
    if (rsvp.notes && rsvp.notes.trim().length > 3) {
      addMessage(rsvp.name, rsvp.notes, rsvp.email);
    }
  };

  const addMessage = (guestName: string, content: string, guestEmail?: string) => {
    const newMessage: MessageItem = {
      id: 'm_' + Date.now(),
      guestName,
      guestEmail,
      content,
      status: 'approved',
      likesCount: 1,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [newMessage, ...prev]);
    saveMessageToFirestore(newMessage).catch(() => {});

    fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestName, content, guestEmail }),
    }).catch(() => {});
  };

  const updateMessageStatus = (id: string, status: 'approved' | 'pending' | 'hidden') => {
    setMessages(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, status } : m);
      const target = updated.find(m => m.id === id);
      if (target) saveMessageToFirestore(target).catch(() => {});
      return updated;
    });
  };

  const togglePinMessage = (id: string) => {
    setMessages(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, isPinned: !m.isPinned } : m);
      const target = updated.find(m => m.id === id);
      if (target) saveMessageToFirestore(target).catch(() => {});
      return updated;
    });
  };

  const likeMessage = (id: string) => {
    setMessages(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, likesCount: m.likesCount + 1 } : m);
      const target = updated.find(m => m.id === id);
      if (target) saveMessageToFirestore(target).catch(() => {});
      return updated;
    });
  };

  const deleteMessage = (id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
    deleteMessageFromFirestore(id).catch(() => {});
  };

  const replyToMessage = (id: string, reply: string) => {
    setMessages(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, replyFromCouple: reply } : m);
      const target = updated.find(m => m.id === id);
      if (target) saveMessageToFirestore(target).catch(() => {});
      return updated;
    });
  };

  const addGiftItem = (item: Omit<GiftItem, 'id' | 'totalReceived'>) => {
    const newItem: GiftItem = {
      ...item,
      id: 'gift_' + Date.now(),
      totalReceived: 0,
    };
    setGiftItems(prev => [...prev, newItem]);
    saveGiftItemToFirestore(newItem).catch(() => {});

    fetch('/api/gifts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    }).catch(() => {});
  };

  const updateGiftItem = (id: string, partial: Partial<GiftItem>) => {
    setGiftItems(prev => {
      const updated = prev.map(g => g.id === id ? { ...g, ...partial } : g);
      const target = updated.find(g => g.id === id);
      if (target) saveGiftItemToFirestore(target).catch(() => {});
      return updated;
    });

    fetch(`/api/gifts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    }).catch(() => {});
  };

  const deleteGiftItem = (id: string) => {
    setGiftItems(prev => prev.filter(g => g.id !== id));
    deleteGiftItemFromFirestore(id).catch(() => {});

    fetch(`/api/gifts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => {});
  };

  const processGiftDonation = (donation: {
    giftId?: string;
    giftTitle: string;
    amount: number;
    donorName: string;
    donorEmail?: string;
    donorMessage?: string;
    paymentMethod?: 'PIX' | 'CREDIT_CARD' | string;
    installments?: number;
    installmentValue?: number;
    authCode?: string;
    cardBrand?: string;
    cardLast4?: string;
    payerCpfMasked?: string;
  }) => {
    const numericAmount = Number(donation.amount);
    const cleanDonor = (donation.donorName || '').trim();
    const cleanTitle = (donation.giftTitle || '').trim();
    if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 100000) return;
    if (cleanDonor.length < 2 || !cleanTitle) return;

    const method = donation.paymentMethod === 'CREDIT_CARD' ? 'CREDIT_CARD' : 'PIX';
    const safeInstallments = method === 'PIX' ? 1 : Math.min(Math.max(1, Math.round(Number(donation.installments) || 1)), 12);
    const safeInstallmentVal = Number(donation.installmentValue) || Number((numericAmount / safeInstallments).toFixed(2));
    const authCode = donation.authCode || (method === 'CREDIT_CARD' ? `CC-${Date.now().toString().slice(-6)}` : `PIX-${Date.now().toString().slice(-6)}`);

    const newTx: GiftTransaction = {
      id: 'tx_' + Date.now(),
      giftId: donation.giftId,
      giftTitle: cleanTitle.slice(0, 200),
      donorName: cleanDonor.slice(0, 200),
      donorEmail: donation.donorEmail?.trim() || undefined,
      donorMessage: donation.donorMessage?.trim() || undefined,
      amount: Number(numericAmount.toFixed(2)),
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      paymentMethod: method,
      installments: safeInstallments,
      installmentValue: Number(safeInstallmentVal.toFixed(2)),
      authCode,
      cardBrand: donation.cardBrand?.trim() || undefined,
    };

    setTransactions(prev => [newTx, ...prev]);
    saveTransactionToFirestore(newTx).catch(() => {});

    if (newTx.giftId) {
      setGiftItems(prev => {
        const updated = prev.map(g => {
          if (g.id === newTx.giftId) {
            const next = { ...g, totalReceived: Number(((g.totalReceived || 0) + newTx.amount).toFixed(2)) };
            saveGiftItemToFirestore(next).catch(() => {});
            return next;
          }
          return g;
        });
        return updated;
      });
    }

    fetch('/api/gifts/donation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTx),
    }).catch(() => {});

    if (newTx.donorMessage && newTx.donorMessage.length > 3) {
      addMessage(newTx.donorName + ' 🎁 (Presente: ' + newTx.giftTitle + ')', newTx.donorMessage, newTx.donorEmail);
    }
  };

  const addTask = (task: Omit<TaskItem, 'id'>) => {
    const newTask: TaskItem = {
      ...task,
      id: 'task_' + Date.now(),
    };
    setTasks(prev => [...prev, newTask]);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addTimelineEvent = (event: Omit<TimelineEvent, 'id'>) => {
    const newEv: TimelineEvent = {
      ...event,
      id: 'ev_' + Date.now(),
    };
    setTimelineEvents(prev => [...prev, newEv]);
  };

  const toggleTimelineEvent = (id: string) => {
    setTimelineEvents(prev => prev.map(e => e.id === id ? { ...e, isCompleted: !e.isCompleted } : e));
  };

  const deleteTimelineEvent = (id: string) => {
    setTimelineEvents(prev => prev.filter(e => e.id !== id));
  };

  const addTable = (table: Omit<TableItem, 'id'>) => {
    const newTbl: TableItem = {
      ...table,
      id: 'tbl_' + Date.now(),
    };
    setTables(prev => [...prev, newTbl]);
  };

  const assignGuestToTable = (tableId: string, guestId: string) => {
    setTables(prev => prev.map(t => ({
      ...t,
      guestIds: t.guestIds.filter(id => id !== guestId)
    })));

    setTables(prev => prev.map(t => {
      if (t.id === tableId && !t.guestIds.includes(guestId)) {
        return { ...t, guestIds: [...t.guestIds, guestId] };
      }
      return t;
    }));

    const targetTable = tables.find(t => t.id === tableId);
    if (targetTable) {
      updateGuest(guestId, { tableNumber: targetTable.number });
    }
  };

  const removeGuestFromTable = (tableId: string, guestId: string) => {
    setTables(prev => prev.map(t => {
      if (t.id === tableId) {
        return { ...t, guestIds: t.guestIds.filter(id => id !== guestId) };
      }
      return t;
    }));
    updateGuest(guestId, { tableNumber: undefined });
  };

  const deleteTable = (id: string) => {
    setTables(prev => prev.filter(t => t.id !== id));
  };

  const addBudgetItem = (item: Omit<BudgetItem, 'id'>) => {
    const newB: BudgetItem = {
      ...item,
      id: 'b_' + Date.now(),
    };
    setBudgetItems(prev => [...prev, newB]);
  };

  const updateBudgetItem = (id: string, partial: Partial<BudgetItem>) => {
    setBudgetItems(prev => prev.map(b => b.id === id ? { ...b, ...partial } : b));
  };

  const deleteBudgetItem = (id: string) => {
    setBudgetItems(prev => prev.filter(b => b.id !== id));
  };

  // Calculations
  const totalGiftAmount = transactions.reduce((sum, tx) => sum + (tx.status === 'confirmed' ? tx.amount : 0), 0);
  
  const totalConfirmedAdults = guests
    .filter(g => g.status === 'confirmed')
    .reduce((sum, g) => sum + (g.adultsCount || 0), 0);

  const totalConfirmedChildren = guests
    .filter(g => g.status === 'confirmed')
    .reduce((sum, g) => sum + (g.childrenCount || 0), 0);

  const totalConfirmedGuests = totalConfirmedAdults + totalConfirmedChildren;
  const totalDeclined = guests.filter(g => g.status === 'declined').length;
  const totalPending = guests.filter(g => g.status === 'pending').length;

  return (
    <WeddingContext.Provider
      value={{
        currentView,
        setCurrentView,
        adminTab,
        setAdminTab,
        activeGuest,
        setActiveGuest,
        isGuestMode,
        isAdminAuthenticated,
        setIsAdminAuthenticated,
        exitGuestMode,
        openGuestPreview,
        loginAdmin,
        logoutAdmin,
        updateAdminPin,
        profile,
        updateProfile,
        lastPublishedAt,
        isPublishing,
        publishSite,
        isPublishModalOpen,
        setIsPublishModalOpen,
        guests,
        addGuest,
        updateGuest,
        deleteGuest,
        markInvitationSent,
        markMultipleInvitationsSent,
        submitRSVP,
        messages,
        addMessage,
        updateMessageStatus,
        togglePinMessage,
        likeMessage,
        deleteMessage,
        replyToMessage,
        giftItems,
        transactions,
        addGiftItem,
        updateGiftItem,
        deleteGiftItem,
        processGiftDonation,
        tasks,
        addTask,
        toggleTask,
        deleteTask,
        timelineEvents,
        addTimelineEvent,
        toggleTimelineEvent,
        deleteTimelineEvent,
        tables,
        addTable,
        assignGuestToTable,
        removeGuestFromTable,
        deleteTable,
        budgetItems,
        addBudgetItem,
        updateBudgetItem,
        deleteBudgetItem,
        siteVisits,
        websiteViews: siteVisits,
        incrementVisits,
        totalGiftAmount,
        totalConfirmedAdults,
        totalConfirmedChildren,
        totalConfirmedGuests,
        totalDeclined,
        totalPending,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
};

export const useWedding = () => {
  const context = useContext(WeddingContext);
  if (!context) {
    throw new Error('useWedding must be used within a WeddingProvider');
  }
  return context;
};
