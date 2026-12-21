// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de specs/ateliers/labyrinthes-blocs.feature et specs/labyrinthes/atelier-blocs-souris.feature qui
// s'ajoutent à celles de ateliers.mjs : depuis le 19/12, un défi se vérifie en verrouillant une hypothèse
// (livres/atelier-blocs.js : hypotheseDefi), plus par un bouton « ✔ Vérifie mon programme ».
import { When, Then } from '@cucumber/cucumber';
import { verifier, egal, contient } from './monde.mjs';

/** Le titre de la page d'un défi → la clé de sa réussite (livre.reussir) */
const DEFIS = {
  'Défi 1 : jamais vers l\'ouest': 'defi-ouest', 'Défi 2 : 5 blocs au plus': 'defi-cinq', 'Défi 3 : répare ce programme': 'defi-boucles',
  'Défi souris 1 : 5 blocs au plus': 'defi-souris-court', 'Défi souris 2 : le labyrinthe tressé': 'defi-souris-tresse', 'Défi souris 3 : pas un pas de trop': 'defi-souris-plus-court',
};
const cleDefi = (t) => { if (!DEFIS[t]) throw new Error(`défi inconnu : « ${t} »`); return DEFIS[t]; };
const reussi = async (monde, t) => (await monde.p()).evaluate((k) => k in window.livre.reussites(), cleDefi(t));
Then(/^le défi de la page « (.+) » est noté réussi$/, async function (t) { verifier(await reussi(this, t), `le défi « ${t} » n'est pas noté réussi`); });
Then(/^le défi de la page « (.+) » n'est pas noté réussi$/, async function (t) { verifier(!(await reussi(this, t)), `le défi « ${t} » est noté réussi`); });

Then("le plateau de l'atelier à blocs montre des cases en rouge", async function () {
  verifier(await (await this.p()).locator('.atelier-blocs .surb-boucle').count() >= 4, 'aucune case de boucle en rouge sur le plateau');
});
Then("le plateau de l'atelier à blocs montre la flèche du pas vers l'ouest", async function () {
  const p = await this.p();
  verifier(await p.locator('.atelier-blocs .lab-svg .fleche, .atelier-blocs .lab-svg [class*="fleche"]').count() >= 1, 'pas de flèche sur le plateau');
});
Then(/^l'atelier à blocs a chargé le programme « (.+) »$/, async function (t) {
  contient(await (await this.p()).textContent('.atelier-blocs, .appli'), t, 'l\'atelier');
});

// ---------------- Les défis de la souris ----------------
// Le programme est chargé par l'atelier (app.souris.charger), comme le fait « Montre-moi » : poser les blocs
// un par un au doigt est décrit dans specs/ateliers/ (Blockly), ici on décrit ce que le juge répond.
When(/^la méthode de la souris « (.+) » est chargée dans l'atelier à blocs$/, async function (titre) {
  const p = await this.p();
  const ok = await p.evaluate(async (t) => {
    const { SOURIS, programmeSouris } = await import('./rayons/labyrinthes/blocs/programmes/souris.js');
    const s = SOURIS.find((x) => x.titre === t);
    if (!s) return false;
    const app = window.livre.app;
    await app.passer('sortir');
    app.souris.charger(programmeSouris(s.id), null, { sauver: false });
    return true;
  }, titre);
  verifier(ok, `pas de méthode de la souris « ${titre} »`);
  await p.waitForTimeout(300);
});
