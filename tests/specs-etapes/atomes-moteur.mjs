// Étapes « moteur » du rayon Atomes (sans navigateur) : rayons/atomes/atome/calculs.js et lumiere/calculs.js.
import { When, Then, Given } from '@cucumber/cucumber';
import { verifier, egal } from './monde.mjs';
import * as A from '../../rayons/atomes/atome/calculs.js';
import * as L from '../../rayons/atomes/lumiere/calculs.js';

// Les noms affichés dans les livres → numéro (nombre de protons)
const Z = { 'hydrogène': 1, 'hélium': 2, carbone: 6, azote: 7, 'oxygène': 8, 'néon': 10, sodium: 11, chlore: 17, fer: 26, 'technétium': 43 };
const z = (nom) => { verifier(Z[nom], `atome inconnu des étapes : « ${nom} »`); return Z[nom]; };
const nombre = (t) => Number(String(t).replace(',', '.'));

When(/^je range les électrons de l'atome « (.+) »$/, function (nom) { this.v.zAtome = z(nom); });
Then(/^ses couches sont « (.+) »$/, function (t) { egal(A.couches(this.v.zAtome).join(', '), t, 'les couches'); });
Then(/^il a (\d+ mains?|aucune main \(il préfère donner\)) pour se lier$/, function (t) {
  const m = A.mains(this.v.zAtome);
  if (t.startsWith('aucune')) egal(m, null, 'les mains'); else egal(m, parseInt(t, 10), 'les mains');
});
Then(/^un atome de (\d+) protons et (\d+) électrons est « (.+) »$/, function (p, e, nom) { egal(A.nomCharge(p, e), nom, 'la charge'); });

const niveau = (nom) => { const n = A.NIVEAUX.find((x) => x.nom === nom); verifier(n, `pas de niveau « ${nom} » (${A.NIVEAUX.map((x) => x.nom).join(' | ')})`); return n; };
When(/^je cherche comment relier les atomes du niveau « (.+) »$/, function (nom) {
  this.v.niveau = niveau(nom);
  this.v.liens = A.resoudre(this.v.niveau.atomes);
  verifier(this.v.liens, `aucune solution pour « ${nom} »`);
});
Then(/^la solution utilise (\d+) paires? partagées? et tous les atomes sont reliés$/, function (n) {
  egal(this.v.liens.reduce((s, l) => s + l.n, 0), n, 'paires partagées');
  const e = A.etatJeu(this.v.niveau.atomes, this.v.liens);
  verifier(e.fini && e.relie && e.libres.every((x) => x === 0), `le niveau n'est pas fini : ${JSON.stringify(e)}`);
  egal(A.totalMains(this.v.niveau.atomes), 2 * n, 'total des mains (deux par paire)');
});
Then(/^la molécule obtenue s'écrit « (.+) »$/, function (f) { egal(this.v.niveau.formule, f, 'la formule'); });
Given(/^les atomes du niveau « L'eau » avec l'oxygène déjà relié au premier hydrogène$/, function () {
  this.v.niveau = niveau("L'eau");
  this.v.liens = A.lier([], 0, 1);
});
Then("je peux encore relier l'oxygène au deuxième hydrogène", function () { verifier(A.peutLier(this.v.niveau.atomes, this.v.liens, 0, 2), 'le lien oxygène–2e hydrogène est refusé'); });
Then("je ne peux plus relier l'oxygène au premier hydrogène", function () { verifier(!A.peutLier(this.v.niveau.atomes, this.v.liens, 0, 1), 'un 2e lien avec le même hydrogène est accepté'); });
Then(/^le niveau n'est pas fini : il reste (\d+) main libre à l'oxygène$/, function (n) {
  const e = A.etatJeu(this.v.niveau.atomes, this.v.liens);
  verifier(!e.fini, 'le niveau est déjà fini');
  egal(e.libres[0], n, "mains libres de l'oxygène");
});

const AVIS = {
  'comme dans la nature': (a) => a.avis === 'nature',
  'un peu trop de neutrons': (a) => a.avis === 'un-peu' && a.sens === 'trop',
  'un peu trop peu de neutrons': (a) => a.avis === 'un-peu' && a.sens === 'peu',
  'bien trop de neutrons': (a) => a.avis === 'bien' && a.sens === 'trop',
  'aucun noyau stable pour cet élément': (a) => a.avis === 'aucun',
};
Then(/^pour le noyau de « (.+) » avec (\d+) neutrons, l'avis est « (.+) »$/, function (nom, n, avis) {
  verifier(AVIS[avis], `avis inconnu des étapes : « ${avis} »`);
  const a = A.avisNeutrons(z(nom), n);
  verifier(AVIS[avis](a), `l'avis du moteur est ${JSON.stringify(a)}, attendu « ${avis} »`);
});
When(/^j'estime (\d+) neutrons pour le noyau de « (.+) »$/, function (n, nom) { this.v.zAtome = z(nom); this.v.jugement = A.jugerHypothese(z(nom), n); });
Then(/^les noyaux stables du fer ont « (.+) » neutrons$/, function (t) { egal(this.v.jugement.vrais.join(', '), t, 'les neutrons stables'); });
Then(/^mon estimation est à (\d+) neutrons du plus proche, ce qui compte comme tout près$/, function (n) {
  egal(this.v.jugement.ecart, n, "l'écart");
  verifier(this.v.jugement.pres && !this.v.jugement.juste, `jugement inattendu : ${JSON.stringify(this.v.jugement)}`);
});
Then(/^la règle qui marche le mieux ici est « (.+) »$/, function (nom) { egal(A.REGLES[this.v.jugement.meilleure].nom, nom, 'la meilleure règle'); });

Then(/^la fenêtre de zoom n° (\d+) mesure « (.+) »$/, function (k, t) { egal(A.nomLargeur(A.ZOOM_MIN - k), t, 'la largeur de la fenêtre'); egal(A.grossissement(A.ZOOM_MIN - k), 10 ** k, 'le grossissement'); });
Then(/^la fenêtre de zoom n° (\d+) est remplie par « (.+) »$/, function (k, nom) {
  const c = A.choseDeLaFenetre(A.ZOOM_MIN - k);
  egal(c && c.nom, nom, 'ce qui remplit la fenêtre');
});
Then('toutes les tailles dessinées restent dans la fourchette de leur source', function () { verifier(A.dessinsDansLesSources(), 'une taille dessinée sort de sa fourchette'); });
Then(/^le noyau d'un atome grand comme un terrain de 100 m mesurerait entre ([\d,]+) et ([\d,]+) mm$/, function (a, b) {
  egal(A.TERRAIN, 100, 'le terrain');
  const n = A.noyauSiTerrain();
  verifier(n.min >= nombre(a) && n.max <= nombre(b) && n.min < n.max, `le noyau mesurerait ${n.min.toFixed(2)} à ${n.max.toFixed(2)} mm`);
});

Then(/^un grain de lumière de (\d+) nm porte environ ([\d,]+) eV$/, function (nm, ev) { egal(L.energieEV(nm).toFixed(2), nombre(ev).toFixed(2), "l'énergie"); });
Then(/^l'air diffuse la lumière de (\d+) nm environ ([\d,]+) fois plus que le rouge de 700 nm$/, function (nm, f) { egal(L.diffusion(nm).toFixed(1), nombre(f).toFixed(1), 'la diffusion'); egal(L.diffusion(700), 1, 'la référence'); });
const parNom = (table, nom, quoi) => { const x = Object.values(table).find((o) => o.nom === nom); verifier(x, `${quoi} inconnu(e) : « ${nom} »`); return x; };
Then(/^sous la lampe « (.+) », « (.+) » paraît « (.+) »$/, function (lampe, objet, couleur) {
  egal(L.nomCouleur(L.sousLampe(parNom(L.LAMPES, lampe, 'lampe').rgb, parNom(L.OBJETS, objet, 'objet').renvoie)), couleur, 'la couleur vue');
});
Then(/^les lumières « (.+) » et « (.+) » ensemble donnent « (.+) »$/, function (a, b, c) {
  egal(L.nomCouleur(L.ajouterLumieres(parNom(L.LAMPES, a, 'lampe').rgb, parNom(L.LAMPES, b, 'lampe').rgb)), c, 'le mélange de lumières');
});
Then(/^les peintures « (.+) » et « (.+) » mélangées donnent « (.+) »$/, function (a, b, c) {
  egal(L.nomCouleur(L.melangerPeintures(parNom(L.PEINTURES, a, 'peinture').renvoie, parNom(L.PEINTURES, b, 'peinture').renvoie)), c, 'le mélange de peintures');
});
Then(/^les trois lumières rouge, verte et bleue ensemble donnent « (.+) »$/, function (c) {
  egal(L.nomCouleur(L.ajouterLumieres(L.LAMPES.rouge.rgb, L.LAMPES.verte.rgb, L.LAMPES.bleue.rgb)), c, 'les trois lumières');
});
Then(/^les trois peintures cyan, magenta et jaune mélangées donnent « (.+) »$/, function (c) {
  egal(L.nomCouleur(L.melangerPeintures(L.PEINTURES.cyan.renvoie, L.PEINTURES.magenta.renvoie, L.PEINTURES.jaune.renvoie)), c, 'les trois peintures');
});
