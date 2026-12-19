// SPDX-License-Identifier: LGPL-3.0-or-later
// Audit « démarche scientifique » (règle de Clément du 19/12, ECRIRE-UN-LIVRE.md « Hypothèse d'abord, réponse ensuite »).
// Ouvre chaque livre de chaque rayon, passe chaque page, et relève ce que l'enfant peut faire :
//   boutons du texte (data-action), boutons « pari », questions à choix, défis, réussites, composant « 🔬 Mon hypothèse »…
// Puis classe chaque page qui a une interaction :
//   (a) hypothèse puis vérification   — l'enfant prédit / choisit UNE réponse avant de voir, puis on compare
//   (b) essai-erreur possible          — on peut recliquer jusqu'à la bonne réponse, ou tâtonner sans réfléchir
//   (c) clic sans enjeu                — « Montre-moi », exploration libre : on clique pour voir, sans question
// La classe automatique (repérée dans la page) est remplacée par la revue humaine de tests/demarche-revue.cjs
// (lecture du code et des pages), qui donne aussi la note et la conversion prévue ou faite.
// Écrit tests/demarche-inventaire.json et DEMARCHE-SCIENTIFIQUE.md à la racine.
// usage : node tests/audit-demarche.cjs http://127.0.0.1:8872 [rayon…]   (sans rayon : tous)
//         node tests/audit-demarche.cjs --ecrire   (réécrit seulement le .md depuis l'inventaire et la revue)
const fs = require('fs');
const path = require('path');
const RACINE = path.join(__dirname, '..');
const INVENTAIRE = path.join(__dirname, 'demarche-inventaire.json');

const MOTS_PARI = /\b(pari|parie|paries|parier|hypoth[eè]se|pr[ée]di[st]|devine|à ton avis|estime|estimation)\b/i;
const MOTS_DEFI = /\b(d[ée]fi|à toi|trouve|essaie|réussi[rs]?|bravo|score|record)\b/i;
const MOTS_JUGE = /(essaie encore|réessaie|pas ça|non,|raté|faux)/i;

async function crawler(base, rayonsVoulus) {
  const { chromium } = require('playwright');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  const rayons = await p.evaluate(async () => {
    const { rayons } = await import('/rayons/catalogue.js');
    return rayons.map((r) => ({ id: r.id, titre: r.titre, livres: r.planches.flatMap((pl) => pl.livres.map((l) => ({ id: l.id, titre: l.titre, url: l.url || null, bientot: !!l.bientot, planche: pl.titre, extra: '' }))) }));
  });
  const ancien = fs.existsSync(INVENTAIRE) ? JSON.parse(fs.readFileSync(INVENTAIRE, 'utf8')) : { rayons: [] };
  // Livres ouverts depuis un autre livre (pas dans les catalogues) : on les audite aussi
  const EXTRAS = { atomes: [{ id: 'element', titre: 'Fiche d\'un élément (118 fiches, un seul modèle)', planche: 'fiches', extra: '&z=19' }] };
  for (const r of rayons) for (const x of EXTRAS[r.id] || []) r.livres.push(x);
  const sortie = { date: new Date().toISOString().slice(0, 10), rayons: [] };
  for (const r of rayons) {
    if (rayonsVoulus.length && !rayonsVoulus.includes(r.id)) { const vieux = ancien.rayons.find((x) => x.id === r.id); if (vieux) sortie.rayons.push(vieux); continue; }
    const R = { id: r.id, titre: r.titre, livres: [] };
    for (const l of r.livres) {
      const L = { id: l.id, titre: l.titre, planche: l.planche, pages: [] };
      if (l.url) { L.horsLivre = `appli à part (${l.url})`; R.livres.push(L); continue; }
      if (l.bientot) { L.horsLivre = 'pas encore écrit (bientôt)'; R.livres.push(L); continue; }
      const extra = l.extra || '';
      try {
        await p.goto(`${base}/livre.html?l=${r.id}/${l.id}${extra}#p1`, { waitUntil: 'networkidle', timeout: 30000 });
        await p.waitForFunction(() => window.livre && window.livre.pages, null, { timeout: 15000 });
      } catch (e) { L.horsLivre = `ne s'ouvre pas : ${e.message.split('\n')[0]}`; R.livres.push(L); continue; }
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        const info = await p.evaluate(async (k) => {
          try { window.livre.allerA(k); } catch (e) { return { erreur: e.message }; }
          await new Promise((res) => setTimeout(res, 180));
          const L = window.livre; const pg = L.pages[k];
          const T = L.zoneTexte; const A = L.zoneAppli;
          const lab = (x) => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 50);
          const tb = [...T.querySelectorAll('button')].filter((x) => !x.closest('.hypothese'));
          const actions = tb.filter((x) => x.dataset.action).map((x) => ({ a: x.dataset.action, t: lab(x), d: Object.keys(x.dataset).filter((c) => c !== 'action').length }));
          const parAction = {};
          for (const x of actions) parAction[x.a] = (parAction[x.a] || 0) + 1;
          const ab = [...A.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.closest('.hypothese'));
          const texte = T.innerText;
          const appTexte = A.innerText.slice(0, 4000);
          return {
            titre: pg.titre || '', chapitre: pg.chapitre || '',
            actions,
            choixMultiples: Object.entries(parAction).filter(([, c]) => c >= 2).map(([a]) => a),
            autresBoutonsTexte: tb.filter((x) => !x.dataset.action).map(lab).slice(0, 8),
            boutonsAppli: ab.length, exemplesAppli: ab.slice(0, 10).map(lab),
            champsAppli: A.querySelectorAll('input, select, textarea').length,
            hypothese: document.querySelectorAll('.hypothese').length,
            pariAppli: A.querySelectorAll('.boite-pari-sci, .pari, [data-pari]').length,
            motsPari: (texte.match(/\b(pari|parie|paries|parier|hypoth[eè]se|pr[ée]di[st]|devine|à ton avis|estime)\b/gi) || []).length,
            motsDefi: (texte.match(/\b(d[ée]fi|à toi|trouve|essaie)\b/gi) || []).length,
            appliDefi: /\b(d[ée]fi|score|record|bravo|essaie encore|trouvé)\b/i.test(appTexte),
            question: /\?/.test(texte),
            aEntree: !!pg.entree,
          };
        }, i);
        L.pages.push({ n: i + 1, ...info });
      }
      R.livres.push(L);
      process.stderr.write(`${r.id}/${l.id} : ${n} pages\n`);
    }
    sortie.rayons.push(R);
  }
  await b.close();
  fs.writeFileSync(INVENTAIRE, JSON.stringify(sortie, null, 1));
  return sortie;
}

/** Classe automatique d'une page (avant revue humaine) */
function classeAuto(pg) {
  if (pg.hypothese) return { c: 'a', note: 'composant « Mon hypothèse »' };
  const pari = pg.motsPari > 0;
  if (pg.pariAppli) return { c: pari ? 'a?' : 'b?', note: 'pari dans l\'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?)' };
  if (pg.choixMultiples.length && (pari || pg.question)) return { c: 'b', note: `question à choix en boutons du texte (${pg.choixMultiples.join(', ')}) : on peut tout cliquer` };
  if (pg.motsDefi || pg.appliDefi) return { c: 'b?', note: 'défi / à toi / score : essai-erreur possible (à vérifier)' };
  if (pg.actions.length) return { c: 'c', note: `« Montre-moi » (${pg.actions.length})` };
  if (pg.boutonsAppli > 0 || pg.champsAppli > 0) return { c: 'c', note: 'exploration libre dans l\'appli' };
  return null; // lecture seule
}

function ecrireMd(inv) {
  const revue = require('./demarche-revue.cjs');
  const lignes = [];
  const compte = { a: 0, b: 0, c: 0 };
  const parRayon = {};
  const corps = [];
  for (const R of inv.rayons) {
    const cr = { a: 0, b: 0, c: 0, convertis: 0, revus: 0, total: 0 };
    const blocs = [];
    for (const L of R.livres) {
      const cle = `${R.id}/${L.id}`;
      const rl = revue.livres[cle] || {};
      if (L.horsLivre) { blocs.push(`#### ${L.titre} (\`${cle}\`)\n\n${rl.note || L.horsLivre}${rl.statut ? ` — **${rl.statut}**` : ''}\n`); continue; }
      const rows = [];
      for (const pg of L.pages) {
        const auto = classeAuto(pg);
        const rv = (rl.pages || {})[pg.n];
        if (!auto && !rv) continue;
        const c = rv ? rv.c : auto.c;
        if (c === '-') continue;
        const k = c.replace('?', '');
        cr[k] += 1; cr.total += 1; compte[k] += 1;
        if (rv) cr.revus += 1;
        if (rv && /^converti/.test(rv.statut || '')) cr.convertis += 1;
        rows.push(`| ${pg.n} | ${pg.titre.replace(/\|/g, '/')} | **${c}**${rv ? '' : ' (auto)'} | ${(rv ? rv.note : auto.note).replace(/\|/g, '/')} | ${rv ? rv.statut || '' : ''} |`);
      }
      blocs.push(`#### ${L.titre} (\`${cle}\`)\n${rl.note ? `\n${rl.note}\n` : ''}\n${rows.length ? `| p. | page | classe | ce qu'on y fait | conversion / statut |\n|---|---|---|---|---|\n${rows.join('\n')}` : '_Lecture seule : aucune interaction._'}\n`);
    }
    parRayon[R.id] = cr;
    const rr = revue.rayons[R.id] || {};
    corps.push(`### ${R.titre} (\`${R.id}\`)\n\n${rr.note ? `${rr.note}\n\n` : ''}${cr.total} pages avec interaction : a = ${cr.a}, b = ${cr.b}, c = ${cr.c} · revues à la main : ${cr.revus} · converties : ${cr.convertis}\n\n${blocs.join('\n')}`);
  }
  lignes.push(`# Démarche scientifique : audit des questions et défis

> Règle de Clément (19/12) : « il faut que les questions sur tous les livres suivent une démarche qui favorise la pensée
> scientifique plus que juste le clic au hasard ou juste cliquer pour cliquer ». Voir ECRIRE-UN-LIVRE.md,
> « Hypothèse d'abord, réponse ensuite », et le composant \`commun/hypothese.js\` (« 🔬 Mon hypothèse »).

Fichier **généré** par \`node tests/audit-demarche.cjs <adresse>\` (inventaire relevé dans les pages : \`tests/demarche-inventaire.json\`)
et la revue humaine \`tests/demarche-revue.cjs\` (classes, notes, conversions). Pour le mettre à jour sans recrawler :
\`node tests/audit-demarche.cjs --ecrire\`. Relevé du ${inv.date}.

**Classes** (une ligne = une page qui a une interaction ; les pages de lecture seule ne sont pas listées) :
- **a** — hypothèse puis vérification : l'enfant prédit ou choisit **une** réponse avant de voir, puis on compare et on explique ;
- **b** — essai-erreur possible : on peut recliquer jusqu'à la bonne réponse, ou réussir en tâtonnant sans réfléchir ;
- **c** — clic sans enjeu : « Montre-moi », exploration libre, on clique pour voir, sans question posée.
- « (auto) » : classe repérée par le script, pas encore relue à la main ; « ? » : repérage incertain.

**Conversion** : rappel de ce qu'on sait → hypothèse ou estimation (+ « parce que… ») verrouillée **avant** de voir → résultat →
comparaison expliquée sans juger. Les « Montre-moi » qui ne font que montrer restent (c) : ils ne posent pas de question.

## Bilan

| rayon | pages avec interaction | a | b | c | relues | converties |
|---|---|---|---|---|---|---|
${inv.rayons.map((R) => { const c = parRayon[R.id]; return `| ${R.titre} | ${c.total} | ${c.a} | ${c.b} | ${c.c} | ${c.revus} | ${c.convertis} |`; }).join('\n')}
| **tout le site** | ${compte.a + compte.b + compte.c} | ${compte.a} | ${compte.b} | ${compte.c} | ${Object.values(parRayon).reduce((s, c) => s + c.revus, 0)} | ${Object.values(parRayon).reduce((s, c) => s + c.convertis, 0)} |

${revue.suite || ''}

## Par rayon, par livre, par page

${corps.join('\n\n')}
`);
  fs.writeFileSync(path.join(RACINE, 'DEMARCHE-SCIENTIFIQUE.md'), lignes.join('\n'));
  return { compte, parRayon };
}

(async () => {
  const args = process.argv.slice(2);
  let inv;
  if (args[0] === '--ecrire') inv = JSON.parse(fs.readFileSync(INVENTAIRE, 'utf8'));
  else inv = await crawler(args[0], args.slice(1));
  const { compte, parRayon } = ecrireMd(inv);
  console.log(JSON.stringify({ compte, parRayon }));
})();
