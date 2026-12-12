// SPDX-License-Identifier: LGPL-3.0-or-later
// « Les familles qui fusionnent » en trois versions, comparées : le hasard naïf (une case puis un voisin, et on
// garde le mur si même couleur), le hasard filtré (seulement des cases qui ont un voisin d'une autre couleur) et
// Kruskal exact (un mur au hasard parmi tous les murs entre deux couleurs différentes).
// Sert à l'atelier à blocs (page « Les familles, en différence »), au livre kruskal (« Aller plus vite ? ») et aux tests.
//
//   const r = await comparerFamilles({ fois: 200, colonnes: 8, lignes: 8, graine: (k) => … , surProgres: (fait, total) => … })
//   r[id] = { n, parfaits, tirages, utiles, culs: { moyenne, erreur }, bord: { moyenne, erreur } }
//   ecart(r.a.bord, r.b.bord)  → combien d'« erreurs » séparent les deux moyennes (au-delà de 3 : vraie différence)
//   filmFamilles(json, c, l, graine) → les images d'un lancement : une à chaque mur cassé (plateau + compteur)

import { lancer, executer, plateauDepart } from './interprete.js';
import { lireProgramme } from './programmes/index.js';
import { analyser } from '../boite/modele.js';
import { hasardGraine } from '../../../commun/outils.js';

export const VERSIONS_FAMILLES = [
  { id: 'kruskal', nom: 'Hasard « naïf »', court: 'naïf', detail: 'une case au hasard, un voisin au hasard ; même couleur : tirage perdu' },
  { id: 'kruskal-filtre', nom: 'Hasard filtré', court: 'filtré', detail: 'une case qui a un voisin d\'une autre couleur, puis un voisin d\'une autre couleur' },
  { id: 'kruskal-exact', nom: 'Kruskal exact', court: 'exact', detail: 'un mur au hasard parmi tous les murs entre deux couleurs différentes' },
];

/** Ce qu'on mesure sur un labyrinthe : les culs-de-sac (une seule porte) et les passages le long du bord */
export function mesurer(lab) {
  let culs = 0; let bord = 0;
  const auBord = (c) => lab.voisins(c).length < 4;
  for (let c = 0; c < lab.n; c++) if (lab.voisins(c).filter((v) => lab.ouvert(c, v.c)).length === 1) culs++;
  for (const [a, b] of lab.murs()) if (lab.ouvert(a, b) && auBord(a) && auBord(b)) bord++;
  return { culs, bord };
}

function resume(t) {
  const n = t.length;
  const moyenne = t.reduce((a, b) => a + b, 0) / n;
  const variance = n > 1 ? t.reduce((a, b) => a + (b - moyenne) ** 2, 0) / (n - 1) : 0;
  return { moyenne, erreur: Math.sqrt(variance / n) };
}
/** L'écart entre deux moyennes, compté en « erreurs » (au-delà de 3 : ce n'est presque jamais le hasard) */
export const ecart = (x, y) => (x.moyenne - y.moyenne) / (Math.hypot(x.erreur, y.erreur) || 1);

/** Combien de labyrinthes par version pour « Lancer 200 fois » */
export const FOIS = 200;
const un = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
/** Le tableau des mesures et ce qu'on peut en dire (tout est calculé, rien n'est écrit d'avance) */
export function texteComparaison(r, colonnes, lignes, fois = FOIS) {
  const lignesT = VERSIONS_FAMILLES.map((v) => {
    const x = r[v.id];
    return `<tr><th>${v.court}</th><td>${Math.round(x.tirages)}</td><td>${Math.round(x.utiles)}</td><td>${un(x.culs.moyenne)}</td><td>${un(x.bord.moyenne)}</td></tr>`;
  }).join('');
  const parfaits = VERSIONS_FAMILLES.reduce((n, v) => n + r[v.id].parfaits, 0);
  const total = VERSIONS_FAMILLES.reduce((n, v) => n + r[v.id].n, 0);
  const ex = r['kruskal-exact']; const fi = r['kruskal-filtre']; const na = r.kruskal;
  const dire = (x, y, cle, mot) => {
    const e = ecart(x[cle], y[cle]);
    const tremble = Math.hypot(x[cle].erreur, y[cle].erreur);
    const diff = Math.abs(x[cle].moyenne - y[cle].moyenne);
    if (Math.abs(e) < 3) return `pour les ${mot}, la différence (${un(diff)}) est <b>trop petite</b> pour être sûre : le hasard tremble déjà d'environ ${un(tremble)}, il pourrait la faire`;
    return `${un(x[cle].moyenne)} ${mot} contre ${un(y[cle].moyenne)} : <b>${e > 0 ? 'plus' : 'moins'}</b>. L'écart (${un(diff)}) fait environ <b>${Math.round(Math.abs(e))} fois</b> le tremblement du hasard (${un(tremble)}) : bien trop grand pour être un coup du hasard`;
  };
  return `<p><b>${fois} labyrinthes ${colonnes} × ${lignes} par version</b> (les mêmes dés pour les trois) :</p>
    <table class="ab-comparaison"><thead><tr><th></th><th>🎲 tirages</th><th>utiles</th><th>culs-de-sac</th><th>bord</th></tr></thead><tbody>${lignesT}</tbody></table>
    <p>(la moyenne pour un labyrinthe ; « bord » = les passages le long du bord). Parfaits : <b>${parfaits} sur ${total}</b>.</p>
    <p class="ab-lire"><b>Comment lire ce tableau</b> : une <b>ligne</b> par version. Chaque <b>colonne</b> est une mesure, en moyenne pour <b>un</b> labyrinthe : 🎲 tirages = combien de fois on a tiré au hasard ; utiles = les tirages qui ont vraiment cassé un mur ; culs-de-sac = les cases à une seule porte ; bord = les passages qui longent le bord.</p>
    <p class="ab-lire"><b>Le tremblement du hasard</b> : refais 200 labyrinthes avec la même version, la moyenne bouge un peu. On calcule de combien elle bouge d'habitude. Si deux versions sont écartées de plus de <b>3 fois</b> ce tremblement, la différence est vraie : le hasard ne la ferait presque jamais.</p>
    <p>Filtré, comparé à Kruskal exact : ${dire(fi, ex, 'bord', 'passages le long du bord')} ; ${dire(fi, ex, 'culs', 'culs-de-sac')}.</p>
    <p>Naïf, comparé à Kruskal exact : ${dire(na, ex, 'bord', 'passages le long du bord')}.</p>`;
}

const pause = () => new Promise((r) => setTimeout(r, 0));

export async function comparerFamilles({ fois = 200, colonnes = 8, lignes = 8, graine = null, surProgres = null, programmes = null } = {}) {
  const r = {};
  const total = fois * VERSIONS_FAMILLES.length; let fait = 0;
  const base = Math.floor(Math.random() * 1e8) + 1;
  for (const v of VERSIONS_FAMILLES) {
    const json = programmes ? programmes[v.id] : (await lireProgramme(v.id)).blocs;
    const culs = []; const bord = []; let tirages = 0; let utiles = 0; let parfaits = 0;
    for (let k = 0; k < fois; k++) {
      // la même graine pour les trois versions : elles reçoivent les mêmes dés
      const g = graine ? graine(k) : base + k * 7919;
      const res = lancer(json, colonnes, lignes, g);
      if (res.fin === 'fini' && analyser(res.plateau.lab).parfait) parfaits++;
      const m = mesurer(res.plateau.lab);
      culs.push(m.culs); bord.push(m.bord);
      tirages += res.compteur.tirages; utiles += res.compteur.utiles;
      fait++;
      if (k % 20 === 19) { if (surProgres) surProgres(fait, total); await pause(); }
    }
    r[v.id] = { n: fois, parfaits, tirages: tirages / fois, utiles: utiles / fois, culs: resume(culs), bord: resume(bord) };
  }
  return r;
}

/** Les images d'un lancement : la grille coloriée, puis une image à chaque mur cassé (avec le compteur de tirages) */
export function filmFamilles(json, colonnes, lignes, graine) {
  const p = plateauDepart(colonnes, lignes);
  const compteur = { tirages: 0, utiles: 0 };
  const images = [];
  let passages = 0; let colorie = false;
  for (const e of executer(json, p, { aleatoire: hasardGraine(graine), compteur })) {
    if (e.sous) continue;
    if (!colorie && p.couleurs.every((x) => x !== null)) { colorie = true; images.push({ plateau: p.copie(), ...compteur }); }
    if (p.lab.passages.size !== passages) { passages = p.lab.passages.size; images.push({ plateau: p.copie(), ...compteur }); }
  }
  images.push({ plateau: p.copie(), ...compteur, fin: true });
  return images;
}
