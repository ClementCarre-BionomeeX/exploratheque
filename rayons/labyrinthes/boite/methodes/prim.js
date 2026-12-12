// SPDX-License-Identifier: LGPL-3.0-or-later
// La tache qui pousse (Prim) : le territoire (cases visitées) grandit comme une tache d'encre.
// La LISTE « à visiter » contient les cases pas encore visitées qui touchent le territoire.
// À chaque tour :
//   - on prend au hasard une case de la liste (dé des cases) ;
//   - elle touche une ou plusieurs cases visitées : le dé des directions en choisit une (on relance sinon) ;
//   - on casse le mur entre les deux, la case est marquée, elle sort de la liste,
//     et ses voisins non visités entrent dans la liste (geste « pousser »).
// On s'arrête quand la liste est vide.

import { nomCase, DIRECTION } from '../modele.js';

/** Ajoute à la liste les voisins non visités de c qui n'y sont pas encore (ordre nord, est, sud, ouest) */
function agrandirListe(p, c) {
  for (const v of p.lab.voisins(c)) if (!p.visitees.has(v.c) && !p.liste.includes(v.c)) p.liste.push(v.c);
}

export default {
  id: 'prim',
  nom: 'La tache qui pousse',
  des: ['case', 'direction'],
  preparer(p) { p.visitees.add(0); agrandirListe(p, 0); },
  *etapes(p) {
    const lab = p.lab;
    while (p.liste.length) {
      const liste = p.liste.slice();
      const montrerListe = { cases: Object.fromEntries(liste.map((c) => [c, 'choix'])) };
      let c;
      if (liste.length === 1) c = liste[0];
      else {
        c = yield {
          type: 'de', de: 'case', parmi: liste, montrer: montrerListe,
          texte: `La liste « à visiter » a ${liste.length} cases : celles qui touchent la tache sans en faire partie. On en <b>prend une au hasard</b> avec le dé des cases.`,
        };
      }
      const C = `<b>${nomCase(lab, c)}</b>`;
      const vus = lab.voisins(c).filter((v) => p.visitees.has(v.c));
      let o = vus[0];
      const seule = liste.length === 1 ? `Il ne reste qu'une case dans la liste : ${C}. ` : '';
      if (vus.length > 1) {
        const noms = vus.map((v) => v.dir).join(', ');
        const montrer = { cases: { [c]: 'attention', ...Object.fromEntries(vus.map((v) => [v.c, 'choix'])) } };
        let d = yield { type: 'de', de: 'direction', montrer, texte: `${seule}${C} touche plusieurs cases de la tache (<b>${noms}</b>). On lance le dé des directions pour choisir par où elle entre.` };
        while (!vus.find((v) => v.dir === d)) {
          d = yield { type: 'de', de: 'direction', montrer, texte: `Le dé avait dit <b>${d}</b>, mais de ce côté ${lab.voisin(c, d) === null ? 'c\'est le bord' : 'la case n\'est pas dans la tache'} : on <b>relance</b>.` };
        }
        o = vus.find((v) => v.dir === d);
      }
      const nouveaux = lab.voisins(c).filter((v) => !p.visitees.has(v.c) && !p.liste.includes(v.c)).map((v) => nomCase(lab, v.c));
      yield {
        type: 'pousser', a: o.c, b: c,
        texte: `${vus.length > 1 ? '' : seule}${C} entre dans la tache par ${DIRECTION[o.dir].fleche} <b>une seule porte</b> : on casse le mur entre ${C} et <b>${nomCase(lab, o.c)}</b>, on la marque et on la retire de la liste.`
          + (nouveaux.length ? ` Ses voisins non visités <b>${nouveaux.join(', ')}</b> entrent dans la liste.` : ' Elle n\'apporte aucun voisin nouveau à la liste.'),
      };
    }
  },
  appliquer(p, a) {
    if (a.type !== 'pousser') return false;
    p.lab.casser(a.a, a.b);
    const nouvelle = p.visitees.has(a.a) ? a.b : a.a;
    p.visitees.add(nouvelle);
    const k = p.liste.indexOf(nouvelle); if (k >= 0) p.liste.splice(k, 1);
    agrandirListe(p, nouvelle);
    if (!p.liste.length) p.fini = true;
    return true;
  },
  decrire(lab, a) {
    if (a.type === 'pousser') return `faire entrer <b>${nomCase(lab, a.b)}</b> dans la tache en cassant le mur vers <b>${nomCase(lab, a.a)}</b>`;
    return null;
  },
};
