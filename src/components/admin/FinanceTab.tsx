import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode';
import { useWedding } from '../../context/WeddingContext';
import { GiftItem } from '../../types/wedding';
import {
  validatePixKey,
  generatePixPayload,
  isValidHttpsUrl,
  PixKeyType,
} from '../../utils/paymentUtils';
import { ImageAttachmentField } from '../common/ImageAttachmentField';
import {
  DollarSign,
  CreditCard,
  Gift,
  PieChart,
  CheckCircle2,
  Plus,
  Trash2,
  Edit3,
  QrCode,
  X,
  ShieldCheck,
  Smartphone,
  ExternalLink,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

export const FinanceTab: React.FC = () => {
  const {
    totalGiftAmount,
    transactions,
    giftItems,
    addGiftItem,
    updateGiftItem,
    deleteGiftItem,
    profile,
    updateProfile,
    publishSite,
    isPublishing,
    budgetItems,
    addBudgetItem,
    deleteBudgetItem,
  } = useWedding();

  const [activeSubTab, setActiveSubTab] = useState<'extract' | 'catalog' | 'payment_config' | 'budget'>('extract');
  const [extractFilter, setExtractFilter] = useState<'all' | 'pix' | 'card'>('all');

  // Payment Config form state (PIX & Credit Card)
  const [pixKeyType, setPixKeyType] = useState<PixKeyType>(profile.pixKeyType || 'email');
  const [pixKey, setPixKey] = useState(profile.pixKey || '');
  const [pixAccountName, setPixAccountName] = useState(profile.pixAccountName || '');
  const [pixBankName, setPixBankName] = useState(profile.pixBankName || '');
  const [creditCardEnabled, setCreditCardEnabled] = useState(profile.creditCardEnabled ?? true);
  const [creditCardMaxInstallments, setCreditCardMaxInstallments] = useState(profile.creditCardMaxInstallments ?? 12);
  const [creditCardPaymentLink, setCreditCardPaymentLink] = useState(profile.creditCardPaymentLink || '');
  const [creditCardProviderName, setCreditCardProviderName] = useState(profile.creditCardProviderName || 'Mercado Pago');
  const [paymentConfigSaved, setPaymentConfigSaved] = useState(false);
  const [paymentConfigError, setPaymentConfigError] = useState<string | null>(null);
  const [isSavingPayment, setIsSavingPayment] = useState(false);
  const [previewQrDataUrl, setPreviewQrDataUrl] = useState<string>('');

  // Sync with profile when updated externally
  useEffect(() => {
    setPixKeyType(profile.pixKeyType || 'email');
    setPixKey(profile.pixKey || '');
    setPixAccountName(profile.pixAccountName || '');
    setPixBankName(profile.pixBankName || '');
    if (profile.creditCardEnabled !== undefined) setCreditCardEnabled(profile.creditCardEnabled);
    if (profile.creditCardMaxInstallments !== undefined) setCreditCardMaxInstallments(profile.creditCardMaxInstallments);
    if (profile.creditCardPaymentLink !== undefined) setCreditCardPaymentLink(profile.creditCardPaymentLink);
    if (profile.creditCardProviderName !== undefined) setCreditCardProviderName(profile.creditCardProviderName);
  }, [profile]);

  const pixValidation = useMemo(() => validatePixKey(pixKey, pixKeyType), [pixKey, pixKeyType]);

  // Live Scannable PIX Test QR Code (R$ 50,00)
  useEffect(() => {
    if (activeSubTab !== 'payment_config' || !pixValidation.valid) {
      setPreviewQrDataUrl('');
      return;
    }
    const samplePayload = generatePixPayload({
      pixKey: pixValidation.normalized,
      pixKeyType,
      recipientName: pixAccountName || `${profile.partner1} ${profile.partner2}`,
      recipientCity: 'SAO PAULO',
      amount: 50,
      txId: 'TESTEPIX',
    });
    if (!samplePayload) {
      setPreviewQrDataUrl('');
      return;
    }
    QRCode.toDataURL(samplePayload, {
      width: 240,
      margin: 1,
      color: { dark: '#3A1C24', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setPreviewQrDataUrl(url))
      .catch(() => setPreviewQrDataUrl(''));
  }, [activeSubTab, pixValidation, pixKeyType, pixAccountName, profile.partner1, profile.partner2]);

  // New / Edit Gift form state
  const [isAddGiftOpen, setIsAddGiftOpen] = useState(false);
  const [editingGift, setEditingGift] = useState<GiftItem | null>(null);
  const [giftFormTitle, setGiftFormTitle] = useState('');
  const [giftFormDesc, setGiftFormDesc] = useState('');
  const [giftFormPrice, setGiftFormPrice] = useState(250);
  const [giftFormCat, setGiftFormCat] = useState<'honeymoon' | 'home' | 'experiences' | 'fun'>('honeymoon');
  const [giftFormImage, setGiftFormImage] = useState('/assets/images/wedding_honeymoon_gift_1790250430010.jpg');
  const [giftFormPaymentLink, setGiftFormPaymentLink] = useState('');
  const [giftFormError, setGiftFormError] = useState<string | null>(null);
  const [confirmDeleteGiftId, setConfirmDeleteGiftId] = useState<string | null>(null);

  // New Budget form state
  const [isAddBudgetOpen, setIsAddBudgetOpen] = useState(false);
  const [newBudgetCategory, setNewBudgetCategory] = useState('');
  const [newBudgetVendor, setNewBudgetVendor] = useState('');
  const [newBudgetEstimated] = useState(5000);
  const [newBudgetActual, setNewBudgetActual] = useState(5000);
  const [newBudgetPaid, setNewBudgetPaid] = useState(2500);

  const handleSavePaymentConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentConfigError(null);

    if (!pixValidation.valid) {
      setPaymentConfigError(pixValidation.error || 'Chave PIX inválida.');
      return;
    }
    if (!pixAccountName.trim() || pixAccountName.trim().length < 2) {
      setPaymentConfigError('Informe o nome completo do titular da conta PIX.');
      return;
    }
    if (!pixBankName.trim()) {
      setPaymentConfigError('Informe o banco da conta PIX.');
      return;
    }
    if (creditCardPaymentLink.trim() && !isValidHttpsUrl(creditCardPaymentLink.trim())) {
      setPaymentConfigError('O link de pagamento no cartão deve ser uma URL segura iniciando com https://');
      return;
    }

    setIsSavingPayment(true);
    const payload = {
      pixKeyType,
      pixKey: pixValidation.normalized,
      pixAccountName: pixAccountName.trim(),
      pixBankName: pixBankName.trim(),
      creditCardEnabled,
      creditCardMaxInstallments,
      creditCardPaymentLink: creditCardPaymentLink.trim(),
      creditCardProviderName: creditCardProviderName.trim(),
    };
    await updateProfile(payload);
    await publishSite(payload, { showModal: false });
    setIsSavingPayment(false);
    setPaymentConfigSaved(true);
    setTimeout(() => setPaymentConfigSaved(false), 4500);
  };

  const openCreateGiftModal = () => {
    setEditingGift(null);
    setGiftFormTitle('');
    setGiftFormDesc('');
    setGiftFormPrice(250);
    setGiftFormCat('honeymoon');
    setGiftFormImage('/assets/images/wedding_honeymoon_gift_1790250430010.jpg');
    setGiftFormPaymentLink('');
    setGiftFormError(null);
    setIsAddGiftOpen(true);
  };

  const openEditGiftModal = (item: GiftItem) => {
    setEditingGift(item);
    setGiftFormTitle(item.title);
    setGiftFormDesc(item.description);
    setGiftFormPrice(item.price);
    setGiftFormCat(item.category);
    setGiftFormImage(item.imageUrl);
    setGiftFormPaymentLink(item.paymentLink || '');
    setGiftFormError(null);
    setIsAddGiftOpen(true);
  };

  const handleSaveGift = (e: React.FormEvent) => {
    e.preventDefault();
    setGiftFormError(null);

    if (!giftFormTitle.trim() || giftFormTitle.trim().length < 2) {
      setGiftFormError('Informe o título do presente.');
      return;
    }
    if (!Number.isFinite(giftFormPrice) || giftFormPrice < 1 || giftFormPrice > 100000) {
      setGiftFormError('O valor da cota deve ser entre R$ 1,00 e R$ 100.000,00.');
      return;
    }
    if (giftFormPaymentLink.trim() && !isValidHttpsUrl(giftFormPaymentLink.trim())) {
      setGiftFormError('O link de pagamento específico deve começar com https://');
      return;
    }

    const cleanLink = giftFormPaymentLink.trim() || undefined;

    if (editingGift) {
      updateGiftItem(editingGift.id, {
        title: giftFormTitle.trim(),
        description: giftFormDesc.trim(),
        price: Number(giftFormPrice.toFixed(2)),
        category: giftFormCat,
        imageUrl: giftFormImage.trim() || '/assets/images/wedding_honeymoon_gift_1790250430010.jpg',
        paymentLink: cleanLink,
      });
    } else {
      addGiftItem({
        title: giftFormTitle.trim(),
        description: giftFormDesc.trim(),
        price: Number(giftFormPrice.toFixed(2)),
        category: giftFormCat,
        imageUrl: giftFormImage.trim() || '/assets/images/wedding_honeymoon_gift_1790250430010.jpg',
        isPopular: false,
        paymentLink: cleanLink,
      });
    }

    setIsAddGiftOpen(false);
    setEditingGift(null);
  };

  const handleCreateBudgetItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBudgetCategory.trim() || !newBudgetVendor.trim()) return;

    addBudgetItem({
      category: newBudgetCategory.trim(),
      vendorName: newBudgetVendor.trim(),
      estimatedCost: newBudgetEstimated,
      actualCost: newBudgetActual,
      paidAmount: newBudgetPaid,
      status: newBudgetPaid >= newBudgetActual ? 'paid' : 'contracted',
    });

    setIsAddBudgetOpen(false);
    setNewBudgetCategory('');
    setNewBudgetVendor('');
  };

  const totalBudgetEstimated = budgetItems.reduce((sum, b) => sum + b.estimatedCost, 0);
  const totalBudgetActual = budgetItems.reduce((sum, b) => sum + b.actualCost, 0);
  const totalBudgetPaid = budgetItems.reduce((sum, b) => sum + b.paidAmount, 0);
  const totalBudgetPending = totalBudgetActual - totalBudgetPaid;

  return (
    <div className="space-y-6">
      {/* Wallet KPI Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-[#4A1521] to-[#2B1319] text-white p-6 rounded-2xl shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[#C5A059] font-semibold">
                Saldo Acumulado em Presentes
              </span>
              <DollarSign className="w-5 h-5 text-[#C5A059]" />
            </div>
            <p className="font-serif text-3xl font-bold mt-2 tabular-nums text-white">
              R$ {totalGiftAmount.toFixed(2).replace('.', ',')}
            </p>
          </div>
          <p className="text-[11px] text-rose-200/80 mt-4">
            Conta PIX: {profile.pixBankName}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#FCE4EC] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">
                Total de Presentes
              </span>
              <Gift className="w-5 h-5 text-[#D87093]" />
            </div>
            <p className="font-serif text-3xl font-bold mt-2 tabular-nums text-[#3A1C24]">
              {transactions.length}{' '}
              <span className="text-xs font-sans font-normal text-gray-400">cotas recebidas</span>
            </p>
          </div>
          <p className="text-[11px] text-gray-400 mt-4">
            Média de R$ {(totalGiftAmount / (transactions.length || 1)).toFixed(2).replace('.', ',')} por doador
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#FCE4EC] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">
                Chave PIX Ativa
              </span>
              <QrCode className="w-5 h-5 text-[#C5A059]" />
            </div>
            <p className="font-mono text-xs font-bold mt-2 text-[#4A1521] truncate">
              {profile.pixKey || 'Não configurada'}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between text-[11px]">
            <span className="text-gray-500 truncate max-w-[160px]">{profile.pixAccountName}</span>
            <button
              onClick={() => setActiveSubTab('payment_config')}
              className="text-[#D87093] font-semibold hover:underline cursor-pointer"
            >
              Configurar
            </button>
          </div>
        </div>
      </div>

      {/* Sub Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white rounded-2xl border border-[#FCE4EC] shadow-xs">
        <button
          onClick={() => setActiveSubTab('extract')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeSubTab === 'extract'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Extrato de Presentes</span>
        </button>

        <button
          onClick={() => setActiveSubTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeSubTab === 'catalog'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>Catálogo de Presentes ({giftItems.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('budget')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeSubTab === 'budget'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <PieChart className="w-4 h-4" />
          <span>Custos & Orçamento</span>
        </button>

        <button
          onClick={() => setActiveSubTab('payment_config')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeSubTab === 'payment_config'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Configurar PIX & Cartão</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* 1. EXTRATO FINANCEIRO (PIX & CARTÃO)                     */}
      {/* ======================================================== */}
      {activeSubTab === 'extract' && (
        <div className="bg-white rounded-2xl border border-[#FCE4EC] overflow-hidden shadow-xs">
          <div className="p-4 bg-[#FFF9FA] border-b border-pink-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                Histórico de Presentes & Entradas
              </h3>
              <p className="text-[11px] text-gray-500">
                Acompanhe em tempo real todos os presentes registrados via PIX e Cartão
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-pink-100 text-xs">
              <button
                onClick={() => setExtractFilter('all')}
                className={`px-3 py-1 rounded-lg font-medium transition cursor-pointer ${
                  extractFilter === 'all' ? 'bg-[#D87093] text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Todos ({transactions.length})
              </button>
              <button
                onClick={() => setExtractFilter('pix')}
                className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1 cursor-pointer ${
                  extractFilter === 'pix' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>PIX ({transactions.filter((t) => !t.paymentMethod || t.paymentMethod === 'PIX').length})</span>
              </button>
              <button
                onClick={() => setExtractFilter('card')}
                className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1 cursor-pointer ${
                  extractFilter === 'card' ? 'bg-blue-600 text-white' : 'text-blue-700 hover:bg-blue-50'
                }`}
              >
                <CreditCard className="w-3 h-3" />
                <span>Cartão ({transactions.filter((t) => t.paymentMethod === 'CREDIT_CARD').length})</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {transactions.length === 0 ? (
              <p className="p-8 text-center text-xs text-gray-400">Nenhum pagamento registrado ainda.</p>
            ) : (
              transactions
                .filter((tx) => {
                  if (extractFilter === 'pix') return !tx.paymentMethod || tx.paymentMethod === 'PIX';
                  if (extractFilter === 'card') return tx.paymentMethod === 'CREDIT_CARD';
                  return true;
                })
                .map((tx) => {
                  const isPix = !tx.paymentMethod || tx.paymentMethod === 'PIX';
                  return (
                    <div
                      key={tx.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FFF9FA] transition"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-xs text-gray-800">{tx.donorName}</span>
                          {isPix ? (
                            <span className="text-[10px] text-emerald-800 bg-emerald-50 font-semibold px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                              <Smartphone className="w-2.5 h-2.5" />
                              <span>PIX Instantâneo</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-blue-800 bg-blue-50 font-semibold px-2 py-0.5 rounded-full border border-blue-200 flex items-center gap-1">
                              <CreditCard className="w-2.5 h-2.5" />
                              <span>
                                {tx.cardBrand || 'Cartão'} ({tx.installments || 1}x)
                              </span>
                            </span>
                          )}
                          {tx.authCode && (
                            <span className="text-[9px] font-mono bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                              {tx.authCode}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 font-medium mt-0.5">{tx.giftTitle}</p>
                        {tx.donorMessage && (
                          <p className="text-xs text-gray-600 italic mt-1 bg-pink-50/50 p-2 rounded-lg border border-pink-100/50">
                            &quot;{tx.donorMessage}&quot;
                          </p>
                        )}
                        <p className="text-[10px] text-gray-400 mt-1">
                          {new Date(tx.createdAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-serif text-lg font-bold text-[#D87093] tabular-nums">
                          + R$ {tx.amount.toFixed(2).replace('.', ',')}
                        </span>
                        {!isPix && tx.installments && tx.installments > 1 && (
                          <p className="text-[10px] text-gray-400">
                            {tx.installments}x de R$ {(tx.installmentValue || tx.amount / tx.installments).toFixed(2).replace('.', ',')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. CATÁLOGO DE PRESENTES (CRUD SINCRONIZADO)            */}
      {/* ======================================================== */}
      {activeSubTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-[#3A1C24]">
              Cotas & Presentes Cadastrados
            </h3>
            <button
              onClick={openCreateGiftModal}
              className="px-4 py-2 bg-[#C5A059] hover:bg-[#b08e4d] text-white text-xs font-semibold rounded-xl transition shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Presente Virtual</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {giftItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#FCE4EC] overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="h-36 overflow-hidden bg-rose-50 relative">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        const fb = '/assets/images/wedding_honeymoon_gift_1790250430010.jpg';
                        if (!img.src.endsWith(fb)) img.src = fb;
                      }}
                    />
                    {item.paymentLink && (
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-blue-600/90 text-white text-[9px] font-bold rounded flex items-center gap-1">
                        <ExternalLink className="w-2.5 h-2.5" />
                        <span>Link Cartão Próprio</span>
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h4 className="font-serif font-bold text-sm text-[#3A1C24] line-clamp-1">{item.title}</h4>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                    <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] text-gray-400 uppercase font-semibold">Valor da Cota</span>
                      <span className="font-serif text-base font-bold text-[#4A1521]">
                        R$ {item.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-gray-50 text-xs">
                  <span className="text-[11px] text-[#D87093] font-medium">
                    Recebido: R$ {(item.totalReceived || 0).toFixed(2).replace('.', ',')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditGiftModal(item)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                      title="Editar presente"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteGiftId === item.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            deleteGiftItem(item.id);
                            setConfirmDeleteGiftId(null);
                          }}
                          className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteGiftId(null)}
                          className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteGiftId(item.id)}
                        className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                        title="Excluir presente"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ADD / EDIT GIFT MODAL */}
          {isAddGiftOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#FCE4EC] shadow-2xl p-6 relative">
                <button
                  onClick={() => setIsAddGiftOpen(false)}
                  className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <h3 className="font-serif text-2xl font-bold text-[#3A1C24] mb-4">
                  {editingGift ? 'Editar Presente Virtual' : 'Criar Novo Presente Virtual'}
                </h3>

                {giftFormError && (
                  <div className="mb-3 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{giftFormError}</span>
                  </div>
                )}

                <form onSubmit={handleSaveGift} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Título do Presente *</label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={giftFormTitle}
                      onChange={(e) => setGiftFormTitle(e.target.value)}
                      placeholder="Ex: Jantar Romântico na Lua de Mel"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Valor da Cota (R$) *</label>
                      <input
                        type="number"
                        min="1"
                        max="100000"
                        step="1"
                        required
                        value={giftFormPrice}
                        onChange={(e) => setGiftFormPrice(parseFloat(e.target.value) || 0)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Categoria</label>
                      <select
                        value={giftFormCat}
                        onChange={(e) => setGiftFormCat(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
                      >
                        <option value="honeymoon">Lua de Mel</option>
                        <option value="experiences">Experiências</option>
                        <option value="home">Casa Nova</option>
                        <option value="fun">Drinks & Diversão</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Descrição</label>
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={giftFormDesc}
                      onChange={(e) => setGiftFormDesc(e.target.value)}
                      placeholder="Descreva a cota para inspirar os convidados..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
                    />
                  </div>

                  <ImageAttachmentField
                    label="Foto do Presente"
                    value={giftFormImage}
                    onChange={setGiftFormImage}
                    fallbackSrc="/assets/images/wedding_honeymoon_gift_1790250430010.jpg"
                    placeholder="URL da foto do presente"
                    maxWidth={1000}
                    maxHeight={800}
                    maxChars={240000}
                    previewHeightClassName="h-32"
                  />

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Link de Pagamento no Cartão para este item (Opcional, HTTPS)
                    </label>
                    <input
                      type="url"
                      value={giftFormPaymentLink}
                      onChange={(e) => setGiftFormPaymentLink(e.target.value)}
                      placeholder="https://mpago.la/... ou https://pay.infinitepay.io/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 font-mono"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 bg-[#C5A059] hover:bg-[#b08e4d] text-white font-semibold rounded-xl transition shadow-md cursor-pointer"
                    >
                      {editingGift ? 'Salvar Alterações' : 'Salvar Presente na Lista'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. CONTROLE DE CUSTOS & ORÇAMENTO                         */}
      {/* ======================================================== */}
      {activeSubTab === 'budget' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
              <span className="text-[10px] uppercase font-bold text-gray-400">Orçamento Previsto</span>
              <p className="font-serif text-xl font-bold text-[#3A1C24] mt-1 tabular-nums">
                R$ {totalBudgetEstimated.toFixed(2).replace('.', ',')}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
              <span className="text-[10px] uppercase font-bold text-gray-400">Gasto Contratado Real</span>
              <p className="font-serif text-xl font-bold text-[#4A1521] mt-1 tabular-nums">
                R$ {totalBudgetActual.toFixed(2).replace('.', ',')}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
              <span className="text-[10px] uppercase font-bold text-gray-400">Total Já Pago</span>
              <p className="font-serif text-xl font-bold text-emerald-700 mt-1 tabular-nums">
                R$ {totalBudgetPaid.toFixed(2).replace('.', ',')}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
              <span className="text-[10px] uppercase font-bold text-gray-400">Saldo a Pagar</span>
              <p className="font-serif text-xl font-bold text-amber-600 mt-1 tabular-nums">
                R$ {totalBudgetPending.toFixed(2).replace('.', ',')}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-pink-100">
              <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                Planilha de Fornecedores & Gastos
              </h3>
              <button
                onClick={() => setIsAddBudgetOpen(true)}
                className="px-3.5 py-1.5 bg-[#D87093] hover:bg-[#c45a7e] text-white text-xs font-semibold rounded-xl transition flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Contrato</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF9FA] border-b border-pink-100 text-gray-500 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-3">Categoria</th>
                    <th className="py-3 px-3">Fornecedor</th>
                    <th className="py-3 px-3">Custo Real</th>
                    <th className="py-3 px-3">Já Pago</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {budgetItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FFF9FA]">
                      <td className="py-3 px-3 font-semibold text-gray-800">{item.category}</td>
                      <td className="py-3 px-3 text-gray-600">{item.vendorName}</td>
                      <td className="py-3 px-3 font-mono font-medium text-gray-800">
                        R$ {item.actualCost.toFixed(2).replace('.', ',')}
                      </td>
                      <td className="py-3 px-3 font-mono text-emerald-700">
                        R$ {item.paidAmount.toFixed(2).replace('.', ',')}
                      </td>
                      <td className="py-3 px-3">
                        {item.status === 'paid' ? (
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-semibold">
                            Quitado
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-semibold">
                            Em Pagamento
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => deleteBudgetItem(item.id)}
                          className="text-gray-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {isAddBudgetOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-md w-full border border-[#FCE4EC] shadow-2xl p-6 relative text-xs">
                <button
                  onClick={() => setIsAddBudgetOpen(false)}
                  className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <h3 className="font-serif text-2xl font-bold text-[#3A1C24] mb-4">
                  Cadastrar Novo Fornecedor
                </h3>

                <form onSubmit={handleCreateBudgetItem} className="space-y-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Categoria *</label>
                    <input
                      type="text"
                      required
                      value={newBudgetCategory}
                      onChange={(e) => setNewBudgetCategory(e.target.value)}
                      placeholder="Ex: Foto & Vídeo, Doces, DJ..."
                      className="w-full px-3 py-2 rounded-xl border border-pink-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Nome do Fornecedor / Empresa *</label>
                    <input
                      type="text"
                      required
                      value={newBudgetVendor}
                      onChange={(e) => setNewBudgetVendor(e.target.value)}
                      placeholder="Ex: Studio Fotográfico"
                      className="w-full px-3 py-2 rounded-xl border border-pink-200"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Valor Contratado (R$)</label>
                      <input
                        type="number"
                        value={newBudgetActual}
                        onChange={(e) => setNewBudgetActual(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-pink-200"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Já Pago (R$)</label>
                      <input
                        type="number"
                        value={newBudgetPaid}
                        onChange={(e) => setNewBudgetPaid(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-pink-200"
                      />
                    </div>
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 bg-[#D87093] hover:bg-[#c45a7e] text-white font-semibold rounded-xl cursor-pointer"
                    >
                      Salvar no Orçamento
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. CONFIGURAÇÃO DE PAGAMENTO (PIX & CARTÃO SEGURO)       */}
      {/* ======================================================== */}
      {activeSubTab === 'payment_config' && (
        <div className="space-y-6 max-w-4xl">
          {paymentConfigSaved && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2.5 shadow-xs">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-semibold">Configurações de pagamento salvas e sincronizadas!</p>
                <p className="text-[11px] text-emerald-700">
                  O QR Code PIX oficial e as opções de Cartão já estão atualizados no convite público.
                </p>
              </div>
            </div>
          )}

          {paymentConfigError && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center gap-2.5 shadow-xs">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span className="font-semibold">{paymentConfigError}</span>
            </div>
          )}

          {/* Honest Architecture Callout */}
          <div className="bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200/80 rounded-2xl p-4 text-xs text-gray-700 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-bold">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Arquitetura Segura de Pagamentos</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-gray-600 list-disc list-inside">
              <li>
                <strong className="text-emerald-800 font-semibold">PIX Oficial Banco Central (0% Taxa):</strong> O QR Code e o Copia e Cola seguem exatamente o padrão EMV estático (BR Code) com CRC16, compatível com Inter, Nubank, Itaú, Bradesco, Santander e todos os bancos.
              </li>
              <li>
                <strong className="text-blue-900 font-semibold">Cartão de Crédito Seguro (PCI-DSS):</strong> Para total segurança sua e dos convidados, nunca coletamos números de cartão ou CVV no site. Cole abaixo seu <strong>Link de Pagamento oficial (Mercado Pago, PagBank, InfinitePay, PicPay ou Stripe)</strong>. Caso não informe um link externo, os convidados ainda podem pagar parcelado via <em>&quot;PIX no Crédito&quot;</em> pelo próprio app bancário.
              </li>
            </ul>
          </div>

          <form onSubmit={handleSavePaymentConfig} className="space-y-6 text-xs">
            {/* 1. PIX CONFIGURATION + LIVE TEST QR */}
            <div className="bg-white rounded-2xl border border-[#FCE4EC] p-5 sm:p-6 shadow-xs">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-pink-100 text-[#C5A059]">
                <Smartphone className="w-5 h-5 text-emerald-600" />
                <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                  1. Configuração Bancária PIX (Instantâneo)
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Tipo de Chave PIX</label>
                      <select
                        value={pixKeyType}
                        onChange={(e) => setPixKeyType(e.target.value as PixKeyType)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white"
                      >
                        <option value="email">E-mail</option>
                        <option value="cpf">CPF / CNPJ</option>
                        <option value="phone">Celular (+55 DDD)</option>
                        <option value="random">Chave Aleatória (EVP)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Chave PIX dos Noivos *</label>
                      <input
                        type="text"
                        required
                        value={pixKey}
                        onChange={(e) => setPixKey(e.target.value)}
                        placeholder="Ex: pa99120@gmail.com"
                        className={`w-full px-3.5 py-2.5 rounded-xl border ${
                          pixKey && !pixValidation.valid ? 'border-rose-400 bg-rose-50/40' : 'border-pink-200'
                        }`}
                      />
                      {pixKey && (
                        <p className={`text-[10px] mt-1 font-medium ${pixValidation.valid ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {pixValidation.valid
                            ? `✓ Chave válida (padrão Banco Central: ${pixValidation.normalized})`
                            : pixValidation.error}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Nome Completo do Titular da Conta *
                      </label>
                      <input
                        type="text"
                        required
                        value={pixAccountName}
                        onChange={(e) => setPixAccountName(e.target.value)}
                        placeholder="Ex: Pedro Antônio Mateus"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Instituição Bancária *</label>
                      <input
                        type="text"
                        required
                        value={pixBankName}
                        onChange={(e) => setPixBankName(e.target.value)}
                        placeholder="Ex: INTER, Nubank, Itaú..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Test PIX QR Preview */}
                <div className="bg-[#FFF9FA] border border-[#FCE4EC] rounded-2xl p-4 text-center space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059] block">
                    Prévia Real para Teste (R$ 50,00)
                  </span>
                  <div className="w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-gray-200 flex items-center justify-center">
                    {previewQrDataUrl ? (
                      <img src={previewQrDataUrl} alt="QR Code PIX de Teste" className="w-full h-full object-contain" />
                    ) : (
                      <QrCode className="w-16 h-16 text-gray-300" />
                    )}
                  </div>
                  <p className="text-[10px] text-gray-500 leading-tight">
                    Aponte a câmera do seu banco ({pixBankName || 'seu app'}) para confirmar que o favorecido aparece corretamente.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. CREDIT CARD CONFIGURATION */}
            <div className="bg-white rounded-2xl border border-[#FCE4EC] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                <div className="flex items-center gap-2 text-[#C5A059]">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                    2. Configuração de Cartão de Crédito
                  </h3>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={creditCardEnabled}
                    onChange={(e) => setCreditCardEnabled(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300"
                  />
                  <span className="font-semibold text-gray-700 text-xs">
                    {creditCardEnabled ? 'Aba Cartão Habilitada' : 'Apenas PIX'}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Máximo de Parcelas Exibidas
                  </label>
                  <select
                    value={creditCardMaxInstallments}
                    onChange={(e) => setCreditCardMaxInstallments(parseInt(e.target.value, 10))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white"
                  >
                    <option value={1}>1x (À vista)</option>
                    <option value={2}>Até 2x</option>
                    <option value={3}>Até 3x</option>
                    <option value={6}>Até 6x</option>
                    <option value={10}>Até 10x</option>
                    <option value={12}>Até 12x</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Plataforma de Checkout Oficial
                  </label>
                  <select
                    value={creditCardProviderName}
                    onChange={(e) => setCreditCardProviderName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white"
                  >
                    <option value="Mercado Pago">Mercado Pago</option>
                    <option value="PagBank">PagBank (PagSeguro)</option>
                    <option value="InfinitePay">InfinitePay</option>
                    <option value="PicPay">PicPay</option>
                    <option value="Stripe">Stripe</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Link Oficial de Cobrança no Cartão (HTTPS — Mercado Pago / PagBank / InfinitePay)
                </label>
                <input
                  type="url"
                  value={creditCardPaymentLink}
                  onChange={(e) => setCreditCardPaymentLink(e.target.value)}
                  placeholder="https://link.mercadopago.com.br/seu-casamento"
                  className={`w-full px-3.5 py-2.5 rounded-xl border font-mono ${
                    creditCardPaymentLink.trim() && !isValidHttpsUrl(creditCardPaymentLink.trim())
                      ? 'border-rose-400 bg-rose-50/40'
                      : 'border-pink-200'
                  }`}
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Você também pode configurar um link exclusivo para cada presente na aba &quot;Catálogo de Presentes&quot;. Sem link configurado, a aba de cartão orienta o convidado a pagar usando o <strong>PIX no Crédito</strong> do banco dele.
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                disabled={isSavingPayment || isPublishing}
                className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:opacity-95 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 text-xs uppercase tracking-wider"
              >
                <RefreshCw className={`w-4 h-4 ${isSavingPayment || isPublishing ? 'animate-spin' : ''}`} />
                <span>{isSavingPayment || isPublishing ? 'Salvando & Sincronizando...' : 'Salvar & Republicar Pagamentos'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
