// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les nombres écrits « en dur » dans les livres du rayon Probabilités, avec le moteur exact.
// usage : node tests/probas-check.mjs
import { calculer, attente } from '../rayons/probabilites/moteur/des.js';

let erreurs = 0;
const egal = (nom, f, n, d) => {
  const ok = Number(f.n) === n && Number(f.d) === d;
  if (!ok) erreurs++;
  console.log(`${ok ? 'ok ' : 'FAUX'} ${nom} : ${f.n}/${f.d}${ok ? '' : ` (attendu ${n}/${d})`}`);
};
const vrai = (nom, cond) => { if (!cond) erreurs++; console.log(`${cond ? 'ok ' : 'FAUX'} ${nom}`); };
const p = (f) => Number(f.n) / Number(f.d);

// Somme de deux dés
const s66 = calculer([6, 6]);
egal('2D6 : 7', s66.chance(7), 1, 6);
vrai('2D6 : 6 cases pour 7, 1 pour 2, 1 pour 12, 3 pour 10, 5 pour 6 et 8', s66.compte(7) === 6 && s66.compte(2) === 1 && s66.compte(12) === 1 && s66.compte(10) === 3 && s66.compte(6) === 5 && s66.compte(8) === 5);
const s46 = calculer([4, 6]);
vrai('D4 + D6 : 24 cases, plateau 5, 6, 7 de 4 cases', s46.total === 24 && s46.plusFrequentes().join() === '5,6,7' && s46.compte(5) === 4);
vrai('D8 + D8 sommet 9, D20 + D20 sommet 21', calculer([8, 8]).plusFrequentes().join() === '9' && calculer([20, 20]).plusFrequentes().join() === '21');
vrai('D6 + D12 : 7 sommes au sommet', calculer([6, 12]).plusFrequentes().length === 7);

// Au moins
const d6 = calculer([6]), d20 = calculer([20]);
egal('D6 au moins 5', d6.auMoins(5), 1, 3);
egal('D6 au moins 4', d6.auMoins(4), 1, 2);
egal('D6 au moins 1', d6.auMoins(1), 1, 1);
egal('D20 au moins 11', d20.auMoins(11), 1, 2);
egal('D20 au moins 15', d20.auMoins(15), 3, 10);
vrai('D20 au moins 15 < 1/3', p(d20.auMoins(15)) < 1 / 3);
egal('2D6 au moins 7 (21 cas)', s66.auMoins(7), 7, 12);
egal('2D6 au moins 10', s66.auMoins(10), 1, 6);
egal('2D6 au moins 8 (15 cas)', s66.auMoins(8), 5, 12);
egal('2D6 au moins 3', s66.auMoins(3), 35, 36);
egal('D20 au moins 10', d20.auMoins(10), 11, 20);
egal('D20 au moins 5', d20.auMoins(5), 4, 5);
egal('2D6 au moins 5', s66.auMoins(5), 5, 6);

// Meilleur de deux
const av6 = calculer([6, 6], 'plusGrand');
vrai('meilleur de 2D6 : 11 cases pour 6, 1 pour 1', av6.compte(6) === 11 && av6.compte(1) === 1);
const av = calculer([20, 20], 'plusGrand'), dv = calculer([20, 20], 'plusPetit');
egal('avantage D20 : 20', av.chance(20), 39, 400);
vrai('avantage : 20 presque 2 fois plus (entre 1,9 et 2)', p(av.chance(20)) / 0.05 > 1.9 && p(av.chance(20)) / 0.05 < 2);
egal('avantage au moins 11', av.auMoins(11), 3, 4);
egal('désavantage au moins 11', dv.auMoins(11), 1, 4);
egal('désavantage : 1', dv.chance(1), 39, 400);
egal('moyenne avantage D20', av.moyenne(), 553, 40);

// Attendre le 6
const a6 = attente(6);
egal('6 au 1er lancer', a6.chanceAuLancer(1), 1, 6);
egal('6 pile au 2e', a6.chanceAuLancer(2), 5, 36);
egal('6 pile au 3e', a6.chanceAuLancer(3), 25, 216);
egal('6 dans les 6 premiers lancers', a6.chanceAvant(6), 31031, 46656);
const pas12 = 1 - p(a6.chanceAvant(12));
vrai(`plus de 12 lancers ≈ 11,2 % (${(pas12 * 100).toFixed(2)} %) ≈ 1 sur 9`, Math.abs(pas12 - 0.1122) < 0.0005);
egal('moyenne D6', a6.moyenne, 6, 1);
egal('moyenne D20', attente(20).moyenne, 20, 1);

// Classiques
const t36 = calculer([6, 6, 6]);
egal('moyenne D20', d20.moyenne(), 21, 2);
egal('moyenne 3D6', t36.moyenne(), 21, 2);
egal('3D6 : 18', t36.chance(18), 1, 216);
vrai('D20 plus de 10 fois plus généreux pour 18', p(d20.chance(18)) / p(t36.chance(18)) > 10);
egal('D20 au moins 16', d20.auMoins(16), 1, 4);
egal('3D6 au moins 16', t36.auMoins(16), 5, 108);
egal('D20 : 10 ou 11', d20.chanceSi((v) => v === 10 || v === 11), 1, 10);
egal('3D6 : 10 ou 11', t36.chanceSi((v) => v === 10 || v === 11), 1, 4);
const q = calculer([6, 6, 6, 6], 'sommeSansPlusPetit');
vrai('4D6 sans le plus petit : 1 296 cas', q.total === 1296);
egal('4D6-1 moyenne', q.moyenne(), 15869, 1296);
egal('4D6-1 : 18', q.chance(18), 7, 432);
egal('4D6-1 au moins 15', q.auMoins(15), 25, 108);
egal('3D6 au moins 15', t36.auMoins(15), 5, 54);
const cl = [calculer([18]), calculer([9, 9]), t36, calculer([3, 3, 3, 3, 3, 3])];
vrai('bosses de plus en plus hautes : 1D18 < 2D9 < 3D6 < 6D3', cl.every((r, i) => i === 0 || Math.max(...r.valeurs.map((v) => r.proba(v))) > Math.max(...cl[i - 1].valeurs.map((v) => cl[i - 1].proba(v)))));
const c100 = calculer([10, 10], 'centaine');
vrai('2D10 en D100 : 1 à 100, chacun 1/100', c100.valeurs.length === 100 && c100.valeurs[0] === 1 && c100.valeurs[99] === 100 && c100.valeurs.every((v) => c100.compte(v) === 1));
const d10 = calculer(Array(10).fill(10));
vrai('10D10 : 55 le plus fréquent, ≈ 4,3 %', d10.plusFrequentes().join() === '55' && Math.abs(d10.proba(55) - 0.0432) < 0.0005);
egal('10D10 : 100', d10.chance(100), 1, 1e10);
const d23 = calculer([3, 3]);
egal('2D3 : 4', d23.chance(4), 1, 3);
vrai('2D3 : 1 impossible', d23.compte(1) === 0);

// Dés non transitifs
const ROUGE = [2, 2, 4, 4, 9, 9], BLEU = [1, 1, 6, 6, 8, 8], VERT = [3, 3, 5, 5, 7, 7];
const duel = (a, b) => calculer([a, b], 'duel').chance(1);
egal('Rouge bat Bleu', duel(ROUGE, BLEU), 5, 9);
egal('Bleu bat Vert', duel(BLEU, VERT), 5, 9);
egal('Vert bat Rouge', duel(VERT, ROUGE), 5, 9);
vrai('Rouge contre Vert : 16 cases pour Rouge', calculer([ROUGE, VERT], 'duel').compte(1) === 16);
vrai('même moyenne 5', [ROUGE, BLEU, VERT].every((d) => d.reduce((a, b) => a + b) === 30));
const E = [[4, 4, 4, 4, 0, 0], [3, 3, 3, 3, 3, 3], [6, 6, 2, 2, 2, 2], [5, 5, 5, 1, 1, 1]];
E.forEach((d, i) => egal(`Efron ${i} bat ${(i + 1) % 4}`, duel(d, E[(i + 1) % 4]), 2, 3));

// Atelier à blocs : programmes de dés
{
  const P = await import('../rayons/probabilites/moteur/programme-des.js');
  const { RECETTES } = await import('../rayons/probabilites/moteur/classiques.js');
  const { calculerRecette } = await import('../rayons/probabilites/moteur/des.js');
  const { prends, calc, garder, siAlors, test, motif } = P;
  for (const [id, r] of Object.entries(RECETTES)) {
    const a = P.preparer(P.recetteVersProgramme(r)).calculer(), b = calculerRecette(r);
    vrai(`atelier : recette ${id} en blocs = moteur`, a.total === b.total && JSON.stringify([...a.comptes]) === JSON.stringify([...b.comptes]));
  }
  const pgm = { des: [{ n: 3, faces: 6 }], relances: [], etapes: [prends('petit'), calc('ajouter', 'grand'), calc('enlever', 'milieu')] };
  vrai('atelier : ligne « 3D6 : petit + grand − moyen »', P.ligne(pgm) === '3D6 : petit + grand − moyen');
  vrai('atelier : lecture en recette', P.lire(pgm).join(' ').includes('je prends le plus petit dé, puis j\'ajoute le plus grand dé, puis j\'enlève le dé du milieu'));
  const rp = P.preparer(pgm).calculer();
  egal('atelier : 3D6 petit + grand − moyen, 3', rp.chance(3), 13, 54);
  egal('atelier : 3D6 petit + grand − moyen, 4', rp.chance(4), 13, 54);
  egal('atelier : 3D6 petit + grand − moyen, moyenne', rp.moyenne(), 7, 2);
  const q4 = { des: [{ n: 4, faces: 6 }], relances: [], etapes: [garder(3, 'grands'), prends('somme')] };
  const q = P.preparer(q4).calculer();
  egal('atelier : 4D6 sans le plus petit, moyenne', q.moyenne(), 15869, 1296);
  vrai('atelier : ligne 4D6', P.ligne(q4) === '4D6 : garde 3 grands ; somme');
  const six = P.preparer({ des: [{ n: 1, faces: 6 }], relances: [{ t: 'tout', fois: 3, c: test('acc', undefined, '<', 6) }], etapes: [prends('somme')] }).calculer();
  egal('atelier : D6 relancé 3 fois si < 6, chance du 6', six.chance(6), 671, 1296);
  const un = P.preparer({ des: [{ n: 1, faces: 6 }], relances: [{ t: 'chaque', op: '=', v: 1, fois: 1 }], etapes: [prends('somme')] }).calculer();
  egal('atelier : D6 en relançant le 1 une fois, chance du 1', un.chance(1), 1, 36);
  egal('atelier : D6 en relançant le 1 une fois, chance du 2', un.chance(2), 7, 36);
  // si … alors … sinon : un D12 juste avec deux D6
  const d12 = P.preparer({ des: [{ n: 2, faces: 6 }], relances: [], etapes: [prends('numero', 1), siAlors(test('numero', 2, '≥', 4), [calc('ajouter', 'nombre', 6)])] }).calculer();
  vrai('atelier : D12 avec deux D6 (si … alors)', d12.valeurs.length === 12 && d12.valeurs.every((v) => d12.chance(v).n === 1 && d12.chance(v).d === 12));
  const dbl = P.preparer({ des: [{ n: 2, faces: 6 }], relances: [], etapes: [prends('somme'), siAlors(motif('double'), [calc('multiplier', 'nombre', 2)])] }).calculer();
  egal('atelier : double qui compte double, 24', dbl.chance(24), 1, 36);
  const nd = P.preparer({ des: [{ n: 4, faces: 2 }], relances: [], etapes: [prends('doubles')] }).calculer();
  egal('atelier : nombre de doubles avec 4D2, deux doubles', nd.chance(2), 1, 2);
  const rg = P.preparer({ des: [{ n: 3, faces: 6 }], relances: [], etapes: [prends('rang', 2)] }).calculer();
  const mi = P.preparer({ des: [{ n: 3, faces: 6 }], relances: [], etapes: [prends('milieu')] }).calculer();
  vrai('atelier : dé rangé n°2 = dé du milieu (3 dés)', JSON.stringify([...rg.comptes]) === JSON.stringify([...mi.comptes]));
  let manque = null; try { P.preparer({ des: [{ n: 2, faces: 6 }], relances: [], etapes: [prends('numero', 3)] }); } catch (e) { manque = e; }
  vrai('atelier : dé n°3 de 2 dés → message', manque instanceof P.ErreurProgramme && manque.message.includes('n\'existe pas'));
  // Simulation fidèle au calcul exact (relances comprises)
  const pr = P.preparer({ des: [{ n: 3, faces: 6 }], relances: [{ t: 'chaque', op: '=', v: 1, fois: 1 }], etapes: [prends('somme')] });
  const m = pr.calculer().moyenne();
  let s = 0; const N = 200000; for (let i = 0; i < N; i++) s += pr.tirer().valeur;
  vrai(`atelier : simulation proche de la moyenne exacte (${(s / N).toFixed(3)} / ${(m.n / m.d).toFixed(3)})`, Math.abs(s / N - m.n / m.d) < 0.05);
  let trop = false; try { P.preparer({ des: [{ n: 9, faces: 6 }], relances: [], etapes: [prends('milieu')] }).calculer(); } catch (e) { trop = e instanceof P.ErreurProgramme; }
  vrai('atelier : trop de cas → message gentil', trop);
}

console.log(erreurs ? `\n${erreurs} erreur(s)` : '\nTous les nombres sont justes.');
process.exit(erreurs ? 1 : 0);
