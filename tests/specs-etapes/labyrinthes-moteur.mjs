// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes sans navigateur des specs du rayon Labyrinthes (specs/labyrinthes/00-*.feature) :
// le modèle (rayons/labyrinthes/boite/modele.js), les méthodes de référence (boite/methodes/*.js),
// le juge silencieux (boite/juge.js, boite/journal.js) et le juge libre.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient } from './monde.mjs';

const M = await imp('rayons/labyrinthes/boite/modele.js');
const { derouler, nouveauPlateau, appliquer } = await imp('rayons/labyrinthes/boite/methode.js');
const { juger, prochaineEtape, jugerLibre } = await imp('rayons/labyrinthes/boite/juge.js');
const { facesDe } = await imp('rayons/labyrinthes/boite/des.js');
const { hasardGraine } = await imp('commun/outils.js');

/** Le titre du livre (ce que l'enfant lit) → le fichier de la méthode de référence */
const FICHIERS = {
  'L\'arbre binaire': 'arbre-binaire', 'Le serpentin': 'sidewinder', 'La promenade au hasard': 'aldous-broder', 'Le fil d\'Ariane': 'backtracker',
  'Chasse et tue': 'chasse-et-tue', 'La tache qui pousse': 'prim', 'Les familles qui fusionnent': 'familles', 'Le promeneur qui efface ses boucles': 'wilson',
  'Ligne par ligne': 'eller', 'La division': 'division',
  'La courbe de Hilbert': 'hilbert', 'Le labyrinthe fractal': 'fractal', 'Le labyrinthe tressé': 'tresse', 'Le labyrinthe à un seul chemin': 'unicursal',
};
const METHODES = {};
for (const [titre, f] of Object.entries(FICHIERS)) METHODES[titre] = (await imp(`rayons/labyrinthes/boite/methodes/${f}.js`)).default;
export const methodeDe = (titre) => { const m = METHODES[titre]; if (!m) throw new Error(`méthode inconnue : « ${titre} »`); return m; };

// ---------------- Le modèle : parfait = tout relié + aucune boucle ----------------
Given(/^une grille de labyrinthe (\d+) × (\d+) pleine de murs$/, function (c, l) { this.v.lab = new M.Labyrinthe(+c, +l); });
Given(/^un labyrinthe (\d+) × (\d+) fabriqué par la méthode « (.+) » avec le hasard n° (\d+)$/, function (c, l, t, g) {
  this.v.lab = derouler(methodeDe(t), +c, +l, hasardGraine(+g)).plateau.lab;
});
When('je casse un mur de plus, le premier encore debout', function () {
  const m = this.v.lab.murs().find(([a, b]) => !this.v.lab.ouvert(a, b));
  this.v.lab.casser(m[0], m[1]);
});
When('je remets un mur sur un passage, le premier venu', function () {
  const [a, b] = [...this.v.lab.passages][0].split('-').map(Number);
  this.v.lab.fermer(a, b);
});
Then(/^l'analyse compte (\d+) familles?, (\d+) passages? pour (\d+) attendus$/, function (f, p, c) {
  const a = M.analyser(this.v.lab);
  egal({ familles: a.nbFamilles, passages: a.passages, attendus: a.cible }, { familles: +f, passages: +p, attendus: +c }, 'l\'analyse');
});
Then(/^le labyrinthe (est|n'est pas) parfait$/, function (q) { egal(M.analyser(this.v.lab).parfait, q === 'est', 'parfait'); });
Then(/^l'analyse trouve (\d+) boucles? et (\d+) cases? qu'on ne peut pas atteindre depuis A1$/, function (b, n) {
  const a = M.analyser(this.v.lab);
  egal({ boucles: a.nbBoucles, loin: a.nonAtteintes.length }, { boucles: +b, loin: +n }, 'l\'analyse');
});
Then(/^l'analyse trouve (\d+) boucles? et des cases qu'on ne peut pas atteindre depuis A1$/, function (b) {
  const a = M.analyser(this.v.lab);
  egal(a.nbBoucles, +b, 'les boucles'); verifier(a.nonAtteintes.length >= 1, 'toutes les cases sont atteintes');
});
Then(/^le juge libre dit « (.+) »$/, function (t) { contient(jugerLibre(this.v.lab).message.replace(/<[^>]+>/g, ''), t, 'le juge libre'); });
Then(/^le juge libre colorie (\d+) cases? en rouge et (\d+) en violet$/, function (r, v) {
  const d = Object.values(jugerLibre(this.v.lab).decor.cases);
  egal({ rouge: d.filter((x) => x === 'boucle').length, violet: d.filter((x) => x === 'loin').length }, { rouge: +r, violet: +v }, 'les cases coloriées');
});
Then(/^le juge libre colorie au moins (\d+) cases en rouge$/, function (r) {
  verifier(Object.values(jugerLibre(this.v.lab).decor.cases).filter((x) => x === 'boucle').length >= +r, 'pas assez de cases rouges');
});
Then(/^le nom de la case n° (\d+) d'une grille (\d+) × (\d+) est « (.+) »$/, function (i, c, l, nom) { egal(M.nomCase(new M.Labyrinthe(+c, +l), +i), nom, 'le nom de la case'); });

// ---------------- La garantie : la référence est toujours parfaite ----------------
When(/^la méthode « (.+) » fabrique (\d+) labyrinthes (\d+) × (\d+), chacun avec un hasard différent$/, function (t, n, c, l) {
  this.v.fabriques = [];
  for (let g = 1; g <= +n; g++) this.v.fabriques.push(M.analyser(derouler(methodeDe(t), +c, +l, hasardGraine(g * 7 + 1)).plateau.lab));
});
Then(/^les (\d+) labyrinthes sont parfaits : tout relié, aucune boucle, (\d+) passages$/, function (n, p) {
  egal(this.v.fabriques.length, +n, 'le nombre de labyrinthes');
  const rates = this.v.fabriques.filter((a) => !(a.parfait && a.relie && !a.boucle && a.passages === +p));
  egal(rates.length, 0, 'les labyrinthes ratés');
});
Then(/^les (\d+) labyrinthes sont tout reliés, mais tous ont des boucles$/, function (n) {
  egal(this.v.fabriques.filter((a) => a.relie && a.boucle).length, +n, 'les labyrinthes reliés avec boucles');
});

// ---------------- Le juge silencieux ----------------
/** Joue juste : à chaque étape attendue, on fait ce que la méthode demande (les dés tombent au hasard, graine donnée) */
function jouerJuste(monde, max = Infinity) {
  const { methode, colonnes, lignes, journal, hasard } = monde.v.partie;
  let gestes = 0;
  for (let k = 0; k < 20000 && gestes < max; k++) {
    const e = prochaineEtape(methode, colonnes, lignes, journal);
    if (!e) return true;
    if (e.type === 'de') { const f = facesDe(e); journal.push({ type: 'de', de: e.de, valeur: f[Math.floor(hasard() * f.length)], faces: f.length }); } else { journal.push(e); gestes++; }
  }
  return false;
}
/** La prochaine étape attendue, en lançant les dés demandés jusqu'à ce que la méthode attende un geste */
function jusquAuGeste(monde) {
  const { methode, colonnes, lignes, journal, hasard } = monde.v.partie;
  for (let k = 0; k < 500; k++) {
    const e = prochaineEtape(methode, colonnes, lignes, journal);
    if (!e || e.type !== 'de') return e;
    const f = facesDe(e); journal.push({ type: 'de', de: e.de, valeur: f[Math.floor(hasard() * f.length)], faces: f.length });
  }
  return null;
}
/** Un geste faux : casser un mur encore debout qui n'est pas celui que la méthode attend */
function gesteFaux(monde, attendu) {
  const { methode, colonnes, lignes, journal } = monde.v.partie;
  const p = nouveauPlateau(methode, colonnes, lignes);
  for (const e of juger(methode, colonnes, lignes, journal).eff) if (e.type !== 'de') appliquer(methode, p, e);
  const m = p.lab.murs().find(([a, b]) => !p.lab.ouvert(a, b) && !M.memeAction({ type: 'x', a, b }, { type: 'x', a: attendu.a, b: attendu.b }));
  return { type: 'casser', a: m[0], b: m[1] };
}
Given(/^une partie de « À toi de jouer » avec la méthode « (.+) », sur une grille (\d+) × (\d+)$/, function (t, c, l) {
  this.v.partie = { methode: methodeDe(t), colonnes: +c, lignes: +l, journal: [], hasard: hasardGraine(2026) };
});
When("l'enfant suit la méthode sans se tromper, jusqu'au bout", function () { verifier(jouerJuste(this), 'la partie ne finit pas'); });
When(/^l'enfant suit la méthode sans se tromper pendant (\d+) gestes$/, function (n) { jouerJuste(this, +n); });
When("l'enfant casse un mur que la méthode ne demandait pas", function () {
  const attendu = jusquAuGeste(this);
  verifier(attendu && 'a' in attendu, 'la méthode n\'attend pas un geste sur un mur ici');
  this.v.partie.attendu = attendu;
  this.v.partie.indiceFaute = juger(this.v.partie.methode, this.v.partie.colonnes, this.v.partie.lignes, this.v.partie.journal).eff.length;
  this.v.partie.faute = gesteFaux(this, attendu);
  this.v.partie.journal.push(this.v.partie.faute);
});
When("l'enfant touche « ↶ Annuler » tout de suite", function () { this.v.partie.journal.push({ type: 'annuler' }); });
When("l'enfant retouche le même mur tout de suite, pour le remettre", function () { const f = this.v.partie.faute; this.v.partie.journal.push({ type: 'fermer', a: f.a, b: f.b }); });
When(/^l'enfant continue quand même, (\d+) gestes de plus$/, function (n) {
  const { journal, faute } = this.v.partie;
  for (let k = 0; k < +n; k++) journal.push({ type: 'casser', a: faute.a, b: faute.b });
});
When('la partie arrive à un moment où la méthode demande un dé', function () {
  const { methode, colonnes, lignes, journal } = this.v.partie;
  for (let k = 0; k < 200; k++) {
    const e = prochaineEtape(methode, colonnes, lignes, journal);
    verifier(e, 'la partie est finie sans avoir demandé de dé');
    if (e.type === 'de') { this.v.partie.de = e; this.v.partie.lancersAvant = juger(methode, colonnes, lignes, journal).lancers.length; return; }
    journal.push(e);
  }
  throw new Error('la méthode ne demande jamais de dé');
});
When("l'enfant casse un mur sans lancer ce dé", function () {
  const { methode, colonnes, lignes, journal } = this.v.partie;
  const p = nouveauPlateau(methode, colonnes, lignes);
  for (const e of juger(methode, colonnes, lignes, journal).eff) if (e.type !== 'de') appliquer(methode, p, e);
  const m = p.lab.murs().find(([a, b]) => !p.lab.ouvert(a, b));
  journal.push({ type: 'casser', a: m[0], b: m[1] });
});
When(/^l'enfant lance (\d+) fois de suite ce dé avant d'agir$/, function (n) {
  const { journal, hasard, de } = this.v.partie;
  const f = facesDe(de);
  for (let k = 0; k < +n; k++) journal.push({ type: 'de', de: de.de, valeur: f[Math.floor(hasard() * f.length)], faces: f.length });
  this.v.partie.dernierLancer = journal[journal.length - 1].valeur;
});
When('le juge regarde la partie', function () {
  const { methode, colonnes, lignes, journal } = this.v.partie;
  this.v.verdict = juger(methode, colonnes, lignes, journal);
});
Then('le juge dit que tout est juste et fini', function () {
  const v = this.v.verdict;
  egal({ ok: v.ok, erreur: !!v.erreur, manque: !!v.manque }, { ok: true, erreur: false, manque: false }, 'le verdict');
  verifier(M.analyser(v.plateauReference.lab).parfait, 'le labyrinthe rejoué n\'est pas parfait');
});
Then("le juge ne signale aucune erreur : c'est juste, mais pas fini", function () {
  const v = this.v.verdict;
  egal({ ok: !!v.ok, erreur: !!v.erreur, manque: !!v.manque }, { ok: false, erreur: false, manque: true }, 'le verdict');
  contient(v.manque.message, 'Ce n\'est pas encore fini.', 'le message');
});
Then(/^le juge s'arrête sur ce geste-là, et dit « (.+) »$/, function (t) {
  const v = this.v.verdict;
  verifier(v.erreur, 'pas d\'erreur signalée');
  egal(v.erreur.indice, this.v.partie.indiceFaute, 'l\'endroit de l\'erreur');
  verifier(M.memeAction(v.erreur.fait, this.v.partie.faute), 'le geste montré n\'est pas le geste faux');
  verifier(M.memeAction(v.erreur.attendu, this.v.partie.attendu), 'le geste attendu n\'est pas le bon');
  contient(v.erreur.message.replace(/<[^>]+>/g, ''), t, 'le message du juge');
});
Then(/^le juge signale un dé oublié : « (.+) »$/, function (t) {
  const v = this.v.verdict;
  verifier(v.erreur, 'pas d\'erreur signalée');
  egal(v.erreur.sorte, 'de-oublie', 'la sorte d\'erreur');
  contient(v.erreur.message.replace(/<[^>]+>/g, ''), t, 'le message du juge');
});
Then("le juge n'a retenu pour ce geste que le dernier des lancers", function () {
  const { lancersAvant, dernierLancer } = this.v.partie;
  egal(this.v.verdict.lancers[lancersAvant], dernierLancer, 'le lancer retenu');
});
