import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode';
import { useWedding } from '../../context/WeddingContext';
import { GiftItem } from '../../types/wedding';
import {
  generatePixPayload,
  validatePixKey,
  isValidHttpsUrl,
  calculateInstallments,
  generateAuthCode,
} from '../../utils/paymentUtils';
import {
  Gift,
  Sparkles,
  Copy,
  Check,
  QrCode,
  DollarSign,
  CreditCard,
  X,
  ShieldCheck,
  Lock,
  ExternalLink,
  Smartphone,
  AlertCircle,
  Receipt,
  CheckCircle2,
  Share2,
  ArrowRight,
  Info,
} from 'lucide-react';

export const GiftsSection: React.FC = () => {
  const { giftItems, profile, processGiftDonation, activeGuest } = useWedding();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGift, setSelectedGift] = useState<GiftItem | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const isCreditCardEnabled = profile.creditCardEnabled !== false;

  // Payment Method Tab: 'pix' or 'credit_card'
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credit_card'>('pix');

  // Common Donation Form State
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorMessage, setDonorMessage] = useState('');
  const [customAmount, setCustomAmount] = useState<number>(150);
  const [installments, setInstallments] = useState<number>(1);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // PIX State
  const [pixQrDataUrl, setPixQrDataUrl] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // Credit Card gateway step state
  const [openedGatewayLink, setOpenedGatewayLink] = useState(false);

  // Success & Receipt State
  const [donationSuccess, setDonationSuccess] = useState(false);
  const [confirmedTransaction, setConfirmedTransaction] = useState<{
    authCode: string;
    amount: number;
    method: 'PIX' | 'CREDIT_CARD';
    installments?: number;
    installmentValue?: number;
    cardBrand?: string;
    giftTitle: string;
    donorName: string;
    date: string;
  } | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  // Force PIX tab if couple disabled credit card
  useEffect(() => {
    if (!isCreditCardEnabled && paymentMethod === 'credit_card') {
      setPaymentMethod('pix');
    }
  }, [isCreditCardEnabled, paymentMethod]);

  const categories = [
    { id: 'all', label: 'Todos os Presentes' },
    { id: 'honeymoon', label: 'Lua de Mel' },
    { id: 'experiences', label: 'Experiências a Dois' },
    { id: 'home', label: 'Casa Nova' },
    { id: 'fun', label: 'Drinks & Diversão' },
  ];

  const filteredGifts =
    selectedCategory === 'all'
      ? giftItems
      : giftItems.filter((g) => g.category === selectedCategory);

  const currentAmount = selectedGift ? selectedGift.price : customAmount;
  const isAmountValid = Number.isFinite(currentAmount) && currentAmount >= 1 && currentAmount <= 100000;

  // Validate couple PIX key strictly
  const pixCheck = useMemo(
    () => validatePixKey(profile.pixKey || '', profile.pixKeyType || 'email'),
    [profile.pixKey, profile.pixKeyType]
  );

  // Determine official HTTPS gateway checkout link (per-gift takes precedence over global profile link)
  const activePaymentLink = useMemo(() => {
    if (selectedGift?.paymentLink && isValidHttpsUrl(selectedGift.paymentLink)) {
      return selectedGift.paymentLink.trim();
    }
    if (profile.creditCardPaymentLink && isValidHttpsUrl(profile.creditCardPaymentLink)) {
      return profile.creditCardPaymentLink.trim();
    }
    return null;
  }, [selectedGift, profile.creditCardPaymentLink]);

  // Generate official BCB Static EMV PIX payload with CRC16
  const dynamicPixPayload = useMemo(() => {
    if (!pixCheck.valid || !isAmountValid) return '';
    return generatePixPayload({
      pixKey: pixCheck.normalized,
      pixKeyType: profile.pixKeyType,
      recipientName: profile.pixAccountName || `${profile.partner1} ${profile.partner2}`,
      recipientCity: 'SAO PAULO',
      amount: currentAmount,
      txId: selectedGift ? `GIFT${selectedGift.id.replace(/[^a-zA-Z0-9]/g, '').slice(-8)}` : 'COTA',
    });
  }, [
    pixCheck.valid,
    pixCheck.normalized,
    isAmountValid,
    profile.pixKeyType,
    profile.pixAccountName,
    profile.partner1,
    profile.partner2,
    currentAmount,
    selectedGift,
  ]);

  // Generate QR Code whenever valid payload changes and modal is open
  useEffect(() => {
    if ((selectedGift || isCustomModalOpen) && dynamicPixPayload) {
      QRCode.toDataURL(dynamicPixPayload, {
        width: 320,
        margin: 1,
        color: {
          dark: '#3A1C24',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      })
        .then((url) => setPixQrDataUrl(url))
        .catch(() => setPixQrDataUrl(''));
    } else {
      setPixQrDataUrl('');
    }
  }, [dynamicPixPayload, selectedGift, isCustomModalOpen]);

  // Installments list based on profile max setting
  const installmentOptions = useMemo(
    () => calculateInstallments(isAmountValid ? currentAmount : 0, profile.creditCardMaxInstallments || 12),
    [currentAmount, isAmountValid, profile.creditCardMaxInstallments]
  );

  const handleOpenGiftModal = (gift: GiftItem) => {
    setSelectedGift(gift);
    setIsCustomModalOpen(false);
    resetModalState();
  };

  const handleOpenCustomModal = () => {
    setSelectedGift(null);
    setIsCustomModalOpen(true);
    resetModalState();
    setCustomAmount(150);
  };

  const resetModalState = () => {
    setPaymentMethod('pix');
    setDonationSuccess(false);
    setConfirmedTransaction(null);
    setCopiedKey(false);
    setCopiedPayload(false);
    setCopiedReceipt(false);
    setFormError(null);
    setIsSubmitting(false);
    setOpenedGatewayLink(false);
    setInstallments(1);

    if (activeGuest) {
      setDonorName(activeGuest.name);
      setDonorEmail(activeGuest.email || '');
    } else {
      setDonorName('');
      setDonorEmail('');
    }
    setDonorMessage('');
  };

  const copyToClipboard = (text: string, type: 'key' | 'payload' | 'receipt') => {
    if (!text) return;
    navigator.clipboard.writeText(text).catch(() => {});
    if (type === 'key') {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2500);
    } else if (type === 'payload') {
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2500);
    } else if (type === 'receipt') {
      setCopiedReceipt(true);
      setTimeout(() => setCopiedReceipt(false), 2500);
    }
  };

  const validateCommonInputs = (): boolean => {
    setFormError(null);
    if (!isAmountValid) {
      setFormError('Informe um valor válido entre R$ 1,00 e R$ 100.000,00.');
      return false;
    }
    if (donorName.trim().length < 2) {
      setFormError('Por favor, informe seu nome completo (mínimo 2 letras).');
      return false;
    }
    if (donorEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(donorEmail.trim())) {
      setFormError('O e-mail informado não parece válido.');
      return false;
    }
    return true;
  };

  // 1. Process PIX Confirmation (with double-submit lock & validation)
  const handleConfirmPix = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateCommonInputs()) return;
    if (!pixCheck.valid) {
      setFormError('A chave PIX dos noivos ainda não está configurada corretamente.');
      return;
    }

    setIsSubmitting(true);
    const amount = Number(currentAmount.toFixed(2));
    const title = selectedGift ? selectedGift.title : 'Contribuição Livre aos Noivos';
    const authCode = generateAuthCode('PIX');

    processGiftDonation({
      giftId: selectedGift?.id,
      giftTitle: title,
      amount,
      donorName: donorName.trim(),
      donorEmail: donorEmail.trim() || undefined,
      donorMessage: donorMessage.trim() || undefined,
      paymentMethod: 'PIX',
      installments: 1,
      installmentValue: amount,
      authCode,
    });

    setConfirmedTransaction({
      authCode,
      amount,
      method: 'PIX',
      giftTitle: title,
      donorName: donorName.trim(),
      date: new Date().toLocaleString('pt-BR'),
    });

    setIsSubmitting(false);
    setDonationSuccess(true);
  };

  // 2. Process External Verified Gateway Credit Card Confirmation (ZERO raw PAN/CVV collection)
  const handleConfirmCreditCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateCommonInputs()) return;
    if (!activePaymentLink) {
      setFormError('Link de pagamento no cartão não configurado. Utilize a opção PIX.');
      return;
    }

    setIsSubmitting(true);
    const title = selectedGift ? selectedGift.title : 'Contribuição Livre aos Noivos';
    const authCode = generateAuthCode('CC');
    const providerLabel = profile.creditCardProviderName || 'Checkout Oficial';
    const selectedOption =
      installmentOptions.find((o) => o.count === installments) || installmentOptions[0];
    const finalAmount = Number((selectedOption?.totalValue || currentAmount).toFixed(2));
    const installmentVal = Number((selectedOption?.installmentValue || finalAmount).toFixed(2));

    processGiftDonation({
      giftId: selectedGift?.id,
      giftTitle: title,
      amount: finalAmount,
      donorName: donorName.trim(),
      donorEmail: donorEmail.trim() || undefined,
      donorMessage: donorMessage.trim() || undefined,
      paymentMethod: 'CREDIT_CARD',
      installments: selectedOption?.count || 1,
      installmentValue: installmentVal,
      authCode,
      cardBrand: providerLabel,
    });

    setConfirmedTransaction({
      authCode,
      amount: finalAmount,
      method: 'CREDIT_CARD',
      installments: selectedOption?.count || 1,
      installmentValue: installmentVal,
      cardBrand: providerLabel,
      giftTitle: title,
      donorName: donorName.trim(),
      date: new Date().toLocaleString('pt-BR'),
    });

    setIsSubmitting(false);
    setDonationSuccess(true);
  };

  // WhatsApp share message for gift receipt
  const getWhatsappReceiptLink = () => {
    if (!confirmedTransaction) return '';
    const text =
      `💍 *Presente de Casamento para ${profile.partner1} & ${profile.partner2}* 🎁%0A%0A` +
      `Olá queridos noivos! Acabei de enviar um presente para vocês:%0A` +
      `✨ *${confirmedTransaction.giftTitle}*%0A` +
      `💰 *Valor:* R$ ${confirmedTransaction.amount.toFixed(2).replace('.', ',')}%0A` +
      `💳 *Forma de Pagamento:* ${
        confirmedTransaction.method === 'PIX'
          ? 'PIX Instantâneo'
          : `Cartão via ${confirmedTransaction.cardBrand || 'Checkout Seguro'} (${confirmedTransaction.installments}x de R$ ${(confirmedTransaction.installmentValue || 0).toFixed(2).replace('.', ',')})`
      }%0A` +
      `🔒 *Código de Registro:* ${confirmedTransaction.authCode}%0A` +
      `📅 *Data:* ${confirmedTransaction.date}%0A` +
      `👤 *Doador:* ${confirmedTransaction.donorName}%0A%0A` +
      (donorMessage ? `💌 *Meu Recado:* "${donorMessage}"%0A%0A` : '') +
      `Com todo o meu carinho! ❤️`;
    return `https://wa.me/?text=${text}`;
  };

  return (
    <section id="presentes" className="py-20 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="flex items-center justify-center gap-2 mb-2 text-[#C5A059]">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-widest">Lista de Casamento & Cotas</span>
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#3A1C24]">
          Presentes & Cotas de Lua de Mel
        </h2>
        <div className="w-16 h-0.5 bg-[#C5A059] mx-auto my-4" />
        <p className="text-xs sm:text-sm text-gray-600 font-light leading-relaxed">
          Como já montamos nosso cantinho com carinho, criamos cotas virtuais para nossa Lua de Mel. Você pode presentear via <strong>PIX Banco Central</strong>
          {isCreditCardEnabled ? ' ou ' : ''}
          {isCreditCardEnabled && (
            <strong>
              Cartão de Crédito (até {profile.creditCardMaxInstallments || 12}x)
            </strong>
          )}
          !
        </p>

        {/* Security Trust Badges */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[11px] text-gray-500 font-medium">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Padrão Oficial Banco Central (EMV)</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#8A2644] border border-[#FCE4EC]">
            <Lock className="w-3.5 h-3.5 text-[#D87093]" />
            <span>Zero Armazenamento de Dados de Cartão</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
            <span>Transferência Direta aos Noivos</span>
          </div>
        </div>
      </div>

      {/* Categories Bar & Custom Amount Card */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-2xl border border-[#FCE4EC] shadow-sm">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#D87093] text-white shadow-sm'
                  : 'text-gray-600 hover:text-[#4A1521] hover:bg-rose-50/50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleOpenCustomModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#C5A059] text-[#C5A059] hover:bg-[#FFF9FA] text-xs font-semibold shadow-sm transition cursor-pointer"
        >
          <DollarSign className="w-4 h-4" />
          <span>Presentear com Valor Livre</span>
        </button>
      </div>

      {/* Gifts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGifts.map((gift) => (
          <div
            key={gift.id}
            className="bg-white rounded-2xl border border-[#FCE4EC] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="relative h-48 overflow-hidden bg-rose-50">
                <img
                  src={gift.imageUrl || '/assets/images/wedding_honeymoon_gift_1790250430010.jpg'}
                  alt={gift.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement;
                    const fb = '/assets/images/wedding_honeymoon_gift_1790250430010.jpg';
                    if (!img.src.endsWith(fb)) img.src = fb;
                  }}
                />
                {gift.isPopular && (
                  <div className="absolute top-3 right-3 bg-[#C5A059] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm tracking-wider uppercase">
                    Destaque
                  </div>
                )}
                <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1">
                  <QrCode className="w-3 h-3" />
                  <span>
                    {isCreditCardEnabled
                      ? `PIX ou Cartão até ${profile.creditCardMaxInstallments || 12}x`
                      : 'PIX Instantâneo'}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-serif text-lg font-bold text-[#3A1C24] line-clamp-1">
                  {gift.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                  {gift.description}
                </p>
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-baseline justify-between">
                  <span className="text-xs text-gray-400">Valor da Cota</span>
                  <div className="text-right">
                    <span className="font-serif text-xl font-bold text-[#4A1521]">
                      R$ {gift.price.toFixed(2).replace('.', ',')}
                    </span>
                    {isCreditCardEnabled && (
                      <p className="text-[10px] text-gray-400">
                        ou até {profile.creditCardMaxInstallments || 12}x no cartão
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                onClick={() => handleOpenGiftModal(gift)}
                className="w-full py-2.5 rounded-xl bg-[#FFF0F3] hover:bg-[#FCE4EC] text-[#D87093] hover:text-[#4A1521] border border-[#E8B4B8] text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Presentear os Noivos</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ======================================================== */}
      {/* GIFT PAYMENT MODAL (PIX EMV REAL & CARTÃO SEGURO)        */}
      {/* ======================================================== */}
      {(selectedGift || isCustomModalOpen) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-[#FCE4EC] shadow-2xl p-5 sm:p-7 relative my-6 max-h-[92vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => {
                setSelectedGift(null);
                setIsCustomModalOpen(false);
              }}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            {/* CASE 1: SUCCESS CONFIRMATION & DIGITAL RECEIPT */}
            {donationSuccess && confirmedTransaction ? (
              <div className="py-2 space-y-5">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#3A1C24]">
                    Presente Registrado com Sucesso!
                  </h3>
                  <p className="text-xs text-gray-600 max-w-md mx-auto">
                    <strong className="text-[#3A1C24]">
                      {profile.partner1} & {profile.partner2}
                    </strong>{' '}
                    agradecem imensamente pelo carinho e generosidade!
                  </p>
                </div>

                {/* Digital Receipt Card */}
                <div className="bg-[#FFF9FA] border-2 border-dashed border-[#FCE4EC] rounded-2xl p-4 sm:p-5 text-xs text-gray-700 space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-pink-100 pb-2.5">
                    <div className="flex items-center gap-1.5 text-[#C5A059] font-bold uppercase tracking-wider text-[11px]">
                      <Receipt className="w-4 h-4" />
                      <span>Comprovante Digital de Presente</span>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      REGISTRADO
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <p className="text-gray-400 text-[10px]">Cota / Presente</p>
                      <p className="font-semibold text-gray-800">{confirmedTransaction.giftTitle}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-[10px]">Valor</p>
                      <p className="font-serif text-base font-bold text-[#D87093]">
                        R$ {confirmedTransaction.amount.toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-[10px]">Forma de Pagamento</p>
                      <p className="font-semibold text-gray-800">
                        {confirmedTransaction.method === 'PIX' ? (
                          <span className="text-emerald-700">PIX Instantâneo</span>
                        ) : (
                          <span className="text-blue-800">
                            {confirmedTransaction.cardBrand || 'Cartão'} ({confirmedTransaction.installments}x de R${' '}
                            {(confirmedTransaction.installmentValue || 0).toFixed(2).replace('.', ',')})
                          </span>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-[10px]">Data e Hora</p>
                      <p className="text-gray-600 font-mono text-[10px]">{confirmedTransaction.date}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-[10px]">Presenteado por</p>
                      <p className="font-semibold text-gray-800">{confirmedTransaction.donorName}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-[10px]">Cód. Registro</p>
                      <p className="font-mono text-[10px] font-bold text-gray-600 truncate">
                        {confirmedTransaction.authCode}
                      </p>
                    </div>
                  </div>

                  {donorMessage && (
                    <div className="pt-2 border-t border-pink-100">
                      <p className="text-[10px] text-gray-400">Recado enviado aos noivos:</p>
                      <p className="italic text-gray-700 bg-white/80 p-2 rounded-lg border border-pink-50 mt-1">
                        "{donorMessage}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Receipt Actions */}
                <div className="space-y-2 pt-1">
                  <a
                    href={getWhatsappReceiptLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Enviar Comprovante aos Noivos no WhatsApp</span>
                  </a>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(
                          `Presente: ${confirmedTransaction.giftTitle}\nValor: R$ ${confirmedTransaction.amount.toFixed(2)}\nCódigo: ${confirmedTransaction.authCode}\nDoador: ${confirmedTransaction.donorName}`,
                          'receipt'
                        )
                      }
                      className="py-2.5 px-3 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-medium rounded-xl border border-gray-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      {copiedReceipt ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedReceipt ? 'Copiado!' : 'Copiar Dados'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGift(null);
                        setIsCustomModalOpen(false);
                      }}
                      className="py-2.5 px-3 bg-[#C5A059] hover:bg-[#b08e4d] text-white text-xs font-semibold rounded-xl transition text-center cursor-pointer"
                    >
                      Concluir
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* CASE 2: PAYMENT METHOD SELECTION & SAFE CHECKOUT */
              <div>
                {/* Gift Header & Amount */}
                <div className="text-center mb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C5A059] uppercase tracking-wider bg-amber-50 px-3 py-1 rounded-full border border-amber-200 mb-2">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Pagamento Direto e Seguro</span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#3A1C24]">
                    {selectedGift ? selectedGift.title : 'Presente com Valor Livre'}
                  </h3>

                  {isCustomModalOpen ? (
                    <div className="mt-3 flex flex-col items-center gap-1">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm font-semibold text-gray-600">R$</span>
                        <input
                          type="number"
                          min="1"
                          max="100000"
                          step="1"
                          value={customAmount || ''}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setCustomAmount(Number.isFinite(val) ? val : 0);
                            setFormError(null);
                          }}
                          className="w-36 text-center text-2xl font-bold font-serif px-3 py-1.5 rounded-xl border-2 border-pink-200 focus:outline-none focus:border-[#D87093] bg-[#FFF9FA]"
                        />
                      </div>
                      <span className="text-[10px] text-gray-400">Valor mínimo R$ 1,00</span>
                    </div>
                  ) : (
                    <p className="font-serif text-2xl font-bold text-[#D87093] mt-1">
                      R$ {selectedGift?.price.toFixed(2).replace('.', ',')}
                    </p>
                  )}
                </div>

                {/* TABS: PIX vs CARTÃO DE CRÉDITO (only render Credit tab when enabled) */}
                {isCreditCardEnabled && (
                  <div className="grid grid-cols-2 p-1.5 bg-gray-100/80 rounded-2xl gap-1.5 mb-5 border border-gray-200/60">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('pix');
                        setFormError(null);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
                        paymentMethod === 'pix'
                          ? 'bg-white text-emerald-800 shadow-sm border border-emerald-200/80'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Smartphone className="w-4 h-4 text-emerald-600" />
                      <span>PIX Instantâneo</span>
                      <span className="hidden sm:inline-block text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                        0% TAXA
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('credit_card');
                        setFormError(null);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
                        paymentMethod === 'credit_card'
                          ? 'bg-white text-blue-900 shadow-sm border border-blue-200/80'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-blue-600" />
                      <span>Cartão de Crédito</span>
                      <span className="hidden sm:inline-block text-[9px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded">
                        ATÉ {profile.creditCardMaxInstallments || 12}X
                      </span>
                    </button>
                  </div>
                )}

                {formError && (
                  <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* =================================================== */}
                {/* OPTION 1: PIX INSTANTÂNEO (PADRÃO BANCO CENTRAL)    */}
                {/* =================================================== */}
                {paymentMethod === 'pix' && (
                  <div>
                    <div className="bg-[#FFF9FA] border border-[#FCE4EC] rounded-2xl p-4 text-center mb-5">
                      {pixCheck.valid && isAmountValid ? (
                        <>
                          {/* Dynamic Real QR Code */}
                          <div className="w-44 h-44 mx-auto bg-white p-2.5 rounded-2xl border border-gray-200 shadow-xs flex flex-col items-center justify-center">
                            {pixQrDataUrl ? (
                              <img
                                src={pixQrDataUrl}
                                alt="QR Code PIX Oficial Banco Central"
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <QrCode className="w-28 h-28 text-[#3A1C24]" />
                            )}
                          </div>

                          <p className="text-[11px] text-gray-600 mt-2 font-medium">
                            1. Abra o app do seu banco e escaneie o QR Code ou use o Copia e Cola abaixo
                          </p>

                          {/* PIX Key and Copy Action */}
                          <div className="mt-3 pt-3 border-t border-pink-100 flex items-center justify-between bg-white p-2.5 rounded-xl border border-pink-100 text-xs">
                            <div className="text-left overflow-hidden mr-2">
                              <p className="text-[10px] text-gray-400 uppercase font-semibold">
                                Chave PIX Oficial ({profile.pixKeyType?.toUpperCase() || 'CHAVE'})
                              </p>
                              <p className="font-mono text-xs font-semibold text-[#4A1521] truncate">
                                {profile.pixKey}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(profile.pixKey, 'key')}
                              className="px-3 py-1.5 rounded-lg bg-[#FFF0F3] hover:bg-[#FCE4EC] text-[#D87093] text-xs font-medium border border-[#E8B4B8] shrink-0 flex items-center gap-1 transition cursor-pointer"
                            >
                              {copiedKey ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedKey ? 'Copiada!' : 'Copiar Chave'}</span>
                            </button>
                          </div>

                          {/* Copy Paste Code (Official BCB Payload) */}
                          <div className="mt-2 flex items-center justify-between bg-white p-2.5 rounded-xl border border-pink-100 text-xs">
                            <div className="text-left overflow-hidden mr-2">
                              <p className="text-[10px] text-gray-400 uppercase font-semibold">
                                PIX Copia e Cola (Com valor exato R$ {currentAmount.toFixed(2).replace('.', ',')})
                              </p>
                              <p className="font-mono text-[10px] text-gray-500 truncate">
                                {dynamicPixPayload.substring(0, 36)}...
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(dynamicPixPayload, 'payload')}
                              className="px-3 py-1.5 rounded-lg bg-[#C5A059]/10 hover:bg-[#C5A059]/20 text-[#C5A059] text-xs font-medium border border-[#C5A059]/30 shrink-0 flex items-center gap-1 transition cursor-pointer"
                            >
                              {copiedPayload ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedPayload ? 'Código Copiado!' : 'Copiar Código'}</span>
                            </button>
                          </div>

                          <div className="mt-2 text-[10px] text-gray-500 text-center">
                            Favorecido: <strong className="text-gray-700">{profile.pixAccountName}</strong> •{' '}
                            {profile.pixBankName}
                          </div>
                        </>
                      ) : (
                        <div className="py-6 text-xs text-amber-800 space-y-2">
                          <AlertCircle className="w-7 h-7 text-amber-600 mx-auto" />
                          <p className="font-semibold">
                            {!isAmountValid
                              ? 'Digite um valor de contribuição válido (mínimo R$ 1,00).'
                              : 'Chave PIX ainda não configurada pelos noivos.'}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Donor Confirmation Form */}
                    <form onSubmit={handleConfirmPix} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                            Seu Nome *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={200}
                            value={donorName}
                            onChange={(e) => setDonorName(e.target.value)}
                            placeholder="Ex: Tio Marcelo & Família"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                            Seu E-mail (opcional)
                          </label>
                          <input
                            type="email"
                            maxLength={200}
                            value={donorEmail}
                            onChange={(e) => setDonorEmail(e.target.value)}
                            placeholder="seu@email.com"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                          Recado carinhoso para os noivos (aparecerá no mural)
                        </label>
                        <textarea
                          rows={2}
                          maxLength={500}
                          value={donorMessage}
                          onChange={(e) => setDonorMessage(e.target.value)}
                          placeholder="Deixe uma mensagem linda para o casal guardar para sempre..."
                          className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting || !pixCheck.valid || !isAmountValid}
                        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {isSubmitting ? 'Registrando...' : '2. Já fiz o PIX • Confirmar Presente'}
                        </span>
                      </button>
                    </form>
                  </div>
                )}

                {/* =================================================== */}
                {/* OPTION 2: CARTÃO DE CRÉDITO VIA CHECKOUT CERTIFICADO */}
                {/* =================================================== */}
                {paymentMethod === 'credit_card' && isCreditCardEnabled && (
                  <div className="space-y-4 text-xs">
                    {/* Security Notice: Never store PAN/CVV locally */}
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="font-semibold text-slate-800">
                          Checkout Externo Certificado (Zero coleta local de número/CVV)
                        </span>
                      </div>
                    </div>

                    {/* Installments Preview */}
                    {isAmountValid && (
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Simulação de Parcelamento no Cartão
                        </label>
                        <select
                          value={installments}
                          onChange={(e) => setInstallments(parseInt(e.target.value, 10))}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 bg-white font-medium focus:outline-none focus:border-[#D87093]"
                        >
                          {installmentOptions.map((opt) => (
                            <option key={opt.count} value={opt.count}>
                              {opt.count}x de R$ {opt.installmentValue.toFixed(2).replace('.', ',')} (
                              {opt.interestRateText})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {activePaymentLink ? (
                      <>
                        {/* STEP 1: Verified External Gateway Checkout Button */}
                        <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-2xl space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                                Passo 1 • Pagamento Seguro
                              </span>
                              <h4 className="font-bold text-sm text-blue-950 mt-0.5">
                                Pagar com Cartão via {profile.creditCardProviderName || 'Checkout Oficial'}
                              </h4>
                              <p className="text-[11px] text-blue-800 mt-1 leading-relaxed">
                                Você será redirecionado ao ambiente oficial criptografado de{' '}
                                <strong>{profile.creditCardProviderName || 'pagamento'}</strong> dos noivos para inserir seu cartão com total segurança PCI-DSS.
                              </p>
                            </div>
                          </div>

                          <a
                            href={activePaymentLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpenedGatewayLink(true)}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Abrir Checkout Seguro ({profile.creditCardProviderName || 'Cartão'})</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>

                        {/* STEP 2: Register Present After Completing Gateway Payment */}
                        <form
                          onSubmit={handleConfirmCreditCard}
                          className="space-y-3 pt-2 border-t border-pink-100"
                        >
                          <p className="text-[11px] font-bold text-[#3A1C24]">
                            Passo 2 • Após concluir no {profile.creditCardProviderName || 'gateway'}, registre seu presente abaixo:
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                                Seu Nome *
                              </label>
                              <input
                                type="text"
                                required
                                maxLength={200}
                                value={donorName}
                                onChange={(e) => setDonorName(e.target.value)}
                                placeholder="Ex: Tio Marcelo & Família"
                                className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                                Seu E-mail (opcional)
                              </label>
                              <input
                                type="email"
                                maxLength={200}
                                value={donorEmail}
                                onChange={(e) => setDonorEmail(e.target.value)}
                                placeholder="seu@email.com"
                                className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                              Recado carinhoso para os noivos
                            </label>
                            <textarea
                              rows={2}
                              maxLength={500}
                              value={donorMessage}
                              onChange={(e) => setDonorMessage(e.target.value)}
                              placeholder="Deixe uma mensagem especial que será publicada com o seu presente..."
                              className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={isSubmitting || !isAmountValid}
                            className={`w-full py-3 rounded-xl text-white text-xs font-semibold uppercase tracking-wider shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${
                              openedGatewayLink
                                ? 'bg-emerald-600 hover:bg-emerald-700'
                                : 'bg-blue-700 hover:bg-blue-800'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                              {isSubmitting
                                ? 'Registrando...'
                                : 'Já concluí o pagamento no link • Confirmar Presente'}
                            </span>
                          </button>
                        </form>
                      </>
                    ) : (
                      /* No external gateway link configured yet -> Guide guest cleanly to PIX no Crédito in their bank app */
                      <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-3 text-xs text-amber-950">
                        <div className="flex items-start gap-2.5">
                          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                          <div className="space-y-1.5">
                            <p className="font-bold text-sm">
                              Pague no Cartão de Crédito via &quot;PIX no Crédito&quot; do seu Banco!
                            </p>
                            <p className="text-[11px] text-amber-900 leading-relaxed">
                              Os noivos ainda não vincularam um link externo do Mercado Pago/PagBank, mas você pode parcelar no seu cartão agora mesmo com segurança total:
                            </p>
                            <ol className="list-decimal list-inside text-[11px] text-amber-900 space-y-1">
                              <li>Copie o código <strong>PIX Copia e Cola</strong> ou leia o QR Code na aba PIX.</li>
                              <li>No app do seu banco (Nubank, Inter, Itaú, PicPay, etc.), escolha <strong>&quot;Pagar com Cartão de Crédito&quot;</strong> em até 12x.</li>
                              <li>Confirme o seu nome e recado aqui no site para registrar o presente aos noivos!</li>
                            </ol>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('pix')}
                          className="w-full py-2.5 bg-[#C5A059] hover:bg-[#b08e4d] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                        >
                          <QrCode className="w-4 h-4" />
                          <span>Ir para QR Code / PIX no Crédito</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
