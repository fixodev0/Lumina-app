const APP = 'app_name=Lumina';
const get = async url => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(t); }
};
const q = encodeURIComponent;
const clean = s => String(s || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'");
const song = (source, o) => ({ ...o, source, id: `${source}-${o.id}`, title: clean(o.title), artist: clean(o.artist), isPreview: !!o.isPreview });
const providers = [
  { name: 'backend', run: async s => { const j = await get(`https://lumina-api.onrender.com/api/search?q=${q(s)}`);
      return (j.data || j).map(x => song('lumina', x)); } },
  { name: 'saavn', run: async s => (await get(`https://saavn.dev/api/search/songs?query=${q(s)}&limit=25`)).data.results.map(x => song('saavn', {
      id: x.id, title: x.name, artist: x.artists?.primary?.map(a => a.name).join(', '), album: x.album?.name,
      cover: x.image?.at(-1)?.url, duration: x.duration, streamUrl: x.downloadUrl?.at(-1)?.url })) },
  { name: 'audius', run: async s => (await get(`https://api.audius.co/v1/tracks/${s ? `search?query=${q(s)}&` : 'trending?'}${APP}`)).data.map(x => song('audius', {
      id: x.id, title: x.title, artist: x.user.name, cover: x.artwork?.['480x480'], duration: x.duration,
      streamUrl: `https://api.audius.co/v1/tracks/${x.id}/stream?${APP}` })) },
  { name: 'itunes', run: async s => (await get(`https://itunes.apple.com/search?term=${q(s || 'pop hits')}&entity=song&limit=25`)).results.map(x => song('itunes', {
      id: x.trackId, title: x.trackName, artist: x.artistName, album: x.collectionName, cover: x.artworkUrl100?.replace('100x100', '600x600'),
      duration: 30, streamUrl: x.previewUrl, isPreview: true })) },
];
const health = {}, cache = {};
export async function search(term, fresh) {
  const hit = cache[term];
  if (!fresh && hit && Date.now() - hit.at < 300000) return hit.list;
  for (const p of providers) {
    const h = health[p.name] || (health[p.name] = { fails: 0, until: 0 });
    if (Date.now() < h.until) continue;
    try {
      const list = (await p.run(term)).filter(x => x.streamUrl);
      h.fails = 0;
      if (list.length) { cache[term] = { at: Date.now(), list }; return list; }
    } catch { if (++h.fails >= 3) h.until = Date.now() + 60000; }
  }
  throw new Error('No music source responded. Check your connection and try again.');
}
export async function lyrics(s) {
  try {
    const list = await get(`https://lrclib.net/api/search?track_name=${q(s.title)}&artist_name=${q(s.artist.split(',')[0])}`);
    const m = list.find(x => !s.isPreview && x.syncedLyrics && Math.abs(x.duration - s.duration) <= 2);
    if (m) return { synced: true, lines: m.syncedLyrics.split('\n').map(l => l.match(/^\[(\d+):([\d.]+)\](.*)/)).filter(Boolean).map(a => ({ t: +a[1] * 60 + +a[2], text: a[3].trim() })) };
    const plain = list.find(x => x.plainLyrics)?.plainLyrics;
    if (plain) return { lines: plain.split('\n').map(text => ({ text })) };
  } catch {}
  try { const j = await get(`https://api.lyrics.ovh/v1/${q(s.artist.split(',')[0])}/${q(s.title)}`);
    if (j.lyrics) return { lines: j.lyrics.split('\n').map(text => ({ text })) }; } catch {}
  return { lines: [] };
}
