// SPDX-License-Identifier: LGPL-3.0-or-later
// Les défis de « Mon processeur fabrique des labyrinthes » (étape C du processeur labyrinthe, choix C-L74 à C-L76) et
// leur juge. Module pur (aucun document) : l'atelier, les livres et les tests s'en servent.
//
// Un programme compilé (compilateur.js, 256 octets) est joué sur l'ordinateur de référence du processeur v2
// (emulateur2.js) avec PLUSIEURS GRAINES du dé : un labyrinthe différent à chaque fois.
//   - « fabriquer » : on part d'une grille toute fermée ; à la fin (STOP), le labyrinthe doit être PARFAIT : tout est
//     relié et il n'y a aucune boucle (24 passages pour 25 cases, comme le prouvent les livres « Pourquoi ça marche
//     toujours ? » du rayon Labyrinthes) ;
//   - « chercher » : on part d'un labyrinthe parfait tout fait ; le programme ne casse aucun mur et AFFICHE le chemin
//     entre la maison (A1) et le fromage (E5), case par case (dans un sens ou dans l'autre).
//
//   DEFIS_GEN[id] = { titre, sorte: 'fabriquer' | 'chercher', consigne, lien (un livre du rayon Labyrinthes), indices }
//   jugerGeneration(id, octets, { essais, premiere }) → { ok, phrase, essais: [{ graine, plan, fin, instructions, parfait }] }
//   cheminDe(plan, de, a) : le chemin (unique dans un labyrinthe parfait) ; mesurer(octets, sorte, n) → { moyenne, min, max, tours }
//   planChercher(graine) : le labyrinthe parfait d'un essai « chercher »
import { executer2 } from './emulateur2.js';
import { estParfait, parfait5 } from './labyrinthe5.js';
import { planVide, voisin, passage, N, nomCase } from './souris.js';
import { murs2 } from './peripheriques2.js';

export const MAX_INSTRUCTIONS = 60000;
export const NB_ESSAIS = 40;

export const DEFIS_GEN = {
  'arbre-binaire': {
    titre: 'L\'arbre binaire', sorte: 'fabriquer', lien: 'arbre-binaire', livre: 'L\'arbre binaire',
    consigne: 'Fabrique un labyrinthe parfait avec la méthode de l\'arbre binaire : dans chaque case, casser le mur du nord OU celui de l\'est (la pièce choisit), sans oublier les bords.',
    indices: ['« pour chaque case de la grille » : le pion passe dans les 25 cases, l\'une après l\'autre.', 'Dans chaque case : si la pièce dit pile, casser le mur du nord ; sinon, celui de l\'est.', 'Au bord du nord, il n\'y a pas de mur du nord à casser : il faut casser l\'est. Au bord de l\'est : le nord. Un « si … sinon » dans un autre.'],
  },
  sidewinder: {
    titre: 'Le serpentin', sorte: 'fabriquer', lien: 'sidewinder', livre: 'Le serpentin',
    consigne: 'Fabrique un labyrinthe parfait avec la méthode du serpentin : la liste garde la « série » de la ligne ; pile, la série continue vers l\'est ; face (ou au bout de la ligne), une case de la série prise au hasard reçoit une porte vers le nord, et la série recommence.',
    indices: ['Dans chaque case : la marquer, puis l\'ajouter à la liste (la série).', 'Sur la première ligne (au bord du nord), il n\'y a pas de nord : on casse toujours l\'est (et on vide la série).', 'Fermer la série : aller en une case de la liste 🎲, casser le mur du nord, vider la liste. Au bord de l\'est, on la ferme toujours.'],
  },
  'aldous-broder': {
    titre: 'La promenade au hasard', sorte: 'fabriquer', lien: 'aldous-broder', livre: 'La promenade au hasard',
    consigne: 'Fabrique un labyrinthe parfait en te promenant au hasard (Aldous-Broder) : on va n\'importe où à côté, mais on ne casse un mur QUE pour entrer dans une case pas encore visitée.',
    indices: ['Partir de la case de départ, la marquer.', 'Tant que la grille a encore des cases non visitées : aller en un voisin 🎲.', 'Si la case n\'est pas visitée : casser le mur vers la case d\'avant, et la marquer.'],
  },
  backtracker: {
    titre: 'Le fil d\'Ariane', sorte: 'fabriquer', lien: 'backtracker', livre: 'Le fil d\'Ariane',
    consigne: 'Fabrique un labyrinthe parfait avec le fil d\'Ariane (la pile) : avancer vers un voisin pas visité en posant chaque case sur la pile ; au cul-de-sac, reculer en enlevant le haut de la pile.',
    indices: ['Départ : aller à la case de départ, la marquer, la poser sur la pile.', 'Tant que la pile n\'est pas vide : aller en haut de la pile.', 'Si la case a des voisins non visités : avancer 🔨 vers l\'un d\'eux et le poser sur la pile ; sinon : enlever le haut de la pile.'],
  },
  tremaux: {
    titre: 'Trouver le chemin (Trémaux)', sorte: 'chercher', lien: 'tremaux', livre: 'La craie de Trémaux',
    consigne: 'Le labyrinthe est déjà fait (parfait). Sans casser aucun mur, trouve le chemin de la maison (A1) au fromage (E5) en marquant les cases déjà vues, comme la craie de Trémaux, et en gardant ton chemin sur la pile. Puis AFFICHE les cases du chemin.',
    indices: ['Comme le fil d\'Ariane, mais on n\'avance que par un PASSAGE (« aller en un voisin non visité par un passage 🎲 »), et on ne casse rien.', 'Tant que la case courante n\'est pas le fromage : s\'il y a un passage vers une case non visitée, y aller, la marquer, la poser sur la pile ; sinon, enlever le haut de la pile et revenir sur le nouveau haut.', 'Au fromage, la pile contient EXACTEMENT le chemin ! Tant que la pile n\'est pas vide : aller en haut de la pile, afficher la case, enlever le haut.'],
  },
};

/** Le chemin entre deux cases d'un plan (en largeur ; unique dans un labyrinthe parfait) */
export function cheminDe(plan, de = 0, a = N - 1) {
  const avant = new Array(N).fill(-1);
  avant[de] = de;
  const file = [de];
  while (file.length) {
    const c = file.shift();
    if (c === a) break;
    for (let d = 0; d < 4; d++) if (passage(plan, c, d)) { const v = voisin(c, d); if (avant[v] < 0) { avant[v] = c; file.push(v); } }
  }
  if (avant[a] < 0) return null;
  const ch = [a];
  while (ch[ch.length - 1] !== de) ch.push(avant[ch[ch.length - 1]]);
  return ch.reverse();
}

const FABRIQUES = ['backtracker', 'prim', 'kruskal', 'wilson', 'arbre-binaire', 'sidewinder'];
/** Le labyrinthe parfait d'un essai « chercher » : 🏠 A1, 🧀 E5 */
export const planChercher = (g) => parfait5(g * 13 + 5, FABRIQUES[g % FABRIQUES.length]);

const liste = (t) => (t.length ? `${t.slice(0, 12).map((c) => (c < N ? nomCase(c) : c)).join(', ')}${t.length > 12 ? '…' : ''}` : 'rien');

/** Juger un programme compilé pour un défi, sur `essais` graines du dé (et autant de labyrinthes pour « chercher ») */
export function jugerGeneration(id, octets, { essais = NB_ESSAIS, premiere = 1 } = {}) {
  const d = DEFIS_GEN[id];
  const r = [];
  for (let k = 0; k < essais; k++) {
    const graine = premiere + k;
    const plan = d.sorte === 'chercher' ? planChercher(graine) : planVide('tout fermé');
    const o = executer2(octets, MAX_INSTRUCTIONS, { plan, graine });
    const e = { graine, plan: o.lab.plan, depart: plan, fin: o.phase < 0 ? 'stop' : 'trop-long', instructions: o.instructions, affiches: o.affiches.slice(), casses: o.lab.casses, lab: o.lab };
    r.push(e);
    const nom = `Avec le dé n° ${graine} (essai ${k + 1} sur ${essais})`;
    if (e.fin !== 'stop') return { ok: false, essais: r, phrase: `${nom}, ton programme tourne encore après ${MAX_INSTRUCTIONS.toLocaleString('fr-FR')} instructions : une boucle qui ne s'arrête jamais ?` };
    if (d.sorte === 'fabriquer') {
      const passages = murs2(o.lab).length;
      e.parfait = estParfait(o.lab.plan);
      if (!e.parfait) {
        const quoi = passages < N - 1 ? `seulement ${passages} passages : des cases ne sont pas reliées (il en faut 24 pour 25 cases)` : passages > N - 1 ? `${passages} passages : il y a une boucle (un labyrinthe parfait en a exactement 24)` : '24 passages, mais pas tout relié : il y a une boucle d\'un côté et un morceau coupé de l\'autre';
        return { ok: false, essais: r, phrase: `${nom}, le labyrinthe n'est pas parfait : ${quoi}.` };
      }
    } else {
      const ch = cheminDe(plan);
      if (e.casses) return { ok: false, essais: r, phrase: `${nom}, ton programme a cassé ${e.casses} mur${e.casses > 1 ? 's' : ''} : pour chercher le chemin, on ne casse rien !` };
      const aff = e.affiches.join(), att = ch.join(), env = ch.slice().reverse().join();
      if (aff !== att && aff !== env) return { ok: false, essais: r, phrase: `${nom}, ton programme affiche ${liste(e.affiches)} ; le chemin du labyrinthe est ${liste(ch.slice().reverse())} (du fromage à la maison, ou l'inverse).` };
    }
  }
  const moy = Math.round(r.reduce((s, e) => s + e.instructions, 0) / r.length);
  return { ok: true, essais: r, moyenne: moy,
    phrase: d.sorte === 'fabriquer' ? `${essais} labyrinthes fabriqués avec ${essais} graines différentes du dé : tous PARFAITS (tout relié, aucune boucle) ! En moyenne ${moy.toLocaleString('fr-FR')} instructions par labyrinthe.`
      : `Dans les ${essais} labyrinthes, ton programme trouve et affiche le bon chemin, sans casser un seul mur ! En moyenne ${moy.toLocaleString('fr-FR')} instructions.` };
}

/** Pour la prédiction (« hypothèse d'abord ») : avec combien des graines du juge le programme réussit (chaque graine
 * est jugée seule, sans s'arrêter au premier raté) */
export function compterGeneration(id, octets, { essais = NB_ESSAIS, premiere = 1 } = {}) {
  let justes = 0;
  for (let k = 0; k < essais; k++) if (jugerGeneration(id, octets, { essais: 1, premiere: premiere + k }).ok) justes++;
  return { total: essais, justes };
}

/** Le compteur d'instructions : sur n graines, combien d'instructions pour fabriquer (ou chercher) */
export function mesurer(octets, sorte = 'fabriquer', n = 30) {
  const t = [];
  for (let g = 1; g <= n; g++) {
    const o = executer2(octets, MAX_INSTRUCTIONS, { plan: sorte === 'chercher' ? planChercher(g) : planVide('tout fermé'), graine: g });
    t.push(o.instructions);
  }
  t.sort((a, b) => a - b);
  return { moyenne: Math.round(t.reduce((s, x) => s + x, 0) / n), min: t[0], max: t[n - 1], mediane: t[Math.floor(n / 2)] };
}
