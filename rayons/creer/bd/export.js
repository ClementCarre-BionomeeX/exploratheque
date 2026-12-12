// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir une BD de l'atelier : une image PNG par page, ou l'impression (une page A4 par feuille, « Enregistrer en PDF » possible).
import { svgPage, A4 } from './format.js';

const PX_PAR_MM = 150 / 25.4; // 150 points par pouce : net à l'impression, pas trop lourd

let policeEmbarquee = null;
/** La police Baloo 2 en data: URL, pour que le texte de l'image PNG ait la bonne écriture */
async function police() {
  if (policeEmbarquee !== null) return policeEmbarquee;
  try {
    const r = await fetch(new URL('../../../vendor/polices/baloo2.woff2', import.meta.url));
    const b = await r.blob();
    policeEmbarquee = await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => ok(''); f.readAsDataURL(b); });
  } catch { policeEmbarquee = ''; }
  return policeEmbarquee;
}

/** Dessine une page dans un canvas et renvoie l'image PNG (Blob) */
export async function pagePNG(doc, page, images) {
  const pg = doc.pages[page];
  const { l, h } = A4[pg.orientation] || A4.portrait;
  const W = Math.round(l * PX_PAR_MM), H = Math.round(h * PX_PAR_MM);
  let svg = svgPage(doc, { page, images, largeur: W, hauteur: H, prefixe: 'x' });
  const p = await police();
  if (p) svg = svg.replace('<defs>', `<defs><style>@font-face { font-family: "Baloo 2"; font-weight: 400 800; src: url(${p}) format("woff2"); }</style>`);
  const img = new Image();
  img.decoding = 'sync';
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    await new Promise((ok, ko) => { img.onload = ok; img.onerror = () => ko(new Error('dessin impossible')); img.src = url; });
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
    return await new Promise((ok) => c.toBlob(ok, 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

const nomFichier = (t) => (t || 'ma-bd').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ma-bd';

/** Télécharge la page en PNG */
export async function telechargerPNG(doc, page, images) {
  const blob = await pagePNG(doc, page, images);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${nomFichier(doc.titre)}-page-${page + 1}.png`;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  return a.download;
}

/** Prépare la version imprimable (toutes les pages) puis ouvre la fenêtre d'impression */
export function preparerImpression(doc, images) {
  let zone = document.getElementById('impression-bd');
  if (!zone) { zone = document.createElement('div'); zone.id = 'impression-bd'; document.body.append(zone); }
  zone.innerHTML = doc.pages.map((pg, i) => `<section class="feuille-bd ${pg.orientation}">${svgPage(doc, { page: i, images, prefixe: `imp${i}` })}</section>`).join('');
  return zone;
}
export function imprimer(doc, images) {
  preparerImpression(doc, images);
  window.print();
}
