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
// calculer(montage, A, B) → { S, conduit: [bool, bool], courant: 'led' | 'transistors' | 'aucun' } (pur, testable)
// courants(montage, A, B) → la même chose + ce / commande : par où passent le gros et le petit courant (pur, testable)
import { el } from '../../../commun/outils.js';

export function calculer(montage, A = 0, B = 0) {
  const c = [!!A, !!B];
  if (montage === 'oui') return { S: A ? 1 : 0, conduit: [c[0], false], courant: A ? 'led' : 'aucun' };
  const bas = montage === 'non' ? c[0] : montage === 'nonet' ? c[0] && c[1] : c[0] || c[1]; // le point S est-il relié au − ?
  return { S: bas ? 0 : 1, conduit: montage === 'non' ? [c[0], false] : c, courant: bas ? 'transistors' : 'led' };
}

/**
 * Où le courant passe VRAIMENT (pur, testable) : chaque courant fait une boucle complète par la pile.
 *   ce[i]       : le gros courant traverse le transistor i (du haut vers le bas) ;
 *   commande[i] : le petit courant de commande entre par la base du transistor i et ressort par le bas (émetteur).
 * Un transistor « fermé » mais sans chemin vers le − en dessous ne laisse rien passer (deux à la file : T1 attend T2).
 */
export function courants(montage, A = 0, B = 0) {
  const r = calculer(montage, A, B);
  const a = !!A, b = !!B;
  if (montage === 'oui' || montage === 'non') return { ...r, ce: [a, false], commande: [a, false] };
  if (montage === 'nonet') return { ...r, ce: [a && b, a && b], commande: [a && b, b] }; // T1 ne ressort que par T2
  return { ...r, ce: [a, b], commande: [a, b] }; // nonou : chacun a son chemin vers le −
}

// Chaque pièce porte data-composant et data-aretes : les morceaux (x1,y1 x2,y2 ; …) que le courant traverse
// en ce moment. Le test tests/chemins-courant vérifie que tout ce qui est jaune fait des boucles par la pile.
const pt = (x, y) => `${x},${y}`;
const aretes = (...l) => l.filter(Boolean).join(';');
/** Un fil ; k = le courant y passe ; fin = fil du petit courant de commande (pointillés) */
const fil = (x1, y1, x2, y2, k, fin = false) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="patte${fin ? ' fin' : ''}${k ? ' passe' : ''}"/>`;
/** Un transistor (symbole NPN simplifié) : collecteur en haut (x, y), émetteur en bas (x, y + 60), base à gauche (x − 46, y + 30) */
function transistor(x, y, { conduit, ce, cmd }, nom, [nx, ny] = [x + 22, y + 34]) {
  const k = (v) => (v ? ' passe' : '');
  return `<g class="transistor-logique${conduit ? ' allume' : ''}" data-composant="transistor" data-aretes="${aretes(ce && `${pt(x, y)} ${pt(x, y + 60)}`, cmd && `${pt(x - 46, y + 30)} ${pt(x, y + 60)}`)}">
<circle cx="${x - 6}" cy="${y + 30}" r="22" class="corps-transistor"/>
<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 14}" class="patte${k(ce)}"/><line x1="${x}" y1="${y + 46}" x2="${x}" y2="${y + 60}" class="patte${k(ce || cmd)}"/>
<line x1="${x - 14}" y1="${y + 18}" x2="${x - 14}" y2="${y + 42}" class="base-transistor"/>
<line x1="${x - 14}" y1="${y + 24}" x2="${x}" y2="${y + 14}" class="patte${k(ce)}"/>
<line x1="${x - 14}" y1="${y + 36}" x2="${x}" y2="${y + 46}" class="patte${k(ce || cmd)}"/>
<polygon points="${x},${y + 46} ${x - 8},${y + 45} ${x - 3},${y + 39}" class="fleche-transistor"/>
<line x1="${x - 46}" y1="${y + 30}" x2="${x - 14}" y2="${y + 30}" class="patte${k(cmd)}"/>
${conduit ? `<line x1="${x}" y1="${y + 14}" x2="${x}" y2="${y + 46}" class="canal-transistor${ce ? ' passe' : ' attend'}"/>` : ''}
<text x="${nx}" y="${ny}" class="nom-transistor">${nom}</text></g>`;
}
/** L'interrupteur qu'on touche : le fil arrive à gauche (x − 30, y), repart à droite (x + 30, y) */
function interrupteurCommande(x, y, nom, v, k) {
  return `<g class="commande-logique" data-entree="${nom}" role="button" tabindex="0" aria-label="interrupteur ${nom}" data-composant="interrupteur" data-aretes="${aretes(k && `${pt(x - 30, y)} ${pt(x + 30, y)}`)}">
<rect x="${x - 30}" y="${y - 20}" width="60" height="40" rx="10" class="fond-commande${v ? ' un' : ''}"/>
<rect x="${x - 22}" y="${y - 10}" width="44" height="20" rx="10" fill="${v ? '#e8a400' : '#bdb4a4'}"/>
<circle cx="${v ? x + 12 : x - 12}" cy="${y}" r="8" fill="#fff" stroke="#555"/>
<text x="${x}" y="${y + 36}" class="nom-commande">${nom} = ${v}</text></g>`;
}
/** Une LED pointe en bas : bornes (x, y − 12) et (x, y + 10) */
function led(x, y, allumee, nom) {
  return `<g class="led-logique" data-composant="led" data-aretes="${aretes(allumee && `${pt(x, y - 12)} ${pt(x, y + 10)}`)}">${allumee ? `<circle cx="${x}" cy="${y}" r="24" fill="#ffd84a" opacity=".5"/>` : ''}
<polygon points="${x - 12},${y - 10} ${x + 12},${y - 10} ${x},${y + 10}" fill="${allumee ? '#ffcf1f' : '#e8e2d4'}" stroke="currentColor" stroke-width="2.2"/>
<line x1="${x - 12}" y1="${y + 10}" x2="${x + 12}" y2="${y + 10}" class="patte"/>
<text x="${x + 18}" y="${y + 5}" class="nom-transistor">${nom}</text></g>`;
}
/** Une résistance verticale (de (x, y) à (x, y + h)) ou horizontale (de (x, y) à (x + h, y)) */
const resistance = (x, y, h, k, horizontale = false) => `<g data-composant="resistance" data-aretes="${aretes(k && `${pt(x, y)} ${horizontale ? pt(x + h, y) : pt(x, y + h)}`)}">`
  + (horizontale ? `<rect x="${x}" y="${y - 6}" width="${h}" height="12" class="resistance-logique petite"/>` : `<rect x="${x - 9}" y="${y}" width="18" height="${h}" class="resistance-logique"/>`) + '</g>';

/** Un rail (+ en haut, − en bas) de x0 à la pile : trait noir, et le jaune seulement sur les morceaux parcourus.
 *  entrees = [{ x, gros, petit }] : là où un courant entre (ou sort) du rail ; il court de là jusqu'à la pile. */
function rail(y, cl, x0, xPile, entrees) {
  let s = `<line x1="${x0}" y1="${y}" x2="${xPile}" y2="${y}" class="rail ${cl}"/>`;
  const xs = [...new Set(entrees.map((e) => e.x))].sort((p, q) => p - q);
  for (let i = 0; i < xs.length; i++) {
    const gauche = entrees.filter((e) => e.x <= xs[i]);
    const gros = gauche.some((e) => e.gros), petit = gauche.some((e) => e.petit);
    if (gros || petit) s += `<line x1="${xs[i]}" y1="${y}" x2="${xs[i + 1] ?? xPile}" y2="${y}" class="rail ${cl} passe${gros ? '' : ' fin'}"/>`;
  }
  return s;
}

export function dessinTransistors(montage, A = 0, B = 0) {
  const r = courants(montage, A, B);
  const haut = 40, bas = 300, xs = 250, xp = 360, xf = 30; // rails + et −, colonne du point S, pile, fil des commandes
  const viaLed = r.courant === 'led', viaT = r.courant === 'transistors';
  const passe = r.courant !== 'aucun';
  const x1 = xs - 70; // NON-OU : le 1er transistor, à gauche
  // les interrupteurs : où ils sont, et quel transistor ils commandent
  const cmds = montage === 'nonou' ? [['A', 150, 0], ['B', 252, 1]] : montage === 'nonet' ? [['A', 152, 0], ['B', 212, 1]] : [['A', montage === 'oui' ? 210 : 200, 0]];
  const petit = r.commande.some(Boolean);
  // le rail + : le gros courant descend par la colonne de S ; le petit courant part à gauche vers les interrupteurs
  let s = rail(haut, 'plus', xf, xp, [{ x: xf, petit }, { x: xs, gros: passe }]);
  const entreesBas = montage === 'nonou'
    ? [{ x: x1, gros: r.ce[0], petit: r.commande[0] }, { x: xs, gros: r.ce[1], petit: r.commande[1] }]
    : [{ x: xs, gros: r.ce.some(Boolean), petit: petit }];
  if (montage !== 'oui') entreesBas.push({ x: 315, gros: viaLed });
  s += rail(bas, 'moins', montage === 'nonou' ? x1 : xs, xp, entreesBas);
  // la pile, à droite, verticale : tout courant la traverse ; ses bornes + et − sont marquées à côté d'elle
  s += `${fil(xp, haut, xp, 155, passe)}${fil(xp, 185, xp, bas, passe)}
<g data-composant="pile" data-source="" data-aretes="${aretes(passe && `${pt(xp, 155)} ${pt(xp, 185)}`)}"><line x1="344" y1="160" x2="376" y2="160" class="patte"/><line x1="352" y1="180" x2="368" y2="180" stroke="currentColor" stroke-width="5"/></g>
<text x="384" y="158" class="signe">+</text><text x="386" y="198" class="signe">−</text><text x="378" y="232" class="nom-transistor">pile</text>`;
  // le fil des commandes : du rail +, à gauche, vers chaque interrupteur (le petit courant)
  let yAvant = haut;
  cmds.forEach(([nom, y], i) => {
    const plusBas = cmds.slice(i).some(([, , t]) => r.commande[t]);
    s += fil(xf, yAvant, xf, y, plusBas, true);
    yAvant = y;
  });
  for (const [nom, y, t] of cmds) {
    const k = r.commande[t], v = nom === 'A' ? A : B;
    s += fil(xf, y, 40, y, k, true) + interrupteurCommande(70, y, nom, v, k);
    // puis une résistance qui protège le transistor, et la base
    if (montage === 'nonou' && t === 0) {
      s += fil(100, y, x1 - 46, y, k, true) + fil(x1 - 46, y, x1 - 46, 158, k, true) + resistance(x1 - 46, 158, 30, k) + fil(x1 - 46, 188, x1 - 46, 200, k, true);
    } else if (montage === 'nonou') {
      s += fil(100, y, 120, y, k, true) + resistance(120, y, 30, k, true) + fil(150, y, x1 - 8, y, k, true)
        + `<path d="M${x1 - 8},${y} A8,8 0 0 1 ${x1 + 8},${y}" fill="none" class="patte fin${k ? ' passe' : ''}"/>` // le fil saute par-dessus celui de T1
        + fil(x1 + 8, y, xs - 46, y, k, true) + fil(xs - 46, y, xs - 46, 200, k, true);
    } else s += fil(100, y, 120, y, k, true) + resistance(120, y, 30, k, true) + fil(150, y, xs - 46, y, k, true);
  }
  if (montage === 'oui') {
    s += fil(xs, haut, xs, 70, viaLed) + resistance(xs, 70, 34, viaLed) + fil(xs, 104, xs, 120, viaLed)
      + led(xs, 132, r.S === 1, 'LED') + fil(xs, 142, xs, 180, viaLed)
      + transistor(xs, 180, { conduit: r.conduit[0], ce: r.ce[0], cmd: r.commande[0] }, 'T') + fil(xs, 240, xs, bas, r.ce[0] || r.commande[0]);
    return { svg: s, ...r };
  }
  // résistance du haut, point S, LED vers le −
  s += fil(xs, haut, xs, 60, passe) + resistance(xs, 60, 34, passe) + fil(xs, 94, xs, 112, passe)
    + `<circle cx="${xs}" cy="112" r="5" fill="currentColor"/><text x="${xs + 10}" y="108" class="point-s">S = ${r.S}</text>`
    + fil(xs, 112, 315, 112, viaLed) + fil(315, 112, 315, 190, viaLed) + led(315, 202, r.S === 1, 'LED') + fil(315, 212, 315, bas, viaLed);
  if (montage === 'non') {
    s += fil(xs, 112, xs, 170, viaT) + transistor(xs, 170, { conduit: r.conduit[0], ce: r.ce[0], cmd: r.commande[0] }, 'T')
      + fil(xs, 230, xs, bas, r.ce[0] || r.commande[0]);
  } else if (montage === 'nonet') {
    s += fil(xs, 112, xs, 122, r.ce[0]) + transistor(xs, 122, { conduit: r.conduit[0], ce: r.ce[0], cmd: r.commande[0] }, 'T1')
      + transistor(xs, 182, { conduit: r.conduit[1], ce: r.ce[1], cmd: r.commande[1] }, 'T2') + fil(xs, 242, xs, bas, r.ce[1] || r.commande[1] || r.commande[0]);
  } else { // nonou : deux transistors côte à côte (le nom de T1 au-dessus : le fil de B passe à sa droite)
    s += fil(xs, 112, xs, 140, r.ce[0] || r.ce[1]) + `<circle cx="${xs}" cy="140" r="4" fill="currentColor"/>` + fil(xs, 140, xs, 170, r.ce[1])
      + fil(x1, 140, xs, 140, r.ce[0]) + fil(x1, 140, x1, 170, r.ce[0])
      + transistor(x1, 170, { conduit: r.conduit[0], ce: r.ce[0], cmd: r.commande[0] }, 'T1', [x1 + 5, 166]) + transistor(xs, 170, { conduit: r.conduit[1], ce: r.ce[1], cmd: r.commande[1] }, 'T2')
      + fil(x1, 230, x1, bas, r.ce[0] || r.commande[0]) + fil(xs, 230, xs, bas, r.ce[1] || r.commande[1]);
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
