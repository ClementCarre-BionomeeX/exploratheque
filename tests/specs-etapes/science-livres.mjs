// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs des livres du rayon « Faire de la science » (specs/science/**), hors machines mystères
// (science-machines.mjs). Les règles se vérifient dans Node sur les moteurs purs, lus sans les modifier :
// rayons/science/methode/jardin.js, correlation.js, carnet-modele.js ; rayons/science/modeles/calculs.js ;
// rayons/science/utile/calculs.js. Les gestes à l'écran passent par les étapes communes de vivant-commun.mjs.
import { When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { imp, verifier, egal, net, RACINE } from './monde.mjs';
import { lit, ESPECES } from './vivant-commun.mjs';

const J = await imp('rayons/science/methode/jardin.js');
const K = await imp('rayons/science/methode/correlation.js');
const CM = await imp('rayons/science/methode/carnet-modele.js');
const C = await imp('rayons/science/modeles/calculs.js');
const U = await imp('rayons/science/utile/calculs.js');

const nb = (t) => Number(String(t).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').replace('−', '-'));
const pres = (obtenu, voulu, marge, quoi) => verifier(Math.abs(obtenu - voulu) <= marge, `${quoi} : ${obtenu}, on attendait ${voulu} (à ${marge} près)`);
const sansBalises = (h) => net(String(h).replace(/<[^>]+>/g, ''));

// ------------------------------------------------------------------------------------------------
//  Une expérience honnête : le juge des expériences (jardin.js)
// ------------------------------------------------------------------------------------------------
const REPARTITION = Object.fromEntries(Object.entries(J.REPARTITIONS).map(([k, t]) => [t, k]));
When(/^le juge des expériences examine : témoin « (oui|non) », « (\d+) » plantes, engrais donné « (.+) », eau en plus « (oui|non) », mesureur qui sait « (oui|non) »$/, function (temoin, n, rep, eau, sait) {
  verifier(rep in REPARTITION, `pas de façon de donner l'engrais « ${rep} » (${Object.keys(REPARTITION).join(' | ')})`);
  verifier(J.NOMBRES.includes(+n), `le jeu ne propose pas ${n} plantes (${J.NOMBRES.join(', ')})`);
  this.defauts = J.defauts({ temoin: temoin === 'oui', n: +n, repartition: REPARTITION[rep], eauEnPlus: eau === 'oui', aveugle: sait === 'non' });
});
Then(/^le juge fait (\d+) reproches?$/, function (n) { egal(this.defauts.length, +n, `les reproches du juge (${this.defauts.map((d) => sansBalises(d.texte).slice(0, 40)).join(' | ')})`); });
Then(/^un des reproches du juge dit « (.+) »$/, function (t) {
  verifier(this.defauts.some((d) => sansBalises(d.texte).includes(net(t))), `aucun reproche ne dit « ${t} » : ${this.defauts.map((d) => sansBalises(d.texte)).join(' | ')}`);
});
Then(/^le premier reproche du juge dit « (.+) »$/, function (t) {
  verifier(this.defauts.length && sansBalises(this.defauts[0].texte).includes(net(t)), `le premier reproche est : ${sansBalises(this.defauts[0]?.texte)}`);
});
Then(/^le tremblement du hasard calculé pour (\d+) plantes va jusqu'à ±([\d,]+) cm$/, function (n, v) { pres(J.tremblement(+n), nb(v), 0.005, `le tremblement pour ${n} plantes`); });
const CONCLUSIONS = { "l'engrais fait pousser plus": 'oui', 'on ne voit pas de différence': 'rien', "l'engrais fait pousser moins": 'moins' };
Then(/^avec (\d+) plantes, un écart de ([−\-\d,]+) cm entre les deux groupes permet de conclure « (.+) »$/, function (n, e, c) {
  verifier(c in CONCLUSIONS, `conclusion inconnue « ${c} »`);
  egal(J.conclusion(nb(e), +n), CONCLUSIONS[c], `la conclusion pour un écart de ${e} cm avec ${n} plantes`);
});
Then(/^dans la simulation, l'engrais « (.+) » ajoute en secret ([\d,]+) cm aux plantes$/, function (nom, v) {
  const e = Object.values(J.ENGRAIS).find((x) => x.nom === nom);
  verifier(e, `pas d'engrais « ${nom} » (${Object.values(J.ENGRAIS).map((x) => x.nom).join(' | ')})`);
  egal(e.effet, nb(v), `l'effet caché de ${nom}`);
});
Then(/^la même expérience honnête, relancée avec le même tirage, redonne exactement le même écart$/, function () {
  const a = J.experience(J.REGLAGES_HONNETES, 7, { effet: 0 }).ecart, b = J.experience(J.REGLAGES_HONNETES, 7, { effet: 0 }).ecart;
  egal(a, b, "l'écart de deux expériences au même tirage");
});
/** Sur 100 expériences avec un engrais qui ne fait rien : combien « ont l'air de marcher » (écart au-delà du tremblement, vers le haut) */
function airDeMarcher(reglages) {
  const limite = J.tremblement(reglages.n);
  return J.repeter(reglages, 100, 7, { effet: 0 }).filter((e) => e > limite).length;
}
Then(/^sur 100 expériences où un engrais sans effet va aux plantes près de la fenêtre, il a l'air de marcher plus de (\d+) fois$/, function (n) {
  const k = airDeMarcher({ ...J.REGLAGES_HONNETES, repartition: 'fenetre' });
  verifier(k > +n, `l'engrais sans effet a l'air de marcher ${k} fois sur 100 près de la fenêtre`);
});
Then(/^sur 100 expériences honnêtes avec le même engrais sans effet, il a l'air de marcher moins de (\d+) fois$/, function (n) {
  const k = airDeMarcher(J.REGLAGES_HONNETES);
  verifier(k < +n, `l'engrais sans effet a l'air de marcher ${k} fois sur 100 en expérience honnête`);
});

// ------------------------------------------------------------------------------------------------
//  Ensemble ne veut pas dire « à cause de » (correlation.js)
// ------------------------------------------------------------------------------------------------
const liste = (t) => t.split(/\s*,\s*/).map(nb);
Then(/^la force du lien entre les séries « (.+) » et « (.+) » vaut (−?\d+) %$/, function (a, b, v) { pres(Math.round(K.lien(liste(a), liste(b)) * 100), nb(v), 0, 'la force du lien'); });
Then(/^la ville inventée compte (\d+) semaines, et le lien entre glaces et coups de soleil y vaut (\d+) %$/, function (n, v) {
  const s = K.ville();
  egal(s.length, +n, 'les semaines de la ville');
  egal(Math.round(K.lien(s.map((x) => x.glaces), s.map((x) => x.soleil)) * 100), +v, 'le lien glaces / coups de soleil');
});
Then(/^parmi les seules semaines de (\d+) à (\d+) °C, ce lien tombe à moins de (\d+) % \(en valeur absolue\)$/, function (a, b, v) {
  egal(K.TRANCHE.join('-'), `${a}-${b}`, 'la tranche « à température égale »');
  const s = K.ville().filter((x) => x.temp >= +a && x.temp <= +b);
  const l = Math.abs(K.lien(s.map((x) => x.glaces), s.map((x) => x.soleil)) * 100);
  verifier(l < +v, `le lien à température égale vaut ${l.toFixed(1)} % sur ${s.length} semaines`);
});
Then(/^l'expérience du marchand fermé tire au sort (\d+) semaines parmi les (\d+) semaines chaudes$/, function (f, c) {
  const x = K.fermerGlacier();
  egal(x.fermees.length, +f, 'les semaines fermées'); egal(x.nbChaudes, +c, 'les semaines chaudes');
});
Then(/^marchand fermé ou ouvert, les coups de soleil des semaines chaudes diffèrent de moins de (\d+) par semaine$/, function (n) {
  const x = K.fermerGlacier();
  verifier(Math.abs(x.soleilFerme - x.soleilOuvert) < +n, `fermé : ${x.soleilFerme}, ouvert : ${x.soleilOuvert}`);
});
Then(/^les (\d+) enfants inventés ont un lien pieds-lecture de (\d+) %, mais de (\d+) % seulement chez les (\d+) ans$/, function (n, tous, un, age) {
  const e = K.enfants();
  egal(e.length, +n, 'les enfants');
  const l = (t) => Math.round(K.lien(t.map((x) => x.pied), t.map((x) => x.lecture)) * 100);
  egal(l(e), +tous, 'le lien pour tous les enfants');
  egal(l(e.filter((x) => x.age === +age)), +un, `le lien chez les ${age} ans`);
});
Then(/^parmi (\d+) courbes il y a ([\d\s\u00a0\u202f]+) paires possibles$/, function (n, p) { egal(K.paires(+n), nb(p), 'les paires'); });
Then(/^deux courbes de (\d+) années vont dans le même sens toutes les années par pur hasard une fois sur (\d+)$/, function (a, u) {
  egal(K.ANNEES, +a, 'les années'); egal(K.UNE_SUR, +u, 'une chance sur');
});
Then(/^avec (\d+) courbes, on attend environ ([\d,]+) paires qui vont toujours dans le même sens$/, function (n, v) { pres(K.paires(+n) / K.UNE_SUR, nb(v), 0.05, 'les paires attendues'); });

// ------------------------------------------------------------------------------------------------
//  Mon carnet d'expériences (carnet-modele.js)
// ------------------------------------------------------------------------------------------------
Then(/^un carnet d'expérience a (\d+) parties, (\d+) essais par ligne et (\d+) idées d'expériences toutes prêtes$/, function (s, e, i) {
  egal(CM.SECTIONS.length, +s, 'les parties'); egal(CM.NB_ESSAIS, +e, 'les essais par ligne'); egal(CM.IDEES.length, +i, 'les idées');
});
Then(/^les idées d'expériences du carnet sont : (.+)$/, function (l) { egal(CM.IDEES.map((x) => x.titre).join(' ; '), l.replace(/[«»]/g, '').split(/\s*;\s*/).map(net).join(' ; '), 'les idées'); });
When("le carnet vérifie une expérience toute neuve, sans rien d'écrit", function () { this.points = CM.verifier(CM.nouvelle()); });
When(/^le carnet vérifie une expérience dont la question est « (.+) » et ce qui change « (.+) »$/, function (q, c) {
  this.points = CM.verifier({ ...CM.nouvelle(), question: q, change: c });
});
Then(/^le carnet compte (\d+) points? réussis? sur (\d+)$/, function (k, n) {
  egal(this.points.length, +n, 'les points vérifiés'); egal(this.points.filter((p) => p.ok).length, +k, 'les points réussis');
});
Then(/^le point « (.+) » du carnet est (réussi|à compléter)$/, function (t, etat) {
  const p = this.points.find((x) => sansBalises(x.texte).includes(net(t)));
  verifier(p, `pas de point « ${t} » : ${this.points.map((x) => sansBalises(x.texte)).join(' | ')}`);
  egal(p.ok, etat === 'réussi', `le point « ${t} » réussi`);
});
Then(/^le carnet lit « (.+) » comme le nombre ([\d,]+)$/, function (t, v) { egal(CM.lireNombre(t), nb(v), `« ${t} » lu`); });
Then(/^le carnet ne lit aucun nombre dans « (.+) »$/, function (t) { egal(CM.lireNombre(t), null, `« ${t} » lu`); });
Then(/^la moyenne des essais « (.+) » vaut ([\d,]+)$/, function (l, v) { pres(CM.moyenneLigne({ essais: l.split(/\s*;\s*/) }), nb(v), 0.005, 'la moyenne de la ligne'); });
Then(/^chacune des (\d+) expériences ratées de « Repère l'erreur » propose 3 explications dont une seule est la bonne$/, function (n) {
  egal(CM.PIEGES.length, +n, 'les expériences ratées');
  for (const p of CM.PIEGES) { egal(p.choix.length, 3, 'les explications'); egal(p.choix.filter(([id]) => id === p.bon).length, 1, 'la bonne explication'); }
});

// ------------------------------------------------------------------------------------------------
//  Mesurer / Tous les modèles sont faux / Quand l'intuition se trompe (modeles/calculs.js)
// ------------------------------------------------------------------------------------------------
Then(/^la moyenne de « (.+) » vaut ([\d,]+) et leur médiane ([\d,]+)$/, function (l, m, d) {
  pres(C.moyenne(liste(l)), nb(m), 0.005, 'la moyenne'); pres(C.mediane(liste(l)), nb(d), 0.005, 'la médiane');
});
Then(/^l'écart typique de « (.+) » vaut ([\d,]+)$/, function (l, v) { pres(C.ecartType(liste(l)), nb(v), 0.005, "l'écart typique"); });
Then(/^le crayon du jeu mesure en vrai ([\d,]+) cm$/, function (v) { egal(C.CRAYON_VRAI, nb(v), 'la vraie longueur du crayon'); });
Then(/^une balle lâchée de (\d+) m met ([\d,]+) s à tomber$/, function (h, v) { egal(C.HAUTEUR, +h, 'la hauteur du jeu'); pres(C.dureeChute(), nb(v), 0.005, 'la durée de chute'); });
Then(/^pour des mesures qui s'étalent de ([\d,]+) s, on garde (\d+) chiffres? après la virgule$/, function (e, n) { egal(C.decimalesUtiles(nb(e)), +n, `les décimales utiles pour ${e} s`); });
Then(/^un pendule de ([\d,]+) m a une période de ([\d,]+) s$/, function (l, v) { pres(C.periode(nb(l)), nb(v), 0.005, `la période pour ${l} m`); });
Then(/^la recette « ×2 » annonce ([\d\s\u00a0\u202f]+) scarabées à la génération (\d+)$/, function (v, g) { egal(C.modeleDouble(+g), nb(v), `la recette ×2 à la génération ${g}`); });
Then(/^la recette « ×2 » annonce plus du double de ce qu'on compte à partir de la génération (\d+)$/, function (g) { egal(C.premiereGrosseErreur(C.comptages(20)), +g, 'la première grosse erreur'); });
Then(/^aucun comptage de la boîte ne dépasse de beaucoup les ([\d\s\u00a0\u202f]+) scarabées qu'elle peut nourrir$/, function (v) {
  egal(C.NOURRITURE, nb(v), 'la nourriture');
  const max = Math.max(...C.comptages(20));
  verifier(max < C.NOURRITURE * 1.2, `le plus grand comptage est ${max}`);
});
Then(/^à pied, (\d+) km à plat prennent (\d+) minutes, et (\d+) km avec (\d+) m de montée (\d+) minutes$/, function (k1, m1, k2, d, m2) {
  pres(C.minutesMarche(+k1, 0), +m1, 0.01, 'le chemin plat'); pres(C.minutesMarche(+k2, +d), +m2, 0.01, 'le chemin qui monte');
});
Then(/^sur la carte du livre, le chemin « (.+) » \((\d+) km, (\d+) m de montée\) prend (\d+) minutes$/, function (nom, km, m, min) {
  const r = Object.values(C.ROUTES).find((x) => x.nom === nom);
  verifier(r, `pas de chemin « ${nom} » (${Object.values(C.ROUTES).map((x) => x.nom).join(' | ')})`);
  egal(r.km, +km, 'les kilomètres'); egal(r.montee, +m, 'la montée');
  pres(C.minutesMarche(r.km, r.montee), +min, 0.5, 'la durée');
});
Then(/^sur 50 haricots différents, la règle droite prédit mieux les jours suivants que le serpent (\d+) fois$/, function (n) {
  let k = 0; for (let g = 1; g <= 50; g++) { const d = C.duel(g); if (d.erreurRegle < d.erreurSerpent) k++; }
  egal(k, +n, 'les victoires de la règle');
});
Then(/^sur (\d+) tirs, l'atome de « (Thomson|Rutherford) » renvoie (aucune particule|au moins une particule) en arrière$/, function (n, m, quoi) {
  const s = C.salveOr(+n, m.toLowerCase());
  verifier(quoi === 'aucune particule' ? s.arriere === 0 : s.arriere > 0, `${s.arriere} particules renvoyées en arrière sur ${n}`);
});
Then(/^la formule de Balmer donne ([\d ,]+) nanomètres pour les barreaux 3, 4, 5 et 6$/, function (l) {
  egal([3, 4, 5, 6].map((n) => Math.round(C.balmer(n))).join(', '), l.split(/\s*,\s*/).map(nb).join(', '), 'les couleurs de Balmer');
});
Then(/^écarter de (\d+) cm une ficelle autour (de la Terre|d'un gobelet) demande ([\d,]+) cm de ficelle en plus$/, function (d, quoi, v) {
  pres(C.ficelleEnPlus(quoi === 'de la Terre' ? 6371000 : 0.04, +d / 100) * 100, nb(v), 0.05, 'la ficelle en plus');
});
Then(/^lâchées de 10 m dans l'air, la boule de fer met ([\d,]+) s et la boule de bois ([\d,]+) s$/, function (a, b) {
  pres(C.chuteAvecAir(C.OBJETS.fer, 10), nb(a), 0.005, 'le fer'); pres(C.chuteAvecAir(C.OBJETS.bois, 10), nb(b), 0.005, 'le bois');
});
Then(/^sur 1 000 scarabées dont 1 sur (\d+) est doré, le détecteur bipe (\d+) fois, dont (\d+) fois pour un vrai doré$/, function (un, bips, dores) {
  const d = C.detecteur(1000, +un);
  egal(d.bips, +bips, 'les bips'); egal(d.bipsDores, +dores, 'les bips de dorés');
});
Then(/^la chance qu'un scarabée qui bipe soit doré est alors inférieure à 1 sur 10$/, function () { const d = C.detecteur(); verifier(d.chance < 0.1, `la chance vaut ${d.chance}`); });
Then(/^les 5 champions de la manche 1 du tournoi font en moyenne moins bien à la manche 2$/, function () {
  const top = C.meilleurs(C.tournoi()).top;
  egal(top.length, 5, 'les champions');
  verifier(C.moyenne(top.map((j) => j.m2)) < C.moyenne(top.map((j) => j.m1)), `manche 1 : ${top.map((j) => j.m1)}, manche 2 : ${top.map((j) => j.m2)}`);
});

// ------------------------------------------------------------------------------------------------
//  Vrai ou utile ? (utile/calculs.js)
// ------------------------------------------------------------------------------------------------
const MODELE = Object.fromEntries(Object.values(U.FAMILLES).flat().map((m) => [m.t, m.id]));
const JUGEMENT = { 'le plus simple qui suffit': 'bon', 'marche mais trop compliqué': 'tropComplique', 'ne suffit pas': 'insuffisant' };
Then(/^le jeu des modèles compte (\d+) tâches, pour (\d+) points au plus$/, function (n, p) { egal(U.TACHES.length, +n, 'les tâches'); egal(U.TACHES.length * U.POINTS.bon, +p, 'les points au plus'); });
Then(/^pour la tâche « (.+) », le modèle « (.+) » est jugé « (.+) » et rapporte (\d+) points?$/, function (t, m, j, pts) {
  const tache = U.TACHES.find((x) => x.t === t);
  verifier(tache, `pas de tâche « ${t} »`); verifier(m in MODELE, `pas de modèle « ${m} » (${Object.keys(MODELE).join(' | ')})`); verifier(j in JUGEMENT, `jugement inconnu « ${j} »`);
  const r = U.juger(tache, MODELE[m]);
  egal(r, JUGEMENT[j], `le jugement de « ${m} » pour « ${t} »`); egal(U.POINTS[r], +pts, 'les points');
});
Then(/^sur (\d+) (m|km) de terrain plat, la Terre ronde fait descendre le sol de ([\d,]+) (mm|m)$/, function (d, u, v, uv) {
  const b = U.bosse(+d * (u === 'km' ? 1000 : 1));
  pres(uv === 'mm' ? b * 1000 : b, nb(v), uv === 'mm' ? 0.0006 : 0.06, 'le creux');
});
Then(/^les yeux à ([\d,]+) m au-dessus de la mer, l'horizon est à ([\d,]+) km$/, function (h, v) { pres(U.horizonKm(nb(h)), nb(v), 0.06, "l'horizon"); });
Then(/^la Terre en boule se trompe de (\d+) km au pôle et de (\d+) km à l'équateur$/, function (p, e) {
  egal(Math.round(U.erreurBoulePoles()), +p, 'au pôle'); egal(Math.round(U.erreurBouleEquateur()), +e, "à l'équateur");
});
Then(/^à (\d+) % de la vitesse de la lumière, le temps du voyageur est ralenti ([\d,]+) fois$/, function (b, v) { pres(U.gamma(+b / 100), nb(v), 0.005, 'le ralentissement'); });
Then(/^à l'arrêt, les deux recettes de Newton et de la relativité donnent le même temps : aucun retard$/, function () { egal(U.gamma(0), 1, 'le ralentissement'); egal(U.retard(0), 0, 'le retard'); });
Then(/^pour une horloge de satellite GPS, la vitesse fait perdre ([\d,]+), la hauteur fait gagner ([\d,]+), en tout ([\d,]+) millionièmes de seconde par jour$/, function (v, h, t) {
  pres(U.gpsEffetVitesse(), nb(v), 0.05, 'la vitesse'); pres(U.gpsEffetHauteur(), nb(h), 0.05, 'la hauteur'); pres(U.gpsTotal(), nb(t), 0.05, 'le total');
});
Then(/^sans correction, (\d+) millionièmes de seconde par jour font une erreur d'environ (\d+) km par jour$/, function (m, k) { egal(Math.round(U.erreurKm(+m * 1e-6)), +k, "l'erreur du GPS"); });

// ------------------------------------------------------------------------------------------------
//  À l'écran : l'aide « ❓ Comment lire » des graphiques de science, les champs à remplir
// ------------------------------------------------------------------------------------------------
When(/^je déplie l'aide « ❓ (.+) » de l'appli$/, async function (nom) {
  const p = await this.p();
  const d = p.locator('.appli details.aide-lire:visible', { has: p.locator('summary', { hasText: nom }) }).first();
  verifier(await d.count(), `pas d'aide « ❓ ${nom} » visible dans l'appli`);
  egal(await d.evaluate((x) => x.open), false, "l'aide déjà dépliée");
  await d.locator('summary').click();
  this.aide = d;
});
Then(/^cette aide explique : « (.+) »$/, async function (t) {
  egal(await this.aide.evaluate((x) => x.open), true, "l'aide dépliée");
  const x = net(await this.aide.innerText());
  verifier(x.includes(net(t)), `l'aide ne dit pas « ${t} » ; on y lit : « ${x.slice(0, 600)} »`);
});
When(/^j'écris « (.+) » dans le (\d+)(?:er|e) champ de l'appli$/, async function (t, k) {
  const p = await this.p();
  const c = p.locator('.page-droite .appli input:visible:not([type=range]):not([type=checkbox]), .page-droite .appli textarea:visible').nth(+k - 1);
  verifier(await c.count(), `pas de ${k}e champ visible dans l'appli`);
  await c.fill(t);
  await c.dispatchEvent('change');
});

// ------------------------------------------------------------------------------------------------
//  Les règles du site, côté données : photos des fiches du vivant, exemples sobres en science
// ------------------------------------------------------------------------------------------------
const LIBRE = /^(CC0|CC BY(-SA)? \d\.\d( [a-z]{2})?|Public domain|Copyrighted free use)$/;
Then(/^les fiches du vivant comptent (\d+) espèces$/, function (n) { egal(ESPECES.length, +n, 'les espèces'); });
Then("chaque espèce des fiches a une photo présente dans le site, avec son auteur", function () {
  const sans = ESPECES.filter((e) => !e.photo || !e.photo.auteur || !fs.existsSync(path.join(RACINE, 'rayons/vivant', e.photo.fichier || 'x'))
    && !fs.existsSync(path.join(RACINE, 'rayons', e.photo.fichier || 'x'))).map((e) => e.nomFr);
  egal(sans.join(', '), '', 'les espèces sans photo ou sans auteur');
});
Then("chaque photo d'espèce a une licence libre et l'adresse de sa page d'origine", function () {
  const mal = ESPECES.filter((e) => !LIBRE.test(e.photo?.licence || '') || !/^https:\/\//.test(e.photo?.url || '')).map((e) => `${e.nomFr} (${e.photo?.licence})`);
  egal(mal.join(', '), '', 'les photos sans licence libre ou sans adresse');
});
Then(/^les fiches donnent en tout (\d+) faits, et chacun cite sa source : un nom et une adresse$/, function (n) {
  const mal = [];
  egal(ESPECES.reduce((a, e) => a + e.faits.length, 0), +n, 'les faits des fiches');
  for (const e of ESPECES) { for (const f of e.faits) if (!f.source?.nom || !/^https?:\/\//.test(f.source?.url || '')) mal.push(`${e.nomFr} : ${f.texte.slice(0, 40)}`); }
  egal(mal.join(' | '), '', 'les faits sans source');
});
Then(/^une seule fiche n'a aucun fait à lire : « (.+) »$/, function (nom) {
  egal(ESPECES.filter((e) => !e.faits.length).map((e) => e.nomFr).join(', '), nom, 'les fiches sans aucun fait');
});
/** Le texte d'un fichier du site, sans ses commentaires de programmeur */
const texteDe = (f) => fs.readFileSync(path.join(RACINE, 'rayons/science', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
const FICHIERS = {
  'Une expérience honnête': ['livres/bonne-experience.js', 'methode/jardin.js', 'methode/jardin-ui.js'],
  'Ensemble ne veut pas dire « à cause de »': ['livres/cause-ou-hasard.js', 'methode/correlation.js', 'methode/correlation-ui.js'],
  "Mon carnet d'expériences": ['livres/carnet.js', 'methode/carnet-modele.js', 'methode/carnet-ui.js'],
  "Mesurer, c'est se tromper un peu": ['livres/mesurer.js'],
  'Tous les modèles sont faux…': ['livres/modeles.js'],
  "Quand l'intuition se trompe": ['livres/intuitions.js'],
  'Vrai ou utile ?': ['livres/vrai-ou-utile.js', 'utile/calculs.js'],
  'Les savants qui avaient tort': ['livres/remise-en-question.js'],
  'Comment être sûr ?': ['livres/etre-sur.js'],
  'La machine mystère': ['livres/boite-noire.js'],
  "L'atelier des machines mystères": ['livres/atelier-machines.js'],
};
function occurrences(titre, mots) {
  verifier(titre in FICHIERS, `pas de livre de science « ${titre} » (${Object.keys(FICHIERS).join(' | ')})`);
  const re = new RegExp(mots.split(/\s*,\s*/).map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
  const vus = [];
  for (const f of FICHIERS[titre]) { const s = texteDe(f); for (const m of s.matchAll(re)) vus.push(net(s.slice(Math.max(0, m.index - 30), m.index + 30))); }
  return vus;
}
Then(/^le livre de science « (.+) » n'emploie aucun de ces mots : (.+)$/, function (titre, mots) {
  const vus = occurrences(titre, mots);
  egal(vus.join(' | '), '', `les mots refusés dans « ${titre} »`);
});
Then(/^le livre de science « (.+) » n'emploie « (.+) » que (\d+) fois, toujours pour une idée éliminée : « (.+) »$/, function (titre, mot, n, exemple) {
  const vus = occurrences(titre, mot);
  egal(vus.length, +n, `les « ${mot} » de « ${titre} » (${vus.join(' | ')})`);
  verifier(vus.every((x) => /idée|rivale|règle|est morte|mortes/.test(x)), `un « ${mot} » ne parle pas d'une idée : ${vus.join(' | ')}`);
  verifier(vus.some((x) => x.includes(net(exemple).slice(0, 25))) || texteDe(FICHIERS[titre][0]).includes(exemple), `« ${exemple} » n'est pas dans le livre`);
});
