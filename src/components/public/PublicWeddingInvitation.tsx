import React, { useState, useEffect } from 'react';
import { useWedding } from '../../context/WeddingContext';
import {
  formatWeddingDate,
  parseWeddingDateString,
} from '../../utils/dateUtils';
import { weddingAudio } from '../../utils/audioPlayer';
import { CountdownTimer } from './CountdownTimer';
import { StorySection } from './StorySection';
import { CeremonySection } from './CeremonySection';
import { RSVPSection } from './RSVPSection';
import { GiftsSection } from './GiftsSection';
import { MuralSection } from './MuralSection';
import { TipsSection } from './TipsSection';
import { QRCodeModal } from '../common/QRCodeModal';
import { AdminAuthModal } from '../admin/AdminAuthModal';
import { FloatingMusicPlayer } from '../common/FloatingMusicPlayer';
import {
  StationeryDivider,
  InvitationClockIcon,
  CallaLilySpraySVG,
  CallaCornerAccentSVG,
} from './CallaLilyArtwork';
import {
  ChevronDown,
  MapPin,
  Gift,
  MessageSquare,
  CheckCircle,
  Sparkles,
  ArrowUp,
  QrCode,
  Lock,
} from 'lucide-react';

const MONTHS_UPPER_PT = [
  'JANEIRO',
  'FEVEREIRO',
  'MARÇO',
  'ABRIL',
  'MAIO',
  'JUNHO',
  'JULHO',
  'AGOSTO',
  'SETEMBRO',
  'OUTUBRO',
  'NOVEMBRO',
  'DEZEMBRO',
];

export const PublicWeddingInvitation: React.FC = () => {
  const { profile, activeGuest, isGuestMode } = useWedding();
  const [isQRCodeOpen, setIsQRCodeOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Configure background music based on couple's settings
  useEffect(() => {
    weddingAudio.configureTrack({
      url: profile.musicUrl,
      title: profile.musicTitle || 'Música dos Noivos',
      artist: profile.musicArtist || `${profile.partner1} & ${profile.partner2}`,
      autoplay: profile.musicAutoplay !== false,
    });
  }, [
    profile.musicUrl,
    profile.musicTitle,
    profile.musicArtist,
    profile.musicAutoplay,
    profile.partner1,
    profile.partner2,
  ]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const parsedDate = parseWeddingDateString(profile.weddingDate);
  const dayStr = String(parsedDate.day).padStart(2, '0');
  const monthUpper = MONTHS_UPPER_PT[parsedDate.month] || 'MAIO';
  const yearStr = String(parsedDate.year);

  const rawTime = (profile.ceremonyTime || '16:30').trim();
  const formattedHour = rawTime.includes(':')
    ? rawTime.replace(':', 'H').toUpperCase()
    : rawTime.toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2E1E16] relative selection:bg-[#E7D8C3] selection:text-[#2E1E16]">
      {/* ======================================================== */}
      {/* HERO: FULL-WIDTH IVORY & CALLA LILY WEDDING STATIONERY   */}
      {/* ======================================================== */}
      <section className="relative min-h-[640px] py-16 sm:py-24 w-full flex items-center justify-center text-center overflow-hidden bg-gradient-to-b from-[#FAF7F2] via-[#FFFDF9] to-[#F4EFE6]">
        {/* Soft warm sunlit paper glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.9) 0%, rgba(236,226,210,0.35) 60%, rgba(223,211,195,0.2) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Delicate double-hairline editorial frame */}
        <div
          className="absolute inset-4 sm:inset-8 rounded-3xl border border-[#DFD3C3] pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-6 sm:inset-10 rounded-2xl border border-[#CBB89D]/45 pointer-events-none"
          aria-hidden="true"
        />

        {/* Calla Lily watercolor botanicals framing bottom-left & top-right */}
        <CallaCornerAccentSVG className="absolute top-2 right-2 sm:top-4 sm:right-4 w-44 sm:w-64 h-auto opacity-90 pointer-events-none select-none" />
        <CallaLilySpraySVG className="hidden md:block absolute -bottom-2 -left-2 w-64 lg:w-80 h-auto opacity-90 pointer-events-none select-none" />
        <CallaCornerAccentSVG className="hidden sm:block absolute bottom-2 right-2 sm:bottom-4 sm:right-4 w-40 sm:w-52 h-auto rotate-180 scale-x-[-1] opacity-75 pointer-events-none select-none" />

        {/* Centered Invitation Content */}
        <div className="relative z-10 px-6 sm:px-10 max-w-3xl mx-auto space-y-5 sm:space-y-6">
          {/* Monogram Seal */}
          <div className="inline-flex items-center justify-center px-5 py-1.5 border border-[#CBB89D] rounded-full bg-[#FFFDF9]/90 shadow-2xs">
            <span className="font-cinzel text-sm sm:text-base font-bold tracking-[0.22em] text-[#8C6D3F]">
              {profile.monogram || 'G & A'}
            </span>
          </div>

          <p className="font-sans text-[11px] sm:text-xs font-medium tracking-[0.24em] uppercase text-[#5C4435]">
            Convidamos você para celebrar nosso casamento
          </p>

          {/* Calligraphic Couple Names */}
          <div className="space-y-0.5 py-1">
            <h1 className="font-script text-6xl sm:text-7xl md:text-8xl leading-[0.95] text-[#2E1E16] font-normal [text-wrap:balance]">
              {profile.partner1}
              <span className="inline-block font-serif italic text-2xl sm:text-3xl md:text-4xl text-[#8C6D3F] mx-3 sm:mx-5 align-middle font-normal">
                &amp;
              </span>
              {profile.partner2}
            </h1>
          </div>

          {profile.tagline && (
            <p className="font-serif italic text-base sm:text-lg text-[#5C4435] max-w-xl mx-auto leading-relaxed">
              &ldquo;{profile.tagline}&rdquo;
            </p>
          )}

          {/* Split Date & Time Typographic Block inspired by reference */}
          <div className="flex items-center justify-center gap-6 sm:gap-9 py-2">
            <div className="text-center min-w-[82px]">
              <span className="font-serif text-4xl sm:text-5xl font-semibold text-[#2E1E16] leading-none block tabular-nums">
                {dayStr}
              </span>
              <span className="font-sans text-xs font-semibold tracking-[0.18em] text-[#3D281D] uppercase block mt-1">
                {monthUpper}
              </span>
              <span className="font-sans text-xs font-medium tracking-[0.16em] text-[#6B5446] block tabular-nums mt-0.5">
                {yearStr}
              </span>
            </div>

            <div className="w-px h-20 bg-[#2E1E16]/35 shrink-0" aria-hidden="true" />

            <div className="text-center min-w-[86px] flex flex-col items-center">
              <InvitationClockIcon className="w-6 h-6 mb-1" />
              <span className="font-sans text-[11px] font-semibold tracking-[0.2em] text-[#3D281D] uppercase">
                ÀS
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#2E1E16] tracking-wide tabular-nums leading-tight mt-0.5">
                {formattedHour}
              </span>
            </div>
          </div>

          <StationeryDivider />

          {/* Venue Details */}
          <div className="space-y-1">
            {profile.ceremonyVenue && (
              <p className="font-sans text-xs sm:text-sm font-semibold tracking-[0.16em] text-[#2E1E16] uppercase">
                {profile.ceremonyVenue}
              </p>
            )}
            <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-[#5C4435]">
              <MapPin className="w-3.5 h-3.5 text-[#8C6D3F] shrink-0" />
              <span>{profile.ceremonyAddress}</span>
            </p>
          </div>

          {/* Primary Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => scrollToSection('rsvp')}
              className="px-6 py-3 rounded-full bg-[#2E1E16] hover:bg-[#3D281D] text-[#FAF7F2] font-semibold text-xs sm:text-sm tracking-wider transition shadow-md flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4 text-[#D6B88D]" />
              <span>Confirmar Presença</span>
            </button>
            <button
              onClick={() => scrollToSection('presentes')}
              className="px-6 py-3 rounded-full bg-[#FFFDF9] hover:bg-[#F3ECE0] text-[#2E1E16] border border-[#CBB89D] font-medium text-xs sm:text-sm tracking-wider transition flex items-center gap-2 cursor-pointer shadow-2xs"
            >
              <Gift className="w-4 h-4 text-[#8C6D3F]" />
              <span>Lista de Presentes</span>
            </button>
            <button
              onClick={() => setIsQRCodeOpen(true)}
              className="px-5 py-3 rounded-full bg-[#F4EFE6] hover:bg-[#EAE1D2] text-[#3D281D] border border-[#DFD3C3] font-medium text-xs sm:text-sm tracking-wider transition flex items-center gap-2 cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-[#8C6D3F]" />
              <span>QR Code</span>
            </button>
          </div>

          {/* Scroll down indicator */}
          <div className="pt-2">
            <button
              onClick={() => scrollToSection('historia')}
              className="text-[#8C6D3F] hover:text-[#2E1E16] transition animate-bounce p-2 cursor-pointer"
              title="Rolar para baixo"
            >
              <ChevronDown className="w-6 h-6 mx-auto" />
            </button>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* PERSONALIZED VIP GUEST BANNER                            */}
      {/* ======================================================== */}
      {activeGuest && (
        <section className="bg-[#2E1E16] text-[#FAF7F2] py-5 px-4 border-y border-[#8C6D3F]/40 relative z-20 shadow-md">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="w-12 h-12 rounded-2xl bg-[#8C6D3F]/20 border border-[#D6B88D] flex items-center justify-center text-[#F3E2C3] shrink-0 shadow-inner">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#D6B88D]">
                    Convite Exclusivo
                  </span>
                  {activeGuest.isStrictNominal && (
                    <span className="px-2 py-0.5 rounded bg-[#4A3224] text-[#F3E2C3] text-[10px] font-semibold border border-[#8C6D3F]/40">
                      Nominal Fechado
                    </span>
                  )}
                  {activeGuest.status === 'confirmed' && (
                    <span className="px-2 py-0.5 rounded bg-emerald-900/80 text-emerald-200 text-[10px] font-semibold border border-emerald-600/50">
                      Presença Confirmada
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-white mt-0.5">
                  Olá, {activeGuest.name}!
                </h2>
                <p className="text-xs text-[#DFD3C3] mt-0.5">
                  {activeGuest.allowedMembers && activeGuest.allowedMembers.length > 0
                    ? `Pessoas autorizadas: ${activeGuest.allowedMembers.join(' e ')}`
                    : 'Preparamos este convite com imenso carinho para celebrar com você.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => scrollToSection('rsvp')}
                className="px-5 py-2.5 rounded-lg bg-[#D6B88D] hover:bg-[#c5a474] text-[#2E1E16] font-bold text-xs uppercase tracking-wider transition shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                <span>
                  {activeGuest.status === 'confirmed'
                    ? 'Ver Detalhes do RSVP'
                    : 'Confirmar Presença'}
                </span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* COUNTDOWN TIMER OVERLAY                                  */}
      {/* ======================================================== */}
      <CountdownTimer
        targetDate={profile.weddingDate}
        ceremonyTime={profile.ceremonyTime}
      />

      {/* ======================================================== */}
      {/* SUB NAVIGATION BAR (Clean Ivory Stationery Anchor Bar)   */}
      {/* ======================================================== */}
      <div className="sticky top-13 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-y border-[#DFD3C3] shadow-2xs mt-8">
        <div className="max-w-5xl mx-auto px-4 overflow-x-auto no-scrollbar">
          <nav className="flex items-center justify-center space-x-6 sm:space-x-8 py-3 text-xs sm:text-sm font-medium text-[#5C4435] whitespace-nowrap">
            <button
              onClick={() => scrollToSection('historia')}
              className="hover:text-[#2E1E16] transition cursor-pointer"
            >
              Nossa História
            </button>
            <button
              onClick={() => scrollToSection('cerimonia')}
              className="hover:text-[#2E1E16] transition cursor-pointer"
            >
              Cerimônia &amp; Festa
            </button>
            <button
              onClick={() => scrollToSection('rsvp')}
              className="text-[#8C6D3F] font-semibold hover:text-[#2E1E16] transition cursor-pointer"
            >
              Confirmar Presença (RSVP)
            </button>
            <button
              onClick={() => scrollToSection('presentes')}
              className="hover:text-[#2E1E16] transition cursor-pointer"
            >
              Lista de Presentes PIX
            </button>
            <button
              onClick={() => scrollToSection('mural')}
              className="hover:text-[#2E1E16] transition cursor-pointer flex items-center gap-1"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#8C6D3F]" />
              <span>Mural de Recados</span>
            </button>
            <button
              onClick={() => scrollToSection('dicas')}
              className="hover:text-[#2E1E16] transition cursor-pointer"
            >
              Dicas
            </button>
          </nav>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MAIN SECTIONS                                            */}
      {/* ======================================================== */}
      <main className="bg-[#F6F2EB]">
        <StorySection />
        <CeremonySection />
        <RSVPSection />
        <GiftsSection />
        <MuralSection />
        <TipsSection />
      </main>

      {/* ======================================================== */}
      {/* FOOTER (Deep Espresso-Sepia & Ivory Stationery)          */}
      {/* ======================================================== */}
      <footer className="bg-[#2E1E16] text-[#FAF7F2] py-16 px-4 border-t border-[#4B3427]">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="w-12 h-12 rounded-full border border-[#D6B88D]/45 bg-[#FAF7F2]/5 flex items-center justify-center text-[#D6B88D] font-cinzel font-bold text-sm mx-auto">
            {profile.monogram || 'G & A'}
          </div>

          <h3 className="font-script text-4xl sm:text-5xl text-[#FAF7F2]">
            {profile.partner1}{' '}
            <span className="font-serif text-xl text-[#D6B88D] px-1">&amp;</span>{' '}
            {profile.partner2}
          </h3>

          <p className="text-xs sm:text-sm text-[#DFD3C3] max-w-md mx-auto font-light leading-relaxed italic font-serif">
            &ldquo;Para sempre é muito tempo, mas eu não me importaria de passar ao seu lado.&rdquo;
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-[#C8B9A6]">
            <span>{formatWeddingDate(profile.weddingDate)}</span>
            <span>·</span>
            <span>{profile.ceremonyVenue || profile.ceremonyAddress}</span>
          </div>

          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#C8B9A6]/70">
            <p>
              © {new Date().getFullYear()} Casamento {profile.partner1} &amp; {profile.partner2}.
              Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-4">
              {!isGuestMode && !activeGuest && (
                <button
                  onClick={() => setIsAdminModalOpen(true)}
                  className="hover:text-[#F3E2C3] transition flex items-center gap-1 cursor-pointer"
                >
                  <Lock className="w-3 h-3 text-[#D6B88D]" />
                  <span>Área dos Noivos</span>
                </button>
              )}
              <button
                onClick={scrollToTop}
                className="inline-flex items-center gap-1 text-[#D6B88D] hover:underline cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Voltar ao topo</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Music Player Pill */}
      <FloatingMusicPlayer />

      {/* QR Code Modal for guests */}
      <QRCodeModal isOpen={isQRCodeOpen} onClose={() => setIsQRCodeOpen(false)} />

      {/* Admin Auth Modal */}
      <AdminAuthModal isOpen={isAdminModalOpen} onClose={() => setIsAdminModalOpen(false)} />
    </div>
  );
};
