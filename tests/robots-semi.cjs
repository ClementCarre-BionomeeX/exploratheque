// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « 🔬 Dans la puce : les semi-conducteurs » (rayon Les robots) :
// clique chaque « Montre-moi », chaque pari, les boutons de l'appli, et relève les erreurs de la console.
// Puis joue les vrais gestes de chaque livre (doper le cristal, la jonction, le robinet du transistor, les défis de l'atelier…).
// usage : node tests/robots-semi.cjs http://127.0.0.1:8861 [largeur hauteur | -] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200) ; LIVRES=dopage,transistor pour n'en tester que certains
const { chromium } = require('playwright');
const LIVRES = (process.env.LIVRES || 'semi-conducteurs,dopage,jonction-pn,transistor,atelier-puce,fabriquer-puce').split(',');
const A_EVITER = ['Tout effacer', 'Recommencer'];

/** « Hypothèse d'abord » : verrouille chaque hypothèse de la page (première carte, ou le plus petit nombre) */
const verrouillerTout = (p) => p.evaluate(async () => {
  for (const x of document.querySelectorAll('.hypothese')) {
    const h = x.hypothese;
    if (h && h.etat === 'question') await h.parier(h.options.choix ? h.options.choix[0].v : h.options.nombre.min);
  }
});
/** Avant le verrou : la réponse écrite est cachée ; après : elle apparaît, avec la comparaison, et on ne peut plus changer */
async function demarche(p, page) {
  const e = [];
  const ids = await p.evaluate(() => [...document.querySelectorAll('.texte [data-hypothese], .appli .hypothese[data-hypothese-id]')].map((x) => x.dataset.hypothese || x.dataset.hypotheseId));
  if (!ids.length) return e;
  const montree = await p.evaluate(() => [...document.querySelectorAll('.texte [data-quand^="hypothese-"]')].filter((x) => !x.classList.contains('cache')).map((x) => x.dataset.quand));
  if (montree.length) e.push(`page ${page} : réponse visible avant le verrou (${montree.join(', ')})`);
  await verrouillerTout(p);
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => [...document.querySelectorAll('.hypothese')].map((x) => ({ id: x.dataset.hypotheseId, etat: x.hypothese && x.hypothese.etat, comp: !!x.querySelector('.hyp-comparaison'), libres: x.querySelectorAll('.hyp-carte:not(:disabled):not(.choisie), .hyp-verrou').length + (x.classList.contains('hyp-compacte') ? 0 : x.querySelectorAll('.hyp-curseur:not(:disabled)').length) })));
  for (const x of r) {
    if (x.etat === 'question') e.push(`page ${page} : hypothèse ${x.id} pas verrouillée`);
    else if (x.etat === 'revele' && !x.comp) e.push(`page ${page} : hypothèse ${x.id} sans comparaison`);
    if (x.etat !== 'question' && x.libres) e.push(`page ${page} : hypothèse ${x.id} encore modifiable après le verrou`);
  }
  const cachee = await p.evaluate(() => [...document.querySelectorAll('.texte [data-quand^="hypothese-"]')].filter((x) => x.classList.contains('cache')).map((x) => x.dataset.quand));
  if (cachee.length) e.push(`page ${page} : réponse toujours cachée après le verrou (${cachee.join(', ')})`);
  return e;
}

async function gestes(p, id) {
  const e = [];
  /** Un vrai pari : toucher la carte, puis « 🔒 Je verrouille » s'il y en a un ; un nombre se tape dans le champ */
  const parier = async (v, zone = '') => {
    if (typeof v === 'number') { await p.fill(`${zone} .hypothese .hyp-champ`, String(v).replace('.', ',')); await p.press(`${zone} .hypothese .hyp-champ`, 'Enter'); }
    else await p.click(`${zone} .hypothese .hyp-carte[data-v="${v}"]`);
    const b = await p.$(`${zone} .hypothese .hyp-verrou`);
    if (b) await b.click();
    await p.waitForTimeout(350);
  };
  await p.evaluate(() => localStorage.clear()); // le parcours a verrouillé les hypothèses : on repart de zéro
  const bloque = (sel) => p.evaluate((x) => { const r = document.querySelector(x); return !!r && (r.disabled || !!r.closest('.hyp-bloque-puce, .hyp-flou-puce')); }, sel);
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  const signale = (cle) => p.evaluate((c) => !document.querySelector(`.texte [data-quand="${c}"]`)?.classList.contains('cache'), cle);
  if (id === 'semi-conducteurs') {
    await aller(4);
    if (await signale('pari')) e.push('pari : la réponse se voit avant le verrou');
    await parier('non');
    if (!(await signale('pari'))) e.push('pari : la réponse ne s\'affiche pas');
    const c0 = await p.evaluate(() => window.livre.app.cristal.avancer(300));
    if (c0.electrons || c0.trous || c0.courant) e.push(`silicium froid : ${JSON.stringify(c0)} (attendu : rien de libre, pas de courant)`);
    await aller(5);
    if (!(await bloque('.appli input[type=range]'))) e.push('chaleur : la réglette marche avant l\'hypothèse');
    await parier('plus', '.texte');
    await p.locator('.appli input[type=range]').fill('1');
    const c1 = await p.evaluate(() => window.livre.app.cristal.avancer(1500));
    if (!(c1.electrons > 0 && c1.trous > 0 && c1.electrons === c1.trous)) e.push(`silicium chaud : ${JSON.stringify(c1)} (attendu : autant d'électrons libres que de trous)`);
    if (!(c1.passes > 0)) e.push('silicium chaud avec pile : aucun courant');
  }
  if (id === 'dopage') {
    await aller(1);
    if (!(await bloque('.appli svg [data-atome="1,1"]'))) e.push('phosphore : le cristal se dope avant l\'hypothèse');
    await parier(4, '.texte');
    for (const a of ['1,1', '5,1', '2,3', '6,3']) await p.click(`.appli [data-atome="${a}"]`);
    let c = await p.evaluate(() => window.livre.app.cristal.compter());
    if (c.electrons !== 4 || c.trous !== 0) e.push(`4 phosphores dans le silicium froid : ${JSON.stringify(c)} (attendu : 4 électrons libres, 0 trou)`);
    await p.click('.appli [data-atome="1,1"]', { button: 'left' }); // même outil : rien ne change
    await p.click('.appli [data-outil="Si"]'); await p.click('.appli [data-atome="5,1"]');
    c = await p.evaluate(() => window.livre.app.cristal.compter());
    if (c.electrons !== 3) e.push(`enlever un phosphore : ${c.electrons} électrons libres (attendu 3)`);
    await aller(2);
    await parier('trous', '.texte'); // le résultat : 4 bores posés
    c = await p.evaluate(() => window.livre.app.cristal.avancer(200));
    if (c.trous !== 4 || c.electrons !== 0) e.push(`4 bores : ${JSON.stringify(c)} (attendu : 4 trous, 0 électron libre)`);
    await p.click('.appli [data-outil="Si"]'); await p.click('.appli [data-atome="1,1"]');
    c = await p.evaluate(() => window.livre.app.cristal.avancer(200));
    if (c.trous !== 3 || c.electrons !== 0) e.push(`3 bores : ${JSON.stringify(c)} (attendu : 3 trous, 0 électron libre)`);
    await aller(3);
    if (!(await bloque('.appli [data-pile]'))) e.push('pari des trous : la pile marche avant le verrou');
    await parier('moins');
    if (!(await signale('pari'))) e.push('pari des trous : la réponse ne s\'affiche pas');
    for (const a of ['1,1', '5,1', '2,3', '6,3']) await p.click(`.appli [data-atome="${a}"]`);
    await p.click('.appli [data-pile]');
    c = await p.evaluate(() => window.livre.app.cristal.avancer(1500));
    if (!(c.passes > 3 && c.trous === 4)) e.push(`bore + pile : ${JSON.stringify(c)} (attendu : les 4 trous passent vers le −)`);
    await p.click('.appli [data-outil="P"]');
    await p.evaluate(() => window.livre.app.cristal.pile(false));
    for (const a of ['1,1', '5,1', '2,3', '6,3']) await p.click(`.appli [data-atome="${a}"]`);
    c = await p.evaluate(() => window.livre.app.cristal.compter());
    if (c.trous !== 0 || c.electrons !== 4) e.push(`remplacer 4 bores par 4 phosphores : ${JSON.stringify(c)} (attendu : 0 trou, 4 électrons libres : chaque échange apporte 2 électrons)`);
  }
  if (id === 'jonction-pn') {
    const regler = async (V) => { await p.locator('.appli input[type=range]').first().fill(String(V)); await p.waitForTimeout(80); return p.evaluate(() => ({ ...window.livre.app.jonction.etat })); };
    await aller(0);
    await p.click('.texte button[data-action=former]'); await p.waitForTimeout(2600);
    if (!(await signale('forme'))) e.push('jonction : la zone vide ne se forme pas');
    await aller(1);
    if (!(await bloque('.appli input[type=range]'))) e.push('jonction : la réglette marche avant le pari');
    await parier('non');
    let j = await regler(0.3);
    if (j.I > 1e-5) e.push(`jonction sous 0,3 V : ${j.I} A (attendu presque rien)`);
    const w03 = j.w;
    j = await regler(2);
    if (!(j.I > 0.005 && j.w < w03)) e.push(`jonction sous 2 V : I = ${j.I} A, zone ${j.w} (attendu : le courant passe, la zone rétrécit)`);
    if (!(await signale('passe'))) e.push('jonction : le texte « passe » ne s\'affiche pas');
    await aller(2);
    if (await signale('bloque')) e.push('jonction à l\'envers : la réponse se voit avant l\'hypothèse');
    await parier('rien', '.texte');
    j = await regler(-4.5);
    if (!(Math.abs(j.I) < 1e-9 && j.w > w03)) e.push(`jonction à l'envers : I = ${j.I} A, zone ${j.w} (attendu : rien ne passe, la zone s'élargit)`);
    if (!(await signale('bloque'))) e.push('jonction : le texte « bloque » ne s\'affiche pas');
    await aller(4);
    await p.click('.appli [data-materiau="rouge"]');
    j = await regler(1.5);
    if (await p.evaluate(() => /brille/.test(document.querySelector('.appli .q-sci')?.textContent || ''))) e.push('LED rouge sous 1,5 V : brille (attendu : éteinte, sous son seuil)');
    j = await regler(3);
    if (!(await signale('lumiere'))) e.push('LED rouge sous 3 V : ne brille pas');
    await p.click('.appli [data-materiau="silicium"]');
    j = await regler(3);
    if (await p.evaluate(() => /brille/.test(document.querySelector('.appli .q-sci')?.textContent || ''))) e.push('silicium sous 3 V : brille (attendu : pas de lumière)');
    await aller(5);
    await p.click('.appli [data-lumiere]'); await p.waitForTimeout(300);
    if (!(await p.evaluate(() => window.livre.app.jonction.etat.lumiere && /autre sens/.test(document.querySelector('.appli svg.jonction-puce').textContent)))) e.push('photodiode : la lumière ne fait pas de courant');
  }
  if (id === 'transistor') {
    const ouvrir = async (uA) => { await p.locator('.appli input[type=range]').first().fill(String(uA)); await p.waitForTimeout(80); return p.evaluate(() => ({ ...window.livre.app.npn.etat, A: null })); };
    await aller(1);
    await parier('non');
    if (!(await signale('pari'))) e.push('transistor : le pari ne s\'affiche pas');
    if (await p.evaluate(() => window.livre.app.npn.etat.Ic) !== 0) e.push('transistor robinet fermé : du courant passe');
    await aller(2);
    if (!(await bloque('.appli input[type=range]'))) e.push('transistor : le robinet marche avant l\'hypothèse');
    await parier(5, '.texte');
    if (!(await p.evaluate(() => document.querySelector('.texte .hyp-comparaison.proche')))) e.push('transistor : 5 mA n\'est pas « proche » de la réponse');
    let t = await ouvrir(50);
    if (Math.abs(t.Ic - 0.005) > 1e-9) e.push(`transistor 50 µA : Ic = ${t.Ic} (attendu 5 mA = 100 × 50 µA)`);
    t = await ouvrir(150);
    if (!(t.Ic > 0.011 && t.Ic < 0.0115)) e.push(`transistor grand ouvert : Ic = ${t.Ic} (attendu le plafond, environ 11,4 mA)`);
    await aller(3);
    if (!(await p.$('.appli .hyp-flou-puce'))) e.push('amplifier : le graphique se lit avant l\'hypothèse');
    await parier(15, '.texte');
    if (await p.evaluate(() => document.querySelector('.texte .hyp-comparaison.proche'))) e.push('amplifier : 15 mA jugé proche du plafond');
    await aller(5);
    await parier('eteinte', '.texte');
    t = await ouvrir(150);
    if (t.Ic !== 0) e.push(`base trop épaisse : Ic = ${t.Ic} (attendu 0)`);
    await aller(6);
    await p.click('.appli [data-grille]');
    if (!(await p.evaluate(() => window.livre.app.mosfet.etat.grille))) e.push('MOSFET : la grille ne s\'allume pas');
  }
  if (id === 'atelier-puce') {
    await p.evaluate(() => localStorage.clear());
    await p.reload({ waitUntil: 'networkidle' });
    const reussi = (d) => p.evaluate((x) => `defi-${x}` in window.livre.reussites(), d);
    const sorte = () => p.evaluate(() => window.livre.app.atelier.analyse().sorte);
    const pile = async (V) => { await p.locator('.appli input[aria-label="🔋 Pile (+ à gauche) :"]').fill(String(V)); await p.waitForTimeout(60); };
    const outil = (o) => p.click(`.appli [data-outil="${o}"]`);
    const cases = async (liste) => { for (const k of liste) await p.click(`.appli [data-case="${k}"]`); };
    const predire = async (v) => { await p.click(`.appli .prediction-puce .hyp-carte[data-v="${v}"]`); await p.waitForTimeout(150); };
    await aller(1);
    await outil('n'); await cases([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    if ((await sorte()) !== 'resistance') e.push(`10 cases N : « ${await sorte()} » (attendu une résistance)`);
    if (!(await p.evaluate(() => document.querySelector('.appli .verdict-puce').classList.contains('cache')))) e.push('atelier : le verdict se voit avant la prédiction');
    await predire('diode'); // une surprise : la comparaison le dit
    if (!/résistance/.test(await p.textContent('.appli .prediction-puce .hyp-comparaison'))) e.push('atelier : la comparaison ne dit pas ce que voit l\'atelier');
    if (await p.$('.appli .prediction-puce .hyp-carte:not(:disabled):not(.choisie)')) e.push('atelier : on peut encore changer de prédiction');
    await pile(2);
    if (await reussi('resistance')) e.push('défi résistance réussi avec un seul sens');
    await pile(-2);
    if (!(await reussi('resistance'))) e.push('défi résistance : pas réussi avec la barre N testée dans les deux sens');
    if (!(await reussi('meilleure'))) e.push('défi meilleure : pas réussi avec 10 cases N');
    await outil('p'); await cases([0, 1, 2, 3, 4]);
    if ((await sorte()) !== 'diode') e.push(`PPPPPNNNNN : « ${await sorte()} » (attendu une diode)`);
    await predire('diode');
    await pile(2); await pile(-2);
    if (!(await reussi('diode'))) e.push('défi diode : pas réussi');
    if (await reussi('led')) e.push('défi LED réussi en silicium');
    await p.click('.appli [data-materiau="rouge"]');
    if ((await sorte()) !== 'led') e.push(`PN en GaAsP : « ${await sorte()} » (attendu une LED)`);
    if (await reussi('led')) e.push('défi LED réussi avant la prédiction');
    await predire('led');
    await pile(1.5);
    if (await reussi('led')) e.push('défi LED réussi sous 1,5 V (sous le seuil)');
    await pile(3);
    if (!(await reussi('led'))) e.push('défi LED rouge : pas réussi sous 3 V');
    await p.click('.appli [data-materiau="silicium"]');
    await outil('i'); await cases([4]);
    if ((await sorte()) !== 'pin') e.push(`PPPP i NNNNN : « ${await sorte()} » (attendu « pin », pas calculé)`);
    await outil('n'); await cases([0, 1]); await outil('p'); await cases([3, 4, 5]);
    if ((await sorte()) !== 'transistor-rate') e.push(`NN P PPP NNNN : « ${await sorte()} » (attendu base trop épaisse)`);
    await predire('npn');
    await p.locator('.appli input[aria-label="🚰 Robinet de base :"]').fill('150');
    if (await reussi('transistor')) e.push('défi transistor réussi avec une base trop épaisse');
    await outil('n'); await cases([2, 3]);
    if ((await sorte()) !== 'npn') e.push(`NNNN PP NNNN : « ${await sorte()} » (attendu NPN)`);
    await predire('npn');
    await p.locator('.appli input[aria-label="🚰 Robinet de base :"]').fill('0');
    await p.locator('.appli input[aria-label="🚰 Robinet de base :"]').fill('100');
    if (!(await reussi('transistor'))) e.push('défi transistor : pas réussi');
    if (!/NPN/.test(await p.textContent('.appli .verdict-puce'))) e.push('le verdict ne dit pas « transistor NPN »');
    await aller(6);
    if (!/5 sur 5/.test(await p.textContent('.texte'))) e.push('la dernière page ne compte pas 5 défis sur 5');
  }
  if (id === 'fabriquer-puce') {
    await aller(2);
    await p.locator('.appli input[type=range]').first().fill('1');
    if (!(await p.evaluate(() => /un seul cristal/.test(document.querySelector('.appli').textContent)))) e.push('cristal : tiré jusqu\'au bout, la phrase ne le dit pas');
    await aller(4);
    const etapes = async () => { for (const x of ['resine', 'lumiere', 'developper', 'doper', 'nettoyer']) await p.click(`.appli [data-etape="${x}"]`); };
    if (!(await bloque('.appli [data-etape="resine"]'))) e.push('litho : les étapes marchent avant l\'hypothèse');
    await parier('milieu', '.texte'); await p.waitForTimeout(2600); // l'usine fait les 5 étapes avec ce masque
    if (await signale('reussi')) e.push('litho : réussi avec le masque « une fenêtre au milieu » (attendu raté : N au milieu seulement)');
    if (!(await p.evaluate(() => window.livre.app.litho.etat().fait.length === 5))) e.push('litho : l\'usine n\'a pas fait les 5 étapes avec le masque choisi');
    if (!/deux fenêtres/.test(await p.textContent('.texte .hyp-comparaison'))) e.push('litho : la comparaison ne donne pas le bon masque');
    await p.click('.appli button:has-text("Nouvelle galette")');
    await p.click('.appli [data-masque="deux"]'); await p.click('.appli [data-etape="doper"]');
    if (await p.evaluate(() => window.livre.app.litho.etat().dope.includes('n'))) e.push('litho : doper sans résine a dopé (attendu : refusé, message)');
    await etapes();
    if (!(await signale('reussi'))) e.push('litho : deux fenêtres, les 5 étapes dans l\'ordre → pas réussi');
  }
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w && w !== '-' ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=robots/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
          errs.push(...await demarche(p, i + 1));
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
          const paris = await p.$$('.boite-pari-sci button');
          if (paris.length) { await toucher(paris[0]); await p.waitForTimeout(150); }
          for (const x of (await p.$$('.appli button')).slice(0, 14)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          for (const x of (await p.$$('.appli .zone-arete')).slice(0, 4)) await toucher(x);
          for (const r of await p.$$('.appli input[type=range]')) { if (!(await r.isVisible())) continue; try { await r.fill(await r.getAttribute('max'), { timeout: 1000 }); } catch (e) { /* */ } }
          await p.waitForTimeout(400);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} (après les clics) : « null », « undefined » ou « NaN » affiché`);
          for (const img of await p.$$('.appli img, .texte img')) {
            const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
            if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
          }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (W === 1280) { try { errs.push(...await gestes(p, id)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); } }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
