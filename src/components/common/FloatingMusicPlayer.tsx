import React, { useEffect, useState, useRef } from 'react';
import { weddingAudio, AudioPlayerState } from '../../utils/audioPlayer';
import {
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface FloatingMusicPlayerProps {
  className?: string;
  defaultExpanded?: boolean;
}

export const FloatingMusicPlayer: React.FC<FloatingMusicPlayerProps> = ({
  className = '',
  defaultExpanded = false,
}) => {
  const [audioState, setAudioState] = useState<AudioPlayerState>(weddingAudio.getState());
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [ytApiLoaded, setYtApiLoaded] = useState(false);

  const ytPlayerRef = useRef<any>(null);
  const ytContainerRef = useRef<HTMLDivElement>(null);
  const currentVideoIdRef = useRef<string | null>(null);

  // Subscribe to audio state
  useEffect(() => {
    const unsubscribe = weddingAudio.subscribe((newState) => {
      setAudioState(newState);
    });
    return () => unsubscribe();
  }, []);

  // 1. Load YouTube IFrame API Script once
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.YT && window.YT.Player) {
      setYtApiLoaded(true);
      return;
    }

    const existingScript = document.getElementById('youtube-iframe-api-script');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api-script';
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      if (firstScriptTag && firstScriptTag.parentNode) {
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      } else {
        document.head.appendChild(tag);
      }
    }

    const prevOnReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevOnReady === 'function') prevOnReady();
      setYtApiLoaded(true);
    };
  }, []);

  // 2. Initialize or Update YouTube Player when Video ID changes
  useEffect(() => {
    const videoId = audioState.youtubeVideoId;
    if (!ytApiLoaded || !videoId || audioState.sourceType !== 'youtube') {
      return;
    }

    // If player already exists and supports loadVideoById, load without destroying
    if (ytPlayerRef.current && currentVideoIdRef.current === videoId) {
      return;
    }

    if (ytPlayerRef.current && typeof ytPlayerRef.current.loadVideoById === 'function') {
      try {
        currentVideoIdRef.current = videoId;
        ytPlayerRef.current.loadVideoById(videoId);
        return;
      } catch {
        // Fall through to recreate player
      }
    }

    currentVideoIdRef.current = videoId;

    const playerId = 'wedding-youtube-embed-player';
    let container = document.getElementById(playerId);

    if (!container && ytContainerRef.current) {
      container = document.createElement('div');
      container.id = playerId;
      ytContainerRef.current.innerHTML = '';
      ytContainerRef.current.appendChild(container);
    }

    try {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === 'function') {
        ytPlayerRef.current.destroy();
      }

      ytPlayerRef.current = new window.YT.Player(playerId, {
        width: '260',
        height: '200',
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 1,
          disablekb: 0,
          enablejsapi: 1,
          fs: 1,
          loop: 1,
          playlist: videoId,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event: any) => {
            const player = event.target;

            weddingAudio.registerYouTubeController({
              play: () => {
                try {
                  const st = weddingAudio.getState();
                  player.setVolume(Math.round(st.volume * 100));
                  if (st.isMuted) player.mute();
                  else player.unMute();
                  player.playVideo();
                } catch (e) {
                  console.warn('YT playVideo error:', e);
                }
              },
              pause: () => {
                try {
                  player.pauseVideo();
                } catch {}
              },
              loadVideo: (nextId: string) => {
                try {
                  if (currentVideoIdRef.current !== nextId) {
                    currentVideoIdRef.current = nextId;
                    player.loadVideoById(nextId);
                  }
                } catch {}
              },
              setVolume: (vol: number) => {
                try {
                  player.setVolume(Math.round(vol * 100));
                } catch {}
              },
              setMuted: (muted: boolean) => {
                try {
                  if (muted) player.mute();
                  else player.unMute();
                } catch {}
              },
            });

            // Check after short delay if unmuted autoplay was blocked by browser
            setTimeout(() => {
              try {
                const state = player.getPlayerState();
                // 1 = PLAYING, 3 = BUFFERING
                if (state !== 1 && state !== 3 && !weddingAudio.getState().errorMessage) {
                  weddingAudio.markAutoplayBlocked(true);
                }
              } catch {}
            }, 1200);
          },
          onStateChange: (event: any) => {
            if (event.data === 1) {
              weddingAudio.notifyYouTubeState(true);
            } else if (event.data === 2) {
              weddingAudio.notifyYouTubeState(false);
            } else if (event.data === 0) {
              try {
                event.target.playVideo();
              } catch {}
            }
          },
          onError: (event: any) => {
            const errCode = event.data;
            let msg = 'Não foi possível reproduzir este link do YouTube no convite.';
            if (errCode === 101 || errCode === 150) {
              msg = 'O proprietário deste vídeo no YouTube bloqueou a reprodução em sites externos.';
            } else if (errCode === 100) {
              msg = 'Vídeo do YouTube não encontrado ou privado.';
            }
            weddingAudio.notifyYouTubeError(msg);
          },
        },
      });
    } catch (err) {
      console.warn('Failed to initialize YouTube Player:', err);
    }
  }, [ytApiLoaded, audioState.youtubeVideoId, audioState.sourceType]);

  // If no music is configured at all, don't render an empty/broken player
  if (audioState.sourceType === 'none' && !audioState.currentUrl) {
    return null;
  }

  const handleToggle = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    weddingAudio.toggle();
  };

  const handleMuteToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    weddingAudio.setMuted(!audioState.isMuted);
  };

  const isPlaying = audioState.isPlaying;
  const isYouTube = audioState.sourceType === 'youtube' && Boolean(audioState.youtubeVideoId);

  return (
    <aside
      aria-label="Controle de música do casamento"
      className={`fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)] sm:max-w-sm transition-all duration-300 font-sans ${className}`}
    >
      {/* 1. Autoplay blocked prompt banner */}
      {audioState.autoplayBlocked && !isPlaying && !audioState.errorMessage && (
        <div
          onClick={() => handleToggle()}
          className="mb-2.5 bg-[#2E1E16] text-[#F3E2C3] text-xs px-4 py-2.5 rounded-2xl shadow-2xl border border-[#D6B88D] flex items-center gap-3 cursor-pointer hover:scale-[1.02] transition-transform"
        >
          <Sparkles className="w-4 h-4 text-[#D6B88D] shrink-0" />
          <div className="flex-1 text-[11px] font-semibold leading-tight">
            Toque aqui para ouvir: {audioState.title || 'Música dos Noivos'}
          </div>
          <button
            type="button"
            className="w-7 h-7 rounded-full bg-[#D6B88D] text-[#2E1E16] flex items-center justify-center shrink-0 shadow-md font-bold"
            aria-label="Tocar música agora"
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </button>
        </div>
      )}

      {/* 2. Explicit Error Banner (Never falls back to synth!) */}
      {audioState.errorMessage && (
        <div className="mb-2 bg-amber-950/95 backdrop-blur-md text-amber-100 text-[11px] p-3 rounded-xl border border-amber-500/60 flex items-start gap-2 shadow-lg">
          <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1.5">
            <p className="font-semibold leading-snug">{audioState.errorMessage}</p>
            {isYouTube && audioState.currentUrl && (
              <a
                href={audioState.currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D6B88D] text-[#2E1E16] font-bold text-[10px] hover:brightness-110 transition"
              >
                <span>Ouvir no YouTube</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* 3. Main Player Container */}
      <div
        className={`bg-[#2E1E16]/95 backdrop-blur-md border border-[#D6B88D]/40 rounded-2xl shadow-2xl text-[#FAF7F2] transition-all overflow-hidden ${
          isPlaying ? 'ring-1 ring-[#D6B88D]/50' : 'hover:border-[#D6B88D]/70'
        }`}
      >
        {/* Full Expanded YouTube Player (260x200+ visible when expanded) */}
        {isYouTube && isExpanded && (
          <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between text-[11px] text-[#DFD3C3] bg-black/35">
            <span className="truncate max-w-[200px]">
              {audioState.artist || 'Giovana & Alex'}
            </span>
            {audioState.currentUrl && (
              <a
                href={audioState.currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#F3E2C3] hover:underline shrink-0"
              >
                <span>Abrir no YouTube</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {/* Compact Bottom Bar + Always-Visible >= 200x200 YT Frame */}
        <div className="px-3 py-2 flex items-center gap-2.5">
          {isYouTube && (
            <div
              className={`relative bg-black shrink-0 overflow-hidden transition-all duration-300 ${
                isExpanded
                  ? 'w-[260px] h-[200px] rounded-xl border border-white/15'
                  : 'w-11 h-9 rounded-lg border border-[#D6B88D]/40'
              }`}
            >
              <div
                ref={ytContainerRef}
                className="w-[260px] h-[200px] origin-top-left"
                style={
                  isExpanded
                    ? undefined
                    : { transform: 'scale(0.18)', width: '260px', height: '200px' }
                }
              >
                <div id="wedding-youtube-embed-player" className="w-[260px] h-[200px]" />
              </div>
            </div>
          )}

          {/* Play / Pause Button */}
          <button
            type="button"
            onClick={handleToggle}
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-md ${
              isPlaying
                ? 'bg-[#D6B88D] text-[#2E1E16]'
                : 'bg-white/10 hover:bg-white/20 text-[#F3E2C3]'
            }`}
            title={isPlaying ? 'Pausar música' : 'Tocar música'}
            aria-label={isPlaying ? 'Pausar música dos noivos' : 'Tocar música dos noivos'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          {/* Track Info & Equalizer */}
          <div
            onClick={() => isYouTube && setIsExpanded(!isExpanded)}
            className={`flex-1 min-w-0 pr-1 select-none ${isYouTube ? 'cursor-pointer' : ''}`}
            title={isYouTube ? 'Clique para expandir ou recolher o vídeo' : audioState.title}
          >
            <div className="flex items-center gap-1.5">
              <Music className="w-2.5 h-2.5 text-[#D6B88D] shrink-0" />
              <span className="text-[10px] uppercase tracking-wider text-[#D6B88D] font-bold truncate">
                Música dos Noivos
              </span>
              {isPlaying && (
                <div className="flex items-end gap-0.5 h-2.5 shrink-0">
                  <span className="w-0.5 bg-[#F3E2C3] h-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-0.5 bg-[#F3E2C3] h-1.5 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-0.5 bg-[#F3E2C3] h-2 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}
            </div>

            <p className="text-xs font-semibold text-[#FAF7F2] truncate leading-tight">
              {audioState.title || 'Música dos Noivos'}
            </p>
            <p className="text-[10px] text-[#DFD3C3]/80 truncate leading-tight">
              {audioState.artist || 'Giovana & Alex'}
            </p>
          </div>

          {/* Volume Mute Button */}
          <button
            type="button"
            onClick={handleMuteToggle}
            className="p-1.5 rounded-full hover:bg-white/10 text-[#DFD3C3] hover:text-white transition cursor-pointer shrink-0"
            title={audioState.isMuted ? 'Desativar mudo' : 'Silenciar'}
            aria-label={audioState.isMuted ? 'Desativar mudo' : 'Silenciar'}
          >
            {audioState.isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#DFD3C3]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#D6B88D]" />
            )}
          </button>

          {/* Expand / Minimize Toggle (only shown when YouTube video is active) */}
          {isYouTube && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-full text-[#DFD3C3] hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
              title={isExpanded ? 'Recolher vídeo' : 'Expandir vídeo'}
              aria-label={isExpanded ? 'Recolher vídeo' : 'Expandir vídeo'}
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
