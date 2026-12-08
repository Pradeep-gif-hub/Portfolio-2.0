import type { VercelRequest, VercelResponse } from '@vercel/node';

const LISTENBRAINZ_USER = 'pradeephub';

type Listen = {
  playing_now?: boolean;
  listened_at?: number;
  track_metadata?: {
    artist_name?: string;
    track_name?: string;
    release_name?: string;
    additional_info?: {
      origin_url?: string;
      spotify_id?: string;
    };
    mbid_mapping?: {
      caa_id?: number;
      release_mbid?: string;
    };
  };
};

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

const coverArt = async (listen: Listen): Promise<string> => {
  const release = listen.track_metadata?.mbid_mapping?.release_mbid;
  if (release) {
    return `https://coverartarchive.org/release/${release}/front-250`;
  }

  const spotify = listen.track_metadata?.additional_info?.origin_url
    || listen.track_metadata?.additional_info?.spotify_id;
  if (spotify) {
    try {
      const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotify)}`, {
        signal: AbortSignal.timeout(2000),
      });
      const body = response.ok ? await response.json() : null;
      if (body?.thumbnail_url) return body.thumbnail_url as string;
    } catch {
      // Artwork is optional.
    }
  }

  const query = `${listen.track_metadata?.track_name || ''} ${listen.track_metadata?.artist_name || ''}`.trim();
  if (!query) return '';
  try {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=1`,
      { signal: AbortSignal.timeout(2000) }
    );
    const body = response.ok ? await response.json() : null;
    const artwork = body?.results?.[0]?.artworkUrl100 as string | undefined;
    return artwork ? artwork.replace('100x100bb', '300x300bb') : '';
  } catch {
    return '';
  }
};

const toTrack = async (listen: Listen, isPlaying: boolean) => {
  const metadata = listen.track_metadata || {};
  const songUrl = metadata.additional_info?.origin_url || metadata.additional_info?.spotify_id || '';
  return {
    isPlaying,
    title: metadata.track_name || '',
    artist: metadata.artist_name || '',
    album: metadata.release_name || '',
    albumImageUrl: await coverArt(listen),
    songUrl,
  };
};

const readListens = async (username: string, playingNow: boolean) => {
  const path = playingNow ? 'playing-now' : 'listens?count=1';
  const response = await fetch(`https://api.listenbrainz.org/1/user/${encodeURIComponent(username)}/${path}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'awasthi-tech-now-playing/1.0 (https://awasthi.tech)' },
  });
  if (!response.ok) throw new Error(`ListenBrainz ${response.status}`);
  const data = await response.json();
  return (data?.payload?.listens || []) as Listen[];
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const username = usernameFromEnv(process.env.LISTENBRAINZ_USERNAME || '') || LISTENBRAINZ_USER;

  try {
    const playing = await readListens(username, true);
    if (playing[0]?.track_metadata?.track_name) {
      res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
      return res.status(200).json(await toTrack(playing[0], true));
    }

    const recent = await readListens(username, false);
    const listen = recent[0];
    if (!listen?.track_metadata?.track_name) {
      return res.status(200).json({ isPlaying: false });
    }
    const ageSeconds = listen.listened_at ? Date.now() / 1000 - listen.listened_at : null;
    const isPlaying = ageSeconds !== null && ageSeconds < 10 * 60;
    res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
    return res.status(200).json(await toTrack(listen, isPlaying));
  } catch (error) {
    console.error('[ListenBrainz]', error);
    return res.status(200).json({ isPlaying: false });
  }
}
