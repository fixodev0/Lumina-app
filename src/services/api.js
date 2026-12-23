import { JAMENDO_CLIENT_ID } from '../config';

const APP = 'app_name=Lumina';
const get = async url => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(t); }
};
const q = encodeURIComponent;
const clean = s => String(s || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'");
const song = (source, o) => ({ ...o, source, id: `${source}-${o.id}`, title: clean(o.title), artist: clean(o.artist), isPreview: !!o.isPreview });

const fromSaavn = x => song('saavn', {
  id: x.id, title: x.name || x.title,
  artist: x.artists?.primary?.map(a => a.name).join(', ') || x.primaryArtists || '',
  album: x.album?.name,
  cover: x.image?.at?.(-1)?.url || x.image?.at?.(-1)?.link,
  duration: Number(x.duration),
  streamUrl: x.downloadUrl?.at?.(-1)?.url || x.downloadUrl?.at?.(-1)?.link
});

// YouTube via Piped (personal use)
const PIPED = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.adminforge.de',
  'https://api.piped.yt',
  'https://pipedapi.leptons.xyz',
];
const vidId = u => {
  const m = String(u || '').match(/(?:v=|\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
};
const fromPiped = x => song('youtube', {
  id: vidId(x.url) || x.url,
  title: x.title,
  artist: x.uploaderName || 'YouTube',
  album: 'YouTube',
  cover: x.thumbnail,
  duration: Number(x.duration) || 0,
  streamUrl: null,
  youtubeId: vidId(x.url),
  needsResolve: true,
});

const pipedSearch = async s => {
  for (const base of PIPED) {
    try {
      const j = await get(`${base}/search?q=${q(s || 'sinhala new songs')}&filter=videos`);
      const items = (j.items || []).filter(x => x.url && x.type !== 'channel');
      const list = items.map(fromPiped).filter(x => x.id);
      if (list.length) return list;
    } catch {}
  }
  return [];
};

const providers = [
  // 1) JioSaavn mirrors (Sinhala/Tamil/Bollywood/English catalog)
  ...['https://saavn.dev/api/search/songs', 'https://saavn.sumit.co/api/search/songs', 'https://jiosaavn-api-private.vercel.app/search/songs', 'https://saavn-api.vercel.app/search/songs']
    .map((base, n) => ({
      name: `saavn${n}`,
      run: async s => {
        const j = await get(`${base}?query=${q(s || 'trending songs')}&limit=30`);
        return (j.data?.results || j.results || []).map(fromSaavn);
      }
    })),
  // 2) YouTube via Piped — for new Sinhala songs / covers / remixes
  { name: 'youtube', run: pipedSearch },
  // 3) Fallbacks
  {
    name: 'itunes', run: async s => (await get(`https://itunes.apple.com/search?term=${q(s || 'pop hits')}&entity=song&limit=25`)).results.map(x => song('itunes', {
      id: x.trackId, title: x.trackName, artist: x.artistName, album: x.collectionName,
      cover: x.artworkUrl100?.replace('100x100', '600x600'),
      duration: 30, streamUrl: x.previewUrl, isPreview: true
    }))
  },
  {
    name: 'audius', run: async s => (await get(`https://api.audius.co/v1/tracks/${s ? `search?query=${q(s)}&` : 'trending?'}${APP}`)).data.map(x => song('audius', {
      id: x.id, title: x.title, artist: x.user.name, cover: x.artwork?.['480x480'], duration: x.duration,
      streamUrl: `https://api.audius.co/v1/tracks/${x.id}/stream?${APP}`,
      downloadUrl: x.is_downloadable && !x.is_download_gated ? `https://api.audius.co/v1/tracks/${x.id}/download?${APP}` : ''
    }))
  },
  {
    name: 'deezer', run: async s => ((await get(`https://api.deezer.com/search?q=${q(s || 'pop hits')}&limit=30`)).data || []).map(x => song('deezer', {
      id: x.id, title: x.title, artist: x.artist?.name, album: x.album?.title, cover: x.album?.cover_big,
      duration: 30, streamUrl: x.preview, isPreview: true
    }))
  },
];
if (JAMENDO_CLIENT_ID) providers.push({
  name: 'jamendo', run: async s => (await get(`https://api.jamendo.com/v3.0/tracks/?client_id=${JAMENDO_CLIENT_ID}&format=json&limit=30&search=${q(s || 'pop')}`)).results.map(x => song('jamendo', {
    id: x.id, title: x.name, artist: x.artist_name, album: x.album_name, cover: x.image, duration: x.duration,
    streamUrl: x.audio, downloadUrl: x.audiodownload_allowed ? x.audiodownload : ''
  }))
});

const health = {}, cache = {};
export const status = { active: '', error: '' };

// Resolve YouTube stream URL on-demand (Piped URLs expire fast — never cache)
export async function resolveStream(s) {
  if (!s?.needsResolve || !s.youtubeId) return s?.streamUrl || null;
  for (const base of PIPED) {
    try {
      const j = await get(`${base}/streams/${s.youtubeId}`);
      const audios = (j.audioStreams || []).filter(a => a.url);
      if (audios.length) {
        audios.sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
        s.streamUrl = audios[0].url;
        return s.streamUrl;
      }
    } catch {}
  }
  return null;
}

export async function search(term, fresh) {
  const hit = cache[term];
  if (!fresh && hit && Date.now() - hit.at < 300000) return hit.list;
  for (const p of providers) {
    const h = health[p.name] || (health[p.name] = { fails: 0, until: 0 });
    if (Date.now() < h.until) continue;
    try {
      const raw = await p.run(term);
      const cleaned = raw.filter(x => x.streamUrl || x.needsResolve);
      const list = [...new Map(cleaned.map(x => [x.id, x])).values()];
      h.fails = 0;
      if (list.length) { status.active = p.name; cache[term] = { at: Date.now(), list }; return list; }
    } catch (e) {
      status.error = `${p.name}: ${e.message}`;
      if (++h.fails >= 3) h.until = Date.now() + 60000;
    }
  }
  throw new Error('No music source responded. Check your connection and try again.');
}

export async function lyrics(s) {
  const title = s.title.replace(/\(.*?\)|\[.*?\]/g, '').split(' - ')[0].trim() || s.title;
  const artist = s.artist.split(',')[0].trim();
  const lines = text => text.split('\n').map(t => ({ text: t }));
  const near = x => Math.abs(x.duration - s.duration);

  try {
    const m = !s.isPreview && s.duration && await get(`https://lrclib.net/api/get?artist_name=${q(artist)}&track_name=${q(title)}&duration=${Math.round(s.duration)}`);
    if (m?.syncedLyrics) return {
      synced: true,
      lines: m.syncedLyrics.split('\n').map(l => l.match(/^\[(\d+):([\d.]+)\](.*)/)).filter(Boolean).map(a => ({ t: +a[1] * 60 + +a[2], text: a[3].trim() }))
    };
  } catch {}

  for (const query of [`track_name=${q(title)}&artist_name=${q(artist)}`, `q=${q(`${title} ${artist}`)}`]) {
    try {
      const list = await get(`https://lrclib.net/api/search?${query}`);
      const m = list.filter(x => !s.isPreview && x.syncedLyrics && near(x) <= 2).sort((a, b) => near(a) - near(b))[0];
      if (m) return {
        synced: true,
        lines: m.syncedLyrics.split('\n').map(l => l.match(/^\[(\d+):([\d.]+)\](.*)/)).filter(Boolean).map(a => ({ t: +a[1] * 60 + +a[2], text: a[3].trim() }))
      };
      const plain = list.find(x => x.plainLyrics);
      if (plain) return { lines: lines(plain.plainLyrics) };
    } catch {}
  }

  try {
    const j = await get(`https://api.lyrics.ovh/v1/${q(artist)}/${q(title)}`);
    if (j.lyrics) return { lines: lines(j.lyrics) };
  } catch {}
  return { lines: [] };
}

export const searchFree = async term => {
  const free = providers.filter(p => p.name === 'audius' || p.name === 'jamendo');
  const lists = await Promise.all(free.map(p => p.run(term).catch(() => [])));
  return lists.flat().filter(s => s.downloadUrl);
};

// Runs several searches, takes turns between them and drops repeated songs.
export async function searchMany(terms, fresh, keep = () => true) {
  const results = await Promise.all(terms.map(t => search(t, fresh).then(l => l.filter(x => keep(x, t))).catch(() => [])));
  const found = new Map();
  for (let i = 0; i < 30; i++) for (const list of results) {
    const x = list[i];
    if (!x) continue;
    const key = `${x.title}|${x.artist.split(',')[0]}`.toLowerCase();
    if (!found.has(key)) found.set(key, x);
  }
  if (!found.size) throw new Error('No songs found');
  return [...found.values()].slice(0, 40);
}

async function saavnData(path) {
  for (const base of ['https://saavn.dev/api', 'https://saavn.sumit.co/api']) {
    try { const j = await get(base + path); if (j.data) return j.data; } catch {}
  }
  return {};
}

export async function searchArtists(term) {
  const d = await saavnData(`/search/artists?query=${q(term)}&limit=10`);
  if (d.results?.length) return d.results.map(a => ({ id: a.id, name: clean(a.name), image: a.image?.at?.(-1)?.url }));
  try { return ((await get(`https://api.deezer.com/search/artist?q=${q(term)}&limit=10`)).data || []).map(a => ({ name: a.name, image: a.picture_medium })); }
  catch { return []; }
}

export async function artistSongs(artist) {
  const [d, found] = await Promise.all([
    artist.id ? saavnData(`/artists/${artist.id}/songs?page=0`) : {},
    search(artist.name).catch(() => []),
  ]);
  const own = found.filter(x => x.artist.toLowerCase().includes(artist.name.toLowerCase()));
  const all = [...(d.songs || []).map(fromSaavn).filter(x => x.streamUrl), ...own];
  return [...new Map(all.map(x => [x.id, x])).values()];
}
