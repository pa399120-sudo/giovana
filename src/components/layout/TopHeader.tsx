import React, { useState, useEffect } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { weddingAudio, AudioPlayerState } from '../../utils/audioPlayer';
import { formatWeddingDate } from '../../utils/dateUtils';
import { AdminAuthModal } from '../admin/AdminAuthModal';
import { 
  Heart, 
  Eye, 
  Sliders, 
  Volume2, 
  VolumeX, 
  Calendar, 
  Lock, 
  Sparkles, 
  ArrowLeft,
  RefreshCw
} from 'lucide-react';

export const TopHeader: React.FC = () => {
  const { 
    currentView, 
    setCurrentView, 
    profile, 
    activeGuest, 
    isGuestMode, 
    isAdminAuthenticated, 
    exitGuestMode 
  } = useWedding();
  const [audioState, setAudioState] = useState<AudioPlayerState>(weddingAudio.getState());
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  useEffect(() => {
    const unsub = weddingAudio.subscribe((state) => {
      setAudioState(state);
    });
    return () => unsub();
  }, []);

  const toggleMusic = () => {
    weddingAudio.toggle();
  };

  const isPlayingMusic = audioState.isPlaying;

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#2E1E16]/95 backdrop-blur-md text-[#FAF7F2] border-b border-[#D6B88D]/25 shadow-lg transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between">
          
          {/* Brand Zone: Só a letra do monograma */}
          <div 
            className="flex items-center gap-3.5 group cursor-pointer" 
            onClick={() => {
              if (!isGuestMode && isAdminAuthenticated) {
                setCurrentView('public');
              }
            }}
          >
            <span className="font-cinzel text-xl sm:text-2xl font-bold tracking-wider text-[#D6B88D] group-hover:text-white transition-colors select-none leading-none">
              {profile.monogram || 'G & A'}
            </span>

            <span className="text-[#D6B88D]/40 select-none text-sm font-light">|</span>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-serif tracking-normal text-base sm:text-lg font-bold text-[#FAF7F2] drop-shadow-xs">
                  {profile.partner1} &amp; {profile.partner2}
                </span>
                <Heart className="w-3.5 h-3.5 text-[#D6B88D] fill-[#D6B88D]/80 inline-block shrink-0 group-hover:scale-125 transition-transform duration-300" />
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-[#DFD3C3]/85 tracking-widest uppercase font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D6B88D]" />
                <span>{formatWeddingDate(profile.weddingDate)}</span>
              </div>
            </div>
          </div>

          {/* Center: Ambient Sound & Quick Info */}
          <div className="hidden md:flex items-center gap-4 text-xs text-[#DFD3C3]">
            <button
              onClick={toggleMusic}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                isPlayingMusic 
                  ? 'bg-[#8C6D3F]/30 border-[#D6B88D] text-[#F3E2C3] shadow-xs' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-[#FAF7F2]/85'
              }`}
              title="Tocar ou pausar a música dos noivos"
            >
              {isPlayingMusic ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#D6B88D]" />
                  <span className="tracking-tight text-xs font-semibold max-w-[160px] truncate">
                    {audioState.title || 'Música dos Noivos'}
                  </span>
                  <span className="flex gap-0.5 items-end h-3 pl-1">
                    <span className="w-0.5 bg-[#D6B88D] h-2 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-0.5 bg-[#D6B88D] h-3 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-0.5 bg-[#D6B88D] h-1.5 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#DFD3C3]/60" />
                  <span className="tracking-tight text-xs max-w-[160px] truncate">
                    {audioState.title || 'Música dos Noivos'}
                  </span>
                </>
              )}
            </button>

            <span className="text-white/20">|</span>
            <div className="flex items-center gap-1.5 text-xs text-[#DFD3C3] bg-white/5 px-3 py-1 rounded-full border border-white/10">
              <Calendar className="w-3.5 h-3.5 text-[#D6B88D]" />
              <span className="font-medium">{formatWeddingDate(profile.weddingDate)}</span>
            </div>
          </div>

          {/* Right Zone: Role & Access Controls */}
          <div className="flex items-center gap-2">
            {/* Mobile Music icon */}
            <button
              onClick={toggleMusic}
              className="md:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#FAF7F2] border border-white/10 cursor-pointer"
              title="Música dos Noivos"
            >
              {isPlayingMusic ? <Volume2 className="w-4 h-4 text-[#D6B88D]" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* CASO 1: CONVIDADO ACESSANDO VIA LINK INDIVIDUAL */}
            {isGuestMode ? (
              <div className="flex items-center gap-2">
                {activeGuest && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#8C6D3F]/25 border border-[#D6B88D]/40 rounded-full text-xs text-[#F3E2C3]">
                    <Sparkles className="w-3 h-3 text-[#D6B88D]" />
                    <span className="font-medium max-w-[140px] sm:max-w-[200px] truncate">
                      {activeGuest.name}
                    </span>
                  </div>
                )}

                {/* Se o administrador está testando o convite do convidado */}
                {isAdminAuthenticated && (
                  <button
                    onClick={exitGuestMode}
                    className="flex items-center gap-1 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold border border-white/20 transition cursor-pointer"
                    title="Voltar ao Painel dos Noivos"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span className="hidden sm:inline">Voltar ao Painel</span>
                  </button>
                )}
              </div>
            ) : isAdminAuthenticated ? (
              /* CASO 2: NOIVOS AUTENTICADOS (Painel / Prévia) */
              <div className="flex items-center p-1 bg-black/35 backdrop-blur-sm rounded-full border border-white/15 shadow-inner">
                <button
                  onClick={() => setCurrentView('admin')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    currentView === 'admin'
                      ? 'bg-[#D6B88D] text-[#2E1E16] font-bold shadow-md'
                      : 'text-[#DFD3C3] hover:text-white'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Painel Noivos</span>
                </button>
                <button
                  onClick={() => setCurrentView('public')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    currentView === 'public'
                      ? 'bg-[#6E7A52] text-white font-bold shadow-md'
                      : 'text-[#DFD3C3] hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver Convite</span>
                </button>
              </div>
            ) : (
              /* CASO 3: VISITANTE NORMAL NO SITE (Botão discreto para noivos) */
              <button
                onClick={() => setIsAdminModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-[#DFD3C3] hover:text-white text-xs transition cursor-pointer"
                title={`Acesso exclusivo para ${profile.partner1} & ${profile.partner2}`}
              >
                <Lock className="w-3 h-3 text-[#D6B88D]" />
                <span className="hidden sm:inline">Área dos Noivos</span>
              </button>
            )}

          </div>

        </div>
      </header>

      {/* Admin Auth Modal */}
      <AdminAuthModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />
    </>
  );
};

