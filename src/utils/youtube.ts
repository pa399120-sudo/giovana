export interface ParsedYoutubeMusic {
  videoId: string | null;
  startSeconds?: number;
  endSeconds?: number;
  embedUrl: string | null;
}

export function parseTimeToken(raw: string | null | undefined): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return undefined;

  // Format mm:ss or hh:mm:ss
  if (trimmed.includes(':')) {
    const parts = trimmed.split(':').map((p) => Number(p));
    if (parts.some((n) => !Number.isFinite(n) || n < 0)) return undefined;
    if (parts.length === 2) {
      const total = Math.floor(parts[0] * 60 + parts[1]);
      return total >= 0 ? total : undefined;
    }
    if (parts.length === 3) {
      const total = Math.floor(parts[0] * 3600 + parts[1] * 60 + parts[2]);
      return total >= 0 ? total : undefined;
    }
    return undefined;
  }

  // Format 1m30s / 90s / 90
  const ytDuration = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (ytDuration && (ytDuration[1] || ytDuration[2] || ytDuration[3])) {
    const hours = Number(ytDuration[1] || 0);
    const mins = Number(ytDuration[2] || 0);
    const secs = Number(ytDuration[3] || 0);
    const total = hours * 3600 + mins * 60 + secs;
    return Number.isFinite(total) && total >= 0 ? total : undefined;
  }

  const numeric = Number(trimmed);
  if (Number.isFinite(numeric) && numeric >= 0) {
    return Math.floor(numeric);
  }
  return undefined;
}

export function formatSecondsToTime(seconds?: number): string {
  if (seconds === undefined || !Number.isFinite(seconds) || seconds <= 0) return '';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function parseYoutubeMusicUrl(rawUrl: string | undefined): ParsedYoutubeMusic {
  if (!rawUrl || !rawUrl.trim()) {
    return { videoId: null, embedUrl: null };
  }

  const regExp = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/;
  const match = rawUrl.match(regExp);
  const videoId = match ? match[1] : null;
  if (!videoId) {
    return { videoId: null, embedUrl: null };
  }

  let startSeconds: number | undefined;
  let endSeconds: number | undefined;

  try {
    const parsed = new URL(rawUrl.trim());
    startSeconds =
      parseTimeToken(parsed.searchParams.get('start')) ??
      parseTimeToken(parsed.searchParams.get('t'));
    endSeconds = parseTimeToken(parsed.searchParams.get('end'));
  } catch {
    const startMatch = rawUrl.match(/[?&](?:start|t)=([^&#]+)/i);
    const endMatch = rawUrl.match(/[?&]end=([^&#]+)/i);
    startSeconds = parseTimeToken(startMatch?.[1]);
    endSeconds = parseTimeToken(endMatch?.[1]);
  }

  if (startSeconds !== undefined && startSeconds <= 0) {
    startSeconds = undefined;
  }
  if (endSeconds !== undefined && (endSeconds <= 0 || (startSeconds !== undefined && endSeconds <= startSeconds))) {
    endSeconds = undefined;
  }

  const params = new URLSearchParams({
    autoplay: '1',
    enablejsapi: '1',
  });
  if (startSeconds !== undefined) {
    params.set('start', String(startSeconds));
  }
  if (endSeconds !== undefined) {
    params.set('end', String(endSeconds));
  }

  return {
    videoId,
    startSeconds,
    endSeconds,
    embedUrl: `https://www.youtube.com/embed/${videoId}?${params.toString()}`,
  };
}

export function applyYoutubeTrimToUrl(
  rawUrl: string,
  startSeconds?: number,
  endSeconds?: number
): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  try {
    const url = new URL(trimmed);
    url.searchParams.delete('t');
    url.searchParams.delete('start');
    url.searchParams.delete('end');

    if (startSeconds !== undefined && startSeconds > 0) {
      url.searchParams.set('start', String(Math.floor(startSeconds)));
    }
    if (
      endSeconds !== undefined &&
      endSeconds > 0 &&
      (startSeconds === undefined || endSeconds > startSeconds)
    ) {
      url.searchParams.set('end', String(Math.floor(endSeconds)));
    }

    return url.toString();
  } catch {
    return trimmed;
  }
}
