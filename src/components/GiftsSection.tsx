import React, { useMemo, useState } from 'react';
import { Gift, QrCode, Search } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { GiftCategory, GiftItem } from '../types/wedding';
import { BotanicalDivider, CallaLilyCorner, GiftArtFallback } from './BotanicalOrnament';
import { PaymentModal } from './PaymentModal';

type GiftFilterTab = 'all' | 'upTo250' | 'from250To600' | 'above600';

const FILTER_LABELS: Record<GiftFilterTab, string> = {
  all: 'Todos',
  upTo250: 'Até R$ 250',
  from250To600: 'R$ 250 a R$ 600',
  above600: 'Acima de R$ 600',
};

const CATEGORY_LABELS: Record<GiftCategory, string> = {
  honeymoon: 'Lua de Mel',
  home: 'Casa Nova',
  experiences: 'Experiências',
  fun: 'Festa & Diversão',
};

export const GiftsSection: React.FC = () => {
  const { giftItems } = useWedding();
  const [selectedFilter, setSelectedFilter] = useState<GiftFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const minGiftPrice = useMemo(() => {
    const prices = giftItems
      .map((g) => Number(g.price))
      .filter((p) => Number.isFinite(p) && p > 0);
    return prices.length > 0 ? Math.min(...prices) : 80;
  }, [giftItems]);

  const minGiftPriceFormatted = useMemo(
    () =>
      minGiftPrice.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }),
    [minGiftPrice]
  );

  const [customAmountInput, setCustomAmountInput] = useState<string>('150');

  const parsedCustomAmount = useMemo(() => {
    const normalized = customAmountInput.trim().replace(',', '.');
    if (!normalized) return NaN;
    const num = Number(normalized);
    return Number.isFinite(num) ? num : NaN;
  }, [customAmountInput]);

  const isCustomAmountValid =
    Number.isFinite(parsedCustomAmount) && parsedCustomAmount >= minGiftPrice;

  const quickAmounts = useMemo(() => {
    const candidates = [minGiftPrice, 150, 300, 500, 1000, 1500, 2000, 3000];
    const uniqueValid = Array.from(
      new Set(candidates.filter((v) => v >= minGiftPrice))
    ).sort((a, b) => a - b);
    return uniqueValid.slice(0, 6);
  }, [minGiftPrice]);

  const filteredGifts = useMemo(() => {
    const q = searchQuery
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return giftItems.filter((g) => {
      if (selectedFilter === 'upTo250' && g.price > 250) return false;
      if (selectedFilter === 'from250To600' && (g.price <= 250 || g.price > 600)) return false;
      if (selectedFilter === 'above600' && g.price <= 600) return false;

      if (!q) return true;
      const titleNorm = g.title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return titleNorm.includes(q);
    });
  }, [giftItems, selectedFilter, searchQuery]);

  return (
    <section id="presentes" className="relative overflow-hidden py-20 px-4 sm:px-6 scroll-mt-20">
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="relative overflow-hidden max-w-3xl mx-auto text-center mb-10 space-y-3 bg-[#FAF7F2]/88 backdrop-blur-sm border border-[#E6DFD3]/90 rounded-3xl px-6 sm:px-10 py-6 shadow-xs">
          <CallaLilyCorner className="w-32 sm:w-40 absolute -top-10 -right-8 rotate-[-155deg] opacity-35 sm:opacity-55" />
          <p className="relative z-10 text-xs tracking-[0.26em] uppercase text-[#8B6E4E]">
            Carinho em forma de experiência
          </p>
          <h2 className="relative z-10 font-serif text-3xl sm:text-4xl font-semibold text-[#2E1E16]">
            Lista de Presentes
          </h2>
          <BotanicalDivider className="relative z-10" />
          <p className="relative z-10 text-sm sm:text-base text-[#5B4636] max-w-2xl mx-auto">
            Sua presença já é o nosso maior presente. Caso deseje nos abençoar nesta nova fase, escolha um item abaixo ou contribua com qualquer valor via PIX ou cartão.
          </p>
        </div>

        {/* Filtros + Busca + Contribuição livre */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(FILTER_LABELS) as GiftFilterTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedFilter === tab
                    ? 'bg-[#2E1E16] text-[#FAF7F2]'
                    : 'bg-white border border-[#E6DFD3] text-[#5B4636] hover:bg-[#F5EFE6]'
                }`}
              >
                {FILTER_LABELS[tab]}
                {tab === 'all' ? ` (${giftItems.length})` : ''}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8B6E4E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar presente..."
                className="w-full sm:w-56 rounded-full border border-[#D8CFC0] bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#2E1E16] placeholder:text-[#9A8B7A] focus:outline-none focus:border-[#8B6E4E]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveGift(null);
                if (!Number.isFinite(parsedCustomAmount) || parsedCustomAmount < minGiftPrice) {
                  setCustomAmountInput(String(Math.max(150, minGiftPrice)));
                }
                setCustomModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C5A059] bg-white px-5 py-2 text-xs sm:text-sm font-medium text-[#2E1E16] hover:bg-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
            >
              <QrCode className="w-4 h-4 text-[#8B6E4E]" />
              <span>Presentear Outro Valor</span>
            </button>
          </div>
        </div>

        {/* Grid de presentes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGifts.map((gift) => (
            <article
              key={gift.id}
              className="group bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:border-[#C5A059] transition-colors"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5EFE6]">
                  <GiftArtFallback
                    imageUrl={gift.imageUrl}
                    title={gift.title}
                    category={gift.category}
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs text-[#8B6E4E] mb-1">
                    {CATEGORY_LABELS[gift.category] || 'Casa Nova'}
                    {gift.isPopular ? ' · Muito escolhido' : ''}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#2E1E16] leading-snug">
                    {gift.title}
                  </h3>
                  <p className="text-sm text-[#5B4636] mt-2 leading-relaxed">
                    {gift.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-[#F2ECE1] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#8B6E4E]">Valor</p>
                  <p className="text-lg font-semibold text-[#2E1E16] tabular-nums">
                    {gift.price.toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCustomModalOpen(false);
                    setActiveGift(gift);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-[#FAF7F2] px-4 py-2.5 text-xs font-medium hover:bg-[#463126] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Presentear</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Modal de Pagamento de Presente */}
      {activeGift && (
        <PaymentModal gift={activeGift} onClose={() => setActiveGift(null)} />
      )}

      {/* Modal de Presente com Valor Livre */}
      {customModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2E1E16]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!isCustomAmountValid) return;
              setCustomModalOpen(false);
              setActiveGift({
                id: 'custom_gift',
                title: 'Presente Livre para Giovana & Alex',
                description: 'Contribuição especial de casamento.',
                price: Number(parsedCustomAmount.toFixed(2)),
                category: 'honeymoon',
                imageUrl: 'photo:gift_custom',
              });
            }}
            className="bg-[#FAF7F2] border border-[#DFD4C2] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-xl space-y-5"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#8B6E4E]">
                Contribuição Livre
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#2E1E16] mt-1">
                Escolha o valor do presente
              </h3>
              <p className="text-xs text-[#6B5A48] mt-1">
                Valor mínimo de {minGiftPriceFormatted} e livre para qualquer quantia acima, inclusive acima de R$ 1.000.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {quickAmounts.map((val) => {
                const isSelected =
                  Number.isFinite(parsedCustomAmount) && Math.abs(parsedCustomAmount - val) < 0.01;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCustomAmountInput(String(val))}
                    className={`py-2 px-2 rounded-xl border text-sm font-medium tabular-nums cursor-pointer ${
                      isSelected
                        ? 'bg-[#2E1E16] text-white border-[#2E1E16]'
                        : 'bg-white text-[#2E1E16] border-[#D8CFC0] hover:bg-[#F5EFE6]'
                    }`}
                  >
                    {val.toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                      minimumFractionDigits: Number.isInteger(val) ? 0 : 2,
                      maximumFractionDigits: Number.isInteger(val) ? 0 : 2,
                    })}
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="custom-gift-amount"
                className="block text-xs text-[#5B4636] mb-1.5"
              >
                Ou digite o valor desejado (R$)
              </label>
              <input
                id="custom-gift-amount"
                type="number"
                min={minGiftPrice}
                step="0.01"
                value={customAmountInput}
                onChange={(e) => setCustomAmountInput(e.target.value)}
                placeholder={`Mínimo ${minGiftPriceFormatted}`}
                className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm tabular-nums focus:outline-none ${
                  isCustomAmountValid
                    ? 'border-[#D8CFC0] focus:border-[#8B6E4E]'
                    : 'border-[#B8544B] focus:border-[#9E3B33]'
                }`}
              />
              {!isCustomAmountValid && (
                <p className="mt-1.5 text-xs text-[#9E3B33]">
                  O valor mínimo permitido é {minGiftPriceFormatted} (menor valor dos presentes cadastrados).
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="flex-1 rounded-full border border-[#D8CFC0] py-2.5 text-sm text-[#5B4636] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!isCustomAmountValid}
                className="flex-1 rounded-full bg-[#2E1E16] text-white py-2.5 text-sm font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
