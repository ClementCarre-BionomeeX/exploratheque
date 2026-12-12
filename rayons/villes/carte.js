// SPDX-License-Identifier: LGPL-3.0-or-later
// Les widgets du rayon Villes :
//   creerAppli(zone, opts) → la page de droite : titre, ligne d'infos, la carte, un panneau à côté, des boutons, le film.
//   La carte se dessine à partir d'une « scène » (voir dessiner plus bas) ; les gestes de l'enfant
//   arrivent dans app.gestes.ville(i), app.gestes.fil(k), app.gestes.point(x, y), app.gestes.deplacer(i, x, y, fini).
//   creerFilm : « Regarder pas à pas » (Étape ▶, ◀, recommencer, lecture), le texte de chaque étape
//   s'affiche dans la bulle de la page de gauche, et l'étape de la liste du texte s'allume.
import { el } from '../../commun/outils.js';
import { aideLecture } from '../graphiques/lecture.js';
import { km, nomVille, dist } from './geo.js';

const NS = 'http://www.w3.org/2000/svg';
function s(balise, attrs = {}, ...enfants) {
  const n = document.createElementNS(NS, balise);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v);
  for (const e of enfants.flat()) if (e !== null && e !== undefined && e !== false) n.append(e instanceof Node ? e : document.createTextNode(String(e)));
  return n;
}

/** Les couleurs des familles (comme les familles des labyrinthes) */
export const COULEURS = ['#e06c4c', '#3f8fd0', '#58a55c', '#e0a526', '#9b5fc0', '#d0558f', '#2fa3a0', '#8a6a3a', '#6d7fd8', '#b5b43a', '#c77a3a', '#4f6f5f'];
export const couleurFamille = (k) => COULEURS[k % COULEURS.length];

/**
 * Une scène :
 *   villes   [{x, y, nom?, carrefour?}]
 *   fils     [{a, b, ton?, etiquette?, longueur? (false = pas d'étiquette), tirets?, fin?, fleche?}]
 *            tons : '' (fil normal), 'bon', 'erreur', 'attention', 'choix', 'pale', 'route', 'encre', 'tache', 'trace'
 *   longueurs   true → la longueur s'écrit sur chaque fil (défaut true)
 *   couleurs    {ville: numéro de famille}       tons {ville: 'bon'|'attention'|'erreur'|'choix'|'pale'|'tache'|'encre'}
 *   badges      {ville: 'texte'}   badgeTons {ville: 'encre'|'crayon'|'impair'|'pair'}
 *   choisie     ville entourée      deplacables [villes] (on peut les faire glisser)
 *   angles      [{centre, vers: [villes]}]      regle {de: {x,y}, a: {x,y}, carres?}
 *   fond        'riviere' (Königsberg)          grille true/false
 *   legende     HTML d'une légende écrite sous la carte (sinon : une légende déduite des badges, s'il y en a)
 */
export function creerCarte({ largeur = 10, hauteur = 7, gestes }) {
  const marge = 0.75;
  const svg = s('svg', { class: 'carte-svg', role: 'img', 'aria-label': 'Carte des villes' });
  const fond = s('g'); const contenu = s('g');
  svg.append(fond, contenu);
  const legende = el('div', { class: 'legende-carte' });
  const carte = { el: el('div', { class: 'carte-villes' }, svg, legende), largeur, hauteur, scene: null };

  carte.taille = (L, H) => {
    carte.largeur = L; carte.hauteur = H;
    svg.setAttribute('viewBox', `${-marge} ${-marge} ${L + 2 * marge} ${H + 2 * marge}`);
    fond.replaceChildren();
    const g = s('g', { class: 'grille' });
    for (let x = 0; x <= L; x++) g.append(s('line', { x1: x, y1: 0, x2: x, y2: H }));
    for (let y = 0; y <= H; y++) g.append(s('line', { x1: 0, y1: y, x2: L, y2: y }));
    fond.append(s('rect', { class: 'terre', x: -marge * 0.6, y: -marge * 0.6, width: L + marge * 1.2, height: H + marge * 1.2, rx: 0.3 }), g,
      s('g', { class: 'echelle' }, s('line', { x1: 0, y1: H + 0.55, x2: 1, y2: H + 0.55 }), s('text', { x: 1.15, y: H + 0.65 }, '1 km')));
  };
  carte.taille(largeur, hauteur);

  // ---------- Dessin ----------
  carte.dessiner = (sc) => {
    carte.scene = sc;
    const V = sc.villes || [];
    legende.innerHTML = sc.legende ?? legendeBadges(sc);
    contenu.replaceChildren();
    if (sc.fond === 'riviere') contenu.append(riviere(carte.largeur, carte.hauteur));
    if (sc.zones) for (const z of sc.zones) contenu.append(s('circle', { class: `zone ${z.ton || ''}`, cx: V[z.ville].x, cy: V[z.ville].y, r: z.r }));
    // fils : on compte les fils doubles (ponts) pour les courber
    const fils = sc.fils || [];
    const parCle = new Map();
    fils.forEach((f, k) => { const c = f.a < f.b ? `${f.a}-${f.b}` : `${f.b}-${f.a}`; if (!parCle.has(c)) parCle.set(c, []); parCle.get(c).push(k); });
    const placees = []; // étiquettes déjà posées (pour ne pas les superposer)
    const gFils = s('g', { class: 'fils' }); const gEtiq = s('g', { class: 'etiquettes' });
    fils.forEach((f, k) => {
      const p = V[f.a]; const q = V[f.b];
      if (!p || !q) return;
      const freres = parCle.get(f.a < f.b ? `${f.a}-${f.b}` : `${f.b}-${f.a}`);
      const rang = freres.indexOf(k) - (freres.length - 1) / 2;
      const L = dist(p, q) || 1;
      const nx = -(q.y - p.y) / L; const ny = (q.x - p.x) / L;
      const sens = f.a < f.b ? 1 : -1;
      const cx = (p.x + q.x) / 2 + nx * rang * 0.9 * sens; const cy = (p.y + q.y) / 2 + ny * rang * 0.9 * sens;
      const d = rang ? `M${p.x} ${p.y} Q${2 * cx - (p.x + q.x) / 2} ${2 * cy - (p.y + q.y) / 2} ${q.x} ${q.y}` : `M${p.x} ${p.y} L${q.x} ${q.y}`;
      const g = s('g', { class: `fil ${f.ton || ''}${f.tirets ? ' tirets' : ''}${gestes ? ' touchable' : ''}`, 'data-fil': k });
      g.append(s('path', { class: 'zone-toucher', d }), s('path', { class: 'trait', d }));
      if (f.fleche) {
        const mx = rang ? cx : p.x + (q.x - p.x) * 0.66; const my = rang ? cy : p.y + (q.y - p.y) * 0.66; const a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
        g.append(s('path', { class: 'fleche', d: 'M-0.2 -0.17 L0.18 0 L-0.2 0.17 Z', transform: `translate(${mx} ${my}) rotate(${a})` }));
      }
      gFils.append(g);
      const etiq = f.etiquette ?? (sc.longueurs !== false && f.longueur !== false ? km(f.l ?? L) : null);
      if (etiq !== null && etiq !== '') {
        // on cherche sur le fil une place où l'étiquette ne cache ni une autre étiquette ni une ville
        const largeurEtiq = 0.2 + 0.19 * String(etiq).length;
        const libre = (x, y) => !placees.some((o) => Math.abs(o.x - x) < (o.l + largeurEtiq) / 2 + 0.05 && Math.abs(o.y - y) < 0.42)
          && !V.some((v) => !v.cache && Math.abs(v.x - x) < largeurEtiq / 2 + 0.3 && Math.abs(v.y - y) < 0.5);
        const essais = rang ? [null] : (f.fleche ? [0.36, 0.3, 0.44, 0.24, 0.6, 0.7] : [0.5, 0.38, 0.62, 0.28, 0.72, 0.2, 0.8]);
        let ex = cx; let ey = cy;
        for (const t of essais) {
          if (t === null) break;
          const x = p.x + (q.x - p.x) * t; const y = p.y + (q.y - p.y) * t;
          if (t === essais[0]) { ex = x; ey = y; }
          if (libre(x, y)) { ex = x; ey = y; break; }
        }
        placees.push({ x: ex, y: ey, l: largeurEtiq });
        gEtiq.append(s('text', { class: `longueur ${f.ton || ''}`, x: ex, y: ey + 0.11 }, etiq));
      }
    });
    contenu.append(gFils);
    // angles au carrefour
    for (const an of sc.angles || []) contenu.append(dessinAngles(V, an));
    if (sc.regle) contenu.append(dessinRegle(sc.regle));
    contenu.append(gEtiq);
    // villes
    const gVilles = s('g', { class: 'villes' });
    V.forEach((v, i) => {
      if (v.cache) return;
      const ton = (sc.tons || {})[i] || '';
      const coul = sc.couleurs && sc.couleurs[i] !== undefined ? couleurFamille(sc.couleurs[i]) : null;
      const dep = (sc.deplacables || []).includes(i);
      const g = s('g', { class: `ville ${v.carrefour ? 'carrefour' : ''} ${ton}${dep ? ' deplacable' : ''}${sc.choisie === i ? ' choisie' : ''}`, 'data-ville': i, transform: `translate(${v.x} ${v.y})` });
      g.append(s('circle', { class: 'zone-toucher', r: dep ? 0.62 : 0.5 }));
      if (sc.choisie === i) g.append(s('circle', { class: 'anneau', r: 0.48 }));
      if (v.carrefour) {
        g.append(s('rect', { class: 'rond', x: -0.17, y: -0.17, width: 0.34, height: 0.34, transform: 'rotate(45)' }));
        if (dep) g.append(s('circle', { class: 'poignee', r: 0.4 }));
      } else {
        g.append(s('circle', { class: 'rond', r: 0.3, style: coul ? `fill:${coul}` : null }));
        g.append(s('text', { class: 'nom', y: 0.12 }, nomVille(i, V)));
      }
      const b = (sc.badges || {})[i];
      if (b !== undefined && b !== null && b !== '') {
        const t = String(b); const w = 0.2 + 0.19 * t.length;
        // le badge va en haut à droite de la ville ; s'il dépasserait du cadre, on le met à gauche (ou en dessous)
        const versGauche = v.x + 0.28 + w > carte.largeur + marge - 0.05;
        const versBas = v.y - 0.72 < -marge + 0.05;
        const bx = versGauche ? -0.28 - w : 0.28; const by = versBas ? 0.52 : -0.52;
        g.append(s('g', { class: `badge ${(sc.badgeTons || {})[i] || ''}`, transform: `translate(${bx} ${by})` },
          s('rect', { x: 0, y: -0.2, width: w, height: 0.4, rx: 0.12 }), s('text', { x: w / 2, y: 0.1 }, t)));
      }
      gVilles.append(g);
    });
    contenu.append(gVilles);
  };

  // ---------- Gestes ----------
  let glisse = null;
  const point = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  svg.addEventListener('pointerdown', (e) => {
    if (!gestes) return;
    const v = e.target.closest('[data-ville]');
    if (v) {
      const i = Number(v.dataset.ville);
      if ((carte.scene?.deplacables || []).includes(i) && gestes.deplacer) {
        glisse = { i, id: e.pointerId, bouge: false, x0: e.clientX, y0: e.clientY };
        svg.setPointerCapture(e.pointerId);
        e.preventDefault();
        return;
      }
      gestes.ville?.(i); return;
    }
    const f = e.target.closest('[data-fil]');
    if (f) { gestes.fil?.(Number(f.dataset.fil)); return; }
    if (gestes.point) {
      const p = point(e);
      const x = Math.round(p.x); const y = Math.round(p.y);
      if (x >= 0 && y >= 0 && x <= carte.largeur && y <= carte.hauteur && Math.hypot(p.x - x, p.y - y) < 0.45) gestes.point(x, y);
    }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!glisse || e.pointerId !== glisse.id) return;
    if (!glisse.bouge && Math.hypot(e.clientX - glisse.x0, e.clientY - glisse.y0) < 4) return;
    glisse.bouge = true;
    const p = point(e);
    gestes.deplacer(glisse.i, Math.max(0, Math.min(carte.largeur, p.x)), Math.max(0, Math.min(carte.hauteur, p.y)), false);
  });
  const finir = (e) => {
    if (!glisse || e.pointerId !== glisse.id) return;
    const g = glisse; glisse = null;
    if (g.bouge) { const p = point(e); gestes.deplacer(g.i, Math.max(0, Math.min(carte.largeur, p.x)), Math.max(0, Math.min(carte.hauteur, p.y)), true); }
    else gestes.ville?.(g.i);
  };
  svg.addEventListener('pointerup', finir);
  svg.addEventListener('pointercancel', finir);
  return carte;
}

function dessinAngles(V, { centre, vers }) {
  const c = V[centre]; const g = s('g', { class: 'angles' });
  const dirs = vers.map((j) => Math.atan2(V[j].y - c.y, V[j].x - c.x)).sort((u, v) => u - v);
  dirs.forEach((d, i) => {
    const e = i + 1 < dirs.length ? dirs[i + 1] : dirs[0] + 2 * Math.PI;
    const deg = ((e - d) * 180) / Math.PI;
    if (vers.length === 2 && deg > 180) return; // deux fils : on ne montre que l'angle entre eux
    const r = 0.62;
    const p1 = { x: c.x + r * Math.cos(d), y: c.y + r * Math.sin(d) }; const p2 = { x: c.x + r * Math.cos(e), y: c.y + r * Math.sin(e) };
    const proche = Math.abs(deg - 120) < 1.5;
    g.append(s('path', { class: `arc${proche ? ' juste' : ''}`, d: `M${p1.x} ${p1.y} A${r} ${r} 0 ${e - d > Math.PI ? 1 : 0} 1 ${p2.x} ${p2.y}` }));
    const m = (d + e) / 2;
    g.append(s('text', { class: `degres${proche ? ' juste' : ''}`, x: c.x + 1.05 * Math.cos(m), y: c.y + 1.05 * Math.sin(m) + 0.1 }, `${Math.round(deg)}°`));
  });
  return g;
}

function dessinRegle({ de, a, carres }) {
  const g = s('g', { class: 'regle' });
  const coin = { x: a.x, y: de.y };
  const dx = Math.abs(a.x - de.x); const dy = Math.abs(a.y - de.y);
  if (carres) {
    // un carré sur chaque côté (vers l'extérieur du triangle)
    const carre = (p, q, cote) => {
      const vx = q.x - p.x; const vy = q.y - p.y;
      // côté choisi : on prend la normale qui s'éloigne du 3e sommet
      const autre = cote;
      let nx = -vy; let ny = vx;
      const mx = (p.x + q.x) / 2; const my = (p.y + q.y) / 2;
      if ((autre.x - mx) * nx + (autre.y - my) * ny > 0) { nx = -nx; ny = -ny; }
      const aire = Math.round((vx * vx + vy * vy) * 10) / 10;
      return s('g', {}, s('path', { class: 'carre', d: `M${p.x} ${p.y} L${q.x} ${q.y} L${q.x + nx} ${q.y + ny} L${p.x + nx} ${p.y + ny} Z` }),
        s('text', { class: 'aire', x: mx + nx / 2, y: my + ny / 2 + 0.15 }, String(aire).replace('.', ',')));
    };
    if (dx) g.append(carre(de, coin, a));
    if (dy) g.append(carre(coin, a, de));
    g.append(carre(de, a, coin));
  }
  g.append(s('path', { class: 'jambes', d: `M${de.x} ${de.y} L${coin.x} ${coin.y} L${a.x} ${a.y}` }));
  g.append(s('line', { class: 'biais', x1: de.x, y1: de.y, x2: a.x, y2: a.y }));
  if (dx) g.append(s('text', { x: (de.x + coin.x) / 2, y: coin.y + (a.y > de.y ? -0.2 : 0.42) }, `${dx}`));
  if (dy) g.append(s('text', { x: coin.x + (a.x > de.x ? 0.3 : -0.3), y: (coin.y + a.y) / 2 + 0.1 }, `${dy}`));
  return g;
}

function riviere(L, H) {
  // un fleuve qui traverse la carte de gauche à droite et entoure deux îles (Königsberg)
  return s('g', { class: 'riviere' },
    s('path', { d: `M-0.5 ${H / 2 - 0.6} C ${L * 0.3} ${H / 2 - 1.2}, ${L * 0.6} ${H / 2 - 1.2}, ${L + 0.5} ${H / 2 - 0.4} L${L + 0.5} ${H / 2 + 0.6} C ${L * 0.6} ${H / 2 + 1.3}, ${L * 0.3} ${H / 2 + 1.3}, -0.5 ${H / 2 + 0.7} Z` }));
}

/**
 * La page de droite d'un livre du rayon.
 * app.titre(t), app.info(html), app.carte, app.cote(noeud|html|null), app.boutons([{texte, action, classe, titre}]),
 * app.film (voir creerFilm), app.gestes = {ville, fil, point, deplacer}, app.reinit() (à appeler en entrant sur une page).
 */
/** Légende par défaut : seulement pour les badges, dont le sens ne se devine pas */
function legendeBadges(sc) {
  const tons = new Set(Object.values(sc.badgeTons || {}));
  const m = [];
  if (tons.has('crayon') || tons.has('encre')) m.push('<span><i class="pastille-legende crayon"></i> nombre au crayon = distance trouvée pour l\'instant (elle peut encore baisser)</span>', '<span><i class="pastille-legende encre"></i> à l\'encre = distance la plus courte, sûre</span>');
  if (tons.has('pair') || tons.has('impair')) m.push('<span>le nombre sur une ville = combien de routes en partent</span>', '<span><i class="pastille-legende impair"></i> impair</span>', '<span><i class="pastille-legende pair"></i> pair</span>');
  return m.join(' ');
}

export function creerAppli(zone, livre, { largeur = 10, hauteur = 7 } = {}) {
  const app = { livre, gestes: {}, minuteries: new Set() };
  const gestes = {
    ville: (i) => app.gestes.ville?.(i), fil: (k) => app.gestes.fil?.(k),
    point: (x, y) => app.gestes.point?.(x, y),
    deplacer: (i, x, y, fini) => app.gestes.deplacer?.(i, x, y, fini),
  };
  app.carte = creerCarte({ largeur, hauteur, gestes });
  const titre = el('div', { class: 'titre-appli' });
  const info = el('div', { class: 'info-villes', 'aria-live': 'polite' });
  const cote = el('div', { class: 'cote-villes cache' });
  const boutons = el('div', { class: 'rangee outils-villes' });
  app.film = creerFilm(livre, app);
  const aide = aideLecture([
    'Les <b>ronds</b> sont les villes : leur lettre est écrite dedans.',
    'Les <b>traits</b> entre les villes sont les fils (ou les routes). Le <b>nombre</b> écrit sur un trait, c\'est sa longueur, en kilomètres (km).',
    'Le <b>quadrillage</b> sert de règle : chaque carreau fait <b>1 km</b> de côté (le petit trait « 1 km » en bas le rappelle).',
    'Quand les villes ont des <b>couleurs</b>, même couleur = même <b>famille</b> : ces villes sont reliées entre elles, même par un détour.',
    'Les autres couleurs (fils orange, verts, en tirets…) sont expliquées sous la carte ou dans le texte de la page.',
  ], { titre: 'Comment lire la carte' });
  zone.append(el('div', { class: 'appli-villes' }, titre, info, el('div', { class: 'corps-villes' }, app.carte.el, cote), app.film.el, boutons, aide));
  app.titre = (t) => { titre.innerHTML = t || ''; };
  app.info = (h) => { info.innerHTML = h || ''; };
  app.cote = (n) => {
    cote.replaceChildren();
    if (n === null || n === undefined || n === '') { cote.classList.add('cache'); return; }
    if (typeof n === 'string') cote.innerHTML = n; else cote.append(n);
    cote.classList.remove('cache');
  };
  app.boutons = (liste = []) => {
    boutons.replaceChildren(...liste.filter(Boolean).map((b) => el('button', { class: b.classe || '', title: b.titre || null, 'data-outil': b.id || null, onclick: (e) => b.action(e) }, b.texte)));
  };
  app.bouton = (id) => boutons.querySelector(`[data-outil="${id}"]`);
  app.plus = (ms, f) => { const t = setTimeout(() => { app.minuteries.delete(t); f(); }, ms); app.minuteries.add(t); return t; };
  app.reinit = () => {
    for (const t of app.minuteries) clearTimeout(t);
    app.minuteries.clear();
    app.film.arreter();
    app.gestes = {};
    if (app.carte.largeur !== largeur || app.carte.hauteur !== hauteur) app.carte.taille(largeur, hauteur);
    app.titre(''); app.info(''); app.cote(null); app.boutons([]);
  };
  return app;
}

/**
 * Le film : une suite d'images { scene, texte, info, etape, cote }.
 * film.charger(images, { titre }) affiche la première image ; Étape ▶ / ◀ / ⏮ / ▶ Lecture.
 * Le texte de l'image va dans la bulle de la page de gauche ; etape allume <li data-etape="…"> du texte.
 */
export function creerFilm(livre, app) {
  let images = []; let i = 0; let lecture = null; let fin = null;
  const compte = el('span', { class: 'film-compte' });
  const bDebut = el('button', { class: 'petit', title: 'Recommencer depuis le début', onclick: () => montrer(0) }, '⏮');
  const bPrec = el('button', { onclick: () => montrer(i - 1) }, '◀ Étape');
  const bSuiv = el('button', { class: 'principal', onclick: () => montrer(i + 1) }, 'Étape ▶');
  const bLire = el('button', { onclick: () => basculer() }, '▶ Lecture');
  const bFin = el('button', { class: 'petit', title: 'Aller jusqu\'au bout', onclick: () => montrer(images.length - 1) }, '⏭');
  const zone = el('div', { class: 'film-villes cache' }, bDebut, bPrec, compte, bSuiv, bLire, bFin);
  function montrer(k) {
    if (!images.length) return;
    i = Math.max(0, Math.min(images.length - 1, k));
    const im = images[i];
    app.carte.dessiner(im.scene);
    if (im.info !== undefined) app.info(im.info);
    app.cote(im.cote === undefined ? null : im.cote);
    if (im.texte) livre.dire(im.texte, im.ton || '');
    for (const li of livre.zoneTexte.querySelectorAll('[data-etape]')) li.classList.toggle('ici', im.etape !== undefined && li.dataset.etape === String(im.etape));
    compte.textContent = `${i + 1} / ${images.length}`;
    bPrec.disabled = i === 0; bDebut.disabled = i === 0;
    bSuiv.disabled = i === images.length - 1; bFin.disabled = i === images.length - 1;
    if (i === images.length - 1) { stop(); if (fin) fin(); }
  }
  function stop() { if (lecture) clearInterval(lecture); lecture = null; bLire.textContent = '▶ Lecture'; }
  function basculer() {
    if (lecture) { stop(); return; }
    if (i === images.length - 1) montrer(0);
    bLire.textContent = '⏸ Pause';
    lecture = setInterval(() => montrer(i + 1), 1100);
  }
  return {
    el: zone,
    charger(liste, { surFin } = {}) { images = liste; fin = surFin || null; stop(); zone.classList.remove('cache'); montrer(0); },
    arreter() { stop(); if (images.length) app.cote(null); images = []; zone.classList.add('cache'); for (const li of livre.zoneTexte.querySelectorAll('[data-etape].ici')) li.classList.remove('ici'); },
    get index() { return i; },
    get longueur() { return images.length; },
    aller: (k) => montrer(k),
  };
}
