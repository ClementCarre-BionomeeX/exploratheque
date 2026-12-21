// Étapes du livre « Programmer avec des blocs » (rayons/robots/livres/programmer-blocs.js) : le petit robot sur sa
// grille (rayons/robots/blocs/bac.js), ses défis et leurs juges (rayons/robots/blocs/defis.js), les mêmes blocs
// dans chaque atelier (rayons/robots/blocs/comparer.js).
// Les programmes s'écrivent dans les .feature comme sur les blocs, un bloc par ligne, l'intérieur d'un bloc en C
// décalé de deux espaces. « est chargé » = posé par l'API de l'atelier ; « je touche » = un vrai clic.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const D = await imp('rayons/robots/blocs/defis.js');
const BAC = await imp('rayons/robots/blocs/bac.js');
const BL = await imp('rayons/robots/blocs/blocs.js');
const { b, prog } = D;
const APP = 'window.livre.app';

const defiDeTitre = (t) => { const d = D.DEFIS.find((x) => x.titre === t); if (!d) throw new Error(`pas de défi « ${t} » (${D.DEFIS.map((x) => x.titre).join(' | ')})`); return d; };
const TEXTE_BLOC = Object.fromEntries(BL.BLOCS.map((x) => [net(x.message0.replace(/%\d/g, '')), x.type]));
const typeDe = (t) => { const x = TEXTE_BLOC[net(t)]; if (!x) throw new Error(`pas de bloc « ${t} » (${Object.keys(TEXTE_BLOC).join(' | ')})`); return x; };

/** « devant il y a un passage » → { SUJET, COND } */
function condition(t) {
  for (const [k, c] of Object.entries(BL.CONDITIONS)) {
    if (!net(t).startsWith(c.texte)) continue;
    const reste = net(t).slice(c.texte.length).trim();
    const o = c.options.find((x) => net(x[0]) === reste);
    if (o) return { SUJET: k, COND: o[1] };
  }
  throw new Error(`condition inconnue : « ${t} »`);
}
/** Le programme écrit comme sur les blocs (une ligne par bloc, deux espaces par niveau) → le format de l'atelier */
export function lireProgramme(texte) {
  const lignes = texte.split('\n').filter((l) => l.trim()).map((l) => ({ n: (l.match(/^ */)[0].length) / 2, t: net(l) }));
  let i = 0;
  function suite(niveau) {
    const l = [];
    while (i < lignes.length && lignes[i].n === niveau && lignes[i].t !== 'sinon') {
      const t = lignes[i].t; i++;
      const dedans = () => (i < lignes.length && lignes[i].n === niveau + 1 ? suite(niveau + 1) : []);
      let m;
      if (t === "🤖 avancer d'une case") l.push(b('b_avancer'));
      else if (t === "⭐ ramasser l'étoile") l.push(b('b_ramasser'));
      else if (t === 'remettre la boîte 📦 à 0') l.push(b('b_zero'));
      else if ((m = /^tourner (.+)$/.exec(t))) { const o = BL.TOURS.find((x) => net(x[0]) === m[1]); verifier(o, `tour inconnu : ${t}`); l.push(b('b_tourner', { SENS: o[1] })); }
      else if ((m = /^ajouter (\S+) à la boîte 📦$/.exec(t))) { const o = BL.AJOUTS.find((x) => x[0] === m[1]); verifier(o, `ajout inconnu : ${t}`); l.push(b('b_ajouter', { N: o[1] })); }
      else if ((m = /^répéter (\d+) fois$/.exec(t))) l.push(b('b_repeter', { N: m[1] }, { FAIRE: dedans() }));
      else if ((m = /^tant que (.+)$/.exec(t))) l.push(b('b_tant_que', condition(m[1]), { FAIRE: dedans() }));
      else if ((m = /^si (.+)$/.exec(t))) {
        const alors = dedans();
        if (i < lignes.length && lignes[i].n === niveau && lignes[i].t === 'sinon') { i++; l.push(b('b_si_sinon', condition(m[1]), { ALORS: alors, SINON: dedans() })); } else l.push(b('b_si', condition(m[1]), { ALORS: alors }));
      } else throw new Error(`bloc inconnu : « ${t} »`);
    }
    return l;
  }
  const blocs = suite(0);
  if (i < lignes.length) throw new Error(`ligne mal rangée : « ${lignes[i].t} »`);
  return prog(...blocs);
}

// ---------------- le moteur ----------------
Given(/^le défi de blocs « (.+) »$/, function (titre) { this.v.defiBlocs = defiDeTitre(titre); this.v.grilleBlocs = this.v.defiBlocs.grille(1); });
Given(/^le défi de blocs « (.+) », sur un couloir de (\d+) cases( sans étoile)?$/, function (titre, n, sans) {
  this.v.defiBlocs = defiDeTitre(titre); this.v.grilleBlocs = D.couloir(+n, { etoile: !sans });
});
When('le robot joue le programme « Montre-moi » de ce défi', function () {
  this.v.progBlocs = this.v.defiBlocs.solution();
  this.v.etatBlocs = BAC.toutDeSuite(this.v.progBlocs, this.v.grilleBlocs);
  this.v.verdictBlocs = D.verdict(this.v.defiBlocs, this.v.etatBlocs, this.v.progBlocs);
});
When(/^le robot joue ce programme :$/, function (texte) {
  this.v.progBlocs = lireProgramme(texte);
  this.v.etatBlocs = BAC.toutDeSuite(this.v.progBlocs, this.v.grilleBlocs);
  this.v.verdictBlocs = D.verdict(this.v.defiBlocs, this.v.etatBlocs, this.v.progBlocs);
});
Then(/^ce programme compte (\d+) blocs, sans 🏁$/, function (n) { egal(BAC.compter(this.v.progBlocs), +n, 'les blocs'); });
Then(/^le juge des blocs (accepte|refuse) et dit « (.+) »$/, function (q, t) {
  egal(this.v.verdictBlocs.ok, q === 'accepte', `le verdict (${this.v.verdictBlocs.texte})`);
  egal(net(this.v.verdictBlocs.texte), net(t), 'la phrase du juge');
});
Then(/^le robot s'est arrêté sur l'erreur « (.+) », au bout de (\d+) pas$/, function (t, n) {
  const e = this.v.etatBlocs;
  verifier(e.erreur, 'pas d\'erreur');
  egal(net(e.erreur.texte), net(t), "l'erreur");
  egal(e.pas, +n, 'les pas');
});
Then(/^le robot a fini sans erreur : (\d+) pas, (\d+) étoiles? ramassées?, la boîte vaut (\d+)$/, function (pas, n, boite) {
  const e = this.v.etatBlocs;
  verifier(!e.erreur, `erreur : ${e.erreur && e.erreur.texte}`);
  egal([e.pas, e.ramassees, e.boite], [+pas, +n, +boite], 'pas, étoiles, boîte');
});
Then(/^le juge montre une autre grille, celle où le programme rate$/, function () { verifier(this.v.verdictBlocs.autre, 'pas de grille montrée'); });
Then(/^le juge des blocs essaie aussi (\d+) autres grilles pour ce défi$/, function (n) { egal(this.v.defiBlocs.essais().length, +n, 'les grilles d\'essai'); });
Then(/^la réserve de ce défi a les familles : (.+)$/, function (t) { egal(this.v.defiBlocs.familles, t.split(/,\s*/), 'les familles'); });

// ---------------- le navigateur ----------------
Given("un hasard du navigateur fixé d'avance, pour retrouver la même grille à chaque fois", async function () {
  // (une suite de nombres toujours la même, à la place de Math.random : la graine de la grille ne change plus)
  await (await this.p()).addInitScript(() => { let x = 20261221; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; });
});
async function toucherReserve(monde, type) {
  const p = await monde.p();
  await p.evaluate(() => document.querySelector('.appli .ab-blocs').scrollIntoView({ block: 'start' }));
  const avant = await p.evaluate(`${APP}.ws.getAllBlocks(false).length`);
  for (let essai = 0; essai < 30; essai++) {
    const r = await p.evaluate(`(() => { const f = ${APP}.ws.getFlyout(); const b = f.getWorkspace().getTopBlocks(false).find((x) => x.type === ${JSON.stringify(type)});
      if (!b) return null; const z = b.getSvgRoot().getBoundingClientRect(); const s = document.querySelector('.appli .ab-blocs').getBoundingClientRect();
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
When(/^je touche (?:(\d+) fois )?le bloc « (.+) » dans la réserve du robot$/, async function (n, t) {
  for (let k = 0; k < +(n || 1); k++) await toucherReserve(this, typeDe(t));
});
Then(/^la réserve du robot propose (\d+) blocs, dont « (.+) »$/, async function (n, t) {
  const types = await (await this.p()).evaluate(`${APP}.ws.getFlyout().getWorkspace().getTopBlocks(false).map((x) => x.type)`);
  egal(types.length, +n, `les blocs de la réserve (${types.join(', ')})`);
  verifier(types.includes(typeDe(t)), `pas de « ${t} » dans la réserve (${types.join(', ')})`);
});
Then(/^la réserve du robot ne propose pas encore « (.+) »$/, async function (t) {
  const types = await (await this.p()).evaluate(`${APP}.ws.getFlyout().getWorkspace().getTopBlocks(false).map((x) => x.type)`);
  verifier(!types.includes(typeDe(t)), `« ${t} » est déjà dans la réserve`);
});
When(/^ce programme est chargé dans les blocs du robot :$/, async function (texte) {
  const p = await this.p();
  await p.evaluate((j) => { const A = window.livre.app; A.charger(j); A.garder(); A.recommencer(); }, lireProgramme(texte));
  await p.waitForTimeout(200);
});
Then(/^le titre du bac à sable dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.appli .at-titre').innerText(), t, 'le titre'); });
const caseTableau = async (monde, nom) => {
  const l = (await monde.p()).locator('.appli .pb-tableau .pb-case').filter({ hasText: nom });
  egal(await l.count(), 1, `la case « ${nom} »`);
  return l;
};
Then(/^la case « (📦 la boîte|⭐ ramassées|👣 pas faits|🧱 blocs) » montre « (.+) »$/, async function (nom, v) {
  egal(net(await (await caseTableau(this, nom)).locator('b').innerText()), net(v), `la case ${nom}`);
});
Then(/^la case « (📦 la boîte|🧱 blocs) » est (cachée|montrée|en rouge : trop de blocs)$/, async function (nom, q) {
  const l = await caseTableau(this, nom);
  if (q.startsWith('en rouge')) verifier((await l.getAttribute('class')).split(/\s+/).includes('trop'), 'la case n\'est pas marquée « trop »');
  else egal(await l.isVisible(), q === 'montrée', `la case ${nom} visible`);
});
Then(/^le verdict du robot finit par dire « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForFunction(() => { const v = document.querySelector('.appli .at-verdict'); return v && v.textContent.trim().length > 0; }, null, { timeout: 90000 });
  contient(await p.locator('.appli .at-verdict').innerText(), t, 'le verdict');
});
Then(/^le verdict du robot est (vert : réussi|rouge : raté|vide)$/, async function (q) {
  const p = await this.p();
  const c = (await p.locator('.appli .at-verdict').getAttribute('class')).split(/\s+/);
  if (q === 'vide') egal(net(await p.locator('.appli .at-verdict').innerText()), '', 'le verdict');
  else verifier(c.includes(q.startsWith('vert') ? 'bon' : 'rate'), `classes du verdict : ${c.join(' ')}`);
});
Then(/^le bouton « 🎲 Une autre grille » est (caché|montré)$/, async function (q) {
  egal(await (await this.p()).locator('.appli .pb-autre').isVisible(), q === 'montré', 'le bouton visible');
});
Then(/^le défi de blocs « (.+) » (est coché comme réussi|n'est pas coché)$/, async function (titre, q) {
  const id = defiDeTitre(titre).id;
  egal(await (await this.p()).evaluate((x) => x in window.livre.reussites(), id), q.startsWith('est'), `le défi ${titre} coché`);
});
Then(/^mes blocs comptent (\d+) blocs?, sans 🏁$/, async function (n) {
  egal(await (await this.p()).evaluate(`${APP}.ws.getAllBlocks(false).filter((x) => x.type !== ${JSON.stringify(BL.DEPART)}).length`), +n, 'les blocs posés');
});
// --- « le même si dans chaque atelier » ---
Then(/^les onglets des notions sont : (.+)$/, async function (t) {
  egal((await (await this.p()).locator('.appli .pb-onglets button').allInnerTexts()).map(net), t.split(/\s*;\s*/).map(net), 'les onglets');
});
Then(/^l'onglet choisi est « (.+) », et sa phrase dit « (.+) »$/, async function (titre, phrase) {
  const p = await this.p();
  egal((await p.locator('.appli .pb-onglets button[aria-pressed="true"]').allInnerTexts()).map(net), [net(titre)], "l'onglet choisi");
  egal(net(await p.locator('.appli .pb-phrase').innerText()), net(phrase), 'la phrase');
});
When(/^je touche l'onglet « (.+) » des notions$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli .pb-onglets button', { hasText: t }).first().click();
  await p.waitForTimeout(100);
});
Then(/^(\d+) ateliers sont montrés côte à côte, et « (.+) » est marqué comme ce livre$/, async function (n, nom) {
  const p = await this.p();
  egal(await p.locator('.appli .pb-liste .pb-atelier').count(), +n, 'les ateliers');
  egal((await p.locator('.appli .pb-liste .pb-atelier.ce-livre h4').allInnerTexts()).map(net), [net(nom)], 'ce livre');
});
Then(/^l'atelier « (.+) » montre le bloc « (.+) »$/, async function (nom, t) {
  const l = (await this.p()).locator('.appli .pb-liste .pb-atelier').filter({ has: (await this.p()).locator('h4', { hasText: nom }) });
  egal(await l.count(), 1, `l'atelier ${nom}`);
  // (les menus des blocs sont dessinés avec une flèche ▾ : on ne la demande pas dans la phrase)
  contient(net((await l.innerText()).replace(/▾/g, ' ')), t, `les blocs de ${nom}`);
});
Then(/^l'atelier « (.+) » n'a pas ce bloc, et sa note dit « (.+) »$/, async function (nom, t) {
  const l = (await this.p()).locator('.appli .pb-liste .pb-atelier').filter({ has: (await this.p()).locator('h4', { hasText: nom }) });
  egal(await l.count(), 1, `l'atelier ${nom}`);
  verifier((await l.getAttribute('class')).split(/\s+/).includes('absent'), `l'atelier ${nom} a un bloc`);
  contient(await l.locator('.pb-note').innerText(), t, `la note de ${nom}`);
});
