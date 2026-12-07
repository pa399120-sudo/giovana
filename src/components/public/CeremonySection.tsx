import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { parseWeddingDateString } from '../../utils/dateUtils';
import { 
  Church, 
  PartyPopper, 
  MapPin, 
  Clock, 
  CalendarPlus, 
  Sparkles, 
  Shirt, 
  Info,
  ExternalLink,
  Check,
  Ban,
  CheckCircle2,
  Heart
} from 'lucide-react';
import { VenueStationeryShowcase } from './BotanicalOrnaments';

export const CeremonySection: React.FC = () => {
  const { profile } = useWedding();
  const [calendarSaved, setCalendarSaved] = useState(false);

  // Generate Google Calendar Link
  const generateGoogleCalendarUrl = () => {
    const title = encodeURIComponent(`Casamento de ${profile.partner1} & ${profile.partner2}`);
    const details = encodeURIComponent(
      `Celebração do casamento de ${profile.partner1} & ${profile.partner2}.\nCerimônia às ${profile.ceremonyTime} no ${profile.ceremonyVenue}.\nRecepção às ${profile.receptionTime} no ${profile.receptionVenue}.\nTraje: ${profile.dressCode}.`
    );
    const location = encodeURIComponent(`${profile.ceremonyVenue} - ${profile.ceremonyAddress}`);
    
    const parsed = parseWeddingDateString(profile.weddingDate);
    const y = parsed.year;
    const m = String(parsed.month + 1).padStart(2, '0');
    const d = String(parsed.day).padStart(2, '0');
    const [h, min] = (profile.ceremonyTime || '16:30').split(':').map(Number);
    const startHour = isNaN(h) ? 16 : h;
    const startMin = isNaN(min) ? 30 : min;
    const startDate = `${y}${m}${d}T${String(startHour).padStart(2, '0')}${String(startMin).padStart(2, '0')}00Z`;
    const endDate = `${y}${m}${d}T${String((startHour + 8) % 24).padStart(2, '0')}${String(startMin).padStart(2, '0')}00Z`;
    const dates = `${startDate}/${endDate}`;
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  };

  const handleCalendarClick = () => {
    setCalendarSaved(true);
    setTimeout(() => setCalendarSaved(false), 3000);
  };

  return (
    <section id="cerimonia" className="py-20 bg-[#FAF7F2] border-y border-[#DFD3C3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-2 mb-2 text-[#8C6D3F]">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">O Grande Encontro</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2E1E16] [text-wrap:balance]">
            Cerimônia &amp; Festa
          </h2>
          <div className="w-16 h-0.5 bg-[#8C6D3F] mx-auto my-4" />
          <p className="text-sm sm:text-base text-[#5C4435] font-light">
            Preparamos cada detalhe para que esse dia seja mágico para todos nós.
          </p>
        </div>

        {/* Venue Architectural Engraving & Schedule Showcase (No Photos) */}
        <VenueStationeryShowcase
          ceremonyVenue={profile.ceremonyVenue || 'Espaço da Cerimônia'}
          ceremonyAddress={profile.ceremonyAddress || ''}
          ceremonyTime={profile.ceremonyTime || '16:30'}
          receptionTime={profile.receptionTime || '18:00'}
          dressCode={profile.dressCode || 'Esporte Fino'}
        />

        {/* 2 Main Cards: Cerimônia & Recepção */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          
          {/* Cerimônia Card */}
          <div className="bg-[#FFFDF9] rounded-2xl p-6 sm:p-8 border border-[#DFD3C3] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#F4EFE6] border border-[#DFD3C3] flex items-center justify-center text-[#8C6D3F] mb-4">
                <Church className="w-6 h-6" />
              </div>

              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl font-bold text-[#2E1E16]">
                  Cerimônia Religiosa
                </h3>
                <div className="flex items-center gap-1 text-xs font-semibold text-[#2E1E16] bg-[#F4EFE6] px-2.5 py-1 rounded-full border border-[#DFD3C3]">
                  <Clock className="w-3.5 h-3.5 text-[#8C6D3F]" />
                  <span>{profile.ceremonyTime}</span>
                </div>
              </div>

              <p className="text-sm font-semibold text-[#2E1E16] mt-3">
                {profile.ceremonyVenue}
              </p>
              
              <div className="flex items-start gap-2 text-xs text-[#5C4435] mt-2">
                <MapPin className="w-4 h-4 text-[#8C6D3F] shrink-0 mt-0.5" />
                <span>{profile.ceremonyAddress}</span>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-[#F6F2EB] border border-[#DFD3C3] text-[11px] text-[#3D281D] flex items-start gap-2">
                <Info className="w-4 h-4 text-[#8C6D3F] shrink-0 mt-0.5" />
                <span>Pedimos a gentileza de chegar com 20 minutos de antecedência para a acomodação de todos.</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#EFE9DE] flex flex-wrap gap-2">
              <a
                href={profile.ceremonyMapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E1E16] hover:bg-[#3D281D] text-[#FAF7F2] text-xs font-semibold transition"
              >
                <MapPin className="w-3.5 h-3.5 text-[#D6B88D]" />
                <span>Ver no Mapa</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            </div>
          </div>

          {/* Recepção Card */}
          <div className="bg-[#FFFDF9] rounded-2xl p-6 sm:p-8 border border-[#DFD3C3] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#F4EFE6] border border-[#DFD3C3] flex items-center justify-center text-[#6E7A52] mb-4">
                <PartyPopper className="w-6 h-6" />
              </div>

              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl font-bold text-[#2E1E16]">
                  Recepção &amp; Festa
                </h3>
                <div className="flex items-center gap-1 text-xs font-semibold text-[#2E1E16] bg-[#F4EFE6] px-2.5 py-1 rounded-full border border-[#DFD3C3]">
                  <Clock className="w-3.5 h-3.5 text-[#6E7A52]" />
                  <span>{profile.receptionTime}</span>
                </div>
              </div>

              <p className="text-sm font-semibold text-[#2E1E16] mt-3">
                {profile.receptionVenue}
              </p>
              
              <div className="flex items-start gap-2 text-xs text-[#5C4435] mt-2">
                <MapPin className="w-4 h-4 text-[#8C6D3F] shrink-0 mt-0.5" />
                <span>{profile.receptionAddress}</span>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-[#F6F2EB] border border-[#DFD3C3] text-[11px] text-[#3D281D] flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#6E7A52] shrink-0 mt-0.5" />
                <span>Coquetel de boas-vindas com ilha de drinks e buffet gastronômico completo.</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#EFE9DE] flex flex-wrap gap-2">
              <a
                href={generateGoogleCalendarUrl()}
                target="_blank"
                rel="noreferrer"
                onClick={handleCalendarClick}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8C6D3F] hover:bg-[#755A32] text-white text-xs font-semibold shadow-2xs transition"
              >
                {calendarSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Adicionado à Agenda!</span>
                  </>
                ) : (
                  <>
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Salvar na Minha Agenda</span>
                  </>
                )}
              </a>
            </div>
          </div>

        </div>

        {/* Dress Code & Color Palettes Card */}
        <div className="bg-[#FFFDF9] rounded-3xl p-6 sm:p-10 border border-[#DFD3C3] shadow-sm space-y-8">
          
          {/* Main Info */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-[#EFE9DE]">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-[#8C6D3F]">
                <Shirt className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Código de Vestimenta (Dress Code)</span>
              </div>
              <h4 className="font-serif text-3xl font-bold text-[#2E1E16]">
                {profile.dressCode}
              </h4>
              <p className="text-xs sm:text-sm text-[#5C4435] leading-relaxed font-light">
                {profile.dressCodeDescription}
              </p>
            </div>

            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#DFD3C3] shrink-0 lg:max-w-xs">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2E1E16] mb-1">
                <Sparkles className="w-3.5 h-3.5 text-[#8C6D3F]" />
                <span>Dica de Estilo &amp; Conforto</span>
              </div>
              <p className="text-[11px] text-[#5C4435] leading-relaxed font-light">
                O evento mescla cerimônia ao entardecer no jardim e salão climatizado. Recomendamos calçados confortáveis para gramado ou saltos em bloco.
              </p>
            </div>
          </div>

          {/* Color Palettes: Allowed vs Forbidden */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. PALETA RECOMENDADA / INSPIRACIONAL */}
            <div className="bg-[#FAF7F2] p-5 sm:p-6 rounded-2xl border border-[#DFD3C3] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#4E5A36] mb-1">
                  <CheckCircle2 className="w-4 h-4 text-[#6E7A52] shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Paleta de Cores Inspiracional (Liberadas)
                  </span>
                </div>
                <p className="text-[11px] text-[#5C4435] mb-4 font-light">
                  Tons elegantes, florais, pastéis e terrosos suaves que combinam perfeitamente com a atmosfera do nosso casamento:
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  {profile.dressCodePalette.map((color, idx) => (
                    <div key={idx} className="group flex flex-col items-center gap-1.5">
                      <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shadow-2xs border-2 border-white ring-1 ring-[#DFD3C3] transition-transform group-hover:scale-110 cursor-default"
                        style={{ backgroundColor: color }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#DFD3C3]/70 flex items-center gap-1.5 text-[11px] text-[#5C4435]">
                <span className="w-2 h-2 rounded-full bg-[#6E7A52] inline-block" />
                <span>Cores livres para todos os convidados e convidadas.</span>
              </div>
            </div>

            {/* 2. PALETA DE CORES NÃO PERMITIDAS / RESERVADAS */}
            <div className="bg-[#F6F2EB] p-5 sm:p-6 rounded-2xl border border-[#CBB89D] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#2E1E16] mb-1">
                  <Ban className="w-4 h-4 text-[#8C6D3F] shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Cores Reservadas &amp; A Evitar (Não Usar)
                  </span>
                </div>
                <p className="text-[11px] text-[#5C4435] mb-4 font-light">
                  Pedimos com carinho a gentileza de evitar as seguintes cores:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(profile.dressCodeForbiddenPalette || [
                    { name: 'Branco', color: '#FFFFFF', reason: 'Exclusivo da Noiva' },
                    { name: 'Amarelo', color: '#EFE5A0', reason: 'Evitar no Altar' },
                    { name: 'Nude', color: '#9B7F6D', reason: 'Reservado' },
                    { name: 'Azul', color: '#486B8E', reason: 'Reservado' },
                  ]).map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-[#FFFDF9] rounded-xl p-2.5 border border-[#DFD3C3] shadow-2xs flex items-center gap-3"
                    >
                      <div className="relative shrink-0">
                        <div
                          className="w-8 h-8 rounded-full border border-[#2E1E16]/70 shadow-2xs"
                          style={{ backgroundColor: item.color }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-full h-0.5 bg-[#2E1E16]/75 rotate-45 rounded-full" />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <span className="font-semibold text-xs text-[#2E1E16] block truncate">
                          {item.name}
                        </span>
                        <span className="inline-block text-[9.5px] font-medium text-[#6B5446] bg-[#F4EFE6] px-1.5 py-0.5 rounded border border-[#DFD3C3]">
                          {item.reason}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {profile.dressCodeForbiddenNotes && (
                <div className="mt-4 pt-3 border-t border-[#DFD3C3] text-[10.5px] text-[#5C4435] italic leading-relaxed">
                  *{profile.dressCodeForbiddenNotes}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
