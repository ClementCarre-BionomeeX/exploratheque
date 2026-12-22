// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Des milliards de spores » : combien de spores, le voyage dans le vent, la simulation « chaque spore a une
// toute petite chance de germer » (événements rares × nombres énormes), et la vraie expérience de la sporée (avec un adulte).
import { el, nombre } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, bouton, svg, vig, vigRangee } from '../champignons/champignons.js';
import { attendus, tirerGermes } from '../champignons/modeles.js';
import { commentLire, zoneLecture, lisible } from '../../../commun/lire-graphique.js';
import { placerHypothese } from '../../../commun/hypothese.js';

const SECONDES_PAR_AN = 365.25 * 24 * 3600;
const COULEURS_SPOREE = [{ v: 'blanche', t: 'Blanche', icone: '⚪' }, { v: 'rose', t: 'Rose', icone: '🩷' }, { v: 'brune', t: 'Brun foncé', icone: '🟤' }, { v: 'noire', t: 'Noire', icone: '⚫' }];
/** Hypothèse « De quelle couleur sera la sporée ? » : posée avant l'expérience (p. 6), remontrée à la p. 7 */
function hypotheseSporee(app, livre) {
  return placerHypothese(livre, {
    id: 'couleur-sporee', question: 'Ton champignon de Paris a des lamelles brunes. De quelle couleur sera sa sporée ?',
    rappel: ['La sporée, c\'est la poudre des spores tombées des lamelles.', 'Les sporées peuvent être blanches, roses, brunes, brun-violet ou noires ; les blanches sont les plus nombreuses.'],
    choix: COULEURS_SPOREE,
    pourquoi: [
      { v: 'lamelles', t: 'Les lamelles brunes sont couvertes de spores brunes', juste: true },
      { v: 'nombreuses', t: 'Les sporées blanches sont les plus nombreuses', retour: 'Bien raisonné pour un champignon inconnu ! Mais ici, un indice est plus fort : les lamelles du champignon de Paris brunissent… parce qu\'elles se couvrent de spores brunes.' },
    ],
    reponse: 'brune',
    expliquer: () => 'Elle se voit mieux sur la partie blanche du papier.',
    reveler: (pari, { restaure }) => { app.sporeeVerrou = true; app.montrerExperience(restaure ? app.etapeCourante : 5); },
  });
}

// Curseurs du jeu : nombre de spores et chance de germer (RÉGLAGES DU JEU, pas des mesures)
const NOMBRES = [10, 100, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 4.65e9, 1e10, 1e11, 1e12, 5e12];
const CHANCES = [1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9];

/** Écrit un grand nombre en mots : 4 650 000 000 → « 4,65 milliards » */
function enMots(x) {
  const paliers = [[1e12, 'mille milliards'], [1e9, 'milliard'], [1e6, 'million'], [1e3, 'mille']];
  for (const [v, mot] of paliers) {
    if (x >= v) {
      const k = x / v;
      if (mot === 'mille') return nombre(x);
      if (mot === 'mille milliards') return `${nombre(k, 2)} mille milliards`;
      return `${nombre(k, 2)} ${mot}${k >= 2 ? 's' : ''}`;
    }
  }
  return nombre(x);
}
/** « 100 spores », mais « 4,65 milliards de spores » : après million et milliard, il faut « de » */
const deSpores = (x) => `${enMots(x)}${x >= 1e6 ? ' de' : ''} spores`;
const chanceEnMots = (p) => `1 chance sur ${enMots(Math.round(1 / p))}`;

/** Schéma d'un chapeau coupé : lamelles, basides et leurs 4 spores */
function schemaUsine() {
  const s = svg('svg', { viewBox: '0 0 520 260', class: 'ch-toile', role: 'img', 'aria-label': 'Schéma : chapeau coupé, lamelles, baside portant 4 spores' });
  s.append(svg('text', { x: 8, y: 18, 'font-size': 13, fill: '#6b6052' }, 'schéma (pas à l\'échelle)'));
  // chapeau en coupe
  s.append(svg('path', { d: 'M20 120 Q130 20 240 120 Z', fill: '#c99a6b', stroke: '#6b4a2e', 'stroke-width': 2 }));
  for (let i = 0; i < 14; i++) { const x = 34 + i * 14.5; s.append(svg('line', { x1: x, y1: 120, x2: x + 3, y2: 98 - Math.sin((i / 13) * Math.PI) * 30, stroke: '#7a5232', 'stroke-width': 3 })); }
  s.append(svg('rect', { x: 120, y: 120, width: 20, height: 110, fill: '#e8d9bd', stroke: '#6b4a2e' }));
  s.append(svg('text', { x: 130, y: 250, 'text-anchor': 'middle', 'font-size': 14, fill: '#2b2620' }, 'le chapeau coupé'));
  // loupe
  s.append(svg('circle', { cx: 175, cy: 110, r: 14, fill: 'none', stroke: '#2f6db5', 'stroke-width': 3 }), svg('line', { x1: 189, y1: 110, x2: 290, y2: 70, stroke: '#2f6db5', 'stroke-dasharray': '6 4', 'stroke-width': 2 }));
  // zoom : une lamelle avec des basides
  s.append(svg('rect', { x: 290, y: 30, width: 220, height: 200, rx: 14, fill: '#fff8ea', stroke: '#2f6db5', 'stroke-width': 2 }));
  s.append(svg('rect', { x: 300, y: 190, width: 200, height: 22, fill: '#c99a6b' }));
  for (let i = 0; i < 4; i++) {
    const x = 325 + i * 50;
    s.append(svg('path', { d: `M${x - 9} 190 Q${x - 11} 150 ${x} 140 Q${x + 11} 150 ${x + 9} 190 Z`, fill: '#e9cfa6', stroke: '#7a5232' }));
    for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * 0.45; s.append(svg('line', { x1: x, y1: 142, x2: x + Math.cos(a) * 16, y2: 142 + Math.sin(a) * 16, stroke: '#7a5232', 'stroke-width': 1.5 }), svg('ellipse', { cx: x + Math.cos(a) * 21, cy: 142 + Math.sin(a) * 21, rx: 4, ry: 5.5, fill: '#5a3a22' })); }
  }
  s.append(svg('text', { x: 400, y: 62, 'text-anchor': 'middle', 'font-size': 14, fill: '#2b2620' }, 'des basides,'), svg('text', { x: 400, y: 80, 'text-anchor': 'middle', 'font-size': 14, fill: '#2b2620' }, 'chacune avec 4 spores'));
  return s;
}

export default {
  titre: 'Des milliards de spores',
  sousTitre: 'des événements très rares, mais des nombres énormes',
  async monter(zone, livre) {
    const app = await preparer(zone);
    app.jeu = { n: 9, c: 5, essais: [] }; // indices dans NOMBRES, CHANCES
    app.vent = null;
    app.stopVent = () => { if (app.vent) cancelAnimationFrame(app.vent); app.vent = null; };

    app.montrerUsine = () => {
      app.vider(); app.titre('Une usine à spores');
      app.scene.append(schemaUsine(), el('div', { class: 'ch-photos' },
        photo('sporee', 'Une sporée : la poudre de spores tombée d\'un chapeau sur du papier.'),
        photo('vesse-geante', 'Une vesse-de-loup géante : environ 5 000 milliards de spores à l\'intérieur.')));
    };

    app.montrerCompte = (quoi = 'ganoderme', { cache = false } = {}) => {
      app.vider(); app.titre('Si tu comptais une spore par seconde…');
      const n = quoi === 'vesse' ? 5e12 : 4.65e9;
      const secondesParAn = SECONDES_PAR_AN;
      const ans = n / secondesParAn;
      app.scene.append(
        el('div', { class: 'ch-carte' },
          el('div', { class: 'ch-compteur' }, `${enMots(n)} de spores`),
          el('p', { html: quoi === 'vesse' ? 'dans une vesse-de-loup géante' : 'en 24 heures, sur un carré de 10 cm × 10 cm de ganoderme' }),
          el('p', { class: cache ? 'ch-cache-reponse' : '', 'aria-hidden': cache ? 'true' : null, html: `En comptant <b>une spore par seconde</b>, jour et nuit, sans jamais dormir, il te faudrait environ <b>${cache ? '???' : nombre(ans)} ans</b>.` }),
          cache ? el('small', {}, '🔒 La réponse apparaît quand ton hypothèse est verrouillée.') : el('small', {}, `(calcul : ${enMots(n)} ÷ ${nombre(secondesParAn)} secondes dans une année)`)),
        photo(quoi === 'vesse' ? 'vesse-geante' : 'ganoderme', quoi === 'vesse' ? 'Vesse-de-loup géante (Calvatia gigantea).' : 'Ganoderme aplani (Ganoderma applanatum), un champignon qui pousse sur le bois.'));
      if (!cache) app.outils.append(bouton('🍄 Ganoderme', () => app.montrerCompte('ganoderme'), { classe: quoi === 'ganoderme' ? 'actif' : '' }), bouton('⚪ Vesse-de-loup géante', () => app.montrerCompte('vesse'), { classe: quoi === 'vesse' ? 'actif' : '' }));
    };

    app.montrerVent = (forceInitiale = 2) => {
      app.vider(); app.titre('Le voyage des spores (schéma)');
      app.stopVent();
      const W = 600; const H = 300;
      const toile = el('canvas', { class: 'ch-toile', width: W, height: H, style: { background: 'linear-gradient(#bfe0f5, #eaf6fd 70%, #7fb069 70%)' } });
      const ctx = toile.getContext('2d');
      let force = forceInitiale;
      const reglage = el('input', { type: 'range', min: 0, max: 5, step: 1, value: force, 'aria-label': 'Force du vent' });
      const nomForce = el('b', {});
      const nommer = () => { nomForce.textContent = ['pas de vent', 'brise', 'petit vent', 'vent', 'grand vent', 'tempête'][force]; };
      reglage.addEventListener('input', () => { force = Number(reglage.value); nommer(); });
      nommer();
      const spores = [];
      let loin = 0;
      const tour = () => {
        for (let i = 0; i < 3; i++) spores.push({ x: 70, y: 196, vx: 0.2 + Math.random() * 0.4, vy: -0.3 - Math.random() * 0.6 });
        ctx.clearRect(0, 0, W, H);
        // champignon
        ctx.fillStyle = '#e8d9bd'; ctx.fillRect(64, 196, 12, 14); ctx.fillStyle = '#b5652f'; ctx.beginPath(); ctx.ellipse(70, 196, 26, 12, 0, Math.PI, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = 'rgba(70,40,20,.75)';
        for (const s of spores) {
          s.vx += (force * 0.06 - s.vx * 0.02) + (Math.random() - 0.5) * 0.05 * (1 + force);
          s.vy += (Math.random() - 0.52) * 0.08 * (1 + force) + 0.004;
          s.x += s.vx; s.y += s.vy;
          if (s.y > 208) { s.y = 208; s.vx *= 0.3; }
          ctx.fillRect(s.x, s.y, 2, 2);
          if (s.x > loin) loin = s.x;
        }
        for (let i = spores.length - 1; i >= 0; i--) if (spores[i].x > W + 5 || spores[i].y < -5 || spores.length > 900) spores.splice(i, 1);
        ctx.fillStyle = '#2b2620'; ctx.font = '14px system-ui, sans-serif'; ctx.fillText('schéma : chaque point = beaucoup de spores', 10, 20);
        if (toile.isConnected) app.vent = requestAnimationFrame(tour);
      };
      app.scene.append(commentLire('sporee-vent', 'ce schéma du vent', [
        'C\'est un <b>schéma</b>, pas à l\'échelle : le champignon est à gauche, le ciel en haut, le sol en bas.',
        'Chaque petit point marron représente <b>beaucoup</b> de spores à la fois (on ne pourrait pas en dessiner des milliards).',
        'Le vent souffle vers la <b>droite</b>. Le curseur règle sa force, de « pas de vent » à « tempête ».',
        'Les spores qui sortent du cadre à droite sont parties <b>très loin</b> ; celles qui touchent le sol sont retombées près du champignon.']),
        toile, el('div', { class: 'ch-glissiere' }, el('span', {}, '💨 Force du vent :'), reglage, nomForce));
      app.vent = requestAnimationFrame(tour);
    };

    // bloque : avant l'hypothèse de la page, la moyenne calculée est cachée et « Lâcher » est bloqué (app.debloquer())
    app.montrerJeu = ({ bloque = false } = {}) => {
      app.stopVent();
      let bloqueJeu = bloque;
      app.vider(); app.titre('Chaque spore tente sa chance');
      const J = app.jeu;
      const champ = el('canvas', { class: 'ch-toile', width: 600, height: 220, style: { background: '#7fb069' } });
      const ctx = champ.getContext('2d');
      const lNombre = el('b', {}); const lChance = el('b', {}); const lAttendu = el('div', { class: 'ch-carte' });
      const rN = el('input', { type: 'range', min: 0, max: NOMBRES.length - 1, step: 1, value: J.n, 'aria-label': 'Nombre de spores' });
      const rC = el('input', { type: 'range', min: 0, max: CHANCES.length - 1, step: 1, value: J.c, 'aria-label': 'Chance de germer' });
      const histo = el('div', {});
      const lecture = zoneLecture('Lâche les spores, puis touche un essai pour le lire en phrase.');
      const lire = commentLire('sporee-chance', 'ce jeu', [
        'Le pré vert montre les <b>nouveaux champignons</b> qui ont poussé après un lâcher (au plus 300 dessinés ; s\'il y en a plus, le nombre est écrit en bas).',
        'Les deux curseurs ne vont pas de 1 en 1 : à chaque cran, le nombre de spores est <b>multiplié par 10</b> (10, 100, 1 000…), et la chance est <b>divisée par 10</b> (1 sur 10, 1 sur 100…). Le nombre exact est écrit à côté.',
        'La boîte « En moyenne » fait le calcul : nombre de spores × chance.',
        'Chaque pastille de « Tes essais » est un lâcher : le nombre de champignons obtenus cette fois-là (verte s\'il y en a au moins un). Touche-la pour la lire. Les 12 derniers essais sont gardés.']);
      const maj = () => {
        const n = NOMBRES[J.n]; const c = CHANCES[J.c];
        lNombre.textContent = deSpores(n);
        lChance.textContent = chanceEnMots(c);
        const m = attendus(n, c);
        if (bloqueJeu) { lAttendu.innerHTML = '🔒 Le calcul de la moyenne apparaît quand ton hypothèse est verrouillée.'; histo.replaceChildren(); return; }
        lAttendu.innerHTML = `En moyenne : ${enMots(n)} × (${chanceEnMots(c)}) = <b>${m < 0.01 ? 'presque 0' : nombre(m, m < 10 ? 2 : 0)}</b> nouveau(x) champignon(s).`;
        const debut = Math.max(0, J.essais.length - 12);
        histo.replaceChildren(...(J.essais.length ? [el('span', {}, 'Tes essais : '), ...J.essais.slice(debut).map((k, i) => lisible(el('span', { class: `pastille ${k > 0 ? 'bon' : ''}` }, nombre(k)),
          `Essai n° ${debut + i + 1} : ${deSpores(n)} lâchées, et <b>${nombre(k)}</b> nouveau(x) champignon(s). La moyenne attendue était ${m < 0.01 ? 'presque 0' : nombre(m, m < 10 ? 2 : 0)} : ${k === 0 ? 'rien cette fois, c\'est le hasard.' : 'le hasard fait un peu plus ou un peu moins à chaque essai.'}`, lecture))] : []));
      };
      rN.addEventListener('input', () => { J.n = Number(rN.value); J.essais = []; maj(); });
      rC.addEventListener('input', () => { J.c = Number(rC.value); J.essais = []; maj(); });
      const dessinerChamp = (k) => {
        ctx.clearRect(0, 0, 600, 220);
        ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 400; i++) ctx.fillRect((i * 137) % 600, (i * 71) % 220, 1, 4);
        const montres = Math.min(k, 300);
        ctx.font = '18px system-ui, "Noto Color Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
        for (let i = 0; i < montres; i++) ctx.fillText('🍄', 12 + Math.random() * 576, 12 + Math.random() * 196);
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 190, 600, 30); ctx.fillStyle = '#fff'; ctx.font = '15px system-ui, sans-serif';
        ctx.fillText(k > 300 ? `${nombre(k)} nouveaux champignons (on en dessine 300)` : `${nombre(k)} nouveau(x) champignon(s)`, 300, 205);
      };
      const lancer = () => {
        const k = tirerGermes(NOMBRES[J.n], CHANCES[J.c]);
        J.essais.push(k); dessinerChamp(k); maj();
        livre.signaler('lancer', { k, n: NOMBRES[J.n], c: CHANCES[J.c], essais: J.essais.length });
      };
      app.scene.append(lire, champ,
        el('div', { class: 'ch-glissiere' }, el('span', {}, '🌬️ Spores lâchées :'), rN, lNombre),
        el('div', { class: 'ch-glissiere' }, el('span', {}, '🎲 Chance de germer (réglage du jeu) :'), rC, lChance),
        lAttendu, histo, lecture);
      const bLancer = bouton('🎲 Lâcher les spores !', lancer, { classe: 'vert' });
      const curseursActifs = () => { bLancer.disabled = bloqueJeu; rN.disabled = bloqueJeu; rC.disabled = bloqueJeu; };
      app.outils.append(bLancer);
      app.debloquer = () => { bloqueJeu = false; curseursActifs(); maj(); };
      curseursActifs();
      app.regler = (n, c) => { J.n = NOMBRES.indexOf(n); J.c = CHANCES.indexOf(c); J.essais = []; rN.value = J.n; rC.value = J.c; maj(); dessinerChamp(0); };
      app.lancer = lancer;
      maj(); dessinerChamp(0);
    };

    app.montrerExperience = (etape = 0) => {
      app.stopVent();
      app.etapeCourante = etape;
      app.vider(); app.titre('L\'expérience de la sporée');
      const etapes = [
        '🧑‍🤝‍🧑 Avec un adulte. Prends un champignon de Paris acheté au magasin, bien ouvert, aux lamelles brunes (pas un champignon cueilli dehors).',
        '🧤 Mets des gants (ou lave-toi les mains avant et après). On ne goûte jamais, on ne le met pas à la bouche.',
        '✂️ L\'adulte coupe le pied au ras du chapeau.',
        '📄 Pose le chapeau, lamelles en dessous, sur une feuille moitié blanche, moitié noire.',
        '🥣 Recouvre-le d\'un bol (pour éviter les courants d\'air) et attends quelques heures, ou toute une nuit.',
        '🔍 Soulève doucement le bol et le chapeau : observe la sporée ! Puis jette le chapeau et lave-toi les mains.',
      ];
      const liste = el('ol', { class: 'ch-etapes' }, ...etapes.map((t, i) => el('li', { class: i === etape ? 'ici' : '' }, t)));
      // schéma de la sporée qui se forme
      const s = svg('svg', { viewBox: '0 0 300 170', class: 'ch-toile', role: 'img', 'aria-label': 'Schéma de la sporée qui apparaît sur le papier' });
      s.append(svg('rect', { x: 20, y: 20, width: 130, height: 130, fill: '#fff', stroke: '#ccc' }), svg('rect', { x: 150, y: 20, width: 130, height: 130, fill: '#222' }));
      const fin = etape >= 5;
      const dessinSporee = () => {
        const g = svg('g', {});
        for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI; g.append(svg('line', { x1: 150 + Math.cos(a) * 14, y1: 85 + Math.sin(a) * 14, x2: 150 + Math.cos(a) * 58, y2: 85 + Math.sin(a) * 58, stroke: '#4a2a18', 'stroke-width': 2.2, opacity: 0.85 })); }
        return g;
      };
      if (fin) s.append(dessinSporee());
      else if (etape >= 3) s.append(svg('circle', { cx: 150, cy: 85, r: 62, fill: '#c9a27a', stroke: '#7a5232', 'stroke-width': 2 }));
      if (etape === 4) s.append(svg('path', { d: 'M70 150 Q150 -30 230 150 Z', fill: 'rgba(200,220,240,.55)', stroke: '#6b8aa8', 'stroke-width': 2 }));
      s.append(svg('text', { x: 150, y: 166, 'text-anchor': 'middle', 'font-size': 12, fill: '#6b6052' }, 'schéma'));
      app.scene.append(s, liste);
      // la dernière étape (le résultat) vient après l'hypothèse sur la couleur
      const suivante = bouton('Étape suivante ▶', () => { app.montrerExperience(Math.min(5, etape + 1)); if (etape + 1 >= 5) livre.signaler('sporeeFinie'); }, { classe: 'principal' });
      if (etape === 4 && !app.sporeeVerrou) { suivante.disabled = true; suivante.title = 'Verrouille d\'abord ton hypothèse sur la couleur'; }
      app.outils.append(bouton('◀ Étape', () => app.montrerExperience(Math.max(0, etape - 1))), suivante);
      if (etape === 4 && !app.sporeeVerrou) app.info('🔒 Avant de soulever le bol : quelle couleur prévois-tu ? Verrouille ton hypothèse (page de gauche).');
    };
    return app;
  },
  pages: [
    {
      chapitre: 'Combien', titre: 'Une usine à spores',
      texte: `${vig('champignon-de-paris')}<p>Sous le chapeau d'un champignon, il y a des <span class="mot" data-def="Les fines lames sous le chapeau, comme les pages d'un livre.">lamelles</span>. Sur ces lamelles, des millions de petites cellules en forme de massue, les <span class="mot" data-def="Mot savant : la cellule qui fabrique les spores chez les champignons à lamelles. Au pluriel : des basides.">basides</span>, fabriquent les spores.</p>
        <p>Chaque baside porte en général <b>4 spores</b>. Et il y a des <b>millions</b> de basides sous un chapeau : certains champignons à lamelles libèrent des <b>milliards</b> de spores !</p>
        <p>Une spore est minuscule : de <b>3 à 20 micromètres</b> (millièmes de millimètre). Il faut un microscope pour en voir une seule.</p>
        <p>Petit clin d'œil : le champignon de Paris porte en général <b>2 spores</b> par baside, d'où son nom latin <i>bisporus</i> (« deux spores »).</p>
        ${RAPPEL}`,
      entree(app) { app.montrerUsine(); },
    },
    {
      chapitre: 'Combien', titre: 'Des milliards de milliards',
      texte: `<p>Des scientifiques ont compté (en échantillons, puis en calculant) :</p>
        <ul><li>un <b>ganoderme</b> (un champignon dur qui pousse sur les arbres) peut lâcher <b>4,65 milliards</b> de spores en <b>24 heures</b>… sur un petit carré de <b>10 cm sur 10 cm</b> de son dessous !</li>
        <li>une <b>vesse-de-loup géante</b> fabrique environ <b>5 000 milliards</b> de spores.</li></ul>
        <div data-hypothese="compter"></div>
        <div data-quand="hypothese-compter" class="cache"><button class="montre" data-action="ganoderme">Montre-moi le calcul</button>
        <button class="montre" data-action="vesse">Et pour la vesse-de-loup ?</button></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.montrerCompte('ganoderme', { cache: true });
        placerHypothese(livre, {
          id: 'compter', question: 'Tu comptes les 4,65 milliards de spores du ganoderme, une par seconde, jour et nuit. Il te faudrait combien d\'années ?',
          rappel: ['Une année ≈ 31,5 millions de secondes (365 jours × 24 heures × 3 600 secondes).', 'Un milliard = mille millions.'],
          nombre: { min: 0.1, max: 1e6, echelle: 'log', depart: 10, unite: 'ans', reperes: [{ v: 1, t: '1 an' }, { v: 100, t: '100 ans' }, { v: 10000, t: '10 000 ans' }] },
          tolerance: 2, reponse: Math.round(4.65e9 / SECONDES_PAR_AN),
          pourquoi: [
            { v: 'diviser', t: 'Je divise le nombre de spores par les secondes d\'une année', juste: true },
            { v: 'vite', t: 'Une par seconde, ça va vite : quelques jours', retour: 'Une journée n\'a « que » 86 400 secondes : il en faudrait plus de 50 000 pour compter 4,65 milliards.' },
          ],
          expliquer: () => `4 650 000 000 ÷ 31 557 600 ≈ <b>${nombre(Math.round(4.65e9 / SECONDES_PAR_AN))} ans</b> : plus qu'une vie entière.`,
          reveler: () => app.montrerCompte('ganoderme'),
        });
      },
      actions: { ganoderme(app) { app.montrerCompte('ganoderme'); }, vesse(app) { app.montrerCompte('vesse'); } },
    },
    {
      chapitre: 'Le voyage', titre: 'Le voyage dans le vent',
      texte: `<p>Une spore est si légère qu'elle flotte dans l'air. Le <b>vent</b> est le moyen de voyage le plus courant des spores.</p>
        <ul><li>Les spores partent surtout quand l'air est <b>humide</b>, la nuit ou avant l'aube.</li>
        <li>Le vent peut porter des spores à travers un continent, et même <b>d'un continent à l'autre</b> : c'est comme cela que certaines maladies des plantes voyagent.</li>
        <li>On a trouvé dans l'air environ <b>40 000</b> sortes de champignons !</li></ul>
        <button class="montre" data-action="tempete">Montre-moi avec un grand vent</button>
        <p>Dans le schéma, la plupart des spores retombent près du champignon ; quelques-unes, emportées très haut, partent très loin.</p>
        ${RAPPEL}`,
      entree(app) { app.montrerVent(2); },
      sortie(app) { app.stopVent(); },
      actions: { tempete(app) { app.montrerVent(4); } },
    },
    {
      chapitre: 'La chance', titre: 'Une toute petite chance',
      texte: `<p>Pourquoi fabriquer autant de spores ? Parce que presque toutes <b>échouent</b> : elles tombent sur une pierre, sur une route, dans l'eau, il fait trop sec, ou une autre bestiole les mange.</p>
        <p>Imaginons que chaque spore a <b>1 chance sur 1 million</b> de devenir un nouveau champignon. C'est un <b>réglage du jeu</b> : personne ne connaît la vraie valeur, elle change selon l'espèce et l'endroit.</p>
        <p>C'est comme lancer un <a href="livre.html?l=probabilites/attendre-le-6">dé</a> géant à un million de faces pour <b>chaque</b> spore !</p>
        <div data-hypothese="peu"></div>
        <div data-quand="hypothese-peu" class="cache"><p>Avec seulement 1 000 spores et 1 chance sur 1 million, il ne se passe presque jamais rien. Lance plusieurs fois, et change les curseurs !</p>
        <button class="montre" data-action="peu">Relance avec 1 000 spores</button></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.montrerJeu({ bloque: true }); app.regler(1000, 1e-6);
        placerHypothese(livre, {
          id: 'peu', question: 'On lâche 1 000 spores ; chacune a 1 chance sur 1 million de germer. Combien de nouveaux champignons ?',
          rappel: ['En moyenne : nombre de spores × chance.', '1 000 × (1 sur 1 million) = 1 sur 1 000.'],
          choix: [{ v: 'aucun', t: 'Presque toujours aucun', icone: '0️⃣' }, { v: 'un', t: 'Environ 1', icone: '1️⃣' }, { v: 'beaucoup', t: 'Des centaines', icone: '🍄' }],
          pourquoi: [
            { v: 'calcul', t: '1 000 × 1 sur 1 million, c\'est bien moins que 1', juste: true },
            { v: 'mille', t: '1 000 spores, c\'est beaucoup', retour: '1 000, c\'est beaucoup pour nous… mais la chance est de 1 sur 1 million : il faudrait 1 000 fois plus de spores pour en attendre 1.' },
          ],
          reponse: 'aucun',
          expliquer: () => 'En moyenne, 1 nouveau champignon tous les 1 000 lâchers.',
          reveler: (pari, { restaure }) => { app.debloquer(); if (!restaure) app.lancer(); },
        });
      },
      actions: { peu(app) { app.regler(1000, 1e-6); app.lancer(); } },
    },
    {
      chapitre: 'La chance', titre: 'Rare × énorme = presque sûr',
      texte: `<p>Maintenant, garde la même chance (1 sur 1 million)… mais lâche les <b>4,65 milliards</b> de spores du ganoderme en <b>24 heures</b>.</p>
        <div data-hypothese="beaucoup"></div>
        <div data-quand="hypothese-beaucoup" class="cache"><p>Des milliers de nouveaux champignons ! Pour savoir combien en moyenne, on <b>multiplie</b> : nombre de spores × chance.</p>
        <div class="encadre retiens">Un événement <b>très rare</b>, répété un <b>nombre énorme</b> de fois, arrive presque sûrement… et même souvent. C'est le secret des champignons (et de bien d'autres êtres vivants).</div></div>
        <div data-quand="hypothese-beaucoup" class="cache"><div data-hypothese="un-en-moyenne"></div></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.montrerJeu({ bloque: true }); app.regler(4.65e9, 1e-6);
        placerHypothese(livre, {
          id: 'beaucoup', question: 'Même chance (1 sur 1 million), mais 4,65 milliards de spores. Combien de nouveaux champignons, en moyenne ?',
          rappel: ['En moyenne : nombre de spores × chance.', '1 milliard ÷ 1 million = 1 000.'],
          nombre: { min: 1, max: 1e9, echelle: 'log', depart: 100, unite: 'champignons', reperes: [{ v: 10, t: '10' }, { v: 1000, t: '1 000' }, { v: 1e6, t: '1 million' }] },
          tolerance: 2, reponse: attendus(4.65e9, 1e-6),
          pourquoi: [
            { v: 'diviser', t: '4,65 milliards ÷ 1 million', juste: true },
            { v: 'rare', t: 'C\'est très rare : presque aucun', retour: 'Rare pour <b>une</b> spore… mais répété 4,65 milliards de fois, ça arrive des milliers de fois.' },
          ],
          expliquer: () => '4 650 000 000 ÷ 1 000 000 = <b>4 650</b>.',
          reveler: (pari, { restaure }) => { app.debloquer(); if (!restaure) app.lancer(); },
          apres: () => { if (!app.hUn) poserUn(); },
        });
        // Le défi « environ 1 en moyenne » devient un raisonnement : combien de spores pour 1 champignon ?
        function poserUn() {
          app.hUn = placerHypothese(livre, {
            id: 'un-en-moyenne', compact: true,
            question: 'Avec 1 chance sur 1 million, combien faut-il lâcher de spores pour obtenir <b>environ 1</b> champignon en moyenne ?',
            choix: [{ v: 1e3, t: '1 000' }, { v: 1e6, t: '1 million' }, { v: 1e9, t: '1 milliard' }],
            reponse: 1e6,
            comparer: (pari) => (pari === 1e6 ? 'Oui : <b>1 million</b> × (1 sur 1 million) = 1. Règle les curseurs pour le vérifier : parfois 0, parfois 2, c\'est le hasard !'
              : `Ton hypothèse : <b>${pari === 1e3 ? '1 000' : '1 milliard'}</b>. Le calcul : 1 million × (1 sur 1 million) = <b>1</b>. ${pari === 1e3 ? 'Avec 1 000 spores, on en attend 1 000 fois moins (page d\'avant !).' : 'Avec 1 milliard, on en attendrait 1 000.'} Règle les curseurs pour le vérifier.`),
            apres: (b) => { if (b.proche) livre.reussir('un-en-moyenne'); },
          });
        }
        app.hUn = null;
      },
      actions: { beaucoup(app) { app.regler(4.65e9, 1e-6); app.lancer(); } },
    },
    {
      chapitre: 'L\'expérience', titre: 'Fais ta sporée (avec un adulte)',
      texte: `${vig({ id: 'champignon-de-paris', note: 'acheté au magasin, jamais cueilli' })}<p>Tu peux voir des milliards de spores <b>en vrai</b>, en toute sécurité, avec un <b>adulte</b> : c'est la <span class="mot" data-def="L'empreinte laissée par les spores qui tombent d'un chapeau posé sur du papier.">sporée</span>.</p>
        <p>On utilise un <b>champignon de Paris acheté au magasin</b> (bien ouvert, avec des lamelles brunes) : pas un champignon cueilli dehors.</p>
        <p>On pose le chapeau à plat sur du papier, sous un bol, pendant quelques heures (souvent toute une nuit). Suis les étapes dans l'appli.</p>
        <p>Un vrai scientifique prévoit <b>avant</b> de regarder :</p>
        <div data-hypothese="couleur-sporee"></div>
        <div class="encadre attention">Gants (ou mains lavées avant et après), jamais à la bouche, et on jette le chapeau à la fin.</div>
        ${RAPPEL}`,
      entree(app, livre) { app.sporeeVerrou = false; app.montrerExperience(0); hypotheseSporee(app, livre); },
    },
    {
      chapitre: 'L\'expérience', titre: 'Qu\'observer ?',
      texte: `<div data-hypothese="couleur-sporee"></div>
        <div data-quand="hypothese-couleur-sporee" class="cache"><p>Quand tu soulèves le chapeau :</p>
        <ul><li><b>La couleur</b> : la sporée du champignon de Paris est <b>brun foncé</b> (elle se voit mieux sur la partie blanche). Les sporées peuvent être blanches, roses, brunes, brun-violet ou noires ; les blanches sont les plus nombreuses. Celle de l'amanite phalloïde est blanche.</li>
        <li><b>Le dessin</b> : des traits qui partent du centre, comme les rayons d'une roue. Chaque trait est l'ombre d'une lamelle !</li>
        <li><b>La quantité</b> : cette poudre, ce sont des <b>milliards</b> de spores. Chacune est invisible, mais ensemble elles font une tache.</li></ul></div>
        <div class="encadre attention">Les spécialistes utilisent la couleur de la sporée comme un indice parmi beaucoup d'autres. Mais même la sporée ne suffit pas à reconnaître un champignon : elle ne dit jamais s'il se mange.</div>
        <button class="montre" data-action="resultat">Montre-moi le résultat</button>
        ${RAPPEL}`,
      entree(app, livre) { app.sporeeVerrou = false; app.montrerExperience(4); app.hSporee = hypotheseSporee(app, livre); },
      // « Montre-moi » : montre la réponse sans rien noter
      actions: { resultat(app) { app.sporeeVerrou = true; if (app.hSporee) app.hSporee.montrer(); app.montrerExperience(5); } },
    },
  ],
};
