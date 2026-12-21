// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes (navigateur) des livres « méthode » du rayon Labyrinthes (specs/labyrinthes/methode-*.feature) :
// le film « Regarder » qui attend l'hypothèse (boite/film.js, boite/livre-methode.js) et « À toi de jouer »
// (boite/jeu.js) joué par de vrais gestes : toucher les dés, les murs, les boutons de la méthode.
import { Given, When, Then } from '@cucumber/cucumber';
import { verifier, egal, contient } from './monde.mjs';
import { cheminLivre } from './labyrinthes-commun.mjs';

/** Le livre « Les familles qui fusionnent » (kruskal) joue la méthode « familles » */
const FICHIER = { kruskal: 'familles' };
const fichierMethode = (monde) => { const id = monde.v.livre.split('/')[1]; return FICHIER[id] || id; };

Given(/^la page « À toi de jouer » du livre des labyrinthes « (.+) »$/, async function (titre) {
  const p = await this.ouvrirLivre(cheminLivre('labyrinthes', titre));
  await p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.vue === 'jeu')));
  await p.waitForSelector('.vue-jeu:not(.cache) .lab-svg', { timeout: 30000 });
});

/** La prochaine étape que la méthode attend, d'après ce que j'ai déjà fait (null : fini, ou une erreur avant) */
const attendue = (monde, p) => p.evaluate(async (f) => {
  const { prochaineEtape } = await import('./rayons/labyrinthes/boite/juge.js');
  const m = (await import(`./rayons/labyrinthes/boite/methodes/${f}.js`)).default;
  const j = window.livre.app.jeu;
  return prochaineEtape(m, j.colonnes, j.lignes, j.journal.entrees);
}, fichierMethode(monde));
const cleMur = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const toucherMur = (p, a, b) => p.click(`.vue-jeu [data-mur="${cleMur(a, b)}"]`);
/** Fait le geste d'une étape, comme un enfant : le bon dé, le bouton de la méthode, ou le mur */
async function faire(p, e) {
  if (e.type === 'de') {
    const k = await p.evaluate((cle) => Object.keys(window.livre.app.jeu.etabli.des).indexOf(cle), e.cle || e.de);
    await p.locator('.vue-jeu .etabli-cote .de').nth(k).locator('.de-lancer').click();
  } else if (e.type === 'reculer') await p.click('.vue-jeu button.reculer');
  else if (e.type === 'aller') await p.click('.vue-jeu button.aller');
  else if (e.type === 'garder') await p.click('.vue-jeu button.garder');
  else await toucherMur(p, e.a, e.b);
}
/** Joue juste ; max = nombre de gestes (les lancers de dés ne comptent pas) */
async function jouerJuste(monde, max = Infinity) {
  const p = await monde.p();
  let gestes = 0;
  for (let k = 0; k < 6000 && gestes < max; k++) {
    const e = await attendue(monde, p);
    if (!e) return true;
    await faire(p, e);
    if (e.type !== 'de') gestes++;
  }
  return max !== Infinity;
}
When("je suis la méthode sans me tromper, jusqu'au bout", async function () { verifier(await jouerJuste(this), 'la partie ne finit pas'); });
When(/^je suis la méthode sans me tromper pendant (\d+) gestes$/, async function (n) { await jouerJuste(this, +n); });
const nbGestes = (p) => p.evaluate(() => window.livre.app.jeu.journal.effectif().length);
/** Les murs qu'on peut toucher « de travers » : pas celui que la méthode attend ; d'abord ceux autour du pion */
const mursDeTravers = (p, at) => p.evaluate((at) => {
  const pl = window.livre.app.jeu.plateau; const lab = pl.lab; const c = pl.courante ?? at.a ?? 0;
  const autre = ([a, b]) => !((a === at.a && b === at.b) || (a === at.b && b === at.a));
  // même état (debout ou ouvert) que le mur attendu : retoucher un mur déjà cassé le remettrait, ce qui défait un geste juste
  const etat = at.ouvert ?? lab.ouvert(at.a, at.b);
  const pres = lab.voisins(c).map((x) => [c, x.c]);
  return [...pres, ...lab.murs()].filter((m) => autre(m) && lab.ouvert(m[0], m[1]) === etat);
}, at);
/** Lance les dés demandés jusqu'à ce que la méthode attende un geste sur un mur, puis touche un AUTRE mur (un geste que le jeu note) */
When('je touche un mur que la méthode ne demande pas', async function () {
  const p = await this.p();
  for (let k = 0; k < 400; k++) {
    const e = await attendue(this, p);
    verifier(e, 'la partie est finie');
    if (e.type !== 'de' && 'a' in e) {
      const avant = await nbGestes(p);
      for (const m of await mursDeTravers(p, e)) {
        await toucherMur(p, m[0], m[1]);
        if (await nbGestes(p) > avant) { this.v.attendu = e; this.v.gestesAvant = avant; this.v.murFaux = m; this.v.murOuvert = await p.evaluate(([a, b]) => !window.livre.app.jeu.plateau.lab.ouvert(a, b), m); return; }
      }
      throw new Error('aucun mur touché de travers n\'a été noté par le jeu');
    }
    await faire(p, e);
  }
  throw new Error('pas trouvé de moment où toucher un mauvais mur');
});
When('je retouche ce mur pour le remettre', async function () { await toucherMur(await this.p(), this.v.murFaux[0], this.v.murFaux[1]); });
When(/^je continue quand même : je touche (\d+) autres murs$/, async function (n) {
  const p = await this.p();
  for (let k = 0; k < +n; k++) {
    const avant = await nbGestes(p);
    const murs = (await mursDeTravers(p, { a: this.v.murFaux[0], b: this.v.murFaux[1], ouvert: this.v.murOuvert })).reverse();
    let fait = false;
    this.v.dejaTouches = this.v.dejaTouches || [];
    const neuf = (m) => !this.v.dejaTouches.some((x) => (x[0] === m[0] && x[1] === m[1]) || (x[0] === m[1] && x[1] === m[0]));
    // d'abord les murs dans le même état que le mur de l'erreur ; s'il n'y en a pas que le jeu note (hasard de la partie), n'importe quel autre mur
    const tous = await p.evaluate(() => window.livre.app.jeu.plateau.lab.murs());
    const faux = this.v.murFaux;
    const candidats = [...murs, ...tous.filter((m) => !((m[0] === faux[0] && m[1] === faux[1]) || (m[0] === faux[1] && m[1] === faux[0])))].filter(neuf);
    for (const m of candidats) {
      await toucherMur(p, m[0], m[1]);
      const apres = await nbGestes(p);
      if (apres > avant) { fait = true; this.v.dejaTouches.push(m); break; }
      if (apres < avant) await toucherMur(p, m[0], m[1]); // ce mur défaisait un geste déjà fait : on le remet
    }
    verifier(fait, 'aucun geste de plus n\'a été noté');
  }
});
When('je touche un mur sans lancer le dé que la méthode demande', async function () {
  const p = await this.p();
  for (let k = 0; k < 400; k++) {
    const e = await attendue(this, p);
    verifier(e, 'la partie est finie');
    if (e.type === 'de') {
      const m = await p.evaluate(() => { const pl = window.livre.app.jeu.plateau; const lab = pl.lab; const c = pl.courante ?? 0; const v = lab.voisins(c).find((x) => !lab.ouvert(c, x.c)); return [c, v.c]; });
      await toucherMur(p, m[0], m[1]);
      return;
    }
    await faire(p, e);
  }
});
When('je fais valider mon labyrinthe, en passant le ralenti', async function () {
  const p = await this.p();
  await p.click('.vue-jeu button.valider');
  await p.locator('.vue-jeu .barre-verdict button', { hasText: 'Passer le ralenti' }).click();
  await p.waitForSelector('.vue-jeu .etabli[data-etat="verdict"]', { timeout: 30000 });
});
When('je fais valider mon labyrinthe, et je regarde le ralenti jusqu\'au bout', async function () {
  const p = await this.p();
  await p.click('.vue-jeu button.valider');
  contient(await p.textContent('.bulle'), 'Je rejoue ce que tu as fait, au ralenti', 'la bulle pendant le ralenti');
  await p.waitForSelector('.vue-jeu .etabli[data-etat="verdict"]', { timeout: 60000 });
});
const verdict = async (monde) => (await monde.p()).evaluate(() => ({
  verdict: document.querySelector('.vue-jeu .etabli').dataset.verdict,
  rouge: document.querySelectorAll('.vue-jeu .mur-surb.surb-erreur').length,
  vert: document.querySelectorAll('.vue-jeu .mur-surb.attendu').length,
  indice: window.livre.app.jeu.verdict.erreur ? window.livre.app.jeu.verdict.erreur.indice : null,
  reussi: 'jeu' in window.livre.reussites(),
}));
Then('le juge me félicite : j\'ai suivi la méthode sans me tromper', async function () {
  const v = await verdict(this);
  egal(v.verdict, 'ok', 'le verdict');
  contient(await (await this.p()).textContent('.bulle'), 'Bravo ! Tu as suivi la méthode sans te tromper.', 'la bulle');
  verifier(v.reussi, 'la réussite du jeu n\'est pas gardée');
});
Then("le juge s'arrête sur mon erreur : mon geste en rouge, le bon geste en vert pointillé", async function () {
  const v = await verdict(this);
  egal(v.verdict, 'erreur', 'le verdict');
  egal(v.indice, this.v.gestesAvant, 'l\'endroit où le juge s\'arrête');
  verifier(v.rouge >= 1, 'pas de mur rouge');
  verifier(v.vert >= 1, 'pas de geste attendu en vert pointillé');
  contient(await (await this.p()).textContent('.bulle'), 'Oups, ici ça ne suit plus la méthode.', 'la bulle');
  verifier(!v.reussi, 'le jeu est noté réussi malgré l\'erreur');
});
Then('le juge dit que tout est juste pour l\'instant, mais pas fini', async function () {
  const v = await verdict(this);
  egal(v.verdict, 'manque', 'le verdict');
  contient(await (await this.p()).textContent('.bulle'), 'Pour l\'instant, tout est juste ! Ce n\'est pas encore fini.', 'la bulle');
});
Then('mon labyrinthe est revenu juste avant l\'erreur, prêt à continuer', async function () {
  const p = await this.p();
  const r = await p.evaluate(() => ({ etat: window.livre.app.jeu.etat, n: window.livre.app.jeu.journal.effectif().length }));
  egal(r, { etat: 'jeu', n: this.v.gestesAvant }, 'le jeu');
});
Then(/^le compteur du jeu affiche (\d+) passages pour (\d+) attendus$/, async function (a, b) {
  const t = await (await this.p()).textContent('.vue-jeu .panneau.compteur');
  contient(t, `Passages${a}`, 'le compteur'); contient(t, `Cases − 1${b}`, 'le compteur');
});

// ---------------- Le film « Regarder » ----------------
const film = (p) => p.locator('.vue-film:not(.cache)');
Then('le film attend mon hypothèse : ses boutons sont éteints', async function () {
  const p = await this.p();
  contient(await film(p).locator('.film-voile').textContent(), 'Le film attend ton hypothèse : verrouille-la d\'abord.', 'le voile du film');
  verifier(await film(p).locator('.film-voile').isVisible(), 'le voile n\'est pas affiché');
  verifier(await film(p).locator('button', { hasText: 'Étape ▶' }).isDisabled(), 'le bouton « Étape ▶ » marche déjà');
  verifier(await film(p).locator('button', { hasText: 'Tout seul' }).isDisabled(), 'le bouton « ⏵ Tout seul » marche déjà');
});
Then('le film est débloqué : ses boutons marchent', async function () {
  const p = await this.p();
  await p.waitForFunction(() => !document.querySelector('.vue-film .etabli').classList.contains('film-bloque'), null, { timeout: 30000 });
  verifier(!(await film(p).locator('.film-voile').isVisible()), 'le voile est encore là');
  verifier(await film(p).locator('button', { hasText: 'Tout seul' }).isEnabled(), 'le bouton « ⏵ Tout seul » est encore éteint');
});
Then(/^le film s'est arrêté (au début|à sa dernière image)$/, async function (ou) {
  const r = await (await this.p()).evaluate(() => ({ k: window.livre.app.film.k, n: window.livre.app.film.images.length }));
  egal(r.k, ou === 'au début' ? 0 : r.n - 1, 'l\'image du film');
});
When(/^je fais défiler le film jusqu'au bout avec « Étape ▶ »$/, async function () {
  const p = await this.p();
  const b = film(p).locator('button', { hasText: 'Étape ▶' });
  for (let k = 0; k < 3000 && await b.isEnabled(); k++) await b.click();
  verifier(await b.isDisabled(), 'le film ne finit pas');
});
Then(/^le compteur du film affiche (\d+) passages pour (\d+) attendus$/, async function (a, b) {
  const t = await film(await this.p()).locator('.panneau.compteur').textContent();
  contient(t, `Passages${a}`, 'le compteur'); contient(t, `Cases − 1${b}`, 'le compteur');
});
Then('le bouton « 🧩 Voir en blocs » mène à l\'atelier à blocs, avec le programme de cette méthode', async function () {
  const p = await this.p();
  const href = await p.locator('.appli a.voir-blocs:visible').first().getAttribute('href');
  const id = await p.evaluate(() => window.livre.app.voirEnBlocs);
  egal(href, `livre.html?l=labyrinthes/atelier-blocs&programme=${id}`, 'le lien');
});
