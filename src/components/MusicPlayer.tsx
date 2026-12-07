import React, { useMemo, useState } from 'react';
import { ExternalLink, Music2, Pause, Play, Volume2 } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';

function extractYoutubeId(url: string): string | null {
  if (!url) return null;
  const regExp = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

export const MusicPlayer: React.FC = () => {
  const { profile } = useWedding();
  const [isPlaying, setIsPlaying] = useState(false);

  const videoId = useMemo(() => extractYoutubeId(profile.musicUrl), [profile.musicUrl]);

  if (!profile.musicTitle && !profile.musicUrl) return null;

  return (
    <div className="bg-white/90 border border-[#E6DFD3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-11 h-11 rounded-full bg-[#F5EFE6] border border-[#DFD4C2] flex items-center justify-center text-[#8B6E4E] shrink-0">
          {isPlaying ? <Volume2 className="w-5 h-5" /> : <Music2 className="w-5 h-5" />}
        </div>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8B6E4E]">Nossa Trilha Sonora</p>
          <p className="font-serif text-lg font-semibold text-[#2E1E16] truncate">
            {profile.musicTitle || 'Nossa Música'}
            {profile.musicArtist ? ` · ${profile.musicArtist}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {videoId && (
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full bg-[#2E1E16] text-[#FAF7F2] px-4 py-2 text-xs font-medium hover:bg-[#463126] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pausar música
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Ouvir agora
              </>
            )}
          </button>
        )}
        {profile.musicUrl && (
          <a
            href={profile.musicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC0] px-3.5 py-2 text-xs font-medium text-[#5B4636] hover:bg-[#F5EFE6] transition-colors whitespace-nowrap"
          >
            <span>YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {isPlaying && videoId && (
        <div className="sr-only">
          <iframe
            width="1"
            height="1"
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1`}
            title={profile.musicTitle || 'Música do casamento'}
            allow="autoplay; encrypted-media"
          />
        </div>
      )}
    </div>
  );
};
