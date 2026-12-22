// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs du rayon ⚡ L'énergie, SANS navigateur : on interroge directement les modules du rayon
// (rayons/energie/calculs.js, commun.js, echelle.js, formes.js, faits.js, livres/machine.js, livres/transformations.js,
// livres/sources.js, livres/qualite.js, livres/moteur-thermique.js, catalogue.js). Un « je » y désigne un appel au moteur.
import { Given, When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { imp, verifier, egal, net, RACINE } from './monde.mjs';

const C = await imp('rayons/energie/calculs.js');
const { F, REVISIONS } = await imp('rayons/energie/faits.js');
const { FORMES } = await imp('rayons/energie/formes.js');
const { ECHELLE } = await imp('rayons/energie/echelle.js');
const K = await imp('rayons/energie/commun.js');
const A = await imp('rayons/energie/livres/machine.js');
const T = await imp('rayons/energie/livres/transformations.js');
const S = await imp('rayons/energie/livres/sources.js');
const Q = await imp('rayons/energie/livres/qualite.js');
const Z = await imp('rayons/energie/livres/zero-absolu.js');
const rayon = (await imp('rayons/energie/catalogue.js')).default;
const { rayons } = await imp('rayons/catalogue.js');

/** Un nombre écrit à la française (« 1 634,5 », « −273,15 », « 3,8e-11 ») */
const nb = (t) => Number(String(t).replace(/[\s  ]/g, '').replace(',', '.').replace('−', '-'));
/** « à la précision écrite » : 882,6 accepte de 882,55 à 882,65 ; 334 720 accepte ± 0,5 */
function memeArrondi(obtenu, ecrit, quoi) {
  const dec = (String(ecrit).split(',')[1] || '').length;
  const tol = 0.5 * 10 ** -dec + 1e-9;
  verifier(Math.abs(obtenu - nb(ecrit)) <= tol, `${quoi} : obtenu ${obtenu}, attendu ${ecrit}`);
}
/** Un hasard fixé (le générateur à graine du site, commun/outils.js) : la simulation donne toujours le même film */
const { hasardGraine } = await imp('commun/outils.js');
const hasardFixe = (graine) => hasardGraine(graine);

// ===================== Le rayon sur l'étagère =====================
Then(/^le rayon de l'énergie s'appelle « (.+) » et range (\d+) livres sur (\d+) planches$/, function (titre, n, k) {
  egal([rayon.titre, rayon.planches.reduce((s, p) => s + p.livres.length, 0), rayon.planches.length], [titre, +n, +k], 'le rayon');
  verifier(rayons.some((r) => r.id === 'energie'), "le rayon n'est pas dans le catalogue de la bibliothèque");
});
Then(/^la planche « (.+) » du rayon de l'énergie porte, dans l'ordre :$/, function (titre, table) {
  const pl = rayon.planches.find((x) => x.titre === titre);
  verifier(pl, `pas de planche « ${titre} » (${rayon.planches.map((x) => x.titre).join(' | ')})`);
  egal(pl.livres.map((l) => l.titre), table.raw().map(([t]) => t), 'les livres de la planche');
});
Then(/^le seul gros livre du rayon de l'énergie est « (.+) »$/, function (titre) {
  egal(rayon.planches.flatMap((p) => p.livres).filter((l) => l.gros).map((l) => l.titre), [titre], 'les gros livres');
});
Then("chaque livre du rayon de l'énergie porte sur sa couverture le titre de l'étagère", async function () {
  for (const l of rayon.planches.flatMap((p) => p.livres)) {
    const livre = (await imp(`rayons/energie/livres/${l.id}.js`)).default;
    egal(livre.titre, l.titre, `le titre du livre ${l.id}`);
    verifier(livre.pages.length >= 5, `le livre ${l.id} n'a que ${livre.pages.length} pages`);
  }
});
Then(/^le livre de l'énergie « (.+) » a (\d+) pages, dont (\d+) demandent une hypothèse d'abord$/, async function (titre, n, k) {
  const l = rayon.planches.flatMap((p) => p.livres).find((x) => x.titre === titre);
  verifier(l, `pas de livre « ${titre} » dans le rayon`);
  const livre = (await imp(`rayons/energie/livres/${l.id}.js`)).default;
  egal([livre.pages.length, livre.pages.filter((p) => /data-hypothese=/.test(p.texte)).length], [+n, +k], `pages et hypothèses de « ${titre} »`);
});
Then("chaque lien d'un livre de l'énergie vers un autre livre mène à un livre de la bibliothèque", function () {
  const connus = new Set(rayons.flatMap((r) => r.planches.flatMap((p) => p.livres.map((l) => `${r.id}/${l.id}`))));
  const morts = [];
  let n = 0;
  for (const f of fs.readdirSync(path.join(RACINE, 'rayons/energie/livres'))) {
    for (const m of fs.readFileSync(path.join(RACINE, 'rayons/energie/livres', f), 'utf8').matchAll(/livre\.html\?l=([a-z0-9-]+\/[a-z0-9-]+)/g)) { n++; if (!connus.has(m[1])) morts.push(`${f} → ${m[1]}`); }
  }
  verifier(n > 30, `seulement ${n} liens trouvés`);
  egal(morts, [], 'liens vers un livre inconnu');
});
Then(/^les (\d+) formes d'énergie du rayon sont : (.+)$/, function (n, liste) {
  egal([FORMES.length, FORMES.map((f) => `${f.icone} ${f.nom}`).join(', ')], [+n, liste], 'les formes');
});
Then(/^les (\d+) faits sourcés du rayon de l'énergie citent chacun une révision datée de Wikipédia$/, function (n) {
  const l = Object.entries(F);
  egal(l.length, +n, 'faits');
  for (const [cle, f] of l) {
    verifier(/^https:\/\/(en|fr)\.wikipedia\.org\/w\/index\.php\?oldid=\d+$/.test(f.url), `le fait ${cle} n'a pas d'adresse de révision`);
    egal(REVISIONS[f.src], f.url, `l'adresse du fait ${cle}`);
    verifier(typeof f.cite === 'string' && f.cite.length > 10, `le fait ${cle} n'a pas de citation`);
  }
});

// ===================== Les unités et les calculs (calculs.js) =====================
When(/^je calcule l'énergie pour monter ([\d,  ]+) kg de ([\d,]+) m$/, function (m, h) { this.v.res = C.hauteur(nb(m), nb(h)); });
When("je calcule l'énergie pour monter d'un mètre la pomme de la source", function () { this.v.res = C.hauteur(F.pomme.v / 1000, 1); });
When(/^je calcule l'énergie de mouvement de ([\d,]+) kg lancés à ([\d,]+) m\/s$/, function (m, v) { this.v.res = C.mouvement(nb(m), nb(v)); });
When(/^je calcule la vitesse en bas d'une chute de ([\d,]+) m$/, function (h) { this.v.res = C.vitesseChute(nb(h)); });
When(/^je calcule l'énergie reçue par un appareil de ([\d,  ]+) W en ([\d,  ]+) secondes$/, function (w, s) { this.v.res = C.energie(nb(w), nb(s)); });
When(/^je calcule en kilowattheures l'énergie d'un appareil de ([\d,  ]+) W allumé ([\d,]+) heures par jour pendant un an$/, function (w, h) { this.v.res = C.versKwh(C.energie(nb(w), nb(h) * 3600 * 365)); });
When(/^je calcule la puissance de ([\d,  ]+) kcal dépensées en une journée$/, function (k) { this.v.res = (nb(k) * C.KCAL) / 86400; });
When(/^je convertis ([\d,  ]+) kcal en joules$/, function (k) { this.v.res = nb(k) * C.KCAL; });
When(/^je convertis ([\d,  ]+) kWh en joules$/, function (k) { this.v.res = nb(k) * C.KWH; });
When(/^je convertis ([\d,  ]+) kJ\/mol en électronvolts pour un seul atome$/, function (k) { this.v.res = C.kjMolVersEv(nb(k)); });
When(/^je convertis 1 électronvolt par atome en kJ\/mol$/, function () { this.v.res = (C.EV * C.NA) / 1000; });
When(/^je convertis (-?[\d,−]+) °C en kelvins$/, function (c) { this.v.res = C.kelvin(nb(c)); });
When(/^je calcule l'énergie pour chauffer ([\d,]+) kg d'eau de ([\d,]+) degrés$/, function (kg, d) { this.v.res = C.chaufferEau(nb(kg), nb(d)); });
When(/^je calcule le temps d'une bouilloire de ([\d,  ]+) W pour chauffer ([\d,]+) kg d'eau de ([\d,]+) degrés$/, function (w, kg, d) { this.v.res = C.chaufferEau(nb(kg), nb(d)) / nb(w); });
When(/^je mélange ([\d,]+) kg d'eau à ([\d,]+) °C et ([\d,]+) kg d'eau à ([\d,]+) °C$/, function (m1, t1, m2, t2) { this.v.res = C.melange(nb(m1), nb(t1), nb(m2), nb(t2)); });
When(/^je calcule le rendement maximal de Carnot, en pourcentage, entre (-?[\d,]+) °C et (-?[\d,]+) °C$/, function (ch, fr) { this.v.res = C.carnot(nb(ch), nb(fr)) * 100; });
Then(/^le calcul de l'énergie donne ([\d,  −-]+)(?: (?:joules?|J|kWh|W|eV|kJ\/mol|kelvins?|K|secondes|°C|m\/s|%))?$/, function (x) { memeArrondi(this.v.res, x, 'le calcul'); });
Then(/^le calcul de l'énergie donne exactement ([\d,  −-]+)(?: (?:joules?|J|kWh|W|eV|kelvins?|K|secondes|°C|%))?$/, function (x) {
  verifier(Math.abs(this.v.res - nb(x)) <= 1e-9 * Math.max(1, Math.abs(nb(x))), `le calcul : obtenu ${this.v.res}, attendu exactement ${x}`);
});
Then(/^Carnot donne plus en refroidissant le froid de (\d+) degrés qu'en chauffant le chaud de (\d+) degrés, à partir de (\d+) °C et (\d+) °C$/, function (d1, d2, ch, fr) {
  const a = C.carnot(+ch, +fr - +d1), b = C.carnot(+ch + +d2, +fr);
  verifier(a > b, `refroidir : ${a} ; chauffer : ${b}`);
});
Then(/^le rendement de Carnot reste sous 100 % même avec (\d+) °C de chaud et (-?\d+) °C de froid$/, function (ch, fr) {
  const r = C.carnot(+ch, +fr);
  verifier(r < 1 && r > 0.99, `rendement ${r}`);
});

// ---------- Les chaînes de convertisseurs ----------
const parts = (liste) => liste.split(', ').map((x) => nb(x.replace('%', '')) / 100);
When(/^je fais passer ([\d,  ]+) joules dans une chaîne dont les maillons gardent (.+)$/, function (e, liste) { this.v.chaine = C.chaine(nb(e), parts(liste)); this.v.depart = nb(e); });
Then(/^il reste ([\d,  ]+) joules au bout de la chaîne$/, function (x) { memeArrondi(this.v.chaine.fin, x, 'au bout'); });
Then(/^les maillons de la chaîne perdent, dans l'ordre, (.+) joules$/, function (liste) {
  const attendu = liste.split(', ');
  egal(this.v.chaine.etapes.length, attendu.length, 'maillons');
  this.v.chaine.etapes.forEach((e, i) => memeArrondi(e.perte, attendu[i], `la perte du maillon ${i + 1}`));
});
Then("ce qui reste au bout plus toutes les pertes redonne l'énergie du départ", function () {
  const c = this.v.chaine;
  verifier(Math.abs(c.fin + c.etapes.reduce((s, e) => s + e.perte, 0) - this.v.depart) < 1e-9, 'la somme ne redonne pas le départ');
  for (const e of c.etapes) verifier(Math.abs(e.entree - e.sortie - e.perte) < 1e-9, 'un maillon ne rend pas ce qu\'il reçoit moins ce qu\'il perd');
});
Then(/^le rendement total de la chaîne est ([\d,]+) %$/, function (x) { memeArrondi(this.v.chaine.total * 100, x, 'le rendement total'); });
When(/^je cherche l'énergie de départ pour obtenir ([\d,  ]+) joules au bout d'une chaîne dont les maillons gardent (.+)$/, function (but, liste) { this.v.res = C.departPour(nb(but), parts(liste)); });

// ---------- La rampe ----------
/** Suit le skateur du modèle (30 kg, rampe de 4 m de rayon) pas à pas, et retient ce qu'on vérifie ensuite */
function suivreSkateur(frottement, secondes) {
  const sim = C.rampe({ R: 4, m: 30, a0: 1.2, frottement });
  const h0 = sim.hauteur;
  let hmax = 0, ecart = 0, avant = 0, monte = true;
  for (let i = 0; i < secondes * 400; i++) {
    sim.pas(1 / 400);
    const e = sim.energies();
    ecart = Math.max(ecart, Math.abs(e.hauteur + e.mouvement + e.chaleur - e.total) / e.total);
    if (e.chaleur < avant - 1e-9) monte = false;
    avant = e.chaleur;
    if (sim.a < 0) hmax = Math.max(hmax, sim.hauteur);
  }
  return { h0, hmax, ecart, monte, chaleur: avant, total: sim.energies().total };
}
When(/^je lâche le skateur du modèle sur la rampe sans frottement, et je le suis pendant (\d+) secondes$/, function (s) { this.v.rampe = suivreSkateur(0, +s); });
When(/^je lâche le skateur du modèle sur la rampe avec un frottement de ([\d,]+), et je le suis pendant (\d+) secondes$/, function (f, s) { this.v.rampe = suivreSkateur(nb(f), +s); });
Then(/^le skateur part de ([\d,]+) m de haut avec ([\d,  ]+) joules$/, function (h, e) { memeArrondi(this.v.rampe.h0, h, 'la hauteur du départ'); memeArrondi(this.v.rampe.total, e, "l'énergie du départ"); });
Then("à chaque instant, hauteur + mouvement + chaleur redonnent l'énergie du départ, au millionième près", function () {
  verifier(this.v.rampe.ecart < 1e-6, `écart relatif ${this.v.rampe.ecart}`);
});
Then("le skateur remonte de l'autre côté à sa hauteur de départ, au millimètre près", function () {
  verifier(Math.abs(this.v.rampe.hmax - this.v.rampe.h0) < 0.001 * this.v.rampe.h0 + 0.001, `il remonte à ${this.v.rampe.hmax} m pour ${this.v.rampe.h0} m`);
});
Then("aucune chaleur n'est produite", function () { verifier(this.v.rampe.chaleur < 1e-3, `chaleur : ${this.v.rampe.chaleur} J`); });
Then("la chaleur produite ne fait que grandir", function () { verifier(this.v.rampe.monte && this.v.rampe.chaleur > 1, `chaleur finale ${this.v.rampe.chaleur}`); });
Then(/^le skateur remonte moins haut que son départ, de plus de (\d+) %$/, function (pc) {
  verifier(this.v.rampe.hmax < this.v.rampe.h0 * (1 - +pc / 100), `il remonte à ${this.v.rampe.hmax} m pour ${this.v.rampe.h0} m`);
});

// ---------- Compter les façons, la boîte, les deux blocs ----------
When(/^je compte les façons de mettre (\d+) billes à gauche sur (\d+)$/, function (k, n) { this.v.facons = C.combinaisons(+n, +k); });
Then(/^je trouve exactement ([\d  ]+) façons?$/, function (x) { egal(this.v.facons.toString(), x.replace(/[\s  ]/g, ''), 'le nombre de façons'); });
Then(/^ce nombre de façons s'écrit environ ([\d,]+) × 10 puissance (\d+)$/, function (m, e) {
  const o = C.ordre(this.v.facons);
  egal([o.mantisse.toFixed(2).replace('.', ','), o.exposant], [m, +e], "l'ordre de grandeur");
});
Then(/^les façons de ranger (\d+) billes, de (\d+) à gauche jusqu'à 0, sont (.+)$/, function (n, k, liste) {
  const l = []; for (let g = +k; g >= 0; g--) l.push(Number(C.combinaisons(+n, g)));
  egal(l.join(', '), liste, 'les façons');
});
Then(/^toutes les façons de ranger (\d+) billes font ([\d  ]+), autant que la somme de toutes les colonnes$/, function (n, x) {
  let t = 0n; for (let k = 0; k <= +n; k++) t += C.combinaisons(+n, k);
  egal([C.toutesFacons(+n).toString(), t.toString()], [x.replace(/[\s  ]/g, ''), x.replace(/[\s  ]/g, '')], 'le total');
});
Then(/^la chance d'avoir les (\d+) billes à gauche est de 1 sur ([\d  ]+)$/, function (n, x) {
  verifier(Math.abs(1 / C.probaGauche(+n, +n) - nb(x)) < 1e-6, `1 sur ${1 / C.probaGauche(+n, +n)}`);
  egal(C.retourMoyen(+n), nb(x), 'le temps moyen de retour annoncé');
});
When(/^je laisse une boîte de (\d+) billes faire ([\d  ]+) échanges, avec un hasard fixé$/, function (n, pas) {
  const B = C.boite(+n, hasardFixe(12345));
  let retours = 0, min = +n, max = 0;
  const N = nb(pas);
  verifier(B.nG === +n, 'la boîte ne commence pas « toutes à gauche »');
  for (let i = 0; i < N; i++) { B.bouger(); if (B.nG === +n) retours++; if (i > 200) { min = Math.min(min, B.nG); max = Math.max(max, B.nG); } }
  this.v.boite = { n: +n, N, retours, pas: B.pas, nG: B.nG, gauche: B.gauche.filter(Boolean).length };
});
Then(/^je revois « toutes à gauche » en moyenne tous les ([\d  ]+) échanges, à (\d+) % près$/, function (x, pc) {
  const moy = this.v.boite.N / this.v.boite.retours;
  verifier(Math.abs(moy - nb(x)) <= (nb(x) * +pc) / 100, `un retour tous les ${moy} échanges`);
});
Then("la boîte a compté chaque échange, et son compte de billes à gauche est juste", function () {
  egal([this.v.boite.pas, this.v.boite.nG], [this.v.boite.N, this.v.boite.gauche], 'le compte');
});
Then(/^une boîte de (\d+) billes dont je fais basculer la bille n° (\d+) en garde (\d+) à gauche, sans compter d'échange$/, function (n, i, g) {
  const b = C.boite(+n, hasardFixe(1));
  b.basculer(+i - 1);
  egal([b.nG, b.gauche[+i - 1], b.pas], [+g, false, 0], 'la boîte');
});
When(/^je colle un bloc chaud de ([\d  ]+) grains contre un bloc froid de ([\d  ]+) grains, (\d+) atomes chacun, pendant ([\d  ]+) sauts au hasard fixé$/, function (eA, eB, n, pas) {
  const M = C.deuxBlocs(+n, +n, nb(eA), nb(eB), hasardFixe(7));
  egal([M.eA, M.eB], [nb(eA), nb(eB)], 'les grains au départ');
  for (let i = 0; i < nb(pas); i++) M.pas();
  this.v.blocs = { eA: M.eA, eB: M.eB, n: +n };
});
Then(/^les deux blocs ont toujours ([\d  ]+) grains à eux deux$/, function (x) { egal(this.v.blocs.eA + this.v.blocs.eB, nb(x), 'les grains'); });
Then(/^les deux blocs sont tièdes : moins de ([\d,]+) grain d'écart par atome$/, function (x) {
  const { eA, eB, n } = this.v.blocs;
  verifier(Math.abs(eA - eB) / n < nb(x), `${eA / n} et ${eB / n} par atome`);
});

// ===================== Écrire une énergie (commun.js) =====================
Then(/^l'énergie de ([\d,.e+-]+) joules? s'écrit « (.+) »$/, function (x, attendu) { egal(net(K.joules(Number(x))), net(attendu), `joules(${x})`); });
Then(/^le nombre ([\d,.e+-]+) s'écrit en puissance de dix « (.+) »$/, function (x, attendu) { egal(net(K.puissanceDix(Number(x))), net(attendu), `puissanceDix(${x})`); });

// ===================== La règle des énergies, le mélange du monde, le thé et la baignoire, la règle du froid =====================
Then(/^la règle des énergies a (\d+) repères, rangés du plus petit au plus grand, de « (.+) » à « (.+) »$/, function (n, a, b) {
  egal([ECHELLE.length, ECHELLE[0].t, ECHELLE[ECHELLE.length - 1].t], [+n, a, b], 'la règle');
  for (let i = 1; i < ECHELLE.length; i++) verifier(ECHELLE[i].v > ECHELLE[i - 1].v, `${ECHELLE[i].t} n'est pas plus grand que ${ECHELLE[i - 1].t}`);
});
Then(/^sur la règle des énergies, « (.+) » vaut ([\d,  ]+) joules$/, function (t, x) {
  const p = ECHELLE.find((y) => y.t === t);
  verifier(p, `pas de repère « ${t} »`);
  memeArrondi(p.v, x, t);
});
Then(/^sur la règle des énergies, « (.+) » vaut ([\d,  ]+) fois « (.+) », arrondi au millier$/, function (a, x, b) {
  const pa = ECHELLE.find((y) => y.t === a), pb = ECHELLE.find((y) => y.t === b);
  verifier(pa && pb, 'repère inconnu');
  egal(Math.round(pa.v / pb.v / 1000) * 1000, nb(x), `${a} ÷ ${b}`);
});
Then(/^le mélange du monde fait ([\d,  ]+) exajoules en tout, dont ([\d,]+) % de combustibles fossiles$/, function (t, pc) {
  memeArrondi(S.totalMix(), t, 'le total'); memeArrondi(S.partFossile() * 100, pc, 'la part des fossiles');
});
Then(/^au-dessus d'une pièce à 20 °C, ([\d,]+) kg d'eau à (\d+) °C gardent ([\d  ]+) joules de chaleur$/, function (kg, t, x) {
  memeArrondi(Q.chaleurAuDessus({ kg: nb(kg), t: +t }), x, 'la chaleur en plus');
});
Then(/^la règle du froid descend de « (.+) » à « (.+) », toujours plus froid$/, function (a, b) {
  egal([Z.FROIDS[0].t, Z.FROIDS[Z.FROIDS.length - 1].t], [a, b], 'les bouts de la règle du froid');
  for (let i = 1; i < Z.FROIDS.length; i++) verifier(Z.FROIDS[i].k < Z.FROIDS[i - 1].k, `${Z.FROIDS[i].t} n'est pas plus froid que ${Z.FROIDS[i - 1].t}`);
});
Then(/^sur la règle du froid, « (.+) » est à ([\d,e-]+) kelvins?$/, function (t, x) {
  const f = Z.FROIDS.find((y) => y.t === t);
  verifier(f, `pas de repère « ${t} » (${Z.FROIDS.map((y) => y.t).join(' | ')})`);
  verifier(Math.abs(f.k - Number(x.replace(',', '.'))) <= 1e-6 * Math.abs(f.k) + (f.k > 1 ? 0.005 : 0), `${t} : ${f.k} K`);
});

// ===================== Les chaînes de convertisseurs des livres (par les noms lus à l'écran) =====================
const FORME = (nom) => { const f = FORMES.find((x) => x.nom === nom); if (!f) throw new Error(`pas de forme « ${nom} »`); return f.id; };
/** L'atelier « La machine à énergie » */
const idConv = (nom) => { const c = A.CONV.find((x) => x.t === nom || x.t.split(' (')[0] === nom); if (!c) throw new Error(`pas de convertisseur « ${nom} » dans l'atelier (${A.CONV.map((x) => x.t).join(' | ')})`); return c.id; };
const idsAtelier = (liste) => (liste === 'rien' ? [] : liste.split(' → ').map(idConv));
const sourceAtelier = (nom) => { const s = Object.values(A.SOURCES).find((x) => x.t === nom); if (!s) throw new Error(`pas de source « ${nom} »`); return s; };
const defi = (titre) => { const d = A.DEFIS.find((x) => x.titre === titre); if (!d) throw new Error(`pas de défi « ${titre} »`); return d; };
Then(/^l'atelier de l'énergie a (\d+) convertisseurs, (\d+) sources et (\d+) défis$/, function (c, s, d) {
  egal([A.CONV.length, Object.keys(A.SOURCES).length, A.DEFIS.length], [+c, +s, +d], "l'atelier");
});
Then("les convertisseurs de l'atelier gardent :", function (table) {
  egal(A.CONV.map((c) => [c.t, `${FORMES.find((f) => f.id === c.de).nom} → ${FORMES.find((f) => f.id === c.vers).nom}`, `${Math.round(c.r * 1000) / 10} %`.replace('.', ',')]), table.raw(), 'les convertisseurs');
});
Then(/^dans l'atelier de l'énergie, la chaîne « (.+) » partant de « (.+) » pour arriver à de l'énergie « (.+) » est (acceptée|refusée)$/, function (liste, source, vers, etat) {
  egal(A.valide(sourceAtelier(source).f, idsAtelier(liste), FORME(vers)), etat === 'acceptée', `la chaîne ${liste}`);
});
Then(/^le défi « (.+) » de l'atelier part de « (.+) », vise ([\d,  ]+) joules d'énergie « (.+) », et notre chaîne est « (.+) »$/, function (titre, source, but, vers, liste) {
  const d = defi(titre);
  egal([A.SOURCES[d.source].t, FORMES.find((f) => f.id === d.vers).nom, d.solution.map((id) => A.CONV.find((c) => c.id === id).t.split(' (')[0]).join(' → ')], [source, vers, liste], `le défi ${titre}`);
  memeArrondi(d.but, but, 'le but');
  verifier(A.valide(A.SOURCES[d.source].f, d.solution, d.vers), 'notre chaîne n\'est pas acceptée');
  for (const id of d.doit || []) verifier(d.solution.includes(id), `notre chaîne ne passe pas par ${id}`);
});
Then(/^pour le défi « (.+) », la chaîne « (.+) » demande ([\d,  ]+) joules au départ$/, function (titre, liste, x) {
  memeArrondi(A.besoin(defi(titre).but, idsAtelier(liste)), x, 'le départ');
});
Then(/^le défi « (.+) » impose de passer par « (.+) »$/, function (titre, nom) { egal(defi(titre).doit || [], [idConv(nom)], 'le passage imposé'); });
Then(/^le défi « (.+) » n'impose aucun convertisseur$/, function (titre) { egal(defi(titre).doit || [], [], 'le passage imposé'); });
/** Le livre « Rien ne se perd, tout se transforme » : sa propre liste de convertisseurs (elle n'est pas exportée : on la lit par chaineValide) */
const CONV_T = { 'panneau solaire': 'panneau', lampe: 'lampe', moteur: 'moteur', 'dynamo de vélo': 'dynamo', 'batterie (charger)': 'charge', 'batterie (utiliser)': 'decharge', 'feu de bois': 'feu', 'treuil qui monte un seau': 'treuil', 'eau qui tombe sur une roue': 'chute' };
Then(/^dans « Rien ne se perd », la chaîne « (.+) » de l'énergie « (.+) » à l'énergie « (.+) » (marche|ne marche pas)$/, function (liste, de, vers, etat) {
  const ids = liste === 'rien' ? [] : liste.split(' → ').map((n) => { if (!CONV_T[n]) throw new Error(`pas de convertisseur « ${n} »`); return CONV_T[n]; });
  egal(T.chaineValide(ids, FORME(de), FORME(vers)), etat === 'marche', `la chaîne ${liste}`);
});
Given("les calculs du rayon de l'énergie", function () { this.v.res = null; });
