// SPDX-License-Identifier: LGPL-3.0-or-later
// Les dessins partagés des planches « 👁️ Sentir » et « 🤖 Le cerveau du robot ».
//   appli(zone)                   une appli vide (titre + corps) qu'on remplit à chaque page
//   s(nom, attrs, …enfants)       un élément SVG
//   photo(id, legende)            une photo de Commons avec son crédit (HTML, pour le texte ou l'appli)
//   pari(question, choix, quand, hyp)  une boîte « 🤔 Je parie… » ; avec hyp = { livre, id, reponse, pourquoi… } :
//                                 le composant « 🔬 Mon hypothèse » (verrou, parce que, comparaison)
//   enAttente(noeud)              floute et bloque un morceau de l'appli jusqu'au verrou d'une hypothèse
//   question(livre, options, …)   une hypothèse (texte ou appli) qui débloque des morceaux de l'appli au verrou
//   questionnaire(…)              un quiz « une hypothèse par question » (cartes compactes, verrou au toucher)
//   terrain(options)              le monde vu de dessus + le robot + ce que voient ses capteurs (SVG)
//   moteurAnim(terrain, cerveau)  fait vivre le robot en temps réel (lecture, pause, vitesse)
import { el, nombre } from '../../../commun/outils.js';
import { hypothese, placerHypothese } from '../../../commun/hypothese.js';
import * as R from './robot.js';
import CREDITS from './images/credits.js';

const NS = 'http://www.w3.org/2000/svg';
export function s(nom, attrs = {}, ...enfants) {
  const n = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'texte') n.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const e of enfants.flat()) if (e) n.append(e);
  return n;
}
export const fixe = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
export const mot = (m, def) => `<span class="mot" data-def="${def.replace(/"/g, '&quot;')}">${m}</span>`;

export function appli(zone) {
  const titre = el('h3', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-rob' });
  zone.append(titre, corps);
  if (zone.parentElement) zone.parentElement.classList.add('cerveau-rob'); // la page de droite devient un « conteneur » (cqh)
  return {
    zone, corps,
    titre(t) { titre.textContent = t; },
    vider() { if (this.anim) this.anim.arreter(); this.anim = null; clearInterval(this.minuteur); cancelAnimationFrame(this.raf); if (this.nettoyer) { this.nettoyer(); this.nettoyer = null; } corps.replaceChildren(); },
  };
}

/** Une photo de la planche avec son crédit (HTML) */
export function photo(id, legende, { petite = false } = {}) {
  const c = CREDITS[id];
  const alt = legende.replace(/<[^>]*>/g, '').replace(/"/g, '');
  return `<figure class="photo-rob${petite ? ' petite' : ''}"><img src="rayons/robots/cerveau/images/${c.fichier}" alt="${alt}" loading="lazy">`
    + `<figcaption>${legende} <small class="credit">📷 ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small></figcaption></figure>`;
}

/**
 * Un pari avant de voir. Sans `hyp` : boutons verrouillés au premier clic (ancien comportement).
 * Avec `hyp = { livre, id, reponse, pourquoi, rappel, comparer, expliquer, … }` : « 🔬 Mon hypothèse »
 * (commun/hypothese.js) : « parce que », verrou, puis `quand(choix)` montre le résultat, puis la comparaison sans juger.
 */
export function pari(question, choix, quand, hyp = null) {
  if (hyp && hyp.livre) {
    const h = hypothese({ memoire: false, rejouer: false, ...hyp, question, choix, reveler: (v, x) => quand(v, x) });
    h.el.classList.add('boite-pari-rob');
    h.el.hypothese = h;
    return h.el;
  }
  const boutons = choix.map((c) => el('button', { class: 'pari-rob', 'data-pari': c.v, onclick: () => { for (const b of boutons) { b.disabled = true; b.setAttribute('aria-pressed', String(b === boutons[choix.indexOf(c)])); } quand(c.v); } }, c.t));
  return el('div', { class: 'boite-pari-rob' }, el('div', { class: 'q-rob' }, '🤔 ', question), el('div', { class: 'rangee' }, ...boutons));
}

/** Floute et bloque un morceau de l'appli (la réponse ne se voit pas avant le verrou) ; renvoie ouvrir() */
export function enAttente(noeud, message = '🔬 Fais d\'abord ton hypothèse') {
  if (!noeud) return () => {};
  noeud.classList.add('rob-attente'); noeud.setAttribute('inert', ''); noeud.dataset.attente = message;
  return () => { noeud.classList.remove('rob-attente'); noeud.removeAttribute('inert'); };
}

/**
 * Une hypothèse « hypothèse d'abord » : dans le texte (<div data-hypothese="id">) ou, avec `dans`, en tête d'un nœud
 * de l'appli. `bloquer` : les morceaux de l'appli floutés jusqu'au verrou. Renvoie le composant, avec en plus
 * h.montrerTout() pour un « Montre-moi » : la réponse est montrée (rien n'est noté), l'appli débloquée, le texte de
 * la réponse (data-quand="hypothese-id") affiché.
 */
export function question(livre, options, { bloquer = [], dans = null } = {}) {
  const ouvrirs = [].concat(bloquer).filter(Boolean).map((n) => enAttente(n));
  const ouvrir = () => { for (const f of ouvrirs) f(); };
  const o = { ...options, reveler: (v, x) => { ouvrir(); return options.reveler ? options.reveler(v, x) : undefined; } };
  let h;
  if (dans) { h = hypothese({ ...o, livre }); dans.prepend(h.el); } else h = placerHypothese(livre, o);
  if (h.etat !== 'question') ouvrir();
  h.ouvrir = ouvrir;
  h.montrerTout = () => { if (h.etat === 'question') { h.montrer(); } ouvrir(); };
  return h;
}

/**
 * Un questionnaire : une question à la fois, une hypothèse compacte par question (toucher une carte verrouille),
 * puis la comparaison, l'explication et « Suivant ▶ ». À la fin : le bilan, `fin(bons)`, et « ↻ Rejouer ».
 * questions : [{ q, bon, pourquoi, avant?(zone) }], choix : [{ v, t }], id : préfixe de l'historique.
 * Renvoie { repondre() (Montre-moi : la réponse montrée, pas comptée), parier(v), bonne() }.
 */
export function questionnaire(app, livre, { id, questions, choix, fin, motResultat = 'La réponse', ordre = null }) {
  let k = 0, bons = 0, h = null, liste = ordre ? ordre() : questions;
  const zone = el('div', { class: 'corps-rob questionnaire-rob' });
  const suivant = () => el('button', { class: 'principal suivant-rob', onclick: () => { k++; poser(); } }, 'Suivant ▶');
  function poser() {
    if (k >= liste.length) {
      h = null;
      zone.replaceChildren(fin(bons, liste.length), el('button', { onclick: () => { k = 0; bons = 0; liste = ordre ? ordre() : questions; poser(); } }, '↻ Rejouer'));
      return;
    }
    const e = liste[k];
    const bas = el('div');
    h = hypothese({ livre, id: `${id}-${e.id || k + 1}`, compact: true, memoire: false, question: `<b>${k + 1}.</b> ${e.q}`, choix, reponse: e.bon, motResultat,
      expliquer: () => e.pourquoi,
      apres: (bilan) => { if (bilan.proche) bons++; bas.replaceChildren(suivant()); } });
    const avant = e.avant ? e.avant() : null;
    zone.replaceChildren(...[avant, h.el, bas].filter(Boolean));
    zone.h = h; zone.bas = bas;
  }
  app.corps.append(zone);
  poser();
  return {
    zone,
    bonne: () => (k < liste.length ? liste[k].bon : null),
    question: () => liste[k],
    parier: (v) => (h ? h.parier(v) : Promise.resolve(false)),
    repondre: () => { if (!h || h.etat !== 'question') return; h.montrer(); zone.bas.replaceChildren(suivant()); },
  };
}

// ---------- Le terrain ----------
/**
 * monde (robot.js), robot, voir : { cone, oeils, ligne, trace, choc, lampes } (ce qu'on dessine des capteurs),
 * outil(x, y, evenement) : appelé quand on touche le terrain (coordonnées en cm, y vers le haut).
 * Renvoie { svg, dessiner(), monde, robot, versMonde(ev) }.
 */
export function terrain({ monde, robot, voir = {}, surToucher, classe = '' }) {
  let H = monde.hauteur;
  const svg = s('svg', { class: `terrain-rob ${classe}`, viewBox: `-4 -4 ${monde.largeur + 8} ${monde.hauteur + 8}`, role: 'img', 'aria-label': 'le petit robot vu de dessus, dans son monde' });
  const t = { svg, monde, robot, voir };
  const Y = (y) => H - y; // y vers le haut dans le monde, vers le bas à l'écran
  t.Y = Y;
  t.versMonde = (ev) => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [q.x, H - q.y];
  };
  if (surToucher) {
    svg.addEventListener('pointerdown', (ev) => { ev.preventDefault(); surToucher(t.versMonde(ev), 'debut', ev); });
    svg.addEventListener('pointermove', (ev) => { if (ev.buttons) surToucher(t.versMonde(ev), 'bouge', ev); });
    svg.addEventListener('pointerup', (ev) => surToucher(t.versMonde(ev), 'fin', ev));
    svg.classList.add('editable');
  }
  t.dessiner = () => {
    const m = t.monde, r = t.robot;
    if (m.hauteur !== H || svg.dataset.largeur !== String(m.largeur)) { // le monde a changé de taille (autre mission)
      H = m.hauteur; svg.dataset.largeur = String(m.largeur);
      svg.setAttribute('viewBox', `-4 -4 ${m.largeur + 8} ${m.hauteur + 8}`);
    }
    const fond = s('g');
    fond.append(s('rect', { x: 0, y: 0, width: m.largeur, height: m.hauteur, class: 'sol-rob' }));
    // quadrillage tous les 10 cm (pour lire les distances)
    for (let x = 10; x < m.largeur; x += 10) fond.append(s('line', { x1: x, x2: x, y1: 0, y2: m.hauteur, class: x % 50 ? 'grille-rob' : 'grille-rob forte' }));
    for (let y = 10; y < m.hauteur; y += 10) fond.append(s('line', { x1: 0, x2: m.largeur, y1: Y(y), y2: Y(y), class: y % 50 ? 'grille-rob' : 'grille-rob forte' }));
    for (const z of m.zones) {
      fond.append(s('circle', { cx: z.x, cy: Y(z.y), r: z.r, class: `zone-rob ${z.classe || ''}` }));
      if (z.icone) fond.append(s('text', { x: z.x, y: Y(z.y) + 4, class: 'icone-zone', 'text-anchor': 'middle', texte: z.icone }));
    }
    for (const rb of m.rubans) fond.append(s('polyline', { points: rb.map(([x, y]) => `${x},${Y(y)}`).join(' '), class: 'ruban-rob', 'stroke-width': R.RUBAN }));
    for (const l of m.lumieres) {
      fond.append(s('circle', { cx: l.x, cy: Y(l.y), r: 26, class: 'halo-rob' }), s('circle', { cx: l.x, cy: Y(l.y), r: 5, class: 'lampe-rob' }));
    }
    for (const o of m.obstacles) fond.append(s('circle', { cx: o.x, cy: Y(o.y), r: o.r, class: 'obstacle-rob' }));
    for (const w of m.murs) fond.append(s('line', { x1: w[0], y1: Y(w[1]), x2: w[2], y2: Y(w[3]), class: 'mur-rob' }));
    fond.append(s('rect', { x: 0, y: 0, width: m.largeur, height: m.hauteur, class: 'bord-rob' }));
    const devant = s('g');
    if (r) {
      if (t.voir.trace !== false && r.trace.length > 1) devant.append(s('polyline', { points: r.trace.map(([x, y]) => `${x},${Y(y)}`).join(' '), class: 'trace-rob' }));
      if (t.voir.cone) {
        const u = R.ultrason(r, m, { bruite: false });
        const g = s('g', { class: 'cone-rob' });
        for (const ray of u.rayons) g.append(s('line', { x1: u.x, y1: Y(u.y), x2: u.x + ray.t * Math.cos(ray.a), y2: Y(u.y + ray.t * Math.sin(ray.a)), class: ray.echo ? 'rayon-echo' : 'rayon-perdu' }));
        devant.append(g);
      }
      if (t.voir.lampes) for (const l of m.lumieres) devant.append(s('line', { x1: r.x, y1: Y(r.y), x2: l.x, y2: Y(l.y), class: 'vers-lampe' }));
      devant.append(dessinRobot(r, m, t.voir, Y));
    }
    svg.replaceChildren(fond, devant);
  };
  t.dessiner();
  return t;
}

/** Le robot vu de dessus (corps, roues, pare-chocs, yeux, capteurs de ligne) */
export function dessinRobot(r, m, voir, Y) {
  const g = s('g', { class: 'robot-rob', transform: `translate(${r.x} ${Y(r.y)}) rotate(${-R.degres(r.cap)})` });
  const roue = (cote) => s('rect', { x: -4, y: cote * R.ECART / 2 - 1.5, width: 8, height: 3, rx: 1, class: 'roue-rob' });
  g.append(roue(1), roue(-1), s('circle', { r: R.RAYON, class: 'corps-robot' }));
  // pare-chocs : un arc à l'avant, rouge du côté touché
  const arc = (debut, fin, cote) => {
    const p = (a) => `${(R.RAYON + 1.5) * Math.cos(a)},${(R.RAYON + 1.5) * Math.sin(a)}`;
    return s('path', { d: `M${p(debut)} A${R.RAYON + 1.5},${R.RAYON + 1.5} 0 0 1 ${p(fin)}`, class: `choc-rob${r.choc === cote ? ' touche' : ''}` });
  };
  // à l'écran (y vers le bas), « gauche » du robot = y négatif
  g.append(arc(-Math.PI / 2, 0, 'gauche'), arc(0, Math.PI / 2, 'droite'));
  g.append(s('path', { d: `M${R.RAYON - 5},-3 L${R.RAYON - 1},0 L${R.RAYON - 5},3`, class: 'nez-rob' }));
  if (voir.oeils) {
    const l = R.lumieres(r, m);
    for (const [cote, v] of [[-1, l.gauche], [1, l.droite]]) {
      const a = (cote * R.ANGLE_OEIL * Math.PI) / 180;
      g.append(s('circle', { cx: R.RAYON * Math.cos(a), cy: R.RAYON * Math.sin(a), r: 2.4, class: 'oeil-rob', style: `fill: hsl(48, 100%, ${20 + 0.7 * v}%)` }));
    }
  }
  if (voir.ligne) {
    const l = R.ligne(r, m);
    g.append(s('circle', { cx: R.LIGNE_AVANT, cy: -R.LIGNE_COTE, r: 1.2, class: `ir-rob ${l.gauche}` }), s('circle', { cx: R.LIGNE_AVANT, cy: R.LIGNE_COTE, r: 1.2, class: `ir-rob ${l.droite}` }));
  }
  return g;
}

// ---------- Faire vivre le robot ----------
/**
 * cerveau(capteurs, robot) → { vg, vd } à chaque pas. options : duree (s), vitesse (×), apres(robot) à chaque image,
 * fin(robot) quand c'est fini, arret(robot) pour finir plus tôt.
 */
export function moteurAnim(t, cerveau, { duree = 20, vitesse = 1, apres, fin, arret } = {}) {
  let raf = null, avant = 0, reste = 0, marche = false;
  const a = {
    vitesse,
    get marche() { return marche; },
    lancer() { if (marche) return; marche = true; avant = performance.now(); raf = requestAnimationFrame(image); },
    arreter() { marche = false; cancelAnimationFrame(raf); },
    toutDeSuite() { // jusqu'au bout sans animation
      while (t.robot.temps < duree - 1e-9 && !(arret && arret(t.robot))) unPas();
      t.dessiner(); if (apres) apres(t.robot); a.arreter(); if (fin) fin(t.robot);
    },
  };
  const unPas = () => { R.reflechir(t.robot, t.monde, cerveau); R.pas(t.robot, t.monde); };
  function image(maintenant) {
    if (!marche) return;
    reste += Math.min(0.1, (maintenant - avant) / 1000) * a.vitesse; avant = maintenant;
    let fini = false;
    while (reste >= R.DT) {
      reste -= R.DT; unPas();
      if (t.robot.temps >= duree - 1e-9 || (arret && arret(t.robot))) { fini = true; break; }
    }
    t.dessiner(); if (apres) apres(t.robot);
    if (fini) { a.arreter(); if (fin) fin(t.robot); return; }
    raf = requestAnimationFrame(image);
  }
  return a;
}

/** Une jauge horizontale 0..max avec son nombre */
export function jauge(nom, valeur, max, unite = '', classe = '') {
  const p = Math.max(0, Math.min(1, valeur / max));
  return el('div', { class: `jauge-rob ${classe}` }, el('span', { class: 'jauge-nom' }, nom),
    el('span', { class: 'jauge-barre' }, el('i', { style: { width: `${p * 100}%` } })), el('b', {}, `${nombre(valeur, 0)}${unite}`));
}
