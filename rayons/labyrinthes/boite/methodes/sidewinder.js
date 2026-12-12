// SPDX-License-Identifier: LGPL-3.0-or-later
// Le serpentin (sidewinder) : on avance ligne par ligne, de haut en bas.
// La première ligne est un grand couloir (on casse toujours vers l'est).
// Ensuite, dans chaque ligne, on forme des SÉRIES de cases reliées vers l'est.
// À chaque case, la pièce : pile = la série continue (on casse l'est) ;
// face = on ferme la série : un dé choisit UNE case de la série, qui reçoit une porte vers le nord.
// La dernière case d'une ligne ferme toujours la série.

import { nomCase } from '../modele.js';

function avancer(p, serieFermee = false) {
  const lab = p.lab; const c = p.courante;
  for (const s of p.liste) p.visitees.add(s);
  p.visitees.add(c);
  const s = c + 1 < lab.n ? c + 1 : null;
  p.courante = s;
  if (s === null) { p.liste = []; p.fini = true; return; }
  if (lab.x(s) === 0 || serieFermee) p.liste = [s]; else p.liste.push(s);
  // Fin de la première ligne : rien à faire, on passe à la ligne suivante.
  if (lab.y(s) === 0 && lab.x(s) === lab.colonnes - 1) avancer(p);
}

export default {
  id: 'sidewinder',
  nom: 'Le serpentin',
  des: ['piece', 'nombre'],
  preparer(p) {
    p.courante = 0; p.liste = [0];
    if (p.lab.colonnes === 1) avancer(p);
  },
  *etapes(p) {
    const lab = p.lab;
    while (p.courante !== null) {
      const c = p.courante; const x = lab.x(c); const y = lab.y(c);
      const ici = `Case <b>${nomCase(lab, c)}</b>`;
      if (y === 0) {
        yield { type: 'casser', a: c, b: c + 1, texte: `${ici} : sur la première ligne, on casse toujours le mur de l'<b>est</b>. Ça fait un grand couloir tout en haut.` };
        continue;
      }
      let fermer = x === lab.colonnes - 1;
      if (!fermer) {
        const v = yield { type: 'de', de: 'piece', texte: `${ici} : on lance la pièce. Pile = la série continue vers l'est. Face = on ferme la série.` };
        fermer = v === 'face';
        if (!fermer) {
          yield { type: 'casser', a: c, b: c + 1, texte: `${ici} : pile ! On casse le mur de l'<b>est</b>, la série s'allonge.` };
          continue;
        }
      }
      const serie = p.liste.slice();
      const pourquoi = x === lab.colonnes - 1 ? `${ici} : c'est la dernière case de la ligne, la série se ferme forcément.` : `${ici} : face, on ferme la série.`;
      let k = 0;
      if (serie.length > 1) {
        const v = yield { type: 'de', de: 'nombre', faces: serie.length, texte: `${pourquoi} Elle a ${serie.length} cases : on lance un dé à ${serie.length} faces pour choisir celle qui aura la porte vers le nord.` };
        k = v - 1;
      }
      const porte = serie[k];
      yield {
        type: 'casser', a: porte, b: lab.voisin(porte, 'nord'),
        texte: serie.length > 1
          ? `Le dé a dit ${k + 1} : la case n° ${k + 1} de la série (<b>${nomCase(lab, porte)}</b>) reçoit la porte vers le <b>nord</b>. Série fermée !`
          : `${pourquoi} Elle n'a qu'une case : pas besoin de dé, c'est <b>${nomCase(lab, porte)}</b> qui reçoit la porte vers le <b>nord</b>.`,
      };
    }
  },
  appliquer(p, a) {
    if (a.type !== 'casser') return false;
    const lab = p.lab; const c = p.courante;
    lab.casser(a.a, a.b);
    if (c === null) return true;
    const versEst = (a.a === c && a.b === c + 1) || (a.b === c && a.a === c + 1);
    const versNord = p.liste.includes(a.a) ? lab.voisin(a.a, 'nord') === a.b : p.liste.includes(a.b) && lab.voisin(a.b, 'nord') === a.a;
    if (versEst && lab.y(c + 1) === lab.y(c)) avancer(p);
    else if (versNord) avancer(p, true);
    return true;
  },
};
