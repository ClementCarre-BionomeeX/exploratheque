// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des planches « ⚙️ Faire bouger » et « 🛠️ À fabriquer pour de vrai » du rayon des robots (specs/robots/**).
// Les règles de calcul interrogent le module pur rayons/robots/moteurs/calculs.js ; les étapes d'écran font de vrais
// gestes (clics, clavier) et relisent ce que l'enfant voit.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, net } from './monde.mjs';
import { jusqua } from './robots-commun.mjs';

const C = await imp('rayons/robots/moteurs/calculs.js');
const nb = (t) => Number(String(t).replace(/\s/g, '').replace(',', '.'));
const proche = (a, b, quoi, tol = 0.005) => verifier(Math.abs(a - b) <= tol, `${quoi} : le calcul donne ${a}, pas ${b}`);
const liste = (t) => String(t).split(/\s*,\s*|\s+et\s+/).map((x) => x.trim()).filter(Boolean);

// =================================================================== Règles de calcul (sans navigateur)
// ---- Engrenages
Given(/^une roue de (\d+) dents au moteur qui mène une roue de (\d+) dents$/, function (a, b) { this.v.paire = C.paire(+a, +b); });
Then(/^la roue menée fait ([\d,]+) tours? pendant que celle du moteur en fait un$/, function (v) { proche(this.v.paire.vitesse, nb(v), 'vitesse de la roue menée'); });
Then(/^la roue menée tourne ([\d,]+) fois plus fort$/, function (f) { proche(this.v.paire.force, nb(f), 'force de la roue menée'); });
Then('deux roues qui se touchent tournent en sens contraires', function () { verifier(C.paire(12, 24).inverse === true, 'la paire ne dit pas que le sens s\'inverse'); });
Given(/^des roues de « (.+) » dents posées à la file$/, function (t) { this.v.train = C.train(liste(t).map(Number)); });
Then(/^la dernière roue tourne (dans le même sens que|dans le sens inverse de) la première$/, function (sens) {
  verifier(this.v.train.memeSens === sens.startsWith('dans le même'), `le calcul dit memeSens = ${this.v.train.memeSens} (${this.v.train.contacts} contacts)`);
});
Then(/^seules la première et la dernière roue comptent : la sortie fait ([\d,]+) tour pour un tour du moteur$/, function (v) { proche(this.v.train.vitesse, nb(v), 'vitesse du train'); });
Given(/^un réducteur de (\d+) étages? où une roue de (\d+) dents mène une roue de (\d+) dents$/, function (n, a, b) {
  this.v.etages = C.etages(Array.from({ length: +n }, () => [+a, +b]));
});
Then(/^la sortie du réducteur tourne (\d+) fois moins vite et (\d+) fois plus fort$/, function (v, f) {
  proche(1 / this.v.etages.vitesse, +v, 'ralentissement', 1e-6); proche(this.v.etages.force, +f, 'force', 1e-6);
});
Then(/^pour une sortie (\d+) fois plus (lente|rapide) que le moteur, la boîte de roues permet « (.+) »$/, function (n, sens, t) {
  const s = C.solutionsDefi(sens === 'lente' ? 1 / +n : +n).map(([a, b]) => `${a} → ${b}`).join(', ');
  verifier(s === net(t), `les paires possibles sont « ${s} », pas « ${net(t)} »`);
});
Then(/^avec un module de ([\d,]+) mm, des roues de (\d+) et (\d+) dents ont leurs axes à ([\d,]+) mm l'un de l'autre$/, function (m, a, b, d) { proche(C.entraxe(nb(m), +a, +b), nb(d), 'entraxe'); });
Then(/^avec un module de ([\d,]+) mm, une roue de (\d+) dents a un diamètre de ([\d,]+) mm$/, function (m, a, d) { proche(C.diametrePrimitif(nb(m), +a), nb(d), 'diamètre primitif'); });

// ---- MLI, vitesse
Then(/^une batterie de ([\d,]+) V allumée (\d+) % du temps donne ([\d,]+) V en moyenne$/, function (u, r, m) {
  proche(C.tensionMoyenne(nb(u), +r / 100), nb(m), 'tension moyenne');
  proche(C.moyenne(C.signalMLI(nb(u), +r / 100)), nb(m), 'moyenne mesurée sur le signal en créneaux');
});
Then(/^le moteur du modèle tourne à ([\d\s]+) tours par minute sous ([\d,]+) V$/, function (t, u) { proche(C.vitesseMoteur(nb(u)), nb(t), 'vitesse du moteur'); });

// ---- Pont en H
Then(/^avec « (.+) » fermés?, le pont en H (.+)$/, function (quoi, effet) {
  const e = { S1: false, S2: false, S3: false, S4: false };
  if (net(quoi) !== 'aucun interrupteur') for (const n of liste(quoi)) { verifier(n in e, `interrupteur inconnu « ${n} »`); e[n] = true; }
  const NOMS = { 'fait tourner le moteur en avant': 'avant', 'fait tourner le moteur en arrière': 'arriere', 'freine le moteur': 'frein', 'laisse le moteur libre': 'libre', 'fait un court-circuit': 'court-circuit' };
  verifier(effet in NOMS, `effet inconnu « ${effet} »`);
  const r = C.pontH(e);
  verifier(r === NOMS[effet], `le calcul dit « ${r} » pour ${quoi}`);
});
Then(/^sur les 16 positions du pont en H, (\d+) sont des courts-circuits, (\d+) font tourner le moteur, (\d+) le freinent et (\d+) le laissent libre$/, function (cc, t, f, l) {
  const T = C.tableVerite(); const n = (...r) => T.filter((x) => r.includes(x.resultat)).length;
  verifier(T.length === 16, `la table a ${T.length} lignes`);
  const vu = [n('court-circuit'), n('avant', 'arriere'), n('frein'), n('libre')];
  verifier(vu.join() === [+cc, +t, +f, +l].join(), `la table compte ${vu.join(', ')}`);
});

// ---- Servo, pas à pas
Then(/^une impulsion de ([\d,]+) ms met le bras du servo à (\d+)°$/, function (ms, a) { proche(C.angleServo(nb(ms)), +a, 'angle du servo'); });
Then(/^pour viser (\d+)°, il faut une impulsion de ([\d,]+) ms$/, function (a, ms) { proche(C.impulsionPour(+a), nb(ms), 'impulsion'); });
Then(/^un pas du moteur pas à pas vaut ([\d,]+)°$/, function (a) { proche(C.anglePas(), nb(a), 'angle d\'un pas', 1e-9); });
Then(/^tourner de (\d+)° demande (\d+) pas$/, function (a, n) { verifier(C.pasPour(+a) === +n, `le calcul donne ${C.pasPour(+a)} pas`); });

// ---- Électroaimant
Then(/^une bobine de (\d+) tours avec (\d+) piles? (avec|sans) le clou soulève (\d+) trombones?$/, function (t, p, clou, n) {
  const r = C.trombones(+t, +p, clou === 'avec');
  verifier(r === +n, `le modèle donne ${r} trombone(s)`);
});

// ---- LED et résistance
Then(/^avec ([\d,]+) V de piles, une LED qui prend ([\d,]+) V et une résistance de (\d+) Ω, il passe ([\d,]+) mA$/, function (u, led, r, i) {
  proche(C.courantLED(nb(u), nb(led), +r), nb(i), 'courant de la LED', 0.05);
});
Then(/^pour au plus (\d+) mA avec ([\d,]+) V de piles et une LED qui prend ([\d,]+) V, la boîte donne la résistance de (\d+) Ω$/, function (i, u, led, r) {
  const x = C.resistanceBoite(nb(u), nb(led), +i);
  verifier(x === +r, `le calcul choisit ${x} Ω`);
});

// ---- Le rotor
Then(/^en (\d+) secondes, la bobine (sans|avec) collecteur fait (moins d'un tour|plus de \d+ tours)$/, function (s, col, quoi) {
  const t = C.toursApres(+s, col === 'avec');
  if (quoi.startsWith('moins')) verifier(Math.abs(t) < 1, `elle fait ${t.toFixed(2)} tour(s)`);
  else verifier(t > Number(/\d+/.exec(quoi)[0]), `elle ne fait que ${t.toFixed(2)} tour(s)`);
});
Then('sans collecteur, la bobine finit arrêtée à un demi-tour de son départ, pile en face des aimants', function () {
  proche(C.toursApres(20, false, 0), 0, 'départ pile à plat : elle ne bouge pas', 1e-6);
  proche(C.toursApres(20, false), 0.5, 'position finale (en tours)', 0.01);
});

// =================================================================== Gestes à l'écran
// ---- Le pont en H dessiné (vitesse-sens)
When(/^je bascule l'interrupteur « (S[1-4]) » du pont en H$/, async function (n) {
  const p = await this.p();
  const g = p.locator(`.appli .inter-pont[data-s="${n}"]`).first();
  verifier(await g.count(), `pas d'interrupteur ${n} dessiné`);
  await g.scrollIntoViewIfNeeded();
  await g.click({ force: true });
  await p.waitForTimeout(150);
});
Then(/^l'interrupteur « (S[1-4]) » du pont en H est (ouvert|fermé)$/, async function (n, etat) {
  const p = await this.p();
  await jusqua(() => p.locator(`.appli .inter-pont[data-s="${n}"]`).first().getAttribute('aria-label'), (a) => net(a) === `interrupteur ${n} ${etat}`,
    (a) => `le dessin annonce « ${a} »`);
});
Then('les interrupteurs du pont en H ne répondent pas encore', async function () {
  const p = await this.p();
  await p.locator('.appli .inter-pont[data-s="S1"]').first().click({ force: true });
  await p.waitForTimeout(200);
  const a = await p.locator('.appli .inter-pont[data-s="S1"]').first().getAttribute('aria-label');
  verifier(net(a) === 'interrupteur S1 ouvert', `S1 a répondu : « ${a} »`);
});
Then(/^la table du pont en H montre (\d+) lignes? découvertes? sur 16$/, async function (n) {
  const p = await this.p();
  await jusqua(() => p.evaluate(() => document.querySelectorAll('.appli table tr.vue').length), (x) => x === +n, (x) => `${x} lignes sont remplies`);
  const t = await p.locator('.appli').innerText();
  verifier(net(t).includes(`Lignes découvertes : ${n} sur 16`), `l'appli n'annonce pas « Lignes découvertes : ${n} sur 16 »`);
});

// ---- Les rangées de roues dentées (engrenages)
When(/^je choisis (\d+) dents pour la « (Roue du moteur|Roue de sortie) »$/, async function (n, nom) {
  const p = await this.p();
  const b = p.locator('.appli .choix-dents', { hasText: nom }).first().locator('button', { hasText: new RegExp(`^\\s*${n}\\s*$`) }).first();
  verifier(await b.count(), `pas de roue de ${n} dents dans « ${nom} »`);
  await b.click();
  verifier(await b.getAttribute('aria-pressed') === 'true', `la roue de ${n} dents n'est pas marquée choisie`);
});

// ---- Les jeux de questions tirées au hasard (actionneurs, sécurité) : le tableau de la spec dit la bonne réponse
async function situation(p) {
  return jusqua(() => p.evaluate(() => {
    const q = document.querySelector('.appli .q-rob'); const b = [...document.querySelectorAll('.appli button[data-rep]')];
    return { q: q ? q.textContent.replace(/\s+/g, ' ').trim() : '', pret: b.length > 0 && b.every((x) => !x.disabled), fini: !!document.querySelector('.appli .q-rob.bon-rob') };
  }), (e) => e.pret || e.fini, () => 'le jeu ne pose pas de question', 15000);
}
async function repondre(p, tableau, juste) {
  const e = await situation(p);
  if (e.fini) return null;
  const ligne = tableau.find(([q]) => e.q.includes(net(q)));
  if (!ligne) throw new Error(`la situation « ${e.q} » n'est pas dans le tableau de la spec`);
  const boutons = await p.locator('.appli button[data-rep]').allTextContents();
  const bon = boutons.findIndex((t) => net(t).includes(net(ligne[1])));
  if (bon < 0) throw new Error(`pas de réponse « ${ligne[1]} » parmi ${boutons.join(' | ')}`);
  const k = juste ? bon : (bon + 1) % boutons.length;
  await p.locator('.appli button[data-rep]').nth(k).click();
  return { question: ligne[0], bonne: ligne[1], explication: ligne[2], donnee: net(boutons[k]) };
}
When('je réponds à toutes les situations du jeu comme dans ce tableau :', { timeout: 120000 }, async function (table) {
  const p = await this.p(); const T = table.rows();
  let n = 0;
  for (;;) {
    const r = await repondre(p, T, true);
    if (!r) break;
    n++;
    const msg = await jusqua(() => p.locator('.appli [aria-live]').last().innerText(), (t) => net(t).includes('✅'), (t) => `après « ${r.bonne} » à « ${r.question} », le jeu dit : « ${net(t)} »`);
    if (r.explication) verifier(net(msg).includes(net(r.explication)), `l'explication de « ${r.question} » est « ${net(msg)} », pas « ${r.explication} »`);
    if (n > T.length) throw new Error('le jeu pose plus de situations que le tableau');
  }
  verifier(n === T.length, `le jeu a posé ${n} situations, le tableau en compte ${T.length}`);
});
When('je me trompe à la première situation du jeu, que ce tableau corrige :', async function (table) {
  this.v.erreur = await repondre(await this.p(), table.rows(), false);
});
Then(/^le jeu me corrige en commençant par « (.+) »$/, async function (debut) {
  const p = await this.p(); const r = this.v.erreur;
  const msg = net(await jusqua(() => p.locator('.appli [aria-live]').last().innerText(), (t) => net(t).length > 5, () => 'le jeu ne dit rien'));
  verifier(msg.startsWith(net(debut)), `le jeu dit : « ${msg} »`);
  verifier(msg.includes(net(r.bonne).replace(/^[^\p{L}]+/u, '').toLowerCase()) || msg.includes(net(r.bonne)), `la correction ne nomme pas la bonne réponse « ${r.bonne} » : « ${msg} »`);
  if (r.explication) verifier(msg.includes(net(r.explication)), `la correction ne donne pas l'explication « ${r.explication} » : « ${msg} »`);
});
Then('les réponses du jeu ne répondent plus pour cette situation', async function () {
  const p = await this.p();
  const off = await p.evaluate(() => [...document.querySelectorAll('.appli button[data-rep]')].every((b) => b.disabled));
  verifier(off, 'une réponse peut encore être touchée');
});

// ---- Les fiches de montage à cocher (À fabriquer pour de vrai)
When(/^je coche l'étape (\d+) de la fiche de montage$/, async function (n) {
  const p = await this.p();
  await p.locator('.appli .etapes-rob li').nth(+n - 1).locator('.coche-rob').click();
});
Then(/^les étapes cochées de la fiche de montage sont « (.+) »$/, async function (t) {
  const p = await this.p();
  const voulu = net(t) === 'aucune' ? '' : liste(t).join(',');
  await jusqua(() => p.evaluate(() => [...document.querySelectorAll('.appli .etapes-rob li')].map((li, i) => (li.classList.contains('fait') && li.querySelector('.coche-rob').getAttribute('aria-pressed') === 'true' ? i + 1 : 0)).filter(Boolean).join(',')),
    (x) => x === voulu, (x) => `les étapes cochées sont « ${x || 'aucune'} »`);
});
Then(/^la fiche de montage compte (\d+) étapes$/, async function (n) {
  const p = await this.p();
  const x = await p.locator('.appli .etapes-rob li').count();
  verifier(x === +n, `la fiche a ${x} étapes`);
});

// ---- Le carnet de mesures (fabriquer-electroaimant)
When(/^je note dans mon carnet (\d+) tours et (\d+) trombones?( sans le clou)?$/, async function (t, n, sans) {
  const p = await this.p();
  await p.locator('.appli input[aria-label="nombre de tours de fil"]').fill(String(t));
  await p.locator('.appli input[aria-label="nombre de trombones soulevés"]').fill(String(n));
  const c = p.locator('.appli input[aria-label="avec le clou"]');
  if (sans) await c.uncheck(); else await c.check();
  await p.locator('.appli button', { hasText: 'Ajouter' }).click();
  await p.waitForTimeout(150);
});
When("je touche « Ajouter » sans rien écrire dans mon carnet", async function () {
  const p = await this.p();
  await p.locator('.appli input[aria-label="nombre de tours de fil"]').fill('');
  await p.locator('.appli input[aria-label="nombre de trombones soulevés"]').fill('');
  await p.locator('.appli button', { hasText: 'Ajouter' }).click();
  await p.waitForTimeout(150);
});
Then(/^mon carnet montre (\d+) points? de mesure sur le graphique$/, async function (n) {
  const p = await this.p();
  await jusqua(() => p.locator('.appli .point-sien-rob').count(), (x) => x === +n, (x) => `le graphique montre ${x} point(s)`);
});
When(/^je touche le point de mesure n° (\d+) de mon carnet$/, async function (n) {
  const p = await this.p();
  await p.locator('.appli .point-sien-rob').nth(+n - 1).dispatchEvent('click');
});

// ---- Garder le doigt sur un bouton (sonnette)
When(/^je garde le doigt (\d+) secondes? sur le bouton « (.+) »$/, async function (s, t) {
  const p = await this.p();
  const b = p.locator('.appli button:visible', { hasText: t }).first();
  await b.scrollIntoViewIfNeeded();
  const r = await b.boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await p.mouse.down();
  await p.waitForTimeout(+s * 1000);
  this.v.doigt = true;
});
When('je relâche le doigt', async function () { const p = await this.p(); await p.mouse.up(); this.v.doigt = false; await p.waitForTimeout(200); });

// ---- Le compteur de tours du moteur dessiné
Then(/^le moteur dessiné a fait au moins (\d+) tours?$/, async function (n) {
  const p = await this.p();
  await jusqua(() => p.locator('.appli').innerText(), (t) => { const m = /tours faits : (-?\d+)/.exec(net(t)); return m && Math.abs(+m[1]) >= +n; },
    (t) => `le compteur dit « ${(/tours faits : -?\d+/.exec(net(t)) || ['?'])[0]} »`, 30000);
});
Then(/^le moteur dessiné reste à (\d+) tour fait$/, async function (n) {
  const p = await this.p();
  await p.waitForTimeout(4000);
  const m = /tours faits : (-?\d+)/.exec(net(await p.locator('.appli').innerText()));
  verifier(m && +m[1] === +n, `le compteur dit « ${m ? m[0] : '?'} »`);
});
