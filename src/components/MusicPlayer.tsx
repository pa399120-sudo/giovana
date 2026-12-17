import React, { useMemo, useState } from 'react';
import { ExternalLink, Music2, Volume2, VolumeX } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { formatSecondsToTime, parseYoutubeMusicUrl } from '../utils/youtube';

export const MusicPlayer: React.FC = () => {
  const { profile } = useWedding();
  const [isPlaying, setIsPlaying] = useState(false);

  const youtubeMusic = useMemo(
    () => parseYoutubeMusicUrl(profile.musicUrl),
    [profile.musicUrl]
  );

  if (!profile.musicTitle && !profile.musicUrl) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <div className="bg-[#2E1E16] text-[#FAF7F2] rounded-2xl shadow-xl border border-[#5B4636] px-4 py-3 flex items-center gap-3 max-w-xs">
        <div className="w-10 h-10 rounded-full bg-[#8B6E4E]/30 border border-[#C5A059]/40 flex items-center justify-center shrink-0 text-[#C5A059]">
          {isPlaying ? <Volume2 className="w-5 h-5" /> : <Music2 className="w-5 h-5" />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C5A059]">Trilha Sonora</p>
          <p className="text-xs font-medium truncate">
            {profile.musicTitle || 'Nossa Música'}
            {profile.musicArtist ? ` · ${profile.musicArtist}` : ''}
          </p>
          {(youtubeMusic.startSeconds !== undefined || youtubeMusic.endSeconds !== undefined) && (
            <p className="text-[10px] text-[#C8BEB0] truncate">
              Trecho: {formatSecondsToTime(youtubeMusic.startSeconds) || '00:00'}
              {youtubeMusic.endSeconds !== undefined
                ? ` – ${formatSecondsToTime(youtubeMusic.endSeconds)}`
                : ''}
            </p>
          )}
        </div>

        {youtubeMusic.videoId && (
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? 'Cortar música' : 'Tocar música'}
            className="h-8 px-2.5 rounded-full bg-[#FAF7F2] text-[#2E1E16] flex items-center justify-center gap-1 text-[11px] font-medium hover:bg-[#EFE7D6] transition-colors cursor-pointer shrink-0"
          >
            {isPlaying ? (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Cortar</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Tocar</span>
              </>
            )}
          </button>
        )}

        {profile.musicUrl && (
          <a
            href={profile.musicUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir música no YouTube"
            className="w-8 h-8 rounded-full border border-white/20 text-[#FAF7F2] flex items-center justify-center hover:bg-white/10 transition-colors shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {isPlaying && youtubeMusic.embedUrl && (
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
    </div>
  );
};
