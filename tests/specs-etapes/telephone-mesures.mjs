// SPDX-License-Identifier: LGPL-3.0-or-later
// Les mesures des specs « téléphone » (specs/telephone/) : ce fichier ne dépend pas de Cucumber, il prend une page
// Playwright et renvoie des nombres. Le contrat que la mise en page doit tenir est écrit dans specs/telephone/CONTRAT.md ;
// les sélecteurs ci-dessous en sont la copie exacte (un seul endroit à changer).

/** Les écrans de référence (pixels CSS). Les quatre premiers sont ceux de l'audit du 22/12. */
export const ECRANS = {
  'petit téléphone en portrait': { l: 360, h: 740, tactile: true },
  'petit téléphone en paysage': { l: 740, h: 360, tactile: true },
  'grand téléphone en portrait': { l: 412, h: 915, tactile: true },
  'grand téléphone en paysage': { l: 915, h: 412, tactile: true },
  'tablette en portrait': { l: 800, h: 1200, tactile: true },
  'tablette en paysage': { l: 1024, h: 768, tactile: true },
  'ordinateur': { l: 1280, h: 800, tactile: false },
};
export const QUATRE_ECRANS = ['petit téléphone en portrait', 'petit téléphone en paysage', 'grand téléphone en portrait', 'grand téléphone en paysage'];
export const CIBLE_MIN = 44; // pixels CSS : la plus petite cible qu'un doigt touche sans viser
const TOLERANCE = 0.5; // arrondis de mise en page

/** Le contrat (specs/telephone/CONTRAT.md) : où les étapes vont chercher chaque chose */
export const C = {
  racineTelephone: 'html[data-ecran="telephone"]',
  navigation: '[data-tel="barre-navigation"]',
  barrePages: '[data-tel="barre-pages"]',
  bibliotheque: '[data-tel="bibliotheque"]',
  ongletLire: '[data-tel="onglet-lire"]',
  ongletFaire: '[data-tel="onglet-faire"]',
  pastille: '[data-tel="onglet-lire"] [data-tel="nouveau"]',
  menu: '[data-tel="menu"]',
  panneauMenu: '[data-tel="menu-panneau"]',
  fermerMenu: '[data-tel="menu-fermer"]',
  precedent: '[data-tel="precedent"]',
  suivant: '[data-tel="suivant"]',
  numero: '[data-tel="numero"]',
  points: '[data-tel="points"]',
  sommaire: '[data-tel="sommaire"]',
  tiroirBouton: '[data-tel="tiroir-bouton"]',
  tiroir: '[data-tel="tiroir"]',
  enMain: '[data-tel="en-main"]',
  enMainAnnuler: '[data-tel="en-main-annuler"]',
  zoomPlus: '[data-tel="zoom-plus"]',
  zoomMoins: '[data-tel="zoom-moins"]',
  supprimer: '[data-tel="supprimer"]',
  variante: '.page-droite [data-variante="telephone"]',
  bandeauTablette: '[data-tel="bandeau-tablette"]',
  bandeauFermer: '[data-tel="bandeau-fermer"]',
  interrupteur: '.page-droite [role="switch"]',
  lire: '.page-gauche',
  faire: '.page-droite',
  double: 'main.double-page',
};
export const ENTREES_MENU = { 'Qui joue ?': 'qui-joue', 'Mes projets': 'mes-projets', 'Parcours': 'parcours', 'Sommaire': 'sommaire', 'Mes hypothèses': 'hypotheses' };

/** Les fonctions de mesure, installées dans la page (window.__tel) */
const DANS_LA_PAGE = String.raw`(() => {
  if (window.__tel) return;
  const MIN = ${CIBLE_MIN}, TOL = ${TOLERANCE};
  const visible = (e) => {
    if (!e || !e.isConnected) return false;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(e);
    if (cs.visibility !== 'visible' || cs.display === 'none' || Number(cs.opacity) === 0) return false;
    for (let a = e; a; a = a.parentElement) { if (a.hidden || a.inert || a.getAttribute('aria-hidden') === 'true' && a !== e) return false; if (getComputedStyle(a).display === 'none') return false; }
    return true;
  };
  const nom = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || e.getAttribute('name') || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
  /** De combien de pixels une zone défile de haut en bas : elle-même, ou une boîte à ascenseur dedans (hors champs de saisie) */
  const defile = (zone) => {
    let pire = 0, qui = '';
    if (!zone || !visible(zone)) return { px: 0, qui };
    for (const e of [zone, ...zone.querySelectorAll('*')]) {
      if (e instanceof SVGElement || e.matches('textarea, select, input, option')) continue;
      const d = e.scrollHeight - e.clientHeight;
      if (d <= 2 || !e.clientHeight) continue;
      if (!/(auto|scroll)/.test(getComputedStyle(e).overflowY) || !visible(e)) continue;
      if (d > pire) { pire = d; qui = e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase(); }
    }
    return { px: Math.round(pire), qui };
  };
  /** Un contenu de Lire coupé en bas sans ascenseur (texte en overflow hidden) : de combien de pixels le plus coupé dépasse-t-il
   *  le bas visible du texte (ou le haut de la barre des pages) ? Un tableau, une photo ou un paragraphe à moitié caché compte. */
  const coupe = (texte) => {
    if (!texte || !visible(texte)) return { px: 0, qui: '' };
    const barre = document.querySelector('[data-tel="barre-pages"]');
    let bas = texte.getBoundingClientRect().bottom;
    if (barre && visible(barre)) bas = Math.min(bas, barre.getBoundingClientRect().top);
    let pire = 0, qui = '';
    for (const e of texte.querySelectorAll('*')) {
      if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) continue;
      if (!visible(e)) continue;
      // un contenu de <details> fermé garde une boîte dans Chrome : checkVisibility le dit invisible
      if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      const r = e.getBoundingClientRect();
      if (!r.height || r.top >= bas - 1) continue; // entièrement plus bas : une autre sous-page
      const d = r.bottom - bas;
      if (d > pire) { pire = d; qui = e.className && typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase(); }
    }
    return { px: pire > 2 ? Math.round(pire) : 0, qui: qui ? qui + ' (coupé)' : '' };
  };
  /** La zone sort-elle de l'écran par le bas (il faudrait alors faire défiler la page entière) ? */
  const depasse = (zone) => {
    if (!zone || !visible(zone)) return 0;
    const bas = zone.getBoundingClientRect().bottom + window.scrollY;
    return Math.max(0, Math.round(bas - innerHeight));
  };
  const CIBLES = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="switch"], [role="menuitem"], [role="slider"], [onclick], [tabindex]:not([tabindex="-1"])';
  /** Un lien dans une phrase (exception « en ligne » de WCAG 2.5.8) : on ne lui demande pas 44 px */
  // (un lien en ligne dont le bloc de texte parent contient aussi du texte hors du lien : p, div, li…)
  const dansUnePhrase = (e) => {
    if (e.tagName !== 'A' || !getComputedStyle(e).display.startsWith('inline')) return false;
    let bloc = e.parentElement;
    while (bloc && getComputedStyle(bloc).display.startsWith('inline')) bloc = bloc.parentElement;
    if (!bloc) return false;
    return bloc.textContent.replace(e.textContent, '').replace(/\s+/g, '').length > 0;
  };
  const boite = (e) => {
    // une case à cocher ou un bouton radio se touche par son étiquette
    if (e.matches('input[type="checkbox"], input[type="radio"]')) { const l = e.closest('label') || (e.id && document.querySelector('label[for="' + CSS.escape(e.id) + '"]')); if (l) return l.getBoundingClientRect(); }
    return e.getBoundingClientRect();
  };
  const cibles = (zones) => {
    const vues = new Set(); let total = 0; const petites = [];
    for (const z of zones) {
      if (!z) continue;
      for (const e of z.querySelectorAll(CIBLES)) {
        if (vues.has(e) || !visible(e) || dansUnePhrase(e)) continue;
        if (e.closest('[data-tel-hors-mesure]')) continue;
        vues.add(e); total++;
        const r = boite(e);
        if (r.width < MIN - TOL || r.height < MIN - TOL) petites.push(nom(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
      }
    }
    return { total, petites };
  };
  /** Les « Montre-moi » et les verrous d'hypothèse de la page de gauche : visibles sans défiler ? */
  const montre = () => {
    const texte = document.querySelector('.page-gauche .texte');
    const out = { total: 0, horsVue: [] };
    if (!texte) return out;
    const cadre = texte.getBoundingClientRect();
    for (const b of texte.querySelectorAll('button[data-action], .hypothese button')) {
      if (b.matches('.hypothese button') && !b.matches('.hyp-verrou')) continue;
      if (b.closest('.cache') || getComputedStyle(b).display === 'none') continue;
      let cachePar = false; for (let a = b; a && a !== texte; a = a.parentElement) if (getComputedStyle(a).display === 'none' || a.hidden) cachePar = true;
      if (cachePar) continue;
      out.total++;
      const r = b.getBoundingClientRect();
      const dedans = r.width > 0 && r.top >= Math.max(0, cadre.top) - 1 && r.bottom <= Math.min(innerHeight, cadre.bottom) + 1 && r.left >= -1 && r.right <= innerWidth + 1;
      let dessus = false;
      if (dedans) { const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); dessus = !!t && (t === b || b.contains(t) || t.contains(b)); }
      if (!dedans || !dessus) out.horsVue.push(nom(b));
    }
    return out;
  };
  const largeur = () => Math.max(0, document.documentElement.scrollWidth - innerWidth, document.body.scrollWidth - innerWidth);
  window.__tel = {
    visible,
    /** Le côté « Lire » de la page courante (ou de la sous-page courante) */
    lire() {
      const z = document.querySelector('.page-gauche');
      const t = document.querySelector('.page-gauche .texte');
      let d = defile(z);
      const c = coupe(t);
      if (c.px > d.px) d = c;
      return { visible: visible(z), defile: d.px, qui: d.qui, depasse: depasse(z), ecrans: t ? Math.round(10 * t.scrollHeight / innerHeight) / 10 : 0,
        montre: montre(), cibles: cibles([z, ...document.querySelectorAll('[data-tel="barre-navigation"], [data-tel="barre-pages"], .barre-livre')]), largeur: largeur() };
    },
    /** Le côté « Faire » */
    faire() {
      const z = document.querySelector('.page-droite');
      const d = defile(z);
      return { visible: visible(z), defile: d.px, qui: d.qui, depasse: depasse(z), cibles: cibles([z]), largeur: largeur(), bandeau: visible(document.querySelector('[data-tel="bandeau-tablette"]')) };
    },
    /** Une page qui n'est pas un livre (étagère, parcours, crédits…) */
    accueil() { return { cibles: cibles([document.body]), largeur: largeur(), hauteur: Math.round(10 * document.documentElement.scrollHeight / innerHeight) / 10 }; },
  };
})()`;

export async function installer(page) { await page.evaluate(DANS_LA_PAGE); }
const pause = (page, ms) => page.waitForTimeout(ms);

/** Ouvre l'onglet demandé si la mise en page « téléphone » existe (sinon ne fait rien : les deux pages sont à l'écran) */
async function onglet(page, lequel) {
  const b = page.locator(lequel === 'lire' ? C.ongletLire : C.ongletFaire).first();
  if (await b.count() && await b.isVisible()) { if (await b.getAttribute('aria-selected') !== 'true') { await b.click(); await pause(page, 60); } }
}

/**
 * Mesure un livre déjà ouvert, à l'écran courant : toutes les pages, toutes les sous-pages.
 * lireLong = pages dont le texte est plus haut que l'écran ; lireEcransMax = le texte le plus long, en hauteurs d'écran.
 * Renvoie { pages, lireDefile, lireLong, lireEcransMax, faireDefile, montre, montreHorsVue, cibles, petites, largeur, exemples }.
 */
export async function mesurerLivreIci(page) {
  await installer(page);
  const n = await page.evaluate(() => window.livre.pages.length);
  const r = { pages: n, sousPages: 0, lireDefile: 0, lireLong: 0, lireEcransMax: 0, faireDefile: 0, montre: 0, montreHorsVue: 0, cibles: 0, petites: 0, largeur: 0, exemples: { lire: [], faire: [], montre: [], petites: [] } };
  const titres = await page.evaluate(() => window.livre.pages.map((p) => p.titre || ''));
  for (let i = 0; i < Math.max(n, 1); i++) {
    if (n) { await page.evaluate((k) => window.livre.allerA(k), i); await pause(page, 90); }
    const sous = await page.evaluate(() => (window.livre && Number(window.livre.sousPages)) || 1);
    r.sousPages += sous;
    let lirePire = null;
    for (let s = 0; s < sous; s++) {
      if (sous > 1) { await page.evaluate((k) => window.livre.allerSousPage(k), s); await pause(page, 60); }
      await onglet(page, 'lire');
      const l = await page.evaluate(() => window.__tel.lire());
      if (!lirePire || l.defile + l.depasse > lirePire.defile + lirePire.depasse) lirePire = l;
      r.lireEcransMax = Math.max(r.lireEcransMax, l.ecrans);
      if (s === 0 && l.ecrans > 1) r.lireLong++;
      r.montre += l.montre.total; r.montreHorsVue += l.montre.horsVue.length;
      if (l.montre.horsVue.length && r.exemples.montre.length < 3) r.exemples.montre.push(`p. ${i + 1} « ${l.montre.horsVue[0]} »`);
      r.cibles += l.cibles.total; r.petites += l.cibles.petites.length;
      for (const x of l.cibles.petites) if (r.exemples.petites.length < 4 && !r.exemples.petites.includes(x)) r.exemples.petites.push(x);
      r.largeur = Math.max(r.largeur, l.largeur);
    }
    if (n && lirePire && (lirePire.defile > 0 || lirePire.depasse > 0)) { r.lireDefile++; if (r.exemples.lire.length < 3) r.exemples.lire.push(`p. ${i + 1} « ${titres[i]} » (${lirePire.ecrans} écrans)`); }
    await onglet(page, 'faire');
    const f = await page.evaluate(() => window.__tel.faire());
    if (f.bandeau) r.bandeau = true;
    if (f.defile > 0 || f.depasse > 0) { r.faireDefile++; if (r.exemples.faire.length < 3) r.exemples.faire.push(`p. ${i + 1} (${Math.max(f.defile, f.depasse)} px de trop${f.qui ? `, ${f.qui}` : ''})`); }
    r.cibles += f.cibles.total; r.petites += f.cibles.petites.length;
    for (const x of f.cibles.petites) if (r.exemples.petites.length < 4 && !r.exemples.petites.includes(x)) r.exemples.petites.push(x);
    r.largeur = Math.max(r.largeur, f.largeur);
  }
  if (n) { await page.evaluate(() => window.livre.allerA(0)); await pause(page, 60); }
  return r;
}

/** Mesure un livre déjà ouvert aux quatre écrans de téléphone (on tourne l'appareil, on ne recharge pas) */
export async function mesurerLivre(page, ecrans = QUATRE_ECRANS) {
  const out = {};
  for (const nomEcran of ecrans) {
    const e = ECRANS[nomEcran];
    await page.setViewportSize({ width: e.l, height: e.h });
    await pause(page, 200);
    out[nomEcran] = await mesurerLivreIci(page);
  }
  return out;
}

/** Le bilan de plusieurs livres mesurés : les nombres de l'audit */
export function bilan(mesures) {
  const livres = Object.keys(mesures);
  const b = { livres: livres.length, ecrans: {}, tous: { lireDefile: 0, lireLong: 0, faireDefile: 0, largeur: 0, montre: 0, montreHorsVue: 0, cibles: 0, petites: 0, lireEcransMax: 0 } };
  for (const l of livres) {
    let lire = false, faire = false, large = false, long = false;
    for (const [ecran, m] of Object.entries(mesures[l])) {
      const e = b.ecrans[ecran] ||= { lireDefile: 0, lireLong: 0, faireDefile: 0, largeur: 0, montre: 0, montreHorsVue: 0, cibles: 0, petites: 0, lireEcransMax: 0 };
      if (m.lireDefile) { e.lireDefile++; lire = true; }
      if (m.lireLong) { e.lireLong++; long = true; }
      if (m.faireDefile) { e.faireDefile++; faire = true; }
      if (m.largeur) { e.largeur++; large = true; }
      for (const k of ['montre', 'montreHorsVue', 'cibles', 'petites']) { e[k] += m[k]; b.tous[k] += m[k]; }
      e.lireEcransMax = Math.max(e.lireEcransMax, m.lireEcransMax); b.tous.lireEcransMax = Math.max(b.tous.lireEcransMax, m.lireEcransMax);
    }
    b.tous.lireDefile += lire; b.tous.lireLong += long; b.tous.faireDefile += faire; b.tous.largeur += large;
  }
  return b;
}
