// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Compter ce qu'on ne peut pas compter » : les espèces décrites, puis capture-marquage-recapture (Lincoln-Petersen).
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { F, v, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { hypothese, placerHypothese } from '../../../commun/hypothese.js';
import { masquer, masquerContenu } from '../insectes/hypotheses-ins.js';

/** Estimation de Lincoln-Petersen : n marqués, K repris, k repris marqués → N ≈ n × K / k */
export const petersen = (nM, K, k) => (k > 0 ? (nM * K) / k : Infinity);

/** Une expérience : population N, on marque nM bêtes, on en reprend K, on compte les marquées. alea() ∈ [0, 1[ */
export function experience(N, nM, K, alea = Math.random) {
  const tirer = (m) => { // m bêtes différentes au hasard parmi N (Fisher-Yates partiel)
    const t = [...Array(N).keys()];
    for (let i = 0; i < m; i++) { const j = i + Math.floor(alea() * (N - i)); [t[i], t[j]] = [t[j], t[i]]; }
    return t.slice(0, m);
  };
  const marques = new Set(tirer(nM));
  const reprises = tirer(K);
  const k = reprises.filter((b) => marques.has(b)).length;
  return { marques, reprises, k, estimation: petersen(nM, K, k) };
}

function monter(zone) { return appliSimple(zone); }

// ---------- Les espèces : 100 cases ----------
function cent(app) {
  app.vider(); app.titre('Sur 100 espèces d\'animaux connues…');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 470 300' });
  const part = v('partAnimaux');
  for (let i = 0; i < 100; i++) {
    const x = 10 + (i % 10) * 28, y = 10 + Math.floor(i / 10) * 28;
    S.append(svg('rect', { x, y, width: 24, height: 24, rx: 5, fill: i < part ? '#7a4a1a' : '#e3d9c3' }));
    if (i < part) S.append(svg('text', { x: x + 12, y: y + 17, 'text-anchor': 'middle', style: 'font-size:14px', texte: '🪲' }));
  }
  S.append(svg('rect', { x: 300, y: 20, width: 18, height: 18, rx: 4, fill: '#7a4a1a' }), svg('text', { x: 324, y: 34, texte: `${part} coléoptères` }));
  S.append(svg('rect', { x: 300, y: 50, width: 18, height: 18, rx: 4, fill: '#e3d9c3' }), svg('text', { x: 324, y: 64, texte: `${100 - part} tous les autres` }));
  app.corps.append(S, el('div', { class: 'grands-chiffres', html: `<div>coléoptères décrits<b>≈ ${n('especesColeopteres', 0)}</b></div><div>insectes décrits<b>plus de ${nombre(v('especesInsectes') / 1e6, 0)} million</b></div><div>coléoptères en tout (estimé)<b>${n('especesColeopteresTotal')} millions</b></div>` }));
}

// ---------- La prairie ----------
function prairie(app, livre, o = {}) {
  const graine = o.graine || Math.floor(Math.random() * 1e9);
  const h = hasardGraine(graine);
  const N = o.N || 80 + Math.floor(h() * 220);
  const etat = { N, nM: o.nM || 30, K: o.K || 30, phase: 0, h };
  const pos = Array.from({ length: N }, () => ({ x: 0.03 + h() * 0.94, y: 0.05 + h() * 0.9 }));
  app.vider(); app.titre('La prairie aux scarabées');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 340', style: 'background:#dfeccb' });
  const info = el('div', { class: 'question-ins' });
  const zoneH = el('div'); // o.hypothese : l'enfant estime lui-même avant de voir le vrai nombre
  const boutons = el('div', { class: 'rangee' });
  app.corps.append(S, info, zoneH, boutons);
  const dessiner = (montrerTout, surligne = new Set()) => {
    S.replaceChildren();
    for (let i = 0; i < 160; i++) { const gx = (i * 37) % 600, gy = 30 + ((i * 53) % 310); S.append(svg('path', { d: `M${gx},${gy} q3,-10 ${(i % 3) * 3 - 3},-18 M${gx + 4},${gy} q-2,-8 2,-14`, stroke: '#9cbf7a', 'stroke-width': 1.6, fill: 'none' })); }
    pos.forEach((p, i) => {
      const visible = montrerTout || surligne.has(i);
      if (!visible) return;
      const marque = etat.marques && etat.marques.has(i);
      const g = svg('g', { transform: `translate(${p.x * 600},${p.y * 340})` },
        svg('ellipse', { rx: 5, ry: 7, fill: surligne.has(i) ? '#3b240c' : '#6b4318', stroke: surligne.size && surligne.has(i) ? '#000' : 'none' }));
      if (marque && (etat.phase >= 1)) g.append(svg('circle', { r: 3, fill: '#ffd400', stroke: '#a08000' }));
      S.append(g);
    });
  };
  const melanger = () => pos.forEach((p) => { p.x = 0.03 + etat.h() * 0.94; p.y = 0.05 + etat.h() * 0.9; });
  const etape = () => {
    boutons.replaceChildren();
    if (etat.phase === 0) {
      dessiner(false);
      info.innerHTML = `<div class="q">Combien y a-t-il de scarabées dans cette prairie ?</div><div>Ils sont cachés dans l'herbe : impossible de les compter un par un. Première étape : en attraper <b>${etat.nM}</b> et leur mettre une petite tache de peinture jaune.</div>`;
      boutons.append(el('button', { class: 'principal', onclick: () => { const e = experience(N, etat.nM, 0, etat.h); etat.marques = e.marques; etat.phase = 1; dessiner(false, etat.marques); setTimeout(etape, 50); } }, `🖌️ Attraper et marquer ${etat.nM} scarabées`));
    } else if (etat.phase === 1) {
      info.innerHTML = `<div class="q">${etat.nM} scarabées marqués.</div><div>On les relâche, et on attend qu'ils se <b>mélangent</b> aux autres.</div>`;
      boutons.append(el('button', { class: 'principal', onclick: () => { melanger(); etat.phase = 2; dessiner(false); etape(); } }, '🌾 Relâcher et attendre'));
    } else if (etat.phase === 2) {
      info.innerHTML = `<div class="q">Le lendemain…</div><div>On attrape <b>${etat.K}</b> scarabées au hasard, et on regarde combien portent une tache jaune.</div>`;
      boutons.append(el('button', { class: 'principal', onclick: () => {
        const t = [...Array(N).keys()];
        for (let i = 0; i < etat.K; i++) { const j = i + Math.floor(etat.h() * (N - i)); [t[i], t[j]] = [t[j], t[i]]; }
        etat.reprises = new Set(t.slice(0, etat.K));
        etat.k = [...etat.reprises].filter((b) => etat.marques.has(b)).length;
        etat.phase = 3; dessiner(false, etat.reprises); etape();
      } }, `🫙 Attraper ${etat.K} scarabées`));
    } else if (etat.phase === 3 && o.hypothese) {
      const k = etat.k, est = petersen(etat.nM, etat.K, k);
      info.innerHTML = `<div class="q">Sur les ${etat.K} attrapés, <b>${k}</b> ont une tache jaune.</div><div>Et on sait qu'il y en a ${etat.nM} marqués en tout. À toi d'estimer : combien de scarabées dans toute la prairie ?</div>`;
      const h = hypothese({
        livre, id: 'prairie', compact: true, memoire: false,
        question: 'Mon estimation du nombre de scarabées :',
        nombre: { min: 1, max: 2500, pas: 1, depart: etat.nM + etat.K, unite: 'scarabées' }, tolerance: Math.max(5, Math.round(0.2 * N)),
        pourquoi: [
          { v: 'regle', t: 'La règle de trois : marqués × repris ÷ repris marqués', juste: true },
          { v: 'somme', t: 'Les marqués plus les repris', retour: 'Les marqués et les repris sont souvent les mêmes bêtes, et beaucoup d\'autres n\'ont jamais été attrapées : il faut la règle de trois.' },
        ],
        reponse: N, motResultat: 'Le vrai nombre',
        reveler: () => { etat.phase = 4; dessiner(true); etape(); },
        comparer: (pari, vrai, { defaut }) => `${defaut} ${k ? `La règle (${etat.nM} × ${etat.K} ÷ ${k}) donnait ≈ ${nombre(est, 0)}.${Math.abs(pari - est) <= 0.1 * est ? ' Ton calcul suivait bien la règle : l\'écart avec le vrai nombre vient du hasard du filet.' : ''}` : 'Aucun marqué repris : la règle ne pouvait rien calculer (on ne divise pas par 0).'}`,
      });
      zoneH.replaceChildren(h.el);
      livre.signaler('estime', { k, est, N });
    } else if (etat.phase === 3) {
      const k = etat.k;
      info.innerHTML = `<div class="q">Sur les ${etat.K} attrapés, <b>${k}</b> ont une tache jaune.</div>
        <div>${k ? `Donc à peu près ${k} sur ${etat.K} de la prairie sont marqués. Et on sait qu'il y en a ${etat.nM} marqués en tout. Si ${k} correspond à ${etat.K}, alors ${etat.nM} correspond à : <b>${etat.nM} × ${etat.K} ÷ ${k} ≈ ${nombre(petersen(etat.nM, etat.K, k), 0)}</b> scarabées.` : 'Aucun marqué : impossible d\'estimer ! Il faudrait attraper plus de scarabées.'}</div>`;
      boutons.append(el('button', { class: 'vert', onclick: () => { etat.phase = 4; dessiner(true); etape(); } }, '👀 Révéler le vrai nombre'));
      livre.signaler('estime', { k, est: petersen(etat.nM, etat.K, k), N });
    } else {
      const est = petersen(etat.nM, etat.K, etat.k);
      const ecart = Math.abs(est - N) / N;
      info.innerHTML = `<div class="q">En vrai, il y en avait <b>${N}</b>. L'estimation de la règle : <b>${Number.isFinite(est) ? nombre(est, 0) : '—'}</b>.</div><div>${Number.isFinite(est) ? `Écart : ${nombre(ecart * 100, 0)} %. ${ecart < 0.2 ? 'Pas mal du tout, sans avoir compté !' : 'Le hasard nous a un peu trompés : recommence pour voir.'}` : ''}</div>`;
      boutons.append(el('button', { onclick: () => prairie(app, livre, { nM: etat.nM, K: etat.K, hypothese: o.hypothese }) }, '🔄 Une autre prairie'));
      if (ecart < 0.2) livre.reussir('estimation');
      livre.signaler('revele', { N, est });
    }
  };
  app.corps.prepend(el('div', { class: 'reglage-ins' },
    el('label', {}, 'On marque :'), selecteur([10, 20, 30, 50], etat.nM, (x) => prairie(app, livre, { nM: x, K: etat.K, hypothese: o.hypothese })),
    el('label', {}, 'On reprend :'), selecteur([10, 20, 30, 50], etat.K, (x) => prairie(app, livre, { nM: etat.nM, K: x, hypothese: o.hypothese }))));
  etape();
  app.prairie = etat;
  return etat;
}
function selecteur(choix, val, quand) {
  return el('span', { class: 'rangee' }, ...choix.map((c) => el('button', { class: 'petit', 'aria-pressed': String(c === val), onclick: () => quand(c) }, String(c))));
}

// ---------- Beaucoup d'expériences ----------
/** Estimation de Chapman (la « formule un peu plus maligne ») : (n + 1)(K + 1) ÷ (k + 1) − 1 ; marche même quand k = 0 */
export const chapman = (nM, K, k) => ((nM + 1) * (K + 1)) / (k + 1) - 1;
/** Pourcentage d'expériences qui tombent à moins de 20 % du vrai nombre N */
const dans20 = (liste, N, fois) => liste.filter((x) => Number.isFinite(x) && Math.abs(x - N) <= 0.2 * N).length / fois;
const milieu = (liste) => { const t = liste.filter(Number.isFinite).sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };

/** fois expériences : la liste des k (marqués repris), les estimations calculables, les « 0 repris », et la même chose avec Chapman */
export function serie(N, nM, K, fois, graine = 7) {
  const h = hasardGraine(graine);
  const ks = [];
  for (let i = 0; i < fois; i++) ks.push(experience(N, nM, K, h).k);
  const est = ks.filter((k) => k > 0).map((k) => petersen(nM, K, k)).sort((a, b) => a - b);
  const zero = ks.filter((k) => k === 0).length;
  const moyenne = est.reduce((a, b) => a + b, 0) / est.length;
  const ch = ks.map((k) => chapman(nM, K, k));
  return { ks, est, zero, moyenne, mediane: milieu(est), dans20: dans20(est, N, fois), chapman: { mediane: milieu(ch), dans20: dans20(ch, N, fois) } };
}

/** Les réponses possibles avec n marqués et K repris : une par nombre de marqués repris (1, 2, 3…) */
export function reponsesPossibles(nM, K, combien = 5) {
  return Array.from({ length: Math.min(combien, nM, K) }, (_, i) => ({ k: i + 1, estimation: petersen(nM, K, i + 1) }));
}

const PRAIRIE_N = 200, FOIS = 500, XMAX = 450; // l'axe des estimations va de 0 à 450 scarabées

/** Le graphique « 500 prairies » : chaque prairie fait tomber un petit carré dans la colonne de sa réponse */
function histogramme(app, livre, nM, K, { auto = true, masque = false } = {}) {
  clearInterval(app.minuteur); clearTimeout(app.attente);
  app.vider(); app.titre(`Des prairies de ${PRAIRIE_N} scarabées`);
  const r = serie(PRAIRIE_N, nM, K, FOIS, nM * 1000 + K); // les 500 expériences, tirées d'avance (toujours les mêmes)
  const etat = { fait: 0, compte: new Map(), choisi: null };
  const W = 640, H = 340, gx = 62, dx = 540, haut = 24, bas = 270; // zone du graphique : x de gx à dx, y de haut à bas
  const xZero = 600; // la colonne « 0 repris », à part, à droite
  const xDe = (e) => gx + (Math.min(e, XMAX) / XMAX) * (dx - gx);
  // largeur des colonnes : assez fine pour que deux réponses voisines ne se touchent pas
  const possibles = [...new Set(r.ks)].filter((k) => k > 0).sort((a, b) => a - b).map((k) => xDe(petersen(nM, K, k))); // les réponses qui sortent vraiment
  let ecart = 14;
  for (let i = 1; i < possibles.length; i++) if (possibles[i - 1] - possibles[i] > 0.5) ecart = Math.min(ecart, possibles[i - 1] - possibles[i]);
  const larg = Math.max(2.5, Math.min(14, ecart - 1));
  const S = svg('svg', { class: 'graphe-ins histo-ins', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'graphique : combien de fois chaque estimation est sortie' });
  const info = el('div', { class: 'question-ins' });
  const chiffres = el('div');
  const reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lire = (k) => {
    etat.choisi = k;
    const c = etat.compte.get(k) || 0;
    info.innerHTML = k === 0
      ? `<b>${c} prairie${c > 1 ? 's' : ''} sur ${etat.fait}</b> : on n'a repris <b>aucun</b> scarabée marqué. Il faudrait calculer ${nM} × ${K} ÷ 0 : on ne peut pas diviser par zéro, donc <b>pas de réponse</b>.`
      : `<b>${c} prairie${c > 1 ? 's' : ''} sur ${etat.fait}</b> ont donné <b>${nombre(petersen(nM, K, k), 0)}</b> scarabées (on avait repris ${k} marqué${k > 1 ? 's' : ''} : ${nM} × ${K} ÷ ${k}).`;
    dessiner();
  };

  const dessiner = (tombe = null) => {
    S.replaceChildren();
    const max = Math.max(1, ...etat.compte.values());
    const pas = Math.min(14, (bas - haut - 10) / max); // hauteur d'un carré (une prairie)
    // axe vertical : « combien de fois », avec des graduations rondes
    const pasG = [1, 2, 5, 10, 20, 50, 100].find((p) => max / p <= 6) || 100;
    S.append(svg('line', { x1: gx, x2: gx, y1: haut - 6, y2: bas, stroke: '#333', 'stroke-width': 1.5 }));
    for (let g = 0; g <= max; g += pasG) {
      const y = bas - g * pas;
      S.append(svg('line', { x1: gx - 5, x2: gx, y1: y, y2: y, stroke: '#333' }), svg('text', { x: gx - 8, y: y + 4, 'text-anchor': 'end', style: 'font: 600 11px var(--police-texte)', texte: g }));
      if (g) S.append(svg('line', { x1: gx, x2: W - 6, y1: y, y2: y, stroke: '#e3d9c3' }));
    }
    S.append(svg('text', { x: 14, y: (haut + bas) / 2, transform: `rotate(-90 14 ${(haut + bas) / 2})`, 'text-anchor': 'middle', style: 'font: 800 12px var(--police-texte)', texte: 'combien de fois (de prairies)' }));
    // axe horizontal : « combien de scarabées on a estimé »
    S.append(svg('line', { x1: gx, x2: dx + 6, y1: bas, y2: bas, stroke: '#333', 'stroke-width': 1.5 }));
    for (let t = 0; t <= XMAX; t += 50) S.append(svg('line', { x1: xDe(t), x2: xDe(t), y1: bas, y2: bas + (t % 100 ? 4 : 7), stroke: '#333' }));
    for (let t = 0; t <= XMAX; t += 100) S.append(svg('text', { x: xDe(t), y: bas + 20, 'text-anchor': 'middle', style: 'font: 600 11px var(--police-texte)', texte: t }));
    S.append(svg('text', { x: (gx + dx) / 2, y: bas + 40, 'text-anchor': 'middle', style: 'font: 800 12px var(--police-texte)', texte: 'combien de scarabées on a estimé' }));
    // la ligne rouge : le vrai nombre
    const xN = xDe(PRAIRIE_N);
    S.append(svg('line', { x1: xN, x2: xN, y1: haut - 10, y2: bas, stroke: 'var(--erreur)', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }),
      svg('text', { x: xN + 5, y: haut - 2, fill: 'var(--erreur)', style: 'font: 800 12px var(--police-texte)', texte: `vrai nombre : ${PRAIRIE_N}` }));
    // la colonne « 0 repris »
    S.append(svg('line', { x1: xZero - 22, x2: W - 4, y1: bas, y2: bas, stroke: '#333', 'stroke-width': 1.5 }),
      svg('text', { x: xZero, y: bas + 16, 'text-anchor': 'middle', style: 'font: 800 10px var(--police-texte)', texte: '0 repris :' }),
      svg('text', { x: xZero, y: bas + 28, 'text-anchor': 'middle', style: 'font: 800 10px var(--police-texte)', texte: 'impossible' }),
      svg('text', { x: xZero, y: bas + 40, 'text-anchor': 'middle', style: 'font: 800 10px var(--police-texte)', texte: 'à calculer' }));
    // les colonnes : un carré par prairie, empilés
    for (const [k, c] of etat.compte) {
      const x = k === 0 ? xZero : xDe(petersen(nM, K, k)), lc = k === 0 ? 18 : larg;
      const g = svg('g', { class: `colonne-ins${etat.choisi === k ? ' choisie' : ''}`, 'data-k': k, onclick: () => lire(k) });
      g.append(svg('rect', { x: x - Math.max(lc, 12) / 2, y: haut, width: Math.max(lc, 12), height: bas - haut, fill: 'transparent' })); // zone à toucher, assez large
      const coul = k === 0 ? '#9a9286' : k === etat.choisi ? 'var(--accent)' : '#b07a48';
      if (pas >= 4) for (let j = 0; j < c; j++) {
        const carre = svg('rect', { x: x - lc / 2, y: bas - (j + 1) * pas + 0.5, width: lc, height: pas - 1, rx: 1.5, fill: coul });
        if (tombe === k && j === c - 1 && !reduit) { carre.style.transform = `translateY(${-(bas - (j + 1) * pas)}px)`; carre.classList.add('tombe-ins'); }
        g.append(carre);
      }
      else g.append(svg('rect', { x: x - lc / 2, y: bas - c * pas, width: lc, height: c * pas, fill: coul }));
      S.append(g);
    }
    // la chute du dernier carré
    const t = S.querySelector('.tombe-ins'); if (t) requestAnimationFrame(() => requestAnimationFrame(() => { t.style.transform = ''; }));
  };

  const majChiffres = () => {
    const ks = r.ks.slice(0, etat.fait), calc = ks.filter((k) => k > 0).map((k) => petersen(nM, K, k)), z = ks.length - calc.length;
    chiffres.innerHTML = `<div class="grands-chiffres"><div>prairies<b>${etat.fait}</b>sur ${FOIS}</div><div>réponse du milieu<b>${calc.length ? nombre(milieu(calc), 0) : '—'}</b>parmi celles qu'on a pu calculer</div><div>0 repris (pas de réponse)<b>${z}</b>prairie${z > 1 ? 's' : ''}</div></div>`
      + (etat.fait === FOIS ? `<table class="tableau-ins"><tr><th>Sur les ${FOIS} prairies</th><th>réponse du milieu</th><th>à moins de 20 % du vrai (${PRAIRIE_N})</th></tr>
        <tr><td>formule simple : ${nM} × ${K} ÷ repris marqués</td><td class="nb">${nombre(r.mediane, 0)}</td><td class="nb">${nombre(r.dans20 * 100, 0)} %</td></tr>
        <tr><td>formule maligne (Chapman) : ${nM + 1} × ${K + 1} ÷ (repris marqués + 1) − 1</td><td class="nb">${nombre(r.chapman.mediane, 0)}</td><td class="nb">${nombre(r.chapman.dans20 * 100, 0)} %</td></tr></table>` : '');
  };

  const ajouter = (combien, finir) => {
    for (let i = 0; i < combien && etat.fait < FOIS; i++) { const k = r.ks[etat.fait++]; etat.compte.set(k, (etat.compte.get(k) || 0) + 1); etat.dernier = k; }
    dessiner(combien === 1 ? etat.dernier : null); majChiffres();
    if (etat.fait >= FOIS) { clearInterval(app.minuteur); livre.signaler('serie', { nM, fini: true }); if (finir) finir(); }
  };
  const une = () => {
    clearInterval(app.minuteur); ajouter(1);
    const k = etat.dernier;
    info.innerHTML = `Prairie n° ${etat.fait} : on a repris <b>${k}</b> scarabée${k > 1 ? 's' : ''} marqué${k > 1 ? 's' : ''}. ${k ? `Réponse : ${nM} × ${K} ÷ ${k} ≈ <b>${nombre(petersen(nM, K, k), 0)}</b>. Son petit carré tombe dans la colonne ${nombre(petersen(nM, K, k), 0)}.` : 'Pas de réponse possible (on diviserait par 0) : son petit carré va dans la colonne grise, à droite.'}`;
  };
  const plusieurs = (combien, vitesse, finir) => {
    clearInterval(app.minuteur);
    const fin = Math.min(FOIS, etat.fait + combien);
    const parTour = combien > 20 ? Math.ceil(combien / 60) : 1;
    app.minuteur = setInterval(() => {
      ajouter(Math.min(parTour, fin - etat.fait));
      info.innerHTML = `${etat.fait} prairie${etat.fait > 1 ? 's' : ''} : chaque carré est une prairie. Plus une colonne est haute, plus cette réponse est sortie souvent. Touche une colonne pour lire son nombre.`;
      if (etat.fait >= fin) { clearInterval(app.minuteur); if (finir) finir(); }
    }, reduit ? 1 : vitesse);
  };
  const tout = () => plusieurs(FOIS - etat.fait, 30);

  const choixFilets = el('div', { class: 'reglage-ins' }, el('label', {}, 'On marque et on reprend :'),
    selecteur([10, 20, 40, 80], nM, (x) => { histogramme(app, livre, x, x); livre.signaler('serie', { nM: x }); }));
  masquer(choixFilets, masque); // hypothèse d'abord : les autres filets attendent le verrou
  app.libererFilets = () => masquer(choixFilets, false);
  app.corps.append(choixFilets, S, info,
  el('div', { class: 'rangee' },
    el('button', { onclick: une }, '➕ 1 prairie'), el('button', { onclick: () => plusieurs(10, 220) }, '➕ 10 prairies'),
    el('button', { class: 'principal', onclick: tout }, `⏩ Jusqu'à ${FOIS}`), el('button', { onclick: () => histogramme(app, livre, nM, K, { auto: false }) }, '🔄 Recommencer')),
  chiffres);
  dessiner(); majChiffres();
  info.innerHTML = 'Le graphique est vide : aucune prairie pour l\'instant.';
  app.serie = r;
  // la première fois : 1 prairie, puis 10, puis toutes, pour voir de quoi est faite une colonne
  if (auto) {
    app.attente = setTimeout(() => { une(); app.attente = setTimeout(() => plusieurs(9, 260, () => { app.attente = setTimeout(tout, 1200); }), 2200); }, 500);
  }
  return { une, plusieurs, tout, etat };
}

export default {
  titre: 'Compter ce qu\'on ne peut pas compter',
  sousTitre: 'les espèces, et la méthode des taches de peinture',
  monter,
  pages: [
    {
      chapitre: 'Les espèces', titre: 'Une bête sur quatre',
      texte: () => `<p>Les scientifiques ont décrit et nommé environ <b>${n('especesColeopteres', 0)} espèces</b> de coléoptères ${src('especesColeopteres')}.</p>
        <p>C'est <b>${n('partAnimaux', 0)} %</b> de toutes les espèces d'animaux connues ${src('partAnimaux')} : sur 4 espèces d'animaux, une est un coléoptère ! Et presque ${n('partArthropodes', 0)} % des <span class="mot" data-def="Les animaux à carapace et pattes articulées : insectes, araignées, crustacés, mille-pattes.">arthropodes</span> ${src('partArthropodes')}.</p>
        <p>Petit calcul : si ${n('especesColeopteres', 0)} espèces font ${n('partAnimaux', 0)} % (un quart), toutes les espèces d'animaux connues font environ 4 × ${n('especesColeopteres', 0)} = <b>${nombre(4 * v('especesColeopteres'))}</b>.</p>
        <p>Et ce ne sont que celles qu'on connaît : il y en aurait entre ${n('especesColeopteresTotal')} millions en tout ${src('especesColeopteresTotal')}. On en découvre de nouvelles chaque année.</p>`,
      entree(app) { cent(app); },
    },
    {
      chapitre: 'Les espèces', titre: 'Comment compter l\'invisible ?',
      texte: `<p>Une autre question : combien de scarabées vivent dans <b>une prairie</b> ? Ils sont cachés dans l'herbe, ils bougent, ils sont tout petits. Impossible de les compter un par un !</p>
        <p>Les écologues ont une ruse : la <b><span class="mot" data-def="On attrape des animaux, on les marque sans leur faire de mal, on les relâche, puis on en rattrape d'autres plus tard et on compte combien étaient marqués.">capture-marquage-recapture</span></b>. Elle a été utilisée pour la première fois en ${F.petersen1896.v} par le Danois Petersen, pour compter… des poissons plats ${src('petersen1896')} !</p>
        <ol><li>on attrape quelques bêtes et on les <b>marque</b> (une petite tache de peinture) ;</li>
        <li>on les <b>relâche</b> et on attend qu'elles se mélangent aux autres ;</li>
        <li>on en <b>rattrape</b> d'autres, et on compte combien sont marquées.</li></ol>
        <button class="montre" data-action="prairie">Montre-moi une prairie</button>`,
      entree(app, livre) { prairie(app, livre); },
      actions: { prairie(app, livre) { prairie(app, livre); } },
    },
    {
      chapitre: 'Essayer', titre: 'La règle de trois',
      texte: () => {
        const [a, b, c] = F.tortues.v;
        return `<p>Le raisonnement : la deuxième fois, on attrape au hasard. La <b>part</b> de bêtes marquées dans notre filet doit donc être à peu près la même que dans toute la prairie.</p>
        <p>Un exemple vrai (avec des tortues) ${src('tortues')} : on marque <b>${a}</b> tortues. Plus tard, on en attrape <b>${b}</b>, dont <b>${c}</b> sont marquées.</p>
        ${vignettes([['tortue', 'Une tortue d\'eau (<i>Emys orbicularis</i>) ; l\'exemple ne dit pas quelle espèce']])}
        <ul><li>Dans le filet : ${c} marquées sur ${b}, soit 1 sur ${b / c}.</li>
        <li>Donc dans le lac, les ${a} marquées sont aussi environ 1 tortue sur ${b / c}.</li>
        <li>Il y a donc environ ${a} × ${b / c} = <b>${petersen(a, b, c)} tortues</b>.</li></ul>
        <div class="encadre retiens">Nombre estimé = marqués × repris ÷ repris marqués. C'est l'estimateur de Lincoln-Petersen.</div>
        <p>À toi : fais l'expérience dans la prairie. Quand tu sais combien de marqués tu as repris, fais ton estimation avant de voir le vrai nombre.</p>
        <div data-quand="revele" class="cache"><p>Alors, ton estimation était-elle proche ? Recommence avec une autre prairie : parfois on tombe juste, parfois on se trompe pas mal… à cause du hasard.</p></div>`;
      },
      entree(app, livre) { prairie(app, livre, { hypothese: true }); },
    },
    {
      chapitre: 'Essayer', titre: 'Recommencer 500 fois',
      texte: `<p>Une seule expérience peut tomber loin du vrai nombre, à cause du hasard. Alors l'ordinateur refait l'expérience dans <b>500 prairies</b> pareilles, avec 200 scarabées chacune. Chaque prairie donne une réponse.</p>
        <p><b>Comment lire le graphique</b> (il se construit tout seul : regarde-le bien) :</p>
        <ol><li>Chaque <b>petit carré marron</b> est <b>une prairie</b>.</li>
        <li>Le carré tombe dans la <b>colonne de sa réponse</b>. En bas, on lit cette réponse : combien de scarabées on a estimé dans cette prairie.</li>
        <li>Quand plusieurs prairies donnent la même réponse, leurs carrés <b>s'empilent</b>. Une colonne haute, c'est une réponse sortie souvent. Sur le bord gauche, on lit <b>combien de fois</b>.</li>
        <li>La <b>ligne rouge</b>, c'est le vrai nombre : 200. Une bonne méthode met beaucoup de carrés près de la ligne rouge.</li>
        <li>La <b>colonne grise</b>, tout à droite : les prairies où on n'a repris <b>aucun</b> scarabée marqué. Il faudrait diviser par 0 : c'est impossible, il n'y a <b>pas de réponse</b>.</li></ol>
        <p>Quand il y a beaucoup de carrés, ils deviennent si petits qu'ils se collent en une barre. <b>Touche une colonne</b> pour lire son nombre exact.</p>
        <div data-hypothese="filets"></div>
        <div data-quand="hypothese-filets" class="cache"><p>Avec de petits filets, les réponses sont très <b>étalées</b>, et souvent on ne reprend aucun marqué. Avec de gros filets, elles se <b>resserrent</b> autour du vrai nombre.</p>
        <button class="montre" data-action="petit">Montre-moi avec 10 marqués et 10 repris</button>
        <button class="montre" data-action="grand">Montre-moi avec 80 marqués et 80 repris</button>
        <p>C'est la même idée que dans le rayon des dés : un lancer est imprévisible, mais beaucoup de lancers donnent une moyenne fiable (voir <a href="livre.html?l=probabilites/attendre-le-6">Combien de lancers pour un 6 ?</a>).</p></div>`,
      entree(app, livre) {
        histogramme(app, livre, 20, 20, { masque: true });
        placerHypothese(livre, {
          id: 'filets', question: 'On refait les 500 prairies avec de plus gros filets : 80 marqués et 80 repris. Les réponses seront…',
          rappel: ['Avec 20 marqués et 20 repris (le graphique), les réponses s\'étalent loin de la ligne rouge.', 'Un seul lancer de dé est imprévisible ; la moyenne de beaucoup de lancers est fiable.'],
          choix: [{ v: 'serrees', t: 'plus serrées autour de 200', icone: '🎯' }, { v: 'pareil', t: 'aussi étalées', icone: '↔️' }, { v: 'etalees', t: 'encore plus étalées', icone: '💥' }],
          pourquoi: [
            { v: 'beaucoup', t: 'Plus on attrape de bêtes, moins le hasard compte', juste: true },
            { v: 'hasard', t: 'C\'est le hasard : ça ne dépend pas des filets', retour: 'Le hasard est toujours là, mais avec 80 bêtes par filet, ses écarts se compensent beaucoup plus.' },
          ],
          reponse: 'serrees', motResultat: 'Les 500 prairies montrent',
          reveler: (pari, { restaure }) => { app.libererFilets(); if (!restaure) histogramme(app, livre, 80, 80, { auto: false }).tout(); },
        });
      },
      sortie(app) { clearInterval(app.minuteur); clearTimeout(app.attente); },
      actions: {
        petit(app, livre) { histogramme(app, livre, 10, 10); livre.signaler('serie', { nM: 10 }); },
        grand(app, livre) { histogramme(app, livre, 80, 80); livre.signaler('serie', { nM: 80 }); },
      },
    },
    {
      chapitre: 'Essayer', titre: 'Pourquoi si peu de colonnes ?',
      texte: () => {
        const lignes = reponsesPossibles(10, 10).map((x) => `<tr><td>on en reprend ${x.k}</td><td>réponse : 10 × 10 ÷ ${x.k} = <b>${nombre(x.estimation, 0)}</b></td></tr>`).join('');
        const t = F.tortues.v;
        return `<p>Avec 10 marqués et 10 repris, le graphique n'a que 3 ou 4 colonnes. Pourquoi ?</p>
        <p>Parce que le nombre de marqués repris est toujours un nombre <b>entier</b> : 0, 1, 2, 3… La formule ne peut donc donner que quelques réponses.</p>
        <div data-hypothese="deux-cents"></div>
        <div data-quand="hypothese-deux-cents" class="cache"><p>Les réponses possibles :</p>
        <table class="tableau-ins"><tr><th>marqués repris</th><th>la formule donne</th></tr>${lignes}<tr><td>on n'en reprend aucun</td><td>réponse : 10 × 10 ÷ 0 = <b>impossible</b> (colonne grise)</td></tr></table>
        <p>Regarde : <b>aucune</b> de ces réponses n'arrive à 200 ! Avec des filets aussi petits, la formule se trompe toujours, et le plus souvent on ne reprend même aucun marqué.</p></div>
        <p>Avec 80 marqués et 80 repris, il y a beaucoup plus de réponses possibles : 80 × 80 ÷ 32 = <b>${nombre(petersen(80, 80, 32), 0)}</b>, 80 × 80 ÷ 33 ≈ <b>${nombre(petersen(80, 80, 33), 0)}</b>… Les colonnes sont serrées et se regroupent autour de 200.</p>
        <p>Les savants le savent : avec de petits échantillons, la formule simple se trompe d'un côté plus souvent que de l'autre ; on dit qu'elle est <span class="mot" data-def="Une méthode biaisée se trompe plutôt d'un côté (trop petit, ou trop grand), pas au hasard des deux côtés.">biaisée</span> ${src('petersenBiais')}.</p>
        <div class="encadre"><b>Bonus : une formule un peu plus maligne</b>, celle de Chapman ${src('chapman')} :<br>(marqués + 1) × (repris + 1) ÷ (marqués repris + 1) − 1.<br>
        Elle donne une réponse même quand on ne reprend aucun marqué (on divise par 0 + 1 = 1). Pour les tortues : (${t[0]} + 1) × (${t[1]} + 1) ÷ (${t[2]} + 1) − 1 = ${nombre(chapman(...t), 1)}, donc <b>${Math.floor(chapman(...t))} tortues</b> ${src('chapmanTortues')} au lieu de ${petersen(...t)}.<br>
        Le tableau sous le graphique compare les deux formules sur les 500 prairies.</div>
        <p>Mais même la formule maligne ne fait pas de miracle avec 10 et 10 : la vraie solution, ce sont de plus gros filets.</p>
        <button class="montre" data-action="petit">Montre-moi avec 10 et 10</button>
        <button class="montre" data-action="grand">Montre-moi avec 80 et 80</button>`;
      },
      entree(app, livre) {
        histogramme(app, livre, 10, 10);
        masquerContenu(app.corps, true); // le graphique montrerait la réponse : flou jusqu'au verrou
        placerHypothese(livre, {
          id: 'deux-cents', question: 'Avec 10 marqués et 10 repris, dans une prairie de 200 scarabées, la formule peut-elle donner 200 ?',
          rappel: ['Réponse de la formule = 10 × 10 ÷ (marqués repris).', 'Les marqués repris : 0, 1, 2, 3… jamais entre deux.'],
          choix: [{ v: 'oui', t: 'Oui, parfois', icone: '✔️' }, { v: 'non', t: 'Non, jamais', icone: '✖️' }],
          pourquoi: [
            { v: 'cent', t: '10 × 10 = 100, et on divise au moins par 1', juste: true },
            { v: 'hasard', t: 'Avec de la chance, on tombe sur la bonne réponse', retour: 'La chance choisit combien de marqués on reprend, mais la formule ne peut donner que 100, 50, 33… : 200 n\'en fait pas partie.' },
          ],
          reponse: 'non', motResultat: 'Le calcul montre',
          reveler: () => masquerContenu(app.corps, false),
        });
      },
      sortie(app) { clearInterval(app.minuteur); clearTimeout(app.attente); },
      actions: {
        petit(app, livre) { histogramme(app, livre, 10, 10); },
        grand(app, livre) { histogramme(app, livre, 80, 80); },
      },
    },
    {
      chapitre: 'Essayer', titre: 'Les conditions pour que ça marche',
      texte: `<p>La méthode ne marche que si on respecte des règles :</p>
        <ul><li>pendant l'expérience, aucune bête ne meurt, ne naît, n'arrive ou ne part ${src('populationFermee')} : la population est « fermée » ;</li>
        <li>une bête marquée a <b>autant de chances</b> d'être reprise qu'une autre ${src('memeChance')} ;</li>
        <li>la marque ne doit pas lui faire de mal, sinon elle se comporte autrement ${src('marquageSansMal')}.</li></ul>
        <div class="encadre defi">Imagine que la peinture jaune gêne les scarabées marqués : ils restent cachés plus profond dans l'herbe, et on en reprend moins que prévu.</div>
        <div data-hypothese="oiseaux"></div>
        <div data-quand="hypothese-oiseaux" class="cache"><p>Trop grande ! Moins de marqués repris = on divise par un plus petit nombre.</p></div>
        <button class="montre" data-action="prairie">Montre-moi une prairie</button>`,
      entree(app, livre) {
        prairie(app, livre, { hypothese: true });
        placerHypothese(livre, {
          id: 'oiseaux', compact: true, question: 'On reprend moins de marqués que prévu. L\'estimation sera…',
          rappel: 'Estimation = marqués × repris ÷ repris marqués.',
          choix: [{ v: 'grande', t: 'trop grande', icone: '⬆️' }, { v: 'petite', t: 'trop petite', icone: '⬇️' }, { v: 'juste', t: 'toujours juste', icone: '🎯' }],
          pourquoi: [
            { v: 'diviser', t: 'On divise par un plus petit nombre', juste: true },
            { v: 'moins', t: 'Moins de marqués, donc moins de scarabées', retour: 'C\'est le piège : les « repris marqués » sont en bas de la division. Diviser par moins donne plus.' },
          ],
          reponse: 'grande', motResultat: 'Le calcul montre',
        });
      },
      actions: { prairie(app, livre) { prairie(app, livre, { hypothese: true }); } },
    },
  ],
};
