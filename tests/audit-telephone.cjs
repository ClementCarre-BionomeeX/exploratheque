// SPDX-License-Identifier: LGPL-3.0-or-later
// Audit « téléphone » : chaque livre (1re page), les ateliers et les pages d'accueil, sur 4 écrans de téléphone
// (portrait 360×740 et 412×915, paysage 740×360 et 915×412, tactile). Relevés : débordement horizontal, cibles < 44 px,
// texte < 12 px, appli coupée ou qui défile (« Faire » doit tenir sans défiler), texte de la page qui déborde (« Lire »),
// actions de navigation hors de l'écran (il faudrait défiler pour les atteindre), glisser-déposer, menus ▾ / <select>.
// usage : nice -n 19 ionice -c3 node tests/audit-telephone.cjs http://127.0.0.1:PORT [sortie.json] [filtre…]
//   JOBS=2 (onglets en parallèle, 2 au plus sur la machine de la maison), ECRANS=360x740,740x360 (sous-ensemble)
const { chromium } = require('playwright');
const fs = require('fs');

const base = (process.argv[2] || 'http://127.0.0.1:8871').replace(/\/$/, '');
const sortie = process.argv[3] || 'audit-telephone.json';
const filtres = process.argv.slice(4);
const JOBS = Math.min(2, Number(process.env.JOBS || 2));
const ECRANS = (process.env.ECRANS || '360x740,412x915,740x360,915x412').split(',').map((s) => s.split('x').map(Number));

// Relevé exécuté dans la page
function relever() {
  const W = innerWidth, H = innerHeight;
  const visible = (n) => {
    const r = n.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(n);
    return s.visibility !== 'hidden' && s.display !== 'none' && !n.closest('.cache,[hidden],[inert]');
  };
  const out = { W, H };
  out.debordeH = document.documentElement.scrollWidth > W + 1;
  // Cibles trop petites (boutons, liens, champs) — celles qu'on voit
  const cibles = [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select, [role=button], .dos')].filter(visible);
  const petites = cibles.filter((n) => { const r = n.getBoundingClientRect(); return (r.width < 44 || r.height < 44) && !n.closest('.points'); });
  out.cibles = cibles.length;
  out.ciblesPetites = petites.length;
  out.exemplesPetites = [...new Set(petites.slice(0, 40).map((n) => `${n.tagName.toLowerCase()}${n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`))].slice(0, 6);
  // Texte minuscule
  let petitTexte = 0;
  const marcheur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const vus = new Set();
  while (marcheur.nextNode()) {
    const t = marcheur.currentNode; const p = t.parentElement;
    if (!p || vus.has(p) || !t.textContent.trim()) continue;
    vus.add(p);
    if (p.closest('svg,script,style') || !visible(p)) continue;
    if (parseFloat(getComputedStyle(p).fontSize) < 12) petitTexte++;
  }
  // svg : texte effectivement dessiné (taille × échelle)
  for (const t of document.querySelectorAll('svg text')) {
    const r = t.getBoundingClientRect();
    if (r.height > 0 && r.height < 10 && t.textContent.trim()) petitTexte++;
  }
  out.petitTexte = petitTexte;
  // Livre : appli et texte
  const droite = document.querySelector('.page-droite');
  const texte = document.querySelector('.page-gauche .texte');
  if (droite) {
    const r = droite.getBoundingClientRect();
    out.appliDefileH = droite.scrollWidth > droite.clientWidth + 2;
    out.appliDefileV = droite.scrollHeight > droite.clientHeight + 2;
    out.appliVisible = Math.round(Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0)));
    // contenu de l'appli coupé (sort de la page de droite sans pouvoir défiler)
    const appli = document.querySelector('.appli');
    let coupe = 0;
    if (appli) for (const n of appli.querySelectorAll('*')) {
      const q = n.getBoundingClientRect();
      if (q.width > 0 && q.right > r.right + droite.scrollWidth - droite.clientWidth + 4 && getComputedStyle(n).position !== 'fixed') { coupe++; }
    }
    out.appliCoupee = coupe;
  }
  // Estimation pour la mise en page choisie (un demi-livre plein écran, barres fixes en haut et en bas ≈ 2 × 52 px) :
  // combien d'écrans fait le texte de la page (« Lire ») et l'appli tient-elle sans défiler (« Faire ») ?
  const utile = H - 104;
  const appli = document.querySelector('.appli');
  if (appli) {
    out.appliLargeurNat = Math.round(appli.scrollWidth);
    out.appliHauteurNat = Math.round(appli.scrollHeight);
    out.appliTientTel = appli.scrollWidth <= W + 2 && appli.scrollHeight <= utile + 2;
    out.appliEchelleTel = Math.round(Math.min(1, W / appli.scrollWidth, utile / appli.scrollHeight) * 100) / 100;
  }
  if (texte) {
    out.texteEcransTel = Math.round((texte.scrollHeight / utile) * 10) / 10;
    out.texteDeborde = texte.scrollHeight > texte.clientHeight + 4;
    out.texteEcrans = Math.round((texte.scrollHeight / Math.max(1, texte.clientHeight)) * 10) / 10;
  }
  // Actions qu'il faudrait faire défiler pour atteindre (hors écran ou hors de leur zone visible)
  const horsVue = (n) => {
    if (!n) return false;
    const r = n.getBoundingClientRect();
    if (r.width < 1) return true;
    let zone = { top: 0, bottom: H, left: 0, right: W };
    for (let p = n.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(auto|scroll|hidden)/.test(s.overflowY + s.overflowX)) {
        const q = p.getBoundingClientRect();
        zone = { top: Math.max(zone.top, q.top), bottom: Math.min(zone.bottom, q.bottom), left: Math.max(zone.left, q.left), right: Math.min(zone.right, q.right) };
      }
    }
    return r.top < zone.top - 2 || r.bottom > zone.bottom + 2 || r.left < zone.left - 2 || r.right > zone.right + 2;
  };
  const nav = {
    bibliotheque: document.querySelector('.barre-livre a.retour'),
    precedent: document.querySelector('.nav-pages button:first-child'),
    suivant: document.querySelector('.nav-pages button.principal'),
    joueur: document.querySelector('.barre-livre .profil-bouton'),
    projets: document.querySelector('.barre-livre .projets-bouton'),
    parcours: document.querySelector('.barre-livre .vers-parcours'),
  };
  out.navHorsVue = Object.entries(nav).filter(([, n]) => n && horsVue(n)).map(([k]) => k);
  const montres = [...document.querySelectorAll('.texte button.montre, .texte .hyp-verrou')];
  out.montres = montres.length;
  out.montresHorsVue = montres.filter(horsVue).length;
  // Gestes : glisser-déposer, blocs, menus cachés
  out.blockly = !!document.querySelector('.injectionDiv');
  out.reserveBlocs = !!document.querySelector('.blocklyFlyout, .blocklyToolboxDiv, .reserve-blocs');
  const reserve = document.querySelector('.blocklyToolboxDiv, .reserve-blocs');
  out.reserveLargeur = reserve && visible(reserve) ? Math.round(reserve.getBoundingClientRect().width) : 0;
  out.glisser = document.querySelectorAll('[draggable=true]').length + (out.blockly ? 1 : 0);
  out.selects = [...document.querySelectorAll('select')].filter(visible).length;
  out.menusFleche = [...document.querySelectorAll('button, summary')].filter((n) => visible(n) && /▾|▼/.test(n.textContent)).length;
  out.canevas = [...document.querySelectorAll('canvas, .appli svg')].filter((n) => { const r = n.getBoundingClientRect(); return r.width > 150 && r.height > 100; }).length;
  const fen = document.querySelector('.projets-boite, .qui-joue');
  if (fen) { out.fenetre = fen.className; out.fenetreDefile = fen.scrollHeight > fen.clientHeight + 2 || document.documentElement.scrollHeight > H + 2; }
  out.pageDefileV = document.documentElement.scrollHeight > H + 2;
  out.zoomBoutons = !!document.querySelector('.plan-zoom-boutons, [data-zoom], button[title*="oom"]');
  return out;
}

async function cibles(page) {
  await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.dos', { timeout: 15000 });
  const livres = await page.$$eval('.dos[href]', (l) => l.map((a) => ({ href: a.getAttribute('href'), titre: a.getAttribute('aria-label') })));
  const t = [
    { type: 'accueil', nom: 'bibliotheque', href: 'index.html' },
    { type: 'accueil', nom: 'qui-joue', href: 'index.html?joueur' },
    { type: 'accueil', nom: 'famille', href: 'index.html?joueur', clic: '[data-outil=famille]' },
    { type: 'accueil', nom: 'parcours', href: 'parcours.html' },
    { type: 'accueil', nom: 'mes-projets', href: 'livre.html?l=labyrinthes/atelier-blocs', clic: '.projets-bouton' },
  ];
  for (const l of livres) {
    if (/^https?:|gros-livres/.test(l.href)) continue;
    const m = /l=([a-z0-9-]+\/[a-z0-9-]+)/.exec(l.href);
    t.push({ type: 'livre', nom: m ? m[1] : l.href, href: l.href, titre: l.titre });
  }
  return t.filter((c) => !filtres.length || filtres.some((f) => c.nom.startsWith(f)));
}

(async () => {
  const navig = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  fs.writeFileSync(`${sortie}.pid`, String(process.pid)); // le navigateur est un enfant de ce processus
  const prep = await navig.newPage();
  const liste = await cibles(prep);
  await prep.close();
  const resultats = [];
  for (const [w, h] of ECRANS) {
    const ctx = await navig.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { try { if (!localStorage.getItem('exploratheque.profil.vu')) localStorage.setItem('exploratheque.profil.vu', '1'); } catch (e) { /* */ } });
    let i = 0;
    const travail = async () => {
      const p = await ctx.newPage();
      const erreurs = [];
      p.on('pageerror', (e) => erreurs.push(e.message));
      p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) erreurs.push(m.text()); });
      while (i < liste.length) {
        const c = liste[i++];
        erreurs.length = 0;
        try {
          await p.goto(`${base}/${c.href}`, { waitUntil: 'load', timeout: 30000 });
          await p.waitForTimeout(700);
          if (c.clic) { await p.click(c.clic, { timeout: 5000 }); await p.waitForTimeout(400); }
          const r = await p.evaluate(relever);
          resultats.push({ ...c, ecran: `${w}x${h}`, ...r, erreurs: erreurs.slice(0, 3) });
        } catch (e) {
          resultats.push({ ...c, ecran: `${w}x${h}`, echec: String(e.message).slice(0, 200) });
        }
      }
      await p.close();
    };
    await Promise.all(Array.from({ length: JOBS }, travail));
    await ctx.close();
    process.stderr.write(`${w}x${h} : ${liste.length} pages\n`);
  }
  await navig.close();
  fs.writeFileSync(sortie, JSON.stringify(resultats, null, 1));
  console.log(`${resultats.length} relevés → ${sortie}`);
})();
