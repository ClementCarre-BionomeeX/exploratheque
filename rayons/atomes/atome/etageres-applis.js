// SPDX-License-Identifier: LGPL-3.0-or-later
// Les applis des pages « Et après ? » du livre « C'est quoi, un atome ? » :
//   placesAppli(app, livre)     les 4 premières couches et leurs étagères s, p, d, f (la 4e cache son f jusqu'à l'hypothèse)
//   immeubleAppli(app, livre)   l'immeuble à étagères rangées par hauteur, rempli électron par électron jusqu'à l'élément
//                               choisi (1 à 118), le petit tableau en blocs s, p, d, f, les exceptions, et le dessin
//                               en diagonales de la règle de Klechkowski
// Les calculs sont dans etageres.js.
import { el, nombre } from '../../../commun/outils.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { s, E } from './applis.js';
import * as T from './etageres.js';

const COTE = 15; // une place sur une étagère (unités du dessin)
const nomBloc = { s: 'étagère s', p: 'étagère p', d: 'étagère d', f: 'étagère f' };

// ====================================================================
//  Les couches et leurs étagères (page « Des étagères dans les couches »)
// ====================================================================
export function placesAppli(app, livre) {
  app.vider(); app.titre('Des étagères dans les couches');
  const boite = el('div', { class: 'etg-places-boite' });
  const legende = el('p', { class: 'etiquette', 'aria-live': 'polite' });
  app.corps.append(boite, legende, aideLecture([
    'Chaque <b>bande</b> est une couche : la 1<sup>re</sup> en bas, près du noyau.',
    'Dans une couche, les <b>étagères</b> sont côte à côte. Chaque petite case est une <b>place</b> pour un électron.',
    'À droite : le nombre de places de toute la couche.',
  ], { titre: 'Comment lire ce dessin' }));
  let revele = false;
  function dessiner() {
    const L = 470, H = 4 * 44 + 10;
    const S = s('svg', { class: 'etg-places', viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': `Couches 1 à 4 : ${[1, 2, 3, 4].map((n) => `${T.etageresCouche(n).join(' + ')} = ${n === 4 && !revele ? '?' : T.placesCouche(n)} places`).join(' ; ')}` });
    for (let n = 1; n <= 4; n++) {
      const y = H - n * 44;
      S.append(s('rect', { x: 2, y: y + 2, width: L - 4, height: 38, rx: 8, class: 'etg-couche' }),
        s('text', { x: 10, y: y + 26, class: 'etg-couche-nom', texte: `couche ${n}` }));
      let x = 68;
      for (const e of T.etageresCouche(n)) {
        const k = T.placesLettre(e[1]);
        const cache = n === 4 && e[1] === 'f' && !revele;
        const largeur = (cache ? 3 : k) * 9;
        S.append(s('text', { x: x + largeur / 2, y: y + 13, 'text-anchor': 'middle', class: 'etg-etiquette', texte: cache ? '4f ?' : `${e} (${k})` }));
        if (cache) S.append(s('rect', { x, y: y + 17, width: largeur, height: 16, rx: 3, class: 'etg-cache' }), s('text', { x: x + largeur / 2, y: y + 29, 'text-anchor': 'middle', class: 'etg-cache-txt', texte: '?' }));
        else for (let i = 0; i < k; i++) S.append(s('rect', { x: x + i * 9, y: y + 18, width: 8, height: 14, rx: 2, class: `etg-place bloc-${e[1]}` }));
        x += largeur + 10;
      }
      S.append(s('text', { x: L - 10, y: y + 26, 'text-anchor': 'end', class: 'etg-total', texte: n === 4 && !revele ? '? places' : `${T.placesCouche(n)} places` }));
    }
    boite.replaceChildren(S);
    legende.innerHTML = revele
      ? `Couche 4 : ${T.etageresCouche(4).map((e) => T.placesLettre(e[1])).join(' + ')} = <b>${T.placesCouche(4)}</b> places. La nouvelle étagère, f, a ${T.PLACES.f} places.`
      : 'La 4<sup>e</sup> couche a une étagère de plus, cachée : combien de places en tout ?';
  }
  app.reveler = () => { revele = true; dessiner(); };
  dessiner();
}

// ====================================================================
//  L'immeuble à étagères, le petit tableau en blocs, les diagonales
// ====================================================================
const RANG = Object.fromEntries(T.ORDRE.map((e, i) => [e, i]));
const LIRE_IMMEUBLE = [
  'Chaque <b>rangée</b> de cases est une étagère : « 4s » veut dire l\'étagère s de la couche 4. Chaque case est une place pour un électron.',
  'Les étagères sont rangées par <b>hauteur</b> : la plus basse en bas. Un électron se pose toujours sur la plus basse qui a encore de la place.',
  'Regarde : <b>4s est plus bas que 3d</b>. C\'est pour ça qu\'elle se remplit d\'abord.',
  'Les traits à droite regroupent les étagères d\'une même <b>ligne du tableau</b> : chaque ligne commence par une étagère s.',
  'Une case <b>orange en pointillés</b> : une exception, l\'électron qui aurait dû être là a sauté sur une autre étagère (case orange pleine).',
];
const LIRE_TABLEAU = [
  'Chaque case est un élément. Sa <b>couleur</b> dit sur quelle sorte d\'étagère se pose son dernier électron : s, p, d ou f.',
  'Les couleurs forment des <b>rectangles</b> : 2 colonnes pour s (2 places), 6 pour p, 10 pour d, 14 pour f. Voilà d\'où vient la drôle de forme du tableau !',
  'Les deux rangées du bas (f) sont rangées à part pour que le tableau ne soit pas trop large. Ici, le lutécium (71) et le lawrencium (103) sont sous l\'yttrium, avec les d : c\'est comme ça que les étagères les rangent.',
  'L\'hélium (2) est sur une étagère s, mais on le range à droite avec les gaz nobles, car sa couche est pleine.',
  'Un <b>⚠️</b> marque une exception. Touche une case pour remplir l\'immeuble jusqu\'à cet élément.',
];
const LIRE_DIAGONALES = [
  'Chaque <b>ligne</b> est une couche : la couche 1 n\'a qu\'une étagère s, la couche 2 a s et p, la couche 3 a s, p et d, puis s, p, d, f.',
  'On lit en suivant les <b>flèches en biais</b>, une après l\'autre, de haut en bas : chaque flèche part d\'en haut à droite et descend vers la gauche.',
  '1<sup>re</sup> flèche : 1s. 2<sup>e</sup> : 2s. 3<sup>e</sup> : 2p puis 3s. 4<sup>e</sup> : 3p puis 4s. 5<sup>e</sup> : 3d, 4p, 5s… C\'est l\'ordre de remplissage.',
  'Sur une même flèche, le numéro de couche + le rang de l\'étagère (s = 0, p = 1, d = 2, f = 3) donne toujours le même nombre : c\'est la règle de Klechkowski.',
];

/** L'immeuble : 19 étagères rangées de bas en haut dans l'ordre de remplissage */
function dessinImmeuble() {
  const pasY = 19, haut = 14, x0 = 34;
  const lignes = T.ORDRE.map((e) => T.LIGNE_DE[e]);
  const H = T.ORDRE.length * pasY + 6 * 7 + 30;
  const Y = (i) => H - 10 - (i + 1) * pasY - (lignes[i] - 1) * 7;
  const L = x0 + 14 * (COTE + 1) + 44;
  const S = s('svg', { class: 'etg-immeuble', viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': 'L\'immeuble à étagères' });
  const cases = {};
  T.ORDRE.forEach((e, i) => {
    const y = Y(i);
    S.append(s('text', { x: x0 - 5, y: y + 11, 'text-anchor': 'end', class: `etg-nom-etagere bloc-txt-${e[1]}`, texte: e }));
    cases[e] = [];
    for (let k = 0; k < T.placesLettre(e[1]); k++) {
      const r = s('rect', { x: x0 + k * (COTE + 1), y, width: COTE, height: haut, rx: 3, class: 'etg-case', 'data-etagere': e, 'data-k': k });
      cases[e].push(r); S.append(r);
    }
  });
  // les lignes du tableau, à droite
  for (let l = 1; l <= 7; l++) {
    const idx = T.ORDRE.map((e, i) => [e, i]).filter(([e]) => T.LIGNE_DE[e] === l).map(([, i]) => i);
    const yb = Y(idx[0]) + haut, yh = Y(idx[idx.length - 1]);
    const x = L - 40;
    S.append(s('path', { d: `M${x},${yb} h4 V${yh} h-4`, class: 'etg-accolade' }), s('text', { x: x + 8, y: (yb + yh) / 2 + 4, class: 'etg-ligne', texte: `ligne ${l}` }));
  }
  S.append(s('text', { x: 2, y: 10, class: 'etg-haut', texte: '↑ plus haut' }));
  return { S, cases };
}

/** Le dessin en diagonales : couches en lignes, étagères en colonnes, flèches de même n + ℓ */
function dessinDiagonales() {
  const pas = 46, x0 = 30, y0 = 26;
  const L = x0 + 4 * pas + 20, H = y0 + 7 * pas + 10;
  const S = s('svg', { class: 'etg-diag', viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': `Le dessin en diagonales : ${T.ORDRE.join(', ')}` });
  const pos = (e) => [x0 + T.LETTRES.indexOf(e[1]) * pas + pas / 2, y0 + (Number(e[0]) - 1) * pas + pas / 2];
  const fleches = s('g', { class: 'etg-fleches' });
  S.append(fleches);
  const groupes = {};
  for (const e of T.ORDRE) (groupes[Number(e[0]) + T.LETTRES.indexOf(e[1])] ||= []).push(e);
  for (const [somme, es] of Object.entries(groupes)) {
    const [xa, ya] = pos(es[0]), [xb, yb] = pos(es[es.length - 1]);
    const d = 16;
    const f = s('line', { x1: xa + d * .7, y1: ya - d * .7, x2: xb - d * .7, y2: yb + d * .7, class: 'etg-fleche', 'data-somme': somme, 'marker-end': 'url(#etg-pointe)' });
    fleches.append(f);
  }
  S.prepend(s('defs', {}, s('marker', { id: 'etg-pointe', viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 7, markerHeight: 7, markerUnits: 'userSpaceOnUse', orient: 'auto' }, s('path', { d: 'M0,0 L10,5 L0,10 z', class: 'etg-pointe' }))));
  for (let n = 1; n <= 7; n++) S.append(s('text', { x: 4, y: y0 + (n - 1) * pas + pas / 2 + 4, class: 'etg-diag-couche', texte: `${n}` }));
  T.LETTRES.forEach((l, i) => S.append(s('text', { x: x0 + i * pas + pas / 2, y: 14, 'text-anchor': 'middle', class: 'etg-diag-couche', texte: l })));
  const pastilles = {};
  for (const e of T.ORDRE) {
    const [x, y] = pos(e);
    const g = s('g', { class: 'etg-pastille', 'data-etagere': e });
    g.append(s('circle', { cx: x, cy: y, r: 15, class: `bloc-${e[1]}` }), s('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'etg-pastille-txt', texte: e }),
      s('text', { x: x + 13, y: y - 10, 'text-anchor': 'middle', class: 'etg-rang', texte: '' }));
    pastilles[e] = g; S.append(g);
  }
  return { S, pastilles, fleches };
}

export function immeubleAppli(app, livre, { defi = null } = {}) {
  app.vider(); app.titre('L\'immeuble à étagères');
  const etat = { z: defi ? defi.depart : Math.min(T.Z_MAX, Math.max(1, Number(livre.lire('zEtageres', 26)) || 26)), verrou: !!defi, vue: 'immeuble', couleurs: !defi };
  // onglets de l'appli
  const ongletI = el('button', { class: 'etg-onglet', 'aria-pressed': 'true', onclick: () => vue('immeuble') }, '🏢 L\'immeuble');
  const ongletD = el('button', { class: 'etg-onglet', 'aria-pressed': 'false', onclick: () => vue('diagonales') }, '↘ Les diagonales');
  // l'immeuble
  const info = el('div', { class: 'carte-appli etg-info', 'aria-live': 'polite' });
  const { S: immeuble, cases } = dessinImmeuble();
  const moins = el('button', { 'aria-label': 'un électron de moins', onclick: () => choisir(etat.z - 1) }, '◀ −1');
  const plus = el('button', { class: 'principal', 'aria-label': 'un électron de plus', onclick: () => choisir(etat.z + 1) }, '+1 ▶');
  const remplir = el('button', { onclick: () => animer() }, '▶ Remplir électron par électron');
  const curseur = el('input', { type: 'range', min: 1, max: T.Z_MAX, step: 1, value: etat.z, 'aria-label': 'numéro de l\'élément', class: 'etg-curseur', oninput: (e) => choisir(Number(e.target.value)) });
  const tableau = el('div', { class: 'etg-tableau', role: 'group', 'aria-label': 'le tableau en blocs s, p, d, f' });
  const casesTableau = {};
  for (let z = 1; z <= T.Z_MAX; z++) {
    const [c, r] = T.placeTableau(z);
    const x = el('div', { class: `etg-t bloc-${T.bloc(z)}${T.EXCEPTIONS[z] ? ' exception' : ''}`, role: 'button', tabindex: '0', 'data-z': z, title: `${E(z).nom} (${z})`, 'aria-label': `${E(z).nom}, ${z}`,
      style: { gridColumn: String(c), gridRow: String(r) }, onclick: () => choisir(z, true), onkeydown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); choisir(z, true); } } }, E(z).symbole);
    casesTableau[z] = x; tableau.append(x);
  }
  const legende = el('div', { class: 'etg-legende' }, ...T.LETTRES.map((l) => el('span', { class: `etg-leg bloc-${l}` }, `${l} : ${T.PLACES[l]} places`)));
  const vueI = el('div', { class: 'etg-vue' },
    el('div', { class: 'etg-haut-rangee' }, el('div', { class: 'etg-immeuble-boite' }, immeuble), info),
    el('div', { class: 'rangee etg-boutons' }, moins, plus, remplir), el('label', { class: 'etg-label-curseur' }, 'Élément : ', curseur),
    aideLecture(LIRE_IMMEUBLE, { titre: 'Comment lire l\'immeuble' }),
    el('b', { class: 'etg-titre-tableau' }, 'Le tableau, colorié par étagère'), tableau, legende,
    aideLecture(LIRE_TABLEAU, { titre: 'Comment lire ce tableau' }));
  // les diagonales
  const { S: diag, pastilles, fleches } = dessinDiagonales();
  const suivre = el('button', { class: 'principal', onclick: () => suivreFleches() }, '▶ Suivre les flèches');
  const ordreTexte = el('p', { class: 'etg-ordre', 'aria-live': 'polite' });
  const vueD = el('div', { class: 'etg-vue', hidden: true },
    el('div', { class: 'etg-diag-boite' }, diag), el('div', { class: 'rangee' }, suivre), ordreTexte,
    aideLecture(LIRE_DIAGONALES, { titre: 'Comment lire les diagonales', ouvert: true }));
  app.corps.append(el('div', { class: 'rangee etg-onglets', role: 'tablist' }, ongletI, ongletD), vueI, vueD);

  function vue(v) {
    etat.vue = v;
    clearInterval(app.minuteur);
    vueI.hidden = v !== 'immeuble'; vueD.hidden = v !== 'diagonales';
    ongletI.setAttribute('aria-pressed', String(v === 'immeuble')); ongletD.setAttribute('aria-pressed', String(v === 'diagonales'));
    if (v === 'diagonales') montrerOrdre(T.ORDRE.length);
  }
  function montrerOrdre(k) {
    T.ORDRE.forEach((e, i) => { pastilles[e].classList.toggle('allume', i < k); pastilles[e].lastChild.textContent = i < k ? String(i + 1) : ''; });
    const faites = new Set(T.ORDRE.slice(0, k).map((e) => Number(e[0]) + T.LETTRES.indexOf(e[1])));
    for (const f of fleches.children) f.classList.toggle('allume', faites.has(Number(f.dataset.somme)));
    ordreTexte.textContent = T.ORDRE.slice(0, k).join(' → ');
  }
  function suivreFleches() {
    clearInterval(app.minuteur);
    let k = 0; montrerOrdre(0);
    app.minuteur = setInterval(() => { k++; montrerOrdre(k); if (k >= T.ORDRE.length) clearInterval(app.minuteur); }, 380);
  }
  function majControles() {
    for (const b of [moins, plus, remplir]) b.disabled = etat.verrou;
    moins.disabled ||= etat.z <= 1; plus.disabled ||= etat.z >= T.Z_MAX;
    curseur.disabled = etat.verrou;
    tableau.classList.toggle('verrou', etat.verrou);
    tableau.classList.toggle('sans-couleur', !etat.couleurs);
    legende.hidden = !etat.couleurs;
  }
  function montrer(z) {
    const c = T.config(z), x = T.exception(z), regle = T.configRegle(z);
    for (const [e, rs] of Object.entries(cases)) {
      const n = c[e] || 0, prevu = regle[e] || 0;
      rs.forEach((r, k) => {
        r.setAttribute('class', `etg-case${k < n ? ` plein bloc-${e[1]}` : ''}${x && k >= n && k < prevu ? ' saute-de' : ''}${x && k < n && k >= prevu ? ' saute-vers' : ''}`);
      });
    }
    for (const [zz, b] of Object.entries(casesTableau)) b.classList.toggle('choisi', Number(zz) === z);
    const dernier = T.etagereDuNieme(z);
    let html = `<b>${E(z).nom}</b> (${z} électron${z > 1 ? 's' : ''})<br><span class="etg-config">${T.ecrire(c)}</span><br>Par couche : ${T.parCouche(z).join(' + ')}`;
    if (x) {
      const de = x.de.map((d) => d.e).join(', '), vers = x.vers.map((d) => d.e).join(', ');
      const touche = T.ORDRE.filter((e) => e in T.EXCEPTIONS[z]);
      const ecr = (cfg) => touche.map((e) => `${e}${T.exposant(cfg[e] || 0)}`).join(' ');
      html += `<div class="etg-exception">⚠️ <b>Exception</b> : la règle prévoit ${ecr(x.regle)} ; en vrai, ${ecr(x.vrai)} : ${x.sauts > 1 ? `${x.sauts} électrons sautent` : 'un électron saute'} de ${de} vers ${vers}${x.plein ? `, qui est alors <b>pleine</b>` : x.moitie ? `, qui est alors <b>à moitié pleine</b>` : ''}.</div>`;
    } else if (!etat.verrou) html += `<br><span class="etiquette">Dernier électron : ${nomBloc[dernier[1]]} ${dernier}.</span>`;
    if (etat.verrou && defi) html += `<div class="etg-question">Le ${z + 1}<sup>e</sup> électron : où va-t-il ? 🤔</div>`;
    info.innerHTML = html;
    curseur.value = z;
  }
  function choisir(z, depuisTableau = false) {
    if (etat.verrou) { if (depuisTableau) livre.dire('D\'abord ton hypothèse, à gauche : ensuite l\'immeuble est à toi.', 'attention'); return; }
    clearInterval(app.minuteur);
    etat.z = Math.min(T.Z_MAX, Math.max(1, z));
    livre.garder('zEtageres', etat.z);
    montrer(etat.z); majControles();
    livre.signaler('etagere', { z: etat.z });
  }
  function animer(jusqua = etat.z, depuis = 1, attente = null) {
    clearInterval(app.minuteur);
    const fin = jusqua;
    let k = depuis;
    const pas = Math.max(25, Math.min(260, 3600 / Math.max(1, fin - depuis + 1)));
    montrer(k);
    return new Promise((ok) => {
      app.minuteur = setInterval(() => { k++; if (k > fin) { clearInterval(app.minuteur); ok(); livre.signaler('rempli-etageres', { z: fin }); return; } montrer(k); }, attente || pas);
    });
  }
  app.etageresChoisir = (z) => { vue('immeuble'); choisir(z); };
  app.etageresVue = (v) => { vue(v); if (v === 'diagonales') suivreFleches(); };
  app.etageresDeverrouiller = (anime) => {
    etat.verrou = false; etat.couleurs = true; majControles();
    if (!anime) { choisir(defi.depart + 1); return Promise.resolve(); }
    montrer(defi.depart);
    return animer(defi.depart + 1, defi.depart, 700).then(() => choisir(defi.depart + 1));
  };
  app.etageresEtat = etat;
  montrer(etat.z); majControles();
}
