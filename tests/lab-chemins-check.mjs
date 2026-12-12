// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les chercheurs de sortie (rayon Labyrinthes, planche « Sortir du labyrinthe ») et les phrases des livres.
// usage : node tests/lab-chemins-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import * as C from '../rayons/labyrinthes/chemins/chercheurs.js';
import * as L from '../rayons/labyrinthes/chemins/labyrinthes.js';
import { analyser } from '../rayons/labyrinthes/boite/modele.js';
import { sceneExagere, sceneGlouton } from '../rayons/labyrinthes/livres/a-etoile.js';

let n = 0; const erreurs = [];
function vrai(nom, c) { n++; if (!c) erreurs.push(`${nom} : faux`); }
function egal(nom, a, b) { n++; if (String(a) !== String(b)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); }

/** Distance la plus courte par relaxation (indépendante du parcours en largeur) */
function plusCourt(lab, a, b) {
  const d = new Array(lab.n).fill(Infinity); d[a] = 0;
  for (let change = true; change;) {
    change = false;
    for (let c = 0; c < lab.n; c++) for (const v of lab.relieesA(c)) if (d[c] + 1 < d[v]) { d[v] = d[c] + 1; change = true; }
  }
  return d[b];
}
const estChemin = (lab, ch, a, b) => ch && ch[0] === a && ch[ch.length - 1] === b && ch.every((c, k) => k === 0 || lab.ouvert(ch[k - 1], c)) && new Set(ch).size === ch.length;

// ---------- 1. Labyrinthes parfaits : tout le monde trouve LE chemin ----------
const TAILLES = [[2, 2], [3, 5], [5, 5], [8, 6], [7, 11], [12, 12]];
for (const F of L.FABRIQUES) {
  for (const [c, l] of TAILLES) {
    for (let g = 1; g <= 6; g++) {
      const S = L.scene('parfait', c, l, g, F.id);
      vrai(`${F.id} ${c}×${l} g${g} parfait`, analyser(S.lab).parfait);
      const ref = C.cheminPar(S.lab, S.depart, S.sortie);
      for (const ch of C.CHERCHEURS) {
        const r = ch.f(S.lab, S.depart, S.sortie, { film: false });
        vrai(`${ch.id} sur ${F.id} ${c}×${l} g${g} : le chemin unique`, r.trouve && r.chemin.join() === ref.join());
      }
      // Trémaux (préférence à droite) = main droite, pas pour pas, sans boucle (livre course)
      const m = C.mainDroite(S.lab, S.depart, S.sortie, { film: false }); const t = C.tremaux(S.lab, S.depart, S.sortie, { film: false });
      vrai(`trémaux = main droite ${F.id} ${c}×${l} g${g}`, m.trace.join() === t.trace.join());
      // la main droite sans fromage : chaque couloir deux fois (livre main sur le mur)
      const tour = C.mainDroite(S.lab, S.depart, null, { film: false });
      const fois = Object.values(C.passagesParcourus(tour.trace));
      vrai(`tour de la haie ${F.id} ${c}×${l} g${g}`, fois.length === S.lab.nbPassages && fois.every((x) => x === 2) && tour.pas === 2 * S.lab.nbPassages && tour.explorees === S.lab.n);
      // n'importe quel fromage : la main droite le trouve
      for (const s of [Math.floor(S.lab.n / 2), S.lab.n - 1 - S.lab.colonnes]) if (s >= 0) vrai(`main droite fromage ${s} ${F.id}`, C.mainDroite(S.lab, S.depart, s, { film: false }).trouve);
      // culs-de-sac en même temps : tours = longueur de la plus longue impasse comptée depuis le chemin
      const b = C.boucher(S.lab, S.depart, S.sortie, { film: false, ensemble: true });
      const surChemin = new Set(ref);
      let loin = 0;
      if (b.tours) {
        const d = new Map(ref.map((x) => [x, 0])); const file = [...ref];
        while (file.length) { const x = file.shift(); for (const v of S.lab.relieesA(x)) if (!d.has(v)) { d.set(v, d.get(x) + 1); file.push(v); } }
        for (const [x, k] of d) if (!surChemin.has(x)) loin = Math.max(loin, k);
      }
      egal(`tours de sable ${F.id} ${c}×${l} g${g}`, b.tours, loin);
      egal(`un par un = même nombre bouché ${F.id}`, C.boucher(S.lab, S.depart, S.sortie, { film: false }).bouchees, b.bouchees);
    }
  }
}

// ---------- 2. Labyrinthes tressés et salles : le plus court ----------
for (let g = 1; g <= 80; g++) {
  for (const [c, l] of [[6, 6], [8, 8], [10, 7]]) {
    const S = L.scene('tresse', c, l, g);
    const court = plusCourt(S.lab, S.depart, S.sortie);
    const on = C.largeur(S.lab, S.depart, S.sortie, { film: false });
    const et = C.etoile(S.lab, S.depart, S.sortie, { film: false });
    const de = C.deuxOndes(S.lab, S.depart, S.sortie, { film: false });
    egal(`onde = plus court, tressé ${c}×${l} g${g}`, on.chemin.length - 1, court);
    egal(`A* = plus court, tressé ${c}×${l} g${g}`, et.chemin.length - 1, court);
    egal(`deux ondes = plus court, tressé ${c}×${l} g${g}`, de.chemin.length - 1, court);
    vrai(`A* regarde ≤ onde, tressé ${c}×${l} g${g}`, et.explorees <= on.explorees);
    for (const r of [on, et, de]) vrai(`chemin valide ${r.id} g${g}`, estChemin(S.lab, r.chemin, S.depart, S.sortie));
    const t = C.tremaux(S.lab, S.depart, S.sortie, { film: false });
    vrai(`trémaux trouve, tressé ${c}×${l} g${g}`, t.trouve && estChemin(S.lab, t.chemin, S.depart, S.sortie));
    vrai(`trémaux jamais 3 traits g${g}`, Object.values(t.etat.marques).every((x) => x <= 2));
    for (const cap of ['nord', 'est', 'sud', 'ouest']) {
      for (const d of [0, Math.floor(S.lab.n / 2), S.lab.index(Math.floor(c / 2), Math.floor(l / 2))]) {
        vrai(`pledge sort (bord) cap ${cap} départ ${d} g${g}`, C.pledge(S.lab, d, S.sortie, { film: false, cap }).trouve);
      }
    }
    const p = C.profondeur(S.lab, S.depart, S.sortie, { film: false });
    vrai(`profondeur trouve un chemin valide g${g}`, estChemin(S.lab, p.chemin, S.depart, S.sortie));
  }
}
for (const [c, l] of [[6, 5], [10, 8], [14, 10]]) {
  const S = L.scene('salle', c, l);
  const court = plusCourt(S.lab, S.depart, S.sortie);
  const on = C.largeur(S.lab, S.depart, S.sortie, { film: false }); const et = C.etoile(S.lab, S.depart, S.sortie, { film: false });
  egal(`salle ${c}×${l} : A* = plus court`, et.chemin.length - 1, court);
  vrai(`salle ${c}×${l} : A* regarde moins que l'onde`, et.explorees < on.explorees);
}
// A* sur parfaits : explore ≤ onde
for (const F of L.FABRIQUES) for (let g = 1; g <= 10; g++) {
  const S = L.scene('parfait', 9, 9, g, F.id);
  vrai(`A* ≤ onde parfait ${F.id} g${g}`, C.etoile(S.lab, S.depart, S.sortie, { film: false }).explorees <= C.largeur(S.lab, S.depart, S.sortie, { film: false }).explorees);
}

// ---------- 3. Les pièges des livres ----------
const pm = C.piegeMainDroite(L.tresse);
vrai('piège main droite trouvé', !!pm);
vrai('piège : main droite rate', !C.mainDroite(pm.lab, 0, pm.sortie, { film: false }).trouve);
vrai('piège : trémaux trouve', C.tremaux(pm.lab, 0, pm.sortie, { film: false }).trouve);
const pp = C.piegePledge(L.tresse);
vrai('piège pledge trouvé', !!pp);
vrai('pledge : main droite tourne en rond', !C.mainDroite(pp.lab, pp.depart, pp.sortie, { film: false, regard: 'est' }).trouve);
vrai('pledge : sort', C.pledge(pp.lab, pp.depart, pp.sortie, { film: false, cap: pp.cap }).trouve);
vrai('pledge sans compteur : tourne en rond', !C.pledge(pp.lab, pp.depart, pp.sortie, { film: false, cap: pp.cap, naif: true }).trouve);
const sx = sceneExagere();
vrai('boussole × 3 : chemin plus long', !!sx && C.chercher(sx.lab, sx.depart, sx.sortie, { film: false, poids: 3 }).chemin.length > C.largeur(sx.lab, sx.depart, sx.sortie, { film: false }).chemin.length);
const sg = sceneGlouton();
const ga = C.glouton(sg.lab, sg.depart, sg.sortie, { film: false }); const ea = C.etoile(sg.lab, sg.depart, sg.sortie, { film: false });
vrai('glouton : chemin plus long et plus de cases qu\'A*', ga.chemin.length > ea.chemin.length && ga.explorees > ea.explorees);
let gloutonPlusLong = 0;
for (let g = 1; g <= 100; g++) { const S = L.scene('tresse', 10, 10, g); if (C.glouton(S.lab, S.depart, S.sortie, { film: false }).chemin.length > C.largeur(S.lab, S.depart, S.sortie, { film: false }).chemin.length) gloutonPlusLong++; }
vrai(`glouton pas toujours le plus court sur tressés (${gloutonPlusLong}/100)`, gloutonPlusLong > 20);

// ---------- 4. Les phrases des livres ----------
{ // un seul chemin : le tressé 8×8 graine 3 a deux chemins
  const T = L.scene('tresse', 8, 8, 3); const ch = C.cheminPar(T.lab, T.depart, T.sortie);
  let autre = null;
  for (let k = 0; k < ch.length - 1 && !autre; k++) autre = C.cheminPar(T.lab, T.depart, T.sortie, (a, b) => !((a === ch[k] && b === ch[k + 1]) || (b === ch[k] && a === ch[k + 1])));
  vrai('un-seul-chemin : deux chemins dans le tressé', !!autre);
}
egal('a-etoile : estimation A1 → H8', C.carreaux(L.parfait(8, 8, 3), 0, 63), 14);
{ // profondeur-largeur : un tressé où le fil fait un détour d'au moins 6 pas
  let ok = false;
  for (let g = 1; g < 300 && !ok; g++) { const S = L.scene('tresse', 8, 8, g); ok = C.profondeur(S.lab, 0, 63, { film: false }).chemin.length - C.largeur(S.lab, 0, 63, { film: false }).chemin.length >= 6; }
  vrai('profondeur-largeur : détour du fil', ok);
}
{ // tremaux : un film où la règle 2 sert
  let ok = false;
  for (let g = 1; g < 200 && !ok; g++) { const S = L.scene('tresse', 6, 6, g); const r = C.tremaux(S.lab, S.depart, S.sortie); ok = r.images.some((im) => /règle 2/.test(im.texte)) && r.images.length < 60; }
  vrai('trémaux : la règle 2 dans le film', ok);
}
{ // deux ondes : sur le tressé 10×10 de la page, moins de cases qu'une onde
  const S = L.scene('tresse', 10, 10, 4);
  vrai('deux ondes < une onde (page)', C.deuxOndes(S.lab, S.depart, S.sortie, { film: false }).explorees < C.largeur(S.lab, S.depart, S.sortie, { film: false }).explorees);
}
// La course : les phrases de « Selon la fabrication » et « Alors, qui gagne ? » (mêmes graines que la page : 1001…1040, 10 × 10)
const moy = {}; const longueur = {}; const impasses = {};
for (const F of L.FABRIQUES) {
  moy[F.id] = {}; longueur[F.id] = 0; impasses[F.id] = 0;
  for (let k = 1; k <= 40; k++) {
    const S = L.scene('parfait', 10, 10, 1000 + k, F.id);
    longueur[F.id] += (C.cheminPar(S.lab, S.depart, S.sortie).length - 1) / 40;
    impasses[F.id] += C.culsDeSacOuverts(S.lab, new Set(), S.depart, S.sortie).length / 40;
    for (const ch of C.CHERCHEURS) moy[F.id][ch.id] = (moy[F.id][ch.id] || 0) + ch.f(S.lab, S.depart, S.sortie, { film: false }).explorees / 40;
  }
}
for (const F of L.FABRIQUES) vrai(`course : A* < onde en moyenne (${F.id})`, moy[F.id].etoile < moy[F.id].largeur);
vrai('course : glouton ≤ A* sur la plupart des fabrications', L.FABRIQUES.filter((F) => moy[F.id].glouton <= moy[F.id].etoile).length >= 7);
vrai('course : deux ondes < une onde sur la plupart', L.FABRIQUES.filter((F) => moy[F.id]['deux-ondes'] < moy[F.id].largeur).length >= 7);
for (let g = 1; g <= 20; g++) { const S = L.scene('parfait', 10, 7, g, 'arbre-binaire'); egal(`arbre binaire : chemin tout droit g${g}`, C.cheminPar(S.lab, S.depart, S.sortie).length - 1, 9 + 6); }
vrai('arbre binaire : ceux qui foncent le trouvent tout de suite', moy['arbre-binaire'].profondeur <= 19 && moy['arbre-binaire'].etoile <= 19 && moy['arbre-binaire']['main-droite'] > 90);
vrai('fil d\'Ariane : le plus long chemin', L.FABRIQUES.every((F) => F.id === 'backtracker' || longueur[F.id] < longueur.backtracker));
vrai('fil d\'Ariane : peu de culs-de-sac', impasses.backtracker * 2 < impasses.prim && impasses.backtracker * 2 < impasses.kruskal);
vrai('prim, kruskal : chemins plus directs', longueur.prim < longueur.backtracker * 0.6 && longueur.kruskal < longueur.backtracker * 0.6);

console.log(erreurs.length ? erreurs.slice(0, 30).join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
