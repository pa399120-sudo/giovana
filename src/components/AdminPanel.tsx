import React, { useState } from 'react';
import {
  Check,
  Gift,
  Heart,
  ImagePlus,
  Lock,
  MessageSquare,
  Plus,
  QrCode,
  Save,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { GiftCategory, GiftItem, Guest, PixKeyType } from '../types/wedding';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { AUTHORITATIVE_PIX_CONFIG } from '../utils/pix';

interface AdminPanelProps {
  onClose: () => void;
}

type AdminTab = 'overview' | 'gifts' | 'guests' | 'messages' | 'settings';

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
  const [giftImageUrl, setGiftImageUrl] = useState('svg:honeymoon');
  const [giftPaymentLink, setGiftPaymentLink] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Guest form state
  const [guestName, setGuestName] = useState('');
  const [guestCode, setGuestCode] = useState('');
  const [guestMembersRaw, setGuestMembersRaw] = useState('');
  const [guestMax, setGuestMax] = useState(2);

  // Profile draft state
  const [draftProfile, setDraftProfile] = useState(profile);

  // Message reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const showToast = (msg: string) => {
    setSaveFeedback(msg);
    setTimeout(() => setSaveFeedback(''), 3000);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === (profile.adminPin || '2026')) {
      setIsUnlocked(true);
      setDraftProfile(profile);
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
      imageUrl: giftImageUrl.trim() || 'svg:honeymoon',
      paymentLink: giftPaymentLink.trim(),
      totalReceived: 0,
    };
    await upsertGift(newGift);
    setGiftTitle('');
    setGiftDesc('');
    setGiftPrice(200);
    setGiftImageUrl('svg:honeymoon');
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

  const totalGiftValue = transactions.reduce((acc, t) => acc + (t.amount || 0), 0);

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
                      onClick={async () => {
                        await resetPixToOfficialInter();
                        setDraftProfile((prev) => ({ ...prev, ...AUTHORITATIVE_PIX_CONFIG }));
                        showToast('PIX sincronizado com Banco Inter oficial!');
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#FAF7F2] cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-4 h-4 text-[#8B6E4E]" />
                      <span>Restaurar QR Code Banco Inter</span>
                    </button>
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
                        placeholder="Ou cole link https:// ou deixe svg:honeymoon"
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
                            {(gift.totalReceived || 0).toLocaleString('pt-BR', {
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

                  {/* Transações */}
                  <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-3">
                    <h3 className="font-serif text-xl font-semibold text-[#2E1E16]">
                      Comprovantes &amp; Contribuições ({transactions.length})
                    </h3>
                    <div className="space-y-2">
                      {transactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5 border-b border-[#F2ECE1] last:border-0 text-sm"
                        >
                          <div>
                            <p className="font-medium text-[#2E1E16]">
                              {tx.donorName} · <span className="text-[#8B6E4E]">{tx.giftTitle}</span>
                            </p>
                            {tx.donorMessage && (
                              <p className="text-xs text-[#5B4636]">"{tx.donorMessage}"</p>
                            )}
                          </div>
                          <div className="text-right tabular-nums">
                            <p className="font-semibold text-[#2E1E16]">
                              {tx.amount.toLocaleString('pt-BR', {
                                style: 'currency',
                                currency: 'BRL',
                              })}
                            </p>
                            <p className="text-xs text-[#7B6958]">
                              {tx.paymentMethod === 'PIX'
                                ? 'PIX'
                                : `Cartão (${tx.installments || 1}x)`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'guests' && (
                <div className="space-y-6">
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
                        placeholder="Nome do convite (ex: João & Maria)"
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={guestCode}
                        onChange={(e) => setGuestCode(e.target.value)}
                        placeholder="Código (ex: JOAO-MARIA)"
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
                        placeholder="Nomes nominais separados por vírgula (ex: João Silva, Maria Souza)"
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

                  <div className="space-y-3">
                    {guests.map((g) => (
                      <div
                        key={g.id}
                        className="bg-white border border-[#E6DFD3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-medium text-sm text-[#2E1E16]">{g.name}</p>
                          <p className="text-xs text-[#7B6958]">
                            Status:{' '}
                            <strong>
                              {g.status === 'confirmed'
                                ? 'Confirmado'
                                : g.status === 'declined'
                                ? 'Recusado'
                                : 'Pendente'}
                            </strong>{' '}
                            · Código: {g.invitationCode || 'Livre'} · Pessoas:{' '}
                            {g.adultsCount + (g.childrenCount || 0)}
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
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, musicUrl: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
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
    </div>
  );
};
