import React from 'react';
import { useWedding } from '../../context/WeddingContext';
import { Heart, Sparkles } from 'lucide-react';
import { StoryStationeryPlaque } from './BotanicalOrnaments';

export const StorySection: React.FC = () => {
  const { profile } = useWedding();

  const timelineMilestones = [
    {
      year: '2020',
      title: 'O Primeiro Olhar',
      description: 'Uma conversa sem pretensões em uma cafeteria de outono que durou mais de quatro horas sem vermos o tempo passar.',
    },
    {
      year: '2021',
      title: 'O Início do Namoro',
      description: 'Sob o céu estrelado em Campos do Jordão, dissemos nosso primeiro sim para uma vida inteira de cumplicidade.',
    },
    {
      year: '2023',
      title: 'Nosso Primeiro Lar & Pet',
      description: 'Montamos nosso cantinho com plantas, livros e adotamos nosso parceiro de quatro patas.',
    },
    {
      year: '2025',
      title: 'O Grande Pedido',
      description: 'Durante uma viagem inesquecível ao pôr do sol na praia, veio a pergunta mais doce: "Quer casar comigo?".',
    },
    {
      year: '2026',
      title: 'O Grande Dia',
      description: 'O momento de reunir as pessoas que mais amamos no mundo para celebrar a nossa união eterna.',
    },
  ];

  return (
    <section id="historia" className="py-20 px-4 sm:px-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <div className="flex items-center justify-center gap-2 mb-2 text-[#8C6D3F]">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Nossa Jornada</span>
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2E1E16] [text-wrap:balance]">
          {profile.ourStoryTitle}
        </h2>
        <div className="w-16 h-0.5 bg-[#8C6D3F] mx-auto my-4" />
        <p className="text-sm sm:text-base text-[#5C4435] leading-relaxed font-light">
          {profile.ourStoryText}
        </p>
      </div>

      {/* Grid: Stationery Plaque & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Couple Stationery Seal Plaque (No Couple Photos) */}
        <div className="lg:col-span-5 relative">
          <StoryStationeryPlaque
            partner1={profile.partner1}
            partner2={profile.partner2}
            monogram={profile.monogram || 'G & A'}
            tagline={
              profile.tagline ||
              'Com grande alegria e amor, convidamos você para celebrar conosco o início do nosso para sempre.'
            }
            weddingDate={profile.weddingDate}
            ceremonyVenue={profile.ceremonyVenue || 'Espaço da Cerimônia'}
          />
        </div>

        {/* Timeline Milestones */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative border-l-2 border-[#DFD3C3] ml-4 sm:ml-6 pl-6 sm:pl-8 space-y-8">
            {timelineMilestones.map((item, index) => (
              <div key={index} className="relative group">
                {/* Node indicator */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-[#FAF7F2] border-2 border-[#8C6D3F] flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs">
                  <Heart className="w-3 h-3 text-[#6E7A52] fill-[#6E7A52]" />
                </div>

                <div>
                  <span className="text-xs font-semibold text-[#8C6D3F] tracking-wider uppercase block">
                    {item.year}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#2E1E16] mt-0.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C4435] mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </section>
  );
};
