// Extraits Deezer (30 s, sans pub), partagés par la télé et la page de réglages.
export const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
export function lev(a, b) { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t } } return d[b.length] }
// Accepte les petites fautes et les réponses partielles assez longues
export function near(text, ref) { const n = norm(text), t = norm(ref); if (!n) return false; if (n.includes(t)) return true; if (t.includes(n) && n.length >= Math.max(4, t.length * .5)) return true; return lev(n, t) <= Math.max(1, Math.floor(t.length * .3)) }

// L'API Deezer ne permet pas les appels directs depuis une page web : on passe par JSONP
export function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = "dz" + Math.random().toString(36).slice(2), s = document.createElement("script");
    const done = () => { delete window[cb]; s.remove() };
    window[cb] = d => { done(); res(d) };
    s.onerror = () => { done(); rej(new Error("réseau")) };
    s.src = url + (url.includes("?") ? "&" : "?") + "output=jsonp&callback=" + cb;
    document.head.appendChild(s);
    setTimeout(() => { done(); rej(new Error("délai")) }, 8000);
  });
}
const pack = x => ({ id: x.id, title: x.title, artist: x.artist?.name || "", album: x.album?.title || "", preview: x.preview, dur: x.duration });
export async function search(q, n = 15) { const d = await jsonp("https://api.deezer.com/search?limit=" + n + "&q=" + encodeURIComponent(q)); return (d.data || []).filter(x => x.preview).map(pack) }
export async function track(id) { const d = await jsonp("https://api.deezer.com/track/" + encodeURIComponent(id)); return d && d.preview ? pack(d) : null }

// Version choisie sur la page de réglages, sinon la première trouvée du bon artiste
export async function pick(r, id) {
  if (id) { try { const t = await track(id); if (t) return t } catch (e) {} }
  for (const q of [`artist:"${r.art}" track:"${r.song}"`, `${r.song} ${r.art}`]) {
    try { const hit = (await search(q, 10)).find(x => near(x.artist, r.art)); if (hit) return hit } catch (e) {}
  }
  return null;
}
export const LEN = 20;
// Début et durée de l'extrait dans les 30 secondes de Deezer
export const seg = (cfg, k) => { const o = Math.max(0, Math.min(29, +(cfg.off?.[k] ?? 0))); const l = Math.max(5, Math.min(30 - o, +(cfg.len?.[k] ?? LEN))); return [o, l] };
export const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
