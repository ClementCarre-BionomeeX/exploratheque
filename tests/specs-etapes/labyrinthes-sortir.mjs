// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes (navigateur) des jeux « À toi de jouer » des livres « Sortir du labyrinthe » (rayons/labyrinthes/livres/
// un-seul-chemin, main-sur-le-mur, tremaux, culs-de-sac, profondeur-largeur, a-etoile). Chaque case est vraiment
// touchée ; la case à toucher est calculée dans la page avec le code du site (chemins/chercheurs.js) sur le
// labyrinthe affiché (app.S).
import { When, Then } from '@cucumber/cucumber';
import { verifier, egal, contient, net } from './monde.mjs';

const toucher = async (p, c) => { await p.locator(`.appli [data-case="${c}"]`).click(); };
const bulle = async (p) => net(await p.textContent('.bulle'));

// ---------------- Un seul chemin : tracer ----------------
When('je trace le chemin de la maison au fromage, une case après l\'autre', async function () {
  const p = await this.p();
  const ch = await p.evaluate(async () => {
    const { cheminPar } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
    const S = window.livre.app.S; return cheminPar(S.lab, S.depart, S.sortie);
  });
  this.v.chemin = ch;
  for (const c of ch.slice(1)) await toucher(p, c);
});
When(/^je trace les (\d+) premiers pas du chemin$/, async function (n) {
  const p = await this.p();
  const ch = await p.evaluate(async () => {
    const { cheminPar } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
    const S = window.livre.app.S; return cheminPar(S.lab, S.depart, S.sortie);
  });
  this.v.chemin = ch;
  for (const c of ch.slice(1, +n + 1)) await toucher(p, c);
});
Then(/^la bulle annonce un chemin d'autant de pas que le seul chemin du labyrinthe$/, async function () {
  contient(await bulle(await this.p()), `Ton chemin fait ${this.v.chemin.length - 1} pas`, 'la bulle');
});
When('je touche une case qui n\'est pas à côté de la souris', async function () {
  const p = await this.p();
  const c = await p.evaluate(() => { const S = window.livre.app.S; const lab = S.lab; for (let i = lab.n - 1; i >= 0; i--) if (i !== S.depart && !lab.sontVoisines(S.depart, i)) return i; return null; });
  await toucher(p, c);
});
When('je touche une case voisine de la maison, de l\'autre côté d\'un mur', async function () {
  const p = await this.p();
  const c = await p.evaluate(() => { const S = window.livre.app.S; const v = S.lab.voisins(S.depart).find((x) => !S.lab.ouvert(S.depart, x.c)); return v ? v.c : null; });
  verifier(c !== null, 'la maison n\'a pas de mur vers une voisine');
  await toucher(p, c);
});

// ---------------- La main sur le mur ----------------
/** Fait n pas (ou tous) comme la main droite ; renvoie l'état { c, regard } */
async function pasMain(monde, max = Infinity) {
  const p = await monde.p();
  let e = monde.v.main || await p.evaluate(() => ({ c: window.livre.app.S.depart, regard: 'sud' }));
  for (let k = 0; k < 2000 && k < max; k++) {
    const r = await p.evaluate(async (e) => {
      const { pasMainDroite } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
      const S = window.livre.app.S; if (e.c === S.sortie) return null;
      const x = pasMainDroite(S.lab, e.c, e.regard); return { v: x.v, regard: x.regard };
    }, e);
    if (!r) break;
    await toucher(p, r.v);
    e = { c: r.v, regard: r.regard };
  }
  monde.v.main = e;
}
When('je fais chaque pas comme la main droite, jusqu\'au fromage', async function () { await pasMain(this); });
When('je fais un pas que la main droite ne ferait pas', async function () {
  const p = await this.p();
  for (let k = 0; k < 200; k++) {
    const e = this.v.main || await p.evaluate(() => ({ c: window.livre.app.S.depart, regard: 'sud' }));
    const r = await p.evaluate(async (e) => {
      const { pasMainDroite } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
      const S = window.livre.app.S; const x = pasMainDroite(S.lab, e.c, e.regard);
      const autre = S.lab.voisins(e.c).find((v) => v.c !== x.v);
      return { v: x.v, regard: x.regard, autre: autre ? autre.c : null };
    }, e);
    if (r.autre !== null) { await toucher(p, r.autre); this.v.main = { c: r.v, regard: r.regard }; return; }
    await toucher(p, r.v); this.v.main = { c: r.v, regard: r.regard };
  }
  throw new Error('pas trouvé de pas de travers');
});
Then(/^la bulle dit que j'ai choisi comme (?:la main droite|l'onde|A\*) à chaque fois$/, async function () {
  const m = /(\d+) fois sur (\d+)/.exec(await bulle(await this.p()));
  verifier(m, 'la bulle ne compte pas mes choix');
  verifier(m[1] === m[2] && +m[1] > 0, `la bulle dit ${m[0]}`);
});
Then(/^la bulle dit que j'ai (?:choisi comme (?:la main droite|l'onde|A\*)|suivi les règles) toutes les fois sauf une$/, async function () {
  const m = /(\d+) fois sur (\d+)/.exec(await bulle(await this.p()));
  verifier(m, 'la bulle ne compte pas mes choix');
  egal(+m[2] - +m[1], 1, 'les écarts comptés');
});
Then('la bulle dit que j\'ai suivi les règles à chaque fois', async function () {
  const m = /Tu as suivi les règles (\d+) fois sur (\d+)/.exec(await bulle(await this.p()));
  verifier(m && m[1] === m[2] && +m[1] > 0, `la bulle dit ${m && m[0]}`);
});

// ---------------- La craie de Trémaux ----------------
async function pasCraie(monde, { travers = false } = {}) {
  const p = await monde.p();
  let e = monde.v.craie || null;
  for (let k = 0; k < 3000; k++) {
    const r = await p.evaluate(async ({ e, travers }) => {
      const C = await import('./rayons/labyrinthes/chemins/chercheurs.js');
      const S = window.livre.app.S; const etat = e || C.tremauxDepart(S.depart);
      if (etat.c === S.sortie) return null;
      const permis = C.tremauxPermis(S.lab, etat).permis;
      const interdit = travers ? S.lab.relieesA(etat.c).find((v) => !permis.includes(v)) : undefined;
      return { toucher: interdit ?? permis[0], travers: interdit !== undefined, etat: C.tremauxAller(etat, permis[0]) };
    }, { e, travers });
    if (!r) break;
    await toucher(p, r.toucher);
    e = r.etat; monde.v.craie = e;
    if (travers && r.travers) return true;
  }
  return !travers;
}
When('je suis les règles de la craie à chaque pas, jusqu\'au fromage', async function () { verifier(await pasCraie(this), 'pas arrivé'); });
When('je prends un couloir que les règles de la craie interdisent', async function () { verifier(await pasCraie(this, { travers: true }), 'pas trouvé de couloir interdit'); });

// ---------------- Boucher les culs-de-sac ----------------
When('je bouche les culs-de-sac un par un, jusqu\'au dernier', async function () {
  const p = await this.p();
  const bouchees = [];
  for (let k = 0; k < 500; k++) {
    const c = await p.evaluate(async (b) => {
      const { culsDeSacOuverts } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
      const S = window.livre.app.S; return culsDeSacOuverts(S.lab, new Set(b), S.depart, S.sortie)[0] ?? null;
    }, bouchees);
    if (c === null) break;
    await toucher(p, c); bouchees.push(c);
  }
  this.v.bouchees = bouchees;
});
When(/^je bouche (\d+) culs?-de-sac$/, async function (n) {
  const p = await this.p();
  const bouchees = this.v.bouchees || [];
  for (let k = 0; k < +n; k++) {
    const c = await p.evaluate(async (b) => {
      const { culsDeSacOuverts } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
      const S = window.livre.app.S; return culsDeSacOuverts(S.lab, new Set(b), S.depart, S.sortie)[0];
    }, bouchees);
    await toucher(p, c); bouchees.push(c);
  }
  this.v.bouchees = bouchees;
});
When('je touche la maison 🏠 du labyrinthe', async function () { const p = await this.p(); await toucher(p, await p.evaluate(() => window.livre.app.S.depart)); });
When('je touche une case du chemin, qui a encore deux sorties', async function () {
  const p = await this.p();
  const c = await p.evaluate(async () => {
    const { cheminPar } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
    const S = window.livre.app.S; return cheminPar(S.lab, S.depart, S.sortie)[1];
  });
  await toucher(p, c);
});
When('je retouche une case déjà bouchée', async function () { await toucher(await this.p(), this.v.bouchees[0]); });
Then(/^la bulle dit que j'ai bouché autant de cases que j'en ai touché$/, async function () {
  contient(await bulle(await this.p()), `Tu as bouché ${this.v.bouchees.length} case`, 'la bulle');
});

// ---------------- Sois l'onde / Choisis la prochaine case (A*) ----------------
/** Rejoue la même recherche que le jeu (classe Recherche du site), à côté, pour savoir quelle case toucher */
async function recherche(monde, mode, { jusquAuBout = true, travers = false, horsListe = false, pas = Infinity } = {}) {
  const p = await monde.p();
  const sorties = monde.v.sorties || [];
  for (let k = 0; k < 3000 && k < pas; k++) {
    const r = await p.evaluate(async ({ mode, sorties, travers, horsListe }) => {
      const { Recherche } = await import('./rayons/labyrinthes/chemins/chercheurs.js');
      const S = window.livre.app.S; const R = new Recherche(S.lab, S.depart, S.sortie, { mode });
      for (const c of sorties) R.prendre(c);
      if (R.fini) return null;
      const bon = R.choix();
      if (horsListe) { for (let c = S.lab.n - 1; c >= 0; c--) if (!R.liste.includes(c) && !R.sorties.includes(c)) return { toucher: c, pris: null }; }
      if (travers) {
        const m = Math.min(...R.liste.map((x) => R.score(x)));
        const pire = R.liste.find((x) => R.score(x) > m);
        if (pire !== undefined) return { toucher: pire, pris: R.meilleures()[0], travers: true };
      }
      return { toucher: bon, pris: bon };
    }, { mode, sorties, travers, horsListe });
    if (!r) break;
    await toucher(p, r.toucher);
    if (r.pris !== null) sorties.push(r.pris);
    monde.v.sorties = sorties;
    if (horsListe || (travers && r.travers)) return true;
    if (!jusquAuBout && !travers) return true;
  }
  return !(travers || horsListe);
}
const MODE = { 'l\'onde': 'onde', 'A*': 'etoile' };
When(/^je touche à chaque fois la case que choisirait (l'onde|A\*), jusqu'au fromage$/, async function (q) { await recherche(this, MODE[q]); });
When(/^je touche (\d+) fois la case que choisirait (l'onde|A\*)$/, async function (n, q) { await recherche(this, MODE[q], { pas: +n }); });
When(/^je touche une case de la liste qui n'est pas celle que choisirait (l'onde|A\*)$/, async function (q) { verifier(await recherche(this, MODE[q], { travers: true }), 'pas trouvé de mauvais choix possible'); });
When(/^je touche une case que (l'onde|A\*) n'a pas encore dans sa liste$/, async function (q) { await recherche(this, MODE[q], { horsListe: true }); });
