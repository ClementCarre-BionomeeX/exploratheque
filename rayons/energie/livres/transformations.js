// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Rien ne se perd, tout se transforme » : la conservation de l'énergie (le premier principe de la
// thermodynamique), les chaînes de transformations (du Soleil à tes muscles), les convertisseurs à relier,
// la rampe du skateur (hauteur ↔ vitesse, et un peu de chaleur par frottement), Joule et la machine impossible.
import { el } from '../../../commun/outils.js';
import { noterHypothese } from '../../../commun/hypothese.js';
import { appli, avantDeVoir, mot, s, grands, nb, commentLire } from '../commun.js';
import { F, src } from '../faits.js';
import { forme } from '../formes.js';
import * as C from '../calculs.js';

const PRINCIPE = mot('principe', 'Une règle de la nature si bien vérifiée qu\'on s\'en sert comme point de départ.');
const THERMO = mot('thermodynamique', 'La science de la chaleur et de l\'énergie. Du grec « thermos », chaud, et « dunamis », force.');

// ---------- Page 1 : l'énergie d'une lampe ----------
function pageLampe(app) {
  app.vider(); app.titre('Une lampe allumée');
  const W = 420, H = 220;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Une lampe : l\'électricité entre, la lumière et la chaleur sortent' });
  S.append(s('path', { d: 'M20 110 H150', stroke: '#c4a000', 'stroke-width': 8 }), s('text', { x: 20, y: 95, class: 'etiq-en', texte: '⚡ électricité' }),
    s('circle', { cx: 200, cy: 110, r: 50, fill: '#fff6c8', stroke: '#b08a1a', 'stroke-width': 3 }), s('text', { x: 200, y: 118, 'text-anchor': 'middle', class: 'etiq-en grand', texte: '💡' }));
  const sorties = s('g', { class: 'sorties-lampe' },
    s('path', { d: 'M250 90 L330 50', stroke: '#f0c020', 'stroke-width': 10 }), s('text', { x: 335, y: 50, class: 'etiq-en', texte: '💡 lumière' }),
    s('path', { d: 'M250 130 L330 170', stroke: '#e05a2a', 'stroke-width': 10 }), s('text', { x: 335, y: 178, class: 'etiq-en', texte: '🔥 chaleur' }));
  S.append(sorties);
  app.corps.append(S, el('p', { class: 'note-en' }, 'La lumière finit par toucher les murs, les meubles… qu\'elle réchauffe un tout petit peu.'));
  app.lampe = { sorties };
}

// ---------- Page 2 : la chaîne du Soleil à la chaleur ----------
const MAILLONS = [
  { id: 'soleil', icone: '☀️', t: 'Soleil', f: 'nucleaire' },
  { id: 'plante', icone: '🌾', t: 'blé qui pousse', f: 'lumiere' },
  { id: 'pain', icone: '🍞', t: 'pain', f: 'chimique' },
  { id: 'muscles', icone: '💪', t: 'muscles', f: 'chimique' },
  { id: 'velo', icone: '🚲', t: 'vélo qui roule', f: 'mouvement' },
  { id: 'chaleur', icone: '🌡️', t: 'freins et air tièdes', f: 'chaleur' },
];
function pageChaine(app, livre) {
  app.vider(); app.titre('Du Soleil au vélo');
  const ordre = [];
  let fini = false;
  const zone = el('div', { class: 'chaine-en' });
  const palette = el('div', { class: 'palette-en' });
  const bilan = el('div');
  const verif = el('button', { class: 'principal', onclick: verifier }, '🔒 Je vérifie');
  const effacer = el('button', { onclick: () => { if (!fini) { ordre.length = 0; dessiner(); } } }, '↺ Recommencer');
  function dessiner() {
    zone.replaceChildren(...(ordre.length ? ordre.flatMap((id, i) => { const m = MAILLONS.find((x) => x.id === id); return [i ? el('span', { class: 'fleche-en' }, '→') : null, el('span', { class: `maillon-en${fini && MAILLONS[i].id !== id ? ' faux' : ''}` }, el('span', { class: 'icone-en' }, m.icone), m.t)]; }) : [el('span', { class: 'note-en' }, 'Touche les étapes dans l\'ordre, du début à la fin.')]));
    // les cartes sont mélangées une fois pour toutes (pas dans l'ordre de la réponse)
    palette.replaceChildren(...['muscles', 'chaleur', 'soleil', 'velo', 'pain', 'plante'].map((id) => { const m = MAILLONS.find((x) => x.id === id); return el('button', { disabled: fini || ordre.includes(id), 'data-maillon': id, onclick: () => { ordre.push(id); dessiner(); } }, el('span', { class: 'icone-en' }, m.icone), m.t); }));
    verif.disabled = fini || ordre.length < MAILLONS.length;
    effacer.disabled = fini;
  }
  function verifier() {
    fini = true;
    const bons = ordre.filter((id, i) => MAILLONS[i].id === id).length;
    noterHypothese(livre, { id: 'chaine-soleil', question: 'Remettre dans l\'ordre la chaîne du Soleil au vélo', pari: ordre.join(' → '), reponse: MAILLONS.map((m) => m.id).join(' → '), proche: bons >= 4 });
    bilan.replaceChildren(el('div', { class: 'bilan-en', html: `${bons} étape${bons > 1 ? 's' : ''} sur ${MAILLONS.length} à la bonne place. La chaîne : ${MAILLONS.map((m) => `${m.icone} ${m.t} <small>(${forme(m.f).nom})</small>`).join(' → ')}.` }));
    dessiner();
    livre.signaler('chaine');
  }
  app.corps.append(palette, zone, el('div', { class: 'rangee-en' }, verif, effacer), bilan);
  dessiner();
  app.chaine = { ordre, verifier, dessiner };
}

// ---------- Page 3 : relier des convertisseurs ----------
const CONVERTISSEURS = [
  { id: 'panneau', icone: '🔆', t: 'panneau solaire', de: 'lumiere', vers: 'electrique' },
  { id: 'lampe', icone: '💡', t: 'lampe', de: 'electrique', vers: 'lumiere' },
  { id: 'moteur', icone: '⚙️', t: 'moteur', de: 'electrique', vers: 'mouvement' },
  { id: 'dynamo', icone: '🚲', t: 'dynamo de vélo', de: 'mouvement', vers: 'electrique' },
  { id: 'charge', icone: '🔋', t: 'batterie (charger)', de: 'electrique', vers: 'chimique' },
  { id: 'decharge', icone: '🔋', t: 'batterie (utiliser)', de: 'chimique', vers: 'electrique' },
  { id: 'feu', icone: '🔥', t: 'feu de bois', de: 'chimique', vers: 'chaleur' },
  { id: 'treuil', icone: '🪝', t: 'treuil qui monte un seau', de: 'mouvement', vers: 'hauteur' },
  { id: 'chute', icone: '💧', t: 'eau qui tombe sur une roue', de: 'hauteur', vers: 'mouvement' },
];
const DEFIS = [
  { de: 'lumiere', vers: 'hauteur', t: 'Avec la <b>lumière</b> du Soleil, monter un seau (de la <b>hauteur</b>).', solution: ['panneau', 'moteur', 'treuil'] },
  { de: 'mouvement', vers: 'lumiere', t: 'En pédalant (du <b>mouvement</b>), allumer le phare du vélo (de la <b>lumière</b>).', solution: ['dynamo', 'lampe'] },
  { de: 'lumiere', vers: 'lumiere', t: 'Garder la <b>lumière</b> du jour pour s\'éclairer la nuit (encore de la <b>lumière</b>), en passant par une batterie.', solution: ['panneau', 'charge', 'decharge', 'lampe'] },
];
/** Une chaîne est juste si chaque convertisseur reçoit la forme que le précédent donne */
export function chaineValide(ids, de, vers) {
  let f = de;
  for (const id of ids) { const c = CONVERTISSEURS.find((x) => x.id === id); if (!c || c.de !== f) return false; f = c.vers; }
  return ids.length > 0 && f === vers;
}
function pageConvertisseurs(app, livre) {
  app.vider(); app.titre('Relie les convertisseurs');
  let k = livre.lire('defi-conv', 0) % DEFIS.length;
  const ids = [];
  let verifie = false, montree = false; // montree : c'est le livre qui a posé la chaîne (« Montre-moi… »)
  const enonce = el('div', { class: 'defi-en' });
  const zone = el('div', { class: 'chaine-en' });
  const palette = el('div', { class: 'palette-en' });
  const bilan = el('div');
  const verif = el('button', { class: 'principal', onclick: verifier }, '🔒 Je vérifie ma chaîne');
  const suivant = el('button', { onclick: () => { k = (k + 1) % DEFIS.length; livre.garder('defi-conv', k); ids.length = 0; verifie = false; montree = false; bilan.replaceChildren(); dessiner(); } }, 'Défi suivant ▶');
  function dessiner() {
    const d = DEFIS[k];
    enonce.innerHTML = `<b>Défi ${k + 1} sur ${DEFIS.length}.</b> ${d.t}<br><span class="note-en">Départ : ${forme(d.de).icone} ${forme(d.de).nom} · arrivée : ${forme(d.vers).icone} ${forme(d.vers).nom}</span>`;
    zone.replaceChildren(el('span', { class: 'maillon-en' }, el('span', { class: 'icone-en' }, forme(d.de).icone), forme(d.de).nom),
      ...ids.flatMap((id) => { const c = CONVERTISSEURS.find((x) => x.id === id); return [el('span', { class: 'fleche-en' }, '→'), el('span', { class: 'maillon-en' }, el('span', { class: 'icone-en' }, c.icone), c.t, el('small', {}, `${forme(c.de).icone} → ${forme(c.vers).icone}`))]; }),
      el('span', { class: 'fleche-en' }, '→ ?'));
    palette.replaceChildren(...CONVERTISSEURS.map((c) => el('button', { disabled: verifie || ids.length >= 5, 'data-conv': c.id, onclick: () => { ids.push(c.id); dessiner(); } }, el('span', { class: 'icone-en' }, c.icone), c.t, el('small', {}, `${forme(c.de).icone} → ${forme(c.vers).icone}`))),
      el('button', { disabled: verifie || !ids.length, onclick: () => { ids.pop(); dessiner(); } }, el('span', { class: 'icone-en' }, '⌫'), 'enlever'));
    verif.disabled = verifie || !ids.length;
  }
  function verifier() {
    verifie = true;
    const d = DEFIS[k];
    const ok = chaineValide(ids, d.de, d.vers);
    if (montree) { // la chaîne du livre n'est ni mon hypothèse ni ma réussite
      bilan.replaceChildren(el('div', { class: 'defi-en', html: '👀 Cette chaîne marche : chaque convertisseur reçoit la forme que le précédent donne. Mais c\'est le livre qui te l\'a montrée : elle ne compte pas comme ta réussite. Passe au défi suivant pour en construire une toi-même.' }));
      dessiner();
      livre.signaler('conv', { ok, montree });
      return;
    }
    noterHypothese(livre, { id: `conv-${k}`, question: `Chaîne : ${d.t.replace(/<[^>]+>/g, '')}`, pari: ids.join(' → '), reponse: d.solution.join(' → '), proche: ok });
    // où ça casse ?
    let f = d.de, casse = null;
    for (const id of ids) { const c = CONVERTISSEURS.find((x) => x.id === id); if (c.de !== f) { casse = { c, f }; break; } f = c.vers; }
    bilan.replaceChildren(el('div', { class: ok ? 'bilan-en' : 'defi-en', html: ok
      ? `✅ Ta chaîne marche : chaque convertisseur reçoit la forme que le précédent donne. ${ids.join(',') === d.solution.join(',') ? '' : `(Une autre chaîne possible : ${d.solution.map((id) => CONVERTISSEURS.find((x) => x.id === id).icone).join(' → ')}.)`}`
      : casse ? `La chaîne casse au ${casse.c.icone} ${casse.c.t} : il attend de l'énergie ${forme(casse.c.de).nom}, mais il reçoit de l'énergie ${forme(casse.f).nom}. Une chaîne qui marche : ${d.solution.map((id) => `${CONVERTISSEURS.find((x) => x.id === id).icone} ${CONVERTISSEURS.find((x) => x.id === id).t}`).join(' → ')}.`
        : `Chaque maillon s'accroche bien, mais à la fin on a de l'énergie ${forme(f).nom}, pas ${forme(d.vers).nom}. Une chaîne qui marche : ${d.solution.map((id) => `${CONVERTISSEURS.find((x) => x.id === id).icone} ${CONVERTISSEURS.find((x) => x.id === id).t}`).join(' → ')}.` }));
    if (ok) livre.reussir(`conv-${k}`);
    dessiner();
    livre.signaler('conv', { ok });
  }
  app.corps.append(enonce, zone, palette, el('div', { class: 'rangee-en' }, verif, suivant), bilan);
  dessiner();
  app.conv = { ids, verifier, dessiner, poser(t) { montree = true; ids.length = 0; ids.push(...t); dessiner(); } };
}

// ---------- Pages 4-5 : la rampe ----------
function pageRampe(app, livre, { frottement = 0, reglable = false } = {}) {
  app.vider(); app.titre(reglable ? 'La rampe, avec frottement' : 'La rampe du skateur');
  const R = 4, m = 30, a0 = 1.2;
  const W = 440, H = 260, cx = 175, cy = 45, ech = 160 / R; // le centre du cercle est en haut
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Une rampe en demi-cercle, un skateur, et trois barres d\'énergie' });
  const pt = (a, r = R) => [cx + r * ech * Math.sin(a), cy + r * ech * Math.cos(a)];
  const arc = []; for (let a = -1.45; a <= 1.451; a += 0.05) arc.push(pt(a).map((x) => x.toFixed(1)).join(','));
  S.append(s('polyline', { points: arc.join(' '), fill: 'none', stroke: '#7a5a3a', 'stroke-width': 6, 'stroke-linecap': 'round' }));
  const hDepart = R * (1 - Math.cos(a0));
  const yDepart = cy + R * ech - hDepart * ech;
  S.append(s('line', { x1: 20, y1: yDepart, x2: cx * 2 - 20, y2: yDepart, stroke: '#2e8b57', 'stroke-dasharray': '6 5', 'stroke-width': 2 }),
    s('text', { x: 24, y: yDepart - 6, class: 'etiq-en petit', texte: 'hauteur du départ' }));
  const marque = s('line', { x1: cx, y1: 0, x2: cx * 2 - 10, y2: 0, stroke: '#c0392b', 'stroke-width': 2, visibility: 'hidden' });
  const skateur = s('g', {}, s('circle', { r: 11, fill: '#3a6fb5', stroke: '#123', 'stroke-width': 2 }), s('text', { y: 5, 'text-anchor': 'middle', class: 'etiq-en blanc', texte: '🛹' }));
  S.append(marque, skateur);
  // les barres : hauteur, mouvement, chaleur, empilées dans une même colonne (le total ne change pas)
  const bx = W - 62, bw = 42, bh = H - 60;
  const bH = s('rect', { x: bx, width: bw, fill: '#6a8fd0' }), bM = s('rect', { x: bx, width: bw, fill: '#e0a02a' }), bC = s('rect', { x: bx, width: bw, fill: '#d0402a' });
  S.append(s('rect', { x: bx - 2, y: 28, width: bw + 4, height: bh + 4, fill: 'none', stroke: '#555', 'stroke-width': 1.5 }), bH, bM, bC,
    s('text', { x: bx + bw / 2, y: 20, 'text-anchor': 'middle', class: 'etiq-en petit', texte: 'énergie' }));
  const legende = el('div', { class: 'rangee-en note-en' }, el('span', {}, '🟦 hauteur'), el('span', {}, '🟧 mouvement'), el('span', {}, '🟥 chaleur (frottement)'));
  const sortie = el('div');
  let sim = null, hmax = 0, f = frottement, passe = false;
  const lire = () => { const e = sim.energies(); return e; };
  function dessiner() {
    const [x, y] = pt(sim.a); skateur.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const e = lire(), tot = e.total;
    const hH = (e.hauteur / tot) * bh, hM = (e.mouvement / tot) * bh, hC = (e.chaleur / tot) * bh;
    const bas = 30 + bh;
    bH.setAttribute('y', bas - hH); bH.setAttribute('height', hH);
    bM.setAttribute('y', bas - hH - hM); bM.setAttribute('height', hM);
    bC.setAttribute('y', bas - hH - hM - hC); bC.setAttribute('height', hC);
    if (sim.a < 0) { passe = true; hmax = Math.max(hmax, sim.hauteur); }
    if (passe) { const ym = cy + R * ech - hmax * ech; marque.setAttribute('y1', ym); marque.setAttribute('y2', ym); marque.setAttribute('x1', 20); marque.setAttribute('visibility', 'visible'); }
    sortie.replaceChildren(grands([['hauteur', `${nb(sim.hauteur, 2)} m`], ['🟦 hauteur', `${nb(e.hauteur, 0)} J`], ['🟧 mouvement', `${nb(e.mouvement, 0)} J`], ['🟥 chaleur', `${nb(e.chaleur, 0)} J`], ['total', `${nb(e.hauteur + e.mouvement + e.chaleur, 0)} J`]]));
  }
  function remettre() { cancelAnimationFrame(app.anim); sim = C.rampe({ R, m, a0, frottement: f }); hmax = 0; passe = false; marque.setAttribute('visibility', 'hidden'); dessiner(); }
  function lacher() {
    remettre();
    let dernier = performance.now();
    const pas = (t) => { const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t; const k = Math.ceil(dt * 400); for (let i = 0; i < k; i++) sim.pas(dt / k); dessiner(); app.anim = requestAnimationFrame(pas); };
    app.anim = requestAnimationFrame(pas);
    livre.signaler('lache');
  }
  const bouton = el('button', { class: 'principal', onclick: lacher }, '🛹 Lâcher le skateur');
  const curseur = el('input', { type: 'range', min: 0, max: 30, step: 1, value: Math.round(f * 100), 'aria-label': 'Frottement' });
  const valeur = el('output', {}, `${Math.round(f * 100)}`);
  curseur.addEventListener('input', () => { f = Number(curseur.value) / 100; valeur.textContent = curseur.value; remettre(); });
  app.corps.append(
    commentLire('rampe-barres', 'la colonne d\'énergie', ['La colonne de droite, c\'est <b>toute</b> l\'énergie du skateur au départ.', 'Le bleu, c\'est sa hauteur ; l\'orange, sa vitesse ; le rouge, la chaleur faite par le frottement.', 'Regarde le haut de la colonne : il ne bouge jamais. Les couleurs s\'échangent, le total reste le même.']),
    S, legende, sortie,
    el('div', { class: 'rangee-en' }, bouton, el('button', { onclick: remettre }, '↺ Remettre en haut')),
    ...(reglable ? [el('label', { class: 'curseur-en' }, '🧽 Frottement : ', curseur, valeur)] : []),
    el('p', { class: 'note-en' }, `Modèle : un skateur de ${m} kg sur une rampe en arc de cercle de ${R} m de rayon, lâché à ${nb(hDepart, 2)} m de haut. La ligne verte : la hauteur du départ ; la rouge : la plus haute qu'il atteint de l'autre côté.`));
  remettre();
  app.rampe = { lacher, bouton, curseur, regler(v) { curseur.value = v; f = v / 100; valeur.textContent = String(v); remettre(); }, etat: () => ({ ...lire(), h0: hDepart, hmax }) };
}

// ---------- Page 6 : Joule et la machine impossible ----------
function pageRoue(app) {
  app.vider(); app.titre('La roue qui tournerait toute seule');
  const W = 360, H = 260, cx = 180, cy = 130, r = 95;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Une roue avec des bras et des boules : une machine à mouvement perpétuel imaginée autrefois' });
  const roue = s('g');
  roue.append(s('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: '#7a5a3a', 'stroke-width': 5 }));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, long = i < 4 ? 1.35 : 1;
    roue.append(s('line', { x1: 0, y1: 0, x2: r * long * Math.cos(a), y2: r * long * Math.sin(a), stroke: '#7a5a3a', 'stroke-width': 3 }), s('circle', { cx: r * long * Math.cos(a), cy: r * long * Math.sin(a), r: 10, fill: '#556', stroke: '#222' }));
  }
  roue.setAttribute('transform', `translate(${cx} ${cy}) scale(0.8)`);
  S.append(roue, s('circle', { cx, cy, r: 6, fill: '#222' }));
  app.corps.append(S, el('p', { class: 'note-en' }, 'Pendant des siècles, des inventeurs ont dessiné des roues comme celle-ci : les boules d\'un côté sont plus loin de l\'axe, alors « elles devraient faire tourner la roue pour toujours »…'));
}

export default {
  titre: 'Rien ne se perd, tout se transforme',
  sousTitre: 'la conservation de l\'énergie, premier principe de la thermodynamique',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'La grande règle',
      titre: 'L\'énergie ne disparaît jamais',
      texte: `<p>Voici une des plus grandes règles de la physique : l'énergie ne peut être <b>ni créée, ni détruite</b>. Elle peut seulement <b>changer de forme</b> ou <b>passer d'un objet à un autre</b> ${src('conservation')} ${src('conservationFr')}.</p>
        <p>C'est la <b>conservation de l'énergie</b>. Le chimiste Lavoisier avait trouvé la même chose pour la matière (livre <a href="livre.html?l=atomes/materiaux-anciens">Les matériaux des Anciens</a>) : rien ne se perd, tout se transforme.</p>
        <div data-hypothese="lampe"></div>
        <div data-quand="hypothese-lampe" class="cache"><p>L'électricité reçue par la lampe devient de la <b>lumière</b> et de la <b>chaleur</b>. Et la lumière, en touchant les murs, devient elle aussi de la chaleur. À la fin, toute l'énergie est encore là : elle a réchauffé la pièce, un tout petit peu.</p></div>`,
      entree(app, livre) {
        pageLampe(app);
        avantDeVoir(livre, {
          id: 'lampe', question: 'Une lampe reste allumée une heure. L\'énergie électrique qu\'elle a reçue, où est-elle ensuite ?',
          rappel: 'L\'énergie ne peut être ni créée ni détruite.',
          choix: [{ v: 'disparue', t: 'Disparue : la lampe l\'a usée', icone: '💨' }, { v: 'lumiere', t: 'Devenue lumière et chaleur', icone: '💡' }, { v: 'dedans', t: 'Restée dans la lampe', icone: '🔒' }],
          pourquoi: [{ v: 'regle', t: 'Elle ne peut pas disparaître, elle change de forme', juste: true }, { v: 'chaud', t: 'Une lampe allumée est chaude', retour: 'Bien vu, la chaleur en est une partie. Mais elle ne reste pas dans la lampe : elle part dans la pièce.' }],
          reponse: 'lumiere',
        }, { flous: [app.lampe.sorties] });
      },
    },
    {
      titre: 'Une chaîne de transformations',
      texte: `<p>L'énergie passe de forme en forme, comme dans une chaîne. Tu fais du vélo ? Remonte la chaîne : d'où vient l'énergie de tes jambes, et où finit-elle ?</p>
        <p>À droite, touche les six étapes dans l'ordre, du tout début à la toute fin. Réfléchis d'abord : qu'est-ce qui vient avant quoi ? Puis vérifie <b>une seule fois</b>.</p>
        <div data-quand="chaine" class="cache"><p>Le Soleil fait briller sa lumière (énergie nucléaire → lumière), le blé la garde dans ses grains (énergie chimique), tu manges le pain, tes muscles le transforment en mouvement, et à la fin… les freins et l'air frottent : tout finit en <b>chaleur</b>.</p>
        <p>Presque toute l'énergie de la Terre vient du Soleil, et presque toutes les chaînes finissent en chaleur. On verra pourquoi dans le livre <a href="livre.html?l=energie/entropie">Du chaud vers le froid</a>.</p></div>`,
      entree(app, livre) { pageChaine(app, livre); },
    },
    {
      titre: 'Les convertisseurs',
      texte: `<p>Un <b>convertisseur</b> reçoit de l'énergie sous une forme et la rend sous une autre : un panneau solaire change la lumière en électricité, un moteur change l'électricité en mouvement…</p>
        <p>Pour chaque défi, relie des convertisseurs : chacun doit recevoir la forme que le précédent donne. Construis ta chaîne en entier, puis vérifie-la.</p>
        <button class="montre" data-action="solution">Montre-moi une chaîne qui marche</button>
        <div data-quand="conv" class="cache"><p>Tu as remarqué ? La batterie ne garde pas l'électricité : elle la change en énergie <b>chimique</b>, puis la rend en électricité quand on s'en sert.</p></div>`,
      entree(app, livre) { pageConvertisseurs(app, livre); },
      actions: { solution: (app, livre) => { const k = livre.lire('defi-conv', 0) % DEFIS.length; app.conv.poser(DEFIS[k].solution); } },
    },
    {
      chapitre: 'La rampe',
      titre: 'La rampe du skateur',
      texte: `<p>Un skateur se lâche du haut d'une rampe en creux. En descendant, sa hauteur devient de la vitesse. En remontant de l'autre côté, sa vitesse redevient de la hauteur.</p>
        <p>Imagine une rampe parfaite, <b>sans aucun frottement</b> (ni l'air, ni les roues).</p>
        <div data-hypothese="rampe"></div>
        <div data-quand="hypothese-rampe" class="cache"><p>Sans frottement, il remonte <b>exactement</b> à la hauteur du départ, puis redescend, et recommence pour toujours. Regarde la colonne d'énergie : le bleu et l'orange s'échangent, le total ne bouge pas.</p></div>`,
      entree(app, livre) {
        pageRampe(app, livre, { frottement: 0 });
        avantDeVoir(livre, {
          id: 'rampe', question: 'Sans frottement, jusqu\'où le skateur remonte-t-il de l\'autre côté ?',
          rappel: ['En bas, toute sa hauteur est devenue de la vitesse.', 'L\'énergie ne se perd pas.'],
          choix: [{ v: 'moins', t: 'Moins haut que le départ', icone: '↘️' }, { v: 'meme', t: 'À la même hauteur', icone: '↔️' }, { v: 'plus', t: 'Plus haut, grâce à l\'élan', icone: '↗️' }],
          pourquoi: [{ v: 'conserve', t: 'Toute sa vitesse redevient de la hauteur', juste: true }, { v: 'elan', t: 'L\'élan ajoute de l\'énergie', retour: 'L\'élan, c\'est l\'énergie de mouvement… qui venait de la hauteur. Il ne peut pas rendre plus qu\'il n\'a reçu.' }],
          reponse: 'meme', reveler: () => app.rampe.lacher(),
        }, { bloques: [app.rampe.bouton] });
      },
    },
    {
      titre: 'Avec du frottement',
      texte: `<p>Dans la vraie vie, les roues frottent et l'air freine. Mets un peu de frottement avec le curseur.</p>
        <div data-hypothese="frottement"></div>
        <div data-quand="hypothese-frottement" class="cache"><p>Le skateur remonte de moins en moins haut. L'énergie qui manque est devenue de la <b>chaleur</b> (la barre rouge) : les roues et l'air sont un tout petit peu plus chauds. Et le total ? Il ne change toujours pas : rien n'est perdu, l'énergie a seulement changé de forme.</p>
        <p>Un peu d'énergie devient aussi du bruit (le « vrrr » des roues)… qui finit lui aussi en chaleur dans l'air.</p></div>`,
      entree(app, livre) {
        pageRampe(app, livre, { frottement: 0.08, reglable: true });
        avantDeVoir(livre, {
          id: 'frottement', question: 'Avec du frottement, il remonte moins haut. L\'énergie qui manque…',
          choix: [{ v: 'perdue', t: 'a disparu pour de bon', icone: '💨' }, { v: 'chaleur', t: 'est devenue de la chaleur', icone: '🔥' }, { v: 'sol', t: 'est restée dans la rampe, prête à resservir', icone: '🛹' }],
          pourquoi: [{ v: 'mains', t: 'Frotte tes mains : elles chauffent', juste: true }, { v: 'regle', t: 'L\'énergie ne peut pas disparaître', juste: true }],
          reponse: 'chaleur', reveler: () => app.rampe.lacher(),
        }, { bloques: [app.rampe.bouton, app.rampe.curseur] });
      },
    },
    {
      chapitre: 'Joule',
      titre: 'Le premier principe',
      texte: `<p>Au XIXe siècle, l'Anglais <b>James Prescott Joule</b> fait tourner des roues dans de l'eau et mesure de combien l'eau se réchauffe. Il publie ses expériences sur les transformations d'énergie en ${F.jouleExperiences.v} ${src('jouleExperiences')} : un travail de mouvement donne toujours la même quantité de chaleur, environ ${nb(F.jouleEquivalent.v, 2)} joules pour une calorie ${src('jouleEquivalent')}. L'unité d'énergie porte son nom (livre suivant).</p>
        <p>La conservation de l'énergie, appliquée à la chaleur, s'appelle le <b>premier ${PRINCIPE} de la ${THERMO}</b> ${src('premierPrincipe')}.</p>
        <div data-hypothese="perpetuel"></div>
        <div data-quand="hypothese-perpetuel" class="cache"><p>Impossible : une telle machine ne respecterait pas le premier principe, et même sans fabriquer d'électricité, elle se heurterait au second ${src('perpetuel')}. Les boules du côté long sont plus loin de l'axe… mais il y en a moins de ce côté-là, et tout s'équilibre. Le moindre frottement arrête la roue.</p></div>`,
      entree(app, livre) {
        pageRoue(app);
        avantDeVoir(livre, {
          id: 'perpetuel', question: 'Une roue qui tournerait <b>toute seule pour toujours</b>, sans qu\'on la pousse, et qui fabriquerait en plus de l\'électricité : c\'est possible ?',
          rappel: 'L\'énergie ne peut pas être créée.',
          choix: [{ v: 'oui', t: 'Oui, si elle est bien faite', icone: '✅' }, { v: 'non', t: 'Non, jamais', icone: '🚫' }],
          pourquoi: [{ v: 'creer', t: 'L\'électricité devrait venir de nulle part', juste: true }, { v: 'pas-encore', t: 'Personne n\'a encore trouvé comment', retour: 'Ce n\'est pas qu\'on n\'a pas trouvé : la règle de conservation dit que c\'est impossible.' }],
          reponse: 'non',
        });
      },
    },
    {
      titre: 'Alors, pourquoi « économiser » l\'énergie ?',
      texte: `<p>Si l'énergie ne se perd jamais, pourquoi dit-on qu'on la « consomme » ou qu'on la « gaspille » ?</p>
        <p>Parce qu'à chaque transformation, une partie part en <b>chaleur tiède</b>, éparpillée partout, et cette chaleur-là, on ne sait presque plus s'en servir. L'énergie est toujours là… mais elle est devenue <b>moins utile</b>.</p>
        <p>Tu verras ça dans <a href="livre.html?l=energie/rendement">Où va l'énergie perdue ?</a>, puis dans la planche 🔥 des lois de la chaleur : <a href="livre.html?l=energie/qualite">L'énergie de bonne qualité</a>.</p>
        <button class="montre" data-action="beaucoup">Montre-moi la rampe avec beaucoup de frottement</button>`,
      entree(app, livre) { pageRampe(app, livre, { frottement: 0, reglable: true }); },
      actions: { beaucoup: (app) => { app.rampe.regler(30); app.rampe.lacher(); } },
    },
  ],
};
