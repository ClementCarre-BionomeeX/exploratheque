// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes (navigateur) des ateliers jugés sur le résultat (rayons/labyrinthes/boite/atelier.js) : l'atelier libre
// et les « À toi de jouer » des livres secret, hilbert, fractal, tresse, unicursal. Les murs sont vraiment touchés un
// par un ; le labyrinthe à recopier est calculé par le code du site (méthode de référence du livre).
import { Given, When, Then } from '@cucumber/cucumber';
import { verifier, egal, contient } from './monde.mjs';
import { cheminLivre } from './labyrinthes-commun.mjs';

Given(/^l'atelier libre des labyrinthes ouvert, sur une grille (\d+) × (\d+)$/, async function (c, l) {
  const p = await this.ouvrirLivre('labyrinthes/atelier-libre');
  await p.selectOption('.atelier select[aria-label="Taille de la grille"]', `${c}x${l}`);
  await p.waitForTimeout(150);
});
Given(/^l'atelier « À toi de jouer » du livre des labyrinthes « (.+) »$/, async function (titre) {
  const p = await this.ouvrirLivre(cheminLivre('labyrinthes', titre));
  await p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.vue === 'jeu')));
  await p.waitForSelector('.vue-jeu:not(.cache) .lab-svg', { timeout: 30000 });
});
When(/^je choisis la taille « (.+) » pour la grille de l'atelier$/, async function (t) {
  const p = await this.p();
  await p.locator('.atelier:visible select[aria-label="Taille de la grille"]').selectOption({ label: t });
  await p.waitForTimeout(150);
});

/** Les passages du labyrinthe à obtenir, calculés dans la page avec le code du site */
const RECETTES = {
  'un labyrinthe parfait du fil d\'Ariane': async () => {
    const { derouler } = await import('./rayons/labyrinthes/boite/methode.js');
    const { hasardGraine } = await import('./commun/outils.js');
    const m = (await import('./rayons/labyrinthes/boite/methodes/backtracker.js')).default;
    const lab = window.livre.app.atelier.plateau.lab;
    return [...derouler(m, lab.colonnes, lab.lignes, hasardGraine(3)).plateau.lab.passages];
  },
  'la courbe de Hilbert': async () => {
    const { labHilbert } = await import('./rayons/labyrinthes/boite/methodes/hilbert.js');
    return [...labHilbert(Math.round(Math.log2(window.livre.app.atelier.plateau.lab.colonnes))).passages];
  },
  'un serpent qui fait des allers-retours, de A1 au coin en haut à droite': async () => {
    // colonne par colonne : on descend, on passe à droite, on remonte… (le couloir finit en haut à droite si le nombre de colonnes est pair)
    const lab = window.livre.app.atelier.plateau.lab; const r = [];
    const cle = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
    for (let x = 0; x < lab.colonnes; x++) {
      for (let y = 0; y < lab.lignes - 1; y++) r.push(cle(lab.index(x, y), lab.index(x, y + 1)));
      if (x < lab.colonnes - 1) { const y = x % 2 === 0 ? lab.lignes - 1 : 0; r.push(cle(lab.index(x, y), lab.index(x + 1, y))); }
    }
    return r;
  },
  'un labyrinthe fractal, copie par copie': async () => {
    const { fractale } = await import('./rayons/labyrinthes/boite/methodes/fractal.js');
    const { labyrintheParfait } = await import('./rayons/labyrinthes/boite/bizarres.js');
    const { hasardGraine } = await import('./commun/outils.js');
    const k = Math.round(Math.sqrt(window.livre.app.atelier.plateau.lab.colonnes));
    return [...fractale(labyrintheParfait(k, k, 3), 2, hasardGraine(5)).passages];
  },
  'les deux voies le long des murs rouges du modèle, sans couper la boucle': async () => {
    const { doubler } = await import('./rayons/labyrinthes/boite/methodes/unicursal.js');
    return [...doubler(window.livre.app.atelier.plateau.calque.lab).passages];
  },
  'les deux voies le long des murs rouges du modèle, avec le mur remis entre A1 et A2': async () => {
    const { unicursal } = await import('./rayons/labyrinthes/boite/methodes/unicursal.js');
    return [...unicursal(window.livre.app.atelier.plateau.calque.lab).lab.passages];
  },
};
const toucherMur = (p, cle) => p.locator(`.atelier:visible [data-mur="${cle}"]`).click();
When(/^je fabrique, en touchant les murs un par un, (.+)$/, async function (quoi) {
  const p = await this.p();
  verifier(RECETTES[quoi], `recette inconnue : « ${quoi} »`);
  const cible = await p.evaluate(RECETTES[quoi]);
  const actuel = await p.evaluate(() => [...window.livre.app.atelier.plateau.lab.passages]);
  const aToucher = [...cible.filter((k) => !actuel.includes(k)), ...actuel.filter((k) => !cible.includes(k))];
  for (const k of aToucher) await toucherMur(p, k);
  egal((await p.evaluate(() => [...window.livre.app.atelier.plateau.lab.passages])).sort(), cible.slice().sort(), 'les passages du plateau');
  this.v.cible = cible;
});
When("je casse un mur de plus dans l'atelier, le premier encore debout", async function () {
  const p = await this.p();
  const k = await p.evaluate(() => { const lab = window.livre.app.atelier.plateau.lab; const m = lab.murs().find(([a, b]) => !lab.ouvert(a, b)); return `${m[0]}-${m[1]}`; });
  await toucherMur(p, k);
});
When("je remets le mur d'un passage dans l'atelier, le dernier que j'ai cassé", async function () { await toucherMur(await this.p(), this.v.cible[this.v.cible.length - 1]); });
When("j'ouvre chaque cul-de-sac de l'atelier en cassant un de ses murs", async function () {
  const p = await this.p();
  for (let k = 0; k < 200; k++) {
    const m = await p.evaluate(async () => {
      const { culsDeSac } = await import('./rayons/labyrinthes/boite/bizarres.js');
      const lab = window.livre.app.atelier.plateau.lab; const cs = culsDeSac(lab);
      if (!cs.length) return null;
      const c = cs[0]; const v = lab.voisins(c).find((x) => !lab.ouvert(c, x.c));
      return c < v.c ? `${c}-${v.c}` : `${v.c}-${c}`;
    });
    if (!m) return;
    await toucherMur(p, m);
  }
  throw new Error('il reste des culs-de-sac');
});
When("je fais valider le labyrinthe de l'atelier", async function () {
  const p = await this.p();
  await p.locator('.atelier:visible button.valider').click();
  await p.waitForTimeout(150);
});
Then(/^l'atelier juge mon labyrinthe (réussi|pas encore réussi)$/, async function (q) {
  egal(await (await this.p()).locator('.atelier:visible').getAttribute('data-verdict'), q === 'réussi' ? 'ok' : 'erreur', 'le verdict de l\'atelier');
});
Then(/^le plateau de l'atelier montre au moins (\d+) cases? en (rouge|violet|orange)$/, async function (n, couleur) {
  const cls = { rouge: 'surb-boucle', violet: 'surb-loin', orange: 'surb-attention' }[couleur];
  const k = await (await this.p()).locator(`.atelier:visible .lab-svg rect.${cls}`).count();
  verifier(k >= +n, `${k} case(s) en ${couleur} seulement`);
});
Then(/^le plateau de l'atelier ne montre aucune case en (rouge|violet|orange)$/, async function (couleur) {
  const cls = { rouge: 'surb-boucle', violet: 'surb-loin', orange: 'surb-attention' }[couleur];
  egal(await (await this.p()).locator(`.atelier:visible .lab-svg rect.${cls}`).count(), 0, `les cases en ${couleur}`);
});
Then(/^le compteur de l'atelier affiche (\d+) passages? pour (\d+) attendus$/, async function (a, b) {
  const t = await (await this.p()).locator('.atelier:visible .panneau.compteur').textContent();
  contient(t, `Passages${a}`, 'le compteur'); contient(t, `Cases − 1${b}`, 'le compteur');
});
Then(/^le bouton « ✔ Valide mon labyrinthe » de l'atelier est (caché|visible)$/, async function (q) {
  egal(await (await this.p()).locator('.atelier button.valider').isVisible(), q === 'visible', 'le bouton est visible');
});
Then(/^mon labyrinthe de l'atelier a toujours ses (\d+) passages$/, async function (n) {
  egal(await (await this.p()).evaluate(() => window.livre.app.atelier.plateau.lab.nbPassages), +n, 'les passages');
});
Then(/^la réussite « (.+) » du livre est gardée$/, async function (cle) {
  verifier(await (await this.p()).evaluate((k) => k in window.livre.reussites(), cle), `pas de réussite « ${cle} »`);
});

When('je casse dans l\'atelier un mur qui traverse un mur rouge du modèle', async function () {
  const p = await this.p();
  const k = await p.evaluate(async () => {
    const { petites } = await import('./rayons/labyrinthes/boite/methodes/unicursal.js');
    const pl = window.livre.app.atelier.plateau; const d = pl.lab; const modele = pl.calque.lab;
    for (const [A, B] of modele.murs()) {
      if (modele.ouvert(A, B)) continue;
      const [, ahd, abg, abd] = petites(modele, d, A);
      const paires = B === A + 1 ? [[ahd, ahd + 1], [abd, abd + 1]] : [[abg, abg + d.colonnes], [abd, abd + d.colonnes]];
      for (const [a, b] of paires) if (!d.ouvert(a, b)) return `${a}-${b}`;
    }
    return null;
  });
  verifier(k, 'pas de mur rouge à traverser');
  await toucherMur(p, k);
});

// ---------------- L'établi de démonstration des livres méthode (pages « Comprendre », « Pourquoi ») ----------------
When(/^je touche la première case \(A1\) puis la dernière case du labyrinthe de démonstration$/, async function () {
  const p = await this.p();
  const cases = p.locator('.vue-demo:not(.cache) [data-case]');
  const n = await cases.count();
  verifier(n >= 4, 'le labyrinthe de démonstration ne se laisse pas toucher');
  await p.locator('.vue-demo:not(.cache) [data-case="0"]').click();
  await p.locator(`.vue-demo:not(.cache) [data-case="${n - 1}"]`).click();
});
Then(/^l'établi de démonstration dit « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.vue-demo:not(.cache) .etabli-haut').textContent(), t, 'l\'établi');
});
Then(/^le labyrinthe de démonstration montre au moins (\d+) cases? en (vert|rouge|violet|orange)$/, async function (n, couleur) {
  const cls = { vert: 'surb-bon', rouge: 'surb-boucle', violet: 'surb-loin', orange: 'surb-attention' }[couleur];
  const k = await (await this.p()).locator(`.vue-demo:not(.cache) .lab-svg rect.${cls}`).count();
  verifier(k >= +n, `${k} case(s) en ${couleur} seulement`);
});
