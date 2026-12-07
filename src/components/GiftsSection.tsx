import React, { useMemo, useState } from 'react';
import { Gift, QrCode } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { GiftCategory, GiftItem } from '../types/wedding';
import { GiftArtFallback } from './BotanicalOrnament';
import { PaymentModal } from './PaymentModal';

const CATEGORY_LABELS: Record<'all' | GiftCategory, string> = {
  all: 'Todos',
  honeymoon: 'Lua de Mel',
  home: 'Casa Nova',
  experiences: 'Experiências',
  fun: 'Festa & Diversão',
};

export const GiftsSection: React.FC = () => {
  const { giftItems } = useWedding();
  const [selectedCategory, setSelectedCategory] = useState<'all' | GiftCategory>('all');
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState<number>(150);

  const filteredGifts = useMemo(() => {
    if (selectedCategory === 'all') return giftItems;
    return giftItems.filter((g) => g.category === selectedCategory);
  }, [giftItems, selectedCategory]);

  return (
    <section id="presentes" className="py-20 px-4 sm:px-6 bg-[#FAF7F2]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8B6E4E] mb-3">
            Carinho em forma de experiência
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2E1E16]">
            Lista de Presentes
          </h2>
          <p className="text-sm sm:text-base text-[#5B4636] mt-3 max-w-2xl mx-auto">
            Sua presença já é o nosso maior presente. Caso deseje nos abençoar nesta nova fase, escolha uma cota abaixo ou contribua com qualquer valor via PIX ou cartão.
          </p>
        </div>

        {/* Filtros + Contribuição livre */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(CATEGORY_LABELS) as Array<'all' | GiftCategory>).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#2E1E16] text-[#FAF7F2]'
                    : 'bg-white border border-[#E6DFD3] text-[#5B4636] hover:bg-[#F5EFE6]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveGift(null);
              setCustomModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#C5A059] bg-white px-5 py-2 text-xs sm:text-sm font-medium text-[#2E1E16] hover:bg-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <QrCode className="w-4 h-4 text-[#8B6E4E]" />
            <span>Presentear Outro Valor</span>
          </button>
        </div>

        {/* Grid de presentes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGifts.map((gift) => (
            <article
              key={gift.id}
              className="group bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:border-[#C5A059] transition-colors"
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
                    {CATEGORY_LABELS[gift.category] || 'Presente'}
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
          <div className="bg-[#FAF7F2] border border-[#DFD4C2] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-xl space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#8B6E4E]">
                Contribuição Livre
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#2E1E16] mt-1">
                Escolha o valor do presente
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[100, 200, 350, 500, 800, 1000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCustomAmount(val)}
                  className={`py-2 rounded-xl border text-sm font-medium tabular-nums cursor-pointer ${
                    customAmount === val
                      ? 'bg-[#2E1E16] text-white border-[#2E1E16]'
                      : 'bg-white text-[#2E1E16] border-[#D8CFC0]'
                  }`}
                >
                  R$ {val}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs text-[#5B4636] mb-1.5">
                Ou digite outro valor (R$)
              </label>
              <input
                type="number"
                min={10}
                max={50000}
                value={customAmount}
                onChange={(e) => setCustomAmount(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-[#D8CFC0] bg-white px-4 py-2.5 text-sm tabular-nums"
              />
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
                type="button"
                onClick={() => {
                  setCustomModalOpen(false);
                  setActiveGift({
                    id: 'custom_gift',
                    title: 'Presente Livre para Giovana & Alex',
                    description: 'Contribuição especial de casamento.',
                    price: customAmount,
                    category: 'honeymoon',
                    imageUrl: 'svg:honeymoon',
                  });
                }}
                className="flex-1 rounded-full bg-[#2E1E16] text-white py-2.5 text-sm font-medium cursor-pointer"
              >
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
