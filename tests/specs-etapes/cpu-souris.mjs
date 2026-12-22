// Étapes du livre « Ma souris a un processeur » (rayons/robots/livres/souris-programmer.js) : le menu des
// labyrinthes de l'atelier (logique/atelier-processeur.js, mode souris) et « 🎲 Un autre ».
// Les blocs, la mémoire et le juge de cet atelier sont dans cpu-navigateur.mjs.
import { When, Then } from '@cucumber/cucumber';
import { verifier, egal, net } from './monde.mjs';

const options = async (monde) => (await monde.p()).$$eval('.appli [data-choix-plan] option', (l) => l.map((o) => o.textContent));
Then(/^le menu des labyrinthes propose (\d+) labyrinthes?, et le premier est « (.+) »$/, async function (n, nom) {
  const l = (await options(this)).map(net);
  egal(l.length, +n, `les labyrinthes du menu (${l.join(' | ')})`);
  egal(l[0], net(nom), 'le premier labyrinthe');
});
Then(/^le labyrinthe montré est le n° (\d+) du menu$/, async function (n) {
  const p = await this.p();
  egal(+(await p.locator('.appli [data-choix-plan]').inputValue()) + 1, +n, 'le labyrinthe choisi dans le menu');
  egal(await p.evaluate(() => { const A = window.livre.app; return A.plans.indexOf(A.vue.ordi.souris.plan) + 1; }), +n, 'le labyrinthe posé sous la souris');
});
When(/^je choisis le labyrinthe n° (\d+) dans le menu$/, async function (n) {
  const p = await this.p();
  await p.selectOption('.appli [data-choix-plan]', String(n - 1));
  await p.waitForTimeout(200);
});
Then(/^le labyrinthe n° (\d+) du menu est un labyrinthe parfait tiré au hasard$/, async function (n) {
  const l = (await options(this)).map(net);
  verifier(l[n - 1] && l[n - 1].startsWith(`${n}. `), `pas de labyrinthe n° ${n} (${l.join(' | ')})`);
  const passages = await (await this.p()).evaluate((k) => window.livre.app.plans[k].ouverts.reduce((s, o) => s + [1, 2, 4, 8].filter((b) => o & b).length, 0) / 2, n - 1);
  egal(passages, 24, 'les passages (24 pour 25 cases : tout relié, sans boucle)');
});
