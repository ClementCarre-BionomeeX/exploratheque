// SPDX-License-Identifier: LGPL-3.0-or-later
// Le transistor vu comme un INTERRUPTEUR COMMANDÉ : un petit courant sur sa patte de commande (la base) ferme le
// chemin entre ses deux autres pattes. Avec une pile, une résistance et une LED, on en fait des portes.
// C'est un modèle d'interrupteur parfait (ouvert ou fermé) : c'est dit dans le livre « Une porte NON avec un transistor ».
//
// creerTransistors(zone, { montage, quand }) → widget
//   montage : 'oui'   (LED à la file avec le transistor : elle s'allume quand A = 1)
//             'non'   (LED en parallèle du transistor : elle fait le contraire de A)
//             'nonet' (deux transistors à la file)      'nonou' (deux transistors côte à côte)
//   widget.basculer('A'), widget.valeurs → { A, B }, widget.sortie → 0 / 1, widget.detruire()
//   quand('change', { A, B, S })
// calculer(montage, A, B) → { S, conduit: [bool, bool], courant: 'led' | 'transistors' } (pur, testable)
import { el } from '../../../commun/outils.js';

export function calculer(montage, A = 0, B = 0) {
  const c = [!!A, !!B];
  if (montage === 'oui') return { S: A ? 1 : 0, conduit: [c[0], false], courant: A ? 'led' : 'aucun' };
  const bas = montage === 'non' ? c[0] : montage === 'nonet' ? c[0] && c[1] : c[0] || c[1]; // le point S est-il relié au − ?
  return { S: bas ? 0 : 1, conduit: montage === 'non' ? [c[0], false] : c, courant: bas ? 'transistors' : 'led' };
}

const f = (x) => +x.toFixed(1);
/** Un transistor (symbole NPN simplifié) : collecteur en haut (x, y), émetteur en bas (x, y + 60), base à gauche */
function transistor(x, y, conduit, nom) {
  const jaune = conduit ? ' allume' : '';
  return `<g class="transistor-logique${jaune}">
<circle cx="${x - 6}" cy="${y + 30}" r="22" class="corps-transistor"/>
<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 14}" class="patte"/><line x1="${x}" y1="${y + 46}" x2="${x}" y2="${y + 60}" class="patte"/>
<line x1="${x - 14}" y1="${y + 18}" x2="${x - 14}" y2="${y + 42}" class="base-transistor"/>
<line x1="${x - 14}" y1="${y + 24}" x2="${x}" y2="${y + 14}" class="patte${jaune ? ' passe' : ''}"/>
<line x1="${x - 14}" y1="${y + 36}" x2="${x}" y2="${y + 46}" class="patte${jaune ? ' passe' : ''}"/>
<polygon points="${x},${y + 46} ${x - 8},${y + 45} ${x - 3},${y + 39}" class="fleche-transistor"/>
<line x1="${x - 46}" y1="${y + 30}" x2="${x - 14}" y2="${y + 30}" class="patte"/>
${conduit ? `<line x1="${x}" y1="${y + 14}" x2="${x}" y2="${y + 46}" class="canal-transistor"/>` : ''}
<text x="${x + 22}" y="${y + 34}" class="nom-transistor">${nom}</text></g>`;
}
function interrupteurCommande(x, y, nom, v) {
  return `<g class="commande-logique" data-entree="${nom}" role="button" tabindex="0" aria-label="interrupteur ${nom}">
<rect x="${x - 30}" y="${y - 20}" width="60" height="40" rx="10" class="fond-commande${v ? ' un' : ''}"/>
<rect x="${x - 22}" y="${y - 10}" width="44" height="20" rx="10" fill="${v ? '#e8a400' : '#bdb4a4'}"/>
<circle cx="${v ? x + 12 : x - 12}" cy="${y}" r="8" fill="#fff" stroke="#555"/>
<text x="${x}" y="${y + 36}" class="nom-commande">${nom} = ${v}</text></g>`;
}
function led(x, y, allumee, nom) {
  return `<g class="led-logique">${allumee ? `<circle cx="${x}" cy="${y}" r="24" fill="#ffd84a" opacity=".5"/>` : ''}
<polygon points="${x - 12},${y - 10} ${x + 12},${y - 10} ${x},${y + 10}" fill="${allumee ? '#ffcf1f' : '#e8e2d4'}" stroke="currentColor" stroke-width="2.2"/>
<line x1="${x - 12}" y1="${y + 10}" x2="${x + 12}" y2="${y + 10}" class="patte"/>
<text x="${x + 18}" y="${y + 5}" class="nom-transistor">${nom}</text></g>`;
}

export function dessinTransistors(montage, A = 0, B = 0) {
  const r = calculer(montage, A, B);
  const haut = 40, bas = 300, xs = 250; // rails + et −, colonne du point S
  const jaunes = (k) => (k ? ' passe' : '');
  const viaLed = r.courant === 'led', viaT = r.courant === 'transistors';
  // Le courant principal ne parcourt les rails qu'entre la pile (à droite) et les branches qu'il traverse vraiment :
  // à gauche de ces branches, les rails ne servent qu'au petit courant de commande (en pointillés).
  const passe = r.courant !== 'aucun';
  const xHaut = xs; // en haut, le courant descend toujours par la colonne de S (LED à la file, ou résistance)
  const xBas = !passe ? 360
    : montage === 'oui' ? xs
    : viaLed ? 315
    : (montage === 'nonou' && r.conduit[0]) ? xs - 70 : xs;
  const rail = (y, cl, x0) => `<line x1="40" y1="${y}" x2="360" y2="${y}" class="rail ${cl}"/>`
    + (passe ? `<line x1="${x0}" y1="${y}" x2="360" y2="${y}" class="rail ${cl} passe"/>` : '');
  let s = `${rail(haut, 'plus', xHaut)}<text x="24" y="${haut + 6}" class="signe">+</text>
${rail(bas, 'moins', xBas)}<text x="24" y="${bas + 6}" class="signe">−</text>`;
  // la pile, à droite, verticale : le courant la traverse aussi
  s += `<line x1="360" y1="${haut}" x2="360" y2="155" class="patte${jaunes(passe)}"/><line x1="360" y1="185" x2="360" y2="${bas}" class="patte${jaunes(passe)}"/>
<line x1="344" y1="160" x2="376" y2="160" class="patte"/><line x1="352" y1="180" x2="368" y2="180" stroke="currentColor" stroke-width="5"/>
<text x="380" y="174" class="nom-transistor">pile</text>`;
  const cmd = (nom, y) => {
    const v = nom === 'A' ? A : B;
    return `<line x1="70" y1="${haut}" x2="70" y2="${y - 20}" class="patte fin"/>${interrupteurCommande(70, y, nom, v)}<line x1="100" y1="${y}" x2="${xs - 46 - (montage === 'nonou' && nom === 'B' ? -0 : 0)}" y2="${y}" class="patte fin${v ? ' passe' : ''}"/>`;
  };
  if (montage === 'oui') {
    s += `<line x1="${xs}" y1="${haut}" x2="${xs}" y2="70" class="patte${jaunes(viaLed)}"/>`
      + `<rect x="${xs - 9}" y="70" width="18" height="34" class="resistance-logique"/><line x1="${xs}" y1="104" x2="${xs}" y2="120" class="patte${jaunes(viaLed)}"/>`
      + led(xs, 132, r.S === 1, 'LED') + `<line x1="${xs}" y1="142" x2="${xs}" y2="180" class="patte${jaunes(viaLed)}"/>`
      + transistor(xs, 180, r.conduit[0], 'T') + `<line x1="${xs}" y1="240" x2="${xs}" y2="${bas}" class="patte${jaunes(viaLed)}"/>` + cmd('A', 210);
    return { svg: s, ...r };
  }
  // résistance du haut, point S, LED vers le −
  s += `<line x1="${xs}" y1="${haut}" x2="${xs}" y2="60" class="patte passe"/><rect x="${xs - 9}" y="60" width="18" height="34" class="resistance-logique"/>`
    + `<line x1="${xs}" y1="94" x2="${xs}" y2="112" class="patte passe"/><circle cx="${xs}" cy="112" r="5" fill="currentColor"/>`
    + `<text x="${xs + 10}" y="108" class="point-s">S = ${r.S}</text>`
    + `<line x1="${xs}" y1="112" x2="315" y2="112" class="patte${jaunes(viaLed)}"/><line x1="315" y1="112" x2="315" y2="190" class="patte${jaunes(viaLed)}"/>`
    + led(315, 202, r.S === 1, 'LED') + `<line x1="315" y1="212" x2="315" y2="${bas}" class="patte${jaunes(viaLed)}"/>`;
  if (montage === 'non') {
    s += `<line x1="${xs}" y1="112" x2="${xs}" y2="170" class="patte${jaunes(viaT)}"/>` + transistor(xs, 170, r.conduit[0], 'T') + `<line x1="${xs}" y1="230" x2="${xs}" y2="${bas}" class="patte${jaunes(viaT)}"/>` + cmd('A', 200);
  } else if (montage === 'nonet') {
    s += `<line x1="${xs}" y1="112" x2="${xs}" y2="122" class="patte${jaunes(viaT)}"/>` + transistor(xs, 122, r.conduit[0], 'T1')
      + transistor(xs, 182, r.conduit[1], 'T2') + `<line x1="${xs}" y1="242" x2="${xs}" y2="${bas}" class="patte${jaunes(viaT)}"/>` + cmd('A', 152) + cmd('B', 212).replace(/^<line[^>]*\/>/, '');
  } else { // nonou : deux transistors côte à côte
    const x1 = xs - 70;
    s += `<line x1="${xs}" y1="112" x2="${xs}" y2="170" class="patte${jaunes(viaT && r.conduit[1])}"/><line x1="${x1}" y1="140" x2="${xs}" y2="140" class="patte${jaunes(viaT && r.conduit[0])}"/><line x1="${x1}" y1="140" x2="${x1}" y2="170" class="patte${jaunes(viaT && r.conduit[0])}"/>`
      + transistor(x1, 170, r.conduit[0], 'T1') + transistor(xs, 170, r.conduit[1], 'T2')
      + `<line x1="${x1}" y1="230" x2="${x1}" y2="${bas}" class="patte${jaunes(viaT && r.conduit[0])}"/><line x1="${xs}" y1="230" x2="${xs}" y2="${bas}" class="patte${jaunes(viaT && r.conduit[1])}"/>`;
    // commandes : A vers T1, B vers T2 (passe sous T1)
    s += `<line x1="70" y1="${haut}" x2="70" y2="130" class="patte fin"/>${interrupteurCommande(70, 150, 'A', A)}<line x1="100" y1="150" x2="${x1 - 46}" y2="150" class="patte fin${A ? ' passe' : ''}"/><line x1="${x1 - 46}" y1="150" x2="${x1 - 46}" y2="200" class="patte fin${A ? ' passe' : ''}"/>`
      + `${interrupteurCommande(70, 252, 'B', B)}<line x1="100" y1="252" x2="${xs - 46}" y2="252" class="patte fin${B ? ' passe' : ''}"/><line x1="${xs - 46}" y1="252" x2="${xs - 46}" y2="200" class="patte fin${B ? ' passe' : ''}"/>`;
  }
  return { svg: s, ...r };
}

export function creerTransistors(zone, { montage = 'non', quand = () => {} } = {}) {
  const val = { A: 0, B: 0 };
  const boite = el('div', { class: 'boite-transistors' });
  const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('viewBox', '0 0 430 330');
  svgEl.setAttribute('class', 'dessin-transistors');
  svgEl.setAttribute('role', 'img');
  svgEl.setAttribute('aria-label', 'circuit à transistors');
  boite.append(svgEl);
  zone.append(boite);
  let r;
  function dessiner() { r = dessinTransistors(montage, val.A, val.B); svgEl.innerHTML = r.svg; }
  function basculer(nom) { val[nom] = val[nom] ? 0 : 1; dessiner(); quand('change', { ...val, S: r.S }); }
  svgEl.addEventListener('click', (e) => { const c = e.target.closest('[data-entree]'); if (c) basculer(c.getAttribute('data-entree')); });
  svgEl.addEventListener('keydown', (e) => { const c = e.target.closest('[data-entree]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); basculer(c.getAttribute('data-entree')); } });
  dessiner();
  return {
    boite, basculer,
    get valeurs() { return { ...val }; },
    get sortie() { return r.S; },
    regler(a, b = 0) { val.A = a; val.B = b; dessiner(); quand('change', { ...val, S: r.S }); },
    detruire() { boite.remove(); },
  };
}
