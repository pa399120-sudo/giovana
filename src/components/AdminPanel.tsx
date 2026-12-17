import React, { useState } from 'react';
import {
  Check,
  Gift,
  Heart,
  ImagePlus,
  Lock,
  MessageSquare,
  Plus,
  Printer,
  QrCode,
  Receipt,
  Save,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { GiftCategory, GiftItem, GiftTransaction, Guest, PixKeyType } from '../types/wedding';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { AUTHORITATIVE_PIX_CONFIG } from '../utils/pix';
import {
  applyYoutubeTrimToUrl,
  formatSecondsToTime,
  parseTimeToken,
  parseYoutubeMusicUrl,
} from '../utils/youtube';

interface AdminPanelProps {
  onClose: () => void;
}

type AdminTab = 'overview' | 'receipts' | 'gifts' | 'guests' | 'messages' | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose }) => {
  const {
    profile,
    guests,
    messages,
    giftItems,
    transactions,
    updateProfile,
    upsertGuest,
    deleteGuest,
    updateMessage,
    deleteMessage,
    upsertGift,
    deleteGift,
    resetPixToOfficialInter,
    syncFamilyListToCloud,
    syncGiftListToCloud,
  } = useWedding();

  const [pinInput, setPinInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [saveFeedback, setSaveFeedback] = useState('');

  // Gift form state
  const [giftTitle, setGiftTitle] = useState('');
  const [giftDesc, setGiftDesc] = useState('');
  const [giftPrice, setGiftPrice] = useState(200);
  const [giftCategory, setGiftCategory] = useState<GiftCategory>('honeymoon');
  const [giftImageUrl, setGiftImageUrl] = useState('photo:tableware');
  const [giftPaymentLink, setGiftPaymentLink] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Guest form & filter state
  const [guestName, setGuestName] = useState('');
  const [guestCode, setGuestCode] = useState('');
  const [guestMembersRaw, setGuestMembersRaw] = useState('');
  const [guestMax, setGuestMax] = useState(2);
  const [guestSearch, setGuestSearch] = useState('');
  const [guestFilter, setGuestFilter] = useState<'all' | 'pending' | 'confirmed' | 'declined'>('all');
  const [syncingGuests, setSyncingGuests] = useState(false);
  const [syncingGifts, setSyncingGifts] = useState(false);

  // Profile draft state
  const [draftProfile, setDraftProfile] = useState(profile);

  // Message reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Selected receipt modal state
  const [selectedReceipt, setSelectedReceipt] = useState<GiftTransaction | null>(null);

  // Music trim inputs (mm:ss) synced with draftProfile.musicUrl
  const [musicStartInput, setMusicStartInput] = useState('');
  const [musicEndInput, setMusicEndInput] = useState('');
  const [previewMusicTrim, setPreviewMusicTrim] = useState(false);

  const showToast = (msg: string) => {
    setSaveFeedback(msg);
    setTimeout(() => setSaveFeedback(''), 3000);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === (profile.adminPin || '2026')) {
      setIsUnlocked(true);
      setDraftProfile(profile);
      const parsedMusic = parseYoutubeMusicUrl(profile.musicUrl);
      setMusicStartInput(formatSecondsToTime(parsedMusic.startSeconds));
      setMusicEndInput(formatSecondsToTime(parsedMusic.endSeconds));
      setPinError('');
    } else {
      setPinError('PIN incorreto. Tente novamente.');
    }
  };

  const handleFileAttach = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      onSuccess(dataUrl);
      showToast('Imagem anexada e otimizada para publicação!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao processar imagem.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleCreateGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftTitle.trim()) return;
    const newGift: GiftItem = {
      id: `gift_${Date.now()}`,
      title: giftTitle.trim(),
      description: giftDesc.trim() || 'Presente especial escolhido com carinho.',
      price: Math.max(1, Number(giftPrice) || 100),
      category: giftCategory,
      imageUrl: giftImageUrl.trim() || 'photo:tableware',
      paymentLink: giftPaymentLink.trim(),
      totalReceived: 0,
    };
    await upsertGift(newGift);
    setGiftTitle('');
    setGiftDesc('');
    setGiftPrice(200);
    setGiftImageUrl('photo:tableware');
    setGiftPaymentLink('');
    showToast('Presente adicionado à lista!');
  };

  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const members = guestMembersRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const newGuest: Guest = {
      id: `guest_${Date.now()}`,
      name: guestName.trim(),
      status: 'pending',
      adultsCount: guestMax,
      childrenCount: 0,
      allowedMembers: members.length ? members : [guestName.trim()],
      confirmedMembers: [],
      isStrictNominal: members.length > 0,
      maxGuests: Math.max(1, Number(guestMax) || 1),
      invitationCode:
        guestCode.trim().toUpperCase() ||
        guestName
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, '-')
          .slice(0, 20),
    };
    await upsertGuest(newGuest);
    setGuestName('');
    setGuestCode('');
    setGuestMembersRaw('');
    setGuestMax(2);
    showToast('Convidado adicionado com sucesso!');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile(draftProfile);
    showToast('Configurações salvas e publicadas!');
  };

  const confirmedAdults = guests
    .filter((g) => g.status === 'confirmed')
    .reduce((acc, g) => acc + (g.adultsCount || 0) + (g.childrenCount || 0), 0);

  const totalListedGuests = guests.reduce((acc, g) => acc + (g.maxGuests || 1), 0);

  const filteredAdminGuests = guests.filter((g) => {
    if (guestFilter !== 'all' && g.status !== guestFilter) return false;
    const q = guestSearch
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!q) return true;
    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    return (
      norm(g.name).includes(q) ||
      norm(g.invitationCode || '').includes(q) ||
      (g.allowedMembers || []).some((m) => norm(m).includes(q))
    );
  });

  const totalGiftValue = transactions.reduce((acc, t) => acc + (t.amount || 0), 0);
  const totalPixValue = transactions
    .filter((t) => t.paymentMethod === 'PIX')
    .reduce((acc, t) => acc + (t.amount || 0), 0);
  const totalCardValue = transactions
    .filter((t) => t.paymentMethod === 'CREDIT_CARD')
    .reduce((acc, t) => acc + (t.amount || 0), 0);

  const getRealGiftReceived = (giftId: string) =>
    transactions
      .filter((t) => t.giftId === giftId)
      .reduce((acc, t) => acc + (t.amount || 0), 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2E1E16]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FAF7F2] border border-[#DFD4C2] rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E6DFD3] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8B6E4E]">
              Painel dos Noivos · Giovana &amp; Alex
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2E1E16]">
              Gestão do Casamento
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {saveFeedback && (
              <span className="text-xs text-[#2F5233] bg-[#EEF4EB] border border-[#C6DEC0] px-3 py-1.5 rounded-full">
                {saveFeedback}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel"
              className="w-9 h-9 rounded-full border border-[#E6DFD3] text-[#5B4636] hover:text-[#2E1E16] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!isUnlocked ? (
          <div className="p-8 sm:p-12 flex items-center justify-center flex-1">
            <form
              onSubmit={handleUnlock}
              className="max-w-sm w-full bg-white border border-[#E6DFD3] rounded-2xl p-8 text-center space-y-4 shadow-xs"
            >
              <div className="w-12 h-12 rounded-full bg-[#FAF7F2] border border-[#DFD4C2] flex items-center justify-center mx-auto text-[#8B6E4E]">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#2E1E16]">Acesso Restrito</h3>
              <p className="text-xs text-[#5B4636]">
                Digite o PIN administrativo do casal para editar presentes, convidados e configurações.
              </p>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Digite o PIN"
                className="w-full text-center tracking-widest rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-4 py-2.5 text-base font-mono"
              />
              {pinError && <p className="text-xs text-[#7D2D2D]">{pinError}</p>}
              <button
                type="submit"
                className="w-full rounded-full bg-[#2E1E16] text-white py-2.5 text-sm font-medium cursor-pointer"
              >
                Entrar no Painel
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-6 py-2.5 bg-white border-b border-[#E6DFD3] flex flex-wrap gap-2 shrink-0">
              {[
                { id: 'overview', label: 'Resumo', icon: Heart },
                { id: 'receipts', label: 'Central de Recebimentos', icon: Receipt },
                { id: 'gifts', label: 'Presentes & PIX', icon: Gift },
                { id: 'guests', label: 'Convidados', icon: Users },
                { id: 'messages', label: 'Recados', icon: MessageSquare },
                { id: 'settings', label: 'Convite & Local', icon: Settings },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as AdminTab)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-[#2E1E16] text-white'
                        : 'text-[#5B4636] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        Pessoas Confirmadas
                      </p>
                      <p className="font-serif text-3xl font-semibold text-[#2E1E16] mt-2 tabular-nums">
                        {confirmedAdults}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        Convites Cadastrados
                      </p>
                      <p className="font-serif text-3xl font-semibold text-[#2E1E16] mt-2 tabular-nums">
                        {guests.length}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        Presentes Recebidos
                      </p>
                      <p className="font-serif text-3xl font-semibold text-[#2E1E16] mt-2 tabular-nums">
                        {totalGiftValue.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        })}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        Recados no Mural
                      </p>
                      <p className="font-serif text-3xl font-semibold text-[#2E1E16] mt-2 tabular-nums">
                        {messages.length}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        PIX Ativo no Site
                      </p>
                      <p className="text-base font-medium text-[#2E1E16] mt-1">
                        {profile.pixKey} · {profile.pixAccountName} ({profile.pixBankName})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('receipts')}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#FAF7F2] cursor-pointer whitespace-nowrap"
                    >
                      <Receipt className="w-4 h-4 text-[#8B6E4E]" />
                      <span>Abrir Central de Recebimentos</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'receipts' && (
                <div className="space-y-6">
                  {/* Resumo Real de Recebimentos */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        Total Recebido
                      </p>
                      <p className="font-serif text-3xl font-semibold text-[#2E1E16] mt-2 tabular-nums">
                        {totalGiftValue.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        })}
                      </p>
                      <p className="text-xs text-[#7B6958] mt-1 tabular-nums">
                        {transactions.length} pagamento(s) registrado(s)
                      </p>
                    </div>

                    <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        Recebido via PIX
                      </p>
                      <p className="font-serif text-3xl font-semibold text-[#2E1E16] mt-2 tabular-nums">
                        {totalPixValue.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        })}
                      </p>
                    </div>

                    <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8B6E4E]">
                        Recebido via Cartão
                      </p>
                      <p className="font-serif text-3xl font-semibold text-[#2E1E16] mt-2 tabular-nums">
                        {totalCardValue.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Lista de Recebimentos e Comprovantes Gerados pelo Sistema */}
                  <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F2ECE1]">
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-[#2E1E16]">
                          Recebimentos &amp; Comprovantes do Sistema
                        </h3>
                        <p className="text-xs text-[#5B4636] mt-0.5">
                          Cada presente confirmado pelos convidados gera automaticamente um comprovante oficial aqui.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await resetPixToOfficialInter();
                          setDraftProfile((prev) => ({ ...prev, ...AUTHORITATIVE_PIX_CONFIG }));
                          showToast('Dados PIX sincronizados!');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC0] px-3.5 py-1.5 text-xs text-[#5B4636] hover:bg-[#FAF7F2] cursor-pointer whitespace-nowrap self-start sm:self-auto"
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#8B6E4E]" />
                        <span>Sincronizar PIX Padrão</span>
                      </button>
                    </div>

                    {transactions.length === 0 ? (
                      <div className="py-12 px-4 text-center space-y-3 bg-[#FAF7F2] border border-dashed border-[#DFD4C2] rounded-2xl">
                        <div className="w-12 h-12 rounded-full bg-white border border-[#E6DFD3] flex items-center justify-center mx-auto text-[#8B6E4E]">
                          <Receipt className="w-5 h-5" />
                        </div>
                        <h4 className="font-serif text-xl font-semibold text-[#2E1E16]">
                          Nenhum presente recebido ainda
                        </h4>
                        <p className="text-xs sm:text-sm text-[#5B4636] max-w-md mx-auto leading-relaxed">
                          Quando um convidado realizar um presente via PIX ou Cartão na Lista de Presentes, o valor recebido e o comprovante gerado pelo sistema aparecerão automaticamente aqui.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#F2ECE1]">
                        {transactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B6E4E]">
                                <span className="font-mono">{tx.authCode || tx.id}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {new Date(tx.createdAt).toLocaleString('pt-BR', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {tx.paymentMethod === 'PIX'
                                    ? 'PIX'
                                    : `Cartão (${tx.installments || 1}x)`}
                                </span>
                              </div>
                              <p className="font-medium text-base text-[#2E1E16]">
                                {tx.donorName}{' '}
                                <span className="font-normal text-[#5B4636]">presenteou</span>{' '}
                                <span className="text-[#8B6E4E]">{tx.giftTitle}</span>
                              </p>
                              {tx.donorMessage && (
                                <p className="text-xs text-[#5B4636] italic">
                                  &ldquo;{tx.donorMessage}&rdquo;
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                              <div className="text-left sm:text-right tabular-nums">
                                <p className="text-base font-semibold text-[#2E1E16]">
                                  {tx.amount.toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL',
                                  })}
                                </p>
                                <p className="text-xs text-[#2F5233]">Confirmado</p>
                              </div>

                              <button
                                type="button"
                                onClick={() => setSelectedReceipt(tx)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#2E1E16] text-white px-4 py-2 text-xs font-medium hover:bg-[#463126] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                <span>Ver Comprovante</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'gifts' && (
                <div className="space-y-8">
                  {/* PIX & QR Code do Banco (Atualiza o Convite Automaticamente) */}
                  <form
                    onSubmit={handleSaveProfile}
                    className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-[#2E1E16]">
                          QR Code do Seu Banco &amp; Chave PIX
                        </h3>
                        <p className="text-xs text-[#5B4636] mt-0.5">
                          Anexe o QR Code gerado no aplicativo do seu banco e informe sua chave PIX. Tudo é atualizado no convite automaticamente.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-[#FAF7F2] border border-[#E6DFD3] rounded-2xl p-4 sm:p-5">
                      <div className="md:col-span-4 flex flex-col items-center justify-center">
                        {draftProfile.pixQrCodePlaceholder ? (
                          <div className="bg-white border border-[#DFD4C2] rounded-xl p-2 w-44 h-44 flex items-center justify-center overflow-hidden">
                            <img
                              src={draftProfile.pixQrCodePlaceholder}
                              alt="Prévia do QR Code PIX do casal"
                              className="w-full h-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-[#D8CFC0] rounded-xl w-44 h-44 flex flex-col items-center justify-center text-center p-4 text-[#8B6E4E]">
                            <QrCode className="w-8 h-8 mb-2 opacity-70" />
                            <span className="text-xs">Nenhum QR Code anexado</span>
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-8 space-y-3">
                        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636]">
                          Imagem do QR Code do Banco
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <label className="inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-white px-4 py-2 text-xs font-medium hover:bg-[#463126] transition-colors cursor-pointer">
                            <ImagePlus className="w-4 h-4" />
                            <span>
                              {uploadingImage ? 'Enviando QR Code...' : 'Anexar QR Code do Banco'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingImage(true);
                                try {
                                  const qrDataUrl = await compressImageFileToDataUrl(file, {
                                    maxWidth: 720,
                                    maxHeight: 720,
                                    maxLength: 200000,
                                  });
                                  const nextProfile = {
                                    ...draftProfile,
                                    pixQrCodePlaceholder: qrDataUrl,
                                  };
                                  setDraftProfile(nextProfile);
                                  await updateProfile(nextProfile);
                                  showToast('QR Code salvo e atualizado no convite!');
                                } catch (err) {
                                  showToast(
                                    err instanceof Error ? err.message : 'Erro ao enviar QR Code.'
                                  );
                                } finally {
                                  setUploadingImage(false);
                                  e.target.value = '';
                                }
                              }}
                              className="sr-only"
                            />
                          </label>

                          {draftProfile.pixQrCodePlaceholder && (
                            <button
                              type="button"
                              onClick={async () => {
                                const nextProfile = {
                                  ...draftProfile,
                                  pixQrCodePlaceholder: '',
                                };
                                setDraftProfile(nextProfile);
                                await updateProfile(nextProfile);
                                showToast('QR Code removido do convite.');
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC0] bg-white px-3.5 py-2 text-xs text-[#7D2D2D] hover:bg-[#FBEFEF] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remover QR Code</span>
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-[#7B6958]">
                          Ao selecionar a imagem do QR Code do seu banco, ela já é salva e exibida automaticamente na Lista de Presentes do convite.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs text-[#5B4636] mb-1">Tipo da Chave</label>
                        <select
                          value={draftProfile.pixKeyType}
                          onChange={(e) =>
                            setDraftProfile({
                              ...draftProfile,
                              pixKeyType: e.target.value as PixKeyType,
                            })
                          }
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                        >
                          <option value="cpf">CPF</option>
                          <option value="email">E-mail</option>
                          <option value="phone">Telefone</option>
                          <option value="random">Chave Aleatória</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#5B4636] mb-1">Chave PIX</label>
                        <input
                          type="text"
                          value={draftProfile.pixKey}
                          onChange={(e) =>
                            setDraftProfile({ ...draftProfile, pixKey: e.target.value })
                          }
                          placeholder="Digite sua chave PIX"
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#5B4636] mb-1">Nome do Titular</label>
                        <input
                          type="text"
                          value={draftProfile.pixAccountName}
                          onChange={(e) =>
                            setDraftProfile({ ...draftProfile, pixAccountName: e.target.value })
                          }
                          placeholder="Nome completo da conta"
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#5B4636] mb-1">Banco</label>
                        <input
                          type="text"
                          value={draftProfile.pixBankName}
                          onChange={(e) =>
                            setDraftProfile({ ...draftProfile, pixBankName: e.target.value })
                          }
                          placeholder="Ex: Banco Inter, Nubank..."
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F2ECE1]">
                      <div>
                        <label className="block text-xs text-[#5B4636] mb-1">
                          Link Externo de Cartão (opcional https://)
                        </label>
                        <input
                          type="url"
                          value={draftProfile.creditCardPaymentLink}
                          onChange={(e) =>
                            setDraftProfile({
                              ...draftProfile,
                              creditCardPaymentLink: e.target.value,
                            })
                          }
                          placeholder="https://link.mercadopago.com.br/..."
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#5B4636] mb-1">Máx. Parcelas</label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={draftProfile.creditCardMaxInstallments}
                          onChange={(e) =>
                            setDraftProfile({
                              ...draftProfile,
                              creditCardMaxInstallments: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="submit"
                          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2E1E16] text-white py-2.5 px-4 text-sm font-medium hover:bg-[#463126] transition-colors cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          <span>Salvar e Atualizar Convite</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Novo Presente com Upload de Imagem */}
                  <form
                    onSubmit={handleCreateGift}
                    className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#2E1E16]">
                      Adicionar Novo Presente (com Anexo de Imagem ou Link)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={giftTitle}
                        onChange={(e) => setGiftTitle(e.target.value)}
                        placeholder="Nome do presente *"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                      <input
                        type="number"
                        required
                        min={1}
                        max={100000}
                        value={giftPrice}
                        onChange={(e) => setGiftPrice(Number(e.target.value))}
                        placeholder="Valor (R$)"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                      <select
                        value={giftCategory}
                        onChange={(e) => setGiftCategory(e.target.value as GiftCategory)}
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      >
                        <option value="honeymoon">Lua de Mel</option>
                        <option value="home">Casa Nova</option>
                        <option value="experiences">Experiências</option>
                        <option value="fun">Festa &amp; Diversão</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={giftDesc}
                        onChange={(e) => setGiftDesc(e.target.value)}
                        placeholder="Descrição carinhosa do presente"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                      <input
                        type="url"
                        value={giftPaymentLink}
                        onChange={(e) => setGiftPaymentLink(e.target.value)}
                        placeholder="Link de pagamento cartão específico (opcional)"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#EFE8DC] cursor-pointer">
                        <ImagePlus className="w-4 h-4 text-[#8B6E4E]" />
                        <span>{uploadingImage ? 'Comprimindo...' : 'Anexar Imagem do Dispositivo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileAttach(e, (url) => setGiftImageUrl(url))}
                          className="sr-only"
                        />
                      </label>
                      <input
                        type="text"
                        value={giftImageUrl.startsWith('data:') ? 'Imagem anexada com sucesso!' : giftImageUrl}
                        onChange={(e) => setGiftImageUrl(e.target.value)}
                        placeholder="Ou cole link https:// ou deixe photo:tableware"
                        className="flex-1 min-w-[200px] rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-white px-5 py-2 text-xs font-medium cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Adicionar Presente</span>
                      </button>
                    </div>
                  </form>

                  {/* Lista atual de presentes */}
                  <div className="bg-white border border-[#E6DFD3] rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-sm text-[#2E1E16]">
                      <strong>{giftItems.length}</strong> presente(s) na lista atual
                    </p>
                    <button
                      type="button"
                      disabled={syncingGifts}
                      onClick={async () => {
                        setSyncingGifts(true);
                        try {
                          const count = await syncGiftListToCloud();
                          showToast(`${count} presentes sincronizados na nuvem!`);
                        } finally {
                          setSyncingGifts(false);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C5A059] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#F3ECE0] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      <Gift className="w-3.5 h-3.5 text-[#8B6E4E]" />
                      <span>
                        {syncingGifts ? 'Sincronizando...' : 'Sincronizar Presentes na Nuvem'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {giftItems.map((gift) => (
                      <div
                        key={gift.id}
                        className="bg-white border border-[#E6DFD3] rounded-xl p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-[#2E1E16] truncate">{gift.title}</p>
                          <p className="text-xs text-[#7B6958] tabular-nums">
                            {gift.price.toLocaleString('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                            })}{' '}
                            · Recebido:{' '}
                            {getRealGiftReceived(gift.id).toLocaleString('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                            })}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteGift(gift.id)}
                          aria-label={`Remover ${gift.title}`}
                          className="p-2 text-[#7D2D2D] hover:bg-[#FBEFEF] rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'guests' && (
                <div className="space-y-6">
                  {/* Resumo e Sincronização da Planilha */}
                  <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#8B6E4E]">
                        Lista Oficial por Família (Representante R)
                      </p>
                      <p className="text-sm text-[#2E1E16]">
                        <strong>{guests.length}</strong> família(s) ·{' '}
                        <strong>{totalListedGuests}</strong> convidado(s) no total ·{' '}
                        <strong>{confirmedAdults}</strong> confirmado(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={syncingGuests}
                      onClick={async () => {
                        setSyncingGuests(true);
                        try {
                          const count = await syncFamilyListToCloud();
                          showToast(`${count} famílias sincronizadas na nuvem!`);
                        } finally {
                          setSyncingGuests(false);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C5A059] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#F3ECE0] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      <Users className="w-3.5 h-3.5 text-[#8B6E4E]" />
                      <span>
                        {syncingGuests ? 'Sincronizando...' : 'Sincronizar Planilha na Nuvem'}
                      </span>
                    </button>
                  </div>

                  <form
                    onSubmit={handleCreateGuest}
                    className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#2E1E16]">
                      Adicionar Convidado ou Família
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Representante da família (R)"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={guestCode}
                        onChange={(e) => setGuestCode(e.target.value)}
                        placeholder="Código (ex: FAM-99)"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm uppercase"
                      />
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={guestMax}
                        onChange={(e) => setGuestMax(Number(e.target.value))}
                        placeholder="Máx. pessoas"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <input
                        type="text"
                        value={guestMembersRaw}
                        onChange={(e) => setGuestMembersRaw(e.target.value)}
                        placeholder="Integrantes separados por vírgula (ex: João Silva, Maria Souza)"
                        className="flex-1 min-w-[240px] rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-white px-5 py-2 text-xs font-medium cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Adicionar</span>
                      </button>
                    </div>
                  </form>

                  {/* Filtros da lista */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={guestSearch}
                      onChange={(e) => setGuestSearch(e.target.value)}
                      placeholder="Buscar por representante (R), integrante ou FAM-01..."
                      className="flex-1 rounded-xl border border-[#D8CFC0] bg-white px-4 py-2 text-sm"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'all', label: 'Todos' },
                          { id: 'pending', label: 'Pendentes' },
                          { id: 'confirmed', label: 'Confirmados' },
                          { id: 'declined', label: 'Recusados' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setGuestFilter(opt.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                            guestFilter === opt.id
                              ? 'bg-[#2E1E16] text-white'
                              : 'bg-white border border-[#E6DFD3] text-[#5B4636]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {filteredAdminGuests.map((g) => (
                      <div
                        key={g.id}
                        className="bg-white border border-[#E6DFD3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="font-medium text-sm text-[#2E1E16]">
                            {g.invitationCode ? (
                              <span className="font-mono text-xs text-[#8B6E4E] mr-2">
                                {g.invitationCode}
                              </span>
                            ) : null}
                            {g.name}{' '}
                            <span className="text-xs font-normal text-[#8B6E4E]">
                              (Representante)
                            </span>
                          </p>
                          {g.allowedMembers && g.allowedMembers.length > 0 && (
                            <p className="text-xs text-[#5B4636]">
                              Integrantes: {g.allowedMembers.join(', ')}
                            </p>
                          )}
                          <p className="text-xs text-[#7B6958]">
                            Status:{' '}
                            <strong>
                              {g.status === 'confirmed'
                                ? 'Confirmado'
                                : g.status === 'declined'
                                ? 'Recusado'
                                : 'Pendente'}
                            </strong>{' '}
                            · Limite: {g.maxGuests} pessoa(s)
                            {g.status === 'confirmed'
                              ? ` · Confirmados: ${g.adultsCount + (g.childrenCount || 0)}`
                              : ''}
                          </p>
                          {g.dietaryRestrictions && (
                            <p className="text-xs text-[#8B6E4E]">
                              Restrição: {g.dietaryRestrictions}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteGuest(g.id)}
                          aria-label={`Excluir ${g.name}`}
                          className="p-2 text-[#7D2D2D] hover:bg-[#FBEFEF] rounded-lg self-start sm:self-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="bg-white border border-[#E6DFD3] rounded-xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-sm text-[#2E1E16]">{msg.guestName}</p>
                          <p className="text-sm text-[#5B4636] mt-1">{msg.content}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              updateMessage({ ...msg, isPinned: !msg.isPinned })
                            }
                            className="px-3 py-1 rounded-lg border border-[#D8CFC0] text-xs cursor-pointer"
                          >
                            {msg.isPinned ? 'Desafixar' : 'Fixar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMessage(msg.id)}
                            className="p-1.5 text-[#7D2D2D] hover:bg-[#FBEFEF] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={replyDrafts[msg.id] ?? msg.replyFromCouple ?? ''}
                          onChange={(e) =>
                            setReplyDrafts({ ...replyDrafts, [msg.id]: e.target.value })
                          }
                          placeholder="Escrever resposta dos noivos..."
                          className="flex-1 rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await updateMessage({
                              ...msg,
                              replyFromCouple:
                                replyDrafts[msg.id] ?? msg.replyFromCouple ?? '',
                            });
                            showToast('Resposta salva!');
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#2E1E16] text-white px-3 py-1.5 text-xs cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Responder</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'settings' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4"
                >
                  <h3 className="font-serif text-xl font-semibold text-[#2E1E16]">
                    Dados Principais do Convite
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Noiva(o) 1</label>
                      <input
                        type="text"
                        value={draftProfile.partner1}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, partner1: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Noiva(o) 2</label>
                      <input
                        type="text"
                        value={draftProfile.partner2}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, partner2: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Data &amp; Hora</label>
                      <input
                        type="datetime-local"
                        value={draftProfile.weddingDate}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, weddingDate: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Local da Cerimônia</label>
                      <input
                        type="text"
                        value={draftProfile.ceremonyVenue}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, ceremonyVenue: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Endereço</label>
                      <input
                        type="text"
                        value={draftProfile.ceremonyAddress}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, ceremonyAddress: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Música (Título)</label>
                      <input
                        type="text"
                        value={draftProfile.musicTitle}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, musicTitle: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Artista</label>
                      <input
                        type="text"
                        value={draftProfile.musicArtist}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, musicArtist: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Link YouTube</label>
                      <input
                        type="url"
                        value={draftProfile.musicUrl}
                        onChange={(e) => {
                          const nextUrl = e.target.value;
                          setDraftProfile({ ...draftProfile, musicUrl: nextUrl });
                          const parsed = parseYoutubeMusicUrl(nextUrl);
                          setMusicStartInput(formatSecondsToTime(parsed.startSeconds));
                          setMusicEndInput(formatSecondsToTime(parsed.endSeconds));
                        }}
                        placeholder="Cole o link do YouTube ou deixe vazio para sem música"
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {/* Cortar trecho ou desativar música */}
                  <div className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#2E1E16]">
                          Cortar Trecho da Música
                        </p>
                        <p className="text-[11px] text-[#7B6958]">
                          Defina o segundo ou minuto em que a música começa e onde deseja cortar (ex: 00:45 até 02:15).
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const cleaned = applyYoutubeTrimToUrl(draftProfile.musicUrl);
                            setDraftProfile({ ...draftProfile, musicUrl: cleaned });
                            setMusicStartInput('');
                            setMusicEndInput('');
                            setPreviewMusicTrim(false);
                          }}
                          className="rounded-full border border-[#D8CFC0] bg-white px-3 py-1 text-[11px] font-medium text-[#5B4636] hover:bg-[#F5EFE6] cursor-pointer"
                        >
                          Limpar corte
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftProfile({ ...draftProfile, musicUrl: '' });
                            setMusicStartInput('');
                            setMusicEndInput('');
                            setPreviewMusicTrim(false);
                          }}
                          className="rounded-full border border-[#E6CFCB] bg-white px-3 py-1 text-[11px] font-medium text-[#8B3A3A] hover:bg-[#FAF0EE] cursor-pointer"
                        >
                          Sem música no convite
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <div>
                        <label className="block text-[11px] text-[#5B4636] mb-1">
                          Começar em (mm:ss ou seg)
                        </label>
                        <input
                          type="text"
                          value={musicStartInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMusicStartInput(val);
                            const startSec = parseTimeToken(val);
                            const endSec = parseTimeToken(musicEndInput);
                            setDraftProfile({
                              ...draftProfile,
                              musicUrl: applyYoutubeTrimToUrl(
                                draftProfile.musicUrl,
                                startSec,
                                endSec
                              ),
                            });
                          }}
                          placeholder="Ex: 00:45 ou 45"
                          className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5B4636] mb-1">
                          Parar / Cortar em (mm:ss ou seg)
                        </label>
                        <input
                          type="text"
                          value={musicEndInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMusicEndInput(val);
                            const startSec = parseTimeToken(musicStartInput);
                            const endSec = parseTimeToken(val);
                            setDraftProfile({
                              ...draftProfile,
                              musicUrl: applyYoutubeTrimToUrl(
                                draftProfile.musicUrl,
                                startSec,
                                endSec
                              ),
                            });
                          }}
                          placeholder="Ex: 02:15 (opcional)"
                          className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <button
                          type="button"
                          disabled={!parseYoutubeMusicUrl(draftProfile.musicUrl).embedUrl}
                          onClick={() => setPreviewMusicTrim((prev) => !prev)}
                          className="w-full rounded-xl border border-[#8B6E4E] bg-white px-3 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#F5EFE6] disabled:opacity-45 cursor-pointer"
                        >
                          {previewMusicTrim ? 'Parar prévia do corte' : 'Ouvir prévia do corte'}
                        </button>
                      </div>
                    </div>

                    {previewMusicTrim && parseYoutubeMusicUrl(draftProfile.musicUrl).embedUrl && (
                      <div className="pt-2">
                        <iframe
                          key={parseYoutubeMusicUrl(draftProfile.musicUrl).embedUrl || 'preview'}
                          className="w-full h-44 rounded-xl border border-[#D8CFC0]"
                          src={parseYoutubeMusicUrl(draftProfile.musicUrl).embedUrl || ''}
                          title="Prévia do corte da música"
                          allow="autoplay; encrypted-media"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-white px-6 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar Alterações</span>
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>

      {/* Modal de Comprovante Gerado pelo Sistema */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-[60] bg-[#2E1E16]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#DFD4C2] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setSelectedReceipt(null)}
              aria-label="Fechar comprovante"
              className="absolute right-4 top-4 w-8 h-8 rounded-full border border-[#E6DFD3] text-[#5B4636] hover:text-[#2E1E16] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center border-b border-[#EFE8DC] pb-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#8B6E4E]">
                Comprovante de Presente · {profile.partner1} &amp; {profile.partner2}
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#2E1E16] mt-1">
                Recibo Oficial do Sistema
              </h3>
              <p className="font-mono text-xs text-[#5B4636] mt-1">
                {selectedReceipt.authCode || selectedReceipt.id}
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#7B6958]">Status</span>
                <span className="font-medium text-[#2F5233]">Confirmado</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#7B6958]">Data e Hora</span>
                <span className="text-[#2E1E16] tabular-nums">
                  {new Date(selectedReceipt.createdAt).toLocaleString('pt-BR')}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#7B6958]">Convidado</span>
                <span className="font-medium text-[#2E1E16] text-right">
                  {selectedReceipt.donorName}
                </span>
              </div>
              {selectedReceipt.donorEmail && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#7B6958]">E-mail</span>
                  <span className="text-[#2E1E16] text-right">{selectedReceipt.donorEmail}</span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-[#7B6958]">Presente</span>
                <span className="font-medium text-[#2E1E16] text-right">
                  {selectedReceipt.giftTitle}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#7B6958]">Forma de Pagamento</span>
                <span className="text-[#2E1E16] text-right">
                  {selectedReceipt.paymentMethod === 'PIX'
                    ? `PIX (${profile.pixBankName})`
                    : `${selectedReceipt.cardBrand || 'Cartão'} (${
                        selectedReceipt.installments || 1
                      }x)`}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-3 border-t border-[#EFE8DC]">
                <span className="font-medium text-[#2E1E16]">Valor Total</span>
                <span className="font-serif text-xl font-semibold text-[#2E1E16] tabular-nums">
                  {selectedReceipt.amount.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </span>
              </div>
              {selectedReceipt.donorMessage && (
                <div className="bg-[#FAF7F2] border border-[#E6DFD3] rounded-xl p-3 text-xs text-[#5B4636]">
                  <p className="uppercase tracking-[0.12em] text-[#8B6E4E] mb-1">Mensagem</p>
                  <p>{selectedReceipt.donorMessage}</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#D8CFC0] py-2.5 text-xs font-medium text-[#2E1E16] hover:bg-[#FAF7F2] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir / PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="flex-1 rounded-full bg-[#2E1E16] text-white py-2.5 text-xs font-medium cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
