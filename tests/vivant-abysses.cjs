// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page de chaque livre de la planche « Les abysses » : clique chaque « Montre-moi »,
// essaie les boutons et curseurs de l'appli, joue un peu aux jeux, et relève les erreurs de la console
// (et les images ou fichiers qui ne se chargent pas).
// Hypothèse d'abord (19/12) : sur chaque page, chaque « 🔬 Mon hypothèse » est d'abord vérifiée (réponse écrite cachée,
// appli voilée), puis on y répond UNE fois ; après le verrou : plus de bouton de verrou, cartes figées, comparaison
// affichée, réponse écrite visible, voile enlevé. Chaque taille part d'un stockage neuf (contexte neuf).
// usage : node tests/vivant-abysses.cjs http://127.0.0.1:8812 [largeur hauteur] [dossier-captures]
//         sans largeur : les trois tailles 1280×800, 1024×768, 800×1200
const { chromium } = require('playwright');
const LIVRES = ['descente', 'couleurs-abysses', 'bioluminescence', 'neige-marine', 'sources-chaudes', 'chute-de-baleine', 'fabrique-abysses'];
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
// nombre d'hypothèses attendues par livre (règle « hypothèse d'abord » : ne pas en perdre en route)
const HYPOTHESES = { descente: 4, 'couleurs-abysses': 5, bioluminescence: 3, 'neige-marine': 4, 'sources-chaudes': 2, 'chute-de-baleine': 2, 'fabrique-abysses': 3 };
(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : TAILLES;
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0, montres = 0, hypotheses = 0;
  const cliquer = async (p, x) => { try { if (await x.isVisible() && await x.isEnabled()) { await x.click({ timeout: 1500 }); await p.waitForTimeout(60); return true; } } catch (e) { /* recouvert : on passe */ } return false; };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const ctx = await b.newContext({ viewport: { width: W, height: H } });
        const p = await ctx.newPage();
        let vues = 0;
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(`HTTP ${r.status()}: ${r.url()}`); });
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(120);
          // chaque « 🔬 Mon hypothèse » de la page : réponse cachée avant, une seule réponse, comparaison après
          for (const id of await p.$$eval('.texte .hypothese', (t) => t.map((x) => x.dataset.hypotheseId))) {
            const Hy = `.texte .hypothese[data-hypothese-id="${id}"]`;
            if (!(await p.$(`${Hy} .hyp-verrou`))) { errs.push(`page ${i + 1} : hypothèse ${id} déjà verrouillée à l'arrivée`); continue; }
            const quand = `.texte [data-quand="hypothese-${id}"]`;
            if (await p.$(quand) && await p.isVisible(quand)) errs.push(`page ${i + 1} : la réponse écrite de ${id} est visible avant le verrou`);
            const voile = !!(await p.$('.appli .aby-voile'));
            const carte = await p.$(`${Hy} .hyp-carte`); if (carte) await carte.click();
            const raison = await p.$(`${Hy} .hyp-raison`); if (raison) await raison.click();
            await p.click(`${Hy} .hyp-verrou`);
            try { await p.waitForSelector(`${Hy} .hyp-comparaison`, { timeout: 6000 }); } catch (e) { errs.push(`page ${i + 1} : pas de comparaison pour ${id}`); continue; }
            vues++;
            if (await p.$(`${Hy} .hyp-verrou`)) errs.push(`page ${i + 1} : ${id} peut encore être verrouillée`);
            if (await p.$(`${Hy} .hyp-carte:not([disabled]):not(.choisie)`)) errs.push(`page ${i + 1} : ${id} : on peut encore changer de carte`);
            if (await p.$(`${Hy} .hyp-curseur:not([disabled])`)) errs.push(`page ${i + 1} : ${id} : on peut encore changer de nombre`);
            if ((await p.textContent(`${Hy} .hyp-comparaison`)).trim().length < 15) errs.push(`page ${i + 1} : ${id} : comparaison vide`);
            if (await p.$(quand) && !(await p.isVisible(quand))) errs.push(`page ${i + 1} : la réponse écrite de ${id} n'apparaît pas après le verrou`);
            if (voile && !(await p.$('.texte .hypothese .hyp-verrou')) && await p.$('.appli .aby-voile')) errs.push(`page ${i + 1} : l'appli reste voilée après ${id}`);
          }
          // chaque « Montre-moi » de la page
          for (const x of await p.$$('.texte button[data-action]')) { if (await cliquer(p, x)) montres++; await p.waitForTimeout(150); }
          // les boutons de choix de l'appli (couleurs, traits, onglets…)
          const choix = await p.$$('.appli .aby-choix button');
          for (let k = 0; k < choix.length; k += 3) await cliquer(p, choix[k]);
          // les curseurs
          for (const r of await p.$$('.appli input[type=range]')) {
            if (!(await r.isVisible())) continue;
            await r.evaluate((e) => { e.value = String((Number(e.min) + Number(e.max)) / 2); e.dispatchEvent(new Event('input', { bubbles: true })); });
          }
          // les boutons des jeux et des applis (sauf ceux qui recommencent)
          for (const x of await p.$$('.appli .aby-jeu-barre button, .appli .aby-neige button')) await cliquer(p, x);
          // la colonne de la descente : on la fait défiler, on touche un animal et un record
          const col = await p.$('.aby-colonne');
          if (col) {
            await col.evaluate((e) => { e.scrollTop = e.scrollHeight / 3; e.dispatchEvent(new Event('scroll')); });
            await p.waitForTimeout(100);
            const nom = await p.$('.aby-nom-bete'); if (nom) await cliquer(p, nom);
          }
          // les étages de la fabrique
          const v = await p.$('.aby-verdict'); if (v) await cliquer(p, v);
          // le schéma de la source chaude
          const svg = await p.$('.aby-source svg'); if (svg) { try { await svg.click({ position: { x: 200, y: 120 }, timeout: 1000 }); } catch (e) { /* */ } }
          await p.waitForTimeout(200);
          // la page ne doit jamais afficher « undefined », « NaN » ou « null »
          const t = await p.evaluate(() => document.body.innerText);
          for (const mot of ['undefined', 'NaN', 'null']) if (new RegExp(`\\b${mot}\\b`).test(t)) errs.push(`page ${i + 1} : « ${mot} » affiché`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (vues !== HYPOTHESES[id]) errs.push(`${vues} hypothèses vérifiées au lieu de ${HYPOTHESES[id]}`);
        hypotheses += vues;
        console.log(`${W}×${H} ${id} (${n} pages, ${vues} hypothèses) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await ctx.close();
      }
    }
    // Retour sur une page : l'hypothèse est remontrée verrouillée et l'appli n'est plus voilée ;
    // la fabrique : « Une autre version » remet le voile (nouvelle prédiction avant de revoir le juge).
    {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
      const p = await ctx.newPage();
      const e = [];
      await p.goto(`${base}/livre.html?l=vivant/couleurs-abysses#p3`, { waitUntil: 'networkidle' });
      if (!(await p.$('.appli .aby-voile'))) e.push('couleurs p3 : le labo n\'est pas voilé avant l\'hypothèse');
      await p.fill('[data-hypothese-id=poisson-rouge] .hyp-champ', '30'); await p.press('[data-hypothese-id=poisson-rouge] .hyp-champ', 'Enter');
      await p.click('[data-hypothese-id=poisson-rouge] .hyp-verrou');
      await p.waitForSelector('[data-hypothese-id=poisson-rouge] .hyp-comparaison');
      if (!/fois|proche/.test(await p.textContent('[data-hypothese-id=poisson-rouge] .hyp-comparaison'))) e.push('couleurs p3 : l\'écart n\'est pas chiffré');
      await p.evaluate(() => window.livre.allerA(3)); await p.waitForTimeout(300);
      await p.evaluate(() => window.livre.allerA(2)); await p.waitForTimeout(500);
      if (!(await p.$('[data-hypothese-id=poisson-rouge] .hyp-comparaison'))) e.push('couleurs p3 : en revenant, l\'hypothèse n\'est pas remontrée');
      if (await p.$('.appli .aby-voile')) e.push('couleurs p3 : en revenant, le labo reste voilé');
      await p.evaluate(() => window.livre.allerA(4)); await p.waitForTimeout(400);
      await p.click('[data-hypothese-id=cachette] .hyp-carte[data-v=bleu]'); await p.click('[data-hypothese-id=cachette] .hyp-verrou');
      await p.waitForSelector('[data-hypothese-id=cachette] .hyp-comparaison');
      if (!/on te voit encore/.test(await p.textContent('[data-hypothese-id=cachette] .hyp-comparaison'))) e.push('couleurs p5 : le bleu n\'est pas expliqué');
      await p.goto(`${base}/livre.html?l=vivant/fabrique-abysses#p6`, { waitUntil: 'networkidle' });
      await p.click('[data-hypothese-id=roi] .hyp-verrou');
      await p.waitForSelector('[data-hypothese-id=roi] .hyp-comparaison');
      if (!/Verdict du juge/.test(await p.textContent('[data-hypothese-id=roi] .hyp-comparaison'))) e.push('fabrique p6 : pas de verdict dans la comparaison');
      if (await p.$('.appli .aby-voile')) e.push('fabrique p6 : le juge reste voilé après la prédiction');
      await p.click('[data-hypothese-id=roi] .hyp-refaire');
      if (!(await p.$('.appli .aby-voile'))) e.push('fabrique p6 : « Une autre version » ne revoile pas le juge');
      console.log(`retours et nouvelles manches : ${e.length ? e.join(' | ') : 'aucune erreur'}`);
      total += e.length;
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(`${montres} « Montre-moi » cliqués, ${hypotheses} hypothèses verrouillées puis comparées`);
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
