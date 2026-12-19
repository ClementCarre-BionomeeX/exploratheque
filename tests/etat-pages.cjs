// SPDX-License-Identifier: LGPL-3.0-or-later
// L'état des « Montre-moi » ne doit pas déborder sur la page suivante.
// usage : node tests/etat-pages.cjs http://127.0.0.1:PORT [filtre…]
//   filtre : un rayon (« atomes ») ou un livre (« atomes/tableau ») ; sans filtre, tous les livres de l'étagère
//   (sauf les gros livres à adresse externe), plus quelques livres ouverts par paramètre (fiche d'élément, d'espèce).
//   JOBS=4 (onglets en parallèle), ATTENTE=500 (ms après chaque clic), POSE=900 (ms avant de relever l'état),
//   TARDIF=3000 (ms de plus avant de confirmer une différence : une animation qui finit seule n'est pas une fuite),
//   DETAIL=1 (montre toutes les lignes qui diffèrent, pas seulement les 6 premières).
//
// Pour chaque livre et chaque page N (sauf la dernière) :
//   A. on ouvre le livre à la page N (chargement neuf), on touche chacun de ses boutons « Montre-moi »
//      (button.montre[data-action]), on attend, puis « Suivant ▶ » → page N+1, et on relève l'état de l'appli ;
//   B. on ouvre le livre directement à la page N+1 (chargement neuf, même stockage) et on relève l'état.
//   Si A ≠ B, on recharge une 2e et une 3e fois la page N+1 avec d'autres tirages au hasard : ce qui change d'un
//   chargement neuf à l'autre (hasard, minuteries, animations) est ignoré. Ce qui reste est une FUITE.
//
// L'état relevé (normalisé) : l'arbre de l'appli (.appli) — balise, classes, attributs d'état (aria-pressed,
// aria-selected, checked, disabled, hidden, open, value…), style en ligne, attributs de dessin SVG (fill, stroke,
// opacity…), textes courts, empreinte des canevas — plus les classes de la double page et les calques ajoutés
// au <body> (fenêtres, voiles). On ignore les id, les styles d'animation (transition, animation, will-change).
//
// État gardé VOLONTAIREMENT : une page peut dire dans son livre
//   { titre: '…', etatGarde: 'pourquoi l'état de la page d'avant doit rester', … }
// (ou le livre entier : etatGarde: '…' au niveau du livre, ex. un atelier dont le travail continue de page en page).
// Le test les liste comme « intentionnel » au lieu de « FUITE ».
const { chromium } = require('playwright');

const base = (process.argv[2] || 'http://127.0.0.1:8850').replace(/\/$/, '');
const filtres = process.argv.slice(3);
const JOBS = Number(process.env.JOBS || 4);
const ATTENTE = Number(process.env.ATTENTE || 500);
const POSE = Number(process.env.POSE || 900);
const TARDIF = Number(process.env.TARDIF || 3000);
const DETAIL = !!process.env.DETAIL;
// Livres ouverts par paramètre (pas sur l'étagère, mais un enfant y arrive)
const EXTRAS = ['atomes/element&z=6&cle=atomes/element-6', 'vivant/espece&id=abeille'];

// Relevé de l'état, exécuté dans la page
function releverEtat() {
  const L = window.livre;
  const out = {};
  const ATTRS = ['aria-pressed', 'aria-selected', 'aria-checked', 'aria-expanded', 'aria-hidden', 'hidden', 'disabled', 'open',
    'fill', 'stroke', 'opacity', 'fill-opacity', 'stroke-width', 'stroke-dasharray', 'visibility', 'display', 'transform', 'href', 'src', 'data-etat'];
  // Les nombres à virgule sont arrondis au dixième (calculs de mise en page : -12 contre -11.999999999999943)
  const arrondir = (s) => s.replace(/-?\d+\.\d+/g, (x) => String(Math.round(Number(x) * 10) / 10 + 0));
  const styleNorm = (s) => arrondir(s || '').split(';').map((x) => x.trim()).filter((x) => x && !/^(transition|animation|will-change)/.test(x)).sort().join(';');
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const decrire = (n) => {
    const t = n.tagName.toLowerCase();
    const parts = [t];
    const cl = [...n.classList].sort().join('.');
    if (cl) parts.push(`.${cl}`);
    for (const a of ATTRS) if (n.hasAttribute(a)) parts.push(`${a}=${arrondir(n.getAttribute(a))}`);
    const st = styleNorm(n.getAttribute('style'));
    if (st) parts.push(`style=${st}`);
    if (t === 'input' || t === 'select' || t === 'textarea') parts.push(`value=${n.value}`, `checked=${!!n.checked}`);
    if (t === 'canvas') { try { parts.push(`canvas=${n.width}x${n.height}:${hash(n.toDataURL())}`); } catch (e) { parts.push('canvas=?'); } }
    const txt = [...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent.trim()).join(' ').trim();
    if (txt) parts.push(`« ${txt.length > 60 ? `${txt.slice(0, 60)}…` : txt} »`);
    return parts.join(' ');
  };
  const parcourir = (n, chemin) => {
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|LINK)$/.test(n.tagName)) return;
    // Ce qu'on ne voit pas ne compte pas : un élément caché est relevé « caché », sans son contenu
    if (n.checkVisibility && !n.checkVisibility()) { out[chemin] = `${n.tagName.toLowerCase()} (caché)`; return; }
    out[chemin] = decrire(n);
    let i = 0;
    for (const c of n.children) parcourir(c, `${chemin}/${c.tagName.toLowerCase()}${i++}`);
  };
  if (L.zoneAppli) parcourir(L.zoneAppli, 'appli');
  out['double-page'] = `classes=${[...L.double.classList].sort().join('.')}`;
  // Calques ajoutés au <body> par l'appli (fenêtres, voiles, bulles…), hors infobulles de mots
  let k = 0;
  for (const c of document.body.children) {
    if (c === L.barre || c === L.double || /^(SCRIPT|STYLE)$/.test(c.tagName) || c.classList.contains('infobulle')) continue;
    if (c.classList.contains('blocklyComputeCanvas')) continue; // canevas de mesure de Blockly, jamais visible
    if (getComputedStyle(c).display === 'none') continue;
    parcourir(c, `body/${c.tagName.toLowerCase()}${k++}`);
  }
  return out;
}

async function pret(p) {
  await p.waitForFunction(() => window.livre && window.livre.zoneTexte && window.livre.zoneTexte.innerHTML.length > 0, null, { timeout: 20000 });
  await p.waitForTimeout(POSE);
}

async function ouvrir(p, adresse, page, graine) {
  await p.goto('about:blank');
  await p.goto(`${base}/livre.html?l=${adresse}&graine=${graine}#p${page + 1}`, { waitUntil: 'load' });
  await pret(p);
}

// Différences connues dues au hasard (pas des fuites) : la remise à zéro de l'atelier des machines tire une
// machine au hasard, et seules certaines ont une aide « 📖 » ; les chargements neufs du test peuvent ne pas en tirer.
const HASARD_CONNU = [/\bmt-aides?\b/];
// Une animation qui tourne sans fin (engrenages…) : seul l'angle de rotate() change selon le moment où l'on regarde.
const sansAngle = (x) => String(x).replace(/rotate\(-?[\d.]+/g, 'rotate(·');
const rotationContinue = (d) => /rotate\(/.test(String(d.apres)) && sansAngle(d.apres) === sansAngle(d.neuf);
const hasardConnu = (d) => rotationContinue(d) || HASARD_CONNU.some((re) => re.test(String(d.apres)) || re.test(String(d.neuf)));

function comparer(a, refs) {
  const cles = new Set([...Object.keys(a), ...refs.flatMap((r) => Object.keys(r))]);
  const diffs = [];
  for (const c of cles) {
    const vals = refs.map((r) => r[c]);
    if (vals.some((v) => v !== vals[0])) continue; // instable d'un chargement neuf à l'autre : ignoré
    if (a[c] !== vals[0]) diffs.push({ cle: c, apres: a[c], neuf: vals[0] });
  }
  return diffs.filter((d) => !hasardConnu(d));
}

async function testerLivre(ctx, adresse, rapport) {
  const p = await ctx.newPage();
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(e.message));
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  const res = { adresse, pages: 0, fuites: [], intentionnels: [], erreurs };
  try {
    await ouvrir(p, adresse, 0, 1);
    const infos = await p.evaluate(() => ({
      n: window.livre.pages.length,
      garde: window.livre.def.etatGarde || null,
      gardes: window.livre.pages.map((pg) => pg.etatGarde || null),
    }));
    res.pages = infos.n;
    for (let N = 0; N < infos.n - 1; N++) {
      await ouvrir(p, adresse, N, 1);
      const nb = await p.evaluate(() => window.livre.zoneTexte.querySelectorAll('button.montre[data-action]').length);
      let parti = false;
      for (let i = 0; i < nb; i++) {
        const url = p.url();
        await p.evaluate((i) => {
          const b = window.livre.zoneTexte.querySelectorAll('button.montre[data-action]')[i];
          if (b) b.click();
        }, i).catch(() => {});
        await p.waitForTimeout(ATTENTE);
        if (p.url().split('#')[0] !== url.split('#')[0]) { parti = true; break; } // le bouton ouvre un autre livre
      }
      if (parti) continue;
      await p.evaluate(() => window.livre.suivant());
      await p.waitForTimeout(POSE);
      const a = await p.evaluate(releverEtat);
      const p2 = await ctx.newPage();
      p2.on('dialog', (d) => d.dismiss().catch(() => {}));
      await ouvrir(p2, adresse, N + 1, 1);
      const refs = [await p2.evaluate(releverEtat)];
      let diffs = comparer(a, refs);
      for (const g of [2, 3]) {
        if (!diffs.length) break;
        await ouvrir(p2, adresse, N + 1, g);
        refs.push(await p2.evaluate(releverEtat));
        diffs = comparer(a, refs);
      }
      await p2.close();
      if (!diffs.length) continue;
      // Une animation lancée par le bouton qui finit toute seule n'est pas une fuite : on relève encore une fois, plus tard
      await p.waitForTimeout(TARDIF);
      diffs = comparer(await p.evaluate(releverEtat), refs);
      if (!diffs.length) continue;
      const garde = infos.gardes[N + 1] || infos.garde;
      (garde ? res.intentionnels : res.fuites).push({ de: N + 1, vers: N + 2, boutons: nb, diffs, garde });
    }
  } catch (e) {
    erreurs.push(`test : ${e.message.split('\n')[0]}`);
  }
  await p.close();
  rapport(res);
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const nouveauContexte = async () => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.addInitScript(() => {
      try { localStorage.setItem('exploratheque.profil.vu', '1'); } catch (e) { /* rien */ }
      // Hasard rejouable : la graine vient de l'adresse (&graine=…, ignoré par les livres)
      const m = /[?&]graine=(\d+)/.exec(location.search);
      let s = m ? Number(m[1]) * 7919 : 1;
      Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      window.print = () => {};
      window.open = () => null;
      if (window.speechSynthesis) { try { window.speechSynthesis.speak = () => {}; } catch (e) { /* rien */ } }
    });
    return ctx;
  };
  // Liste des livres, depuis les catalogues
  const ctx0 = await nouveauContexte();
  const p0 = await ctx0.newPage();
  await p0.goto(`${base}/index.html`);
  const livres = await p0.evaluate(async () => {
    const { rayons } = await import('/rayons/catalogue.js');
    const l = [];
    for (const r of rayons) for (const pl of r.planches) for (const x of pl.livres) if (!x.url && !x.bientot) l.push(`${r.id}/${x.id}`);
    return l;
  });
  await ctx0.close();
  let liste = [...livres, ...EXTRAS];
  if (filtres.length) liste = liste.filter((a) => filtres.some((f) => a === f || a.startsWith(`${f}/`) || a.startsWith(`${f}&`)));
  console.log(`${liste.length} livres à vérifier (${JOBS} en parallèle)`);

  const resultats = [];
  let suivant = 0;
  const travailleur = async () => {
    while (suivant < liste.length) {
      const adresse = liste[suivant++];
      const ctx = await nouveauContexte();
      await testerLivre(ctx, adresse, (r) => {
        resultats.push(r);
        const etat = r.fuites.length ? `✘ ${r.fuites.length} fuite(s)` : '✔';
        console.log(`${etat} ${r.adresse} (${r.pages} p.)${r.intentionnels.length ? ` — ${r.intentionnels.length} gardé(s) exprès` : ''}${r.erreurs.length ? ` — erreurs : ${r.erreurs.slice(0, 2).join(' | ')}` : ''}`);
      });
      await ctx.close();
    }
  };
  await Promise.all(Array.from({ length: JOBS }, travailleur));
  await b.close();

  resultats.sort((x, y) => x.adresse.localeCompare(y.adresse));
  const fuyards = resultats.filter((r) => r.fuites.length);
  const montrer = (f) => {
    console.log(`   page ${f.de} → ${f.vers} (${f.boutons} bouton(s) Montre-moi)${f.garde ? ` — gardé exprès : ${f.garde}` : ''}`);
    for (const d of (DETAIL ? f.diffs : f.diffs.slice(0, 6))) console.log(`      ${d.cle}\n        après : ${d.apres ?? '(absent)'}\n        neuf  : ${d.neuf ?? '(absent)'}`);
    if (!DETAIL && f.diffs.length > 6) console.log(`      … et ${f.diffs.length - 6} autre(s)`);
  };
  console.log('\n===== Fuites d\'état d\'une page à la suivante =====');
  for (const r of fuyards) { console.log(`\n✘ ${r.adresse}`); r.fuites.forEach(montrer); }
  const gardes = resultats.filter((r) => r.intentionnels.length);
  if (gardes.length) {
    console.log('\n===== État gardé exprès (etatGarde) =====');
    for (const r of gardes) for (const f of r.intentionnels) console.log(`  ${r.adresse} page ${f.de} → ${f.vers} : ${f.garde}`);
  }
  const avecErreurs = resultats.filter((r) => r.erreurs.length);
  if (avecErreurs.length) {
    console.log('\n===== Erreurs =====');
    for (const r of avecErreurs) console.log(`  ${r.adresse} : ${[...new Set(r.erreurs)].slice(0, 3).join(' | ')}`);
  }
  console.log(`\n${resultats.length} livres, ${fuyards.length} avec fuite(s), ${resultats.reduce((s, r) => s + r.fuites.length, 0)} page(s) concernée(s).`);
  process.exit(fuyards.length || avecErreurs.length ? 1 : 0);
})();
