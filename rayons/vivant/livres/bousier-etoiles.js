// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le bousier et la Voie lactée » : rouler sa boule droit grâce au soleil, à la lune ou à la Voie lactée (Dacke et al. 2013).
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { F, v, n, src, photo, appliSimple, svg } from '../insectes/insectes.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { masquer } from '../insectes/hypotheses-ins.js';

/** Les ciels : quels repères sont visibles */
export const CIELS = {
  soleil: { nom: 'soleil', jour: true, soleil: true },
  lune: { nom: 'lune', lune: true, etoiles: true, voie: true },
  voie: { nom: 'Voie lactée seule (planétarium)', voie: true },
  etoiles: { nom: 'ciel étoilé, sans lune', etoiles: true, voie: true },
  nuages: { nom: 'nuages', nuages: true },
};
export const aUnRepere = (c) => !!(c.soleil || c.lune || c.voie);

/**
 * Un bousier automatique : à chaque pas, son cap dérive au hasard ; s'il voit un repère, il corrige vers son cap de départ.
 * Renvoie le chemin et la « rectitude » (distance à vol d'oiseau ÷ longueur parcourue), arrêté au bord de l'arène.
 */
export function rouler(ciel, alea, { pas = 0.02, derive = 0.7, correction = 0.5, max = 2000 } = {}) {
  const cap0 = alea() * 2 * Math.PI; let cap = cap0; let x = 0, y = 0; const chemin = [[0, 0]]; let l = 0;
  for (let i = 0; i < max && Math.hypot(x, y) < 1; i++) {
    cap += (alea() - 0.5) * 2 * derive;
    if (aUnRepere(ciel)) cap -= correction * Math.atan2(Math.sin(cap - cap0), Math.cos(cap - cap0));
    x += pas * Math.cos(cap); y += pas * Math.sin(cap); l += pas; chemin.push([x, y]);
  }
  return { chemin, rectitude: Math.hypot(x, y) / l, pas: chemin.length - 1 };
}

// ---------- Dessins ----------
/** Le ciel vu par le bousier (un disque au-dessus de lui) ; rot = de combien le bousier a tourné */
function dessinerCiel(S, ciel, rot, graine = 3) {
  S.replaceChildren();
  const h = hasardGraine(graine);
  const fond = ciel.jour ? '#7fb8e8' : ciel.nuages ? '#5a5a66' : '#101030';
  S.append(svg('circle', { cx: 150, cy: 150, r: 140, fill: fond, stroke: '#333', 'stroke-width': 3 }));
  const g = svg('g', { transform: `rotate(${(-rot * 180) / Math.PI},150,150)` });
  if (ciel.voie) for (let i = 0; i < 260; i++) { // la bande de la Voie lactée, d'un bord à l'autre
    const t = h() * 280 - 140, e = (h() - 0.5) * 50 * (1 - Math.abs(t) / 200);
    g.append(svg('circle', { cx: 150 + t * 0.94 + e * 0.34, cy: 150 + t * 0.34 - e * 0.94, r: h() * 2.2 + 0.4, fill: '#e8e6ff', opacity: 0.35 + h() * 0.4 }));
  }
  if (ciel.etoiles) for (let i = 0; i < 70; i++) { const a = h() * 6.283, r = Math.sqrt(h()) * 132; g.append(svg('circle', { cx: 150 + r * Math.cos(a), cy: 150 + r * Math.sin(a), r: h() * 1.6 + 0.5, fill: '#fff' })); }
  if (ciel.soleil) g.append(svg('circle', { cx: 230, cy: 95, r: 20, fill: '#ffe066', stroke: '#ffb000', 'stroke-width': 4 }));
  if (ciel.lune) g.append(svg('path', { d: 'M80,85 a22,22 0 1,0 30,30 a17,17 0 1,1 -30,-30 Z', fill: '#f4f0d0' }));
  if (ciel.nuages) for (let i = 0; i < 14; i++) g.append(svg('ellipse', { cx: 30 + h() * 240, cy: 30 + h() * 240, rx: 40 + h() * 40, ry: 22, fill: '#8a8a96', opacity: 0.7 }));
  S.append(g);
  // le bousier au centre, toujours tourné vers le haut : la flèche montre où il va
  S.append(svg('path', { d: 'M150,120 l10,22 l-20,0 Z', fill: '#e07a2c', stroke: '#000' }), svg('circle', { cx: 150, cy: 158, r: 10, fill: '#6b4318', stroke: '#000' }));
}

function dessinerArene(S, chemins, couleur = '#6b4318') {
  S.replaceChildren();
  S.append(svg('circle', { cx: 150, cy: 150, r: 140, fill: '#e9dcc0', stroke: '#8a7a5a', 'stroke-width': 3 }));
  S.append(svg('circle', { cx: 150, cy: 150, r: 6, fill: '#5a3a12' }));
  for (const c of chemins) S.append(svg('polyline', { points: c.chemin.map(([x, y]) => `${150 + x * 140},${150 + y * 140}`).join(' '), fill: 'none', stroke: c.couleur || couleur, 'stroke-width': 2.5, opacity: 0.85 }));
}

// ---------- Le jeu ----------
function jeu(app, livre, cle) {
  clearInterval(app.minuteur);
  const ciel = CIELS[cle];
  app.vider(); app.titre(`Roule ta boule tout droit : ${ciel.nom}`);
  const sCiel = svg('svg', { viewBox: '0 0 300 300', class: 'canevas-ins', style: 'max-width:340px' });
  const sArene = svg('svg', { viewBox: '0 0 300 300', class: 'canevas-ins', style: 'max-width:340px' });
  const etat = { cap: 0, x: 0, y: 0, chemin: [[0, 0]], l: 0, tourne: 0, fini: false, h: hasardGraine(Date.now() % 1e6) };
  const legende = el('div', { class: 'etiquette' }, 'Le ciel au-dessus du bousier. La flèche orange montre où il pousse sa boule. Garde les repères du ciel au même endroit !');
  const cache = el('div', { class: 'question-ins' }, 'Vu d\'en haut : caché pendant la course (le bousier ne le voit pas non plus !)');
  app.corps.append(el('div', { class: 'duo-ins' }, el('div', {}, sCiel, legende), el('div', {}, cache, sArene)));
  sArene.style.display = 'none';
  const gauche = el('button', { class: 'principal' }, '◀ tourner'); const droite = el('button', { class: 'principal' }, 'tourner ▶');
  const tenir = (b, s) => { b.addEventListener('pointerdown', () => { etat.tourne = s; }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => { etat.tourne = 0; }); };
  tenir(gauche, -1); tenir(droite, 1);
  app.corps.append(el('div', { class: 'rangee' }, gauche, droite, el('button', { onclick: () => jeu(app, livre, cle) }, '🔄 Recommencer')),
    el('div', { class: 'galerie-ins' }, photo('bousier-satyrus', '<i>Scarabaeus satyrus</i>, le bousier des expériences (spécimen de collection)', { classe: 'petite' })));
  app.clavier = (e) => { if (e.key === 'ArrowLeft') etat.tourne = e.type === 'keydown' ? -1 : 0; if (e.key === 'ArrowRight') etat.tourne = e.type === 'keydown' ? 1 : 0; };
  const finir = () => {
    etat.fini = true; clearInterval(app.minuteur);
    const r = Math.hypot(etat.x, etat.y) / etat.l;
    sArene.style.display = ''; cache.innerHTML = `<b>Vu d'en haut :</b> ton chemin. Rectitude : <b>${nombre(r * 100, 0)} %</b> (100 % = parfaitement droit).`;
    dessinerArene(sArene, [{ chemin: etat.chemin, couleur: '#c0392b' }]);
    livre.signaler('fini', { cle, r });
    if (r > 0.8 && aUnRepere(ciel)) livre.reussir(`droit-${cle}`);
  };
  dessinerCiel(sCiel, ciel, 0);
  app.minuteur = setInterval(() => {
    if (etat.fini) return;
    etat.cap += (etat.h() - 0.5) * 0.35 + etat.tourne * 0.09; // le terrain fait dévier ; les boutons font tourner
    etat.x += 0.008 * Math.cos(etat.cap - Math.PI / 2); etat.y += 0.008 * Math.sin(etat.cap - Math.PI / 2); etat.l += 0.008;
    etat.chemin.push([etat.x, etat.y]);
    dessinerCiel(sCiel, ciel, etat.cap);
    if (Math.hypot(etat.x, etat.y) >= 1 || etat.chemin.length > 900) finir();
  }, 50);
}

/** 12 bousiers automatiques par ciel : les chemins côte à côte */
function experience(app, livre, cles = ['etoiles', 'voie', 'nuages'], { masque = false } = {}) {
  clearInterval(app.minuteur);
  app.vider(); app.titre('12 bousiers sous chaque ciel <span class="schema-ins">simulation</span>');
  const h = hasardGraine(2013);
  const grille = el('div', { class: 'galerie-ins' });
  const res = {};
  for (const c of cles) {
    const runs = Array.from({ length: 12 }, () => rouler(CIELS[c], h));
    res[c] = runs.reduce((a, r) => a + r.rectitude, 0) / runs.length;
    const S = svg('svg', { viewBox: '0 0 300 300', class: 'canevas-ins' });
    dessinerArene(S, runs.map((r) => ({ chemin: r.chemin })));
    grille.append(el('div', {}, S, el('p', { html: `<b>${CIELS[c].nom}</b><br>rectitude moyenne : ${nombre(res[c] * 100, 0)} %` })));
  }
  app.corps.append(grille, el('div', { class: 'etiquette', html: '<b>Comment lire :</b> chaque rond est le sol vu d\'en haut ; chaque trait est le chemin d\'un bousier parti du centre. Des traits droits : les bousiers vont tout droit. Des gribouillis : ils sont perdus. La <b>rectitude</b> le dit en chiffres : 100 % = parfaitement droit.' }),
    el('div', { class: 'galerie-ins' }, photo('bousier-satyrus', '<i>Scarabaeus satyrus</i> (spécimen de collection)', { classe: 'petite' })));
  livre.signaler('experience', res);
  app.experience = res;
  masquer(grille, masque); // hypothèse d'abord : les chemins restent flous jusqu'au verrou
  app.montrerExperience = () => masquer(grille, false);
}

export default {
  titre: 'Le bousier et la Voie lactée',
  sousTitre: 'rouler droit en regardant le ciel',
  flechesPourAppli: true,
  monter(zone) {
    const app = appliSimple(zone, 'appli-bousier');
    const k = (e) => app.clavier && app.clavier(e);
    document.addEventListener('keydown', k); document.addEventListener('keyup', k);
    return app;
  },
  pages: [
    {
      chapitre: 'Rouler', titre: 'Les rouleurs de boules',
      texte: `<p>Certains bousiers africains font une boule avec de la bouse, puis la roulent loin du tas.</p>
        <p>Pourquoi partir loin ? Parce qu'autour du tas, la compétition est terrible ${src('dackeIndices')} : d'autres bousiers essaient de voler les boules ${src('volBoule')}. Sur une bouse d'éléphant d'un kilo, on a compté ${nombre(v('bouseElephant')[0])} bousiers la nuit ${src('bouseElephant')} !</p>
        <p>Le meilleur moyen de s'éloigner vite : rouler <b>tout droit</b>. Un chemin qui tourne en rond fait perdre du temps… et risque de ramener au tas.</p>
        <p>Les anciens Égyptiens voyaient dans le scarabée qui roule sa boule le dieu Khépri qui roule le soleil dans le ciel ${src('khepri')}.</p>`,
      entree(app) { clearInterval(app.minuteur); app.vider(); app.titre('Les bousiers'); app.corps.append(el('div', { class: 'galerie-ins' }, photo('bousier', 'Un bousier rouleur (<i>Scarabaeus</i>)'), photo('scarabee-sacre', 'Le scarabée sacré'), photo('elephant', 'Un éléphant : sa bouse nourrit des milliers de bousiers'))); },
    },
    {
      chapitre: 'Rouler', titre: 'Le jour : le soleil',
      texte: `<p>Pour rouler droit, le bousier se sert du <b>ciel</b>.</p>
        <p>Le jour, il se sert du <b>soleil</b> ${src('dackeIndices')} : s'il garde le soleil toujours au même endroit au-dessus de lui, il avance en ligne droite.</p>
        <p><b>À toi !</b> Le disque montre le ciel vu par le bousier. Le sol est bosselé : le bousier dévie tout seul. Appuie sur ◀ et ▶ (ou les flèches du clavier) pour garder le soleil <b>au même endroit</b> dans le disque.</p>
        <p>Quand la boule sort de l'arène, tu vois ton chemin vu d'en haut.</p>
        <div data-quand="fini" class="cache"><p>Alors, presque droit ? Essaie de faire plus de 80 % !</p></div>`,
      entree(app, livre) { jeu(app, livre, 'soleil'); },
      sortie(app) { clearInterval(app.minuteur); },
    },
    {
      chapitre: 'Rouler', titre: 'La nuit : la lune',
      texte: `<p><i>Scarabaeus satyrus</i> travaille la <b>nuit</b> ${src('satyrusNuit')}. Quand la lune est là, il s'en sert comme du soleil ${src('dackeIndices')}.</p>
        <p>Essaie avec la lune !</p>`,
      entree(app, livre) { jeu(app, livre, 'lune'); },
      sortie(app) { clearInterval(app.minuteur); },
    },
    {
      chapitre: 'Les étoiles', titre: 'Une nuit sans lune',
      texte: `<p>Une énigme pour les chercheurs : même les nuits <b>sans lune</b>, beaucoup de bousiers roulaient encore droit ${src('satyrusEnigme')}. Comment faisaient-ils ?</p>
        <p>L'équipe de Marie Dacke a eu une idée : les <b>étoiles</b> ! Pour le vérifier, ils ont regardé rouler les bousiers dehors, sous un ciel étoilé, puis sous un ciel couvert de nuages.</p>
        <div data-hypothese="nuages"></div>
        <div data-quand="hypothese-nuages" class="cache"><p>Sous un ciel étoilé, les bousiers roulaient droit ; sous un ciel couvert de nuages, ils n'y arrivaient plus ${src('dackeDroit')}.</p>
        <p>Essaie toi-même sous les étoiles, puis sous les nuages.</p>
        <button class="montre" data-action="etoiles">Montre-moi le ciel étoilé</button> <button class="montre" data-action="nuages">Montre-moi les nuages</button></div>
        <div data-quand="fini" class="cache"><p>Sous les nuages, tu ne vois aucun repère : impossible de savoir que tu tournes !</p></div>`,
      entree(app, livre) {
        jeu(app, livre, 'etoiles');
        placerHypothese(livre, {
          id: 'nuages', question: 'Une nuit sans lune, sous un ciel couvert de <b>nuages</b>, que fait le bousier ?',
          rappel: ['Pour rouler droit, le bousier garde un repère du ciel toujours au même endroit.', 'Sous les nuages, on ne voit ni la lune ni les étoiles.'],
          choix: [{ v: 'droit', t: 'Il roule droit quand même', icone: '➡️' }, { v: 'tourne', t: 'Il tourne et se perd', icone: '🌀' }, { v: 'arrete', t: 'Il ne bouge plus', icone: '⏸️' }],
          pourquoi: [
            { v: 'repere', t: 'Sans repère, il ne voit pas qu\'il tourne', juste: true },
            { v: 'habitude', t: 'Il connaît le chemin par cœur', retour: 'Il ne suit pas un chemin connu : il part dans une direction au hasard, et doit la garder.' },
          ],
          reponse: 'tourne', motResultat: 'Ce qu\'ont vu les chercheurs',
        });
      },
      sortie(app) { clearInterval(app.minuteur); },
      actions: { etoiles(app, livre) { jeu(app, livre, 'etoiles'); }, nuages(app, livre) { jeu(app, livre, 'nuages'); } },
    },
    {
      chapitre: 'Les étoiles', titre: 'L\'expérience du planétarium',
      texte: `<p>Mais quelles étoiles ? Pour le savoir, les chercheurs ont emmené les bousiers dans un <b><span class="mot" data-def="Une salle avec un plafond en dôme sur lequel on projette un ciel étoilé. On peut choisir quelles étoiles montrer.">planétarium</span></b>, où l'on peut allumer seulement certaines parties du ciel.</p>
        <p>La <b>Voie lactée</b>, c'est la longue bande de lumière pâle qui traverse le ciel la nuit : des étoiles de notre galaxie, si loin qu'on ne peut pas les voir une à une ${src('voieBande')}. Notre galaxie contiendrait ${n('voieLactee', 0)} milliards d'étoiles ${src('voieLactee')}.</p>
        <div data-hypothese="voie"></div>
        <button class="montre" data-action="voie">Montre-moi la Voie lactée seule</button>
        <div data-quand="hypothese-voie" class="cache"><p>Résultat : les bousiers roulaient <b>aussi bien</b> sous la Voie lactée seule que sous le ciel étoilé complet ${src('dackePlanetarium')}. Pour un bousier, c'est un grand trait dans le ciel : il suffit de le garder dans la même direction.</p>
        <div class="encadre retiens">C'était la première preuve qu'un animal se sert de la Voie lactée pour s'orienter ${src('dackePremier')}. Avant, on ne connaissait que les oiseaux, les phoques et les humains pour se guider avec les étoiles ${src('dackeEtoilesAutres')}.</div></div>`,
      entree(app, livre) {
        jeu(app, livre, 'voie');
        placerHypothese(livre, {
          id: 'voie', question: 'Dans le planétarium, on n\'allume <b>que la Voie lactée</b>. Les bousiers roulent…',
          rappel: ['Sous le ciel étoilé complet, ils roulent droit. Sous les nuages, ils se perdent.', 'Les petites étoiles une à une sont sans doute trop faibles pour leurs petits yeux.'],
          choix: [{ v: 'aussi', t: 'aussi droit qu\'avec tout le ciel', icone: '➡️' }, { v: 'moins', t: 'un peu moins droit', icone: '↗️' }, { v: 'perdus', t: 'perdus, comme sous les nuages', icone: '🌀' }],
          pourquoi: [
            { v: 'trait', t: 'Un grand trait de lumière suffit comme repère', juste: true },
            { v: 'toutes', t: 'Il leur faut toutes les étoiles', retour: 'C\'était une des possibilités ! L\'expérience du planétarium sert justement à trancher.' },
          ],
          reponse: 'aussi', motResultat: 'Ce qu\'a montré l\'expérience',
        });
      },
      sortie(app) { clearInterval(app.minuteur); },
      actions: { voie(app, livre) { jeu(app, livre, 'voie'); } },
    },
    {
      chapitre: 'Les étoiles', titre: '12 bousiers par ciel',
      texte: `<p>Les scientifiques ne se contentent pas d'un seul bousier : ils en testent beaucoup, sous chaque ciel, et comparent.</p>
        <p>Ici, une <b>simulation</b> : chaque bousier dévie au hasard ; s'il voit un repère dans le ciel, il corrige vers sa direction de départ. Chaque trait est un bousier qui part du centre.</p>
        <p>La <b>rectitude</b> mesure si un chemin est droit : 100 % = parfaitement droit, presque 0 % = on tourne en rond.</p>
        <div data-hypothese="douze"></div>
        <div data-quand="hypothese-douze" class="cache"><p>Avec un repère, les chemins sont des rayons presque droits. Sous les nuages, ce sont des gribouillis : comme dans la vraie expérience ${src('dackeDroit')}.</p>
        <button class="montre" data-action="refaire">Montre-moi aussi le soleil et la lune</button></div>`,
      entree(app, livre) {
        experience(app, livre, undefined, { masque: true });
        placerHypothese(livre, {
          id: 'douze', question: 'Sous les <b>nuages</b>, quelle sera la rectitude moyenne des 12 bousiers simulés ?',
          rappel: ['Chaque bousier simulé dévie un peu au hasard à chaque pas.', 'S\'il voit un repère, il corrige vers sa direction de départ ; sinon, il ne corrige rien.'],
          nombre: { min: 0, max: 100, pas: 5, depart: 80, unite: '%' }, tolerance: 15,
          pourquoi: [
            { v: 'hasard', t: 'Sans repère, les petites déviations s\'ajoutent : il tourne', juste: true },
            { v: 'compense', t: 'Les déviations à gauche et à droite se compensent', retour: 'Elles ne se compensent pas : sans correction, elles s\'accumulent, et le chemin se tord loin de sa direction de départ.' },
          ],
          reponse: () => Math.round(app.experience.nuages * 100),
          expliquer: () => `Sous les étoiles : ${Math.round(app.experience.etoiles * 100)} %. Sous la Voie lactée seule : ${Math.round(app.experience.voie * 100)} %.`,
          reveler: () => app.montrerExperience(),
        });
      },
      actions: { refaire(app, livre) { experience(app, livre, ['soleil', 'lune', 'voie', 'nuages']); } },
    },
  ],
};
