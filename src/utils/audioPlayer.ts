// Unified Audio Engine for Wedding Invitation:
// Supports Direct Audio (MP3/WAV/M4A/OGG), Uploaded Audio, Google Drive, Dropbox, and YouTube (via IFrame API).
// Strictly respects user-selected music and NEVER falls back to synthetic chimes when a custom track is set.

export type AudioSourceType = 'html5' | 'youtube' | 'none';

export interface AudioPlayerState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number; // 0 to 1
  currentUrl: string;
  title: string;
  artist: string;
  sourceType: AudioSourceType;
  youtubeVideoId: string | null;
  autoplayBlocked: boolean;
  errorMessage: string | null;
}

export interface YouTubePlayerController {
  play: () => void;
  pause: () => void;
  loadVideo: (videoId: string) => void;
  setVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
}

type AudioListener = (state: AudioPlayerState) => void;

// Robust YouTube ID extraction supporting:
// - standard: youtube.com/watch?v=ID
// - query chains: youtube.com/watch?v=ID&list=...&start_radio=1
// - short: youtu.be/ID
// - embed: youtube.com/embed/ID
// - shorts: youtube.com/shorts/ID
// - live: youtube.com/live/ID
// - music.youtube.com
// - bare ID: 11 characters
export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const cleaned = url.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(cleaned)) {
    return cleaned;
  }

  try {
    if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
      const parsed = new URL(cleaned);
      if (parsed.hostname.includes('youtube.com')) {
        const v = parsed.searchParams.get('v');
        if (v && v.length === 11) return v;

        const parts = parsed.pathname.split('/').filter(Boolean);
        const embedIdx = parts.findIndex(p => p === 'embed' || p === 'shorts' || p === 'v' || p === 'live');
        if (embedIdx !== -1 && parts[embedIdx + 1] && parts[embedIdx + 1].length === 11) {
          return parts[embedIdx + 1];
        }
      }
      if (parsed.hostname.includes('youtu.be')) {
        const id = parsed.pathname.replace(/^\//, '').split('/')[0];
        if (id && id.length === 11) return id;
      }
    }
  } catch {}

  const regExp = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i;
  const match = cleaned.match(regExp);
  if (match && match[1]) {
    return match[1];
  }
  return null;
}

// Fetch YouTube video title & author using noembed
export async function fetchYouTubeMetadata(videoId: string): Promise<{ title: string; artist: string } | null> {
  if (!videoId) return null;
  try {
    const res = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.title) {
        let songTitle = String(data.title);
        let artistName = String(data.author_name || '');
        if (songTitle.includes(' - ')) {
          const parts = songTitle.split(' - ');
          if (parts.length >= 2) {
            artistName = parts[0].trim();
            songTitle = parts.slice(1).join(' - ').replace(/\(.*?\)/g, '').trim();
          }
        }
        return { title: songTitle, artist: artistName };
      }
    }
  } catch {}
  return null;
}

// Convert shared links (Google Drive, Dropbox) into direct audio streaming URLs
export function resolveDirectAudioUrl(url: string): string {
  if (!url) return '';
  const resolved = url.trim();

  // Google Drive shared links
  const driveMatch = resolved.match(/(?:drive\.google\.com\/file\/d\/|drive\.google\.com\/open\?id=)([a-zA-Z0-9_-]+)/i);
  if (driveMatch && driveMatch[1]) {
    return `https://docs.google.com/uc?export=download&id=${driveMatch[1]}`;
  }

  // Dropbox links: change ?dl=0 to ?raw=1
  if (resolved.includes('dropbox.com')) {
    if (resolved.includes('dl=0')) {
      return resolved.replace('dl=0', 'raw=1');
    }
    if (!resolved.includes('raw=1')) {
      return resolved + (resolved.includes('?') ? '&raw=1' : '?raw=1');
    }
  }

  return resolved;
}

class UnifiedWeddingAudioPlayer {
  private audioElement: HTMLAudioElement | null = null;
  private listeners: Set<AudioListener> = new Set();
  private gestureListenerAttached = false;
  private youtubeController: YouTubePlayerController | null = null;
  private wantAutoplay = false;
  private pendingPlay = false;

  private state: AudioPlayerState = {
    isPlaying: false,
    isMuted: false,
    volume: 0.85,
    currentUrl: '',
    title: 'Música dos Noivos',
    artist: 'Giovana & Alex',
    sourceType: 'none',
    youtubeVideoId: null,
    autoplayBlocked: false,
    errorMessage: null,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioElement = new Audio();
      this.audioElement.loop = true;
      this.audioElement.volume = this.state.volume;
      this.audioElement.preload = 'auto';

      this.audioElement.addEventListener('playing', () => {
        this.pendingPlay = false;
        this.state.isPlaying = true;
        this.state.autoplayBlocked = false;
        this.state.errorMessage = null;
        this.notify();
      });

      this.audioElement.addEventListener('pause', () => {
        if (this.state.sourceType === 'html5') {
          this.state.isPlaying = false;
          this.notify();
        }
      });

      this.audioElement.addEventListener('error', () => {
        if (this.state.sourceType === 'html5' && this.state.currentUrl) {
          this.pendingPlay = false;
          this.state.isPlaying = false;
          this.state.errorMessage =
            'Não foi possível carregar este link de áudio diretamente. Verifique se o link é público ou envie um arquivo MP3.';
          this.notify();
        }
      });
    }
  }

  private notify() {
    const snapshot = { ...this.state };
    this.listeners.forEach((listener) => {
      try {
        listener(snapshot);
      } catch (err) {
        console.error('Audio listener error:', err);
      }
    });
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): AudioPlayerState {
    return { ...this.state };
  }

  // Register the active YouTube controller mounted in FloatingMusicPlayer
  public registerYouTubeController(controller: YouTubePlayerController | null) {
    this.youtubeController = controller;
    if (controller && this.state.sourceType === 'youtube' && (this.pendingPlay || this.wantAutoplay)) {
      controller.setVolume(this.state.volume);
      controller.setMuted(this.state.isMuted);
      controller.play();
    }
  }

  // Called by YouTube controller when YouTube changes play/pause state
  public notifyYouTubeState(isPlaying: boolean) {
    if (this.state.sourceType === 'youtube') {
      this.state.isPlaying = isPlaying;
      if (isPlaying) {
        this.pendingPlay = false;
        this.state.autoplayBlocked = false;
        this.state.errorMessage = null;
      }
      this.notify();
    }
  }

  // Called when YouTube player encounters an error (NEVER falls back to synthetic chimes!)
  public notifyYouTubeError(errorMsg: string | null) {
    this.pendingPlay = false;
    this.state.isPlaying = false;
    this.state.errorMessage = errorMsg;
    this.notify();
  }

  public configureTrack(options: {
    url?: string;
    title?: string;
    artist?: string;
    autoplay?: boolean;
  }) {
    const url = (options.url || '').trim();
    const title = options.title || this.state.title;
    const artist = options.artist || this.state.artist;
    const urlChanged = url !== this.state.currentUrl;

    this.state.title = title;
    this.state.artist = artist;
    this.wantAutoplay = options.autoplay ?? false;

    if (urlChanged) {
      this.state.currentUrl = url;
      this.state.errorMessage = null;
      this.state.isPlaying = false;
      this.pendingPlay = false;

      const ytId = extractYouTubeId(url);

      if (ytId) {
        this.state.sourceType = 'youtube';
        this.state.youtubeVideoId = ytId;
        if (this.audioElement) {
          this.audioElement.pause();
          this.audioElement.removeAttribute('src');
          this.audioElement.load();
        }
        if (this.youtubeController) {
          this.youtubeController.loadVideo(ytId);
        }

        if (!title || title === 'Música Romântica dos Noivos' || title === 'Música dos Noivos') {
          fetchYouTubeMetadata(ytId).then(meta => {
            if (meta && this.state.youtubeVideoId === ytId) {
              this.state.title = meta.title;
              if (meta.artist) this.state.artist = meta.artist;
              this.notify();
            }
          });
        }
      } else if (
        url &&
        (url.startsWith('http://') ||
          url.startsWith('https://') ||
          url.startsWith('data:') ||
          url.startsWith('/'))
      ) {
        this.state.sourceType = 'html5';
        this.state.youtubeVideoId = null;
        if (this.youtubeController) {
          this.youtubeController.pause();
        }
        const directUrl = resolveDirectAudioUrl(url);
        if (this.audioElement) {
          this.audioElement.src = directUrl;
          this.audioElement.load();
        }
      } else {
        this.state.sourceType = 'none';
        this.state.youtubeVideoId = null;
        if (this.youtubeController) {
          this.youtubeController.pause();
        }
        if (this.audioElement) {
          this.audioElement.pause();
          this.audioElement.removeAttribute('src');
          this.audioElement.load();
        }
      }
    }

    this.notify();

    if (options.autoplay && this.state.sourceType !== 'none' && (urlChanged || !this.state.isPlaying)) {
      this.attemptAutoplay();
    }
  }

  public async play(): Promise<boolean> {
    if (this.state.sourceType === 'none') {
      return false;
    }

    this.state.autoplayBlocked = false;
    this.state.errorMessage = null;

    if (this.state.sourceType === 'youtube') {
      this.pendingPlay = true;
      if (this.youtubeController) {
        this.youtubeController.setMuted(this.state.isMuted);
        this.youtubeController.setVolume(this.state.volume);
        this.youtubeController.play();
        return true;
      }
      // Controller will invoke play() as soon as YT.Player onReady fires
      this.notify();
      return false;
    }

    if (this.state.sourceType === 'html5' && this.audioElement) {
      try {
        this.audioElement.muted = this.state.isMuted;
        this.audioElement.volume = this.state.volume;
        await this.audioElement.play();
        this.pendingPlay = false;
        this.state.isPlaying = true;
        this.notify();
        return true;
      } catch {
        this.pendingPlay = true;
        this.state.autoplayBlocked = true;
        this.state.isPlaying = false;
        this.setupUserGestureListener();
        this.notify();
        return false;
      }
    }

    return false;
  }

  public pause() {
    this.pendingPlay = false;
    this.wantAutoplay = false;
    this.state.isPlaying = false;
    this.state.autoplayBlocked = false;

    if (this.state.sourceType === 'youtube') {
      if (this.youtubeController) {
        this.youtubeController.pause();
      }
    } else if (this.audioElement) {
      this.audioElement.pause();
    }
    this.notify();
  }

  public toggle(): boolean {
    if (this.state.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play();
      return true;
    }
  }

  public setVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.state.volume = clamped;
    if (this.state.sourceType === 'youtube' && this.youtubeController) {
      this.youtubeController.setVolume(clamped);
    }
    if (this.audioElement) {
      this.audioElement.volume = clamped;
    }
    this.notify();
  }

  public setMuted(muted: boolean) {
    this.state.isMuted = muted;
    if (this.state.sourceType === 'youtube' && this.youtubeController) {
      this.youtubeController.setMuted(muted);
    }
    if (this.audioElement) {
      this.audioElement.muted = muted;
    }
    this.notify();
  }

  public attemptAutoplay() {
    if (this.state.isPlaying || this.state.sourceType === 'none') return;

    this.pendingPlay = true;
    this.setupUserGestureListener();

    if (this.state.sourceType === 'youtube') {
      if (this.youtubeController) {
        this.youtubeController.play();
      }
      return;
    }

    this.play();
  }

  private setupUserGestureListener() {
    if (this.gestureListenerAttached || typeof window === 'undefined') return;
    this.gestureListenerAttached = true;

    const events = ['click', 'pointerdown', 'touchend', 'keydown'];

    const handleFirstGesture = () => {
      this.gestureListenerAttached = false;
      events.forEach((evt) => {
        window.removeEventListener(evt, handleFirstGesture, true);
      });

      if (!this.state.isPlaying && this.state.sourceType !== 'none' && (this.pendingPlay || this.state.autoplayBlocked || this.wantAutoplay)) {
        this.play();
      }
    };

    events.forEach((evt) => {
      window.addEventListener(evt, handleFirstGesture, { once: true, capture: true, passive: true });
    });
  }

  public markAutoplayBlocked(blocked: boolean) {
    this.state.autoplayBlocked = blocked;
    if (blocked) {
      this.state.isPlaying = false;
      this.pendingPlay = true;
      this.setupUserGestureListener();
    }
    this.notify();
  }

  // No-op: Never interrupt the couple's chosen song with synthetic chimes
  public playCelebrationChime() {}
}

export const weddingAudio = new UnifiedWeddingAudioPlayer();

// Backwards compatibility alias
export const romanticAudio = {
  init: () => {},
  playNote: () => {},
  toggle: () => weddingAudio.toggle(),
  start: () => weddingAudio.play(),
  stop: () => weddingAudio.pause(),
  getIsPlaying: () => weddingAudio.getState().isPlaying,
  playCelebrationChime: () => weddingAudio.playCelebrationChime(),
};
