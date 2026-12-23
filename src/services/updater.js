import { version } from '../../package.json';

const URL = 'https://raw.githubusercontent.com/fixo-modz/lumina-updates/main/version.json';
const newer = (a, b) => a.localeCompare(b, undefined, { numeric: true }) > 0;

// Expects { "version": "1.0.1", "url": "https://..." }
export async function checkUpdate() {
  const r = await fetch(`${URL}?t=${Date.now()}`);
  if (!r.ok) throw new Error(r.status);
  const j = await r.json();
  return { current: version, latest: j.version, url: j.url, available: !!j.version && newer(j.version, version) };
}
