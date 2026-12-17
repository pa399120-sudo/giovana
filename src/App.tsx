import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  Lock,
  MapPin,
  MessageCircle,
  Palette,
  PartyPopper,
  QrCode,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import {
  BotanicalDivider,
  CallaLilyCorner,
} from './components/BotanicalOrnament';
import { GiftsSection } from './components/GiftsSection';
import { RsvpSection } from './components/RsvpSection';
import { MuralSection } from './components/MuralSection';
import { AdminPanel } from './components/AdminPanel';
import { CeremonialContact } from './components/CeremonialContact';
import { GuestStatus } from './types/wedding';
import {
  AUTHORITATIVE_PIX_CONFIG,
  formatPixKeyForDisplay,
  normalizePixKey,
} from './utils/pix';
import { formatSecondsToTime, parseYoutubeMusicUrl } from './utils/youtube';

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

const PRINTED_FORBIDDEN_COLORS = [
  { name: 'BRANCO', color: '#FFFFFF', reason: 'Reservado à noiva' },
  { name: 'AMARELO', color: '#ECE39F', reason: 'Evitar no evento' },
  { name: 'NUDE', color: '#B59B82', reason: 'Evitar no evento' },
  { name: 'AZUL', color: '#4B6F93', reason: 'Reservado ao cortejo' },
];

const WeddingExperience: React.FC = () => {
  const { profile } = useWedding();
  const [activeView, setActiveView] = useState<'convite' | 'presentes'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#presentes'
      ? 'presentes'
      : 'convite'
  );
  const [rsvpRedirectBanner, setRsvpRedirectBanner] = useState<{
    status: GuestStatus;
    guestName: string;
  } | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [cerimonialOpen, setCerimonialOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicMenuOpen, setMusicMenuOpen] = useState(false);
  const [musicDismissed, setMusicDismissed] = useState(false);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#presentes') {
        setActiveView('presentes');
      } else {
        setActiveView('convite');
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const openGiftsPage = (rsvpInfo?: { status: GuestStatus; guestName: string } | null) => {
    setRsvpRedirectBanner(rsvpInfo ?? null);
    setActiveView('presentes');
    if (window.location.hash !== '#presentes') {
      window.history.pushState(null, '', '#presentes');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openInvitationSection = (sectionId?: string) => {
    setRsvpRedirectBanner(null);
    setActiveView('convite');
    const targetHash = sectionId ? `#${sectionId}` : '#inicio';
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const countdown = useCountdown(profile.weddingDate || '2027-05-08T16:30');
  const youtubeMusic = useMemo(
    () => parseYoutubeMusicUrl(profile.musicUrl),
    [profile.musicUrl]
  );
  const videoId = youtubeMusic.videoId;

  const dateObj = new Date(profile.weddingDate || '2027-05-08T16:30');
  const dayStr = Number.isNaN(dateObj.getTime())
    ? '08'
    : String(dateObj.getDate()).padStart(2, '0');
  const monthStr = Number.isNaN(dateObj.getTime())
    ? 'MAIO'
    : dateObj.toLocaleDateString('pt-BR', { month: 'long' }).toUpperCase();
  const yearStr = Number.isNaN(dateObj.getTime()) ? '2027' : String(dateObj.getFullYear());
  const timeDisplay = (profile.ceremonyTime || '16:30').replace(':', 'H');

  const formattedDateLong = Number.isNaN(dateObj.getTime())
    ? '08 de Maio de 2027'
    : `${dayStr} de ${dateObj.toLocaleDateString('pt-BR', { month: 'long' }).replace(/^./, (c) => c.toUpperCase())} de ${yearStr}`;

  const forbiddenColorsList =
    profile.dressCodeForbiddenPalette?.length >= 4
      ? profile.dressCodeForbiddenPalette
      : PRINTED_FORBIDDEN_COLORS;

  const pixType = profile.pixKeyType || AUTHORITATIVE_PIX_CONFIG.pixKeyType;
  const activePixKey = normalizePixKey(
    profile.pixKey || AUTHORITATIVE_PIX_CONFIG.pixKey,
    pixType
  );
  const formattedPixKey = formatPixKeyForDisplay(activePixKey, pixType);
  const activeQrCode =
    profile.pixQrCodePlaceholder || AUTHORITATIVE_PIX_CONFIG.pixQrCodePlaceholder;

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(activePixKey);
      setCopiedPix(true);
      setTimeout(() => setCopiedPix(false), 2500);
    } catch {
      setCopiedPix(false);
    }
  };

  return (
    <div className="relative min-h-screen text-[#2E1E16] flex flex-col">
      {/* Foto de fundo fixa em todo o convite */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <img
          src="/assets/aistudio/WhatsApp_Image_2026-12-15_at_17.58.35_d2ad68d1.jpeg"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#FAF7F2]/30" />
      </div>

      <main className="relative z-10 flex-1">
        {activeView === 'presentes' ? (
          <>
            {/* Navegação da página separada de Presentes */}
            <nav
              aria-label="Navegação da Lista de Presentes"
              className="sticky top-0 z-30 border-b border-[#E8E0D2] bg-[#FAF7F2]/92 backdrop-blur-sm"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[#5B4636]">
                <button
                  type="button"
                  onClick={() => openInvitationSection()}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-white px-4 py-1.5 text-xs sm:text-sm font-medium text-[#2E1E16] hover:bg-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#8B6E4E]" />
                  <span>Voltar ao Convite</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                  <button
                    type="button"
                    onClick={() => openInvitationSection('cerimonia')}
                    className="hover:text-[#2E1E16] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Cerimônia &amp; Festa
                  </button>
                  <button
                    type="button"
                    onClick={() => openInvitationSection('rsvp')}
                    className="hover:text-[#2E1E16] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Confirmar Presença
                  </button>
                  <span className="text-[#2E1E16] font-semibold border-b-2 border-[#8B6E4E] pb-0.5 whitespace-nowrap">
                    Lista de Presentes PIX
                  </span>
                  <button
                    type="button"
                    onClick={() => openInvitationSection('recados')}
                    className="hover:text-[#2E1E16] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Mural de Recados
                  </button>
                  <button
                    type="button"
                    onClick={() => setCerimonialOpen(true)}
                    className="inline-flex items-center gap-1.5 hover:text-[#2E1E16] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#8B6E4E]" />
                    <span>Cerimonial</span>
                  </button>
                </div>
              </div>
            </nav>

            {rsvpRedirectBanner && (
              <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 -mb-10 relative z-10">
                <div className="bg-[#EEF4EB]/95 backdrop-blur-sm border border-[#C6DEC0] rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#2F5233] shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-[#2F5233] leading-relaxed">
                      {rsvpRedirectBanner.status === 'confirmed' ? (
                        <>
                          <strong>Presença confirmada com alegria</strong>
                          {rsvpRedirectBanner.guestName
                            ? ` (${rsvpRedirectBanner.guestName})`
                            : ''}
                          ! Caso deseje nos presentear nesta nova fase, nossa lista completa está
                          logo abaixo.
                        </>
                      ) : (
                        <>
                          <strong>Resposta registrada com carinho</strong>
                          {rsvpRedirectBanner.guestName
                            ? ` (${rsvpRedirectBanner.guestName})`
                            : ''}
                          . Sentiremos sua falta! Se desejar enviar uma lembrança aos noivos, nossa
                          lista está logo abaixo.
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openInvitationSection('rsvp')}
                    className="text-xs font-medium text-[#2F5233] underline underline-offset-4 cursor-pointer whitespace-nowrap self-end sm:self-center"
                  >
                    Voltar ao convite
                  </button>
                </div>
              </div>
            )}

            <GiftsSection />
          </>
        ) : (
          <>
        {/* Hero Clássico Pergaminho sobre a foto de fundo */}
        <section
          id="inicio"
          className="relative pt-8 pb-20 sm:pt-12 sm:pb-24 px-4 sm:px-6 overflow-hidden"
        >
          {/* Cartão translúcido com moldura sutil */}
          <div className="max-w-4xl mx-auto relative overflow-hidden bg-[#FBF8F1]/86 backdrop-blur-sm border border-[#E6DFD3] rounded-3xl shadow-xl py-12 sm:py-16 px-6 sm:px-10">
            <CallaLilyCorner className="w-44 sm:w-64 md:w-72 absolute -bottom-10 -left-12 sm:-bottom-12 sm:-left-10 rotate-[14deg] opacity-40 sm:opacity-85" />
            <CallaLilyCorner className="w-40 sm:w-56 md:w-64 absolute -top-10 -right-12 sm:-top-12 sm:-right-10 rotate-[-155deg] opacity-35 sm:opacity-75" />

            <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-center">
              {/* Badge Monograma */}
              <div className="inline-flex items-center justify-center rounded-full border border-[#DFD4C2] bg-white/80 px-5 py-1.5 mb-6 shadow-2xs">
                <span className="font-serif text-xs tracking-[0.26em] text-[#5B4636] font-medium">
                  {profile.monogram || 'G & A'}
                </span>
              </div>

              <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#5B4636] font-medium mb-3">
                Sejam bem-vindos ao nosso site de casamento!
              </p>

              {/* Nomes em serifa clássica caixa alta + 'e' caligráfico */}
              <h1 className="font-cinzel font-normal uppercase tracking-[0.18em] sm:tracking-[0.22em] text-3xl sm:text-5xl md:text-[3.25rem] text-[#2E1E16] leading-tight flex flex-wrap items-baseline justify-center gap-x-3 sm:gap-x-5 gap-y-1 py-2 mb-5">
                <span>{profile.partner1}</span>
                <span className="font-cinzel font-normal not-italic tracking-normal text-2xl sm:text-3xl md:text-[2.4rem] text-[#6E5947] px-1">
                  &amp;
                </span>
                <span>{profile.partner2}</span>
              </h1>

              <p className="font-serif italic text-sm sm:text-base text-[#5B4636] max-w-lg leading-relaxed mb-8">
                Criamos este espaço para compartilhar com vocês todos os detalhes do nosso grande dia e
                as informações importantes para essa celebração tão especial.
              </p>

              {/* Bloco Data | Hora */}
              <div className="inline-flex items-stretch justify-center py-2 px-4 mb-6">
                <div className="pr-6 border-r border-[#DDD3C3] flex flex-col items-center justify-center">
                  <span className="font-cinzel font-normal text-3xl sm:text-4xl text-[#463126] leading-none tabular-nums">
                    {dayStr}
                  </span>
                  <span className="font-sans font-normal text-[10px] tracking-[0.22em] text-[#6E5947] mt-1.5">
                    {monthStr}
                  </span>
                  <span className="font-sans font-normal text-[10px] tracking-[0.2em] text-[#8B6E4E] tabular-nums">
                    {yearStr}
                  </span>
                </div>
                <div className="pl-6 flex flex-col items-center justify-center">
                  <Clock className="w-3.5 h-3.5 text-[#9B856D] stroke-[1.5] mb-1" />
                  <span className="font-sans font-normal text-[10px] tracking-[0.22em] text-[#6E5947]">
                    ÀS
                  </span>
                  <span className="font-cinzel font-normal text-xl sm:text-2xl text-[#463126] tabular-nums mt-0.5">
                    {timeDisplay}
                  </span>
                </div>
              </div>

              <BotanicalDivider className="mb-6" />

              {/* Espaço A Fazendinha */}
              <div className="space-y-1.5 mb-8">
                <p className="text-xs sm:text-sm tracking-[0.24em] uppercase font-semibold text-[#2E1E16]">
                  {profile.ceremonyVenue}
                </p>
                <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-[#6E5947]">
                  <MapPin className="w-3.5 h-3.5 text-[#8B6E4E] shrink-0" />
                  <span>{profile.ceremonyAddress}</span>
                </p>
              </div>

              {/* 3 Botões Principais */}
              <div className="flex flex-wrap items-center justify-center gap-3 mb-7">
                <a
                  href="#rsvp"
                  className="inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-[#FAF7F2] px-6 py-3 text-xs sm:text-sm font-medium hover:bg-[#463126] transition-colors shadow-xs whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#F5E8D3]" />
                  <span>Confirmar Presença</span>
                </a>
                <button
                  type="button"
                  onClick={() => openGiftsPage()}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-white text-[#2E1E16] px-6 py-3 text-xs sm:text-sm font-medium hover:bg-[#FAF7F2] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Gift className="w-4 h-4 text-[#8B6E4E]" />
                  <span>Lista de Presentes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-white text-[#2E1E16] px-5 py-3 text-xs sm:text-sm font-medium hover:bg-[#FAF7F2] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <QrCode className="w-4 h-4 text-[#8B6E4E]" />
                  <span>QR Code</span>
                </button>
              </div>

              <a
                href="#contagem"
                aria-label="Rolar para a contagem regressiva"
                className="text-[#8B6E4E] hover:text-[#2E1E16] transition-colors p-1"
              >
                <ChevronDown className="w-5 h-5" />
              </a>
            </div>
          </div>
        </section>

        {/* Cartão Flutuante de Contagem Regressiva */}
        <section id="contagem" className="px-4 sm:px-6 -mt-12 sm:-mt-14 relative z-20">
          <div className="relative overflow-hidden max-w-2xl mx-auto bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-3xl shadow-lg p-6 sm:p-8 text-center">
            <p className="relative z-10 text-[11px] tracking-[0.24em] uppercase text-[#5B4636] font-medium mb-2">
              CONTAGEM REGRESSIVA PARA O GRANDE DIA
            </p>
            <BotanicalDivider className="relative z-10 mb-6" />

            <div className="grid grid-cols-4 gap-2.5 sm:gap-4 mb-6">
              {[
                { value: countdown.days, label: 'DIAS', accent: false },
                { value: countdown.hours, label: 'HORAS', accent: false },
                { value: countdown.minutes, label: 'MINUTOS', accent: false },
                { value: countdown.seconds, label: 'SEGUNDOS', accent: true },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-[#FCFBF8] border border-[#E8E0D2] rounded-2xl py-3.5 px-2"
                >
                  <p
                    className={`font-serif text-3xl sm:text-4xl font-semibold tabular-nums leading-none ${
                      item.accent ? 'text-[#627350]' : 'text-[#2E1E16]'
                    }`}
                  >
                    {String(item.value).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-[#8B6E4E] mt-2">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EFE8DC] pt-4 space-y-2">
              <p className="inline-flex items-center justify-center gap-2 text-xs text-[#5B4636]">
                <Calendar className="w-3.5 h-3.5 text-[#8B6E4E]" />
                <span>
                  Celebração marcada para{' '}
                  <strong className="font-semibold text-[#2E1E16]">
                    {formattedDateLong} às {profile.ceremonyTime || '16:30'}
                  </strong>
                </span>
              </p>
              <p className="font-serif italic text-xs text-[#7B6958]">
                &ldquo;O amor é paciente, o amor é bondoso. Tudo sofre, tudo crê, tudo espera, tudo
                suporta.&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* Sub-Navegação Horizontal Limpa */}
        <nav
          aria-label="Navegação do convite"
          className="border-b border-[#E8E0D2] mt-8 bg-[#FAF7F2]/90 backdrop-blur-xs"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-center gap-5 sm:gap-8 text-xs sm:text-sm text-[#5B4636]">
            <a
              href="#cerimonia"
              className="hover:text-[#2E1E16] font-medium transition-colors whitespace-nowrap"
            >
              Cerimônia &amp; Festa
            </a>
            <a
              href="#traje"
              className="hover:text-[#2E1E16] font-medium transition-colors whitespace-nowrap"
            >
              Traje &amp; Dicas
            </a>
            <a
              href="#rsvp"
              className="text-[#8B6E4E] hover:text-[#2E1E16] font-semibold transition-colors whitespace-nowrap"
            >
              Confirmar Presença (RSVP)
            </a>
            <button
              type="button"
              onClick={() => openGiftsPage()}
              className="hover:text-[#2E1E16] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Lista de Presentes PIX
            </button>
            <a
              href="#recados"
              className="hover:text-[#2E1E16] font-medium transition-colors whitespace-nowrap"
            >
              Mural de Recados
            </a>
            <button
              type="button"
              onClick={() => setCerimonialOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-[#2E1E16] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#8B6E4E]" />
              <span>Cerimonial</span>
            </button>
          </div>
        </nav>

        {/* Cerimônia & Festa conforme layout antigo */}
        <section id="cerimonia" className="py-16 sm:py-20 px-4 sm:px-6 scroll-mt-20">
          <div className="max-w-5xl mx-auto">
            <div className="max-w-2xl mx-auto text-center mb-12 space-y-3 bg-[#FAF7F2]/88 backdrop-blur-sm border border-[#E6DFD3]/90 rounded-3xl px-6 sm:px-10 py-6 shadow-xs">
              <p className="inline-flex items-center justify-center gap-2 text-[11px] tracking-[0.26em] uppercase text-[#8B6E4E] font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>O GRANDE ENCONTRO</span>
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2E1E16]">
                Cerimônia &amp; Festa
              </h2>
              <BotanicalDivider />
              <p className="text-sm sm:text-base text-[#6E5947] max-w-xl mx-auto">
                Preparamos cada detalhe para que esse dia seja mágico para todos nós.
              </p>
            </div>

            {/* Card Principal com Foto + Espaço da Celebração */}
            <div className="relative bg-[#FCFBF8]/92 backdrop-blur-sm border border-[#E5DCCD] rounded-3xl shadow-sm p-7 sm:p-10 mb-6 overflow-hidden">
              <CallaLilyCorner className="w-40 sm:w-52 absolute -bottom-10 -right-10 -rotate-[18deg] scale-x-[-1] opacity-35 sm:opacity-65" />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8">
                <div className="lg:col-span-5">
                  <div className="w-full h-64 sm:h-72 lg:h-full min-h-[250px] rounded-2xl overflow-hidden border border-[#E5DCCD] shadow-xs bg-[#F3ECE0]">
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-15_at_17.58.35_d2ad68d1.jpeg"
                      alt="Espaço A Fazendinha ao entardecer"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-2">
                    <p className="text-[11px] tracking-[0.22em] uppercase text-[#8B6E4E] font-medium">
                      ESPAÇO DA CELEBRAÇÃO
                    </p>
                    <h3 className="font-serif text-3xl font-semibold text-[#2E1E16]">
                      {profile.ceremonyVenue}
                    </h3>
                    <p className="inline-flex items-start gap-2 text-sm text-[#5B4636]">
                      <MapPin className="w-4 h-4 text-[#8B6E4E] shrink-0 mt-0.5" />
                      <span>{profile.ceremonyAddress}</span>
                    </p>
                  </div>

                  {/* 2 Mini Cards: Cerimônia | Recepção */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="bg-white border border-[#E8E0D2] rounded-2xl p-4 space-y-1.5">
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#8B6E4E]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Cerimônia</span>
                      </p>
                      <p className="font-serif text-xl font-semibold text-[#2E1E16] tabular-nums">
                        {profile.ceremonyTime || '16:30'}
                      </p>
                      <p className="text-xs text-[#7B6958] leading-snug">
                        Chegada sugerida 20 min antes
                      </p>
                    </div>

                    <div className="bg-white border border-[#E8E0D2] rounded-2xl p-4 space-y-1.5">
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#8B6E4E]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Recepção</span>
                      </p>
                      <p className="font-serif text-xl font-semibold text-[#2E1E16] tabular-nums">
                        {profile.receptionTime || '18:00'}
                      </p>
                      <p className="text-xs text-[#7B6958] leading-snug">
                        Coquetel, jantar &amp; música
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2 Cards Lado a Lado: Cerimônia Religiosa & Recepção e Festa */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative overflow-hidden bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-2xl p-7 space-y-4 shadow-xs">
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] border border-[#E6DFD3] flex items-center justify-center text-[#8B6E4E]">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] border border-[#E6DFD3] px-3 py-1 text-xs font-medium text-[#5B4636] tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#8B6E4E]" />
                    {profile.ceremonyTime || '16:30'}
                  </span>
                </div>

                <div className="relative z-10">
                  <h3 className="font-serif text-2xl font-semibold text-[#2E1E16]">
                    Cerimônia Religiosa
                  </h3>
                  <p className="text-sm font-medium text-[#5B4636] mt-1">
                    {profile.ceremonyVenue}
                  </p>
                  <p className="inline-flex items-start gap-1.5 text-xs text-[#7B6958] mt-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#8B6E4E] shrink-0 mt-0.5" />
                    <span>{profile.ceremonyAddress}</span>
                  </p>
                </div>

                {profile.ceremonyMapUrl && (
                  <a
                    href={profile.ceremonyMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#F3ECE0] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#8B6E4E]" />
                    <span>Abrir no Google Maps</span>
                  </a>
                )}
              </div>

              <div className="relative overflow-hidden bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-2xl p-7 space-y-4 shadow-xs">
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] border border-[#E6DFD3] flex items-center justify-center text-[#8B6E4E]">
                    <PartyPopper className="w-4 h-4" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] border border-[#E6DFD3] px-3 py-1 text-xs font-medium text-[#5B4636] tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#8B6E4E]" />
                    {profile.receptionTime || '18:00'}
                  </span>
                </div>

                <div className="relative z-10">
                  <h3 className="font-serif text-2xl font-semibold text-[#2E1E16]">
                    Recepção &amp; Festa
                  </h3>
                  <p className="text-sm font-medium text-[#5B4636] mt-1">
                    {profile.receptionVenue}
                  </p>
                  <p className="inline-flex items-start gap-1.5 text-xs text-[#7B6958] mt-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#8B6E4E] shrink-0 mt-0.5" />
                    <span>Mesmo local da cerimônia</span>
                  </p>
                </div>

                <p className="relative z-10 text-xs text-[#7B6958] leading-relaxed">
                  Após a cerimônia, celebraremos juntos no mesmo espaço com jantar, música e muita
                  alegria.
                </p>
              </div>
            </div>

            {/* Faixa interativa de dúvidas com o Cerimonial (número oculto) */}
            <div className="relative overflow-hidden mt-6 bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-2xl p-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="relative z-10 text-center sm:text-left space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-[#8B6E4E]">
                  Contato &amp; Dúvidas
                </p>
                <p className="font-serif text-xl font-semibold text-[#2E1E16]">
                  Precisa de ajuda com o evento? Fale com Luiz Cerimonial
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCerimonialOpen(true)}
                className="relative z-10 inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-[#FAF7F2] px-5 py-2.5 text-xs sm:text-sm font-medium hover:bg-[#463126] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tirar Dúvidas Agora</span>
              </button>
            </div>
          </div>
        </section>

        {/* Traje / Dress Code */}
        <section id="traje" className="relative overflow-hidden py-16 px-4 sm:px-6 scroll-mt-20">
          <div className="relative overflow-hidden max-w-4xl mx-auto bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-3xl p-8 sm:p-10 space-y-6 shadow-sm">
            <CallaLilyCorner className="w-36 sm:w-48 absolute -top-10 -right-10 rotate-[-155deg] opacity-35 sm:opacity-65" />
            <div className="relative z-10 text-center space-y-2">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.24em] uppercase text-[#8B6E4E]">
                <Palette className="w-4 h-4" />
                <span>Dress Code</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2E1E16]">
                {profile.dressCode}
              </h2>
              <BotanicalDivider className="pt-1" />
              <p className="text-sm sm:text-base text-[#5B4636] max-w-2xl mx-auto pt-1">
                {profile.dressCodeDescription}
              </p>
            </div>

            {forbiddenColorsList.length > 0 && (
              <div className="border-t border-[#EFE8DC] pt-6 space-y-4">
                <p className="text-xs uppercase tracking-[0.18em] text-[#8B6E4E] text-center">
                  Cores que Pedimos para Evitar
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {forbiddenColorsList.map((item) => (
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
              </div>
            )}
          </div>
        </section>

        {/* Confirmação de Presença */}
        <RsvpSection
          onCompletedRsvp={(status, guestName) => openGiftsPage({ status, guestName })}
        />

        {/* Mural de Recados */}
        <MuralSection />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 overflow-hidden bg-[#FAF7F2]/88 backdrop-blur-sm border-t border-[#E6DFD3] text-[#2E1E16] py-10 px-4 sm:px-6">
        <CallaLilyCorner className="w-36 sm:w-44 absolute -bottom-10 -right-8 -rotate-[16deg] scale-x-[-1] opacity-40" />
        <div className="relative z-10 max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-serif text-xl tracking-[0.12em] text-[#2E1E16]">
              {profile.partner1} &amp; {profile.partner2}
            </p>
            <p className="text-xs text-[#6E5947] mt-1">
              {formattedDateLong} · {profile.ceremonyVenue}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-white px-4 py-2 text-xs font-medium text-[#2E1E16] hover:bg-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5 text-[#8B6E4E]" />
            <span>Área dos Noivos</span>
          </button>
        </div>
      </footer>

      {/* Mini Controlador de Música Discreto (Canto Inferior Esquerdo) */}
      {videoId && !musicDismissed && (
        <div className="fixed bottom-5 left-5 z-40">
          {musicMenuOpen && (
            <div className="mb-2 w-72 rounded-2xl bg-[#2E1E16] text-[#FAF7F2] border border-[#5B4636] p-4 shadow-xl space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C5A059]">
                    Trilha Sonora
                  </p>
                  <p className="font-serif text-sm font-semibold truncate">
                    {profile.musicTitle}
                  </p>
                  {profile.musicArtist && (
                    <p className="text-xs text-[#C8BEB0] truncate">{profile.musicArtist}</p>
                  )}
                  {(youtubeMusic.startSeconds !== undefined ||
                    youtubeMusic.endSeconds !== undefined) && (
                    <p className="text-[11px] text-[#C5A059] mt-1">
                      Trecho: {formatSecondsToTime(youtubeMusic.startSeconds) || '00:00'}
                      {youtubeMusic.endSeconds !== undefined
                        ? ` – ${formatSecondsToTime(youtubeMusic.endSeconds)}`
                        : ' em diante'}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMusicMenuOpen(false)}
                  aria-label="Fechar detalhes da música"
                  className="text-[#C8BEB0] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMusicPlaying((prev) => !prev)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FAF7F2] text-[#2E1E16] py-1.5 px-3 text-xs font-medium hover:bg-[#F5E8D3] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {musicPlaying ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Cortar música</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Tocar música</span>
                    </>
                  )}
                </button>
                {profile.musicUrl && (
                  <a
                    href={profile.musicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-xs text-[#FAF7F2] hover:bg-white/10 transition-colors"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 text-[11px] text-[#C8BEB0]">
                <button
                  type="button"
                  onClick={() => {
                    setMusicPlaying(false);
                    setMusicMenuOpen(false);
                    setMusicDismissed(true);
                  }}
                  className="hover:text-white underline underline-offset-2 cursor-pointer"
                >
                  Ocultar música nesta visita
                </button>
              </div>
            </div>
          )}

          <div className="inline-flex items-center rounded-xl bg-[#2E1E16] text-[#FAF7F2] border border-[#5B4636]/70 shadow-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setMusicPlaying((prev) => !prev)}
              aria-label={musicPlaying ? 'Cortar música' : 'Tocar música'}
              className="inline-flex items-center gap-2 px-3 py-2.5 text-xs font-medium hover:bg-[#463126] transition-colors cursor-pointer whitespace-nowrap"
            >
              {musicPlaying ? (
                <>
                  <VolumeX className="w-4 h-4 text-[#C5A059]" />
                  <span>Cortar música</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#DFD4C2]" />
                  <span className="hidden sm:inline">Música</span>
                </>
              )}
            </button>
            <span className="w-px h-5 bg-white/15" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setMusicMenuOpen((prev) => !prev)}
              aria-label="Expandir opções da música"
              className="p-2.5 hover:bg-[#463126] transition-colors cursor-pointer"
            >
              {musicMenuOpen ? (
                <ChevronDown className="w-4 h-4 text-[#DFD4C2]" />
              ) : (
                <ChevronUp className="w-4 h-4 text-[#DFD4C2]" />
              )}
            </button>
          </div>
        </div>
      )}

      {musicPlaying && youtubeMusic.embedUrl && (
        <div className="sr-only">
          <iframe
            key={youtubeMusic.embedUrl}
            width="1"
            height="1"
            src={youtubeMusic.embedUrl}
            title={profile.musicTitle || 'Música do casamento'}
            allow="autoplay; encrypted-media"
          />
        </div>
      )}

      {/* Modal QR Code Rápido do Hero */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E1E16]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
        >
          <div className="w-full max-w-sm bg-[#FAF7F2] border border-[#DDD3C3] rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-[#2E1E16] text-[#FAF7F2] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#C5A059]" />
                <h3 id="qr-modal-title" className="font-serif text-lg font-semibold">
                  QR Code para Presentear (PIX)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Fechar QR Code"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-center space-y-4">
              <div className="bg-white border border-[#E6DFD3] rounded-2xl p-4 flex items-center justify-center">
                <img
                  src={activeQrCode}
                  alt="QR Code PIX oficial dos noivos"
                  referrerPolicy="no-referrer"
                  className="max-h-64 w-auto object-contain rounded-lg"
                />
              </div>

              <div className="bg-white border border-[#E6DFD3] rounded-xl p-3 text-left space-y-1">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#8B6E4E]">
                  Chave PIX ({profile.pixBankName || AUTHORITATIVE_PIX_CONFIG.pixBankName})
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-medium text-[#2E1E16] truncate">
                    {formattedPixKey}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPix}
                    className="inline-flex items-center gap-1 rounded-full bg-[#2E1E16] text-[#FAF7F2] px-3 py-1.5 text-xs font-medium hover:bg-[#463126] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedPix ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPix ? 'Copiada!' : 'Copiar'}</span>
                  </button>
                </div>
                <p className="text-xs text-[#7B6958] truncate">
                  Favorecido: {profile.pixAccountName || AUTHORITATIVE_PIX_CONFIG.pixAccountName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQrModalOpen(false);
                  openGiftsPage();
                }}
                className="block w-full rounded-full border border-[#D8CFC0] bg-white py-2.5 text-xs font-medium text-[#2E1E16] hover:bg-[#F3ECE0] transition-colors cursor-pointer"
              >
                Ver Lista de Presentes e Confirmar Envio
              </button>
            </div>
          </div>
        </div>
      )}

      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
      <CeremonialContact
        isOpen={cerimonialOpen}
        onOpen={() => setCerimonialOpen(true)}
        onClose={() => setCerimonialOpen(false)}
      />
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
