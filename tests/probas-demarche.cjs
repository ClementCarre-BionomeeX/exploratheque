// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord » dans le rayon Probabilités (règle de Clément du 19/12) : pour chaque page convertie,
//   - une seule hypothèse « 🔬 Mon hypothèse », sans comparaison avant le verrou ;
//   - la réponse est cachée avant : texte data-quand="hypothese-<id>" caché, boutons data-apres bloqués,
//     ce qui dirait la réponse dans l'appli flouté (voile) ;
//   - après le verrou : la comparaison est là, sans juger (« faux », « réessaie »), le texte et les boutons s'ouvrent,
//     le voile s'en va, et une 2e réponse est refusée (verrou unique) ;
//   - en revenant sur la page, l'hypothèse est remontrée verrouillée (sauf les défis de l'atelier, une manche par règle) ;
//   - pas de défilement horizontal, aucune erreur console ; trois tailles d'écran.
// usage : node tests/probas-demarche.cjs http://127.0.0.1:8872 [dossier-captures]
const { chromium } = require('playwright');
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
// [livre, page (1…), id, pari, voile attendu ?]
const CAS = [
  ['somme-deux-des', 1, 'somme-frequente', 6, true],
  ['somme-deux-des', 3, 'cases-7', 6, true],
  ['somme-deux-des', 6, 'dix-mille', 'colle', true],
  ['somme-deux-des', 7, 'quatre-courses', 'meme', true],
  ['somme-deux-des', 8, 'd4d6', 1, true],
  ['somme-deux-des', 9, 'd6d12', 7, true],
  ['au-moins', 3, 'd20-15', 'plus', true],
  ['au-moins', 4, '2d6-8', 'moins', true],
  ['au-moins', 6, 'lancers-8', 4000, true],
  ['au-moins', 7, 'choix10', 'd20', true],
  ['meilleur-de-deux', 1, 'meilleur-frequent', 6, true],
  ['meilleur-de-deux', 2, 'cases-6', 12, true],
  ['meilleur-de-deux', 3, 'avantage-20', 'quatre', true],
  ['attendre-le-6', 1, 'moyenne-6', 3, true],
  ['attendre-le-6', 3, 'plus-frequent', 6, true],
  ['attendre-le-6', 4, 'memoire', 'plus', false],
  ['attendre-le-6', 6, 'moyenne-20', 20, true],
  ['classiques', 2, 'faire-18', '3d6', true],
  ['classiques', 4, 'cloches', '3d6', true],
  ['classiques', 5, 'moyenne-4d6', 12, true],
  ['classiques', 7, 'dix-d10', 'oui', true],
  ['classiques', 8, 'deux-d3', 4, true],
  ['non-transitifs', 1, 'meilleur', 'Rouge', true],
  ['non-transitifs', 2, 'cases-rouge', 18, true],
  ['non-transitifs', 3, 'contre-bleu', 'Vert', true],
  ['non-transitifs', 4, 'mille-duels', 500, true],
  ['non-transitifs', 6, 'efron', 2, true],
  ['forme-des', 5, 'six-triangles', 'coin', true],
  ['forme-des', 6, 'euler', 30, true],
  ['forme-des', 14, 'arete-haut', 'face', true],
  ['forme-des', 15, 'd7-lancers', 1400, true],
  ['atelier-blocs', 8, 'ou-six', 12, false],
  ['atelier-blocs', 12, 'defi-sept', 7, true],
  ['atelier-blocs', 13, 'defi-quinze', 40, true],
  ['atelier-blocs', 14, 'defi-douze', 'oui', true],
  ['atelier-blocs', 15, 'defi-duel', 50, true],
  ['atelier-blocs', 16, 'defi-six', 50, true],
];
const JUGE = /faux|réessaie|raté|perdu/i;

(async () => {
  const [base, dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const [L, H] of TAILLES) {
      const ctx = await b.newContext({ viewport: { width: L, height: H }, hasTouch: L === 1024 });
      const p = await ctx.newPage();
      const errs = [];
      const verifier = (cond, msg) => { if (!cond) errs.push(`échec : ${msg}`); };
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
      p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
      let livreOuvert = null;
      for (const [livre, page, id, pari, voile] of CAS) {
        const ou = `${livre} p${page} (${id})`;
        if (livreOuvert !== livre) {
          await p.goto(`${base}/livre.html?l=probabilites/${livre}#p1`, { waitUntil: 'networkidle' });
          await p.evaluate(() => localStorage.clear());
          await p.reload({ waitUntil: 'networkidle' });
          await p.waitForFunction(() => window.livre && window.livre.app);
          if (livre === 'atelier-blocs') await p.waitForFunction(() => window.livre.app.sim, null, { timeout: 15000 });
          livreOuvert = livre;
        }
        await p.evaluate((k) => window.livre.allerA(k), page - 1);
        await p.waitForTimeout(250);
        if (livre === 'atelier-blocs' && id.startsWith('defi-')) {
          // une règle finie (2D6) pour pouvoir prédire
          await p.evaluate(() => window.livre.app.charger({ des: [{ n: 3, faces: 6 }], relances: [], etapes: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'somme' } }] }));
          await p.waitForTimeout(400);
        }
        const avant = await p.evaluate((i) => {
          const z = window.livre.zoneTexte;
          return {
            nb: z.querySelectorAll('.hypothese').length,
            la: !!z.querySelector(`.hypothese[data-hypothese-id="${i}"]`),
            comparaison: !!z.querySelector('.hyp-comparaison'),
            cachees: [...z.querySelectorAll(`[data-quand="hypothese-${i}"]`)].map((x) => x.classList.contains('cache')),
            bloques: [...z.querySelectorAll(`[data-apres="${i}"]`)].map((x) => x.disabled),
            voiles: document.querySelectorAll('.appli .proba-voile, .appli .proba-voile-exact, .appli .proba-voile-res').length,
            deborde: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        }, id);
        verifier(avant.nb === 1 && avant.la, `${ou} : une seule hypothèse sur la page (${avant.nb})`);
        verifier(!avant.comparaison, `${ou} : pas de comparaison avant le verrou`);
        verifier(avant.cachees.every(Boolean), `${ou} : la réponse écrite est cachée avant le verrou`);
        verifier(avant.bloques.every(Boolean), `${ou} : les boutons qui montrent la réponse sont bloqués avant le verrou`);
        verifier(!voile || avant.voiles > 0, `${ou} : ce qui dit la réponse est flouté avant le verrou`);
        verifier(!avant.deborde, `${ou} : pas de défilement horizontal`);
        if (dossier) await p.screenshot({ path: `${dossier}/demarche-${livre}-p${page}-avant-${L}x${H}.png` });
        await p.evaluate((x) => document.querySelector(`.texte .hypothese[data-hypothese-id="${x.id}"]`).hypothese.parier(x.pari, null), { id, pari });
        await p.waitForFunction((i) => document.querySelector(`.texte .hypothese[data-hypothese-id="${i}"] .hyp-comparaison`), id, { timeout: 20000 }).catch(() => {});
        await p.waitForTimeout(150);
        const apres = await p.evaluate((i) => {
          const z = window.livre.zoneTexte;
          const h = z.querySelector(`.hypothese[data-hypothese-id="${i}"]`);
          const c = h && h.querySelector('.hyp-comparaison');
          return {
            comparaison: c ? c.textContent : null,
            verrou: h ? h.querySelectorAll('.hyp-verrou').length : -1,
            cachees: [...z.querySelectorAll(`[data-quand="hypothese-${i}"]`)].map((x) => x.classList.contains('cache')),
            bloques: [...z.querySelectorAll(`[data-apres="${i}"]`)].map((x) => x.disabled),
            voiles: document.querySelectorAll('.appli .proba-voile, .appli .proba-voile-exact, .appli .proba-voile-res').length,
          };
        }, id);
        verifier(apres.comparaison, `${ou} : la comparaison apparaît après le verrou`);
        verifier(apres.comparaison && !JUGE.test(apres.comparaison), `${ou} : la comparaison ne juge pas (« ${(apres.comparaison || '').slice(0, 90)} »)`);
        verifier(apres.verrou === 0, `${ou} : plus de bouton de verrou`);
        verifier(apres.cachees.every((x) => !x), `${ou} : la réponse écrite apparaît après le verrou`);
        verifier(apres.bloques.every((x) => !x), `${ou} : les boutons s'ouvrent après le verrou`);
        verifier(apres.voiles === 0, `${ou} : plus de voile après le verrou (${apres.voiles})`);
        const encore = await p.evaluate((i) => document.querySelector(`.texte .hypothese[data-hypothese-id="${i}"]`).hypothese.parier(null, null), id);
        verifier(encore === false, `${ou} : une 2e réponse est refusée`);
        if (dossier) await p.screenshot({ path: `${dossier}/demarche-${livre}-p${page}-apres-${L}x${H}.png` });
        // page suivante puis retour : pas de voile qui traîne, l'hypothèse est remontrée (sauf défis de l'atelier)
        await p.evaluate((k) => window.livre.allerA(k), page);
        await p.waitForTimeout(150);
        const suivante = await p.evaluate(() => ({ voiles: document.querySelectorAll('.appli .proba-voile, .appli .proba-voile-exact, .appli .proba-voile-res').length, hyp: !!window.livre.zoneTexte.querySelector('.hypothese .hyp-verrou') }));
        verifier(suivante.hyp || suivante.voiles === 0, `${ou} : aucun voile sur la page suivante sans hypothèse`);
        await p.evaluate((k) => window.livre.allerA(k), page - 1);
        await p.waitForTimeout(400);
        if (!id.startsWith('defi-')) {
          const retour = await p.evaluate((i) => !!document.querySelector(`.texte .hypothese[data-hypothese-id="${i}"] .hyp-comparaison`), id);
          verifier(retour, `${ou} : en revenant, l'hypothèse est remontrée verrouillée`);
        }
      }
      // atelier : changer la règle après la comparaison redemande une prédiction (et revoile les chances)
      await p.evaluate(() => window.livre.allerA(11));
      await p.waitForTimeout(250);
      await p.evaluate(() => window.livre.app.charger({ des: [{ n: 3, faces: 3 }], relances: [], etapes: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'somme' } }, { t: 'calc', verbe: 'ajouter', quoi: { f: 'nombre', p: 1 } }] }));
      await p.waitForTimeout(400);
      await p.evaluate(() => document.querySelector('.texte .hypothese').hypothese.parier(7));
      await p.waitForTimeout(200);
      verifier(await p.evaluate(() => !!window.livre.reussites().sept), 'atelier : défi du 7 réussi après la prédiction');
      await p.evaluate(() => window.livre.app.charger({ des: [{ n: 3, faces: 6 }], relances: [], etapes: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'somme' } }] }));
      await p.waitForTimeout(500);
      const re = await p.evaluate(() => ({ etat: document.querySelector('.texte .hypothese').hypothese.etat, voiles: document.querySelectorAll('.appli .proba-voile-res').length }));
      verifier(re.etat === 'question' && re.voiles > 0, `atelier : une nouvelle règle redemande une prédiction (${JSON.stringify(re)})`);
      console.log(`${L}×${H} (${CAS.length} hypothèses) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
