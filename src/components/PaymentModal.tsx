import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { GiftItem, GiftTransaction } from '../types/wedding';
import { useWedding } from '../context/WeddingContext';
import {
  AUTHORITATIVE_PIX_CONFIG,
  buildStaticPixPayload,
  formatPixKeyForDisplay,
  isOfficialInterStaticKey,
} from '../utils/pix';

interface PaymentModalProps {
  gift: GiftItem | null;
  customAmount?: number;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  gift,
  customAmount,
  onClose,
}) => {
  const { profile, recordGiftPayment } = useWedding();
  const [method, setMethod] = useState<'PIX' | 'CREDIT_CARD'>('PIX');
  const [pixMode, setPixMode] = useState<'open' | 'exact'>('open');
  const [generatedQrUrl, setGeneratedQrUrl] = useState<string>('');
  const [copiedType, setCopiedType] = useState<'key' | 'code' | null>(null);

  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorMessage, setDonorMessage] = useState('');

  // Credit card form state (never persists raw card number or CVV)
  const [installments, setInstallments] = useState(1);
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<GiftTransaction | null>(null);

  const amount = useMemo(() => {
    if (typeof customAmount === 'number' && customAmount > 0) return customAmount;
    return gift?.price || 100;
  }, [customAmount, gift]);

  const pixKey = profile.pixKey || AUTHORITATIVE_PIX_CONFIG.pixKey;
  const pixKeyType = profile.pixKeyType || AUTHORITATIVE_PIX_CONFIG.pixKeyType;
  const pixAccountName = profile.pixAccountName || AUTHORITATIVE_PIX_CONFIG.pixAccountName;
  const pixBankName = profile.pixBankName || AUTHORITATIVE_PIX_CONFIG.pixBankName;
  const displayKey = formatPixKeyForDisplay(pixKey, pixKeyType);

  const staticInterImage = useMemo(() => {
    if (profile.pixQrCodePlaceholder && profile.pixQrCodePlaceholder.trim().length > 0) {
      return profile.pixQrCodePlaceholder;
    }
    if (isOfficialInterStaticKey(pixKey)) {
      return AUTHORITATIVE_PIX_CONFIG.pixQrCodePlaceholder;
    }
    return '';
  }, [pixKey, profile.pixQrCodePlaceholder]);

  const pixCopyPasteCode = useMemo(() => {
    return buildStaticPixPayload({
      pixKey,
      pixKeyType,
      merchantName: pixAccountName,
      merchantCity: 'BRASILIA',
      amount: pixMode === 'exact' ? amount : undefined,
      txid: '***',
    });
  }, [amount, pixAccountName, pixKey, pixKeyType, pixMode]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(pixCopyPasteCode, {
      width: 280,
      margin: 2,
      color: { dark: '#2E1E16', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setGeneratedQrUrl(url);
      })
      .catch(() => {
        if (active) setGeneratedQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [pixCopyPasteCode]);

  const handleCopy = async (text: string, type: 'key' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2500);
    } catch {
      setErrorMsg('Copie manualmente selecionando o texto acima.');
    }
  };

  const maxInstallments = Math.max(1, Math.min(12, profile.creditCardMaxInstallments || 12));
  const externalCardLink =
    (gift?.paymentLink && gift.paymentLink.startsWith('https://') ? gift.paymentLink : '') ||
    (profile.creditCardPaymentLink && profile.creditCardPaymentLink.startsWith('https://')
      ? profile.creditCardPaymentLink
      : '');

  const detectBrand = (num: string): string => {
    const clean = num.replace(/\D/g, '');
    if (clean.startsWith('4')) return 'Visa';
    if (/^5[1-5]/.test(clean)) return 'Mastercard';
    if (/^3[47]/.test(clean)) return 'Amex';
    if (/^(636368|438935|504175|451416|636297|5067|4576|4011)/.test(clean)) return 'Elo';
    return 'Cartão';
  };

  const formatCardNumberInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleConfirmPix = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (donorName.trim().length < 2) {
      setErrorMsg('Por favor, informe seu nome para registrarmos o presente.');
      return;
    }

    setIsSubmitting(true);
    try {
      const tx = await recordGiftPayment({
        giftId: gift?.id,
        giftTitle: gift?.title || 'Presente Livre para os Noivos',
        donorName: donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorMessage: donorMessage.trim(),
        amount,
        paymentMethod: 'PIX',
      });
      setReceipt(tx);
    } catch {
      setErrorMsg('Erro ao registrar confirmação do PIX. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanDigits = cardNumber.replace(/\D/g, '');
    if (donorName.trim().length < 2) {
      setErrorMsg('Informe o seu nome completo.');
      return;
    }
    if (!externalCardLink) {
      if (cleanDigits.length < 13) {
        setErrorMsg('Digite um número de cartão válido.');
        return;
      }
      if (cardHolder.trim().length < 3) {
        setErrorMsg('Informe o nome impresso no cartão.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setErrorMsg('Informe a validade no formato MM/AA.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setErrorMsg('Informe o código de segurança (CVV).');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const instVal = Number((amount / installments).toFixed(2));
      const tx = await recordGiftPayment({
        giftId: gift?.id,
        giftTitle: gift?.title || 'Presente Livre para os Noivos',
        donorName: donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorMessage: donorMessage.trim(),
        amount,
        paymentMethod: 'CREDIT_CARD',
        installments,
        installmentValue: instVal,
        cardBrand: externalCardLink ? profile.creditCardProviderName || 'Mercado Pago' : detectBrand(cleanDigits),
        authCode: `GA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      });
      setReceipt(tx);
    } catch {
      setErrorMsg('Erro ao registrar pagamento no cartão. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatBrl = (v: number) =>
    v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2E1E16]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FAF7F2] border border-[#DFD4C2] rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-xl my-8 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de pagamento"
          className="absolute right-4 top-4 w-9 h-9 rounded-full border border-[#E6DFD3] bg-white text-[#5B4636] hover:text-[#2E1E16] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {receipt ? (
          <div className="text-center py-4 space-y-5">
            <div className="w-14 h-14 rounded-full bg-[#EEF4EB] border border-[#C6DEC0] text-[#2F5233] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#8B6E4E] mb-2">
                Contribuição Registrada
              </p>
              <h3 className="font-serif text-3xl font-semibold text-[#2E1E16]">
                Muito obrigado, {receipt.donorName}!
              </h3>
              <p className="text-sm text-[#5B4636] mt-2">
                Recebemos com imenso carinho o registro do seu presente para Giovana &amp; Alex.
              </p>
            </div>

            <div className="bg-white border border-[#E6DFD3] rounded-xl p-5 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#7B6958]">Presente</span>
                <span className="font-medium text-[#2E1E16]">{receipt.giftTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7B6958]">Valor</span>
                <span className="font-medium text-[#2E1E16] tabular-nums">
                  {formatBrl(receipt.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7B6958]">Forma</span>
                <span className="font-medium text-[#2E1E16]">
                  {receipt.paymentMethod === 'PIX'
                    ? 'PIX Estático (Banco Inter)'
                    : `Cartão (${receipt.installments || 1}x)`}
                </span>
              </div>
              {receipt.authCode && (
                <div className="flex justify-between">
                  <span className="text-[#7B6958]">Código</span>
                  <span className="font-mono text-xs text-[#2E1E16]">{receipt.authCode}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-[#2E1E16] text-[#FAF7F2] py-3 text-sm font-medium hover:bg-[#463126] transition-colors cursor-pointer"
            >
              Voltar ao site do casamento
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="pr-8">
              <p className="text-xs tracking-[0.2em] uppercase text-[#8B6E4E]">
                Lista de Presentes · Giovana &amp; Alex
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2E1E16] mt-1">
                {gift?.title || 'Presente Livre para os Noivos'}
              </h3>
              <p className="text-lg font-medium text-[#8B6E4E] tabular-nums mt-1">
                Valor sugerido: {formatBrl(amount)}
              </p>
            </div>

            {/* Seleção PIX vs Cartão */}
            {profile.creditCardEnabled && (
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFE8DC] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMethod('PIX');
                    setErrorMsg('');
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    method === 'PIX'
                      ? 'bg-white text-[#2E1E16] shadow-xs'
                      : 'text-[#5B4636] hover:text-[#2E1E16]'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>PIX (Não Expira)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMethod('CREDIT_CARD');
                    setErrorMsg('');
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    method === 'CREDIT_CARD'
                      ? 'bg-white text-[#2E1E16] shadow-xs'
                      : 'text-[#5B4636] hover:text-[#2E1E16]'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Cartão de Crédito</span>
                </button>
              </div>
            )}

            {method === 'PIX' ? (
              <form onSubmit={handleConfirmPix} className="space-y-4">
                <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5 space-y-4">
                  {/* Alternância entre QR oficial do Banco Inter (valor livre, sem expiração) e Copia e Cola com valor */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE8DC]">
                    <span className="text-xs font-medium text-[#5B4636]">
                      PIX Estático · Sem validade/expiração
                    </span>
                    <div className="flex items-center gap-1 p-0.5 bg-[#FAF7F2] border border-[#E6DFD3] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setPixMode('open')}
                        className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          pixMode === 'open'
                            ? 'bg-[#2E1E16] text-white'
                            : 'text-[#5B4636] hover:text-[#2E1E16]'
                        }`}
                      >
                        QR Banco Inter (Livre)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPixMode('exact')}
                        className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          pixMode === 'exact'
                            ? 'bg-[#2E1E16] text-white'
                            : 'text-[#5B4636] hover:text-[#2E1E16]'
                        }`}
                      >
                        Com valor ({formatBrl(amount)})
                      </button>
                    </div>
                  </div>

                  {/* QR Code Visual */}
                  <div className="flex flex-col items-center text-center">
                    {pixMode === 'open' && staticInterImage ? (
                      <div className="bg-white border border-[#E6DFD3] rounded-xl p-2 shadow-xs max-w-[260px] w-full">
                        <img
                          src={staticInterImage}
                          alt="QR Code PIX Estático Banco Inter - Pedro Antonio Mateus Ignacio Rosa"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto rounded-lg object-contain"
                        />
                      </div>
                    ) : generatedQrUrl ? (
                      <div className="bg-white border border-[#E6DFD3] rounded-xl p-3 shadow-xs">
                        <img
                          src={generatedQrUrl}
                          alt="QR Code PIX Estático"
                          className="w-52 h-52 object-contain"
                        />
                      </div>
                    ) : null}

                    <p className="text-xs text-[#5B4636] mt-3 max-w-sm">
                      {pixMode === 'open'
                        ? `Abra o app do seu banco, escaneie o QR Code oficial do ${pixBankName} e informe o valor de ${formatBrl(amount)} (ou o valor que desejar).`
                        : `QR Code estático com o valor de ${formatBrl(amount)} já preenchido.`}
                    </p>
                  </div>

                  {/* Dados oficiais do Favorecido + Chave PIX CPF */}
                  <div className="space-y-2.5">
                    <div className="bg-[#FAF7F2] border border-[#E6DFD3] rounded-xl p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#8B6E4E]">
                          Chave PIX Oficial ({pixKeyType.toUpperCase()}) · {pixBankName}
                        </p>
                        <p className="font-mono text-sm font-semibold text-[#2E1E16] truncate mt-0.5">
                          {displayKey}
                        </p>
                        <p className="text-xs text-[#5B4636] truncate mt-0.5">
                          Titular: {pixAccountName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(displayKey, 'key')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-3 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#F5EFE6] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        {copiedType === 'key' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#2F5233]" />
                            <span>Copiada</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar Chave</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="bg-[#FAF7F2] border border-[#E6DFD3] rounded-xl p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#8B6E4E]">
                          PIX Copia e Cola Estático {pixMode === 'exact' ? `(${formatBrl(amount)})` : '(Valor Livre)'}
                        </p>
                        <p className="font-mono text-xs text-[#5B4636] truncate mt-0.5">
                          {pixCopyPasteCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(pixCopyPasteCode, 'code')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2E1E16] px-3 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#463126] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        {copiedType === 'code' ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar Código</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Registro de quem presenteou */}
                <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5 space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636]">
                    Após fazer o PIX, avise os noivos:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="Seu nome completo *"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#8B6E4E]"
                    />
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="Seu e-mail (opcional)"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#8B6E4E]"
                    />
                  </div>
                  <input
                    type="text"
                    value={donorMessage}
                    onChange={(e) => setDonorMessage(e.target.value)}
                    placeholder="Deixe uma mensagem carinhosa (opcional)"
                    className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#8B6E4E]"
                  />

                  {errorMsg && <p className="text-xs text-[#7D2D2D]">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-full bg-[#2E1E16] text-[#FAF7F2] py-3 px-6 text-sm font-medium hover:bg-[#463126] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {isSubmitting ? 'Registrando presente...' : 'Já fiz o PIX · Confirmar Presente'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleConfirmCard} className="space-y-4">
                <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs text-[#2F5233] bg-[#EEF4EB] border border-[#C6DEC0] rounded-xl px-3.5 py-2.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      Parcelamento em até {maxInstallments}x · Dados protegidos sem armazenamento do cartão.
                    </span>
                  </div>

                  {externalCardLink && (
                    <div className="bg-[#FAF7F2] border border-[#D8CFC0] rounded-xl p-4 space-y-3">
                      <p className="text-xs text-[#5B4636]">
                        Clique abaixo para pagar diretamente via{' '}
                        <strong>{profile.creditCardProviderName || 'Checkout Seguro'}</strong> e depois confirme seu nome abaixo:
                      </p>
                      <a
                        href={externalCardLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-[#2E1E16] text-white py-2.5 px-4 text-sm font-medium hover:bg-[#463126] transition-colors"
                      >
                        <span>Abrir Checkout no Cartão</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Seu Nome *</label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder="Nome completo"
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5B4636] mb-1">Parcelas</label>
                      <select
                        value={installments}
                        onChange={(e) => setInstallments(Number(e.target.value))}
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm tabular-nums"
                      >
                        {Array.from({ length: maxInstallments }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}x de {formatBrl(amount / n)} sem juros
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {!externalCardLink && (
                    <>
                      <div>
                        <label className="block text-xs text-[#5B4636] mb-1">Número do Cartão</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardNumberInput(e.target.value))}
                          placeholder="0000 0000 0000 0000"
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-1">
                          <label className="block text-xs text-[#5B4636] mb-1">Validade</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                            placeholder="MM/AA"
                            className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-mono"
                          />
                        </div>
                        <div className="sm:col-span-1">
                          <label className="block text-xs text-[#5B4636] mb-1">CVV</label>
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                            placeholder="123"
                            className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-mono"
                          />
                        </div>
                        <div className="sm:col-span-1">
                          <label className="block text-xs text-[#5B4636] mb-1">Titular</label>
                          <input
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            placeholder="COMO NO CARTÃO"
                            className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm uppercase"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <input
                    type="text"
                    value={donorMessage}
                    onChange={(e) => setDonorMessage(e.target.value)}
                    placeholder="Mensagem para os noivos (opcional)"
                    className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                  />

                  {errorMsg && <p className="text-xs text-[#7D2D2D]">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-full bg-[#2E1E16] text-[#FAF7F2] py-3 px-6 text-sm font-medium hover:bg-[#463126] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {isSubmitting
                      ? 'Confirmando...'
                      : externalCardLink
                      ? 'Confirmar Presente Pago no Cartão'
                      : `Presentear (${installments}x de ${formatBrl(amount / installments)})`}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
