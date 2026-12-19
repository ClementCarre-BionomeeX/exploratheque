// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli du livre « Le réseau sous la forêt » : un sol vu en coupe (de dessus), des arbres, des tas de feuilles,
// une spore, et le mycélium que l'enfant fait pousser au doigt (ou qui pousse tout seul).
// Échelle du jeu : 1 case = 10 cm (réglage de dessin, dit dans le livre).
import { el } from '../../../commun/outils.js';
import { creerMycelium, longueurArbreCouvrant, segment, composante, chemin } from './modeles.js';
import { bouton } from './champignons.js';

export const COLONNES = 48;
export const LIGNES = 30;
const cle = (x, y) => `${x},${y}`;
const chebyshev = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

export function creerReseau(app, livre) {
  const toile = el('canvas', { class: 'ch-toile sol', role: 'img', 'aria-label': 'Le sol de la forêt, vu de dessus : arbres, feuilles mortes et filaments du champignon' });
  const ctx = toile.getContext('2d');
  const legende = el('div', { class: 'ch-legende', html: '<span>🍄 la spore de départ</span><span>🌳 un arbre (ses racines)</span><span>🍂 un tas de feuilles mortes (nourriture)</span><span><i style="background:#f4ecd8"></i>filament</span><span><i style="background:#e8b923"></i>sucre</span><span><i style="background:#3a8fd6"></i>eau et minéraux</span>' });
  const R = {
    depart: { x: 24, y: 15 }, arbres: [], feuilles: [], cases: new Set(), auto: null,
    mode: 'filament', terre: false, particules: [], anim: null, taille: 10, dessinEnCours: null,
    message: null,
  };
  R.cibles = () => [...R.arbres.map((a) => ({ ...a, sorte: 'arbre' })), ...R.feuilles.map((f) => ({ ...f, sorte: 'feuilles' }))];

  function mesurer() {
    const largeur = Math.max(260, app.scene.clientWidth || 600);
    const hauteurMax = Math.max(220, window.innerHeight * 0.55);
    R.taille = Math.max(5, Math.floor(Math.min(largeur / COLONNES, hauteurMax / LIGNES)));
    const dpr = window.devicePixelRatio || 1;
    toile.width = COLONNES * R.taille * dpr; toile.height = LIGNES * R.taille * dpr;
    toile.style.width = `${COLONNES * R.taille}px`; toile.style.height = `${LIGNES * R.taille}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dessiner();
  }

  function dessiner() {
    const t = R.taille;
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(0, 0, COLONNES * t, LIGNES * t);
    // petits cailloux et grains de terre (décor fixe)
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    for (let i = 0; i < 140; i++) { const x = (i * 97) % COLONNES; const y = (i * 53) % LIGNES; ctx.fillRect(x * t + t * 0.3, y * t + t * 0.4, t * 0.25, t * 0.2); }
    if (R.terre) {
      // la terre cache tout : on ne voit que le champignon (le fruit) et les arbres
      ctx.fillStyle = '#4f7a35'; ctx.fillRect(0, 0, COLONNES * t, LIGNES * t);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      for (let i = 0; i < 300; i++) { const x = (i * 37) % COLONNES; const y = (i * 71) % LIGNES; ctx.fillRect(x * t, y * t + t / 2, t * 0.12, t * 0.5); }
    } else {
      const traits = (cases, couleur) => {
        ctx.fillStyle = couleur;
        for (const c of cases) { const [x, y] = c.split(',').map(Number); ctx.beginPath(); ctx.arc((x + 0.5) * t, (y + 0.5) * t, Math.max(1, t * 0.14), 0, 2 * Math.PI); ctx.fill(); }
        // relier les cases voisines par un trait fin
        ctx.strokeStyle = couleur; ctx.lineWidth = Math.max(1.2, t * 0.24); ctx.lineCap = 'round';
        ctx.beginPath();
        for (const c of cases) {
          const [x, y] = c.split(',').map(Number);
          for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
            if (!cases.has(cle(x + dx, y + dy))) continue;
            // une diagonale seulement si le coin n'est pas déjà relié par deux petits traits (sinon : des triangles)
            if (dx && dy && (cases.has(cle(x + dx, y)) || cases.has(cle(x, y + dy)))) continue;
            ctx.moveTo((x + 0.5) * t, (y + 0.5) * t); ctx.lineTo((x + dx + 0.5) * t, (y + dy + 0.5) * t);
          }
        }
        ctx.stroke();
      };
      if (R.auto) traits(new Set(R.auto.cases.keys()), 'rgba(244,236,216,.75)');
      traits(R.cases, '#f4ecd8');
      // particules (sucre, eau)
      for (const p of R.particules) {
        const k = Math.min(p.chemin.length - 1, Math.floor(p.t));
        const c = p.chemin[k];
        ctx.fillStyle = p.couleur; ctx.beginPath(); ctx.arc((c.x + 0.5) * t, (c.y + 0.5) * t, Math.max(2.5, t * 0.38), 0, 2 * Math.PI); ctx.fill();
      }
    }
    const icone = (txt, p, echelle = 1.6) => { ctx.fillStyle = '#000'; ctx.globalAlpha = 1; ctx.font = `${Math.round(t * echelle)}px system-ui, "Noto Color Emoji", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, (p.x + 0.5) * t, (p.y + 0.5) * t); };
    for (const f of R.feuilles) icone('🍂', f);
    for (const a of R.arbres) icone('🌳', a, 2);
    icone('🍄', R.depart, R.terre ? 2.4 : 1.6);
    // repère d'échelle
    if (!R.terre) {
      const police = Math.max(10, t * 1.1);
      ctx.font = `${police}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      const texte = '10 cases = 1 m (échelle du jeu)';
      ctx.fillStyle = 'rgba(40,25,12,.8)'; ctx.fillRect(t * 0.5, (LIGNES - 1.6) * t - police * 1.3, Math.max(10 * t, ctx.measureText(texte).width) + t, police * 1.3 + t * 0.6);
      ctx.fillStyle = '#fff'; ctx.fillRect(t, (LIGNES - 1.4) * t, 10 * t, 3);
      ctx.fillText(texte, t, (LIGNES - 1.6) * t);
    }
  }

  // ---------- Gestes ----------
  function caseSous(e) {
    const r = toile.getBoundingClientRect();
    return { x: Math.floor((e.clientX - r.left) / (r.width / COLONNES)), y: Math.floor((e.clientY - r.top) / (r.height / LIGNES)) };
  }
  const dansGrille = (p) => p.x >= 0 && p.y >= 0 && p.x < COLONNES && p.y < LIGNES;
  const occupee = (p) => [R.depart, ...R.arbres, ...R.feuilles].some((q) => chebyshev(p, q) < 2);
  function surReseau(p) { return R.cases.has(cle(p.x, p.y)) || (p.x === R.depart.x && p.y === R.depart.y); }

  toile.addEventListener('pointerdown', (e) => {
    const p = caseSous(e); if (!dansGrille(p)) return;
    e.preventDefault();
    if (R.mode === 'arbre' || R.mode === 'feuilles') {
      if (occupee(p)) { app.info('<span class="pastille attention">Trop près d\'autre chose : choisis une place libre.</span>'); return; }
      (R.mode === 'arbre' ? R.arbres : R.feuilles).push({ id: `${R.mode}${Date.now()}${Math.random()}`, x: p.x, y: p.y });
      R.apres(); return;
    }
    if (R.mode === 'gomme') { effacerAutour(p); toile.setPointerCapture(e.pointerId); R.dessinEnCours = { gomme: true }; return; }
    if (R.mode === 'filament') {
      if (!R.cases.size) R.cases.add(cle(R.depart.x, R.depart.y));
      // un filament pousse par sa pointe : on part d'un filament existant (ou de la spore)
      let depart = null;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const q = { x: p.x + dx, y: p.y + dy }; if (surReseau(q)) { depart = q; break; } }
      if (!depart) { app.info('<span class="pastille attention">Un filament pousse par sa <b>pointe</b> : pose ton doigt sur un filament qui existe déjà (ou sur la spore 🍄), puis glisse.</span>'); return; }
      toile.setPointerCapture(e.pointerId);
      R.dessinEnCours = { dernier: depart };
    }
  });
  toile.addEventListener('pointermove', (e) => {
    if (!R.dessinEnCours) return;
    const p = caseSous(e); if (!dansGrille(p)) return;
    if (R.dessinEnCours.gomme) { effacerAutour(p); return; }
    const d = R.dessinEnCours.dernier;
    if (p.x === d.x && p.y === d.y) return;
    for (const c of segment(d, p)) R.cases.add(cle(c.x, c.y));
    R.dessinEnCours.dernier = p;
    R.particules = []; dessiner();
  });
  const fin = () => { if (R.dessinEnCours) { R.dessinEnCours = null; R.apres(); } };
  toile.addEventListener('pointerup', fin);
  toile.addEventListener('pointercancel', fin);
  function effacerAutour(p) {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) R.cases.delete(cle(p.x + dx, p.y + dy));
    R.particules = []; dessiner();
  }

  // ---------- Juger le réseau ----------
  R.analyser = () => {
    const comp = composante(R.cases, R.depart);
    const cibles = R.cibles();
    const relies = cibles.filter((c) => comp.has(cle(c.x, c.y)));
    const longueur = Math.max(0, comp.size - 1); // en cases (pas) : un réseau sans boucle de n cases a n − 1 pas
    const reference = longueurArbreCouvrant([R.depart, ...cibles], 'chebyshev');
    return { relies: relies.length, total: cibles.length, tout: relies.length === cibles.length && cibles.length > 0, longueur, reference, cases: R.cases.size, horsReseau: R.cases.size - comp.size };
  };
  R.apres = () => {
    dessiner();
    const a = R.analyser();
    livre.signaler('reseau', a);
    if (R.onChange) R.onChange(a);
  };

  // ---------- Laisser pousser tout seul ----------
  R.pousser = ({ avecCibles = true, graine = 1, vitesse = 3, branchement = 0.06, maxPointes = 100 } = {}) => {
    R.stop();
    R.auto = creerMycelium({ largeur: COLONNES, hauteur: LIGNES, depart: R.depart, cibles: avecCibles ? R.cibles() : [], graine, branchement, maxPointes });
    const tour = () => {
      for (let i = 0; i < vitesse; i++) R.auto.pas();
      dessiner();
      const n = R.cibles().length;
      livre.signaler('pousse', { temps: R.auto.temps, cases: R.auto.cases.size, soudures: R.auto.soudures, atteintes: R.auto.atteintes.size, total: n });
      const fini = R.auto.vivantes() === 0 || R.auto.temps > 420 || (n > 0 && R.auto.atteintes.size === n && R.auto.temps > 40);
      if (!fini) R.anim = requestAnimationFrame(tour);
      else { R.anim = null; livre.signaler('finPousse', { temps: R.auto.temps, cases: R.auto.cases.size, soudures: R.auto.soudures, atteintes: R.auto.atteintes.size, total: n }); }
    };
    R.anim = requestAnimationFrame(tour);
  };
  R.stop = () => { if (R.anim) cancelAnimationFrame(R.anim); R.anim = null; };

  // ---------- Faire circuler sucre et eau ----------
  R.circuler = () => {
    R.stop();
    const reseau = R.auto ? new Set([...R.cases, ...R.auto.cases.keys()]) : R.cases;
    const chemins = [];
    for (const a of R.arbres) {
      const versSpore = chemin(reseau, a, R.depart);
      if (versSpore) chemins.push({ chemin: versSpore, couleur: '#e8b923' }); // sucre : arbre → champignon
      for (const f of R.feuilles) { const c = chemin(reseau, f, a); if (c) chemins.push({ chemin: c, couleur: '#3a8fd6' }); } // eau et minéraux : sol → arbre
    }
    if (!chemins.length) { app.info('<span class="pastille attention">Rien ne peut circuler : il faut d\'abord relier les arbres et les feuilles au réseau.</span>'); return false; }
    R.particules = [];
    let temps = 0;
    const tour = () => {
      temps++;
      if (temps % 6 === 1 && temps < 300) for (const c of chemins) R.particules.push({ chemin: c.chemin, couleur: c.couleur, t: 0 });
      for (const p of R.particules) p.t += 0.5;
      R.particules = R.particules.filter((p) => p.t < p.chemin.length);
      dessiner();
      if (temps < 360) R.anim = requestAnimationFrame(tour); else { R.anim = null; R.particules = []; dessiner(); }
    };
    R.anim = requestAnimationFrame(tour);
    livre.signaler('circule', { chemins: chemins.length });
    return true;
  };

  // ---------- Barre d'outils ----------
  const boutonsModes = {};
  R.outils = ({ modes = ['filament', 'gomme'], pousser = false, circuler = false, terre = false, recommencer = null } = {}) => {
    app.outils.replaceChildren();
    const noms = { filament: '✏️ Filament', gomme: '🧽 Gomme', arbre: '🌳 Arbre', feuilles: '🍂 Feuilles' };
    const groupe = el('div', { class: 'rangee ch-modes' });
    for (const m of modes) {
      boutonsModes[m] = bouton(noms[m], () => R.choisirMode(m), { titre: `Mode ${noms[m]}` });
      groupe.append(boutonsModes[m]);
    }
    app.outils.append(groupe);
    R.boutonPousser = pousser ? bouton('▶ Laisser pousser', () => R.pousser({ graine: 1 + Math.floor(Math.random() * 1000) }), { classe: 'vert' }) : null;
    if (R.boutonPousser) app.outils.append(R.boutonPousser);
    if (circuler) app.outils.append(bouton('💧 Faire circuler', () => R.circuler(), { classe: 'principal' }));
    if (terre) app.outils.append(bouton('⛏️ Enlever / remettre la terre', () => { R.terre = !R.terre; dessiner(); livre.signaler('terre', R.terre); }));
    if (recommencer) app.outils.append(bouton('↺ Recommencer', recommencer));
    R.choisirMode(modes[0]);
  };
  R.choisirMode = (m) => {
    R.mode = m;
    for (const [k, b] of Object.entries(boutonsModes)) b.setAttribute('aria-pressed', String(k === m));
  };

  R.installer = ({ depart = { x: 24, y: 15 }, arbres = [], feuilles = [], cases = [], terre = false } = {}) => {
    R.stop();
    R.depart = depart; R.arbres = arbres.map((a, i) => ({ id: `a${i}`, ...a })); R.feuilles = feuilles.map((f, i) => ({ id: `f${i}`, ...f }));
    R.cases = new Set(cases.map((c) => cle(c.x, c.y))); R.auto = null; R.particules = []; R.terre = terre;
    app.scene.replaceChildren(toile, legende);
    requestAnimationFrame(mesurer);
    dessiner();
  };
  /** Trace des segments (pour les « Montre-moi ») */
  R.tracer = (points) => { for (let i = 1; i < points.length; i++) for (const c of segment(points[i - 1], points[i])) R.cases.add(cle(c.x, c.y)); R.apres(); };
  window.addEventListener('resize', () => { if (toile.isConnected) mesurer(); });
  return R;
}
