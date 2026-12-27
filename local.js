// Fichiers audio d'Antoine : gardés dans le navigateur du PC (IndexedDB), jamais envoyés en ligne
import { norm, near } from "./dz.js";
const DB = "quizAudio", ST = "files";
const db = () => new Promise((ok, ko) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore(ST); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error) });
const tx = async (mode, f) => { const d = await db(); return new Promise((ok, ko) => { const t = d.transaction(ST, mode), s = t.objectStore(ST), r = f(s); t.oncomplete = () => ok(r?.result); t.onerror = () => ko(t.error) }) };
// Trouve la manche d'un fichier : titre du morceau dans le nom, sinon numéro de manche au début du nom
export function match(name, R) {
  const base = name.replace(/\.[^.]+$/, ""), n = norm(base);
  let k = R.findIndex(r => n.includes(norm(r.song)));
  if (k < 0) k = R.findIndex(r => base.split(/[-_–(),.]+/).some(p => near(p, r.song)));
  if (k < 0) { const m = base.match(/^\s*(\d{1,2})\D/); if (m && +m[1] >= 1 && +m[1] <= R.length) k = +m[1] - 1 }
  return k;
}
export async function add(files, R) {
  const res = [];
  for (const f of files) { const k = match(f.name, R); res.push({ name: f.name, k }); if (k >= 0) await tx("readwrite", s => s.put({ name: f.name, blob: f }, k)) }
  return res;
}
export async function all() { const out = {}; try { const d = await db(); await new Promise(ok => { const s = d.transaction(ST).objectStore(ST), c = s.openCursor(); c.onsuccess = () => { const x = c.result; if (!x) return ok(); out[x.key] = x.value; x.continue() }; c.onerror = () => ok() }) } catch (e) {} return out }
export const remove = k => tx("readwrite", s => s.delete(k));
export const clear = () => tx("readwrite", s => s.clear());
// Passage dans le morceau entier : début réglé (cfg/start, le même que pour l'ancienne vidéo) et durée
export const fseg = (cfg, R, k, dur = 600) => { const o = Math.max(0, Math.min(Math.max(0, dur - 5), +(cfg.start?.[k] ?? R[k].st ?? 0))); const l = Math.max(5, Math.min(30, +(cfg.len?.[k] ?? 20))); return [o, l] };
