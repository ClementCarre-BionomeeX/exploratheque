// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs CPU par livre (specs/cpu/livres/*.feature), jouées dans Chrome : ce que dit le livre, les défis
// de l'arbre joués dans un livre (logique/jeu.js), et les vrais gestes sur le plan de travail (logique/plan.js).
import { When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const NV = await imp('rayons/robots/logique/niveaux.js');
const niveauDeTitre = (t) => { const n = NV.NIVEAUX.find((x) => x.titre === t); if (!n) throw new Error(`pas de niveau « ${t} »`); return n; };
/** Le plan de travail de la page : celui du défi en cours, sinon celui de la page */
const PLAN = '(window.livre.app.niveau ? window.livre.app.niveau.plan : window.livre.app.plan)';
const NOMS_PORTES = { NON: 'non', ET: 'et', OU: 'ou', 'NON-ET': 'nonet', 'NON-OU': 'nonou', 'OU-X': 'oux' };

// ---------------- Ce que le livre dit (seulement ce qui est VISIBLE : innerText) ----------------
const visible = async (monde, sel) => (await monde.p()).evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText).join(' '), sel);
Then(/^l'appli du livre dit « (.+) »$/, async function (t) { contient(await visible(this, '.appli'), t, 'l\'appli'); });
Then(/^l'appli du livre ne dit pas « (.+) »$/, async function (t) { verifier(!net(await visible(this, '.appli')).includes(net(t)), `l'appli dit déjà « ${t} »`); });
Then(/^le texte du livre dit « (.+) »$/, async function (t) { contient(await visible(this, '.texte'), t, 'le texte'); });
Then(/^le texte du livre ne dit pas encore « (.+) »$/, async function (t) { verifier(!net(await visible(this, '.texte')).includes(net(t)), `le texte dit déjà « ${t} »`); });
Then(/^l'appli du livre finit par dire « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForFunction((x) => document.querySelector('.appli').innerText.replace(/[\s\u00a0\u202f]+/g, ' ').includes(x), net(t), { timeout: 60000 }).catch(() => {});
  contient(await visible(this, '.appli'), t, 'l\'appli');
});
Then(/^l'appli du livre est (floutée et ne se laisse pas toucher|nette et se laisse toucher)$/, async function (q) {
  const l = await (await this.p()).$$eval('.appli .robots-avant-hyp', (x) => x.map((e) => e.inert === true && getComputedStyle(e).filter.includes('blur')));
  if (q.startsWith('floutée')) verifier(l.length > 0 && l.every(Boolean), `rien n'est flouté et bloqué (${JSON.stringify(l)})`);
  else egal(l.length, 0, 'morceaux encore floutés');
});

// ---------------- Un défi de l'arbre joué dans un livre ----------------
When(/^le montage de référence du niveau « (.+) » est chargé sur le plan du défi$/, async function (titre) {
  const n = niveauDeTitre(titre);
  const p = await this.p();
  await p.evaluate(async (id) => {
    const { SOLUTIONS } = await import('./rayons/robots/logique/solutions.js');
    window.livre.app.niveau.plan.charger(SOLUTIONS[id]());
  }, n.id);
  await p.waitForTimeout(200);
});
Then(/^le juge du défi dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForSelector('.appli .resultat-logique .bulle-logique', { timeout: 60000 });
  contient(await p.locator('.appli .resultat-logique .bulle-logique').allInnerTexts().then((l) => l.join(' ')), t, 'le juge');
});
Then("le juge du défi n'a encore rien dit", async function () { egal(await (await this.p()).locator('.appli .resultat-logique .bulle-logique').count(), 0, 'bulles du juge'); });
Then(/^la table du juge montre (\d+) lignes? justes? ✔️ et (\d+) lignes? fausses? ✘$/, async function (a, b) {
  const p = await this.p();
  egal([await p.locator('.appli .resultat-logique tr.bon').count(), await p.locator('.appli .resultat-logique tr.faux').count()], [+a, +b], 'lignes justes et fausses');
});
Then(/^le niveau « (.+) » est coché comme réussi dans le livre et dans l'arbre du labo$/, async function (titre) {
  const n = niveauDeTitre(titre);
  const r = await (await this.p()).evaluate(async (id) => {
    const B = await import('./rayons/robots/logique/bibliotheque.js');
    return { livre: id in window.livre.reussites(), arbre: B.reussi(B.charger(), id) };
  }, n.id);
  egal(r, { livre: true, arbre: true }, `le niveau ${titre}`);
});
Then(/^le niveau « (.+) » n'est pas coché comme réussi$/, async function (titre) {
  const n = niveauDeTitre(titre);
  const r = await (await this.p()).evaluate(async (id) => {
    const B = await import('./rayons/robots/logique/bibliotheque.js');
    return { livre: id in window.livre.reussites(), arbre: !!B.reussi(B.charger(), id) };
  }, n.id);
  egal(r, { livre: false, arbre: false }, `le niveau ${titre}`);
});
Then(/^la boîte « (.+) » est rangée dans la bibliothèque du labo, et elle s'ouvre$/, async function (nom) {
  const b = await (await this.p()).evaluate(async (nm) => {
    const B = await import('./rayons/robots/logique/bibliotheque.js');
    const d = B.charger().boites[nm];
    return d ? { scellee: !!d.scellee, pieces: d.schema ? d.schema.pieces.length : 0 } : null;
  }, nom);
  verifier(b && !b.scellee && b.pieces > 0, `pas de boîte ${nom} ouvrable (${JSON.stringify(b)})`);
});
Then(/^la bibliothèque du labo n'a pas de boîte « (.+) »$/, async function (nom) {
  verifier(!(await (await this.p()).evaluate(async (nm) => { const B = await import('./rayons/robots/logique/bibliotheque.js'); return nm in B.charger().boites; }, nom)), `la boîte ${nom} existe`);
});
Then(/^le défi montre (\d+) indices?$/, async function (n) { egal(await (await this.p()).locator('.appli .indices-logique .indice').count(), +n, 'les indices'); });

// ---------------- Les vrais gestes sur le plan de travail ----------------
/** L'identifiant d'une pièce nommée (un interrupteur « A », une lampe « S ») */
async function idPiece(p, type, nom) {
  const id = await p.evaluate(`(() => { const x = ${PLAN}.schema.pieces.find((q) => q.type === ${JSON.stringify(type)} && q.nom === ${JSON.stringify(nom)}); return x ? x.id : null; })()`);
  if (!id) throw new Error(`pas de ${type} « ${nom} » sur le plan`);
  return id;
}
async function centreBroche(p, cle) {
  const l = p.locator(`.appli [data-broche="${cle}"] .rond-broche`).first();
  if (!(await l.count())) throw new Error(`pas de broche ${cle}`);
  await l.scrollIntoViewIfNeeded();
  const r = await l.boundingBox();
  return [r.x + r.width / 2, r.y + r.height / 2];
}
/** Tirer un fil : glisser d'une broche à l'autre, comme à la souris */
async function tirerFil(monde, de, vers) {
  const p = await monde.p();
  const [x1, y1] = await centreBroche(p, de);
  const [x2, y2] = await centreBroche(p, vers);
  await p.mouse.move(x1, y1); await p.mouse.down();
  await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2 + 3, { steps: 5 }); await p.mouse.move(x2, y2, { steps: 5 });
  await p.mouse.up();
  await p.waitForTimeout(150);
}
When(/^je touche « (NON|ET|OU|NON-ET|NON-OU|OU-X) » dans la réserve du plan$/, async function (nom) {
  const p = await this.p();
  const avant = await p.evaluate(`${PLAN}.schema.pieces.map((x) => x.id)`);
  const b = p.locator(`.appli .reserve-logique [data-reserve="${NOMS_PORTES[nom]}"]`).first();
  egal(net(await b.textContent()), nom, 'le bouton de la réserve');
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await p.waitForTimeout(150);
  const apres = await p.evaluate(`${PLAN}.schema.pieces.map((x) => x.id)`);
  const neuves = apres.filter((x) => !avant.includes(x));
  egal(neuves.length, 1, 'pièces arrivées sur le plan');
  this.v.porte = neuves[0];
  (this.v.portes = this.v.portes || []).push(neuves[0]);
});
When(/^je touche la boîte « (.+) » dans la réserve du plan$/, async function (nom) {
  const p = await this.p();
  const avant = await p.evaluate(`${PLAN}.schema.pieces.map((x) => x.id)`);
  const b = p.locator(`.appli .reserve-logique [data-reserve="boite:${nom}"]`).first();
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await p.waitForTimeout(150);
  const neuves = (await p.evaluate(`${PLAN}.schema.pieces.map((x) => x.id)`)).filter((x) => !avant.includes(x));
  egal(neuves.length, 1, 'pièces arrivées sur le plan');
  this.v.porte = neuves[0];
});
Then(/^la réserve du plan propose seulement : (.+)$/, async function (t) {
  egal((await (await this.p()).locator('.appli .reserve-logique [data-reserve]').allTextContents()).map(net), t.split(/,\s*/), 'la réserve');
});
Then(/^la réserve du plan propose « (.+) »$/, async function (t) {
  const l = (await (await this.p()).locator('.appli .reserve-logique [data-reserve]').allTextContents()).map(net);
  verifier(l.includes(net(t)), `« ${t} » n'est pas dans la réserve (${l.join(' | ')})`);
});
When(/^je tire un fil de l'interrupteur « (\S+) » jusqu'à l'entrée « (\w+) » de la porte que je viens de poser$/, async function (a, e) {
  await tirerFil(this, `${await idPiece(await this.p(), 'interrupteur', a)}|S|s`, `${this.v.porte}|${e}|e`);
});
When(/^je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « (\S+) »$/, async function (s) {
  await tirerFil(this, `${this.v.porte}|S|s`, `${await idPiece(await this.p(), 'lampe', s)}|A|e`);
});
When(/^je tire un fil de la sortie de la (\d+)(?:re|e) porte posée jusqu'à l'entrée « (\w+) » de la (\d+)(?:re|e) porte posée$/, async function (a, e, b) {
  await tirerFil(this, `${this.v.portes[a - 1]}|S|s`, `${this.v.portes[b - 1]}|${e}|e`);
});
When(/^je tire un fil de l'interrupteur « (\S+) » jusqu'à la lampe « (\S+) »$/, async function (a, s) {
  const p = await this.p();
  await tirerFil(this, `${await idPiece(p, 'interrupteur', a)}|S|s`, `${await idPiece(p, 'lampe', s)}|A|e`);
});
When(/^je touche la broche de sortie de l'interrupteur « (\S+) », puis la broche d'entrée de la lampe « (\S+) »$/, async function (a, s) {
  const p = await this.p();
  for (const cle of [`${await idPiece(p, 'interrupteur', a)}|S|s`, `${await idPiece(p, 'lampe', s)}|A|e`]) { const [x, y] = await centreBroche(p, cle); await p.mouse.click(x, y); await p.waitForTimeout(150); }
});
When(/^je tire un fil de l'interrupteur « (\S+) » jusqu'à la sortie de la porte que je viens de poser$/, async function (a) {
  await tirerFil(this, `${await idPiece(await this.p(), 'interrupteur', a)}|S|s`, `${this.v.porte}|S|s`);
});
When(/^je bascule l'interrupteur « (\S+) » du plan$/, async function (a) {
  const p = await this.p();
  const id = await idPiece(p, 'interrupteur', a);
  const r = await p.locator(`.appli [data-piece="${id}"]`).first().boundingBox();
  await p.mouse.click(r.x + r.width * 0.4, r.y + r.height / 2);
  await p.waitForTimeout(150);
});
Then(/^la lampe « (\S+) » du plan (?:est|reste) (allumée|éteinte)$/, async function (s, q) {
  const p = await this.p();
  const id = await idPiece(p, 'lampe', s);
  egal(await p.evaluate(`${PLAN}.sim.lampe(${JSON.stringify(id)})`), q === 'allumée' ? 1 : 0, `la lampe ${s}`);
});
Then(/^la lampe « (\S+) » du plan montre (\d+)$/, async function (s, n) {
  const p = await this.p();
  egal(await p.evaluate(`${PLAN}.sim.lampe(${JSON.stringify(await idPiece(p, 'lampe', s))})`), +n, `la lampe ${s}`);
});
Then(/^le plan a (\d+) pièces? et (\d+) fils?$/, async function (a, b) {
  egal(await (await this.p()).evaluate(`[${PLAN}.schema.pieces.length, ${PLAN}.schema.fils.length]`), [+a, +b], 'pièces et fils');
});
Then(/^le plan me dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.appli .info-logique').first().innerText(), t, 'le plan'); });
When(/^je règle le bus « (\S+) » du plan sur (\d+), fil par fil$/, async function (nom, n) {
  // le vrai geste : toucher chaque chiffre du bus qui doit changer
  const p = await this.p();
  const id = await idPiece(p, 'interrupteur', nom);
  const actuel = await p.evaluate(`(${PLAN}.schema.pieces.find((q) => q.id === ${JSON.stringify(id)}).v || 0)`);
  for (let k = 0; k < 8; k++) if (((actuel ^ +n) >> k) & 1) { await p.locator(`.appli [data-piece="${id}"] [data-bit="${k}"]`).first().click(); await p.waitForTimeout(80); }
  egal(await p.evaluate(`(${PLAN}.schema.pieces.find((q) => q.id === ${JSON.stringify(id)}).v || 0)`), +n, `le bus ${nom}`);
});

// ---------------- « Devine la table de vérité » (livres/portes-logiques.js) ----------------
/** Les 4 réglages de A et B, dans l'ordre de la table ; pour chacun, la lampe lue après le vrai geste sur les interrupteurs */
async function essayerMystere(monde) {
  const p = await monde.p();
  const lampe = [];
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    for (const [id, v] of [['a', a], ['b', b]]) {
      const actuel = await p.evaluate(`(${PLAN}.schema.pieces.find((q) => q.id === '${id}').v || 0)`);
      if (actuel !== v) { const r = await p.locator(`.appli [data-piece="${id}"]`).first().boundingBox(); await p.mouse.click(r.x + r.width * 0.4, r.y + r.height / 2); await p.waitForTimeout(100); }
    }
    lampe.push(await p.evaluate(`${PLAN}.sim.lampe('s')`));
  }
  return lampe;
}
/** Écrire une valeur dans la colonne S : toucher la case (? → 1 → 0 → 1…) */
async function ecrireTable(p, valeurs) {
  for (let k = 0; k < 4; k++) {
    const c = p.locator(`.appli .devine-logique [data-ligne="${k}"]`);
    for (let n = 0; n < 3 && net(await c.textContent()) !== String(valeurs[k]); n++) { await c.click(); await p.waitForTimeout(60); }
    egal(net(await c.textContent()), String(valeurs[k]), `la ligne ${k}`);
  }
}
When("j'essaie les 4 réglages de la boîte mystère et j'écris chaque fois ce que fait la lampe", async function () {
  this.v.table = await essayerMystere(this);
  await ecrireTable(await this.p(), this.v.table);
});
When("j'écris le contraire de ce que fait la lampe dans les 4 lignes de la boîte mystère", async function () {
  this.v.table = await essayerMystere(this);
  await ecrireTable(await this.p(), this.v.table.map((x) => 1 - x));
});
Then('la table de la boîte mystère ne se laisse plus changer', async function () {
  const p = await this.p();
  const avant = await p.locator('.appli .devine-logique [data-ligne]').allTextContents();
  await p.locator('.appli .devine-logique [data-ligne="0"]').click();
  egal(await p.locator('.appli .devine-logique [data-ligne]').allTextContents(), avant, 'la table');
});
When('je choisis le nom de porte qui va avec la table que j\'ai remplie', async function () {
  const NOM = { '0 0 0 1': 'ET', '0 1 1 1': 'OU', '1 1 1 0': 'NON-ET', '1 0 0 0': 'NON-OU', '0 1 1 0': 'OU exclusif' }[this.v.table.join(' ')];
  verifier(NOM, `table inconnue ${this.v.table}`);
  await (await this.p()).locator('.appli .nommer-porte .hyp-carte', { hasText: new RegExp(`^${NOM}$`) }).first().click();
});

// ---------------- Se promener dans le livre, et le chronogramme ----------------
When(/^je passe à la page « (.+) » du même livre$/, async function (t) { await this.allerPage(t); });
Then(/^le chronogramme de la page a (\d+) instants?$/, async function (n) {
  // (le dessin a toujours au moins 8 colonnes : on compte les instants vraiment joués)
  egal(await (await this.p()).evaluate(() => window.livre.app.chrono.instants.length), +n, 'les instants joués');
});
When(/^je touche l'instant (\d+) du chronogramme$/, async function (k) {
  const p = await this.p();
  const c = p.locator(`.appli .chrono-logique [data-instant="${k - 1}"]`).first();
  await c.scrollIntoViewIfNeeded();
  await c.click();
  await p.waitForTimeout(100);
});

// ---------------- Le bus animé (livres/bus.js), la mémoire vive (livres/memoire-vive.js) ----------------
When(/^je touche la pièce « ([ABC]) » sur le dessin du bus$/, async function (n) {
  const p = await this.p();
  await p.locator(`.appli svg.bus-anime [data-parole="${n}"] rect`).first().click();
  await p.waitForTimeout(100);
});
When(/^je touche la case (\d+) du tableau des 16 cases$/, async function (k) { const p = await this.p(); await p.locator(`.appli .grille-ram [data-case="${k}"]`).click(); await p.waitForTimeout(150); });
When(/^je touche la case (\d+) du tableau des 256 cases$/, async function (k) { const p = await this.p(); await p.locator(`.appli .grande-ram [data-case="${k}"]`).click(); await p.waitForTimeout(100); });
When(/^j'écris (\d+) comme nombre à ranger dans la grande mémoire$/, async function (n) { await (await this.p()).fill('.appli .nombre-ram', String(n)); });
Then(/^le bouton « (.+) » ne se laisse plus toucher$/, async function (t) {
  verifier(await (await this.p()).locator('.appli button:visible', { hasText: t }).first().isDisabled(), `le bouton « ${t} » se laisse encore toucher`);
});

// ---------------- Lire un nombre binaire (livres/binaire.js) ----------------
/** Ce qu'un enfant lit : la somme des valeurs écrites sous les lampes allumées */
const sommeLampes = (p) => p.$$eval('.appli .lampes-octet > div', (l) => l.filter((d) => d.querySelector('.lampe-octet.allumee')).reduce((s, d) => s + Number(d.querySelector('small').textContent), 0));
async function repondreLampes(monde, plus) {
  const p = await monde.p();
  monde.v.somme = await sommeLampes(p);
  await p.fill('.appli input[aria-label="ta réponse"]', String(monde.v.somme + plus));
  await p.locator('.appli button[data-repondre]').click();
  await p.waitForTimeout(120);
}
When('je réponds la somme des lampes allumées', async function () { await repondreLampes(this, 0); });
When('je réponds 1 de plus que la somme des lampes allumées', async function () { await repondreLampes(this, 1); });
Then("l'appli du livre dit la somme des lampes qui étaient allumées", async function () {
  contient(await (await this.p()).locator('.appli .bulle-logique').first().innerText(), `Tu as lu ${this.v.somme + 1} ; les lampes allumées valent`, 'la bulle');
  contient(await (await this.p()).locator('.appli .bulle-logique').first().innerText(), `= ${this.v.somme} (1 d'écart)`, 'la bulle');
});

// ---------------- L'octet d'instruction (livres/suivre-programme.js), la table de commande (livres/unite-controle.js) ----------------
When(/^je touche le fil (128|64|32|16|8|4|2|1) de l'octet d'instruction$/, async function (v) {
  const p = await this.p();
  await p.locator(`.appli .octet-instr [data-fil="${Math.log2(+v)}"]`).click();
  await p.waitForTimeout(80);
});
/** La ligne de la table de commande dont le nom est écrit (« T2 · CHARGER ») → son identifiant de ligne */
async function ligneCommande(p, nom) {
  const id = await p.$$eval('.appli .table-commande tr[data-ligne]', (l, n) => { const tr = l.find((x) => x.querySelector('.nom-ligne').textContent.replace(/\s+/g, ' ').trim() === n); return tr ? tr.dataset.ligne : null; }, net(nom));
  if (!id) throw new Error(`pas de ligne « ${nom} » dans la table de commande`);
  return id;
}
When(/^je coche ces cases dans la table de commande :$/, async function (table) {
  const p = await this.p();
  for (const { ligne, cases } of table.hashes()) {
    const id = await ligneCommande(p, ligne);
    for (const c of cases.split(/,\s*/)) { const td = p.locator(`.appli .table-commande td[data-cellule="${id}|${c}"]`); await td.scrollIntoViewIfNeeded(); await td.click(); await p.waitForTimeout(40); }
  }
});
const cochees = async (p, id) => p.$$eval(`.appli .table-commande tr[data-ligne="${id}"] td[data-cellule]`, (l) => l.filter((td) => td.textContent.trim() === '✔').map((td) => td.dataset.cellule.split('|')[1]));
Then(/^la ligne « (.+) » de la table de commande a les cases cochées : (.+)$/, async function (nom, t) {
  const p = await this.p();
  egal(await cochees(p, await ligneCommande(p, nom)), t.split(/,\s*/), `la ligne ${nom}`);
});
Then(/^la ligne « (.+) » de la table de commande n'a aucune case cochée$/, async function (nom) {
  const p = await this.p();
  egal(await cochees(p, await ligneCommande(p, nom)), [], `la ligne ${nom}`);
});
Then(/^la table de commande montre (\d+) cases? en rouge$/, async function (n) { egal(await (await this.p()).locator('.appli .table-commande td.faux').count(), +n, 'cases en rouge'); });
Then('la table de commande ne se laisse plus cocher', async function () {
  const p = await this.p();
  const id = await ligneCommande(p, 'T2 · AFFICHER');
  const avant = await cochees(p, id);
  await p.locator(`.appli .table-commande td[data-cellule="${id}|PA"]`).click();
  egal(await cochees(p, id), avant, 'la ligne T2 · AFFICHER');
});

// ---------------- Le circuit à transistors (livres/porte-transistor.js), les trois langues (livres/du-bloc-au-binaire.js) ----------------
When(/^je touche l'interrupteur « ([AB]) » du circuit à transistors$/, async function (n) {
  const p = await this.p();
  await p.locator(`.appli svg.dessin-transistors [data-entree="${n}"]`).first().click();
  await p.waitForTimeout(120);
});
Then(/^la LED du circuit de la page est (allumée|éteinte)$/, async function (q) {
  egal(await (await this.p()).evaluate(() => window.livre.app.transistors.sortie), q === 'allumée' ? 1 : 0, 'la LED');
});
Then(/^la table du circuit a (\d+) lignes? remplies? sur (\d+)$/, async function (a, b) {
  const l = await (await this.p()).$$eval('.appli .corps-logique > table.table-verite tr', (trs) => trs.slice(1).map((tr) => tr.lastElementChild.textContent.trim()));
  egal([l.filter((x) => x !== '?').length, l.length], [+a, +b], 'la table');
});
Then(/^le livre me dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.bulle').first().innerText(), t, 'la bulle du livre'); });
When(/^je touche la case (\d+) de la colonne « langage machine »$/, async function (k) { const p = await this.p(); await p.locator(`.appli .traduction-pas [data-case="${k}"]`).click(); await p.waitForTimeout(80); });
When(/^je touche le bloc « (.+) » de la colonne des blocs$/, async function (t) { const p = await this.p(); await p.locator('.appli .traduction-pas [data-ligne]', { hasText: t }).first().click(); await p.waitForTimeout(80); });
Then('3 lignes sont allumées, une dans chaque langue', async function () {
  egal(await (await this.p()).$$eval('.appli .traduction-pas > div', (cols) => cols.map((c) => c.querySelectorAll('.ligne-trad.ici').length)), [1, 1, 1], 'lignes allumées par colonne');
});

// ---------------- Écrire la mémoire case par case (logique/vue-cpu.js, livres/programmer-octets.js) ----------------
When(/^je touche la case (\d+) de la mémoire du processeur$/, async function (k) {
  const p = await this.p();
  const tr = p.locator(`.appli .table-memoire-cpu tr[data-case="${k}"]`).first();
  await tr.scrollIntoViewIfNeeded();
  await tr.click();
  await p.waitForSelector('.appli .editeur-case [data-instr]', { timeout: 5000 });
});
When(/^je choisis l'instruction « (.+) » pour cette case$/, async function (nom) { const p = await this.p(); await p.selectOption('.appli .editeur-case [data-instr]', { label: nom }); await p.waitForTimeout(80); });
When(/^je choisis l'adresse « (case \d+) » pour cette case$/, async function (nom) { const p = await this.p(); await p.selectOption('.appli .editeur-case [data-adr]', { label: nom }); await p.waitForTimeout(80); });
When(/^j'écris le nombre (\d+) dans cette case$/, async function (n) {
  const p = await this.p();
  const c = p.locator('.appli .editeur-case [data-nombre]');
  await c.fill(String(n)); await c.press('Enter'); await c.dispatchEvent('change').catch(() => {});
  await p.waitForTimeout(100);
});
When(/^je touche le fil (128|64|32|16|8|4|2|1) de l'octet de cette case$/, async function (v) {
  const p = await this.p();
  await p.locator(`.appli .editeur-case [data-bit="${Math.log2(+v)}"]`).click();
  await p.waitForTimeout(80);
});
Then(/^la case (\d+) de la mémoire du processeur montre l'octet ([01]{4} [01]{4}), lu comme « (.+) »$/, async function (k, octet, nom) {
  const l = await (await this.p()).$eval(`.appli .table-memoire-cpu tr[data-case="${k}"]`, (tr) => [...tr.children].map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  egal([l[1], l[2]], [octet, nom], `la case ${k}`);
});
Then(/^l'éditeur de la case dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.appli .editeur-case').innerText(), t, 'l\'éditeur'); });
Then(/^le processeur finit par s'arrêter$/, async function () {
  await (await this.p()).waitForFunction(() => { const a = window.livre.app; const v = a.cpu || a.vue; return v && v.etat && v.etat.arret; }, null, { timeout: 60000 });
});
