// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « Ce que je crée m'appartient » (droit-auteur, permis-interdit,
// licences, ma-licence) : « Lis-moi » présent, chaque « Montre-moi », les boutons de l'appli, pas de débordement,
// aucune erreur de console. Puis des vérifications précises : dessin au doigt (vrais gestes de pointeur), signature et
// aperçu d'impression du certificat, jeux de tri, tableau des licences, remix, choix guidé de la licence (tous les chemins),
// badge exporté pour l'atelier BD, planche d'autocollants en aperçu d'impression.
// usage : node tests/creer-droits.cjs http://127.0.0.1:8843 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = process.env.LIVRES ? process.env.LIVRES.split(',') : ['droit-auteur', 'permis-interdit', 'licences', 'ma-licence'];
const A_EVITER = ['Imprimer', 'Tout effacer', 'Recommencer'];

async function ouvrir(b, base, id, W, H) {
  const p = await b.newPage({ viewport: { width: W, height: H } });
  // la synthèse vocale n'existe pas toujours en mode sans écran : on la simule pour voir le bouton « Lis-moi »
  await p.addInitScript(() => {
    if (!('speechSynthesis' in window)) {
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      window.speechSynthesis = { speaking: false, getVoices: () => [], speak() {}, cancel() {}, addEventListener() {} };
    }
    window.print = () => { window.__imprime = (window.__imprime || 0) + 1; };
  });
  const errs = [];
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
  await p.goto(`${base}/livre.html?l=creer/${id}#p1`, { waitUntil: 'networkidle' });
  return { p, errs };
}
const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert */ } };
const page = async (p, i) => { await p.evaluate((k) => window.livre.allerA(k), i); await p.waitForTimeout(120); };

// ---------- vérifications précises ----------
async function verifierDroitAuteur(p, dossier, W, H) {
  const e = [];
  // page 2 : un vrai trait au pointeur → le tampon « Déjà à toi » apparaît
  await page(p, 1);
  const t = await p.$('.toile-droits');
  await t.scrollIntoViewIfNeeded();
  const r = await t.boundingBox();
  await p.mouse.move(r.x + 30, r.y + 40); await p.mouse.down();
  for (let k = 1; k <= 12; k++) await p.mouse.move(r.x + 30 + k * 15, r.y + 40 + (k % 2) * 30);
  await p.mouse.up();
  if (!(await p.isVisible('.tampon-droits'))) e.push('trait au pointeur : pas de tampon');
  const encre = await p.$eval('.toile-droits', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200) n++; return n; });
  if (encre < 50) e.push('trait au pointeur : rien n\'est dessiné');
  // pages 1, 5, 7, 8 : questionnaires « hypothèse d'abord » (une seule réponse par ligne, réponse cachée avant)
  for (const [k, ligne] of [[0, '[data-oeuvre="idee"]'], [4, '[data-usage="radio"]'], [6, '[data-feuille="2"]'], [7, '[data-protection="1"]']]) {
    // le tour des pages a déjà répondu : on efface les hypothèses gardées, puis on revient sur la page
    await p.evaluate(() => window.livre.garder('hypotheses', []));
    await page(p, k === 1 ? 2 : 1);
    await page(p, k);
    e.push(...await uneSeuleReponse(p, ligne, `page ${k + 1}`));
  }
  // page 6 : Hergé caché tant que l'hypothèse n'est pas verrouillée ; puis la frise donne 2054
  await page(p, 5);
  if (await p.evaluate(() => window.livre.app.hDuree.etat === 'question')) {
    if (!(await p.$eval('[data-auteur="Hergé"]', (b) => b.disabled))) e.push('frise : Hergé touchable avant l\'hypothèse');
    if (/2054/.test(await p.textContent('.appli'))) e.push('frise : 2054 visible avant l\'hypothèse');
    if (await p.$('.hypothese .hyp-comparaison')) e.push('frise : comparaison avant le verrou');
    await p.evaluate(() => window.livre.app.hDuree.parier(2040, { v: 'regle' }));
    await p.waitForTimeout(150);
    if (!/14 ans d'écart/.test(await p.textContent('.hypothese .hyp-comparaison'))) e.push(`frise : comparaison de l'hypothèse ${await p.textContent('.hypothese')}`);
  }
  await p.click('[data-auteur="Hergé"]');
  const txt = await p.textContent('.calcul-droits');
  if (!/2054/.test(txt)) e.push(`frise : Hergé devrait donner 2054 (${txt})`);
  // dernière page : signer et imprimer
  await page(p, 8);
  const t2 = await p.$('.toile-droits'); await t2.scrollIntoViewIfNeeded(); const r2 = await t2.boundingBox();
  await p.mouse.move(r2.x + 50, r2.y + 50); await p.mouse.down(); await p.mouse.move(r2.x + 200, r2.y + 120, { steps: 8 }); await p.mouse.up();
  await p.fill('.champ-droits[aria-label="Ton nom"]', 'Artiste test');
  await p.fill('.champ-droits[aria-label="Titre de l\'œuvre"]', 'Mon dragon');
  await p.click('[data-role="signer"]');
  const cert = await p.textContent('.certificat-droits');
  if (!/Artiste test/.test(cert) || !/Mon dragon/.test(cert)) e.push('certificat : nom ou titre absent');
  await p.click('[data-role="imprimer"]');
  if (!(await p.evaluate(() => window.__imprime))) e.push('certificat : impression non lancée');
  // aperçu d'impression : seule la carte est visible
  await p.evaluate(() => document.body.classList.add('imprime-droits'));
  await p.emulateMedia({ media: 'print' });
  const vis = await p.evaluate(() => ({ carte: !!document.querySelector('#impression-droits .certificat-droits') && getComputedStyle(document.getElementById('impression-droits')).display !== 'none', double: getComputedStyle(document.querySelector('.double-page')).display }));
  if (!vis.carte || vis.double !== 'none') e.push(`aperçu d'impression du certificat : ${JSON.stringify(vis)}`);
  if (dossier) await p.screenshot({ path: `${dossier}/droit-auteur-impression-${W}x${H}.png` });
  await p.emulateMedia({ media: 'screen' });
  await p.evaluate(() => document.body.classList.remove('imprime-droits'));
  return e;
}

/**
 * Une ligne « hypothèse d'abord » : pas de comparaison avant ; une réponse (fausse exprès si possible) verrouille la ligne
 * (les autres cartes sont désactivées), et la comparaison explique sans « essaie encore ».
 */
async function uneSeuleReponse(p, ligne, nom) {
  const e = [];
  const l = await p.$(ligne);
  if (!l) return [`${nom} : ligne ${ligne} absente`];
  if (await l.$('.hyp-comparaison')) return [`${nom} : la réponse est visible avant l'hypothèse`];
  const cartes = await l.$$('.hyp-carte');
  await cartes[cartes.length - 1].click();
  await p.waitForTimeout(80);
  const libres = await l.$$eval('.hyp-carte', (xs) => xs.filter((x) => !x.disabled).length);
  if (libres !== 1) e.push(`${nom} : ${libres} cartes encore touchables après le verrou`);
  const t = await l.$eval('.hyp-comparaison', (x) => x.textContent).catch(() => '');
  if (!/hypothèse/.test(t)) e.push(`${nom} : pas de comparaison (${t})`);
  if (/essaie encore|réessaie/i.test(t)) e.push(`${nom} : la comparaison juge (${t})`);
  return e;
}
/** Répond juste à toutes les lignes : ligne = sélecteur, attendu = (ligne) => valeur */
async function repondreTout(p, sel, attr = 'data-attendu') {
  for (const c of await p.$$(sel)) {
    const v = await c.getAttribute(attr);
    const b = await c.$(`.hyp-carte[data-v="${v}"]:not([disabled])`);
    if (b) await b.click();
  }
}

async function verifierPermis(p) {
  const e = [];
  const n = await p.evaluate(() => window.livre.pages.length);
  await p.evaluate(() => window.livre.garder('hypotheses', []));
  for (let i = 0; i < n; i++) {
    await page(p, i);
    // le tri des dessins : une hypothèse par dessin
    const dessins = await p.$$('[data-dessin]');
    if (dessins.length) {
      e.push(...await uneSeuleReponse(p, '[data-dessin="decalque"]', 'tri des dessins'));
      await repondreTout(p, '[data-dessin]');
      const ok = await p.$$eval('[data-dessin] .hyp-comparaison', (x) => x.length);
      if (ok !== dessins.length) e.push(`tri des dessins : ${ok}/${dessins.length} comparaisons`);
    }
    const cartes = await p.$$('[data-situation]');
    if (cartes.length) {
      e.push(...await uneSeuleReponse(p, '[data-situation="0"]', 'situations'));
      await repondreTout(p, '[data-situation]');
      const ok = await p.$$eval('[data-situation] .hyp-comparaison', (x) => x.length);
      if (ok !== cartes.length) e.push(`situations : ${ok}/${cartes.length} comparaisons`);
      if (!(await p.evaluate(() => window.livre.reussites().situations))) e.push('situations : réussite non gardée');
    }
    // l'atelier de la citation : le verdict n'apparaît qu'après l'hypothèse
    if (await p.$('[data-choix="taille"]')) {
      for (const [k, v] of [['taille', 'phrase'], ['nom', 'true'], ['but', 'expose']]) await p.click(`[data-choix="${k}"] [data-valeur="${v}"]`);
      if (/permise :/.test(await p.textContent('.resultat-citation'))) e.push('citation : verdict visible avant l\'hypothèse');
      await p.click('[data-hypothese-id="citation"] .hyp-carte[data-v="oui"]');
      await p.waitForTimeout(80);
      if (!/courte citation permise/.test(await p.textContent('.resultat-citation'))) e.push(`citation : verdict après l'hypothèse ${await p.textContent('.resultat-citation')}`);
      // changer un choix relance une manche (nouvelle hypothèse, verdict caché)
      await p.click('[data-choix="taille"] [data-valeur="tout"]');
      if (/permise :/.test(await p.textContent('.resultat-citation'))) e.push('citation : l\'ancien verdict reste après un changement');
      if (await p.$('[data-hypothese-id="citation"] .hyp-comparaison')) e.push('citation : pas de nouvelle manche après un changement');
    }
    // le crédit de la photo : trois questions « où est… ? »
    if (await p.$('.credit-photo')) {
      for (const cle of ['auteur', 'licence', 'source']) await p.click(`[data-hypothese-id="credit-${cle}"] .hyp-carte[data-v="${cle}"]`).catch(() => {});
      const trouves = await p.$$eval('.zone-credit.trouve', (x) => x.length);
      if (trouves !== 3) e.push(`crédit : ${trouves}/3 zones trouvées`);
    }
  }
  return e;
}

async function verifierLicences(p) {
  const e = [];
  const n = await p.evaluate(() => window.livre.pages.length);
  let tableau = false, remix = false;
  for (let i = 0; i < n; i++) {
    await page(p, i);
    if (await p.$('[data-licence-ligne="by-nc-nd"]')) {
      tableau = true;
      await p.click('[data-licence-ligne="by-nc-nd"]');
      const permis = await p.$$eval('[data-licence-ligne="by-nc-nd"] [data-permis]', (xs) => xs.map((x) => `${x.dataset.colonne}:${x.dataset.permis}`).join(','));
      if (!/modifier:non/.test(permis) || !/vendre:non/.test(permis) || !/copier:oui/.test(permis)) e.push(`tableau BY-NC-ND : ${permis}`);
    }
    if (await p.$('[data-suivant]')) {
      if (await p.evaluate(() => window.livre.app.hChaine.etat === 'question')) {
        if (!(await p.$eval('[data-suivant="by-nc"]', (b) => b.disabled))) e.push('chaîne : boutons actifs avant l\'hypothèse');
        await p.click('[data-hypothese-id="chaine-nc"] .hyp-carte[data-v="oui"]');
        await p.click('[data-hypothese-id="chaine-nc"] .hyp-verrou');
        await p.waitForTimeout(100);
        if (!/Surprise|surprise/.test(await p.textContent('[data-hypothese-id="chaine-nc"]'))) e.push('chaîne : pas de comparaison');
      }
      if (await p.$eval('[data-suivant="by-nc"]', (b) => b.disabled)) e.push('chaîne : boutons bloqués après l\'hypothèse');
    }
    if (await p.$('[data-remix="a"]')) {
      remix = true;
      if (await p.evaluate(() => window.livre.app.hRemix.etat === 'question')) {
        if (!(await p.$eval('[data-remix="a"]', (x) => x.disabled))) e.push('remix : mélangeur ouvert avant l\'hypothèse');
        if (/possible/.test(await p.textContent('.resultat-remix'))) e.push('remix : résultat visible avant l\'hypothèse');
        await p.evaluate(() => window.livre.app.hRemix.parier('impossible', { v: 'contradiction' }));
        await p.waitForTimeout(100);
      }
      await p.selectOption('[data-remix="a"]', 'by-sa'); await p.selectOption('[data-remix="b"]', 'by-nc');
      const t = await p.textContent('.resultat-remix');
      if (!/impossible|pas possible/i.test(t)) e.push(`remix BY-SA + BY-NC devrait être impossible : ${t}`);
      await p.selectOption('[data-remix="a"]', 'by'); await p.selectOption('[data-remix="b"]', 'by-sa');
      const t2 = await p.textContent('.resultat-remix');
      if (!/CC BY-SA/.test(t2)) e.push(`remix BY + BY-SA devrait donner CC BY-SA : ${t2}`);
    }
  }
  if (!tableau) e.push('pas de tableau des licences');
  if (!remix) e.push('pas d\'atelier de remix');
  return e;
}

async function verifierMaLicence(p, dossier, W, H) {
  const e = [];
  const n = await p.evaluate(() => window.livre.pages.length);
  // trouver la page du questionnaire
  let q = -1;
  for (let i = 0; i < n; i++) { await page(p, i); if (await p.$('.questionnaire-licence')) { q = i; break; } }
  if (q < 0) return ['pas de questionnaire'];
  const chemins = [
    [{ permission: false }, 'tous-droits'],
    [{ permission: true, toutDonner: true }, 'cc0'],
    [{ permission: true, toutDonner: false, modifier: true, pareil: true, vendre: true }, 'by-sa'],
    [{ permission: true, toutDonner: false, modifier: true, pareil: false, vendre: true }, 'by'],
    [{ permission: true, toutDonner: false, modifier: false, vendre: true }, 'by-nd'],
    [{ permission: true, toutDonner: false, modifier: true, pareil: false, vendre: false }, 'by-nc'],
    [{ permission: true, toutDonner: false, modifier: true, pareil: true, vendre: false }, 'by-nc-sa'],
    [{ permission: true, toutDonner: false, modifier: false, vendre: false }, 'by-nc-nd'],
  ];
  for (const [rep, attendu] of chemins) {
    await page(p, q);
    await p.click('[data-role="recommencer"]');
    for (let k = 0; k < 6; k++) {
      const qid = await p.$eval('.questionnaire-licence', (x) => x.dataset.question || '');
      if (!qid) break;
      await p.click(`.questionnaire-licence [data-reponse="${rep[qid] ? 'oui' : 'non'}"]`);
      await p.waitForTimeout(40);
    }
    const obtenu = await p.$eval('.questionnaire-licence', (x) => x.dataset.licence || '');
    if (obtenu !== attendu) e.push(`chemin ${JSON.stringify(rep)} : obtenu ${obtenu}, attendu ${attendu}`);
  }
  // le badge : nom, année ; export pour la BD
  await page(p, q);
  await p.click('[data-role="recommencer"]');
  for (const r of ['oui', 'non', 'oui', 'oui', 'non']) { if (!(await p.$eval('.questionnaire-licence', (x) => x.dataset.question || ''))) break; await p.click(`.questionnaire-licence [data-reponse="${r}"]`); }
  const nom = await p.$('.champ-droits[aria-label="Ton nom"]');
  if (nom) { await nom.fill('Sacha'); await nom.dispatchEvent('input'); }
  // pages suivantes : badge, autocollants, BD
  let badge = false, autocollants = false, bd = false;
  for (let i = q; i < n; i++) {
    await page(p, i);
    if (await p.$('.apercu-badge svg')) { badge = true; const t = await p.textContent('.apercu-badge'); if (!/Sacha/.test(t)) e.push('badge : nom absent'); }
    if (await p.$('.appli .planche-autocollants')) {
      autocollants = true;
      const k = await p.$$eval('.appli .planche-autocollants svg', (x) => x.length);
      if (k < 8) e.push(`autocollants : ${k} seulement`);
      await p.click('[data-role="imprimer-autocollants"]');
      await p.evaluate(() => document.body.classList.add('imprime-droits'));
      await p.emulateMedia({ media: 'print' });
      const vis = await p.evaluate(() => getComputedStyle(document.querySelector('.double-page')).display === 'none' && document.querySelectorAll('#impression-droits svg').length >= 8);
      if (!vis) e.push('aperçu d\'impression des autocollants : incorrect');
      if (dossier) await p.screenshot({ path: `${dossier}/ma-licence-impression-${W}x${H}.png` });
      await p.emulateMedia({ media: 'screen' }); await p.evaluate(() => document.body.classList.remove('imprime-droits'));
    }
    if (await p.$('[data-role="pour-bd"]')) {
      bd = true;
      await p.click('[data-role="pour-bd"]');
      const b = await p.evaluate(async () => { const m = await import('./rayons/creer/droits/badge.js'); return m.dernierBadge(); });
      if (!b || b.type !== 'badge' || b.licence !== 'CC BY-NC-SA' || b.auteur !== 'Sacha') e.push(`badge pour la BD : ${JSON.stringify(b)}`);
      const json = await p.textContent('.json-badge');
      try { if (JSON.parse(json).type !== 'badge') e.push('JSON du badge : type'); } catch (x) { e.push('JSON du badge illisible'); }
    }
  }
  if (!badge) e.push('pas d\'aperçu du badge');
  if (!autocollants) e.push('pas de planche d\'autocollants');
  if (!bd) e.push('pas d\'export pour la BD');
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const { p, errs } = await ouvrir(b, base, id, W, H);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await page(p, i);
          if (!(await p.$('.texte .bouton-lire'))) errs.push(`page ${i + 1} : pas de « Lis-moi »`);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          const montre = await p.$$('.texte button[data-action]');
          if (!montre.length) errs.push(`page ${i + 1} : pas de « Montre-moi »`);
          for (const x of montre) { await toucher(x); await p.waitForTimeout(120); }
          for (const x of (await p.$$('.appli button')).slice(0, 14)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(40);
          }
          const petits = await p.$$eval('.appli button:not(.frise-auteur)', (xs) => xs.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 40).map((x) => x.textContent.trim().slice(0, 20)));
          if (petits.length) errs.push(`page ${i + 1} : boutons trop petits (${petits.slice(0, 3).join(' | ')})`);
          await p.waitForTimeout(200);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (id === 'droit-auteur') errs.push(...await verifierDroitAuteur(p, dossier, W, H));
        if (id === 'permis-interdit') errs.push(...await verifierPermis(p));
        if (id === 'licences') errs.push(...await verifierLicences(p));
        if (id === 'ma-licence') errs.push(...await verifierMaLicence(p, dossier, W, H));
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
