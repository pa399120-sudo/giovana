import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Lock, MapPin, Palette } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import {
  BotanicalCornerTopLeft,
  BotanicalCrest,
  BotanicalDivider,
} from './components/BotanicalOrnament';
import { MusicPlayer } from './components/MusicPlayer';
import { GiftsSection } from './components/GiftsSection';
import { RsvpSection } from './components/RsvpSection';
import { MuralSection } from './components/MuralSection';
import { AdminPanel } from './components/AdminPanel';

function useCountdown(targetIso: string) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const update = () => {
      const target = new Date(targetIso).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  return timeLeft;
}

const WeddingExperience: React.FC = () => {
  const { profile } = useWedding();
  const [adminOpen, setAdminOpen] = useState(false);
  const countdown = useCountdown(profile.weddingDate || '2027-05-08T16:30');

  const formattedDateLine = (() => {
    const dt = new Date(profile.weddingDate || '2027-05-08T16:30');
    if (Number.isNaN(dt.getTime())) return '08 de Maio de 2027 · às 16h30';
    const day = String(dt.getDate()).padStart(2, '0');
    const month = dt.toLocaleDateString('pt-BR', { month: 'long' });
    const year = dt.getFullYear();
    return `${day} de ${month} de ${year} · às ${profile.ceremonyTime || '16:30'}`;
  })();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2E1E16] flex flex-col">
      {/* Top Bar: 3 clean zones */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E6DFD3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            className="font-serif text-xl font-semibold tracking-[0.12em] text-[#2E1E16] whitespace-nowrap shrink-0"
          >
            {profile.monogram || 'G & A'}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#5B4636]">
            <a
              href="#historia"
              className="hover:text-[#2E1E16] transition-colors whitespace-nowrap shrink-0"
            >
              História
            </a>
            <a
              href="#cerimonia"
              className="hover:text-[#2E1E16] transition-colors whitespace-nowrap shrink-0"
            >
              Cerimônia
            </a>
            <a
              href="#traje"
              className="hover:text-[#2E1E16] transition-colors whitespace-nowrap shrink-0"
            >
              Traje
            </a>
            <a
              href="#presentes"
              className="hover:text-[#2E1E16] transition-colors whitespace-nowrap shrink-0"
            >
              Presentes
            </a>
            <a
              href="#recados"
              className="hover:text-[#2E1E16] transition-colors whitespace-nowrap shrink-0"
            >
              Recados
            </a>
          </nav>

          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#2E1E16] text-[#FAF7F2] px-4 py-2 text-xs sm:text-sm font-medium hover:bg-[#463126] transition-colors whitespace-nowrap shrink-0"
          >
            Confirmar Presença
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Convite Botânico (Sem Fotos dos Noivos) */}
        <section id="inicio" className="py-12 sm:py-16 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="relative bg-white border border-[#DFD4C2] rounded-3xl px-6 py-12 sm:px-14 sm:py-16 text-center shadow-xs overflow-hidden">
              <BotanicalCornerTopLeft className="w-28 h-28 sm:w-40 sm:h-40 absolute top-0 left-0 pointer-events-none opacity-85" />
              <BotanicalCornerTopLeft className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 right-0 rotate-180 pointer-events-none opacity-85" />

              {/* Frame hairline interno */}
              <div
                className="absolute inset-4 sm:inset-6 border border-[#EFE8DC] rounded-2xl pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                <BotanicalCrest monogram={profile.monogram || 'G & A'} />

                <div className="space-y-2">
                  <p className="text-xs tracking-[0.28em] uppercase text-[#8B6E4E]">
                    Com a bênção de suas famílias
                  </p>
                  <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#2E1E16] tracking-tight">
                    {profile.partner1} <span className="text-[#C5A059] italic font-normal">&amp;</span>{' '}
                    {profile.partner2}
                  </h1>
                </div>

                <BotanicalDivider />

                <p className="text-sm sm:text-base text-[#5B4636] leading-relaxed max-w-xl mx-auto">
                  {profile.tagline}
                </p>

                <div className="pt-1">
                  <p className="text-xs sm:text-sm tracking-[0.2em] uppercase font-medium text-[#2E1E16]">
                    {formattedDateLine}
                  </p>
                  <p className="text-xs text-[#8B6E4E] mt-1">
                    {profile.ceremonyVenue} · {profile.ceremonyAddress}
                  </p>
                </div>

                {/* Contagem regressiva */}
                <div className="grid grid-cols-4 gap-3 max-w-md mx-auto pt-3">
                  {[
                    { value: countdown.days, label: 'Dias' },
                    { value: countdown.hours, label: 'Horas' },
                    { value: countdown.minutes, label: 'Min' },
                    { value: countdown.seconds, label: 'Seg' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="bg-[#FAF7F2] border border-[#E6DFD3] rounded-xl py-3 px-2"
                    >
                      <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2E1E16] tabular-nums">
                        {String(item.value).padStart(2, '0')}
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#8B6E4E] mt-0.5">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                  <a
                    href="#rsvp"
                    className="rounded-full bg-[#2E1E16] text-[#FAF7F2] px-6 py-3 text-sm font-medium hover:bg-[#463126] transition-colors whitespace-nowrap"
                  >
                    Confirmar Presença
                  </a>
                  <a
                    href="#presentes"
                    className="rounded-full border border-[#D8CFC0] bg-white text-[#2E1E16] px-6 py-3 text-sm font-medium hover:bg-[#FAF7F2] transition-colors whitespace-nowrap"
                  >
                    Lista de Presentes
                  </a>
                </div>
              </div>
            </div>

            {/* Player da música do casal */}
            <div className="mt-6">
              <MusicPlayer />
            </div>
          </div>
        </section>

        {/* Nossa História */}
        <section id="historia" className="py-16 px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <p className="text-xs tracking-[0.26em] uppercase text-[#8B6E4E]">Nossa História</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2E1E16]">
              {profile.ourStoryTitle}
            </h2>
            <BotanicalDivider />
            <p className="text-base text-[#5B4636] leading-relaxed">{profile.ourStoryText}</p>
          </div>
        </section>

        {/* Cerimônia e Recepção */}
        <section id="cerimonia" className="py-16 px-4 sm:px-6 bg-[#F4EFE6]/70 border-y border-[#E6DFD3]">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-xs tracking-[0.26em] uppercase text-[#8B6E4E] mb-3">
                Onde &amp; Quando
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2E1E16]">
                Cerimônia e Recepção
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E6DFD3] rounded-2xl p-8 space-y-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#8B6E4E]">
                  <Calendar className="w-4 h-4" />
                  <span>Cerimônia</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#2E1E16]">
                  {profile.ceremonyVenue}
                </h3>
                <div className="space-y-2 text-sm text-[#5B4636]">
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8B6E4E] shrink-0" />
                    <span>Início pontual às {profile.ceremonyTime}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#8B6E4E] shrink-0 mt-0.5" />
                    <span>{profile.ceremonyAddress}</span>
                  </p>
                </div>
                {profile.ceremonyMapUrl && (
                  <a
                    href={profile.ceremonyMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#FAF7F2] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#8B6E4E]" />
                    <span>Abrir no Google Maps</span>
                  </a>
                )}
              </div>

              <div className="bg-white border border-[#E6DFD3] rounded-2xl p-8 space-y-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#8B6E4E]">
                  <Clock className="w-4 h-4" />
                  <span>Recepção &amp; Festa</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#2E1E16]">
                  {profile.receptionVenue}
                </h3>
                <div className="space-y-2 text-sm text-[#5B4636]">
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8B6E4E] shrink-0" />
                    <span>A partir das {profile.receptionTime}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#8B6E4E] shrink-0 mt-0.5" />
                    <span>{profile.receptionAddress}</span>
                  </p>
                </div>
                <p className="text-xs text-[#7B6958] leading-relaxed">
                  Após a cerimônia, celebraremos juntos no mesmo espaço com jantar, música e muita alegria.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Traje / Dress Code */}
        <section id="traje" className="py-16 px-4 sm:px-6 bg-[#FAF7F2]">
          <div className="max-w-4xl mx-auto bg-white border border-[#E6DFD3] rounded-2xl p-8 sm:p-10 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.24em] uppercase text-[#8B6E4E]">
                <Palette className="w-4 h-4" />
                <span>Código de Vestimenta</span>
              </div>
              <h2 className="font-serif text-3xl font-semibold text-[#2E1E16]">
                {profile.dressCode}
              </h2>
              <p className="text-sm sm:text-base text-[#5B4636] max-w-2xl mx-auto pt-1">
                {profile.dressCodeDescription}
              </p>
            </div>

            {profile.dressCodeForbiddenPalette?.length > 0 && (
              <div className="border-t border-[#EFE8DC] pt-6 space-y-4">
                <p className="text-xs uppercase tracking-[0.18em] text-[#8B6E4E] text-center">
                  Cores Reservadas à Noiva e ao Altar
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {profile.dressCodeForbiddenPalette.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-3 rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-3"
                    >
                      <svg
                        viewBox="0 0 28 28"
                        className="w-7 h-7 shrink-0"
                        aria-hidden="true"
                      >
                        <circle
                          cx="14"
                          cy="14"
                          r="13"
                          fill={item.color}
                          stroke="#D8CFC0"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-[#2E1E16]">{item.name}</p>
                        <p className="text-xs text-[#7B6958]">{item.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {profile.dressCodeForbiddenNotes && (
                  <p className="text-xs sm:text-sm text-[#5B4636] text-center max-w-2xl mx-auto">
                    {profile.dressCodeForbiddenNotes}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Lista de Presentes com PIX Estático que Não Expira */}
        <GiftsSection />

        {/* Confirmação de Presença */}
        <RsvpSection />

        {/* Mural de Recados */}
        <MuralSection />
      </main>

      {/* Footer */}
      <footer className="bg-[#2E1E16] text-[#FAF7F2] py-10 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-serif text-xl tracking-[0.12em]">
              {profile.partner1} &amp; {profile.partner2}
            </p>
            <p className="text-xs text-[#C8BEB0] mt-1">
              08 de Maio de 2027 · {profile.ceremonyVenue}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#5B4636] px-4 py-2 text-xs text-[#DFD4C2] hover:bg-[#3E2A20] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Área dos Noivos</span>
          </button>
        </div>
      </footer>

      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <WeddingProvider>
        <WeddingExperience />
      </WeddingProvider>
    </ErrorBoundary>
  );
}

export default App;
