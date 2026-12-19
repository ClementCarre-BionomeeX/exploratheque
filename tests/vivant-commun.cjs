// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Vivant, planche « Tout le vivant » : parcourt chaque page des 5 livres et toutes les fiches d'espèces,
// clique chaque « Montre-moi », joue un peu dans chaque appli, à 3 tailles d'écran, et relève les erreurs de la console
// et les textes suspects (undefined, NaN, null, [object…]).
// Hypothèse d'abord (19/12) : vérifie aussi, à chaque taille, que les questions demandent l'hypothèse AVANT la réponse
// (réponse écrite cachée, boutons qui la donneraient bloqués), un seul verrou, et une comparaison qui explique l'écart.
// usage : node tests/vivant-commun.cjs http://127.0.0.1:8811 [dossier-captures]   (DEMARCHE_SEULE=1 : seulement la démarche)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const LIVRES = ['arbre-du-vivant', 'fiches-especes', 'duel-especes', 'qui-suis-je-vivant', 'zoom-tailles'];
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
const ESPECES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rayons/vivant/donnees/especes.json'), 'utf8'));
const SUSPECT = /undefined|NaN|\bnull\b|\[object/;

(async () => {
  const [base = 'http://127.0.0.1:8811', dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert */ } };
  const cliquerTout = async (p, sel, max = 30) => { let n = 0; for (const x of await p.$$(sel)) { if (n++ >= max) break; if (await x.isVisible()) { await toucher(x); await p.waitForTimeout(60); } } };

  // gestes propres à chaque livre, sur chaque page
  const jouer = {
    'arbre-du-vivant': async (p) => {
      const feuilles = await p.$$('.vv-vue-arbre .espece');
      for (const k of [0, 5, 12]) if (feuilles[k] && await feuilles[k].isVisible()) await toucher(feuilles[k]);
      await cliquerTout(p, '.texte .hypothese .hyp-carte', 1);
      await cliquerTout(p, '.texte .hypothese .hyp-verrou', 1);
      const groupes = await p.$$('.vv-etabli button');
      if (groupes.length >= 2 && await groupes[0].isVisible()) {
        await toucher(groupes[0]); await toucher(groupes[1]);
        await cliquerTout(p, '.vv-atelier button.principal', 1);
        await cliquerTout(p, '.vv-atelier button.vert', 1);
      }
    },
    'fiches-especes': async (p) => {
      const s = await p.$('input[type="search"]');
      if (s) { await s.fill('cetoine'); await p.waitForTimeout(60); await s.fill(''); }
      await cliquerTout(p, '.vv-filtres button', 6);
    },
    'duel-especes': async (p) => {
      for (let k = 0; k < 3; k++) {
        const st = await p.$('.vv-carte li button');
        if (st && await st.isVisible()) { await toucher(st); await p.waitForTimeout(60); }
        const suiv = await p.$('.vv-duel button.principal');
        if (suiv && await suiv.isVisible()) { await toucher(suiv); await p.waitForTimeout(60); }
      }
    },
    'qui-suis-je-vivant': async (p) => {
      await cliquerTout(p, '.appli .vv-indice', 2);
      await cliquerTout(p, '.appli .hyp-carte', 1);
      await cliquerTout(p, '.appli .hyp-verrou', 1);
    },
    'zoom-tailles': async (p) => {
      for (const x of await p.$$('.vv-zoom-commandes button')) if (await x.isVisible()) { await toucher(x); await p.waitForTimeout(60); }
    },
  };

  async function verifierPage(p, nom, errs, geste) {
    const n = await p.evaluate(() => window.livre.pages.length);
    for (let i = 0; i < n; i++) {
      await p.evaluate((k) => window.livre.allerA(k), i);
      await p.waitForTimeout(80);
      await cliquerTout(p, '.texte button[data-action]');
      await cliquerTout(p, '.texte button[data-action]'); // ceux apparus après une réponse
      if (geste) await geste(p);
      await p.waitForTimeout(120);
      const t = await p.evaluate(() => document.body.innerText);
      const m = t.match(new RegExp(`.{0,40}(${SUSPECT.source}).{0,40}`));
      if (m) errs.push(`page ${i + 1} : texte suspect « ${m[0]} »`);
      if (dossier) await p.screenshot({ path: `${dossier}/${nom}-p${i + 1}.png` });
    }
    return n;
  }

  // ---------- Hypothèse d'abord : les gestes d'un enfant, page par page ----------
  async function demarche(p) {
    const e = [];
    p.setDefaultTimeout(5000);
    const ouvrir = async (adresse) => { await p.goto('about:blank'); await p.goto(`${base}/${adresse}`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app); await p.waitForTimeout(150); };
    const cache = async (sel) => !(await p.isVisible(sel));
    const pasDeJugement = (t, ou) => { if (/réessaie|essaie encore|❌|Non…/i.test(t)) e.push(`${ou} : la comparaison juge (« ${t.slice(0, 80)} »)`); };
    await ouvrir('livre.html?l=vivant/arbre-du-vivant#p1');
    await p.evaluate(() => localStorage.clear());
    // --- arbre : surprise n° 1 (page 4) ---
    await ouvrir('livre.html?l=vivant/arbre-du-vivant#p4');
    if (!(await cache('.texte [data-quand="hypothese-cousin-amanite"]'))) e.push('arbre p4 : la réponse écrite est visible avant l\'hypothèse');
    if (await p.$('.texte button[data-action="question"]')) e.push('arbre p4 : un bouton « Poser la question » reste');
    await p.evaluate(() => { const f = [...document.querySelectorAll('.vv-vue-arbre .espece')].find((x) => /goliath/i.test(x.textContent)); if (f) f.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    if (!/hypothèse/.test(await p.textContent('.vv-info-arbre'))) e.push('arbre p4 : toucher l\'arbre avant l\'hypothèse ne demande pas l\'hypothèse');
    await p.click('.texte .hypothese .hyp-carte[data-v="chene"]');
    await p.click('.texte .hypothese .hyp-raison >> nth=0');
    await p.click('.texte .hypothese .hyp-verrou');
    await p.waitForSelector('.texte .hypothese .hyp-comparaison');
    const c4 = await p.textContent('.texte .hypothese .hyp-comparaison');
    if (!/Goliath/i.test(c4) || !/remonter/.test(c4)) e.push(`arbre p4 : la comparaison n'explique pas (${c4.slice(0, 100)})`);
    pasDeJugement(c4, 'arbre p4');
    if (!/mode de vie/.test(await p.textContent('.texte .hypothese .hyp-regle'))) e.push('arbre p4 : le retour sur « ils se ressemblent » manque');
    if (!(await p.locator('.texte .hypothese .hyp-carte[data-v="goliath"]').isDisabled())) e.push('arbre p4 : on peut répondre une 2e fois');
    if (await cache('.texte [data-quand="hypothese-cousin-amanite"]')) e.push('arbre p4 : la réponse écrite n\'apparaît pas après');
    // la page suivante : la réponse de la page 4 ne dévoile pas celle de la page 5
    await p.evaluate(() => window.livre.allerA(4)); await p.waitForTimeout(150);
    if (!(await cache('.texte [data-quand="hypothese-cousin-baudroie"]'))) e.push('arbre p5 : la réponse écrite est visible avant l\'hypothèse');
    if (await p.locator('.texte .hypothese .hyp-comparaison').count()) e.push('arbre p5 : la comparaison de la page 4 déborde');
    // retour en page 4 : la manche est remontrée verrouillée
    await p.evaluate(() => window.livre.allerA(3)); await p.waitForTimeout(200);
    if (!(await p.locator('.texte .hypothese .hyp-comparaison').count())) e.push('arbre p4 : la manche n\'est pas remontrée au retour');
    // --- arbre : au hasard (page 7) ---
    await p.evaluate(() => window.livre.allerA(6)); await p.waitForTimeout(150);
    await p.click('.texte .hypothese .hyp-carte >> nth=0');
    await p.click('.texte .hypothese .hyp-verrou');
    await p.waitForSelector('.texte .hypothese .hyp-refaire');
    await p.click('.texte .hypothese .hyp-refaire');
    if (await p.locator('.texte .hypothese .hyp-comparaison').count()) e.push('arbre p7 : « Autre question » ne relance pas');
    // --- arbre : l'atelier (page 10) ---
    await p.evaluate(() => window.livre.allerA(9)); await p.waitForTimeout(150);
    await p.click('.vv-atelier button:has-text("Arbre des scientifiques")', { force: true }).catch(() => {});
    if (!(await p.locator('.vv-atelier button:has-text("Arbre des scientifiques")').isDisabled())) e.push('arbre p10 : l\'arbre des scientifiques est ouvert avant la vérification');
    await p.click('.vv-atelier button:has-text("Je vérifie")');
    if (!/Pas encore un seul arbre/.test(await p.textContent('.vv-atelier'))) e.push('arbre p10 : on peut vérifier un arbre pas fini');
    await p.evaluate(() => { const a = window.livre.app; for (const g of [['goliath', 'isopode-geant'], ['goliath', 'calmar-geant'], ['requin-lutin', 'baudroie-abyssale'], ['requin-lutin', 'humain'], ['goliath', 'requin-lutin'], ['goliath', 'amanite-tue-mouches'], ['goliath', 'chene'], ['goliath', 'bacterie-coli']]) a.regrouperEspeces(g); });
    await p.click('.vv-atelier button:has-text("Je vérifie")');
    const v10 = await p.textContent('.vv-atelier');
    if (!/Ton arbre/.test(v10)) e.push('arbre p10 : pas de verdict');
    if (await p.isVisible('.vv-atelier button:has-text("Je vérifie")')) e.push('arbre p10 : on peut vérifier deux fois le même arbre');
    if (!(await p.locator('.vv-etabli button >> nth=0').isDisabled())) e.push('arbre p10 : l\'arbre n\'est pas figé après la vérification');
    if (await p.locator('.vv-atelier button:has-text("Arbre des scientifiques")').isDisabled()) e.push('arbre p10 : l\'arbre des scientifiques reste fermé après la vérification');
    if (!(await p.evaluate(() => Object.values(localStorage).some((v) => v.includes('atelier-arbre'))))) e.push('arbre p10 : la vérification n\'est pas notée dans « Tes hypothèses »');
    await p.click('.vv-atelier button:has-text("Corriger")');
    if (await p.locator('.vv-etabli button >> nth=0').isDisabled()) e.push('arbre p10 : « Corriger » ne rouvre pas l\'arbre');
    // --- arbre : le piège de la mer (page 11) ---
    await p.evaluate(() => window.livre.allerA(10)); await p.waitForTimeout(150);
    if (!(await cache('.texte [data-quand="hypothese-piege-mer"]'))) e.push('arbre p11 : l\'explication est visible avant l\'hypothèse');
    await p.click('[data-hypothese-id="piege-mer"] .hyp-carte[data-v="oui"]');
    await p.click('[data-hypothese-id="piege-mer"] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id="piege-mer"] .hyp-comparaison');
    if (!/colonne vertébrale/.test(await p.textContent('.vv-atelier'))) e.push('arbre p11 : le jugement du groupe requin + calmar n\'est pas montré');
    // --- Qui suis-je ? ---
    await ouvrir('livre.html?l=vivant/qui-suis-je-vivant#p1');
    const faux = await p.evaluate(() => { const a = window.livre.app; return a.propositions.find((x) => x.id !== a.e.id).id; });
    if (await p.isVisible('.appli figcaption')) e.push('qui-suis-je : la photo nette est visible avant');
    await p.click(`.appli .hyp-carte[data-v="${faux}"]`);
    await p.click('.appli .hyp-raison >> nth=0');
    await p.click('.appli .hyp-verrou');
    await p.waitForSelector('.appli .hyp-comparaison');
    const cq = await p.textContent('.appli .hyp-comparaison');
    if (!/C'était/.test(cq) || !/(ne collait pas|départager)/.test(cq)) e.push(`qui-suis-je : la comparaison n'explique pas l'écart (${cq.slice(0, 120)})`);
    pasDeJugement(cq, 'qui-suis-je');
    if (!(await p.locator('.appli .vv-indice').isDisabled())) e.push('qui-suis-je : on peut demander un indice après la réponse');
    if (SUSPECT.test(await p.textContent('.appli'))) e.push('qui-suis-je : texte suspect (null, undefined…) après la réponse');
    if (/Parties : 0/.test(await p.textContent('.appli .vv-score'))) e.push('qui-suis-je : la partie n\'est pas comptée');
    const libres = await p.locator('.appli .hyp-carte:not([disabled])').count();
    if (libres > 1) e.push('qui-suis-je : on peut répondre une 2e fois');
    // l'indice contradictoire (planche ou groupe) est cité pour une espèce d'une autre planche
    const contre = await p.evaluate(async () => {
      const a = window.livre.app;
      for (let k = 0; k < 40; k++) {
        a.nouvelle();
        const autre = a.propositions.find((x) => x.planche !== a.e.planche);
        if (autre) { await a.repondre(autre); return document.querySelector('.appli .hyp-comparaison').textContent; }
      }
      return 'introuvable';
    });
    if (!/ne collait pas/.test(contre) || !/planche/.test(contre)) e.push(`qui-suis-je : l'indice contradictoire n'est pas cité (${contre.slice(0, 160)})`);
    await p.click('.appli .hyp-refaire');
    if (await p.locator('.appli .hyp-comparaison').count()) e.push('qui-suis-je : « Être vivant suivant » ne relance pas');
    await p.evaluate(() => { const a = window.livre.app; return a.repondre(a.e); });
    if (!/\+\d+ point/.test(await p.textContent('.appli .hyp-comparaison'))) e.push('qui-suis-je : la bonne réponse ne donne pas de points');
    // --- zoom : le plus grand (p11) et les spores en file (p12) ---
    await ouvrir('livre.html?l=vivant/zoom-tailles#p11');
    if (!(await cache('.texte [data-quand="hypothese-plus-grand"]'))) e.push('zoom p11 : la réponse est visible avant l\'hypothèse');
    if (/armillaire|Armillaire/.test(await p.textContent('.vv-zoom-scene'))) e.push('zoom p11 : l\'armillaire est dessiné avant l\'hypothèse');
    await p.click('[data-hypothese-id="plus-grand"] .hyp-carte[data-v="baleine"]');
    await p.click('[data-hypothese-id="plus-grand"] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id="plus-grand"] .hyp-comparaison');
    const cz = await p.textContent('[data-hypothese-id="plus-grand"] .hyp-comparaison');
    if (!/km²/.test(cz)) e.push(`zoom p11 : la comparaison ne donne pas la surface (${cz.slice(0, 100)})`);
    pasDeJugement(cz, 'zoom p11');
    await p.evaluate(() => window.livre.allerA(11)); await p.waitForTimeout(150);
    if (!(await cache('.texte [data-quand="hypothese-spores-en-file"]'))) e.push('zoom p12 : le calcul est visible avant l\'hypothèse');
    await p.fill('[data-hypothese-id="spores-en-file"] .hyp-champ', '1000');
    await p.press('[data-hypothese-id="spores-en-file"] .hyp-champ', 'Enter');
    await p.click('[data-hypothese-id="spores-en-file"] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id="spores-en-file"] .hyp-comparaison');
    const cs = await p.textContent('[data-hypothese-id="spores-en-file"] .hyp-comparaison');
    if (!/fois/.test(cs)) e.push(`zoom p12 : l'écart n'est pas dit (${cs.slice(0, 100)})`);
    if (await cache('.texte [data-quand="hypothese-spores-en-file"]')) e.push('zoom p12 : le calcul n\'apparaît pas après');
    // --- fiches : les records (p4) ---
    await ouvrir('livre.html?l=vivant/fiches-especes#p4');
    if (!(await p.locator('.vv-filtres select').isDisabled())) e.push('fiches p4 : le tri est ouvert avant les hypothèses');
    if (await p.isVisible('.texte button[data-tri="taille"]')) e.push('fiches p4 : « Les plus grands d\'abord » est visible avant l\'hypothèse');
    await p.click('[data-hypothese-id="record-taille"] .hyp-carte[data-v="baleine-bleue"]');
    await p.waitForSelector('[data-hypothese-id="record-taille"] .hyp-comparaison');
    pasDeJugement(await p.textContent('[data-hypothese-id="record-taille"] .hyp-comparaison'), 'fiches p4');
    if (!(await p.locator('[data-hypothese-id="record-taille"] .hyp-carte[data-v="sequoia"]').isDisabled())) e.push('fiches p4 : on peut répondre une 2e fois');
    await p.click('[data-hypothese-id="record-profondeur"] .hyp-carte[data-v="cachalot"]');
    await p.waitForSelector('[data-hypothese-id="record-profondeur"] .hyp-comparaison');
    if (await p.locator('.vv-filtres select').isDisabled()) e.push('fiches p4 : le tri reste bloqué après les hypothèses');
    await p.evaluate(() => window.livre.allerA(2)); await p.waitForTimeout(100);
    if (await p.locator('.vv-filtres select').isDisabled()) e.push('fiches p3 : le tri bloqué déborde sur une autre page');
    // --- fiche d'une espèce : combien de fois toi ? (p2) ---
    await ouvrir('livre.html?l=vivant/espece&id=calmar-geant&cle=vivant/espece-calmar-geant#p2');
    if (await p.isVisible('.vv-reperes [data-repere="toi"]')) e.push('fiche p2 : la comparaison avec toi est ouverte avant l\'hypothèse');
    if (/que toi/.test(await p.textContent('.vv-comparaison'))) e.push('fiche p2 : la comparaison montrée est déjà celle avec toi');
    await p.fill('[data-hypothese-id="fois-toi"] .hyp-champ', '5');
    await p.press('[data-hypothese-id="fois-toi"] .hyp-champ', 'Enter');
    await p.click('[data-hypothese-id="fois-toi"] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id="fois-toi"] .hyp-comparaison');
    if (!/que toi/.test(await p.textContent('.vv-comparaison'))) e.push('fiche p2 : la comparaison avec toi n\'est pas montrée après');
    if (!(await p.isVisible('.vv-reperes [data-repere="toi"]'))) e.push('fiche p2 : le bouton « toi » ne revient pas');
    return e;
  }

  try {
    for (const [w, h] of TAILLES) {
      {
        const p = await b.newPage({ viewport: { width: w, height: h } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
        p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
        try { errs.push(...await demarche(p)); } catch (x) { errs.push(`démarche interrompue : ${x.message.split('\n').slice(0, 3).join(' ')}`); }
        if (dossier) await p.screenshot({ path: `${dossier}/demarche-${w}x${h}.png` });
        console.log(`${w}×${h} hypothèse d'abord : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
      if (process.env.DEMARCHE_SEULE) continue; // pour aller vite : seulement les gestes « hypothèse d'abord »
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: w, height: h } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
        p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
        p.on('dialog', (d) => d.dismiss());
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        await p.waitForFunction(() => window.livre, null, { timeout: 10000 });
        const n = await verifierPage(p, `${id}-${w}x${h}`, errs, jouer[id]);
        console.log(`${w}×${h} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
      // toutes les fiches d'espèces
      const p = await b.newPage({ viewport: { width: w, height: h } });
      let errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
      p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
      let fiches = 0; let enErreur = 0;
      for (const e of ESPECES) {
        errs = [];
        await p.goto(`${base}/livre.html?l=vivant/espece&id=${e.id}&cle=vivant/espece-${e.id}#p1`, { waitUntil: 'load' });
        await p.waitForFunction(() => window.livre, null, { timeout: 10000 });
        const titre = await p.textContent('.vv-noms h2');
        if (titre !== e.nomFr) errs.push(`titre « ${titre} » au lieu de « ${e.nomFr} »`);
        if (e.photo) {
          const ok = await p.evaluate(() => new Promise((r) => { const i = document.querySelector('.vv-entete-fiche img'); if (!i) return r(false); if (i.complete) return r(i.naturalWidth > 0); i.onload = () => r(true); i.onerror = () => r(false); }));
          if (!ok) errs.push('photo non chargée');
          if (!await p.$('.vv-entete-fiche figcaption a')) errs.push('pas de crédit photo');
        }
        await verifierPage(p, `fiche-${e.id}-${w}x${h}`, errs, null);
        fiches += 1;
        if (errs.length) { enErreur += 1; console.log(`${w}×${h} fiche ${e.id} : ${errs.join(' | ')}`); }
        total += errs.length;
      }
      console.log(`${w}×${h} : ${fiches} fiches, ${enErreur ? `${enErreur} en erreur` : 'aucune erreur'}`);
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
