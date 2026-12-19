// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt un livre du rayon cartes page par page : répond d'abord à chaque « 🔬 Mon hypothèse » (règle du 19/12 :
// hypothèse d'abord), puis clique chaque « Montre-moi », les boutons du simulateur, et quelques cartes ;
// relève les erreurs console ; capture chaque page.
// Vérifie aussi, pour chaque hypothèse : la réponse écrite (data-quand="hypothese-<id>") est cachée avant le verrou,
// le simulateur est bloqué tant qu'une prédiction attend, une seule réponse (plus de bouton de verrou ni de carte
// libre après), et la comparaison est bien là.
// usage : node tests/cartes-parcours.cjs <adresse du livre> <dossier captures> [largeur hauteur]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [url, dossier, w = 1280, h = 800] = process.argv.slice(2);
  fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const errs = [];
  const fautes = [];
  // Répond à toutes les hypothèses visibles encore ouvertes (première carte, ou le nombre proposé), en vérifiant la démarche
  async function repondre(p, page) {
    for (let tour = 0; tour < 8; tour++) {
      const ouvertes = await p.$$('.hypothese:visible:has(.hyp-verrou), .hypothese.hyp-compacte:visible:has(.hyp-carte:not([disabled]):not(.choisie))');
      if (!ouvertes.length) return;
      const h = ouvertes[0];
      const id = await h.getAttribute('data-hypothese-id');
      const cachee = await p.evaluate((i) => [...document.querySelectorAll(`[data-quand="hypothese-${i}"]`)].every((n) => n.classList.contains('cache')), id);
      if (!cachee) fautes.push(`p${page} ${id} : la réponse écrite est visible avant le verrou`);
      const simLibre = await p.evaluate(() => [...document.querySelectorAll('.simulateur.bloque')].some((s) => s.offsetParent && [...s.querySelectorAll('.boutons-sim button')].some((b) => !b.disabled)));
      if (simLibre) fautes.push(`p${page} ${id} : simulateur bloqué mais boutons actifs`);
      const carte = await h.$('.hyp-carte:not([disabled])');
      if (carte) await carte.click();
      await p.waitForTimeout(60);
      const raison = await h.$('.hyp-raison');
      if (raison) await raison.click();
      const verrou = await h.$('.hyp-verrou');
      if (verrou) await verrou.click();
      try { await p.waitForSelector(`[data-hypothese-id="${id}"] .hyp-comparaison`, { timeout: 8000 }); }
      catch { fautes.push(`p${page} ${id} : pas de comparaison après le verrou`); return; }
      const apres = await p.evaluate((i) => { const r = document.querySelector(`[data-hypothese-id="${i}"]`); return { verrou: !!r.querySelector('.hyp-verrou'), libres: r.querySelectorAll('.hyp-carte:not([disabled]):not(.choisie)').length }; }, id);
      if (apres.verrou || apres.libres) fautes.push(`p${page} ${id} : on peut encore répondre après le verrou`);
      if (await p.evaluate((i) => [...document.querySelectorAll(`[data-quand="hypothese-${i}"]`)].some((n) => n.classList.contains('cache')), id)) fautes.push(`p${page} ${id} : la réponse écrite reste cachée après le verrou`);
    }
  }
  try {
    const p = await b.newPage({ viewport: { width: +w, height: +h } });
    p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
    await p.goto(url.replace(/#.*$/, '') + '#p1', { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear());
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const nb = await p.evaluate(() => window.livre.pages.length);
    for (let i = 0; i < nb; i++) {
      await p.evaluate((k) => window.livre.allerA(k), i);
      await p.waitForTimeout(150);
      // d'abord les hypothèses (pari, prédiction, questions), puis une 2e manche s'il y en a
      await repondre(p, i + 1);
      const refaire = await p.$('.texte .hyp-refaire:visible');
      if (refaire) { await refaire.click(); await p.waitForTimeout(100); await repondre(p, i + 1); }
      // chaque bouton Montre-moi visible (on les relit à chaque fois : le texte peut changer)
      for (let k = 0; k < 12; k++) {
        const boutons = await p.$$('.texte button.montre:visible');
        if (k >= boutons.length) break;
        await boutons[k].click();
        await p.waitForTimeout(120);
      }
      // simulateur
      for (const t of ['× 1', '× 10', '× 10 000']) {
        const s = await p.$(`.appli .simulateur:visible button:not([disabled]):has-text("${t}")`);
        if (s) { await s.click(); await p.waitForTimeout(80); }
      }
      // quelques cartes de la grille
      const cartes = await p.$$('.appli .grille-cartes:visible .carte:not(.grisee)');
      for (const c of cartes.slice(0, 3)) { await c.click(); await p.waitForTimeout(40); }
      // boutons propres à l'appli (marqués data-essai) : on les touche aussi
      const autres = await p.$$('.appli [data-essai]:visible');
      for (const a of autres.slice(0, 6)) { try { await a.click({ timeout: 500 }); } catch {} await p.waitForTimeout(60); }
      await repondre(p, i + 1); // une hypothèse qui n'apparaît qu'après un geste
      await p.waitForTimeout(250);
      await p.screenshot({ path: `${dossier}/p${String(i + 1).padStart(2, '0')}.png` });
    }
    console.log(`${nb} pages parcourues`);
  } finally {
    await b.close();
  }
  console.log(fautes.length ? `démarche :\n${fautes.join('\n')}` : 'démarche : hypothèses verrouillées, réponses cachées avant, comparaisons présentes');
  console.log(errs.length ? errs.join('\n') : 'aucune erreur');
  process.exit(errs.length || fautes.length ? 1 : 0);
})();
