// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des planches « 👁️ Sentir » et « 🤖 Le cerveau du robot » du rayon des robots (specs/robots/**),
// hors « Programmer avec des blocs ». Les règles interrogent les modules purs rayons/robots/cerveau/*.js
// (robot.js : le simulateur ; cerveaux.js : le suiveur de ligne ; bras.js ; interprete.js + missions.js : l'atelier)
// et les calculs exportés par les livres. Les étapes d'écran font de vrais gestes et relisent l'écran.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, net } from './monde.mjs';
import { jusqua } from './robots-commun.mjs';

const R = await imp('rayons/robots/cerveau/robot.js');
const CV = await imp('rayons/robots/cerveau/cerveaux.js');
const B = await imp('rayons/robots/cerveau/bras.js');
const I = await imp('rayons/robots/cerveau/interprete.js');
const M = await imp('rayons/robots/cerveau/missions.js');
const LU = await imp('rayons/robots/livres/ultrason.js');
const LC = await imp('rayons/robots/livres/capteurs.js');
const LR = await imp('rayons/robots/livres/roues-pattes.js');
const LT = await imp('rayons/robots/livres/capteurs-tablette.js');
const LS = await imp('rayons/robots/livres/sentir-decider-agir.js');

const nb = (t) => Number(String(t).replace(/\s/g, '').replace(',', '.').replace('−', '-'));
const proche = (a, b, quoi, tol = 0.05) => verifier(Math.abs(a - b) <= tol, `${quoi} : le calcul donne ${a}, pas ${b}`);
const VIDE = () => R.creerMonde({ largeur: 1000, hauteur: 1000 });

// =================================================================== Le simulateur (robot.js)
Given(/^un robot du simulateur dont la roue gauche va à ([+−-]?\d+) cm\/s et la droite à ([+−-]?\d+) cm\/s$/, function (g, d) { this.v.roues = [nb(g), nb(d)]; });
Then(/^après (\d+) secondes? il a avancé de ([\d,]+) cm tout droit$/, function (t, d) {
  const p = R.deplacer({ x: 0, y: 0, cap: 0 }, ...this.v.roues, +t);
  proche(p.x, nb(d), 'chemin'); proche(p.y, 0, 'écart sur le côté'); proche(p.cap, 0, 'cap');
});
Then(/^il tourne vers la (gauche|droite)$/, function (cote) {
  const p = R.deplacer({ x: 0, y: 0, cap: 0 }, ...this.v.roues, 1);
  verifier(cote === 'gauche' ? p.cap > 0 : p.cap < 0, `son cap après 1 s est ${p.cap}`);
});
Then('il tourne sur place, sans avancer', function () {
  const p = R.deplacer({ x: 0, y: 0, cap: 0 }, ...this.v.roues, 1);
  proche(Math.hypot(p.x, p.y), 0, 'déplacement du centre', 1e-9); verifier(Math.abs(p.cap) > 0.1, 'il ne tourne pas');
});
Then(/^il suit un cercle de (\d+) cm de rayon$/, function (r) { proche(LR.rayonCercle(...this.v.roues), +r, 'rayon du cercle', 1e-9); });
Then(/^après avoir roulé (\d+) cm tout droit, chaque roue a compté (\d+) crans$/, function (d, n) {
  const r = R.creerRobot({ x: 100, y: 100, cap: 0 }); R.moteurs(r, 20, 20);
  for (let k = 0; k < Math.round(+d / 20 / R.DT); k++) R.pas(r, VIDE());
  const e = R.encodeurs(r);
  verifier(e.gauche === +n && e.droite === +n, `les encodeurs comptent ${e.gauche} et ${e.droite}`);
});
Then(/^le livre des sens calcule (\d+) crans pour un mètre et ([\d,]+) cm pour 40 crans$/, function (n, cm) {
  verifier(LC.CALCULS.metre === +n, `le livre calcule ${LC.CALCULS.metre} crans`); proche(LC.CALCULS.pari, nb(cm), '40 crans');
});
Given(/^un robot du simulateur à (\d+) cm d'un mur, bien en face$/, function (d) {
  this.v.monde = R.creerMonde({ largeur: 400, hauteur: 100, murs: [[50 + R.RAYON + +d, 10, 50 + R.RAYON + +d, 90]] });
  this.v.robot = R.creerRobot({ x: 50, y: 50, cap: 0 }, 9);
});
Then(/^son ultrason, sans bruit, mesure (\d+) cm et l'écho revient en ([\d,]+) ms$/, function (d, ms) {
  const u = R.ultrason(this.v.robot, this.v.monde, { bruite: false });
  proche(u.distance, +d, 'distance', 1e-6); proche(u.temps * 1000, nb(ms), 'temps de l\'écho', 0.005);
});
Then(/^(\d+) mesures de suite ne sont pas toutes pareilles, mais leur moyenne est à moins de ([\d,]+) cm de (\d+) cm$/, function (n, tol, d) {
  const mes = []; for (let k = 0; k < +n; k++) mes.push(R.ultrason(this.v.robot, this.v.monde).distance);
  verifier(new Set(mes).size > 10, 'les mesures sont toutes pareilles');
  proche(mes.reduce((a, b) => a + b, 0) / mes.length, +d, 'moyenne', nb(tol));
});
Then(/^s'il roule à fond, il s'arrête contre le mur et son pare-chocs est touché$/, function () {
  const r = this.v.robot; R.moteurs(r, 30, 30);
  const mur = this.v.monde.murs[0][0];
  for (let k = 0; k < 2000; k++) R.pas(r, this.v.monde);
  proche(r.x, mur - R.RAYON, 'position du robot', 0.7); verifier(r.choc !== null, 'le pare-chocs ne dit rien');
});
Then(/^au-delà de (\d+) cm, l'ultrason n'entend plus d'écho$/, function (d) {
  verifier(R.PORTEE_US === +d, `la portée réglée est ${R.PORTEE_US} cm`);
  const m = R.creerMonde({ largeur: 1000, hauteur: 100, murs: [[900, 10, 900, 90]] });
  const u = R.ultrason(R.creerRobot({ x: 50, y: 50, cap: 0 }), m, { bruite: false });
  verifier(u.distance === null || u.distance === undefined || !Number.isFinite(u.distance), `il mesure ${u.distance}`);
});
Then(/^un écho revenu en ([\d,]+) ms veut dire un obstacle à (\d+) cm$/, function (ms, d) { proche(LU.distanceEcho(nb(ms) / 1000), +d, 'distance', 0.02); });
Then(/^pour un mur à (\d+) cm, l'aller-retour du son dure ([\d,]+) ms$/, function (d, ms) { proche(LU.allerRetour(+d) * 1000, nb(ms), 'aller-retour', 0.0006); });
Then(/^le robot qui freine « à 20 cm » en lisant 10 fois par seconde s'arrête entre (\d+) et (\d+) cm du mur, sans le toucher$/, function (a, b) {
  const m = R.creerMonde({ largeur: 220, hauteur: 100, murs: [[200, 10, 200, 90]] }), r = R.creerRobot({ x: 20, y: 50, cap: 0, periode: 0.1 });
  R.vivre(r, m, LU.cerveauArret(), 10);
  const d = 200 - r.x - R.RAYON;
  verifier(d >= +a && d <= +b, `il s'arrête à ${d.toFixed(1)} cm`); verifier(r.cogne === 0, 'il a touché le mur');
});
Given(/^un ruban noir tout droit et un robot (à cheval dessus|décalé de 2 cm vers la droite)$/, function (ou) {
  const m = R.creerMonde({ largeur: 200, hauteur: 100, rubans: [[[0, 50], [200, 50]]] });
  this.v.ligne = R.ligne(R.creerRobot({ x: 50, y: ou.startsWith('à cheval') ? 50 : 48, cap: 0 }), m);
});
Then(/^son capteur de ligne gauche voit (noir|blanc) et le droit voit (noir|blanc)$/, function (g, d) {
  verifier(this.v.ligne.gauche === g && this.v.ligne.droite === d, `gauche ${this.v.ligne.gauche}, droite ${this.v.ligne.droite}`);
});
Then(/^avec une lampe sur sa gauche, l'œil gauche du robot reçoit plus de lumière que le droit$/, function () {
  const m = R.creerMonde({ largeur: 200, hauteur: 100, lumieres: [{ x: 100, y: 90 }] }); const l = R.lumieres(R.creerRobot({ x: 100, y: 30, cap: 0 }), m);
  verifier(l.gauche > l.droite, `gauche ${l.gauche}, droite ${l.droite}`);
});

// ---- Le suiveur de ligne (cerveaux.js)
Then(/^sur la piste du livre, à (\d+) cm\/s avec un virage « (doux|moyen|très fort) », le suiveur (fait au moins un tour sans sortir|sort de la ligne|tremble sur place sans avancer)$/, function (v, virage, effet) {
  const j = CV.essaiPiste({ vitesse: +v, virage: { doux: 0.5, moyen: 1, 'très fort': 2 }[virage] }, 40);
  const vu = j.perdu ? 'sort de la ligne' : j.tours >= 1 ? 'fait au moins un tour sans sortir' : j.tours < 0.5 ? 'tremble sur place sans avancer' : `fait ${j.tours.toFixed(2)} tour`;
  verifier(vu === effet, `le simulateur dit : ${vu} (${j.tours.toFixed(2)} tour)`);
});
Then('avec un seul capteur, le robot suit le bord du ruban sans le perdre', function () {
  const m = R.creerMonde(CV.PISTE), r = R.creerRobot({ x: 100, y: 18, cap: 0, periode: CV.PERIODE_LIGNE });
  R.vivre(r, m, CV.cerveauUnCapteur({ vitesse: 16 }), 60);
  const j = CV.jugerPiste(r, m); verifier(!j.perdu && j.tours > 0.5, `perdu : ${j.perdu}, tours : ${j.tours}`);
});

// ---- Les véhicules de Braitenberg (robot.js)
const TYPES = { Peureux: 'peur', Fonceur: 'agression', Amoureux: 'amour', Explorateur: 'exploration' };
Given(/^le véhicule « (Peureux|Fonceur|Amoureux|Explorateur) » avec une lampe sur sa gauche$/, function (nom) {
  this.v.type = TYPES[nom];
  this.v.ordre = R.cerveauVehicule(this.v.type)({ lumiere: { gauche: 40, droite: 10 } });
  this.v.loin = R.cerveauVehicule(this.v.type)({ lumiere: { gauche: 4, droite: 1 } });
});
Then(/^ses fils sont (du même côté|croisés) et ils (poussent|freinent)$/, function (fils, effet) {
  const v = R.VEHICULES[this.v.type];
  verifier((v.fils === 'meme') === (fils === 'du même côté') && (v.effet === 'excite') === (effet === 'poussent'), `le simulateur dit : fils ${v.fils}, effet ${v.effet}`);
});
Then(/^il tourne (vers la lampe|loin de la lampe)$/, function (ou) {
  const { vg, vd } = this.v.ordre; // lampe à gauche : il tourne à gauche (vers elle) si la roue droite va plus vite
  verifier(ou === 'vers la lampe' ? vd > vg : vg > vd, `roue gauche ${vg}, roue droite ${vd}`);
});
Then(/^il va plus (vite|lentement) quand la lumière est forte$/, function (comment) {
  const fort = this.v.ordre.vg + this.v.ordre.vd, faible = this.v.loin.vg + this.v.loin.vd;
  verifier(comment === 'vite' ? fort > faible : fort < faible, `lumière forte : ${fort}, faible : ${faible}`);
});
Then(/^lâché devant une lampe, le « (Peureux|Fonceur|Amoureux) » (ne s'en approche jamais à moins de|arrive à moins de) (\d+) cm$/, function (nom, quoi, d) {
  const m = R.creerMonde({ largeur: 200, hauteur: 140, lumieres: [{ x: 140, y: 95 }] });
  const r = R.creerRobot({ x: 40, y: 45, cap: 0.25 }); R.vivre(r, m, R.cerveauVehicule(TYPES[nom], { reflexe: true }), 25);
  const pres = Math.min(...r.trace.map(([x, y]) => Math.hypot(x - 140, y - 95)));
  verifier(quoi.startsWith('ne') ? pres > +d : pres < +d, `au plus près : ${pres.toFixed(1)} cm`);
});

// ---- Le thermostat (sentir-decider-agir.js)
Then(/^le thermostat réglé sur (\d+) °C amène la pièce de (\d+) °C à ([\d,]+) °C en une heure$/, function (c, dep, fin) {
  verifier(LS.PIECE.consigne === +c && LS.PIECE.depart === +dep, `le livre part de ${LS.PIECE.depart} °C et vise ${LS.PIECE.consigne} °C`);
  let T = LS.PIECE.depart;
  for (let k = 0; k < 60 / LS.CYCLE_THERMO; k++) { const on = T < LS.PIECE.consigne; for (let i = 0; i < LS.CYCLE_THERMO; i++) T = LS.minute(T, on); }
  proche(T, nb(fin), 'température après une heure', 0.05);
});
Then(/^sans chauffage, la pièce refroidit vers les (\d+) °C du dehors$/, function (d) {
  verifier(LS.PIECE.dehors === +d, `dehors : ${LS.PIECE.dehors} °C`);
  let T = LS.PIECE.depart; for (let i = 0; i < 600; i++) T = LS.minute(T, false);
  proche(T, +d, 'température sans chauffage', 0.1);
});

// ---- La tablette (capteurs-tablette.js)
Then(/^la balle lancée quitte la main à ([\d,]+) m\/s et vole ([\d,]+) s$/, function (v, d) { proche(LT.VOL.v, nb(v), 'vitesse', 1e-9); proche(LT.VOL.duree, nb(d), 'durée du vol', 0.005); });

// ---- Le bras (bras.js)
Then(/^avec l'épaule à (-?\d+)° et le coude à (-?\d+)°, la main est à ([\d,−-]+) cm devant et ([\d,−-]+) cm de haut$/, function (e, c, x, y) {
  const p = B.direct(+e, +c).main; proche(p[0], nb(x), 'devant'); proche(p[1], nb(y), 'hauteur');
});
Then(/^pour mettre la main à (-?\d+) cm devant et (-?\d+) cm de haut, le calcul propose « coude en haut » \(épaule ([\d,]+)°, coude (-?\d+)°\) et « coude en bas » \(épaule ([\d,]+)°, coude (-?\d+)°\)$/, function (x, y, eh, ch, eb, cb) {
  const s = B.inverse(+x, +y);
  proche(s.haut.epaule, nb(eh), 'épaule (coude en haut)'); proche(s.haut.coude, +ch, 'coude (en haut)');
  proche(s.bas.epaule, nb(eb), 'épaule (coude en bas)'); proche(s.bas.coude, +cb, 'coude (en bas)');
  for (const k of ['haut', 'bas']) { const p = B.direct(s[k].epaule, s[k].coude).main; proche(Math.hypot(p[0] - +x, p[1] - +y), 0, `la solution « ${k} » revient au point`, 1e-9); }
});
Then(/^le point à (-?\d+) cm devant et (-?\d+) cm de haut est (trop loin|trop près|à portée) du bras$/, function (x, y, quoi) {
  const r = B.portee(+x, +y);
  verifier(r === { 'trop loin': 'loin', 'trop près': 'pres', 'à portée': 'ok' }[quoi], `le calcul dit « ${r} »`);
});
Then(/^une balle lâchée à ([\d,−-]+) cm tombe (dans le gobelet|sur la table)$/, function (x, ou) {
  const r = B.tombe(nb(x)); verifier(r === (ou === 'dans le gobelet' ? 'gobelet' : 'table'), `elle tombe : ${r}`);
});

// ---- L'atelier (interprete.js + missions.js)
function jouer(json, m) {
  const ex = I.preparer(json, R.creerMonde(m.monde), m.depart, { dureeMax: m.duree });
  let v = null; while (!v) { ex.pas(); v = m.juger(ex); if (!v && ex.fini) v = m.juger(ex) || { ok: false, texte: '' }; }
  return v;
}
const missionNommee = (titre) => { const m = M.MISSIONS.find((x) => net(x.titre) === net(titre)); if (!m) throw new Error(`pas de mission « ${titre} » (${M.MISSIONS.map((x) => x.titre).join(' | ')})`); return m; };
Then(/^le programme d'exemple de la mission « (.+) » réussit : « (.+) »$/, function (titre, texte) {
  const v = jouer(missionNommee(titre).exemple(), missionNommee(titre));
  verifier(v.ok, `l'exemple échoue : ${v.texte}`); verifier(net(v.texte) === net(texte), `le verdict est « ${v.texte} »`);
});
Then(/^un programme vide ne réussit pas la mission « (.+) » : « (.+) »$/, function (titre, texte) {
  const v = jouer(M.programme(), missionNommee(titre));
  verifier(!v.ok, 'le programme vide réussit'); verifier(net(v.texte) === net(texte), `le verdict est « ${v.texte} »`);
});
Then(/^l'atelier propose (\d+) missions$/, function (n) { verifier(M.MISSIONS.length === +n, `il y en a ${M.MISSIONS.length}`); });
const ALLURES = { vite: 'rapide', 'moyennement vite': 'moyen', lentement: 'lent' };
Given(/^le programme « avancer (vite|moyennement vite|lentement), attendre (\d+) secondes? »$/, function (a, s) {
  this.v.prog = M.programme({ type: 'r_avancer', fields: { ALLURE: ALLURES[a] } }, { type: 'r_attendre', fields: { DUREE: String(s) } });
});
Given(/^le programme « avancer vite » sans bloc « attendre »$/, function () { this.v.prog = M.programme({ type: 'r_avancer', fields: { ALLURE: 'rapide' } }); });
Given(/^le programme « tourner à gauche sur place, attendre 1 seconde »$/, function () {
  this.v.prog = M.programme({ type: 'r_tourner', fields: { SENS: 'gauche', FACON: 'place' } }, { type: 'r_attendre', fields: { DUREE: '1' } });
});
Given('un bloc « avancer » posé sans le bloc « Quand je lance le programme »', function () { this.v.prog = { blocks: { blocks: [{ type: 'r_avancer' }] } }; });
When("l'interprète de l'atelier l'exécute jusqu'au bout", function () {
  this.v.ex = I.preparer(this.v.prog, VIDE(), { x: 100, y: 500, cap: 0 });
  if (!this.v.ex.fini) this.v.ex.jusquAuBout();
});
Then(/^le robot a avancé de (\d+) cm$/, function (d) { proche(this.v.ex.robot.x - 100, +d, 'chemin', 1e-6); });
Then(/^le robot a fait un quart de tour vers la gauche$/, function () { proche(this.v.ex.robot.cap, Math.PI / 2, 'cap', 1e-9); });
Then("rien ne s'exécute : il manque le départ", function () { verifier(this.v.ex.fini && this.v.ex.raison === 'sans-depart', `raison : ${this.v.ex.raison}`); });

// =================================================================== Gestes à l'écran
// ---- Les jauges du labo (texte lu à l'écran) : attendre qu'un nombre affiché passe un seuil
Then(/^la jauge « (.+) » de l'appli (dépasse|reste sous|arrive à) ([\d,]+)(?: .+)?$/, { timeout: 60000 }, async function (nom, comment, seuil) {
  const p = await this.p(); const s = nb(seuil);
  const lire = async () => {
    const t = net(await p.locator('.page-droite .appli').innerText());
    const i = t.indexOf(net(nom)); if (i < 0) return null;
    const m = /(-?[\d\s]+(?:,\d+)?)/.exec(t.slice(i + net(nom).length)); return m ? nb(m[1]) : null;
  };
  if (comment === 'reste sous') { await p.waitForTimeout(3000); const x = await lire(); verifier(x !== null && x < s, `la jauge « ${nom} » affiche ${x}`); return; }
  await jusqua(lire, (x) => x !== null && (comment === 'dépasse' ? x > s : Math.abs(x - s) < 1e-9), (x) => `la jauge « ${nom} » affiche ${x}`, 45000);
});
// ---- Toucher le terrain du labo, ou le dessin du bras, à un endroit donné (en cm du dessin)
async function toucherSvg(p, sel, x, y, inverserY) {
  const pt = await p.locator(sel).first().evaluate((svg, { x, y, inverserY }) => {
    const vb = svg.viewBox.baseVal; const m = svg.getScreenCTM();
    const q = svg.createSVGPoint(); q.x = x; q.y = inverserY === 'bras' ? -y : inverserY === 'terrain' ? vb.y + vb.height - (y - vb.y) : y;
    const r = q.matrixTransform(m); return { x: r.x, y: r.y };
  }, { x, y, inverserY });
  await p.mouse.click(pt.x, pt.y);
  await p.waitForTimeout(250);
}
When(/^je touche le dessin du bras à ([\d,−-]+) cm devant et ([\d,−-]+) cm de haut$/, async function (x, y) {
  const p = await this.p();
  await p.locator('.appli svg.br-scene').first().scrollIntoViewIfNeeded();
  await toucherSvg(p, '.appli svg.br-scene', nb(x), nb(y), 'bras');
});
// ---- Les rangées de vitesses des deux roues (roues-pattes)
When(/^je choisis ([+−-]?\d+) pour la roue (gauche|droite)$/, async function (v, cote) {
  const p = await this.p();
  const b = p.locator(`.appli .choix-rob[data-cote="${cote === 'gauche' ? 'vg' : 'vd'}"] button[data-v="${nb(v)}"]`).first();
  verifier(await b.count(), `pas de vitesse ${v} pour la roue ${cote}`);
  await b.click();
  await jusqua(() => b.evaluate((n) => n.classList.contains('actif')), (ok) => ok, () => `la vitesse ${v} n'est pas marquée choisie`);
});
// ---- La prédiction 🔮 de l'atelier, et son verdict
When(/^je prédis « (.+) » avant le lancement$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.appli button:visible', { hasText: t }).first();
  await b.waitFor({ timeout: 10000 });
  await b.click();
});
Then(/^l'atelier me demande « (.+) »$/, async function (t) {
  const p = await this.p();
  await jusqua(() => p.locator('.page-droite .appli').innerText(), (x) => net(x).includes(net(t)), (x) => `l'atelier ne demande pas « ${t} » : « ${net(x).slice(0, 300)} »`);
});
Then(/^le verdict de l'atelier dit « (.+) »$/, { timeout: 90000 }, async function (t) {
  const p = await this.p();
  await jusqua(() => p.locator('.appli .at-verdict').first().innerText(), (x) => net(x).includes(net(t)), (x) => `le verdict dit : « ${net(x)} »`, 75000);
});

// ---- « Qui est qui ? » : quatre véhicules tirés au hasard ; on répond toujours la même carte et on note les explications
When(/^je réponds « (Peureux|Fonceur|Amoureux|Explorateur) » aux quatre véhicules mystères$/, { timeout: 60000 }, async function (nom) {
  const p = await this.p();
  this.v.mysteres = {};
  for (let k = 0; k < 4; k++) {
    const h = p.locator('.appli .hypothese:visible').first();
    await h.locator('.hyp-carte', { hasText: nom }).first().click();
    const c = net(await jusqua(() => h.locator('.hyp-comparaison').first().innerText().catch(() => ''), (t) => net(t).length > 10, () => 'pas de comparaison'));
    const m = /C'était : (\S+)\./.exec(c);
    const lequel = m ? m[1] : (c.includes("C'est bien ce qui se passe") ? nom : null);
    if (!lequel) throw new Error(`comparaison illisible : « ${c} »`);
    this.v.mysteres[lequel] = c;
    await p.locator('.appli .suivant-rob').first().click();
    await p.waitForTimeout(250);
  }
  verifier(Object.keys(this.v.mysteres).length === 4, `véhicules vus : ${Object.keys(this.v.mysteres).join(', ')}`);
});
Then(/^l'explication du véhicule mystère « (Peureux|Fonceur|Amoureux|Explorateur) » était « (.+) »$/, function (nom, t) {
  const c = this.v.mysteres[nom];
  verifier(c && c.includes(net(t)), `pour le ${nom}, l'écran disait : « ${c} »`);
});
