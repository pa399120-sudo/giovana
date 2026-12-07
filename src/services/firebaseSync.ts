import {
  doc,
  collection,
  setDoc,
  getDoc,
  deleteDoc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from './firestoreError';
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

// Reference paths
const PATH_PROFILE = 'wedding_settings';
const PATH_SYNC = 'wedding_sync';
const PATH_GUESTS = 'guests';
const PATH_MESSAGES = 'messages';
const PATH_GIFTS = 'gift_items';
const PATH_TRANSACTIONS = 'transactions';

// Clean helper to remove undefined fields which Firestore rejects
const sanitizeForFirestore = <T extends Record<string, any>>(obj: T): T => {
  const result: any = Array.isArray(obj) ? [] : {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === undefined) continue;
    if (val !== null && typeof val === 'object' && !(val instanceof Date)) {
      result[key] = sanitizeForFirestore(val);
    } else {
      result[key] = val;
    }
  }
  return result;
};

/**
 * Saves/updates couple profile to Firestore
 */
export async function saveProfileToFirestore(profile: CoupleProfile): Promise<void> {
  const path = `${PATH_PROFILE}/profile`;
  try {
    const clean = sanitizeForFirestore(profile);
    await setDoc(doc(db, PATH_PROFILE, 'profile'), clean, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Saves/updates a single guest
 */
export async function saveGuestToFirestore(guest: Guest): Promise<void> {
  const path = `${PATH_GUESTS}/${guest.id}`;
  try {
    const clean = sanitizeForFirestore(guest);
    await setDoc(doc(db, PATH_GUESTS, guest.id), clean, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Batch saves multiple guests to Firestore
 */
export async function saveGuestsBatchToFirestore(guests: Guest[]): Promise<void> {
  try {
    // Firestore batch limit is 500 ops
    const chunkSize = 400;
    for (let i = 0; i < guests.length; i += chunkSize) {
      const chunk = guests.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const g of chunk) {
        const clean = sanitizeForFirestore(g);
        batch.set(doc(db, PATH_GUESTS, g.id), clean, { merge: true });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PATH_GUESTS);
  }
}

/**
 * Deletes a guest from Firestore
 */
export async function deleteGuestFromFirestore(guestId: string): Promise<void> {
  const path = `${PATH_GUESTS}/${guestId}`;
  try {
    await deleteDoc(doc(db, PATH_GUESTS, guestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Saves a mural message
 */
export async function saveMessageToFirestore(message: MessageItem): Promise<void> {
  const path = `${PATH_MESSAGES}/${message.id}`;
  try {
    const clean = sanitizeForFirestore(message);
    await setDoc(doc(db, PATH_MESSAGES, message.id), clean, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Deletes a mural message
 */
export async function deleteMessageFromFirestore(messageId: string): Promise<void> {
  const path = `${PATH_MESSAGES}/${messageId}`;
  try {
    await deleteDoc(doc(db, PATH_MESSAGES, messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Saves or updates a gift item
 */
export async function saveGiftItemToFirestore(gift: GiftItem): Promise<void> {
  const path = `${PATH_GIFTS}/${gift.id}`;
  try {
    const clean = sanitizeForFirestore(gift);
    await setDoc(doc(db, PATH_GIFTS, gift.id), clean, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Deletes a gift item from Firestore
 */
export async function deleteGiftItemFromFirestore(giftId: string): Promise<void> {
  const path = `${PATH_GIFTS}/${giftId}`;
  try {
    await deleteDoc(doc(db, PATH_GIFTS, giftId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Batch saves gift items
 */
export async function saveGiftItemsBatchToFirestore(gifts: GiftItem[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const g of gifts) {
      const clean = sanitizeForFirestore(g);
      batch.set(doc(db, PATH_GIFTS, g.id), clean, { merge: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PATH_GIFTS);
  }
}

/**
 * Saves a gift contribution transaction
 */
export async function saveTransactionToFirestore(transaction: GiftTransaction): Promise<void> {
  const path = `${PATH_TRANSACTIONS}/${transaction.id}`;
  try {
    const clean = sanitizeForFirestore(transaction);
    await setDoc(doc(db, PATH_TRANSACTIONS, transaction.id), clean, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Saves auxiliary planner data (tasks, timeline, tables, budget)
 */
export async function savePlannerDataToFirestore(data: {
  tasks?: TaskItem[];
  timelineEvents?: TimelineEvent[];
  tables?: TableItem[];
  budgetItems?: BudgetItem[];
}): Promise<void> {
  const path = `${PATH_SYNC}/planner`;
  try {
    const clean = sanitizeForFirestore(data);
    await setDoc(doc(db, PATH_SYNC, 'planner'), clean, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Updates publication metadata
 */
export async function savePublicationStateToFirestore(lastPublishedAt: string): Promise<void> {
  const path = `${PATH_SYNC}/publication`;
  try {
    await setDoc(
      doc(db, PATH_SYNC, 'publication'),
      { lastPublishedAt, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Checks if Firestore has been bootstrapped, and seeds initial state if not
 */
export async function bootstrapFirestoreIfEmpty(initialData: {
  profile: CoupleProfile;
  guests: Guest[];
  messages: MessageItem[];
  giftItems: GiftItem[];
  transactions: GiftTransaction[];
  tasks: TaskItem[];
  timelineEvents: TimelineEvent[];
  tables: TableItem[];
  budgetItems: BudgetItem[];
}): Promise<boolean> {
  try {
    const profileSnap = await getDoc(doc(db, PATH_PROFILE, 'profile'));
    if (!profileSnap.exists()) {
      console.log('[Firestore] Bootstrapping cloud database with initial wedding state...');
      await saveProfileToFirestore(initialData.profile);
      await saveGuestsBatchToFirestore(initialData.guests);
      await saveGiftItemsBatchToFirestore(initialData.giftItems);
      await savePlannerDataToFirestore({
        tasks: initialData.tasks,
        timelineEvents: initialData.timelineEvents,
        tables: initialData.tables,
        budgetItems: initialData.budgetItems,
      });
      await savePublicationStateToFirestore(initialData.profile.lastPublishedAt || new Date().toISOString());
      console.log('[Firestore] Bootstrap completed successfully.');
      return true;
    }
    return false;
  } catch (err) {
    console.warn('[Firestore] Bootstrap check skipped/failed:', err);
    return false;
  }
}

/**
 * Subscribes in real-time to Firestore changes
 */
export function subscribeToWeddingCloud({
  onProfileUpdate,
  onGuestsUpdate,
  onMessagesUpdate,
  onGiftsUpdate,
  onTransactionsUpdate,
  onPlannerUpdate,
  onPublicationUpdate,
}: {
  onProfileUpdate: (profile: CoupleProfile) => void;
  onGuestsUpdate: (guests: Guest[]) => void;
  onMessagesUpdate: (messages: MessageItem[]) => void;
  onGiftsUpdate: (gifts: GiftItem[]) => void;
  onTransactionsUpdate: (txs: GiftTransaction[]) => void;
  onPlannerUpdate?: (planner: {
    tasks?: TaskItem[];
    timelineEvents?: TimelineEvent[];
    tables?: TableItem[];
    budgetItems?: BudgetItem[];
  }) => void;
  onPublicationUpdate?: (lastPublishedAt: string) => void;
}) {
  const unsubscribers: (() => void)[] = [];

  // 1. Profile Listener
  try {
    const unsubProfile = onSnapshot(
      doc(db, PATH_PROFILE, 'profile'),
      (snap) => {
        if (snap.exists()) {
          onProfileUpdate(snap.data() as CoupleProfile);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `${PATH_PROFILE}/profile`);
      }
    );
    unsubscribers.push(unsubProfile);
  } catch (e) {
    console.warn('[Firestore] Error attaching profile listener', e);
  }

  // 2. Guests Listener
  try {
    const unsubGuests = onSnapshot(
      collection(db, PATH_GUESTS),
      (snap) => {
        if (!snap.empty) {
          const list: Guest[] = [];
          snap.forEach((docSnap) => {
            list.push(docSnap.data() as Guest);
          });
          onGuestsUpdate(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, PATH_GUESTS);
      }
    );
    unsubscribers.push(unsubGuests);
  } catch (e) {
    console.warn('[Firestore] Error attaching guests listener', e);
  }

  // 3. Messages Listener
  try {
    const unsubMessages = onSnapshot(
      collection(db, PATH_MESSAGES),
      (snap) => {
        const list: MessageItem[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as MessageItem);
        });
        if (list.length > 0) {
          onMessagesUpdate(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, PATH_MESSAGES);
      }
    );
    unsubscribers.push(unsubMessages);
  } catch (e) {
    console.warn('[Firestore] Error attaching messages listener', e);
  }

  // 4. Gift Items Listener
  try {
    const unsubGifts = onSnapshot(
      collection(db, PATH_GIFTS),
      (snap) => {
        if (!snap.empty || !snap.metadata.fromCache) {
          const list: GiftItem[] = [];
          snap.forEach((docSnap) => {
            list.push(docSnap.data() as GiftItem);
          });
          if (list.length > 0 || !snap.metadata.fromCache) {
            onGiftsUpdate(list);
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, PATH_GIFTS);
      }
    );
    unsubscribers.push(unsubGifts);
  } catch (e) {
    console.warn('[Firestore] Error attaching gifts listener', e);
  }

  // 5. Transactions Listener
  try {
    const unsubTx = onSnapshot(
      collection(db, PATH_TRANSACTIONS),
      (snap) => {
        const list: GiftTransaction[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as GiftTransaction);
        });
        if (list.length > 0) {
          onTransactionsUpdate(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, PATH_TRANSACTIONS);
      }
    );
    unsubscribers.push(unsubTx);
  } catch (e) {
    console.warn('[Firestore] Error attaching transactions listener', e);
  }

  // 6. Planner Listener
  if (onPlannerUpdate) {
    try {
      const unsubPlanner = onSnapshot(
        doc(db, PATH_SYNC, 'planner'),
        (snap) => {
          if (snap.exists()) {
            onPlannerUpdate(snap.data() as any);
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, `${PATH_SYNC}/planner`);
        }
      );
      unsubscribers.push(unsubPlanner);
    } catch (e) {
      console.warn('[Firestore] Error attaching planner listener', e);
    }
  }

  // 7. Publication Listener
  if (onPublicationUpdate) {
    try {
      const unsubPub = onSnapshot(
        doc(db, PATH_SYNC, 'publication'),
        (snap) => {
          if (snap.exists() && snap.data()?.lastPublishedAt) {
            onPublicationUpdate(snap.data().lastPublishedAt);
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, `${PATH_SYNC}/publication`);
        }
      );
      unsubscribers.push(unsubPub);
    } catch (e) {
      console.warn('[Firestore] Error attaching publication listener', e);
    }
  }

  return () => {
    unsubscribers.forEach((unsub) => {
      try {
        unsub();
      } catch {}
    });
  };
}
