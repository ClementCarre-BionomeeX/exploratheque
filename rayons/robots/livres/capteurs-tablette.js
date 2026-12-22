// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les capteurs cachés de ta tablette » : l'accéléromètre (le sens du bas), le niveau à bulle, la bille qui
// roule, zéro pendant une chute libre, la boussole (magnétomètre) et le gyroscope, puis un robot qui tient debout.
// Les vrais capteurs sont lus avec DeviceOrientationEvent / DeviceMotionEvent quand l'appareil en a (et que la
// permission est donnée, sur un bouton). Sinon : une tablette SIMULÉE qu'on penche avec des curseurs, dite comme telle.
// Jamais la caméra, jamais le micro.
import { el, nombre } from '../../../commun/outils.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { appli, pari, mot, fixe, s, question } from '../cerveau/dessin.js';
import { F, src } from '../cerveau/faits.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const G = F.accelero.v; // 9,81 m/s² (Wikipédia « Accelerometer »)
const rad = (d) => (d * Math.PI) / 180;

// ---------- Réglages des simulations (inventés, dits comme tels dans les textes) ----------
export const LANCER = { pousse: 0.2, aPousse: 15, attrape: 0.2, repos: 0.5 }; // s, m/s² en plus pendant la poussée
/** Vitesse de la balle en quittant la main (m/s) et durée du vol (s) : calculées */
export const VOL = (() => { const v = LANCER.aPousse * LANCER.pousse; return { v, duree: (2 * v) / G }; })();
export const BALANCE = { L: 0.2, amorti: 8, gains: [0, 30, 80] }; // m (hauteur du robot), freinage, forces de correction
export const SEUIL_BALANCE = G / BALANCE.L; // la correction doit dépasser g ÷ L pour tenir debout
export const DUREE_NIVEAU = 2; // s à tenir la bulle au centre
export const BILLE = { frottement: 0.8, rebond: 0.5, pente: 30 }; // réglages de la bille (pente : unités d'écran par m/s²)

const ACCELERO = mot('accéléromètre', 'Un capteur qui mesure les poussées que subit l\'appareil, dans trois directions. Au repos, il sent la pesanteur : il sait où est le bas.');
const GYRO = mot('gyroscope', 'Un capteur qui mesure à quelle vitesse l\'appareil tourne sur lui-même.');
const MAGNETO = mot('magnétomètre', 'Un capteur qui mesure le champ magnétique, comme l\'aiguille d\'une boussole : il sait où est le nord.');
const PUCE = mot('puce', 'Un tout petit morceau de silicium couvert de circuits électriques, plus petit qu\'un ongle.');

// ---------- Les capteurs : vrais ou simulés ----------
/**
 * capt.beta (pencher avant/arrière, degrés), capt.gamma (gauche/droite), capt.alpha (boussole), capt.acc {x,y,z} (m/s²),
 * capt.vrai (true dès qu'un vrai capteur a parlé), capt.ecouter(f) pour être prévenu à chaque changement.
 */
function creerCapteurs() {
  const c = { beta: 0, gamma: 0, alpha: 0, acc: null, rotation: null, vrai: false, motionVrai: false, abonnes: new Set() };
  c.ecouter = (f) => { c.abonnes.add(f); return () => c.abonnes.delete(f); };
  c.prevenir = () => { for (const f of c.abonnes) { try { f(c); } catch (e) { console.error(e); } } };
  // l'écran de la tablette peut être tourné (paysage) : on remet l'inclinaison dans le sens de l'écran
  const angleEcran = () => { try { return (screen.orientation && screen.orientation.angle) || Number(window.orientation) || 0; } catch { return 0; } };
  c.surOrientation = (e) => {
    if (e.beta === null || e.beta === undefined || e.gamma === null) return;
    const a = rad(angleEcran());
    const x = Math.sin(rad(e.gamma)), y = Math.sin(rad(e.beta));
    const xe = x * Math.cos(a) + y * Math.sin(a), ye = -x * Math.sin(a) + y * Math.cos(a);
    c.gamma = (Math.asin(Math.max(-1, Math.min(1, xe))) * 180) / Math.PI;
    c.beta = (Math.asin(Math.max(-1, Math.min(1, ye))) * 180) / Math.PI;
    if (e.alpha !== null && e.alpha !== undefined) c.alpha = e.alpha;
    c.vrai = true; c.prevenir();
  };
  c.surMouvement = (e) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x === null || a.x === undefined) return;
    c.acc = { x: a.x, y: a.y, z: a.z }; c.motionVrai = true;
    if (e.rotationRate && e.rotationRate.alpha !== null) c.rotation = e.rotationRate;
  };
  c.brancher = () => {
    try { window.addEventListener('deviceorientation', c.surOrientation); window.addEventListener('devicemotion', c.surMouvement); } catch { /* pas de capteurs */ }
  };
  c.demanderPermission = async () => {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const r = await DeviceOrientationEvent.requestPermission();
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') await DeviceMotionEvent.requestPermission();
        return r === 'granted';
      }
    } catch { return false; }
    return true;
  };
  c.permissionNecessaire = () => typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  /** Les trois nombres de l'accéléromètre : les vrais, ou calculés depuis l'inclinaison (simulation) */
  c.troisNombres = () => {
    if (c.motionVrai && c.acc) return c.acc;
    const b = rad(c.beta), g = rad(c.gamma);
    return { x: G * Math.sin(g) * Math.cos(b), y: -G * Math.sin(b), z: G * Math.cos(b) * Math.cos(g) };
  };
  c.brancher();
  return c;
}

// ---------- La boîte « d'où viennent les nombres » + curseurs de la tablette simulée ----------
function panneauSource(app, { boussole = false } = {}) {
  const c = app.capt;
  const etat = el('div', { class: 'tab-source' });
  const curseur = (nom, cle, min, max) => el('label', { class: 'reglage-rob' }, nom, el('input', { type: 'range', min, max, step: 1, value: Math.round(c[cle]), 'data-cle': cle, 'aria-label': nom,
    oninput: (e) => { if (c.vrai) return; c[cle] = Number(e.target.value); c.prevenir(); } }));
  const curseurs = el('div', { class: 'tab-curseurs' },
    curseur('↕️ pencher (haut / bas)', 'beta', -40, 40), curseur('↔️ pencher (gauche / droite)', 'gamma', -40, 40),
    boussole ? curseur('🧭 tourner sur la table', 'alpha', 0, 359) : null);
  const btn = el('button', { class: 'principal', onclick: async () => { const ok = await c.demanderPermission(); maj(ok ? null : 'refus'); } }, '📱 Utiliser les vrais capteurs');
  function maj(refus) {
    if (c.vrai) {
      etat.innerHTML = '📱 <b>Vrais capteurs</b> : penche ta tablette pour de vrai !';
      curseurs.classList.add('cache'); btn.classList.add('cache');
    } else {
      etat.innerHTML = refus === 'refus'
        ? '🧪 <b>Simulation</b> : la tablette n\'a pas donné ses capteurs. Penche la tablette dessinée avec les curseurs.'
        : '🧪 <b>Simulation</b> : cet appareil ne donne pas (encore) ses capteurs. Penche la tablette dessinée avec les curseurs.';
      btn.classList.toggle('cache', !c.permissionNecessaire());
    }
  }
  const stop = c.ecouter(() => { if (c.vrai && !curseurs.classList.contains('cache')) maj(); for (const i of curseurs.querySelectorAll('input')) i.value = Math.round(c[i.dataset.cle]); });
  const avant = app.nettoyer; app.nettoyer = () => { stop(); if (avant) avant(); };
  maj();
  return el('div', { class: 'tab-panneau' }, etat, btn, curseurs);
}

/** La tablette dessinée, penchée en 3D (CSS), avec un écran dans lequel on dessine */
function tabletteDessinee() {
  const ecran = el('div', { class: 'tab-ecran' });
  const cadre = el('div', { class: 'tab-cadre' }, ecran);
  const scene = el('div', { class: 'tab-scene' }, cadre);
  return { scene, ecran, pencher(c) { cadre.style.transform = `rotateX(${-c.beta}deg) rotateY(${c.gamma}deg)`; } };
}

// ---------- 1. Le sens du bas ----------
function sensDuBas(app, livre) {
  app.vider(); app.titre('Les trois nombres de l\'accéléromètre');
  const T = tabletteDessinee();
  const fleche = s('svg', { viewBox: '-50 -50 100 100', class: 'tab-fleche', role: 'img', 'aria-label': 'une flèche qui montre où est le bas' });
  T.ecran.append(fleche);
  const nombres = el('div', { class: 'tableau-rob' });
  function maj(c) {
    T.pencher(c);
    const a = c.troisNombres();
    const n = Math.hypot(a.x, a.y, a.z);
    // la flèche : la partie de la pesanteur « dans l'écran » (vers où roulerait une bille)
    const gx = Math.sin(rad(c.gamma)), gy = Math.sin(rad(c.beta));
    const l = Math.min(1, Math.hypot(gx, gy) * 2.2) * 38;
    const ang = Math.atan2(gy, gx);
    fleche.replaceChildren(s('circle', { r: 4, class: 'tab-centre' }),
      l > 3 ? s('line', { x1: 0, y1: 0, x2: l * Math.cos(ang), y2: l * Math.sin(ang), class: 'tab-trait' }) : s('text', { y: 18, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'à plat : le bas est sous l\'écran' }));
    nombres.replaceChildren(
      el('div', { class: 'capteur-rob' }, '➡️ x (gauche-droite)', el('b', {}, `${fixe(a.x, 2)}`)),
      el('div', { class: 'capteur-rob' }, '⬆️ y (bas-haut de l\'écran)', el('b', {}, `${fixe(a.y, 2)}`)),
      el('div', { class: 'capteur-rob' }, '⏫ z (à travers l\'écran)', el('b', {}, `${fixe(a.z, 2)}`)),
      el('div', { class: 'capteur-rob' }, '📏 longueur des trois ensemble', el('b', {}, `${fixe(n, 2)} m/s²`)));
  }
  app.corps.append(panneauSource(app), T.scene, nombres);
  app.nombresEl = nombres;
  const stop = app.capt.ecouter(maj); const avant = app.nettoyer; app.nettoyer = () => { stop(); if (avant) avant(); };
  maj(app.capt);
  app.aPlat = () => { if (!app.capt.vrai) { app.capt.beta = 0; app.capt.gamma = 0; app.capt.prevenir(); } livre.signaler('plat', {}); };
}

// ---------- 2. Le niveau à bulle ----------
function niveau(app, livre) {
  app.vider(); app.titre('Le niveau à bulle');
  const T = tabletteDessinee();
  const S = s('svg', { viewBox: '-60 -60 120 120', class: 'tab-niveau', role: 'img', 'aria-label': 'un niveau à bulle : la bulle va vers le côté le plus haut' });
  T.ecran.append(S);
  const info = el('div', { class: 'q-rob' }, 'Mets la bulle dans le petit rond et tiens-la 2 secondes.');
  let depuis = null, gagne = false;
  function maj(c) {
    T.pencher(c);
    // la bulle monte : elle va à l'OPPOSÉ du bas
    const bx = -Math.sin(rad(c.gamma)) * 120, by = -Math.sin(rad(c.beta)) * 120;
    const d = Math.hypot(bx, by), k = d > 44 ? 44 / d : 1;
    const x = bx * k, y = by * k, centre = Math.hypot(x, y) < 6;
    S.replaceChildren(s('circle', { r: 52, class: 'tab-fiole' }), s('circle', { r: 9, class: 'tab-cible' }), s('circle', { cx: x, cy: y, r: 7, class: `tab-bulle${centre ? ' juste' : ''}` }));
    const t = performance.now();
    if (centre) {
      if (depuis === null) depuis = t;
      if (!gagne && t - depuis >= DUREE_NIVEAU * 1000) { gagne = true; info.innerHTML = '🎉 <b>Parfaitement à plat !</b>'; livre.reussir('niveau'); livre.signaler('niveau', {}); }
    } else depuis = null;
  }
  app.corps.append(panneauSource(app), T.scene, info);
  const stop = app.capt.ecouter(maj);
  // si on ne bouge plus, il faut quand même compter les 2 secondes
  app.minuteur = setInterval(() => maj(app.capt), 200);
  const avant = app.nettoyer; app.nettoyer = () => { stop(); if (avant) avant(); };
  maj(app.capt);
}

// ---------- 3. La bille ----------
function bille(app, livre) {
  app.vider(); app.titre('La bille qui roule');
  const T = tabletteDessinee();
  const W = 100, H = 70, R = 4, TROU = { x: 78, y: 52, r: 6 };
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'tab-plateau', role: 'img', 'aria-label': 'une bille sur l\'écran ; elle roule vers le bas de la pente' });
  T.ecran.append(S);
  const b = { x: 15, y: 15, vx: 0, vy: 0, dedans: false };
  const info = el('div', { class: 'q-rob' }, 'Penche la tablette pour faire rouler la bille jusqu\'au trou.');
  let avant = performance.now();
  function image(m) {
    const dt = Math.min(0.05, (m - avant) / 1000); avant = m;
    const c = app.capt;
    T.pencher(c);
    if (!b.dedans) {
      b.vx += (G * Math.sin(rad(c.gamma)) * BILLE.pente - BILLE.frottement * b.vx) * dt;
      b.vy += (G * Math.sin(rad(c.beta)) * BILLE.pente - BILLE.frottement * b.vy) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < R) { b.x = R; b.vx = -b.vx * BILLE.rebond; } if (b.x > W - R) { b.x = W - R; b.vx = -b.vx * BILLE.rebond; }
      if (b.y < R) { b.y = R; b.vy = -b.vy * BILLE.rebond; } if (b.y > H - R) { b.y = H - R; b.vy = -b.vy * BILLE.rebond; }
      if (Math.hypot(b.x - TROU.x, b.y - TROU.y) < TROU.r - 1 && Math.hypot(b.vx, b.vy) < 60) {
        b.dedans = true; b.x = TROU.x; b.y = TROU.y; info.innerHTML = '🎉 <b>Dans le trou !</b>'; livre.reussir('bille'); livre.signaler('bille', {});
      }
    }
    S.replaceChildren(s('rect', { width: W, height: H, class: 'tab-fond-bille' }), s('circle', { cx: TROU.x, cy: TROU.y, r: TROU.r, class: 'tab-trou' }), s('circle', { cx: b.x, cy: b.y, r: R, class: 'tab-bille' }));
    app.raf = requestAnimationFrame(image);
  }
  app.corps.append(panneauSource(app), T.scene, info, el('button', { onclick: () => { Object.assign(b, { x: 15, y: 15, vx: 0, vy: 0, dedans: false }); info.textContent = 'Penche la tablette pour faire rouler la bille jusqu\'au trou.'; } }, '↻ Remettre la bille'));
  app.raf = requestAnimationFrame(image);
  app.billeAuTrou = () => { Object.assign(b, { x: TROU.x - 6, y: TROU.y - 4, vx: 0, vy: 0, dedans: false }); if (!app.capt.vrai) { app.capt.beta = 6; app.capt.gamma = 8; app.capt.prevenir(); } };
}

// ---------- 4. Chute libre : un graphique ----------
/** Ce que mesure un accéléromètre dans une balle lancée en l'air puis rattrapée (échantillons tous les 1/100 s) */
export function mesuresLancer() {
  const pts = [];
  const { pousse, aPousse, attrape, repos } = LANCER;
  const fin = repos + pousse + VOL.duree + attrape + repos;
  for (let t = 0; t <= fin + 1e-9; t += 0.01) {
    let a = G; // au repos dans la main : la pesanteur
    if (t > repos && t <= repos + pousse) a = G + aPousse;                                   // la main pousse
    else if (t > repos + pousse && t <= repos + pousse + VOL.duree) a = 0;                   // en vol : chute libre
    else if (t > repos + pousse + VOL.duree && t <= repos + pousse + VOL.duree + attrape) a = G + VOL.v / attrape; // la main freine
    pts.push({ t: +t.toFixed(2), a });
  }
  return pts;
}
function chute(app, livre) {
  app.vider(); app.titre('Ce que sent une balle lancée en l\'air');
  const pts = mesuresLancer();
  const W = 520, H = 280, g = 52, d = 12, h = 14, b = 44;
  const tMax = pts[pts.length - 1].t, aMax = 30;
  const X = (t) => g + (t / tMax) * (W - g - d), Y = (a) => H - b - (a / aMax) * (H - b - h);
  const S = s('svg', { class: 'tab-graphe', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'graphique : ce que mesure l\'accéléromètre selon le temps' });
  for (const a of [0, 10, 20, 30]) S.append(s('line', { x1: g, x2: W - d, y1: Y(a), y2: Y(a), class: a ? 'tab-grille' : 'tab-axe' }), s('text', { x: g - 6, y: Y(a) + 4, 'text-anchor': 'end', class: 'tab-grad', texte: String(a) }));
  for (let t = 0; t <= tMax + 1e-9; t += 0.5) S.append(s('line', { x1: X(t), x2: X(t), y1: H - b, y2: H - b + 5, class: 'tab-axe' }), s('text', { x: X(t), y: H - b + 18, 'text-anchor': 'middle', class: 'tab-grad', texte: fixe(t, 1) }));
  S.append(s('line', { x1: g, x2: g, y1: h, y2: H - b, class: 'tab-axe' }),
    s('text', { x: (g + W) / 2, y: H - 6, 'text-anchor': 'middle', class: 'tab-titre-axe', texte: 'temps (en secondes) →' }),
    s('text', { x: 13, y: (H - b) / 2, transform: `rotate(-90 13 ${(H - b) / 2})`, 'text-anchor': 'middle', class: 'tab-titre-axe', texte: 'ce que mesure l\'accéléromètre (m/s²) →' }),
    s('line', { x1: g, x2: W - d, y1: Y(G), y2: Y(G), class: 'tab-repere' }), s('text', { x: W - d - 2, y: Y(G) - 4, 'text-anchor': 'end', class: 'tab-grad', texte: `${fixe(G, 2)} = au repos` }));
  S.append(s('polyline', { points: pts.map((p) => `${X(p.t)},${Y(p.a)}`).join(' '), class: 'tab-courbe' }));
  const phrase = phraseLecture();
  const morceaux = [
    [0, LANCER.repos, 'La balle est posée dans la main : l\'accéléromètre mesure la pesanteur, ' + fixe(G, 2) + ' m/s².'],
    [LANCER.repos, LANCER.repos + LANCER.pousse, 'La main pousse la balle vers le haut : il mesure plus que d\'habitude.'],
    [LANCER.repos + LANCER.pousse, LANCER.repos + LANCER.pousse + VOL.duree, 'La balle vole (en montant ET en descendant) : il mesure 0 ! C\'est la chute libre.'],
    [LANCER.repos + LANCER.pousse + VOL.duree, LANCER.repos + LANCER.pousse + VOL.duree + LANCER.attrape, 'La main attrape la balle et la freine : il mesure beaucoup.'],
    [LANCER.repos + LANCER.pousse + VOL.duree + LANCER.attrape, tMax, 'De nouveau posée dans la main : ' + fixe(G, 2) + ' m/s².'],
  ];
  for (const [t0, t1, texte] of morceaux) {
    const z = s('rect', { x: X(t0), y: h, width: Math.max(2, X(t1) - X(t0)), height: H - b - h, class: 'tab-zone lisible', tabindex: 0,
      onclick: () => { for (const r of S.querySelectorAll('.tab-zone')) r.classList.remove('lu'); z.classList.add('lu'); phrase.textContent = `De ${fixe(t0, 2)} s à ${fixe(t1, 2)} s : ${texte}`; if (texte.includes('chute libre')) livre.signaler('vol', {}); } });
    S.append(z);
  }
  app.corps.append(app.grapheEl = el('div', { class: 'boite-graphe-rob' }, S, phrase, aideLecture([
    'En bas, de gauche à droite : le <b>temps</b>, en secondes. Le lancer dure un peu plus de 2 secondes.',
    'Sur le côté, de bas en haut : ce que <b>mesure</b> l\'accéléromètre, en m/s². Plus la ligne est haute, plus il sent une grosse poussée.',
    'La ligne pointillée : ce qu\'il mesure au repos (la pesanteur).',
    '👆 Touche un morceau du graphique pour lire ce qui se passe à ce moment-là.',
  ])));
  app.morceaux = () => S.querySelectorAll('.tab-zone')[2].dispatchEvent(new Event('click'));
}

// ---------- 5. Boussole et gyroscope ----------
function boussole(app, livre) {
  app.vider(); app.titre('La boussole et le gyroscope');
  const S = s('svg', { viewBox: '-60 -60 120 120', class: 'tab-boussole', role: 'img', 'aria-label': 'une boussole : l\'aiguille rouge montre le nord' });
  const info = el('div', { class: 'tableau-rob' });
  let avantA = null, avantT = performance.now(), vitesse = 0;
  function maj(c) {
    const t = performance.now();
    if (avantA !== null && t > avantT) { let da = c.alpha - avantA; while (da > 180) da -= 360; while (da < -180) da += 360; vitesse = 0.7 * vitesse + 0.3 * (da / ((t - avantT) / 1000)); }
    avantA = c.alpha; avantT = t;
    const rot = c.rotation && c.rotation.alpha !== null ? c.rotation.alpha : vitesse;
    S.replaceChildren(s('circle', { r: 54, class: 'tab-cadran' }),
      ...['N', 'E', 'S', 'O'].map((l, i) => s('text', { x: 44 * Math.sin(rad(i * 90 + c.alpha)), y: -44 * Math.cos(rad(i * 90 + c.alpha)) + 4, 'text-anchor': 'middle', class: `tab-cardinal${i === 0 ? ' nord' : ''}`, texte: l })),
      s('g', { transform: `rotate(${c.alpha})` }, s('path', { d: 'M0,-36 L6,0 L-6,0 Z', class: 'tab-aiguille-n' }), s('path', { d: 'M0,36 L6,0 L-6,0 Z', class: 'tab-aiguille-s' })),
      s('rect', { x: -10, y: -58, width: 20, height: 8, rx: 2, class: 'tab-haut' }));
    info.replaceChildren(el('div', { class: 'capteur-rob' }, '🧭 le haut de la tablette regarde', el('b', {}, `${nombre((360 - c.alpha) % 360, 0)}° depuis le nord`)),
      el('div', { class: 'capteur-rob' }, '🌀 vitesse de rotation (gyroscope)', el('b', {}, `${nombre(Math.abs(rot), 0)}° par seconde`)));
    if (Math.abs(rot) > 30) livre.signaler('tourne', {});
  }
  app.corps.append(panneauSource(app, { boussole: true }), S, info,
    el('div', { class: 'encadre-rob securite' }, '🧲 Garde les aimants loin de la tablette : ils trompent la boussole, et ils ne sont pas bons pour les écrans et les cartes.'));
  const stop = app.capt.ecouter(maj); const avant = app.nettoyer; app.nettoyer = () => { stop(); if (avant) avant(); };
  app.minuteur = setInterval(() => maj(app.capt), 250);
  maj(app.capt);
  app.tourner = () => { if (app.capt.vrai) return; let k = 0; const i = setInterval(() => { app.capt.alpha = (app.capt.alpha + 12) % 360; app.capt.prevenir(); if (++k > 15) clearInterval(i); }, 100); };
}

// ---------- 6. Le robot qui tient debout ----------
/** Le robot-balancier : θ'' = (g/L)·sin θ − k·θ − amorti·θ' (θ en radians, 0 = debout). Renvoie les angles (degrés). */
export function balancier(k, { duree = 4, dt = 0.01, depart = 5 } = {}) {
  let th = rad(depart), w = 0; const angles = [];
  for (let t = 0; t < duree; t += dt) {
    const acc = (G / BALANCE.L) * Math.sin(th) - (k > 0 ? k * th + BALANCE.amorti * w : 0);
    w += acc * dt; th += w * dt;
    if (th > Math.PI / 2) { th = Math.PI / 2; w = 0; } if (th < -Math.PI / 2) { th = -Math.PI / 2; w = 0; }
    angles.push((th * 180) / Math.PI);
  }
  return angles;
}
function debout(app, livre) {
  app.vider(); app.titre('Un robot sur deux roues qui tient debout');
  const S = s('svg', { viewBox: '-80 -10 160 110', class: 'tab-balancier', role: 'img', 'aria-label': 'schéma : un robot sur deux roues qui penche ou se tient droit' });
  const info = el('div', { class: 'q-rob' }, 'Choisis la force de la correction, puis ▶.');
  let k = BALANCE.gains[2];
  const dessiner = (angle) => {
    S.replaceChildren(s('line', { x1: -80, x2: 80, y1: 92, y2: 92, class: 'tab-sol' }),
      s('g', { transform: `translate(0 84) rotate(${angle})` }, s('rect', { x: -9, y: -70, width: 18, height: 70, rx: 5, class: 'tab-corps' }), s('circle', { cy: -58, r: 4, class: 'tab-capteur-penche' })),
      s('circle', { cx: 0, cy: 84, r: 8, class: 'tab-roue' }), s('text', { x: -78, y: 4, class: 'grad-rob grand', texte: `schéma — penche de ${nombre(Math.abs(angle), 0)}°` }));
  };
  function lancer() {
    cancelAnimationFrame(app.raf);
    const angles = balancier(k), debut = performance.now();
    const image = (m) => {
      const i = Math.max(0, Math.min(angles.length - 1, Math.floor((m - debut) / 10)));   // l'heure de la 1re image peut précéder `debut`
      dessiner(angles[i]);
      if (i < angles.length - 1) { app.raf = requestAnimationFrame(image); return; }
      const fin = Math.abs(angles[i]);
      info.innerHTML = fin > 80 ? '🛋️ Le robot s\'est couché par terre : la correction est trop faible (ou éteinte).' : '✔️ Il tient debout ! L\'accéléromètre et le gyroscope sentent qu\'il penche, et les roues roulent sous lui pour le redresser.';
      livre.signaler(fin > 80 ? 'couche' : 'debout', { k });
    };
    app.raf = requestAnimationFrame(image);
  }
  const boutons = BALANCE.gains.map((g, i) => el('button', { class: `petit${g === k ? ' actif' : ''}`, 'data-k': g, onclick: (e) => { k = g; for (const b of boutons) b.classList.toggle('actif', b === e.target); lancer(); } }, ['éteinte', 'faible', 'forte'][i]));
  app.corps.append(app.deboutEl = el('div', {}, el('div', { class: 'rangee' }, el('span', { class: 'etiquette' }, 'Correction :'), ...boutons, el('button', { class: 'vert', onclick: lancer }, '▶ Pousser un peu')), S, info));
  dessiner(5);
  app.lancerBalance = (g) => { boutons.find((b) => Number(b.dataset.k) === g).click(); };
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Les capteurs cachés de ta tablette',
  sousTitre: 'elle sent le bas, le nord et quand on la tourne',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; app.capt = creerCapteurs(); return app; },
  pages: [
    {
      chapitre: 'Le bas', titre: 'Ta tablette sait où est le bas',
      texte: `<p>Quand tu tournes ta tablette, l'image tourne avec elle. Comment le sait-elle ? Une ${PUCE} cachée dedans, l'${ACCELERO}, sent la pesanteur.</p>
<p>On en met dans les téléphones, les appareils photo et les manettes de jeu pour savoir comment on les tient et quand on les bouge ${src('acceleroTel')}.</p>
<p>Il donne <b>trois nombres</b> : un pour chaque direction (gauche-droite, bas-haut de l'écran, et à travers l'écran).</p>
<div data-hypothese="plat"></div>
<button class="montre" data-action="plat">Montre-moi</button>
<div data-quand="plat" class="cache"><p>Le nombre <b>z</b> (à travers l'écran) vaut environ ${fixe(G, 2)}, les deux autres presque 0. Au repos, un accéléromètre mesure la pesanteur : environ ${fixe(G, 2)} m/s² ${src('accelero')}. Penche la tablette : ce ${fixe(G, 2)} se partage entre les trois nombres, mais leur « longueur ensemble » reste la même.</p></div>
<div class="encadre-rob">Ce livre n'utilise <b>jamais</b> la caméra ni le micro : seulement les capteurs de mouvement.</div>`,
      entree: (app, livre) => {
        sensDuBas(app, livre);
        app.h = question(livre, { id: 'plat', question: '🤔 Tablette posée à plat sur la table : lequel des trois nombres est grand ?',
          rappel: 'Au repos, l\'accéléromètre sent la pesanteur, qui tire vers le bas.',
          choix: [{ v: 'x', t: 'x (gauche-droite)', icone: '➡️' }, { v: 'y', t: 'y (bas-haut de l\'écran)', icone: '⬆️' }, { v: 'z', t: 'z (à travers l\'écran)', icone: '⏫' }],
          pourquoi: [
            { v: 'bas', t: 'À plat, le bas est sous l\'écran : à travers lui', juste: true },
            { v: 'ecran', t: 'Le bas, c\'est le bas de l\'écran', retour: 'Quand on tient la tablette debout, oui ! Mais posée à plat, le bas (la table) est sous l\'écran.' },
          ],
          reponse: 'z', reveler: () => app.aPlat() }, { bloquer: app.nombresEl });
      },
      actions: { plat: (app) => { app.h.montrerTout(); app.aPlat(); } },
    },
    {
      chapitre: 'Le bas', titre: 'Un niveau à bulle',
      texte: `<p>Les maçons vérifient qu'une étagère est bien droite avec un niveau à bulle : une petite bulle d'air dans un tube de liquide. La bulle monte toujours du côté le plus <b>haut</b>.</p>
<p>Avec ses trois nombres, la tablette fait pareil : elle sait de quel côté elle penche, et elle dessine la bulle du côté opposé au bas.</p>
<p><b>Défi :</b> mets la bulle dans le petit rond et tiens-la ${DUREE_NIVEAU} secondes. Sans tablette, sers-toi des curseurs.</p>
<div data-quand="niveau" class="cache"><p>🎉 Tu as un niveau de maçon dans ta poche !</p></div>`,
      entree: (app, livre) => niveau(app, livre),
    },
    {
      chapitre: 'Le bas', titre: 'La bille qui roule',
      texte: `<p>Beaucoup de jeux se jouent en penchant la tablette. Le programme lit l'inclinaison et fait rouler une bille <b>imaginaire</b> : plus ça penche, plus elle accélère.</p>
<p><b>Défi :</b> amène la bille dans le trou, doucement (si elle va trop vite, elle passe par-dessus !).</p>
<button class="montre" data-action="trou">Montre-moi</button>
<div class="encadre-rob modele">La bille est un <a href="livre.html?l=science/modeles">modèle</a> : elle accélère selon la pente, un petit freinage la ralentit, elle rebondit à moitié sur les bords. Une vraie bille ferait presque pareil, pas exactement.</div>
<div data-quand="bille" class="cache"><p>🎉 Dans le trou !</p></div>`,
      entree: (app, livre) => bille(app, livre),
      actions: { trou: (app) => app.billeAuTrou() },
    },
    {
      chapitre: 'Tomber', titre: 'Quand ça vole, il mesure 0',
      texte: `<p>Voici une expérience à faire dans sa tête. Mets un accéléromètre dans une balle et lance-la en l'air.</p>
<div data-hypothese="vol"></div>
<button class="montre" data-action="vol">Montre-moi</button>
<div data-quand="hypothese-vol" class="cache"><p>Pendant qu'elle vole, en montant comme en descendant, il mesure… <b>zéro</b> ${src('chuteLibre')}. Les scientifiques appellent ça la <b>chute libre</b>.</p>
<p>Le graphique à droite montre un lancer calculé (pas mesuré) : la main pousse ${fixe(LANCER.pousse, 1)} s, la balle part à ${fixe(VOL.v, 0)} m/s et vole ${fixe(VOL.duree, 2)} s.</p>
<p>Les robots s'en servent : un robot qui lit « zéro » sait qu'il est en train de tomber, et peut se préparer (rentrer ses bras, couper ses moteurs).</p></div>
<div class="encadre-rob securite">⚠️ On ne lance pas sa tablette pour essayer ! Ce graphique est une simulation.</div>`,
      entree: (app, livre) => {
        chute(app, livre);
        app.h = question(livre, { id: 'vol', question: '🤔 Pendant que la balle vole (en montant, puis en descendant), que mesure l\'accéléromètre ?',
          rappel: `Posé dans la main, il mesure la pesanteur : ${fixe(G, 2)} m/s². Quand la main pousse, il mesure plus.`,
          choix: [{ v: 'zero', t: 'zéro', icone: '0️⃣' }, { v: 'g', t: `${fixe(G, 2)}, comme au repos`, icone: '🟰' }, { v: 'plus', t: `plus que ${fixe(G, 2)}`, icone: '⬆️' }],
          pourquoi: [
            { v: 'tombe', t: 'En vol, la balle et le capteur tombent ensemble : rien ne les pousse l\'un contre l\'autre', juste: true },
            { v: 'pesanteur', t: 'La pesanteur est toujours là', retour: 'Elle est toujours là… mais le capteur ne la sent que quand quelque chose le retient (la main, la table). En vol, plus rien ne le retient.' },
            { v: 'vite', t: 'La balle va vite, il doit mesurer beaucoup', retour: 'Il ne mesure pas la vitesse, mais les poussées. En vol, plus rien ne pousse la balle : il mesure 0.' },
          ],
          reponse: 'zero', reveler: () => app.morceaux() }, { bloquer: app.grapheEl });
      },
      actions: { vol: (app) => { app.h.montrerTout(); app.morceaux(); } },
    },
    {
      chapitre: 'Tourner', titre: 'La boussole et le gyroscope',
      texte: `<p>Deux autres capteurs vivent dans ta tablette :</p>
<ul><li>le ${MAGNETO} : une boussole électronique. Une boussole mesure la direction du champ magnétique de la Terre ${src('boussole')}. On sait aujourd'hui en mettre dans de minuscules puces qui coûtent très peu ${src('magnetoPuce')}.</li>
<li>le ${GYRO} : il mesure <b>à quelle vitesse</b> la tablette tourne. On en met dans les tablettes, les téléphones et les montres ${src('gyroTel')}.</li></ul>
<p>👉 Tourne la tablette posée à plat sur la table (ou le curseur 🧭).</p>
<button class="montre" data-action="tourner">Montre-moi</button>
<div data-quand="tourne" class="cache"><p>La boussole dit <b>où</b> tu regardes ; le gyroscope dit <b>à quelle vitesse</b> tu tournes. Ensemble, ils permettent à une carte de tourner avec toi.</p></div>`,
      entree: (app, livre) => boussole(app, livre),
      actions: { tourner: (app) => app.tourner() },
    },
    {
      chapitre: 'Robots', titre: 'Un robot qui tient debout',
      texte: `<p>Ces trois capteurs donnent au robot un sens que tu as aussi : sentir la position et les mouvements de son propre corps. Les scientifiques l'appellent la <b>proprioception</b> ${src('proprio')}.</p>
<p>Un robot sur <b>deux roues</b> l'une à côté de l'autre tomberait tout de suite, comme un balai posé debout sur ton doigt. Mais son accéléromètre et son gyroscope sentent qu'il penche. Son cerveau fait alors rouler les roues <b>sous</b> lui, du côté où il penche, pour le redresser… des centaines de fois par seconde.</p>
<div data-hypothese="faible"></div>
<button class="montre" data-action="faible">Montre-moi</button>
<div data-quand="couche" class="cache"><p>La pesanteur fait pencher le robot de plus en plus vite. Si la correction est plus faible que cette chute, il se couche. Il faut corriger <b>plus fort</b> que la pesanteur ne le fait tomber.</p></div>
<div class="encadre-rob modele">Le robot dessiné est un <a href="livre.html?l=science/modeles">modèle</a> très simplifié (un bâton de ${nombre(BALANCE.L * 100, 0)} cm sur une roue). Les vrais robots-balanciers font des calculs bien plus fins.</div>`,
      entree: (app, livre) => {
        debout(app, livre);
        const tient = Math.abs(balancier(BALANCE.gains[1]).pop()) <= 80;
        app.h = question(livre, { id: 'faible', question: '🤔 Avec une correction « faible », le robot tient-il debout ?',
          choix: [{ v: 'oui', t: 'Oui, il tient', icone: '🧍' }, { v: 'non', t: 'Non, il se couche', icone: '🛋️' }],
          pourquoi: [
            { v: 'unpeu', t: 'Un peu de correction suffit, puisqu\'il penche à peine', retour: 'Il penche à peine au début… mais la pesanteur le fait pencher de plus en plus vite.' },
            { v: 'fort', t: 'Il faut corriger plus fort que la pesanteur ne le fait tomber', juste: true },
          ],
          reponse: tient ? 'oui' : 'non', reveler: (v, { restaure }) => { if (!restaure) app.lancerBalance(BALANCE.gains[1]); } }, { bloquer: app.deboutEl });
      },
      actions: { faible: (app) => { app.h.montrerTout(); app.lancerBalance(BALANCE.gains[1]); } },
    },
  ],
};
