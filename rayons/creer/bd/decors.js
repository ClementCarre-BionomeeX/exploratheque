// SPDX-License-Identifier: LGPL-3.0-or-later
// Les décors (fonds) de l'atelier de BD, dessinés en SVG.
// Chaque décor est dessiné dans une boîte 300 × 200 ; il remplit la case en étant recadré (« slice »).
//   import { DECORS, svgDecor } from './decors.js';
//   svgDecor('foret')  → '<g>…</g>' à placer dans <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">

export const LARGEUR_DECOR = 300;
export const HAUTEUR_DECOR = 200;

const arbre = (x, y, t, c = '#3f8f4a') => `<rect x="${x - 3 * t}" y="${y - 22 * t}" width="${6 * t}" height="${22 * t}" fill="#7a4e2c"/>
<circle cx="${x}" cy="${y - 34 * t}" r="${16 * t}" fill="${c}"/><circle cx="${x - 11 * t}" cy="${y - 24 * t}" r="${11 * t}" fill="${c}"/><circle cx="${x + 11 * t}" cy="${y - 24 * t}" r="${11 * t}" fill="${c}"/>`;
const sapin = (x, y, t, c = '#2f6f45') => `<rect x="${x - 2.5 * t}" y="${y - 10 * t}" width="${5 * t}" height="${10 * t}" fill="#6a4426"/>
<polygon points="${x},${y - 60 * t} ${x - 20 * t},${y - 10 * t} ${x + 20 * t},${y - 10 * t}" fill="${c}"/>`;
const nuage = (x, y, t) => `<g fill="#fff" opacity=".95"><ellipse cx="${x}" cy="${y}" rx="${22 * t}" ry="${9 * t}"/><circle cx="${x - 8 * t}" cy="${y - 6 * t}" r="${9 * t}"/><circle cx="${x + 7 * t}" cy="${y - 8 * t}" r="${11 * t}"/></g>`;
const etoiles = (n, graine, h = 200) => {
  let s = graine, out = '';
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < n; i++) out += `<circle cx="${(r() * 300).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(0.5 + r() * 1.3).toFixed(2)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  return out;
};
const fenetre = (x, y, w, h, allumee) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${allumee ? '#ffe27a' : '#9cc3e6'}" stroke="#5a4636" stroke-width="1"/>`;

/** Les décors : id → { nom, icone, dessin } */
export const DECORS = {
  foret: { nom: 'Forêt', icone: '🌳', dessin: () => `
<rect width="300" height="200" fill="#bfe3f5"/>${nuage(60, 35, 1)}${nuage(230, 25, 0.8)}
<ellipse cx="150" cy="215" rx="220" ry="70" fill="#8cc56b"/>
${sapin(25, 160, 1.4, '#3d7d52')}${sapin(275, 160, 1.5, '#3d7d52')}${arbre(70, 168, 1.6)}${arbre(235, 170, 1.4, '#4a9a52')}${sapin(120, 162, 1.1)}${arbre(185, 165, 1.1, '#56a85c')}
<rect y="168" width="300" height="32" fill="#6fae4f"/>
<g fill="#e8536a"><circle cx="40" cy="182" r="3"/><circle cx="160" cy="188" r="3"/><circle cx="260" cy="184" r="3"/></g>
<g fill="#ffe066"><circle cx="105" cy="186" r="2.5"/><circle cx="210" cy="190" r="2.5"/></g>` },

  mer: { nom: 'Mer', icone: '🌊', dessin: () => `
<rect width="300" height="200" fill="#9ed8f2"/><circle cx="245" cy="45" r="20" fill="#ffd84a"/>${nuage(70, 40, 1)}
<rect y="105" width="300" height="95" fill="#2f86c4"/>
<path d="M0 110 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="#bfe6fb" stroke-width="2.5"/>
<path d="M0 135 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#7fc1ea" stroke-width="2"/>
<path d="M0 200 L0 165 Q90 150 180 175 T300 160 L300 200 Z" fill="#f2d79a"/>
<g transform="translate(150 92)"><path d="M-24 10 L24 10 L16 20 L-16 20 Z" fill="#b5532f"/><rect x="-1.5" y="-28" width="3" height="38" fill="#6a4426"/><polygon points="2,-26 22,6 2,6" fill="#fff"/></g>` },

  chateau: { nom: 'Château', icone: '🏰', dessin: () => `
<rect width="300" height="200" fill="#cfe7f7"/>${nuage(50, 30, 0.9)}${nuage(250, 45, 0.7)}
<rect y="165" width="300" height="35" fill="#86c06a"/>
<g fill="#c9c2b8" stroke="#8b8378" stroke-width="1.5">
<rect x="80" y="80" width="140" height="90"/><rect x="60" y="50" width="40" height="120"/><rect x="200" y="50" width="40" height="120"/>
<path d="M80 80 h12 v-8 h12 v8 h12 v-8 h12 v8 h12 v-8 h12 v8 h12 v-8 h12 v8 h12 v-8 h12 v8 h8"/></g>
<polygon points="55,50 80,15 105,50" fill="#c2477f"/><polygon points="195,50 220,15 245,50" fill="#c2477f"/>
<path d="M135 170 v-35 a15 15 0 0 1 30 0 v35 Z" fill="#6a4426"/>
<rect x="74" y="75" width="10" height="16" rx="5" fill="#3a3a52"/><rect x="214" y="75" width="10" height="16" rx="5" fill="#3a3a52"/>
<rect x="110" y="100" width="10" height="16" rx="5" fill="#3a3a52"/><rect x="180" y="100" width="10" height="16" rx="5" fill="#3a3a52"/>
<line x1="80" y1="15" x2="80" y2="2" stroke="#555"/><polygon points="80,2 95,6 80,10" fill="#ffd84a"/>` },

  ville: { nom: 'Ville', icone: '🏙️', dessin: () => `
<rect width="300" height="200" fill="#ffe3c2"/><circle cx="60" cy="50" r="18" fill="#ffb84a"/>
<g stroke="#4a3f3a" stroke-width="1">
<rect x="5" y="70" width="50" height="110" fill="#d77b5f"/><rect x="60" y="40" width="45" height="140" fill="#7fa7c9"/>
<rect x="110" y="85" width="55" height="95" fill="#e3c26b"/><rect x="170" y="55" width="40" height="125" fill="#9b8fc4"/>
<rect x="215" y="95" width="80" height="85" fill="#8ec48a"/></g>
${[0, 1, 2, 3].map((i) => fenetre(14, 82 + i * 24, 12, 12, i % 2) + fenetre(34, 82 + i * 24, 12, 12, (i + 1) % 2)).join('')}
${[0, 1, 2, 3, 4].map((i) => fenetre(68, 52 + i * 24, 11, 12, i % 3 === 0) + fenetre(87, 52 + i * 24, 11, 12, i % 2)).join('')}
${[0, 1, 2].map((i) => fenetre(120, 98 + i * 24, 14, 12, i === 1) + fenetre(142, 98 + i * 24, 14, 12, 0)).join('')}
${[0, 1, 2, 3].map((i) => fenetre(180, 66 + i * 26, 20, 12, i % 2 === 0)).join('')}
${[0, 1].map((i) => fenetre(225 + i * 35, 108, 20, 14, i) + fenetre(225 + i * 35, 135, 20, 14, 1 - i)).join('')}
<rect y="180" width="300" height="20" fill="#6e6e78"/><g fill="#fff">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${10 + i * 50}" y="189" width="25" height="3"/>`).join('')}</g>` },

  espace: { nom: 'Espace', icone: '🚀', dessin: () => `
<rect width="300" height="200" fill="#141a3c"/>${etoiles(70, 7)}
<circle cx="230" cy="60" r="30" fill="#e08a4f"/><ellipse cx="230" cy="60" rx="48" ry="9" fill="none" stroke="#f3c98b" stroke-width="3"/>
<circle cx="60" cy="150" r="14" fill="#7fb3e6"/><circle cx="55" cy="146" r="4" fill="#5d93c8"/>
<path d="M0 200 Q150 170 300 200 Z" fill="#8a8aa0"/><circle cx="90" cy="194" r="6" fill="#74748a"/><circle cx="200" cy="192" r="8" fill="#74748a"/>` },

  abysses: { nom: 'Abysses', icone: '🐙', dessin: () => `
<defs><linearGradient id="dg-aby" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d3d6b"/><stop offset="1" stop-color="#030b1d"/></linearGradient></defs>
<rect width="300" height="200" fill="url(#dg-aby)"/>${etoiles(25, 3, 150).replaceAll('#fff', '#8ff0ff')}
<path d="M0 200 L0 175 Q40 160 80 178 T170 172 T300 170 L300 200 Z" fill="#2a2a3a"/>
<g fill="#6ce0d0" opacity=".9"><circle cx="230" cy="80" r="3"/><path d="M230 83 q-4 10 0 20 M226 83 q-8 8 -6 18 M234 83 q8 8 6 18" stroke="#6ce0d0" fill="none"/></g>
<g transform="translate(70 95)"><ellipse rx="16" ry="8" fill="#f07ab0" opacity=".85"/><circle cx="-8" cy="-2" r="2" fill="#fff"/><path d="M14 0 l12 -7 v14 Z" fill="#f07ab0" opacity=".85"/></g>
<path d="M150 178 q-5 -20 5 -35 q8 15 0 35 Z" fill="#c2477f"/><path d="M165 178 q2 -15 12 -25 q2 15 -6 25 Z" fill="#e3c26b"/>` },

  maison: { nom: 'Maison', icone: '🏠', dessin: () => `
<rect width="300" height="200" fill="#f6e0b8"/><rect y="150" width="300" height="50" fill="#b88a5a"/>
<g stroke="#9a7048" stroke-width="1">${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${i * 60}" y1="150" x2="${i * 60 - 20}" y2="200"/>`).join('')}</g>
<rect x="30" y="35" width="70" height="60" fill="#9ed8f2" stroke="#fff" stroke-width="5"/><line x1="65" y1="35" x2="65" y2="95" stroke="#fff" stroke-width="4"/>
<path d="M22 30 h86 l-8 30 h-70 Z" fill="#e8536a" opacity=".8"/>
<rect x="140" y="110" width="110" height="18" rx="4" fill="#2f86c4"/><rect x="140" y="90" width="20" height="40" rx="4" fill="#2f86c4"/><rect x="230" y="90" width="20" height="40" rx="4" fill="#2f86c4"/>
<rect x="160" y="95" width="70" height="17" rx="6" fill="#5aa1d8"/>
<rect x="260" y="40" width="26" height="34" fill="#fff8ea" stroke="#6a4426" stroke-width="2"/><circle cx="273" cy="57" r="8" fill="#ffd84a"/>
<rect x="190" y="160" width="60" height="25" rx="10" fill="#c2477f" opacity=".6"/>` },

  ecole: { nom: 'École', icone: '🏫', dessin: () => `
<rect width="300" height="200" fill="#fdf0d0"/><rect y="155" width="300" height="45" fill="#c99a6a"/>
<rect x="60" y="25" width="180" height="85" fill="#2f5a44" stroke="#8a5a33" stroke-width="6"/>
<g fill="none" stroke="#f4f4ea" stroke-width="2" stroke-linecap="round"><path d="M80 50 h30 M95 42 v16"/><path d="M125 50 h20"/><path d="M155 42 v16 M150 50 h10 M150 58 h10"/><path d="M175 50 h20 M175 56 h20"/><path d="M80 80 q20 -18 40 0 t40 0"/></g>
<rect x="15" y="30" width="30" height="40" fill="#fff" stroke="#888"/><g fill="#e8536a"><circle cx="30" cy="45" r="6"/></g><rect x="21" y="56" width="18" height="3" fill="#2f86c4"/>
<g fill="#d9a066" stroke="#8a5a33" stroke-width="1.5"><rect x="40" y="135" width="70" height="8"/><rect x="190" y="135" width="70" height="8"/></g>
<g stroke="#8a5a33" stroke-width="3"><line x1="45" y1="143" x2="45" y2="170"/><line x1="105" y1="143" x2="105" y2="170"/><line x1="195" y1="143" x2="195" y2="170"/><line x1="255" y1="143" x2="255" y2="170"/></g>
<rect x="250" y="20" width="36" height="36" rx="18" fill="#fff" stroke="#555" stroke-width="2"/><path d="M268 38 v-11 M268 38 h8" stroke="#555" stroke-width="2"/>` },

  montagne: { nom: 'Montagne', icone: '⛰️', dessin: () => `
<rect width="300" height="200" fill="#cde9fb"/>${nuage(240, 35, 1)}
<polygon points="-20,170 80,40 180,170" fill="#7d8ca3"/><polygon points="80,40 60,66 72,62 84,72 96,62 102,68" fill="#fff"/>
<polygon points="110,170 210,55 320,170" fill="#93a2b8"/><polygon points="210,55 192,77 204,74 214,84 224,74 232,80" fill="#fff"/>
<path d="M0 200 L0 160 Q70 140 150 162 T300 155 L300 200 Z" fill="#7cbf5f"/>
${sapin(30, 182, 0.7)}${sapin(48, 186, 0.6)}${sapin(260, 180, 0.7)}${sapin(278, 186, 0.6)}` },

  ciel: { nom: 'Ciel', icone: '☁️', dessin: () => `
<rect width="300" height="200" fill="#a8d8f5"/>${nuage(60, 50, 1.2)}${nuage(200, 90, 1.4)}${nuage(120, 160, 1)}${nuage(270, 170, 0.8)}` },

  nuit: { nom: 'Nuit', icone: '🌙', dessin: () => `
<rect width="300" height="200" fill="#1d2a52"/>${etoiles(45, 11, 150)}<circle cx="240" cy="45" r="18" fill="#fff6c8"/><circle cx="248" cy="40" r="16" fill="#1d2a52"/>
<path d="M0 200 L0 170 Q80 150 160 172 T300 165 L300 200 Z" fill="#14203f"/>` },
};

/** Le dessin d'un décor (inconnu → fond blanc) */
export function svgDecor(id) {
  const d = DECORS[id];
  return d ? d.dessin() : `<rect width="${LARGEUR_DECOR}" height="${HAUTEUR_DECOR}" fill="#fff"/>`;
}
