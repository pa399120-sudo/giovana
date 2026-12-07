import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initialWeddingStore } from './src/data/initialWeddingData.ts';
import type { WeddingStoreData } from './src/data/initialWeddingData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const distPath = path.resolve(__dirname, 'dist');
const hasDist = fs.existsSync(distPath) && fs.existsSync(path.resolve(distPath, 'index.html'));
const isDev = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');
const isProd = process.env.NODE_ENV === 'production' || (hasDist && !isDev);

const getPort = () => {
  const portArgIndex = process.argv.indexOf('--port');
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    return Number(process.argv[portArgIndex + 1]);
  }
  if (process.env.PORT) {
    return Number(process.env.PORT);
  }
  return 3000;
};
const PORT = getPort();

// Increase body parser limit to support base64 custom photos/signatures
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Persistent Data Storage Path
const dataDir = path.resolve(__dirname, 'data');
const uploadsDir = path.resolve(dataDir, 'uploads');
const dataFilePath = path.resolve(dataDir, 'wedding-data.json');

// Ensure directories exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded couple music files statically
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));
// Legacy fallback so older /src/assets/images/... URLs resolve even in production builds
app.use('/src/assets/images', express.static(path.resolve(__dirname, 'public', 'assets', 'images'), { maxAge: '7d' }));

// In-Memory cache of wedding data
let weddingData: WeddingStoreData = { ...initialWeddingStore };

// Initialize from disk if file exists
try {
  if (fs.existsSync(dataFilePath)) {
    const raw = fs.readFileSync(dataFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    weddingData = {
      ...initialWeddingStore,
      ...parsed,
      profile: { ...initialWeddingStore.profile, ...(parsed.profile || {}) },
    };
    console.log('[Server] Loaded existing wedding data from disk.');
  } else {
    fs.writeFileSync(dataFilePath, JSON.stringify(weddingData, null, 2), 'utf-8');
    console.log('[Server] Initialized new wedding data store on disk.');
  }
} catch (err) {
  console.error('[Server] Failed to read disk store, using defaults:', err);
}

// Helper to save data safely (Atomic with write queue)
let saveQueue = Promise.resolve();
const saveDataToDisk = (): Promise<void> => {
  saveQueue = saveQueue.then(async () => {
    const tempFile = path.resolve(dataDir, `wedding-data.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`);
    try {
      await fs.promises.writeFile(tempFile, JSON.stringify(weddingData, null, 2), 'utf-8');
      await fs.promises.rename(tempFile, dataFilePath);
    } catch (err) {
      console.error('[Server] Error persisting wedding data:', err);
      try {
        if (fs.existsSync(tempFile)) await fs.promises.unlink(tempFile);
      } catch {}
    }
  });
  return saveQueue;
};

// ==========================================
// API ROUTES
// ==========================================

// 1. Get entire wedding data
app.get('/api/wedding-data', (req: Request, res: Response) => {
  weddingData.siteVisits = (weddingData.siteVisits || 0) + 1;
  res.json({
    success: true,
    data: weddingData,
  });
});

// 2. Full or partial store update
app.post('/api/wedding-data', async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    weddingData = {
      ...weddingData,
      ...payload,
    };
    await saveDataToDisk();
    res.json({ success: true, data: weddingData });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Update couple profile (names, photos, dates, pin, styles, etc.)
app.post('/api/profile', async (req: Request, res: Response) => {
  try {
    const partialProfile = req.body;
    weddingData.profile = {
      ...weddingData.profile,
      ...partialProfile,
    };
    await saveDataToDisk();
    res.json({ success: true, profile: weddingData.profile });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3.1. Publish / Republish entire wedding website immediately
app.post('/api/publish', async (req: Request, res: Response) => {
  try {
    const payload = req.body || {};
    if (payload.profile) {
      weddingData.profile = {
        ...weddingData.profile,
        ...payload.profile,
      };
    }
    if (Array.isArray(payload.guests)) {
      weddingData.guests = payload.guests;
    }
    if (Array.isArray(payload.giftItems)) {
      weddingData.giftItems = payload.giftItems;
    }
    
    const now = new Date().toISOString();
    weddingData.lastPublishedAt = now;
    weddingData.profile.lastPublishedAt = now;

    await saveDataToDisk();
    console.log(`[Server] Wedding website republished successfully at ${now}`);
    res.json({
      success: true,
      message: 'Convite republicado com sucesso!',
      lastPublishedAt: now,
      data: weddingData,
    });
  } catch (err: any) {
    console.error('[Server] Failed to republish wedding site:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Get specific guest by code, ID or name
app.get('/api/guest/:code', (req: Request, res: Response) => {
  const code = decodeURIComponent(req.params.code).trim().toLowerCase();
  const guest = weddingData.guests.find(
    g =>
      g.id.toLowerCase() === code ||
      (g.invitationCode && g.invitationCode.toLowerCase() === code) ||
      g.name.toLowerCase() === code
  );
  if (guest) {
    res.json({ success: true, guest });
  } else {
    res.status(404).json({ success: false, message: 'Convidado não encontrado' });
  }
});

// 5. Add or update guest (from Groom/Admin area)
app.post('/api/guest', async (req: Request, res: Response) => {
  try {
    const guestInput = req.body;
    const existingIndex = weddingData.guests.findIndex(g => g.id === guestInput.id);
    if (existingIndex >= 0) {
      weddingData.guests[existingIndex] = {
        ...weddingData.guests[existingIndex],
        ...guestInput,
      };
    } else {
      const newGuest = {
        id: guestInput.id || `g_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        status: 'pending' as const,
        adultsCount: 1,
        childrenCount: 0,
        companionNames: [],
        allowedMembers: [guestInput.name],
        confirmedMembers: [],
        isStrictNominal: true,
        maxGuests: 1,
        ...guestInput,
      };
      weddingData.guests.push(newGuest);
    }
    await saveDataToDisk();
    res.json({ success: true, guests: weddingData.guests });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Delete a guest
app.delete('/api/guest/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    weddingData.guests = weddingData.guests.filter(g => g.id !== id);
    await saveDataToDisk();
    res.json({ success: true, guests: weddingData.guests });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Sync all guests
app.post('/api/guests', async (req: Request, res: Response) => {
  try {
    const { guests } = req.body;
    if (Array.isArray(guests)) {
      weddingData.guests = guests;
      await saveDataToDisk();
    }
    res.json({ success: true, guests: weddingData.guests });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. RSVP Submission (from guest)
app.post('/api/rsvp', async (req: Request, res: Response) => {
  try {
    const rsvp = req.body;
    let targetGuest = weddingData.guests.find(
      g =>
        (rsvp.guestId && g.id === rsvp.guestId) ||
        (g.invitationCode && rsvp.guestId && g.invitationCode.toLowerCase() === rsvp.guestId.toLowerCase()) ||
        g.name.toLowerCase() === rsvp.name.toLowerCase()
    );

    if (targetGuest) {
      targetGuest.status = rsvp.attending ? 'confirmed' : 'declined';
      targetGuest.adultsCount = rsvp.adultsCount;
      targetGuest.childrenCount = rsvp.childrenCount;
      targetGuest.companionNames = rsvp.companionNames || [];
      targetGuest.confirmedMembers = rsvp.confirmedMembers || [];
      targetGuest.phone = rsvp.phone || targetGuest.phone;
      targetGuest.email = rsvp.email || targetGuest.email;
      targetGuest.dietaryRestrictions = rsvp.dietaryRestrictions || targetGuest.dietaryRestrictions;
      targetGuest.songRequest = rsvp.songRequest || targetGuest.songRequest;
      targetGuest.notes = rsvp.notes || targetGuest.notes;
      targetGuest.confirmedAt = new Date().toISOString();
    } else {
      // Guest was registered nominal on client or ad-hoc
      const newGuest = {
        id: rsvp.guestId || `g_rsvp_${Date.now()}`,
        name: rsvp.name,
        email: rsvp.email || '',
        phone: rsvp.phone || '',
        status: (rsvp.attending ? 'confirmed' : 'declined') as 'confirmed' | 'declined',
        adultsCount: rsvp.adultsCount,
        childrenCount: rsvp.childrenCount,
        companionNames: rsvp.companionNames || [],
        allowedMembers: rsvp.allowedMembers || [rsvp.name],
        confirmedMembers: rsvp.confirmedMembers || (rsvp.attending ? [rsvp.name] : []),
        isStrictNominal: rsvp.isStrictNominal ?? true,
        maxGuests: rsvp.adultsCount + rsvp.childrenCount,
        invitationCode: rsvp.guestId || `CONV-${Date.now().toString().slice(-4)}`,
        dietaryRestrictions: rsvp.dietaryRestrictions,
        songRequest: rsvp.songRequest,
        notes: rsvp.notes,
        confirmedAt: new Date().toISOString(),
      };
      weddingData.guests.push(newGuest);
      targetGuest = newGuest;
    }

    await saveDataToDisk();
    res.json({ success: true, guest: targetGuest, guests: weddingData.guests });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Mural Message (from guest or admin)
app.post('/api/messages', async (req: Request, res: Response) => {
  try {
    const { guestName, content, guestEmail } = req.body;
    const newMessage = {
      id: `m_${Date.now()}`,
      guestName,
      guestEmail,
      content,
      status: 'approved' as const,
      isPinned: false,
      createdAt: new Date().toISOString(),
      likesCount: 0,
    };
    weddingData.messages = [newMessage, ...weddingData.messages];
    await saveDataToDisk();
    res.json({ success: true, message: newMessage, messages: weddingData.messages });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. Upload custom music audio file (MP3, M4A, WAV, OGG, AAC, WEBM)
app.post('/api/upload-music', async (req: Request, res: Response) => {
  try {
    const { fileName, dataBase64 } = req.body || {};
    if (typeof fileName !== 'string' || typeof dataBase64 !== 'string' || !dataBase64) {
      res.status(400).json({ success: false, error: 'Arquivo de áudio inválido.' });
      return;
    }

    const ext = path.extname(fileName).toLowerCase();
    const allowedExts = ['.mp3', '.m4a', '.wav', '.ogg', '.aac', '.webm'];
    if (!allowedExts.includes(ext)) {
      res.status(400).json({ success: false, error: 'Formato não suportado. Use MP3, M4A, WAV, OGG ou AAC.' });
      return;
    }

    const base64Clean = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length === 0 || buffer.length > 15 * 1024 * 1024) {
      res.status(400).json({ success: false, error: 'Tamanho do arquivo deve ser até 15 MB.' });
      return;
    }

    const safeBase = path
      .basename(fileName, ext)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40) || 'musica';

    const finalName = `${safeBase}-${Date.now()}${ext}`;
    const targetPath = path.resolve(uploadsDir, finalName);
    await fs.promises.writeFile(targetPath, buffer);

    res.json({
      success: true,
      url: `/uploads/${finalName}`,
      fileName: finalName,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Erro ao enviar arquivo.' });
  }
});

// 11. Gifts Catalog CRUD
app.post('/api/gifts', async (req: Request, res: Response) => {
  try {
    const g = req.body || {};
    if (typeof g.title !== 'string' || !g.title.trim()) {
      res.status(400).json({ success: false, error: 'Título do presente obrigatório.' });
      return;
    }
    const price = Number(g.price);
    if (!Number.isFinite(price) || price < 1 || price > 100000) {
      res.status(400).json({ success: false, error: 'Valor do presente inválido.' });
      return;
    }

    const paymentLink =
      typeof g.paymentLink === 'string' && g.paymentLink.trim().startsWith('https://')
        ? g.paymentLink.trim().slice(0, 500)
        : undefined;

    const newItem = {
      id: typeof g.id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(g.id) ? g.id : `gift_${Date.now()}`,
      title: g.title.trim().slice(0, 200),
      description: typeof g.description === 'string' ? g.description.trim().slice(0, 500) : '',
      price,
      category: ['honeymoon', 'home', 'experiences', 'fun'].includes(g.category) ? g.category : 'honeymoon',
      imageUrl: typeof g.imageUrl === 'string' && g.imageUrl.trim() ? g.imageUrl.trim().slice(0, 500000) : '/assets/images/wedding_honeymoon_gift_1790250430010.jpg',
      isPopular: Boolean(g.isPopular),
      totalReceived: Number(g.totalReceived) || 0,
      ...(paymentLink ? { paymentLink } : {}),
    };

    const existingIdx = weddingData.giftItems.findIndex(item => item.id === newItem.id);
    if (existingIdx >= 0) {
      weddingData.giftItems[existingIdx] = { ...weddingData.giftItems[existingIdx], ...newItem };
    } else {
      weddingData.giftItems.push(newItem);
    }

    await saveDataToDisk();
    res.json({ success: true, giftItem: newItem, giftItems: weddingData.giftItems });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/gifts/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const idx = weddingData.giftItems.findIndex(g => g.id === id);
    if (idx === -1) {
      res.status(404).json({ success: false, error: 'Presente não encontrado.' });
      return;
    }

    const partial = req.body || {};
    const next = { ...weddingData.giftItems[idx] };
    if (typeof partial.title === 'string' && partial.title.trim()) {
      next.title = partial.title.trim().slice(0, 200);
    }
    if (typeof partial.description === 'string') {
      next.description = partial.description.trim().slice(0, 500);
    }
    if (partial.price !== undefined) {
      const price = Number(partial.price);
      if (!Number.isFinite(price) || price < 1 || price > 100000) {
        res.status(400).json({ success: false, error: 'Valor inválido.' });
        return;
      }
      next.price = price;
    }
    if (['honeymoon', 'home', 'experiences', 'fun'].includes(partial.category)) {
      next.category = partial.category;
    }
    if (typeof partial.imageUrl === 'string' && partial.imageUrl.trim()) {
      next.imageUrl = partial.imageUrl.trim().slice(0, 500000);
    }
    if (partial.isPopular !== undefined) {
      next.isPopular = Boolean(partial.isPopular);
    }
    if (partial.paymentLink !== undefined) {
      const link = typeof partial.paymentLink === 'string' ? partial.paymentLink.trim() : '';
      if (link && !link.startsWith('https://')) {
        res.status(400).json({ success: false, error: 'Link de pagamento deve iniciar com https://' });
        return;
      }
      next.paymentLink = link ? link.slice(0, 500) : undefined;
    }

    weddingData.giftItems[idx] = next;
    await saveDataToDisk();
    res.json({ success: true, giftItem: next, giftItems: weddingData.giftItems });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/gifts/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    weddingData.giftItems = weddingData.giftItems.filter(g => g.id !== id);
    await saveDataToDisk();
    res.json({ success: true, giftItems: weddingData.giftItems });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. Gift Contribution (PIX / Verified Credit Link donation - zero raw card PAN/CVV accepted)
app.post('/api/gifts/donation', async (req: Request, res: Response) => {
  try {
    const donation = req.body || {};
    const amount = Number(donation.amount);
    const donorName = typeof donation.donorName === 'string' ? donation.donorName.trim() : '';
    const giftTitle = typeof donation.giftTitle === 'string' ? donation.giftTitle.trim() : '';

    if (!donorName || donorName.length < 2 || donorName.length > 200) {
      res.status(400).json({ success: false, error: 'Nome do doador inválido.' });
      return;
    }
    if (!giftTitle || giftTitle.length > 200) {
      res.status(400).json({ success: false, error: 'Título do presente inválido.' });
      return;
    }
    if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
      res.status(400).json({ success: false, error: 'Valor da contribuição inválido (entre R$ 1,00 e R$ 100.000,00).' });
      return;
    }

    const paymentMethod = donation.paymentMethod === 'CREDIT_CARD' ? 'CREDIT_CARD' : 'PIX';
    const rawInstallments = Number(donation.installments || 1);
    const installments = paymentMethod === 'PIX' ? 1 : Math.min(Math.max(1, Math.round(rawInstallments)), 12);
    const installmentValue = Number(donation.installmentValue) || Number((amount / installments).toFixed(2));

    const newTx = {
      id: typeof donation.id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(donation.id) ? donation.id : `tx_${Date.now()}`,
      giftId: typeof donation.giftId === 'string' ? donation.giftId.slice(0, 128) : undefined,
      giftTitle,
      donorName,
      donorEmail: typeof donation.donorEmail === 'string' ? donation.donorEmail.trim().slice(0, 200) : undefined,
      donorMessage: typeof donation.donorMessage === 'string' ? donation.donorMessage.trim().slice(0, 500) : undefined,
      amount: Number(amount.toFixed(2)),
      createdAt: new Date().toISOString(),
      status: 'confirmed' as const,
      paymentMethod,
      installments,
      installmentValue: Number(installmentValue.toFixed(2)),
      authCode:
        typeof donation.authCode === 'string' && donation.authCode.trim()
          ? donation.authCode.trim().slice(0, 60)
          : `${paymentMethod === 'CREDIT_CARD' ? 'CC' : 'PIX'}-${Date.now().toString().slice(-6)}`,
      cardBrand: typeof donation.cardBrand === 'string' ? donation.cardBrand.trim().slice(0, 50) : undefined,
    };

    weddingData.transactions = [newTx, ...weddingData.transactions];

    if (newTx.giftId) {
      const item = weddingData.giftItems.find(g => g.id === newTx.giftId);
      if (item) {
        item.totalReceived = Number(((item.totalReceived || 0) + newTx.amount).toFixed(2));
      }
    }

    await saveDataToDisk();
    res.json({ success: true, transaction: newTx, transactions: weddingData.transactions, giftItems: weddingData.giftItems });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// VITE DEV MIDDLEWARE OR STATIC SERVING
// ==========================================
async function startServer() {
  if (!isProd) {
    // Development mode: Vite middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: Serve built static files
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Elegance Wedding App running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('[Server] Fatal error starting server:', err);
  process.exit(1);
});
