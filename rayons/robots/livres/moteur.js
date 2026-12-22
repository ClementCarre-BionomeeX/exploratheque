// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Comment tourne un moteur » : aimants qui s'attirent et se repoussent, une bobine qui s'arrête en face,
// inverser le courant à la main, le collecteur qui le fait tout seul (le film animé), image par image,
// les balais qui s'usent et les moteurs sans balais, tourner à l'envers, un peu d'histoire.
// Le rotor suit un modèle jouet (calculs.js : force ∝ courant × sin(angle), frottement) : honnête pour le sens, pas pour les vitesses.
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, schema, securite, grands, s, mot, avantDeVoir } from '../moteurs/dessins.js';
import { F, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const ROTOR = mot('rotor', 'La partie du moteur qui tourne (comme « rotation »).');
const STATOR = mot('stator', 'La partie du moteur qui ne bouge pas (comme « statue »).');
const COLLECTEUR = mot('collecteur', 'Un petit anneau de cuivre coupé en morceaux, collé sur l\'axe du moteur. En tournant, il change le sens du courant dans la bobine. Son nom savant en anglais : commutator.');
const BALAIS = mot('balais', 'Deux petits frotteurs (souvent en carbone) qui appuient sur le collecteur pour y amener le courant de la pile.');
const POLE = mot('pôle', 'Un bout d\'aimant : le pôle nord ou le pôle sud.');

// ====================================================================
//  Deux aimants : s'attirer ou se repousser
// ====================================================================
function deuxAimants(app, livre) {
  app.vider(); app.titre('Nord, sud : qui attire qui ?');
  const W = 520, H = 200;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'deux aimants posés sur une table' }), W, H);
  const aimant = (gaucheNord) => s('g', {}, s('rect', { x: -60, y: -20, width: 60, height: 40, class: gaucheNord ? 'nord-rob' : 'sud-rob' }), s('rect', { x: 0, y: -20, width: 60, height: 40, class: gaucheNord ? 'sud-rob' : 'nord-rob' }),
    s('text', { x: -30, y: 7, 'text-anchor': 'middle', class: 'lettre-aimant', texte: gaucheNord ? 'N' : 'S' }), s('text', { x: 30, y: 7, 'text-anchor': 'middle', class: 'lettre-aimant', texte: gaucheNord ? 'S' : 'N' }));
  const g1c = s('g');
  const g2c = s('g');
  S.append(s('line', { x1: 0, y1: 122, x2: W, y2: 122, stroke: '#7a5230', 'stroke-width': 3 }), g1c, g2c);
  // Un seul état, d'où viennent le dessin, la physique et le texte : chaque aimant est « N S » (normal) ou « S N » (retourné)
  const etat = { retourneG: false, retourne: false, x: 330 };
  const info = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  const nomPole = { N: 'nord', S: 'sud' };
  /** Les deux pôles qui se font face : bout droit de l'aimant de gauche, bout gauche de l'aimant de droite */
  const face = () => ({ gauche: etat.retourneG ? 'N' : 'S', droite: etat.retourne ? 'S' : 'N' });
  function dessiner() {
    g1c.replaceChildren(aimant(!etat.retourneG)); g1c.firstChild.setAttribute('transform', 'translate(140 100)');
    g2c.replaceChildren(aimant(!etat.retourne)); g2c.firstChild.setAttribute('transform', `translate(${etat.x} 100)`);
    S.dataset.face = `${face().gauche}-${face().droite}`;
  }
  function approcher() {
    const f = face();
    const attire = f.gauche !== f.droite;
    const cible = attire ? 260 : 420;
    const pas = () => { etat.x += (cible - etat.x) * 0.2; dessiner(); if (Math.abs(cible - etat.x) > 0.5) app.anim = requestAnimationFrame(pas); else { etat.x = cible; dessiner(); } };
    etat.x = 330; cancelAnimationFrame(app.anim); pas();
    info.innerHTML = attire
      ? `<b>Clac !</b> Un ${nomPole[f.gauche]} et un ${nomPole[f.droite]} face à face : ils <b>s'attirent</b> et se collent.`
      : `Deux ${nomPole[f.gauche]} face à face : ils <b>se repoussent</b>. L'aimant de droite glisse et s'éloigne.`;
    S.dataset.resultat = attire ? 'attire' : 'repousse';
    livre.signaler(attire ? 'attire' : 'repousse');
  }
  const retourner = (cote) => { if (cote === 'gauche') etat.retourneG = !etat.retourneG; else etat.retourne = !etat.retourne; etat.x = 330; dessiner(); info.textContent = `Aimant de ${cote} retourné. Approche-les !`; };
  const b1 = el('button', { class: 'principal', onclick: () => approcher() }, '🤏 Approcher');
  const b0 = el('button', { onclick: () => retourner('gauche') }, '🔄 Retourner l\'aimant de gauche');
  const b2 = el('button', { onclick: () => retourner('droite') }, '🔄 Retourner l\'aimant de droite');
  dessiner();
  app.corps.append(S, el('div', { class: 'rangee' }, b1, b0, b2), info);
  app.aimants = { approcher, retourner() { retourner('droite'); }, retournerGauche() { retourner('gauche'); }, face };
}

// ====================================================================
//  Le film du moteur : une bobine qui tourne entre deux aimants, avec ou sans collecteur
// ====================================================================
//   angle θ du modèle (calculs.js) ; le bout A de la bobine pointe vers φ = θ − 180° (0 = vers la droite, l'aimant SUD).
//   courant +1 : le bout A est un pôle NORD ; −1 : le bout A est un pôle SUD.
function film(app, livre, { mode = 'collecteur', depart = 0.3, auto = true } = {}) {
  app.vider(); app.titre(mode === 'manuel' ? 'À toi d\'inverser le courant !' : mode === 'fixe' ? 'Une bobine entre deux aimants' : 'Le moteur avec son collecteur');
  const W = 520, H = 340, cx = 260, cy = 165, R = 92;
  const S = schema(s('svg', { class: 'dessin-rob film-moteur', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un moteur vu du bout : deux aimants fixes et une bobine qui tourne au milieu' }), W, H);
  // le stator : deux aimants courbes
  S.append(s('path', { d: `M${cx - 150} ${cy - 90} A 170 170 0 0 0 ${cx - 150} ${cy + 90} L ${cx - 120} ${cy + 70} A 140 140 0 0 1 ${cx - 120} ${cy - 70} Z`, class: 'nord-rob' }),
    s('path', { d: `M${cx + 150} ${cy - 90} A 170 170 0 0 1 ${cx + 150} ${cy + 90} L ${cx + 120} ${cy + 70} A 140 140 0 0 0 ${cx + 120} ${cy - 70} Z`, class: 'sud-rob' }),
    s('text', { x: cx - 148, y: cy + 8, 'text-anchor': 'middle', class: 'lettre-aimant', texte: 'N' }), s('text', { x: cx + 148, y: cy + 8, 'text-anchor': 'middle', class: 'lettre-aimant', texte: 'S' }),
    s('text', { x: cx, y: 22, 'text-anchor': 'middle', class: 'etiq-rob', texte: 'aimants fixes (le stator) à gauche et à droite' }));
  const rotor = s('g');
  const brosses = s('g');
  S.append(rotor, brosses);
  const legende = s('text', { x: cx, y: H - 12, 'text-anchor': 'middle', class: 'etiq-rob' });
  S.append(legende);
  const etat = { angle: depart + Math.PI, vitesse: 0, sens: 1, manuel: 1, allume: auto, mode, depart: depart + Math.PI };
  const avecCollecteur = () => etat.mode === 'collecteur';
  const courant = () => (!etat.allume ? 0 : etat.mode === 'manuel' ? etat.manuel * etat.sens : C.courantBobine(etat.angle, avecCollecteur(), etat.sens));
  function dessiner() {
    const phi = etat.angle - Math.PI;
    const i = courant();
    const ux = Math.cos(phi), uy = -Math.sin(phi);
    const A = [cx + R * ux, cy + R * uy], B = [cx - R * ux, cy - R * uy];
    const coulA = i > 0 ? 'nord-rob' : i < 0 ? 'sud-rob' : 'fer-rob', coulB = i > 0 ? 'sud-rob' : i < 0 ? 'nord-rob' : 'fer-rob';
    rotor.replaceChildren(
      s('line', { x1: B[0], y1: B[1], x2: A[0], y2: A[1], stroke: '#c27a2e', 'stroke-width': 26, 'stroke-linecap': 'round' }),
      ...Array.from({ length: 9 }, (_, k) => { const t = -0.55 + k * 0.1375, x = cx + R * t * ux, y = cy + R * t * uy; return s('line', { x1: x - 15 * uy, y1: y + 15 * ux, x2: x + 15 * uy, y2: y - 15 * ux, stroke: '#8a4a10', 'stroke-width': 2.5 }); }),
      s('circle', { cx: A[0], cy: A[1], r: 19, class: coulA }), s('circle', { cx: B[0], cy: B[1], r: 19, class: coulB }),
      s('text', { x: A[0], y: A[1] + 6, 'text-anchor': 'middle', class: 'lettre-aimant petit', texte: i > 0 ? 'N' : i < 0 ? 'S' : '' }),
      s('text', { x: B[0], y: B[1] + 6, 'text-anchor': 'middle', class: 'lettre-aimant petit', texte: i > 0 ? 'S' : i < 0 ? 'N' : '' }));
    // le collecteur : deux demi-anneaux qui tournent avec la bobine ; les balais fixes à gauche et à droite
    brosses.replaceChildren();
    if (etat.mode === 'collecteur') {
      const r = 22, demi = (a0, classe) => { const p = (a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)]; const [x0, y0] = p(a0 + 0.12), [x1, y1] = p(a0 + Math.PI - 0.12); return s('path', { d: `M${x0} ${y0} A ${r} ${r} 0 0 0 ${x1} ${y1}`, fill: 'none', stroke: classe, 'stroke-width': 9 }); };
      // le demi-anneau qui touche le balai de droite (le +) est orange, l'autre gris
      const m = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const premiereADroite = m > Math.PI; // la moitié qui part de φ couvre l'angle 0 (le balai de droite)
      const orange = premiereADroite === (etat.sens > 0); // la moitié qui touche le balai + est orange
      brosses.append(demi(phi, orange ? '#e08a1a' : '#8d96a0'), demi(phi + Math.PI, orange ? '#8d96a0' : '#e08a1a'),
        s('rect', { x: cx + r + 2, y: cy - 6, width: 26, height: 12, rx: 2, fill: '#333' }), s('rect', { x: cx - r - 28, y: cy - 6, width: 26, height: 12, rx: 2, fill: '#333' }),
        s('text', { x: cx + r + 32, y: cy - 10, class: 'etiq-rob petit', texte: etat.sens > 0 ? 'balai +' : 'balai −' }), s('text', { x: cx - r - 32, y: cy - 10, 'text-anchor': 'end', class: 'etiq-rob petit', texte: etat.sens > 0 ? 'balai −' : 'balai +' }));
    } else brosses.append(s('circle', { cx, cy, r: 8, fill: '#555' }));
    const tours = (etat.angle - etat.depart) / (2 * Math.PI);
    legende.textContent = !etat.allume ? 'courant coupé' : `courant ${i > 0 ? 'dans un sens' : 'dans l\'autre sens'} — tours faits : ${nombre(Math.abs(Math.trunc(tours)), 0)}`;
  }
  let dernier = performance.now();
  function boucle(t) {
    const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t;
    const ralenti = etat.lent ? 0.25 : 1;
    for (let k = 0; k < 2; k++) {
      const i = courant();
      const acc = 40 * C.couple(etat.angle, i) - 2.2 * etat.vitesse;
      etat.vitesse += acc * (dt / 2) * ralenti; etat.angle += etat.vitesse * (dt / 2) * ralenti;
    }
    dessiner();
    const tours = Math.abs((etat.angle - etat.depart) / (2 * Math.PI));
    if (tours >= 3 && etat.mode === 'manuel' && !etat.signale) { etat.signale = true; livre.reussir('manuel'); livre.signaler('manuel'); }
    if (tours >= 1 && etat.mode === 'collecteur' && !etat.signaleTour) { etat.signaleTour = true; livre.signaler('tourne'); }
    if (etat.mode === 'fixe' && etat.allume && Math.abs(etat.vitesse) < 0.02 && Math.abs(Math.sin(etat.angle)) < 0.05 && !etat.signaleArret) { etat.signaleArret = true; livre.signaler('arrete'); }
    if (!etat.pause) app.anim = requestAnimationFrame(boucle);
  }
  const commandes = el('div', { class: 'rangee' });
  if (mode === 'manuel') commandes.append(el('button', { class: 'principal gros-bouton-rob', onclick: () => { etat.manuel = -etat.manuel; dessiner(); } }, '🔄 Inverser le courant'));
  if (mode !== 'manuel') commandes.append(el('button', { class: 'principal', onclick: () => relancer() }, '▶ Rallumer depuis le début'));
  commandes.append(el('button', { 'aria-pressed': 'false', onclick: (e) => { etat.lent = !etat.lent; e.currentTarget.setAttribute('aria-pressed', String(etat.lent)); } }, '🐢 Ralenti'));
  if (mode === 'collecteur') commandes.append(el('button', { onclick: () => { etat.sens = -etat.sens; dessiner(); livre.signaler('envers'); } }, '🔋 Retourner la pile'));
  function relancer(opts = {}) {
    Object.assign(etat, { angle: depart + Math.PI, depart: depart + Math.PI, vitesse: 0, allume: true, manuel: 1, signale: false, signaleTour: false, signaleArret: false }, opts);
    dessiner();
  }
  app.corps.append(S, auto ? commandes : '');
  app.rotor = {
    etat, relancer, dessiner,
    boutons: [...commandes.querySelectorAll('button')],
    bouton: (texte) => [...commandes.querySelectorAll('button')].find((b) => b.textContent.includes(texte)),
    tours: () => (etat.angle - etat.depart) / (2 * Math.PI),
    mode(m) { etat.mode = m; relancer(); },
  };
  dessiner();
  if (auto) app.anim = requestAnimationFrame((t) => { dernier = t; boucle(t); });
  return S;
}

// ====================================================================
//  Image par image : quatre moments d'un tour, avec le collecteur
// ====================================================================
const IMAGES = [ // φ : où pointe le bout A de la bobine (degrés, 0 = vers l'aimant sud à droite) ; la bobine tourne dans le sens inverse des aiguilles d'une montre
  { deg: 135, t: 'Le bout <b>bleu</b> de la bobine est un pôle <b>sud</b>. Il est attiré par l\'aimant <b>nord</b> (rouge, à gauche) : la bobine tourne vers lui.' },
  { deg: 179.9, t: 'Il arrive pile en face du nord. Sans astuce, la bobine s\'arrêterait ici, collée. Mais à cet instant, les <b>balais passent d\'un demi-anneau à l\'autre</b> : le courant va changer de sens.' },
  { deg: 225, t: 'Le courant a changé de sens : ce bout est devenu un pôle <b>nord</b> (rouge) ! Le nord repousse le nord, et son élan l\'emporte : la bobine continue de tourner.' },
  { deg: 315, t: 'Maintenant il est attiré par l\'aimant sud, à droite. Quand il arrivera en face, le collecteur inversera encore le courant. Deux inversions par tour : la bobine ne s\'arrête jamais.' },
];
function imageParImage(app, livre) {
  film(app, livre, { mode: 'collecteur', auto: false });
  app.titre('Le film, image par image');
  const etat = { k: 0 };
  const texte = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  const numero = el('b');
  function montrer(k) {
    etat.k = (k + IMAGES.length) % IMAGES.length;
    const im = IMAGES[etat.k];
    const phi = (im.deg * Math.PI) / 180;
    app.rotor.etat.mode = 'collecteur'; app.rotor.etat.allume = true;
    app.rotor.etat.angle = phi + Math.PI; app.rotor.etat.depart = app.rotor.etat.angle;
    app.rotor.dessiner();
    numero.textContent = `Image ${etat.k + 1} sur ${IMAGES.length}`;
    texte.innerHTML = im.t;
    if (etat.k === IMAGES.length - 1) livre.signaler('film-fini');
  }
  app.corps.append(el('div', { class: 'rangee' }, el('button', { onclick: () => montrer(etat.k - 1) }, '◀ Image précédente'), numero, el('button', { class: 'principal', onclick: () => montrer(etat.k + 1) }, 'Image suivante ▶')), texte);
  app.film = { montrer, get k() { return etat.k; } };
  montrer(0);
}

// ====================================================================
//  Balais, trois pôles, sans balais
// ====================================================================
function versions(app) {
  app.vider(); app.titre('Trois sortes de moteurs');
  app.corps.append(el('div', { class: 'cartes-rob' },
    el('div', { class: 'carte-rob' }, el('div', { class: 'icone-rob' }, '1️⃣'), el('b', {}, 'Une bobine (notre film)'), el('p', {}, 'Le plus simple à comprendre. Défaut : s\'il s\'arrête pile au moment où les balais changent de demi-anneau, il ne repart pas tout seul.')),
    el('div', { class: 'carte-rob' }, el('div', { class: 'icone-rob' }, '3️⃣'), el('b', {}, 'Trois bobines (les jouets)'), el('p', {}, 'Trois bobines et un collecteur en trois morceaux. Il y a toujours une bobine bien placée pour pousser : il démarre dans n\'importe quelle position.')),
    el('div', { class: 'carte-rob' }, el('div', { class: 'icone-rob' }, '🚁'), el('b', {}, 'Sans balais (drones)'), el('p', {}, 'Les aimants tournent, les bobines restent fixes. Pas de balais à user : une petite puce électronique allume les bobines chacune à son tour.'))),
  figure('moteur-ouvert', 'Un gros moteur à courant continu coupé en deux : on voit le rotor bobiné au milieu et le collecteur à droite.'));
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Comment tourne un moteur',
  sousTitre: 'des aimants qui se courent après',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Découvrir',
      titre: 'Un moteur, c\'est quoi ?',
      texte: `<p>Un moteur électrique transforme l'électricité en mouvement ${src('moteurDef')}. Il y en a dans les robots, les voitures télécommandées, les ventilateurs, les brosses à dents électriques…</p>
        <p>Il a deux parties ${src('rotorStator')} : le ${STATOR}, qui ne bouge pas, et le ${ROTOR}, qui tourne.</p>
        <p>À droite, le film d'un moteur vu du bout. Les deux aimants du stator sont fixes ; la bobine du milieu tourne, tourne, tourne… Tout ce livre sert à comprendre <b>pourquoi elle ne s'arrête jamais</b>.</p>
        <p class="etiquette">Couleurs du film : rouge = pôle nord, bleu = pôle sud. Ce dessin est un schéma : un vrai moteur est plus compliqué.</p>`,
      entree: (app, livre) => film(app, livre, { mode: 'collecteur' }),
    },
    {
      titre: 'Les aimants se courent après',
      texte: `<p>Tout aimant a deux ${POLE}s : un <b>nord</b> et un <b>sud</b>.</p>
        <p>La règle à retenir : <b>deux pôles différents s'attirent</b> (nord + sud), <b>deux pôles pareils se repoussent</b> (nord + nord, sud + sud).</p>
        <p>Essaie à droite, puis retourne un aimant et recommence.</p>
        <button class="montre" data-action="approcher">Montre-moi</button>
        <div data-quand="repousse" class="cache"><p>Tu as senti l'idée ? Un moteur, c'est un aimant qui en <b>poursuit</b> un autre… sans jamais le rattraper.</p></div>
        ${securite('Les aimants très forts (néodyme) peuvent pincer les doigts et se casser en éclats s\'ils claquent l\'un contre l\'autre. On les approche doucement.')}`,
      entree: (app, livre) => deuxAimants(app, livre),
      actions: { approcher: (app) => app.aimants.approcher() },
    },
    {
      chapitre: 'Le problème',
      titre: 'Une bobine qui s\'arrête en face',
      texte: `<p>Mettons une bobine au milieu des deux aimants, et allumons-la : elle devient un électroaimant (livre <a href="livre.html?l=robots/electroaimant">L'aimant qu'on allume</a>), avec un bout nord et un bout sud.</p>
        <p>Son bout nord est attiré par l'aimant sud. Elle tourne… Une hypothèse avant d'allumer :</p>
        <div data-hypothese="arret"></div>
        <div data-quand="hypothese-arret" class="cache"><button class="montre" data-action="sans">Montre-moi encore</button></div>
        <div data-quand="arrete" class="cache"><p><b>Elle s'arrête</b>, pile en face, nord contre sud, après quelques balancements. Elle a « gagné » : plus rien ne la pousse. Ce n'est pas un moteur, c'est une boussole !</p></div>`,
      entree: (app, livre) => {
        film(app, livre, { mode: 'fixe', auto: true });
        app.rotor.etat.allume = false; app.rotor.dessiner(); // éteinte : on allume après l'hypothèse
        avantDeVoir(livre, {
          id: 'arret', question: 'On allume la bobine, sans rien d\'autre. Elle…',
          rappel: ['Deux pôles différents s\'attirent, deux pôles pareils se repoussent.', 'Allumée, la bobine a un bout nord et un bout sud.'],
          choix: [{ v: 'fin', t: 'tourne sans fin', icone: '🔄' }, { v: 'face', t: 's\'arrête, un bout en face d\'un aimant', icone: '🧲' }, { v: 'hasard', t: 's\'arrête n\'importe où', icone: '🎲' }],
          pourquoi: [
            { v: 'colle', t: 'Son nord va vers le sud… et s\'y colle', juste: true },
            { v: 'elan', t: 'Avec son élan, elle continue', retour: 'Elle a un peu d\'élan : elle dépasse et se balance… mais l\'aimant la ramène, et elle finit collée en face.' },
          ],
          reponse: 'face', motResultat: 'Ce qui se passe',
          reveler: () => { app.rotor.relancer(); return new Promise((ok) => { app.attente = setTimeout(ok, 2500); }); },
        }, { bloques: app.rotor.boutons });
      },
      actions: { sans: (app) => app.rotor.relancer() },
    },
    {
      chapitre: 'L\'astuce',
      titre: 'Le collecteur : changer de sens au bon moment',
      texte: `<p>Dans le livre de l'électroaimant, tu as vu que si on <b>retourne le courant</b>, le nord et le sud de la bobine s'échangent.</p>
        <p>L'astuce géniale : juste quand la bobine arrive en face, on inverse le courant. Son nord devient un sud… et il est repoussé ! Elle repart pour un demi-tour.</p>
        <p>C'est le travail du ${COLLECTEUR} : un anneau de cuivre coupé en deux, sur lequel frottent deux ${BALAIS}. Il inverse le courant <b>à chaque demi-tour</b> ${src('collecteur')}. Les balais sont souvent en carbone ${src('balais')}.</p>
        <button class="montre" data-action="avec">Montre-moi le moteur complet</button>
        <div data-quand="tourne" class="cache"><p>Ça y est, il tourne sans fin ! Regarde les deux demi-anneaux au centre : l'orange est celui qui touche le balai +.</p></div>`,
      entree: (app, livre) => film(app, livre, { mode: 'collecteur', auto: true }),
      actions: { avec: (app) => app.rotor.relancer() },
    },
    {
      titre: 'Sois le collecteur !',
      texte: `<p>Avant les collecteurs, il fallait l'inverser à la main… Avant de jouer, réfléchis :</p>
        <div data-hypothese="inversions"></div>
        <div data-quand="hypothese-inversions" class="cache"><p>À toi : appuie sur <b>🔄 Inverser le courant</b> au bon moment pour que la bobine fasse <b>3 tours</b>.</p>
        <p>Indice : inverse quand un bout de la bobine passe <b>pile en face</b> d'un aimant. Le bouton 🐢 Ralenti aide beaucoup.</p></div>
        <div data-quand="manuel" class="cache"><p>🎉 Bravo, 3 tours ! Tu as fait à la main ce que le collecteur fait des milliers de fois par minute sans se fatiguer.</p></div>`,
      entree: (app, livre) => {
        film(app, livre, { mode: 'manuel', auto: true });
        avantDeVoir(livre, {
          id: 'inversions', question: 'Pour que la bobine tourne sans s\'arrêter, combien de fois faut-il inverser le courant <b>pendant un tour</b> ?',
          rappel: ['La bobine s\'arrête quand un de ses bouts arrive en face d\'un aimant.', 'Inverser le courant échange le nord et le sud de la bobine.'],
          nombre: { min: 0, max: 8, pas: 1, depart: 1, unite: 'fois' }, tolerance: 0,
          pourquoi: [
            { v: 'deux', t: 'Un bout passe en face d\'un aimant deux fois par tour', juste: true },
            { v: 'un', t: 'Une fois par tour, au départ', retour: 'Après une inversion, la bobine fait un demi-tour… et arrive en face de l\'autre aimant : il faut inverser encore.' },
            { v: 'beaucoup', t: 'Le plus souvent possible', retour: 'Trop tôt, l\'inversion freine la bobine au lieu de la pousser : le bon moment compte.' },
          ],
          reponse: 2,
          expliquer: () => 'Une inversion à chaque demi-tour : quand un bout arrive en face de l\'aimant de gauche, puis de celui de droite. Le collecteur fait exactement ça.',
        }, { bloques: app.rotor.boutons });
      },
    },
    {
      titre: 'Le film, image par image',
      texte: `<p>Regardons un tour du moteur en quatre images, comme une bande dessinée. Avance avec <b>Image suivante</b>.</p>
        <p>Suis le bout de la bobine qui commence en bleu : il change de couleur quand le collecteur inverse le courant.</p>
        <button class="montre" data-action="suivante">Image suivante</button>`,
      entree: (app, livre) => imageParImage(app, livre),
      actions: { suivante: (app) => app.film.montrer((app.film.k ?? 0) + 1) },
    },
    {
      chapitre: 'Les vrais moteurs',
      titre: 'Trois bobines, et pas de balais',
      texte: `<p>Les petits moteurs des jouets n'ont pas une bobine mais <b>trois</b> ${src('troisPoles')}. Comme ça, ils démarrent dans n'importe quelle position.</p>
        <p>Un défaut des balais : ils frottent, donc ils <b>s'usent</b>, font de la poussière, et il faut un jour les changer ${src('usure')}.</p>
        <p>Les moteurs <b>sans balais</b> retournent le problème : les aimants tournent, les bobines restent fixes, et une puce électronique remplace le collecteur ${src('sansBalaisControleur')}. On les trouve dans les drones et les modèles réduits volants ${src('sansBalaisDrones')}.</p>`,
      entree: (app) => versions(app),
    },
    {
      titre: 'Et pour tourner à l\'envers ?',
      texte: `<p>Un robot doit pouvoir reculer. Une hypothèse : si on retourne la pile, que fait le moteur ?</p>
        <div data-hypothese="envers"></div>
        <div data-quand="envers" class="cache"><p>Il tourne <b>à l'envers</b> ! Tous les pôles de la bobine s'échangent, donc toutes les poussées changent de côté.</p>
        <p>Mais un robot ne peut pas retourner sa pile tout seul… Le livre <a href="livre.html?l=robots/vitesse-sens">Plus vite, moins vite, à l'envers</a> montre l'astuce électronique : le pont en H.</p></div>`,
      entree: (app, livre) => {
        film(app, livre, { mode: 'collecteur' });
        avantDeVoir(livre, {
          id: 'envers', question: 'On retourne la pile. Le moteur…',
          rappel: 'Retourner le courant échange le nord et le sud de la bobine (livre de l\'électroaimant).',
          choix: [{ v: 'arret', t: 's\'arrête', icone: '⏹' }, { v: 'pareil', t: 'tourne pareil', icone: '↻' }, { v: 'envers', t: 'tourne à l\'envers', icone: '↺' }],
          pourquoi: [
            { v: 'poles', t: 'Les pôles de la bobine s\'échangent : toutes les poussées changent de côté', juste: true },
            { v: 'collecteur', t: 'Le collecteur remet tout dans le bon sens', retour: 'Le collecteur inverse au bon moment… mais en partant de l\'autre sens : il garde le nouveau sens.' },
            { v: 'casse', t: 'Le moteur n\'aime pas le courant à l\'envers', retour: 'Un petit moteur à aimants ne craint rien : il tourne juste dans l\'autre sens.' },
          ],
          reponse: 'envers', motResultat: 'Ce qui se passe',
          reveler: () => { app.rotor.etat.sens = -app.rotor.etat.sens; app.rotor.dessiner(); livre.signaler('envers'); },
          expliquer: () => 'Regarde le film : il ralentit, puis repart dans l\'autre sens.',
          apres: (b) => { if (b.pari === 'envers') livre.reussir('envers'); },
        }, { bloques: [app.rotor.bouton('Retourner la pile')] });
      },
    },
    {
      chapitre: 'Histoire',
      titre: 'Faraday, Sturgeon et les autres',
      texte: `<p>Le ${F.faraday.v[0]} septembre ${F.faraday.v[1]}, l'Anglais Michael Faraday montre pour la première fois un fil qui tourne tout seul autour d'un aimant grâce à l'électricité ${src('faraday')}. C'est le « moteur homopolaire », le plus simple du monde : tu peux en <a href="livre.html?l=robots/moteur-simple">fabriquer un</a> avec un adulte.</p>
        <p>En ${F.sturgeonMoteur.v}, William Sturgeon (celui de l'électroaimant) construit le premier moteur <b>avec collecteur</b> capable de faire tourner des machines ${src('sturgeonMoteur')}.</p>
        <p>Depuis, le principe n'a pas changé : <b>des aimants qui se courent après, et un collecteur (ou une puce) qui inverse le courant au bon moment</b>.</p>`,
      entree: (app, livre) => film(app, livre, { mode: 'collecteur' }),
    },
  ],
};
