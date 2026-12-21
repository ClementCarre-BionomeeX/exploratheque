// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs CPU jouées dans Chrome : le livre « Le processeur » (tic par tic) et les ateliers
// « Programmer mon processeur » / « Ma souris a un processeur » (specs/cpu/04, 05, 06).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const { BLOCS } = await imp('rayons/robots/logique/blocs-processeur.js');
const { L } = await imp('rayons/robots/logique/assembleur.js');
const { SOLUTIONS_BLOCS, SOLUTIONS_SOURIS } = await imp('tests/robots-programmes-blocs.mjs');

const APP = 'window.livre.app';
/** Le texte d'un bloc de la réserve (« 📥 charger la case ») → son type */
const TEXTE_BLOC = Object.fromEntries(BLOCS.map((b) => [net(b.message0.replace(/%\d/g, '')), b.type]));
const typeDe = (t) => { const x = TEXTE_BLOC[net(t)]; if (!x) throw new Error(`pas de bloc « ${t} » (${Object.keys(TEXTE_BLOC).join(' | ')})`); return x; };

/** Une ligne de programme écrite comme sur le bloc → une ligne de l'assembleur */
export function ligne(t) {
  t = net(t);
  let m;
  if ((m = t.match(/^📥 charger la case (\d+)$/))) return L.charger(+m[1]);
  if ((m = t.match(/^📤 ranger dans la case (\d+)$/))) return L.ranger(+m[1]);
  if ((m = t.match(/^➕ ajouter la case (\d+)$/))) return L.ajouter(+m[1]);
  if ((m = t.match(/^➖ enlever la case (\d+)$/))) return L.enlever(+m[1]);
  if ((m = t.match(/^📍 étiquette (.+)$/))) return L.etiquette(m[1]);
  if ((m = t.match(/^↪️ aller à (.+)$/))) return L.aller(m[1]);
  if ((m = t.match(/^❓ si zéro, aller à (.+)$/))) return L.siZero(m[1]);
  if (t === '📺 afficher') return L.afficher();
  if (t === '⏹️ stop') return L.stop();
  if ((m = t.match(/^🔢 donnée (\d+) → case (\d+)$/))) return L.donnee(+m[1], +m[2]);
  if (t === '🐭 avancer d\'une case') return L.avancer();
  if (t === '↺ tourner à gauche') return L.gauche();
  if (t === '↻ tourner à droite') return L.droite();
  if ((m = t.match(/^👀 regarder (devant|à droite|à gauche) → ACC$/))) return L.regarder({ devant: 0, 'à droite': 1, 'à gauche': 2 }[m[1]]);
  if (t === '🧀 suis-je sur le fromage ? → ACC') return L.fromage();
  throw new Error(`bloc inconnu : « ${t} »`);
}

// ---------------- La bibliothèque du labo, préparée avant d'ouvrir le livre ----------------
Given('une bibliothèque du labo toute neuve', function () { this.v.arbre = 'neuf'; });
Given("une bibliothèque du labo où tout l'arbre est réussi avec les montages de référence", function () { this.v.arbre = 'complet'; });

Given(/^une bibliothèque du labo où les niveaux d'avant « (.+) » sont réussis avec les montages de référence$/, function (titre) { this.v.arbre = { avant: titre }; });
Given('une bibliothèque du labo passée en mode libre, tout débloqué', function () { this.v.arbre = 'libre'; });

Given(/^le livre « (.+) » ouvert à la page « (.+) »$/, async function (chemin, titre) {
  const p = await this.ouvrirLivre(chemin);
  if (this.v.arbre && this.v.arbre !== 'neuf') {
    // (la bibliothèque est écrite dans le stockage du navigateur par les modules du site, puis la page est rechargée)
    await p.evaluate(async (arbre) => {
      const { SOLUTIONS } = await import('./rayons/robots/logique/solutions.js');
      const { NIVEAUX } = await import('./rayons/robots/logique/niveaux.js');
      const B = await import('./rayons/robots/logique/bibliotheque.js');
      const etat = B.charger();
      if (arbre === 'libre') B.toutDebloquerDans(etat);
      else {
        const fin = arbre === 'complet' ? NIVEAUX.length : NIVEAUX.findIndex((n) => n.titre === arbre.avant);
        if (fin < 0) throw new Error(`pas de niveau « ${arbre.avant} »`);
        for (const n of NIVEAUX.slice(0, fin)) if (!n.bientot) B.reussirDans(etat, n, SOLUTIONS[n.id] ? SOLUTIONS[n.id]() : undefined);
      }
      B.sauver(etat);
    }, this.v.arbre);
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app);
  }
  await this.allerPage(titre);
});

// ---------------- Les boutons ----------------
async function bouton(monde, texte) {
  const p = await monde.p();
  const b = p.locator('.appli button:visible, .texte button:visible', { hasText: texte }).first();
  if (!(await b.count())) throw new Error(`pas de bouton visible « ${texte} »`);
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await p.waitForTimeout(120);
}
When(/^je touche le bouton « (.+) »$/, async function (t) { await bouton(this, t); });
When(/^je touche (\d+) fois le bouton « (.+) »$/, async function (n, t) { for (let k = 0; k < +n; k++) await bouton(this, t); });
When(/^je choisis la vitesse « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.selectOption('.appli [data-vitesse]', { label: t });
});

// ---------------- Le processeur tic par tic ----------------
const VUE = `(${APP}.cpu || ${APP}.vue)`;
Then(/^le processeur est au temps « (.+) » de l'instruction (.+)$/, async function (temps, t) {
  const p = await this.p();
  const e = await p.evaluate(`(() => { const e = ${VUE}.etat; return { phase: e.phase, code: e.code, adr: e.adr }; })()`);
  const I = await imp('rayons/robots/logique/instructions.js');
  const E = await imp('rayons/robots/logique/emulateur.js');
  egal({ temps: E.PHASES[e.phase], instruction: `${I.INSTRUCTIONS[e.code].nom} ${e.adr}` }, { temps, instruction: t });
});
Then(/^la RAM parle sur le bus : le bus porte (\d+)$/, async function (n) {
  const p = await this.p();
  const e = await p.evaluate(`(() => { const e = ${VUE}.etat; return { PR: e.signaux.PR, bus: e.bus }; })()`);
  egal(e, { PR: 1, bus: +n });
});
Then(/^le processeur est arrêté et l'écran a affiché ([\d, ]+)$/, async function (t) {
  const p = await this.p();
  const e = await p.evaluate(`({ arret: ${VUE}.etat.arret, affiches: ${VUE}.ordi.affiches })`);
  egal(e, { arret: true, affiches: t.split(/,\s*/).map(Number) });
});
Then(/^le processeur finit par s'arrêter et l'écran a affiché ([\d, ]+)$/, async function (t) {
  const p = await this.p();
  await p.waitForFunction(`${VUE}.etat && ${VUE}.etat.arret`, null, { timeout: 60000 });
  egal(await p.evaluate(`${VUE}.ordi.affiches`), t.split(/,\s*/).map(Number), 'l\'écran');
});
Then(/^le chronogramme a au moins (\d+) colonnes, une par tic$/, async function (n) {
  const p = await this.p();
  const k = await p.locator('.appli .chrono-logique .colonne-chrono').count();
  verifier(k >= +n, `${k} colonnes seulement`);
});
Then(/^le processeur dessiné est marqué « (.+) »$/, async function (t) { contient((await (await this.p()).locator('.appli svg text.mini-cpu').allTextContents()).join(' '), t, 'l\'étiquette du processeur dessiné'); });
Then(/^l'afficheur 7 segments montre (\d+)$/, async function (n) { egal(await (await this.p()).getAttribute('.appli svg.sept-segments', 'aria-label'), `l'afficheur montre ${n}`); });

// ---------------- L'atelier : blocs et mémoire ----------------
Then(/^le compteur dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.appli .ap-compteur'), t, 'le compteur'); });

/** Toucher un bloc de la réserve (comme au doigt : on fait défiler la réserve jusqu'à lui) */
async function toucherReserve(monde, type) {
  const p = await monde.p();
  await p.evaluate(() => document.querySelector('.appli .ap-blocs').scrollIntoView({ block: 'start' }));
  const avant = await p.evaluate(`${APP}.ws.getAllBlocks(false).length`);
  for (let essai = 0; essai < 30; essai++) {
    const r = await p.evaluate(`(() => { const f = ${APP}.ws.getFlyout(); const b = f.getWorkspace().getTopBlocks(false).find((x) => x.type === ${JSON.stringify(type)});
      if (!b) return null; const z = b.getSvgRoot().getBoundingClientRect(); const s = document.querySelector('.appli .ap-blocs .ab-scene').getBoundingClientRect();
      return { x: z.left + 10, y: z.top + Math.min(z.height / 2, 18), haut: Math.max(0, s.top), bas: Math.min(innerHeight, s.bottom) }; })()`);
    if (!r) throw new Error(`réserve : pas de bloc ${type}`);
    if (r.y < r.haut + 4 || r.y > r.bas - 30) {
      await p.mouse.move(r.x + 30, (r.haut + r.bas) / 2);
      await p.mouse.wheel(0, r.y > r.bas - 30 ? Math.min(400, r.y - r.bas + 120) : -Math.min(400, r.haut - r.y + 120));
      await p.waitForTimeout(150);
      continue;
    }
    await p.mouse.click(r.x, r.y);
    await p.waitForTimeout(200);
    if (await p.evaluate(`${APP}.ws.getAllBlocks(false).length`) > avant) return;
  }
  throw new Error(`toucher ${type} dans la réserve ne pose rien`);
}
When(/^je touche le bloc « (.+) » dans la réserve$/, async function (t) { await toucherReserve(this, typeDe(t)); });
When(/^je règle la case de ce bloc sur (\d+)$/, async function (n) {
  // le vrai geste : toucher le menu ▾ de la case, puis choisir le nombre
  const p = await this.p();
  // (le menu peut dépasser à droite de l'espace des blocs : on fait glisser le fond, comme au doigt, pour le voir)
  const r = await p.evaluate(`(() => { const ws = ${APP}.ws; const f = ws.ab.selection.getField('CASE'); const sc = document.querySelector('.appli .ap-blocs .ab-scene').getBoundingClientRect();
    let z = f.getSvgRoot().getBoundingClientRect(); const dx = z.right > sc.right - 24 ? sc.right - 40 - z.right : 0;
    if (dx) { ws.scroll(ws.scrollX + dx, ws.scrollY); z = f.getSvgRoot().getBoundingClientRect(); } return { x: z.left + z.width / 2, y: z.top + z.height / 2 }; })()`);
  await p.mouse.click(r.x, r.y);
  const item = p.locator('.blocklyDropDownDiv .blocklyMenuItem', { hasText: new RegExp(`^${n}$`) }).first();
  await item.waitFor({ state: 'visible', timeout: 5000 });
  await item.click();
  await p.waitForTimeout(500);
});
const ligneCase = async (monde, k) => (await monde.p()).evaluate((k) => {
  const tr = document.querySelector(`.appli .ap-ram tr[data-case="${k}"]`);
  return tr ? [...tr.children].map((x) => x.textContent.replace(/\s+/g, ' ').trim()) : null;
}, +k);
Then(/^la case (\d+) de la mémoire contient l'octet ([01]{4} [01]{4}), c'est-à-dire « (.+) »$/, async function (k, octet, nom) {
  const l = await ligneCase(this, k);
  verifier(l, `pas de case ${k}`);
  egal(l[1], octet, `l'octet de la case ${k}`);
  contient(l[3], nom, `la case ${k}`);
});
Then(/^la case (\d+) de la mémoire contient le nombre (\d+)$/, async function (k, n) {
  const l = await ligneCase(this, k);
  egal([l[2], l[3].includes("🔢")], [String(n), true], `la case ${k}`);
});
Then(/^la case (\d+) de la mémoire est vide$/, async function (k) { contient((await ligneCase(this, k))[3], 'vide', `la case ${k}`); });
When(/^je touche la case (\d+) dans le tableau de la mémoire$/, async function (k) {
  const p = await this.p();
  const tr = p.locator(`.appli .ap-ram tr[data-case="${k}"]`);
  await tr.scrollIntoViewIfNeeded();
  await tr.click();
  await p.waitForTimeout(200);
});
Then(/^le bloc choisi est « (.+) »$/, async function (t) {
  const p = await this.p();
  const s = await p.evaluate(`(() => { const b = ${APP}.ws.ab.selection; return b ? { type: b.type, champs: Object.fromEntries(['CASE', 'ETIQ', 'VALEUR', 'COTE'].filter((c) => b.getField(c)).map((c) => [c, String(b.getFieldValue(c))])) } : null; })()`);
  const l = ligne(t);
  egal(s && { type: s.type, ETIQ: s.champs.ETIQ, CASE: s.champs.CASE && +s.champs.CASE }, { type: l.type, ETIQ: l.ETIQ, CASE: l.CASE }, 'le bloc choisi');
});
Then(/^la ligne de la case (\d+) est allumée$/, async function (k) { verifier(await (await this.p()).$(`.appli .ap-ram tr.liee[data-case="${k}"]`), `la case ${k} n'est pas allumée`); });
Then(/^le lien dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.appli .ap-lien'), t, 'le lien'); });

When(/^le programme est chargé en blocs :$/, async function (doc) {
  const lignes = doc.split('\n').map((x) => x.trim()).filter(Boolean).map(ligne);
  const p = await this.p();
  await p.evaluate((l) => window.livre.app.charger(l), lignes);
  await p.waitForTimeout(200);
});
When(/^un programme est chargé, fait de (\d+) blocs « (.+) »$/, async function (n, t) {
  const p = await this.p();
  await p.evaluate((l) => window.livre.app.charger(l), Array.from({ length: +n }, () => ligne(t)));
  await p.waitForTimeout(200);
});
When(/^un bloc « (.+) » est posé à côté, sans être accroché$/, async function (t) {
  const p = await this.p();
  await p.evaluate(`(() => { const ws = ${APP}.ws; const b = ws.newBlock(${JSON.stringify(typeDe(t))}); b.initSvg(); b.render(); b.moveBy(320, 260); })()`);
  await p.waitForTimeout(300);
});
Then(/^sous la mémoire il est écrit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.appli .ap-erreurs'), t, 'sous la mémoire'); });

When(/^la solution de référence est chargée pour le défi « (.+) »$/, async function (d) {
  const p = await this.p();
  await p.evaluate((l) => window.livre.app.charger(l), SOLUTIONS_BLOCS[d]);
  await p.waitForTimeout(200);
});
When(/^la solution de référence est chargée pour le défi souris « (.+) »$/, async function (d) {
  const p = await this.p();
  await p.evaluate((l) => window.livre.app.charger(l), SOLUTIONS_SOURIS[d]);
  await p.waitForTimeout(200);
});
Then(/^le verdict dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.appli .ap-verdict'), t, 'le verdict'); });
Then(/^le défi « (.+) » est coché comme réussi$/, async function (d) {
  verifier(await (await this.p()).evaluate((x) => `defi-${x}` in window.livre.reussites(), d), `le défi ${d} n'est pas coché`);
});
Then(/^le défi « (.+) » n'est pas coché$/, async function (d) {
  verifier(!(await (await this.p()).evaluate((x) => `defi-${x}` in window.livre.reussites(), d)), `le défi ${d} est coché`);
});
Then(/^(\d+) indices? (?:est|sont) montrés?$/, async function (n) { egal(await (await this.p()).locator('.appli .ap-indices li').count(), +n, 'les indices'); });
Then(/^le bouton des indices dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.appli [data-indice]'), t, 'le bouton des indices'); });
When("je touche les indices jusqu'au dernier", async function () {
  const p = await this.p();
  for (let k = 0; k < 10 && !/Plus d'indice/.test(await p.textContent('.appli [data-indice]')); k++) { await p.click('.appli [data-indice]'); await p.waitForTimeout(80); }
});
Then(/^le petit écran montre (\d+)$/, async function (n) { contient(await (await this.p()).textContent('.appli .petit-ecran'), `> ${n}`, 'le petit écran'); });
Then(/^les LED allumées forment (\d+) en binaire : ([01]{4}) ([01]{4})$/, async function (n, h, b) {
  const leds = await (await this.p()).$$eval('.appli .led-sortie', (l) => l.map((x) => (x.classList.contains('un') ? '1' : '0')).join(''));
  egal(leds, h + b, 'les 8 LED');
  egal(parseInt(h + b, 2), +n, 'le nombre en binaire');
});
Then(/^l'atelier dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.appli .ap-proc'), t, 'l\'atelier'); });
When("j'attends l'enregistrement automatique", async function () { await (await this.p()).waitForTimeout(1500); });
When('je recharge la page', async function () {
  const p = await this.p();
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app);
  await p.waitForTimeout(400);
});

// ---------------- « Hypothèse d'abord » (19/12) : ce qui est propre à la planche CPU ----------------
Then(/^mon hypothèse me demande « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.hypothese:visible .hyp-question').first().textContent(), t, 'la question'); });
Then(/^ce qu'on sait déjà rappelle « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.hypothese:visible .hyp-rappel').first().textContent(), t, 'le rappel'); });
Then(/^la règle rappelée sous la comparaison dit « (.+) »$/, async function (t) {
  const r = (await this.p()).locator('.hypothese:visible .hyp-regle').first();
  await r.waitFor({ timeout: 15000 });
  contient(await r.textContent(), t, 'la règle');
});
Then('mon hypothèse attend toujours d\'être verrouillée', async function () {
  const p = await this.p();
  verifier(await p.locator('.hypothese:visible .hyp-verrou').first().isEnabled(), 'plus de bouton « 🔒 Je verrouille »');
  egal(await p.locator('.hypothese:visible .hyp-comparaison').count(), 0, 'des comparaisons déjà montrées');
});
Then("le juge du programme n'a encore rien dit", async function () { egal(net(await (await this.p()).textContent('.appli .ap-verdict')), '', 'le verdict'); });
/** Un morceau de l'appli est-il flou et intouchable (bloquerAvant, prediction.js) ? */
const bloque = async (p, sel) => p.$$eval(sel, (l) => l.map((e) => ({ flou: e.classList.contains('robots-avant-hyp') && getComputedStyle(e).filter.includes('blur'), inerte: e.inert === true })));
async function verifierBlocage(monde, sel, attendu) {
  const l = await bloque(await monde.p(), sel);
  verifier(l.length > 0, `rien à regarder (${sel})`);
  for (const e of l) egal(e, { flou: attendu, inerte: attendu }, sel);
}
Then(/^le processeur qui tourne est (flouté et ne se laisse pas toucher|net et se laisse toucher)$/, async function (q) { await verifierBlocage(this, '.appli .corps-logique > *', q.startsWith('flouté')); });
Then(/^la partie « faire tourner » de l'atelier est (floutée et ne se laisse pas toucher|nette et se laisse toucher)$/, async function (q) { await verifierBlocage(this, '.appli .ap-vue, .appli .ap-proc', q.startsWith('floutée')); });
When(/^je touche la case (\d+) du tableau « une seule mémoire »$/, async function (k) { const p = await this.p(); await p.click(`.appli .table-memoire-cpu tr[data-case="${k}"]`); await p.waitForTimeout(100); });
Then(/^la phrase sous la mémoire unique dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.appli .phrase-cpu'), t, 'la phrase'); });
