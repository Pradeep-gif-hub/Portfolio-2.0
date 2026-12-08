import type { VercelRequest, VercelResponse } from '@vercel/node';

const {
  LASTFM_API_KEY = '',
  LASTFM_USERNAME = '',
} = process.env;

const LASTFM_API_ENDPOINT = 'https://ws.audioscrobbler.com/2.0/';

const usernameFromEnv = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const url = new URL(trimmed);
    const parts = url.pathname.split('/').filter(Boolean);
    const userIndex = parts.findIndex((part) => part.toLowerCase() === 'user');
    return userIndex >= 0 ? parts[userIndex + 1] || '' : parts[parts.length - 1] || '';
  } catch {
    return trimmed.replace(/^@/, '');
  }
};

const getRecentTracks = async (apiKey: string, username: string) => {
  const params = new URLSearchParams({
    method: 'user.getrecenttracks',
    user: username,
    api_key: apiKey,
    limit: '1',
    format: 'json',
  });
  const url = `${LASTFM_API_ENDPOINT}?${params}`;
  const userAgents = [
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'awasthi-tech-now-playing/1.0 (https://awasthi.tech)',
  ];

  let response: Response | null = null;
  let failure = '';
  for (const userAgent of userAgents) {
    response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': userAgent } });
    if (response.ok) break;
    failure = await response.text();
  }

  if (!response || !response.ok) {
    throw new Error(`Failed to fetch from Last.fm (${response?.status ?? 0}) ${failure.slice(0, 160)}`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.message || 'Last.fm rejected the request');
  }

  const tracks = data.recenttracks?.track;
  const track = Array.isArray(tracks) ? tracks[0] : tracks;

  if (!track?.name) {
    return { isPlaying: false };
  }

  // Spotify's Last.fm connection often scrobbles the song without the
  // nowplaying flag, and omits `date` while it is still the current track.
  const nowPlayingFlag = String(track['@attr']?.nowplaying ?? '').toLowerCase() === 'true';
  const playedAt = Number(track.date?.uts || 0);
  const ageSeconds = playedAt ? Date.now() / 1000 - playedAt : null;
  const isPlaying = nowPlayingFlag || ageSeconds === null || ageSeconds < 10 * 60;

  // Enhanced image extraction logic - try all image sizes
  let albumImageUrl = '';
  
  console.log('[Last.fm] Full track object:', JSON.stringify(track, null, 2));
  
  if (track.image && Array.isArray(track.image)) {
    console.log('[Last.fm] Image array length:', track.image.length);
    console.log('[Last.fm] Image array details:');
    track.image.forEach((img: any, idx: number) => {
      console.log(`  [${idx}]:`, JSON.stringify(img, null, 2));
    });
    
    // Try to get the largest image (index 3), then fall back to smaller ones
    albumImageUrl = 
      track.image?.[3]?.['#text'] ||
      track.image?.[2]?.['#text'] ||
      track.image?.[1]?.['#text'] ||
      track.image?.[0]?.['#text'] ||
      '';
  } else if (track.image && typeof track.image === 'object') {
    console.log('[Last.fm] Image is object (not array):', track.image);
    albumImageUrl = track.image['#text'] || '';
  }

  // Debug logging
  console.log('[Last.fm] Track:', track.name, 'by', track.artist?.['#text'] || track.artist);
  console.log('[Last.fm] Extracted albumImageUrl:', albumImageUrl);
  console.log('[Last.fm] Album ImageUrl is empty?', !albumImageUrl);

  if (!albumImageUrl) {
    const albumName = track.album?.['#text'] || track.album || '';
    const artistName = track.artist?.['#text'] || track.artist || '';
    const query = `${track.name} ${artistName} ${albumName}`.trim();
    try {
      const lookup = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=1`,
        { signal: AbortSignal.timeout(2000) }
      );
      const body = lookup.ok ? await lookup.json() : null;
      const artwork = body?.results?.[0]?.artworkUrl100 as string | undefined;
      if (artwork) albumImageUrl = artwork.replace('100x100bb', '300x300bb');
    } catch {
      albumImageUrl = '';
    }
  }

  if (!albumImageUrl) {
    albumImageUrl = `https://lastfm.freetls.fastly.net/i/u/300x300/2a96cbd8b46e442fc41c2b86b821562f.png`;
  }

  return {
    isPlaying: isPlaying,
    title: track.name || '',
    artist: track.artist?.['#text'] || track.artist || '',
    album: track.album?.['#text'] || track.album || '',
    albumImageUrl: albumImageUrl,
    songUrl: track.url || `https://www.last.fm/music/${encodeURIComponent(track.artist?.['#text'] || track.artist || '')}/_/${encodeURIComponent(track.name)}`,
  };
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.LASTFM_API_KEY || LASTFM_API_KEY).trim();
  const configuredUser = usernameFromEnv(process.env.LASTFM_USERNAME || LASTFM_USERNAME);
  const usernames = [configuredUser, "Pawasthi063"].filter(
    (name, index, all) => name && all.findIndex((item) => item.toLowerCase() === name.toLowerCase()) === index
  );

  // Check if Last.fm credentials are configured
  if (!apiKey || usernames.length === 0) {
    return res.status(200).json({ isPlaying: false, reason: "missing-key" });
  }

  try {
    let nowPlaying: { isPlaying: boolean; title?: string } = { isPlaying: false };
    let lastError: unknown;
    for (const name of usernames) {
      try {
        const track = await getRecentTracks(apiKey, name);
        if (track.title) {
          nowPlaying = track;
          break;
        }
      } catch (error) {
        lastError = error;
      }
    }
    if (!nowPlaying.title && lastError) throw lastError;
    
    // Cache briefly so a song change shows up on the next poll
    res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
    
    return res.status(200).json(nowPlaying);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Last.fm request failed";
    console.error('[Last.fm] API error:', detail);
    const reason = detail.includes("Pro Required") ? "pro" : "lastfm";
    return res.status(200).json({ isPlaying: false, reason });
  }
}
