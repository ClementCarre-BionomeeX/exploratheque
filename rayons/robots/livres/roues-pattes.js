// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Roues, chenilles ou pattes ? » : deux roues sans volant (conduite différentielle exacte, robot.js),
// le cercle dessiné par deux vitesses, les chenilles qui s'enfoncent moins, les pattes (marche en tripode),
// les roues des robots sur Mars (bascule « rocker-bogie »), et un jeu : quel moyen pour quel terrain ?
import { el, nombre } from '../../../commun/outils.js';
import { appli, photo, pari, mot, fixe, s, enAttente, question, questionnaire } from '../cerveau/dessin.js';
import { creerLabo } from '../cerveau/labo.js';
import { F, src } from '../cerveau/faits.js';
import * as R from '../cerveau/robot.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

export const VITESSES_ROUES = [-20, -10, 0, 10, 20, 30]; // cm/s, les boutons
export const DUREE_ESSAI = 4;   // s : la prédiction et l'essai durent 4 secondes
export const CIBLE_CERCLE = 30; // cm : rayon du cercle du défi
/** Rayon du cercle suivi par le centre du robot (cm), ou Infinity (tout droit) ; 0 = tourne sur place */
export const rayonCercle = (vg, vd) => (vg === vd ? Infinity : Math.abs((R.ECART / 2) * (vd + vg) / (vd - vg)));
// Chenilles et roues : un robot de 2 kg (réglage), quatre roues qui touchent le sol sur 2 cm² chacune,
// ou deux chenilles de 20 cm sur 4 cm. La pression = le poids ÷ la surface qui touche.
export const SOL = { masse: 2, roue: 2, nbRoues: 4, chenille: [20, 4] };
export const SURFACES = { roues: SOL.nbRoues * SOL.roue, chenilles: 2 * SOL.chenille[0] * SOL.chenille[1] };
export const RAPPORT_PRESSION = SURFACES.chenilles / SURFACES.roues;

const DIFF = mot('conduite différentielle', 'Diriger un véhicule en faisant tourner ses roues de gauche et de droite à des vitesses différentes.');
const CHENILLE = mot('chenille', 'Une longue bande (en caoutchouc ou en métal) qui fait le tour des roues, comme sur un bulldozer.');
const PRESSION = mot('pression', 'Combien ça appuie sur chaque petit morceau de sol. Le même poids sur une plus grande surface appuie moins fort.');

// ---------- 1 et 2. Deux roues ----------
function deuxRoues(app, livre, { defi = false } = {}) {
  app.vider(); app.titre(defi ? `Défi : un cercle de ${CIBLE_CERCLE} cm de rayon` : 'Deux roues, deux moteurs');
  const etat = { vg: 10, vd: 20 };
  const depart = { x: 100, y: 40, cap: 0 };
  const zones = defi ? [{ x: depart.x, y: depart.y + CIBLE_CERCLE, r: CIBLE_CERCLE, classe: 'rp-cible' }] : [];
  const L = creerLabo(app, { monde: { largeur: 200, hauteur: defi ? 120 : 130, zones }, depart, tableau: ['temps'], duree: defi ? 12 : DUREE_ESSAI,
    cerveau: () => ({ vg: etat.vg, vd: etat.vd }), fin: (r) => juger(r) });
  const devine = s('polyline', { class: 'rp-devine' });
  const info = el('div', { class: 'q-rob' });
  function prediction() {
    const pts = [];
    for (let t = 0; t <= (defi ? 12 : DUREE_ESSAI) + 1e-9; t += 0.05) { const p = R.deplacer(depart, etat.vg, etat.vd, t); pts.push(`${p.x},${L.t.Y(p.y)}`); }
    devine.setAttribute('points', pts.join(' '));
  }
  const avantDessin = L.t.dessiner;
  L.t.dessiner = () => { avantDessin(); if (app.montrerDevine) { prediction(); L.t.svg.append(devine); } };
  function texteRayon() {
    const r = rayonCercle(etat.vg, etat.vd);
    if (r === Infinity) return etat.vg === 0 ? 'Les deux roues arrêtées : il ne bouge pas.' : 'Mêmes vitesses : tout droit.';
    if (r < 0.01) return 'Vitesses opposées : il tourne sur place, autour du milieu de ses roues.';
    return `Il suit un cercle de ${fixe(r, 1)} cm de rayon (calculé).`;
  }
  function juger(r) {
    info.textContent = texteRayon();
    livre.signaler('essai', { ...etat });
    if (defi && Math.abs(rayonCercle(etat.vg, etat.vd) - CIBLE_CERCLE) < 0.5) { livre.reussir('cercle'); livre.signaler('cercle', {}); info.textContent += ' 🎉 Pile sur le cercle !'; }
  }
  const rangee = (cote, nom) => el('div', { class: 'rangee choix-rob', 'data-cote': cote }, el('span', { class: 'etiquette rp-nom' }, nom),
    ...VITESSES_ROUES.map((v) => el('button', { class: `petit${etat[cote] === v ? ' actif' : ''}`, 'data-v': v, onclick: (e) => {
      etat[cote] = v; for (const b of e.target.parentNode.querySelectorAll('button')) b.classList.toggle('actif', b === e.target);
      app.montrerDevine = defi; L.recommencer(); info.textContent = defi ? texteRayon() : 'Devine le chemin, puis ▶ Lancer.';
    } }, v > 0 ? `+${v}` : String(v))));
  const bloc = el('div', { class: 'roues-rob' }, rangee('vg', 'roue gauche (cm/s)'), rangee('vd', 'roue droite (cm/s)'), L.el, info);
  app.corps.append(bloc);
  app.rouesEl = bloc;
  if (!defi) {
    const ouvrir = enAttente(bloc);
    const boite = pari('Roue gauche à +10, roue droite à +20. Le robot va…', [{ v: 'gauche', t: 'tourner à gauche', icone: '↰' }, { v: 'droit', t: 'tout droit', icone: '⬆️' }, { v: 'droite', t: 'tourner à droite', icone: '↱' }], () => {
      ouvrir(); app.montrerDevine = true; L.recommencer(); L.lancer();
    }, { livre, id: 'deux-roues', reponse: 'gauche',
      pourquoi: [
        { v: 'lente', t: 'Il tourne du côté de la roue lente', juste: true },
        { v: 'rapide', t: 'Il tourne du côté de la roue rapide', retour: 'La roue rapide fait plus de chemin : elle pousse le robot vers l\'autre côté, celui de la roue lente.' },
      ],
      expliquer: () => 'La roue droite va plus vite : elle fait plus de chemin que la gauche, donc le robot tourne vers la gauche.' });
    app.corps.prepend(boite);
    app.pari = boite.hypothese;
  }
  app.montrerDevine = defi;
  L.t.dessiner();
  info.textContent = defi ? texteRayon() : 'Devine le chemin, puis ▶ Lancer.';
  app.labo = L;
  app.regler = (vg, vd) => { for (const [c, v] of [['vg', vg], ['vd', vd]]) app.corps.querySelector(`.choix-rob[data-cote=${c}] button[data-v="${v}"]`).click(); L.lancer(); };
}

// ---------- 3. Chenilles ----------
function chenilles(app, livre) {
  app.vider(); app.titre('Qui s\'enfonce dans le sable ?');
  const S = s('svg', { viewBox: '0 0 300 130', class: 'rp-sable', role: 'img', 'aria-label': 'schéma vu de côté : un robot à roues et un robot à chenilles sur du sable mou' });
  const info = el('div', { class: 'tableau-rob' });
  let enfonce = 0;
  function dessiner(k) { // k de 0 à 1 : l'animation
    const pRoues = 1, pChen = 1 / RAPPORT_PRESSION; // pressions relatives
    const prof = (p) => k * 18 * p;
    const sable = s('rect', { x: 0, y: 80, width: 300, height: 50, class: 'rp-sol-sable' });
    const roues = s('g', { transform: `translate(75 ${prof(pRoues)})` }, s('rect', { x: -40, y: 44, width: 80, height: 18, rx: 4, class: 'rp-caisse' }),
      s('circle', { cx: -26, cy: 70, r: 10, class: 'rp-roue' }), s('circle', { cx: 26, cy: 70, r: 10, class: 'rp-roue' }));
    const chen = s('g', { transform: `translate(220 ${prof(pChen)})` }, s('rect', { x: -40, y: 44, width: 80, height: 18, rx: 4, class: 'rp-caisse' }),
      s('rect', { x: -44, y: 62, width: 88, height: 18, rx: 9, class: 'rp-chenille' }));
    S.replaceChildren(s('text', { x: 4, y: 12, class: 'grad-rob grand', texte: 'schéma, vu de côté' }), roues, chen, sable,
      s('text', { x: 75, y: 124, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'roues' }), s('text', { x: 220, y: 124, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'chenilles' }));
  }
  function poser() {
    const debut = performance.now();
    const image = (m) => { const k = Math.min(1, (m - debut) / 1500); dessiner(k); if (k < 1) app.raf = requestAnimationFrame(image); else { enfonce = 1; livre.signaler('sable', {}); } };
    app.raf = requestAnimationFrame(image);
    info.replaceChildren(el('div', { class: 'capteur-rob' }, '🛞 surface des 4 roues sur le sol', el('b', {}, `${SURFACES.roues} cm²`)),
      el('div', { class: 'capteur-rob' }, '🟫 surface des 2 chenilles', el('b', {}, `${SURFACES.chenilles} cm²`)),
      el('div', { class: 'capteur-rob' }, '⚖️ les chenilles appuient', el('b', {}, `${RAPPORT_PRESSION} fois moins fort`)));
  }
  const boite = pari(`Deux robots de ${SOL.masse} kg sur du sable mou. Lequel s'enfonce le moins ?`, [{ v: 'roues', t: 'celui à roues', icone: '🛞' }, { v: 'pareil', t: 'pareil, même poids', icone: '🟰' }, { v: 'chenilles', t: 'celui à chenilles', icone: '🟫' }], () => poser(),
    { livre, id: 'chenilles', reponse: 'chenilles',
      rappel: 'Les chenilles touchent le sol sur une grande longueur ; les roues, sur un tout petit morceau chacune.',
      pourquoi: [
        { v: 'poids', t: 'Même poids, donc ils s\'enfoncent pareil', retour: 'Même poids, oui… mais les chenilles l\'étalent sur une bien plus grande surface : chaque morceau de sable est moins écrasé.' },
        { v: 'surface', t: 'Le même poids, étalé sur plus de surface, appuie moins fort', juste: true },
      ] });
  app.corps.append(boite, S, info);
  app.pari = boite.hypothese;
  dessiner(enfonce);
  app.poser = poser;
}

// ---------- 4. Pattes : marche en tripode ----------
function pattes(app, livre) {
  app.vider(); app.titre('Six pattes : toujours un triangle au sol');
  const S = s('svg', { viewBox: '-70 -60 140 120', class: 'rp-insecte', role: 'img', 'aria-label': 'schéma vu de dessus : un robot à six pattes ; les pattes au sol forment un triangle' });
  const PATTES = [[-1, -1, 0], [-1, 0, 1], [-1, 1, 0], [1, -1, 1], [1, 0, 0], [1, 1, 1]]; // côté, rang, groupe
  let phase = 0, marche = false;
  function dessiner() {
    const auSol = phase < 0.5 ? 0 : 1;
    const pieds = [];
    const g = [s('ellipse', { rx: 18, ry: 34, class: 'rp-corps' })];
    for (const [cote, rang, groupe] of PATTES) {
      const sol = groupe === auSol;
      const avance = (sol ? 1 - 4 * (phase % 0.5) : -1 + 4 * (phase % 0.5)) * 8;
      const x = cote * 48, y = rang * 28 + avance;
      g.push(s('line', { x1: cote * 14, y1: rang * 22, x2: x, y2: y, class: `rp-patte${sol ? ' sol' : ''}` }), s('circle', { cx: x, cy: y, r: sol ? 5 : 3, class: `rp-pied${sol ? ' sol' : ''}` }));
      if (sol) pieds.push([x, y]);
    }
    g.unshift(s('polygon', { points: pieds.map((p) => p.join(',')).join(' '), class: 'rp-triangle' }));
    g.push(s('text', { x: -68, y: -50, class: 'grad-rob grand', texte: 'schéma, vu de dessus' }));
    S.replaceChildren(...g);
  }
  let avant = 0;
  const image = (m) => { if (!marche) return; phase = (phase + Math.min(0.05, (m - avant) / 1000) * 0.5) % 1; avant = m; dessiner(); app.raf = requestAnimationFrame(image); };
  const btn = el('button', { class: 'vert', onclick: () => { marche = !marche; btn.textContent = marche ? '⏸ Pause' : '▶ Marcher'; if (marche) { avant = performance.now(); app.raf = requestAnimationFrame(image); livre.signaler('marche', {}); } } }, '▶ Marcher');
  app.corps.append(app.pattesEl = el('div', {}, S, el('div', { class: 'rangee' }, btn), el('p', { class: 'etiquette' }, 'Pattes vertes, gros points : au sol. Le triangle jaune : là où le robot s\'appuie.')),
    el('div', { html: photo('lauron', 'LAURON, un robot à six pattes construit à Karlsruhe (Allemagne).', { petite: true }) }));
  dessiner();
  app.marcher = () => { if (!marche) btn.click(); };
}

// ---------- 5. Mars : la bascule « rocker-bogie » ----------
const sol = (x) => 70 - (Math.abs(x - 150) < 22 ? 16 * Math.cos(((x - 150) / 22) * (Math.PI / 2)) : 0); // un rocher de 16 de haut
function mars(app, livre) {
  app.vider(); app.titre('Six roues qui épousent les rochers');
  const S = s('svg', { viewBox: '0 0 300 100', class: 'rp-mars', role: 'img', 'aria-label': 'schéma vu de côté : un robot à six roues passe sur un rocher, ses bras basculent' });
  const curseur = el('input', { type: 'range', min: 40, max: 260, step: 1, value: 70, 'aria-label': 'Avancer le robot', oninput: (e) => dessiner(Number(e.target.value)) });
  const ROUE = 6;
  function dessiner(x) {
    // trois roues d'un côté : avant (x+30), milieu (x), arrière (x−24). Le « bogie » relie milieu et arrière ;
    // le « rocker » relie la roue avant et le milieu du bogie. Le corps est au milieu du rocker.
    const xs = [x + 30, x, x - 24];
    const ys = xs.map((u) => sol(u) - ROUE);
    const bogie = [(xs[1] + xs[2]) / 2, (ys[1] + ys[2]) / 2 - 8];
    const rocker = [(xs[0] + bogie[0]) / 2, (ys[0] + bogie[1]) / 2 - 10];
    let pts = ''; for (let u = 0; u <= 300; u += 3) pts += `${u},${sol(u)} `;
    S.replaceChildren(s('polygon', { points: `0,100 ${pts}300,100`, class: 'rp-sol-mars' }),
      s('line', { x1: xs[1], y1: ys[1], x2: bogie[0], y2: bogie[1], class: 'rp-bras bogie' }), s('line', { x1: xs[2], y1: ys[2], x2: bogie[0], y2: bogie[1], class: 'rp-bras bogie' }),
      s('line', { x1: xs[0], y1: ys[0], x2: rocker[0], y2: rocker[1], class: 'rp-bras' }), s('line', { x1: bogie[0], y1: bogie[1], x2: rocker[0], y2: rocker[1], class: 'rp-bras' }),
      s('rect', { x: rocker[0] - 26, y: rocker[1] - 14, width: 52, height: 10, rx: 2, class: 'rp-caisse' }),
      ...xs.map((u, i) => s('circle', { cx: u, cy: ys[i], r: ROUE, class: 'rp-roue' })),
      s('circle', { cx: bogie[0], cy: bogie[1], r: 2, class: 'rp-pivot' }), s('circle', { cx: rocker[0], cy: rocker[1], r: 2, class: 'rp-pivot' }),
      s('text', { x: 4, y: 10, class: 'grad-rob grand', texte: 'schéma, vu de côté (une seule moitié du robot)' }));
    if (Math.abs(x - 150) < 30) livre.signaler('rocher', {});
  }
  app.corps.append(S, el('label', { class: 'reglage-rob' }, 'Avancer ', curseur),
    el('div', { class: 'photos-rob', html: photo('sojourner', 'Sojourner sur Mars : six roues, la taille d\'un petit chariot.', { petite: true }) + photo('roues-curiosity', 'Le robot Curiosity, en préparation sur Terre : regarde ses grands bras qui tiennent les roues.', { petite: true }) }));
  dessiner(70);
  app.avancer = (x) => { curseur.value = x; dessiner(x); };
}

// ---------- 6. Le jeu ----------
const TERRAINS = [
  { t: '🏠 Le couloir d\'une maison, sol bien plat', bon: 'roues', pourquoi: 'Sur du plat, les roues sont simples, rapides et dépensent peu d\'énergie.' },
  { t: '🏖️ Une plage de sable mou', bon: 'chenilles', pourquoi: 'Les chenilles étalent le poids : elles s\'enfoncent moins.' },
  { t: '🪜 Un escalier', bon: 'pattes', pourquoi: 'Des pattes peuvent se poser sur chaque marche. Une petite roue reste coincée devant.' },
  { t: '🏭 Le grand sol lisse d\'une usine', bon: 'roues', pourquoi: 'Plat et lisse : les roues, sans hésiter.' },
  { t: '❄️ Un champ de neige', bon: 'chenilles', pourquoi: 'Comme le sable : on étale le poids pour ne pas s\'enfoncer.' },
  { t: '🪨 Un tas de gros rochers en forêt', bon: 'pattes', pourquoi: 'Les pattes choisissent où se poser, comme une chèvre de montagne.' },
];
const MOYENS = [['roues', '🛞 roues'], ['chenilles', '🟫 chenilles'], ['pattes', '🦿 pattes']];
function jeu(app, livre) {
  app.vider(); app.titre('Quel moyen pour quel terrain ?');
  // une hypothèse par terrain (toucher verrouille), puis l'explication
  app.quiz = questionnaire(app, livre, { id: 'terrains', questions: TERRAINS.map((e) => ({ q: e.t, bon: e.bon, pourquoi: e.pourquoi })), choix: MOYENS.map(([v, t]) => ({ v, t })), motResultat: 'Le meilleur choix',
    fin: (bons, n) => {
      if (bons === n) livre.reussir('terrains');
      livre.signaler('jeu-fini', { bons });
      return el('div', { class: `carte-appli${bons === n ? ' bon' : ''}` }, el('b', {}, `${bons} sur ${n}.`), ' ', bons === n ? 'Tu choisis comme un ingénieur ou une ingénieure !' : 'Les 💡 sont les surprises : leur explication dit ce que le terrain demandait.');
    } });
  app.repondre = () => app.quiz.repondre();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Roues, chenilles ou pattes ?',
  sousTitre: 'comment un robot se déplace',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; return app; },
  pages: [
    {
      chapitre: 'Roues', titre: 'Pas de volant !',
      texte: `<p>Notre petit robot n'a pas de volant. Il a deux roues, chacune avec son moteur, et une roulette folle qui suit. Pour tourner, il fait aller ses deux roues à des vitesses <b>différentes</b> : c'est la ${DIFF}. Il n'a besoin d'aucune autre pièce pour se diriger ${src('deuxRouesSansVolant')}.</p>
<ul><li>mêmes vitesses, même sens : tout droit ${src('deuxRouesDroit')} ;</li><li>mêmes vitesses, sens opposés : il tourne sur place, autour du milieu de ses roues ${src('deuxRouesTourne')} ;</li><li>une roue plus rapide : il tourne du côté de la roue lente.</li></ul>
<p>Fais ton pari à droite. Après le pari, le trait pointillé montre le chemin <b>calculé</b>, et le trait rose le chemin <b>vrai</b> du robot.</p>
<div data-quand="essai" class="cache"><p>Essaie d'autres vitesses : +20 et −20 ? 0 et +20 ? −10 et −10 ?</p></div>`,
      entree: (app, livre) => deuxRoues(app, livre),
      actions: { lancer: (app) => app.labo.lancer() },
    },
    {
      chapitre: 'Roues', titre: 'Dessiner un cercle',
      texte: `<p>Quand une roue va plus vite que l'autre, le robot suit un <b>cercle</b>. Plus les deux vitesses sont proches, plus le cercle est grand. (Toutes pareilles : un cercle infiniment grand… c'est-à-dire tout droit !)</p>
<p>Le calcul exact dépend de l'écart entre les roues (${R.ECART} cm sur notre robot).</p>
<p><b>Défi :</b> deux vitesses qui font un cercle de ${CIBLE_CERCLE} cm de rayon (le cercle vert). D'abord ton hypothèse :</p>
<div data-hypothese="cercle"></div>
<button class="montre" data-action="exemple">Montre-moi</button>
<div data-quand="cercle" class="cache"><p>🎉 Bravo ! Par exemple +20 et +30 : la roue droite fait 30 cm pendant que la gauche en fait 20.</p></div>`,
      entree: (app, livre) => {
        deuxRoues(app, livre, { defi: true });
        const paire = (vg, vd) => ({ v: `${vg}-${vd}`, t: `+${vg} et +${vd}` });
        app.h = question(livre, { id: 'cercle', question: `Quelles vitesses font un cercle de ${CIBLE_CERCLE} cm de rayon ?`,
          rappel: `Page d'avant : avec +10 et +20, le cercle faisait ${fixe(rayonCercle(10, 20), 0)} cm de rayon. Plus les deux vitesses sont proches, plus le cercle est grand.`,
          choix: [paire(10, 20), paire(20, 30), paire(10, 30)],
          pourquoi: [
            { v: 'proches', t: 'Il faut des vitesses plus proches que +10 et +20 (pas plus loin l\'une de l\'autre, mais plus grandes toutes les deux)', juste: true },
            { v: 'ecart', t: 'Plus l\'écart est grand, plus le cercle est grand', retour: 'C\'est l\'inverse : un grand écart fait tourner serré. Le même écart avec des vitesses plus grandes fait un cercle plus grand.' },
          ],
          reponse: '20-30', expliquer: () => `+20 et +30 : pendant que la roue gauche fait 20 cm, la droite en fait 30 ; le cercle fait ${fixe(rayonCercle(20, 30), 0)} cm. (+10 et +30 : ${fixe(rayonCercle(10, 30), 0)} cm, plus serré.)`,
          reveler: (v, { restaure }) => { if (!restaure) { const [vg, vd] = v.split('-').map(Number); app.regler(vg, vd); } } }, { bloquer: app.rouesEl });
      },
      actions: { exemple: (app) => { app.h.montrerTout(); app.regler(20, 30); } },
    },
    {
      chapitre: 'Chenilles', titre: 'Les chenilles',
      texte: `<p>Une ${CHENILLE} est une bande qui fait le tour des roues. Elle touche le sol sur une grande longueur.</p>
<p>Fais ton pari à droite.</p>
<div data-quand="hypothese-chenilles" class="cache"><p>La grande surface des chenilles répartit mieux le poids que des roues ; sur un sol mou, le véhicule s'enfonce moins et reste moins souvent coincé ${src('chenilles')}.</p>
<p>C'est une question de ${PRESSION} : le même poids sur une surface ${RAPPORT_PRESSION} fois plus grande appuie ${RAPPORT_PRESSION} fois moins fort sur chaque morceau de sable.</p></div>
<div class="encadre-rob modele">Les deux robots du dessin (${SOL.masse} kg, leurs surfaces) sont inventés pour l'exemple, et la profondeur dessinée est seulement « plus » ou « moins » : un vrai sable est bien plus compliqué.</div>
<p>Pour tourner, un engin à chenilles fait comme notre robot : une chenille plus vite que l'autre.</p>`,
      entree: (app, livre) => chenilles(app, livre),
      actions: { poser: (app) => app.poser() },
    },
    {
      chapitre: 'Pattes', titre: 'Les pattes',
      texte: `<p>Des pattes passent presque partout. Les robots à pattes vont sur bien plus de terrains que les robots à roues… mais ils sont plus compliqués et dépensent plus d'énergie ${src('pattes')}.</p>
<div data-hypothese="pattes"></div>
<button class="montre" data-action="marcher">Montre-moi</button>
<div data-quand="marche" class="cache"><p>Les trois pattes au sol forment un <b>triangle</b>, et le corps est au-dessus : comme un tabouret à trois pieds, il ne bascule pas. Beaucoup d'insectes marchent ainsi.</p></div>`,
      entree: (app, livre) => {
        pattes(app, livre);
        app.h = question(livre, { id: 'pattes', question: '🤔 Un robot à six pattes en lève trois à la fois. Pourquoi ne tombe-t-il pas ?',
          choix: [{ v: 'triangle', t: 'Les trois pattes au sol font un triangle sous lui', icone: '🔺' }, { v: 'vite', t: 'Il bouge trop vite pour avoir le temps de tomber', icone: '💨' }, { v: 'colle', t: 'Ses pieds collent au sol', icone: '🧲' }],
          pourquoi: [
            { v: 'tabouret', t: 'Comme un tabouret à trois pieds', juste: true },
            { v: 'velo', t: 'Comme un vélo : tant qu\'on avance, on ne tombe pas', retour: 'Le vélo tient grâce à la vitesse ; le robot à six pattes tient même arrêté, une patte en l\'air.' },
          ],
          reponse: 'triangle', reveler: (v, { restaure }) => { if (!restaure) app.marcher(); } }, { bloquer: app.pattesEl });
      },
      actions: { marcher: (app) => { app.h.montrerTout(); app.marcher(); } },
    },
    {
      chapitre: 'Mars', titre: 'Rouler sur Mars',
      texte: `<p>Sur Mars, pas de route, et personne pour dépanner. Le robot Sojourner avait <b>six roues</b> ; il mesurait ${F.sojourner.v[0]} cm de long, ${F.sojourner.v[1]} cm de large et ${F.sojourner.v[2]} cm de haut ${src('sojourner')}. Il a roulé sur Mars pendant ${F.sojournerJours.v[1]} jours de la Terre, le premier véhicule à roues sur une autre planète que la Terre et la Lune ${src('sojournerJours')}.</p>
<p>Ses roues tiennent sur des bras qui <b>basculent</b> : quand une roue monte sur un rocher, le bras pivote et les autres roues restent au sol. Cette « bascule » (en anglais <i>rocker-bogie</i>) a été inventée en ${F.rockerBogie.v} pour Sojourner ${src('rockerBogie')}, puis utilisée sur Curiosity en ${F.rockerCuriosity.v} ${src('rockerCuriosity')}.</p>
<p>👉 Fais avancer le robot sur le rocher avec le curseur.</p>
<button class="montre" data-action="rocher">Montre-moi</button>`,
      entree: (app, livre) => mars(app, livre),
      actions: { rocher: (app) => app.avancer(150) },
    },
    {
      chapitre: 'Jouer', titre: 'Quel moyen pour quel terrain ?',
      texte: `<p>À toi de choisir comment se déplace le robot, selon le terrain.</p>
<p>Dans la vraie vie, il y a souvent plusieurs bonnes idées : des robots ont des roues au bout de leurs pattes, d'autres des chenilles qui se plient pour monter les escaliers !</p>
<button class="montre" data-action="repondre">Montre-moi</button>`,
      entree: (app, livre) => jeu(app, livre),
      actions: { repondre: (app) => app.repondre() },
    },
  ],
};
