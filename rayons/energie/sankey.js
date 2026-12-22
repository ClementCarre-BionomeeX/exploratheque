// SPDX-License-Identifier: LGPL-3.0-or-later
// Le diagramme des flèches d'énergie (un « diagramme de Sankey » simplifié) : une large flèche part à gauche avec
// toute l'énergie ; à chaque convertisseur, une partie s'en va vers le bas en chaleur (rouge) ; ce qui reste continue.
// La largeur de chaque flèche est proportionnelle à l'énergie qu'elle porte.
import { el } from '../../commun/outils.js';
import { s, commentLire, zoneLecture, lisible, nb } from './commun.js';
import * as C from './calculs.js';

/**
 * depart : { t: 'électricité', v: 100, unite: 'J' } ; etapes : [{ t: 'ampoule', icone: '🔆', r: 0.05, utile: 'lumière' }]
 * Renvoie { el }.
 */
export function sankey(depart, etapes, { unite = 'J', id = 'sankey' } = {}) {
  const W = 480, x0 = 20, larg = (W - 60) / (etapes.length + 0.6), H = 320;
  const haut = Math.min(110, 0.72 * larg - 14); // la plus grosse perte doit tourner avant l'appareil suivant
  const ech = haut / depart.v;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'sankey-en', role: 'img', 'aria-label': `Diagramme des flèches d'énergie : ${depart.t}, puis ${etapes.map((e) => e.t).join(', ')}` });
  const lecture = zoneLecture('Touche une flèche pour lire combien d\'énergie elle porte.');
  const { etapes: E, fin } = C.chaine(depart.v, etapes.map((e) => e.r));
  let x = x0;
  const yHaut = 50;
  const dec = depart.v < 1000 ? 1 : 0; // la même précision pour toutes les flèches : le vert et les rouges redonnent le départ
  const fmt = (v) => `${nb(v, dec)} ${unite}`;
  // la flèche d'entrée
  E.forEach((e, i) => {
    const hIn = e.entree * ech, hOut = e.sortie * ech, hPerte = e.perte * ech;
    const xa = x, xc = x + larg;
    // ce qui continue (en haut de la bande)
    const xs = xa + 0.22 * larg; // la perte se détache un peu après le début de l'appareil
    const fleche = s('path', { d: `M${xa} ${yHaut} H${xc} V${yHaut + hOut} H${xs} V${yHaut + hIn} H${xa} Z`, fill: i === 0 ? '#f0b030' : '#f0c050', opacity: 0.9 });
    // la perte : le bas de la bande tourne vers le bas (un quart de cercle) et descend jusqu'en bas du dessin
    const yT = yHaut + hOut, Ro = hPerte + 12, Ri = 12, yB = H - 40;
    const perte = s('path', { d: `M${xs} ${yT} A${Ro} ${Ro} 0 0 1 ${xs + Ro} ${yT + Ro} V${yB} H${xs + Ri} V${yT + Ro} A${Ri} ${Ri} 0 0 0 ${xs} ${yT + hPerte} Z`, fill: '#d0402a', opacity: 0.8 });
    S.append(fleche, perte,
      s('text', { x: xa + 4, y: yHaut - 8 - (etapes.length > 2 && i % 2 ? 16 : 0), class: 'etiq-en', texte: `${etapes[i].icone || ''} ${etapes[i].t.split(' (')[0]}` }),
      s('text', { x: xs + Ri + hPerte / 2, y: H - 22, 'text-anchor': 'middle', class: 'etiq-en petit', texte: `🔥 ${fmt(e.perte)}` }));
    lisible(fleche, `${etapes[i].icone || ''} ${etapes[i].t} reçoit ${fmt(e.entree)} et en rend ${fmt(e.sortie)} : son rendement est de ${nb(etapes[i].r * 100, 1)} %.`, lecture);
    lisible(perte, `${etapes[i].icone || ''} ${etapes[i].t} : ${fmt(e.perte)} partent en chaleur (${nb((1 - etapes[i].r) * 100, 1)} % de ce qu'il reçoit).`, lecture);
    x = xc;
  });
  // la flèche de sortie (utile)
  const hF = fin * ech;
  const sortie = s('path', { d: `M${x} ${yHaut} H${W - 30} L${W - 10} ${yHaut + hF / 2} L${W - 30} ${yHaut + hF} H${x} Z`, fill: '#2e8b57' });
  S.append(sortie, s('text', { x: W - 10, y: yHaut + hF + 18, 'text-anchor': 'end', class: 'etiq-en', texte: `✅ ${etapes[etapes.length - 1].utile} : ${fmt(fin)}` }),
    s('text', { x: x0, y: 12, class: 'etiq-en petit', texte: `départ : ${depart.t}, ${fmt(depart.v)}` }));
  lisible(sortie, `Au bout : ${fmt(fin)} de ${etapes[etapes.length - 1].utile}, sur ${fmt(depart.v)} au départ. Rendement total : ${nb((fin / depart.v) * 100, 1)} %.`, lecture);
  return { el: el('div', { class: 'graphe-en' },
    commentLire(id, 'les flèches d\'énergie', ['L\'énergie coule de gauche à droite, comme une rivière. Plus une flèche est <b>large</b>, plus elle porte d\'énergie.', 'À chaque appareil, une partie tombe vers le bas en <b>rouge</b> : c\'est la chaleur, qu\'on n\'a pas voulue.', 'La flèche <b>verte</b> à droite, c\'est ce qui sert vraiment.', 'Additionne le vert et tous les rouges : tu retrouves l\'énergie du départ. Rien ne se perd !']),
    S, lecture) };
}
