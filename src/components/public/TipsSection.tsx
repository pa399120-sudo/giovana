import React from 'react';
import { useWedding } from '../../context/WeddingContext';
import {
  Building2,
  Scissors,
  Car,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const TipsSection: React.FC = () => {
  const { profile } = useWedding();
  const venueLabel = profile.ceremonyVenue || 'o espaço da cerimônia';
  const addressQuery = encodeURIComponent(profile.ceremonyAddress || venueLabel);

  const tips = [
    {
      icon: Building2,
      title: 'Hospedagem Próxima',
      description: `Recomendamos reservar sua hospedagem nas proximidades de ${venueLabel} com antecedência para aproveitar a celebração com tranquilidade.`,
      actionLabel: 'Ver Hotéis Próximos',
      url: `https://maps.google.com/?q=Hoteis+perto+de+${addressQuery}`,
    },
    {
      icon: Scissors,
      title: 'Cabelo & Maquiagem',
      description:
        'Salões e profissionais da região costumam ter agenda concorrida aos sábados — garanta seu horário com antecedência.',
      actionLabel: 'Ver Salões na Região',
      url: `https://maps.google.com/?q=Salao+de+Beleza+perto+de+${addressQuery}`,
    },
    {
      icon: Car,
      title: 'Estacionamento & Acesso',
      description: `Confira a melhor rota até ${venueLabel} (${profile.ceremonyAddress}) e chegue com cerca de 20 minutos de antecedência.`,
      actionLabel: 'Como Chegar',
      url:
        profile.ceremonyMapUrl ||
        `https://maps.google.com/?q=${addressQuery}`,
    },
  ];

  return (
    <section id="dicas" className="py-20 bg-[#FAF7F2] border-t border-[#DFD3C3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-2 mb-2 text-[#8C6D3F]">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Informações Úteis</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2E1E16]">
            Dicas Para os Convidados
          </h2>
          <div className="w-16 h-0.5 bg-[#8C6D3F] mx-auto my-4" />
          <p className="text-xs sm:text-sm text-[#5C4435] font-light">
            Facilidades e recomendações para que sua experiência seja o mais confortável e agradável possível.
          </p>
        </div>

        {/* Tips Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tips.map((tip, idx) => {
            const Icon = tip.icon;
            return (
              <div
                key={idx}
                className="bg-[#FFFDF9] rounded-2xl p-6 border border-[#DFD3C3] shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#F4EFE6] border border-[#DFD3C3] text-[#8C6D3F] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#2E1E16]">
                    {tip.title}
                  </h3>
                  <p className="text-xs text-[#5C4435] mt-2 leading-relaxed font-light">
                    {tip.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EFE9DE]">
                  <a
                    href={tip.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D3F] hover:text-[#2E1E16] transition"
                  >
                    <span>{tip.actionLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
