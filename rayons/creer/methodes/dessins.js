// SPDX-License-Identifier: LGPL-3.0-or-later
// Les dessins (SVG) de la planche « Les méthodes des écrivains », faits pour ces livres.

/** Le jardin : une graine qui pousse en `etape` (0 à 4) */
export function jardinSVG(etape = 0) {
  const e = Math.max(0, Math.min(4, etape));
  const tige = [0, 30, 70, 110, 140][e];
  const feuilles = [
    e >= 2 ? '<path d="M150 190 q-34 -6 -40 -30 q30 0 40 30z" class="feuille"/>' : '',
    e >= 2 ? '<path d="M150 175 q34 -6 40 -32 q-32 2 -40 32z" class="feuille"/>' : '',
    e >= 3 ? '<path d="M150 145 q-30 -4 -38 -28 q28 0 38 28z" class="feuille"/>' : '',
    e >= 3 ? '<path d="M150 135 q30 -6 36 -30 q-28 2 -36 30z" class="feuille"/>' : '',
  ].join('');
  const fleurs = e >= 4 ? `<g class="fleurs">
      ${[[150, 82, '#f2b134'], [118, 108, '#e2597a'], [184, 100, '#8c6bd6']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="12" fill="${c}" transform="rotate(${a}) translate(0 -10)"/>`).join('')}<circle r="6" fill="#fff3c4"/></g>`).join('')}
      <path d="M150 100 L118 108 M150 100 L184 100" stroke="#3f8a3a" stroke-width="3"/>
    </g>` : '';
  return `<svg viewBox="0 0 300 260" class="em-dessin em-jardin" role="img" aria-label="Une graine qui pousse dans un jardin">
    <rect x="0" y="0" width="300" height="260" fill="#e6f4fb"/>
    <circle cx="250" cy="45" r="24" fill="#ffd45c"/>
    <path d="M0 215 Q75 200 150 214 T300 210 V260 H0z" fill="#8a5a33"/>
    <path d="M0 222 Q80 210 150 222 T300 218" stroke="#6b4426" stroke-width="3" fill="none"/>
    ${e === 0 ? '<ellipse cx="150" cy="222" rx="9" ry="6" fill="#c99b5b" stroke="#5e3a1f" stroke-width="2"/>' : ''}
    ${tige ? `<path d="M150 222 V${222 - tige}" stroke="#3f8a3a" stroke-width="5" stroke-linecap="round" class="tige"/>` : ''}
    <g fill="#5fb55a" stroke="#3f8a3a" stroke-width="1.5">${feuilles}</g>
    ${fleurs}
    <g transform="translate(40 150)" class="arrosoir"><path d="M0 30 h44 v34 h-44z" fill="#4f8fd1" stroke="#1d4c85" stroke-width="2"/><path d="M44 38 l30 -18 l4 5 l-28 20z" fill="#4f8fd1" stroke="#1d4c85" stroke-width="2"/><path d="M6 30 q16 -26 32 0" fill="none" stroke="#1d4c85" stroke-width="4"/></g>
    <text x="150" y="250" text-anchor="middle" class="em-legende-svg">🌱 le jardinier</text>
  </svg>`;
}

/** L'architecte : un plan bleu qui se remplit en `etape` (0 à 4) */
export function planSVG(etape = 0) {
  const e = Math.max(0, Math.min(4, etape));
  const grille = Array.from({ length: 13 }, (_, i) => `<path d="M${20 + i * 20} 20 V220 M20 ${20 + i * 16.6} H260"/>`).join('');
  return `<svg viewBox="0 0 300 260" class="em-dessin em-plan" role="img" aria-label="Le plan d'une maison dessiné par un architecte">
    <rect x="0" y="0" width="300" height="260" fill="#1f4f8a"/>
    <g stroke="#3d6fae" stroke-width="1">${grille}</g>
    <g stroke="#e8f2ff" stroke-width="3" fill="none" stroke-linejoin="round">
      ${e >= 1 ? '<path d="M60 200 V120 H220 V200 Z"/>' : ''}
      ${e >= 2 ? '<path d="M50 122 L140 60 L230 122"/>' : ''}
      ${e >= 3 ? '<path d="M125 200 V160 H155 V200 M80 140 h26 v22 h-26z M174 140 h26 v22 h-26z"/>' : ''}
      ${e >= 4 ? '<path d="M60 212 H220 M60 207 v10 M220 207 v10" stroke-width="1.5"/><path d="M232 120 V200 M227 120 h10 M227 200 h10" stroke-width="1.5"/>' : ''}
    </g>
    ${e >= 4 ? '<text x="140" y="228" text-anchor="middle" fill="#e8f2ff" font-size="11">8 m</text><text x="246" y="164" fill="#e8f2ff" font-size="11">4 m</text>' : ''}
    <g transform="translate(236 24) rotate(35)"><rect width="8" height="52" fill="#f2b134" stroke="#5e3a1f"/><path d="M0 52 l4 10 l4 -10z" fill="#2b2620"/></g>
    <text x="140" y="250" text-anchor="middle" class="em-legende-svg clair">📐 l'architecte</text>
  </svg>`;
}

/** Le flocon de Koch jusqu'au niveau `n` (0 = un triangle) */
export function floconSVG(n = 0, { taille = 220 } = {}) {
  const niveau = Math.max(0, Math.min(4, n));
  const r = taille * 0.42, cx = taille / 2, cy = taille / 2 + r * 0.12;
  let pts = [0, 1, 2].map((k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 3; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  pts.push(pts[0]);
  for (let i = 0; i < niveau; i++) {
    const nv = [];
    for (let j = 0; j < pts.length - 1; j++) {
      const [x1, y1] = pts[j], [x2, y2] = pts[j + 1];
      const dx = (x2 - x1) / 3, dy = (y2 - y1) / 3;
      const a = [x1 + dx, y1 + dy], b = [x1 + 2 * dx, y1 + 2 * dy];
      const pic = [a[0] + dx * 0.5 + dy * Math.sqrt(3) / 2, a[1] + dy * 0.5 - dx * Math.sqrt(3) / 2];
      nv.push([x1, y1], a, pic, b);
    }
    nv.push(pts[pts.length - 1]);
    pts = nv;
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z';
  return `<svg viewBox="0 0 ${taille} ${taille}" class="em-dessin em-flocon-svg" role="img" aria-label="Un flocon de neige au niveau ${niveau}">
    <path d="${d}" fill="#dbeeff" stroke="#2f6db5" stroke-width="2" stroke-linejoin="round"/>
  </svg>`;
}

/** Une face de dé avec un émoji (dés à histoires, dé des surprises) */
export function faceDe(emoji, titre = '') {
  return `<span class="em-face" title="${titre}">${emoji}</span>`;
}
