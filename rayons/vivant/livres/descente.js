// SPDX-License-Identifier: LGPL-3.0-or-later
// La grande descente : une colonne d'eau de la surface au fond de Challenger (≈ 11 km).
// On fait défiler la colonne ; le tableau de bord donne, à la profondeur du trait jaune :
// la zone, la lumière qui reste (couleur par couleur), la température, la pression, et qui vit là.
import { el } from '../../../commun/outils.js';
import { F, ZONES, zoneA, pressionAtm, kgParCm2, temperatureTexte, COULEURS, lumiere, lumiereTotale, profondeurOuReste, espece, nb } from '../abysses/abysses-calculs.js';
import { ESPECES } from '../abysses/donnees.js';
import { carteEspece, sources, vig } from '../abysses/abysses-ui.js';
import { commentLire, zoneLecture, lisible } from '../../../commun/lire-graphique.js';
import { placerHypothese } from '../../../commun/hypothese.js';

// --- échelle : 0-1 000 m en grand, puis plus serré (c'est écrit sur la colonne) ---
const PX1 = 2.2, PX2 = 0.32, CASSURE = 1000, HAUT = 480; // HAUT : un bout de ciel, pour que 0 m puisse venir sous le trait jaune
const FOND = F('challenger_profondeur');
export const yDe = (z) => HAUT + (z <= CASSURE ? z * PX1 : CASSURE * PX1 + (z - CASSURE) * PX2);
export const zDe = (y) => { const t = y - HAUT; return Math.max(0, t <= CASSURE * PX1 ? t / PX1 : CASSURE + (t - CASSURE * PX1) / PX2); };

const COURT = {
  'cachalot': 'Cachalot', 'baleine-a-bec-de-cuvier': 'Baleine à bec', 'calmar-geant': 'Calmar géant', 'calmar-vampire': 'Calmar vampire',
  'baudroie-abyssale': 'Baudroie', 'grandgousier-pelican': 'Grandgousier', 'poisson-a-tete-transparente': 'Tête transparente',
  'poissons-lanternes': 'Poissons-lanternes', 'dragon-a-machoire-libre': 'Poisson-dragon', 'meduse-atolla': 'Méduse Atolla',
  'pieuvre-dumbo': 'Pieuvre Dumbo', 'concombre-de-mer-nageur': 'Concombre nageur', 'isopode-geant': 'Isopode géant',
  'crabe-yeti': 'Crabe yéti', 'escargot-a-pied-ecailleux': 'Escargot écailleux', 'ver-geant-des-sources': 'Ver géant', 'ver-de-pompei': 'Ver de Pompéi',
  'osedax': 'Ver mangeur d\'os', 'poisson-limace-des-mariannes': 'Poisson-limace', 'poisson-tripode': 'Poisson tripode', 'poisson-ogre': 'Poisson-ogre',
};

/** Les records et repères tracés sur la colonne */
function reperes() {
  return [
    { z: espece('cachalot').profondeur_m.max, texte: `Cachalot : plongée jusqu'à ${nb(espece('cachalot').profondeur_m.max)} m` },
    { z: espece('baleine-a-bec-de-cuvier').profondeur_m.max, texte: `Record des mammifères : ${nb(espece('baleine-a-bec-de-cuvier').profondeur_m.max)} m (baleine à bec de Cuvier)` },
    { z: FOND - F('everest'), texte: `Sommet de l'Everest (${nb(F('everest'))} m) s'il était posé au fond` },
    { z: F('record_poisson'), texte: `Poisson le plus profond filmé : ${nb(F('record_poisson'))} m` },
    { z: F('challenger_amphipode'), texte: `Petit crustacé (amphipode) remonté vivant de ${nb(F('challenger_amphipode'))} m` },
    { z: F('trieste_profondeur'), texte: `Trieste, ${F('trieste_annee')} : deux hommes à ${nb(F('trieste_profondeur'))} m` },
    { z: FOND, texte: `Fond de Challenger : ${nb(FOND)} m` },
  ];
}

/** Couleur de l'eau à la profondeur z : teinte calculée (eau pure), noir à 1 000 m (« plus aucune lumière » selon les sources) */
function couleurEau(z) {
  const noir = F('zone_meso_max');
  if (z >= noir) return 'rgb(2,6,14)';
  let r = 0, g = 0, b = 0, s = 0;
  for (const c of COULEURS) {
    const w = lumiere(c.nom, z); const h = c.ecran;
    r += w * parseInt(h.slice(1, 3), 16); g += w * parseInt(h.slice(3, 5), 16); b += w * parseInt(h.slice(5, 7), 16); s += w;
  }
  const clair = Math.max(0, Math.log10(lumiereTotale(z)) / Math.log10(lumiereTotale(noir)));
  const k = Math.pow(1 - clair, 1.8) / s;
  const gris = (r + g + b) / 3; // on adoucit la teinte (40 % de gris)
  const m = (x, f) => Math.min(255, Math.round(3 + (0.6 * x + 0.4 * gris) * k * f));
  return `rgb(${m(r, 0.45)},${m(g, 1.0)},${m(b, 1.35)})`;
}

function monter(zone, livre) {
  const eau = el('div', { class: 'aby-eau', style: { height: `${yDe(FOND) + HAUT}px` } });
  const curseur = el('div', { class: 'aby-curseur' }, el('span', {}, '0 m'));
  const colonne = el('div', { class: 'aby-colonne', tabindex: '0', 'aria-label': 'Colonne d\'eau : fais défiler pour descendre' }, curseur, eau);
  const tableau = el('div', { class: 'aby-tableau' });
  zone.append(commentLire('descente-colonne', 'la colonne d\'eau', [
    'La colonne est un morceau d\'océan <b>vu de côté</b> : la surface en haut, le fond de Challenger tout en bas (presque 11 km).',
    'Le <b>trait jaune</b> est ta profondeur ; elle est écrite dans l\'étiquette jaune. Fais défiler la colonne pour descendre.',
    'À gauche, les <b>graduations</b> donnent la profondeur en <b>mètres</b> (m). Les lignes « ▼ » marquent le début de chaque étage.',
    'Attention, <b>l\'échelle change</b> : de 0 à 1 000 m, la colonne est étirée pour bien voir la lumière ; après 1 000 m, elle est <b>7 fois plus serrée</b> (c\'est écrit sur la colonne). Un même bout de colonne vaut donc plus de mètres en bas qu\'en haut.',
    'Chaque <b>trait bleu vertical</b> est un animal : le haut du trait est la profondeur la moins grande où on l\'a vu, le bas la plus grande. Touche son nom pour lire sa carte.',
    'Les étiquettes blanches sont des <b>records</b> et des repères : touche-les pour y aller.',
    'À droite, le tableau dit ce qu\'il y a <b>au trait jaune</b> : touche une barre de couleur pour lire sa valeur en phrase.']),
    el('div', { class: 'aby-descente' }, colonne, tableau));
  const lecture = zoneLecture('Touche une barre de couleur pour lire ce qu\'il reste de cette lumière.');

  // fond dégradé
  const stops = [];
  stops.push(`#bfe3ff 0px`, `#e8f6ff ${HAUT - 2}px`);
  for (let z = 0; z <= CASSURE; z += 20) stops.push(`${couleurEau(z)} ${yDe(z)}px`);
  stops.push(`rgb(2,6,14) ${yDe(CASSURE) + 4}px`, `rgb(1,3,8) ${yDe(FOND)}px`, `#3a2a1a ${yDe(FOND) + 2}px`);
  eau.style.background = `linear-gradient(to bottom, ${stops.join(', ')})`;

  // graduations, zones, cassure d'échelle
  const reps = el('div', { class: 'aby-reperes' });
  for (const z of [0, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000]) {
    if (z > FOND) continue;
    reps.append(el('div', { class: 'aby-graduation', style: { top: `${yDe(z)}px` } }, `${nb(z)} m`));
  }
  for (const zz of ZONES) reps.append(el('div', { class: 'aby-ligne-zone', style: { top: `${yDe(zz.min)}px`, paddingLeft: '52px' } }, `▼ ${zz.nom} — ${zz.surnom}`));
  reps.append(el('div', { class: 'aby-echelle-change', style: { top: `${yDe(CASSURE) + 22}px` } }, '⚠ à partir d\'ici, l\'échelle est 7 fois plus serrée'));
  eau.append(reps);
  // voiles : les mesures du tableau cachées tant que l'hypothèse de la page n'est pas verrouillée
  const app = { colonne, eau, tableau, choisie: null, z: 0, voiles: new Set() };
  app.voiler = (nom, oui = true) => { if (oui) app.voiles.add(nom); else app.voiles.delete(nom); app.majTableau(); };
  const mesure = (nom) => `aby-mesure${app.voiles.has(nom) ? ' aby-voile' : ''}`;

  let basRecord = 0;
  for (const r of reperes().sort((a, b) => a.z - b.z)) {
    const y = yDe(r.z), yTexte = Math.max(y, basRecord + 2);
    const etiquette = el('span', { style: { position: 'relative', top: `${yTexte - y}px` } }, r.texte);
    eau.append(el('div', { class: 'aby-record', style: { top: `${y}px` }, onclick: () => app.aller(r.z) }, etiquette));
    basRecord = yTexte + (etiquette.offsetHeight || 34) + 2; // hauteur réelle (le texte peut tenir sur plusieurs lignes)
  }
  // les animaux : un trait par animal (en couloirs), et les noms dans une colonne à droite, sans chevauchement
  const couloirs = [];
  let basEtiquette = 0;
  const tries = ESPECES.filter((e) => e.profondeur_m).slice().sort((a, b) => a.profondeur_m.min - b.profondeur_m.min);
  for (const e of tries) {
    const y0 = yDe(e.profondeur_m.min), y1 = Math.max(yDe(e.profondeur_m.max), y0 + 6);
    let k = couloirs.findIndex((fin) => fin < y0 - 4);
    if (k < 0) { k = couloirs.length; couloirs.push(0); }
    couloirs[k] = y1;
    const yEt = Math.max(y0 - 14, basEtiquette + 2);
    basEtiquette = yEt + 34;
    eau.append(el('div', { class: 'aby-bete', 'data-id': e.id, onclick: () => app.choisir(e.id), style: { top: `${y0}px`, height: `${y1 - y0}px`, left: `calc(54% + ${k * 2.2}%)` } }));
    eau.append(el('button', { class: 'petit aby-nom-bete', 'data-id': e.id, style: { top: `${yEt}px` }, onclick: (ev) => { ev.stopPropagation(); app.choisir(e.id); } }, COURT[e.id] || e.nomFr));
  }

  app.choisir = (id) => {
    app.choisie = id;
    for (const b of eau.querySelectorAll('.aby-nom-bete, .aby-bete')) b.classList.toggle('actif', b.dataset.id === id);
    app.majTableau();
    livre.signaler('bete', id);
  };
  // retour à la surface sans animal choisi (état d'un chargement neuf), sans prévenir le texte
  app.effacer = () => {
    app.choisie = null;
    app.voiles.clear();
    for (const b of eau.querySelectorAll('.aby-nom-bete.actif, .aby-bete.actif')) b.classList.remove('actif');
    app.aller(0, false);
    lireProfondeur();
  };
  // La page de gauche change de taille juste après l'entrée d'une page : on recentre la profondeur voulue
  // une fois la mise en page faite (sinon le centre de la colonne se décale de quelques mètres).
  app.recentrer = () => { if (app.cible != null) app.aller(app.cible, false); };
  app.aller = (z, doux = true) => {
    app.cible = doux ? null : z;
    app.visee = z;
    colonne.scrollTo({ top: yDe(z) - colonne.clientHeight / 2, behavior: doux ? 'smooth' : 'auto' });
  };
  app.majTableau = () => {
    const z = app.z, zz = zoneA(z);
    const atm = pressionAtm(z), kg = kgParCm2(z);
    const ici = ESPECES.filter((e) => e.profondeur_m && z >= e.profondeur_m.min - 60 && z <= e.profondeur_m.max + 60);
    const noir = z >= F('zone_meso_max');
    tableau.replaceChildren(
      el('h3', {}, `${nb(z)} m`),
      el('div', { class: 'aby-mesure' }, el('span', { class: 'etiquette' }, 'Zone'), el('b', {}, zz.nom), ` — ${zz.surnom}`),
      el('div', { class: mesure('lumiere') }, el('span', { class: 'etiquette' }, 'Lumière du Soleil qui reste (eau pure, calcul)'),
        noir ? el('div', {}, '⚫ Plus aucune lumière du Soleil : seulement les lumières des animaux. (Dans une eau parfaitement pure, il resterait une miette de violet ; la vraie mer, plus trouble, a tout avalé.)') : null,
        noir ? null : el('div', { class: 'aby-note' }, 'Barre pleine = 100 % : toute la lumière de cette couleur qui entre dans la mer. Barre à moitié = 50 %.'),
        noir ? null : el('div', { class: 'aby-barres' }, ...COULEURS.flatMap((c) => {
          const p = lumiere(c.nom, z);
          const pc = p >= 0.001 ? `${nb(p * 100, p < 0.1 ? 1 : 0)} %` : '0 %';
          const phrase = p >= 0.001
            ? `À ${nb(z)} m, il reste <b>${pc}</b> du ${c.nom} du Soleil (eau parfaitement pure) : sur 100 grains de lumière ${c.nom} qui entrent dans la mer, environ ${nb(p * 100, p < 0.1 ? 1 : 0)} arrivent jusqu'ici.`
            : `À ${nb(z)} m, il ne reste <b>presque plus rien</b> du ${c.nom} (moins de 0,1 %) : la barre est vide.`;
          return [el('span', {}, c.nom), lisible(el('div', { class: 'aby-barre' }, el('i', { style: { width: `${Math.max(p * 100, p > 0 ? 0.5 : 0)}%`, background: c.ecran } })), phrase, lecture), el('span', {}, pc)];
        })),
        noir ? null : el('div', { class: 'aby-note' }, 'Une barre presque vide mais pas tout à fait (un petit trait) veut dire : un tout petit peu, moins de 1 %.'),
        noir ? null : lecture),
      el('div', { class: mesure('temperature') }, el('div', {}, el('span', { class: 'etiquette' }, 'Température'), ' ', temperatureTexte(z))),
      el('div', { class: mesure('pression') }, el('span', { class: 'etiquette' }, 'Pression'), el('div', {},
        `${nb(atm, atm < 10 ? 1 : 0)} fois celle de l'air. Sur un carré de 1 cm de côté (à peu près l'ongle de ton petit doigt) : ${kg < 1000 ? `${nb(kg, kg < 10 ? 1 : 0)} kg` : `${nb(kg / 1000, 2)} tonnes, plus qu'un bébé cachalot (${F('bebe_cachalot')} tonne)`}.`)),
      el('div', { class: 'aby-mesure' }, el('span', { class: 'etiquette' }, `Qui vit ici ? (${ici.length})`),
        ici.length ? el('div', { class: 'rangee' }, ...ici.map((e) => el('button', { class: 'petit', onclick: () => app.choisir(e.id) }, COURT[e.id] || e.nomFr))) : el('span', { class: 'aby-note' }, 'aucune de nos espèces : continue à descendre')),
      app.choisie ? carteEspece(app.choisie, { faits: 2 }) : el('p', { class: 'aby-note' }, 'Touche un animal sur la colonne pour voir sa carte.'),
      sources('zone_epi_max', 'pression_10m', 'atm_kgf_cm2', 'temp_1000m_min', 'challenger_profondeur', 'trieste_profondeur', 'record_poisson', 'bebe_cachalot'),
      el('p', { class: 'aby-note' }, 'Lumière : absorption de l\'eau pure mesurée par Pope et Fry (1997). La vraie mer, avec ses poussières et son plancton, est plus trouble : la lumière s\'y éteint plus vite.'));
  };
  let prevu = 0;
  // la profondeur sous le trait jaune (toujours au milieu de la colonne)
  function lireProfondeur(signaler = true) {
    const y = colonne.scrollTop + colonne.clientHeight / 2;
    let z = Math.min(FOND, zDe(y));
    // le défilement tombe sur un pixel entier : à moins d'un pixel de la profondeur demandée, on affiche celle-ci (2 087 m, pas 2 088 m)
    if (app.visee != null && Math.abs(yDe(app.visee) - y) <= 1) z = app.visee;
    app.z = Math.round(z);
    curseur.querySelector('span').textContent = `${nb(app.z)} m`;
    cancelAnimationFrame(prevu);
    prevu = requestAnimationFrame(() => { app.majTableau(); if (signaler) livre.signaler('profondeur', app.z); });
  }
  colonne.addEventListener('scroll', () => lireProfondeur());
  app.majTableau();
  // dès que la colonne a sa taille : la vraie profondeur sous le trait (et pas « 0 m » d'office)
  requestAnimationFrame(() => lireProfondeur(false));
  return app;
}

const allerA = (z) => (app) => app.aller(z);
/** Profondeur où l'eau pose 100 kg sur un carré de 1 cm (page « Le poids de l'eau ») */
export const PROF_CENT = (100 / F('atm_kgf_cm2') - 1) * F('pression_10m');

const livreDescente = {
  titre: 'La grande descente',
  sousTitre: 'de la surface au fond de la fosse des Mariannes',
  monter,
  // sur téléphone, la fenêtre ne défile pas au doigt : boutons ▲ ▼ (◀ ▶) (commun/telephone.js)
  telephoneFenetres: '.aby-colonne',
  // sur téléphone : la colonne d'eau (toute la hauteur) ou ce qu'on mesure au trait jaune, feuilleté ◀ ▶ (commun/telephone.js)
  telephonePanneaux: [
    { nom: '🌊 Descendre', el: '.appli > details.lire-graphique, .aby-descente > .aby-colonne', remplir: '.aby-descente' },
    { nom: '📋 Au trait jaune', el: '.aby-descente > .aby-tableau' },
  ],
  telephoneGalerie: { el: '.aby-descente > .aby-tableau' },
  actions: {
    aller(app, livre, d) { app.aller(Number(d.z)); },
    voir(app, livre, d) { app.choisir(d.id); app.aller((espece(d.id).profondeur_m.min + espece(d.id).profondeur_m.max) / 2); },
  },
  pages: [
    {
      chapitre: 'Plonger', titre: 'Une colonne de 11 km',
      texte: () => `<p>À droite, c'est une <b>colonne d'eau</b> : un morceau d'océan, de la surface jusqu'au point le plus profond connu, le fond de <b>Challenger</b>, dans la fosse des Mariannes (océan Pacifique), à <b>${nb(FOND)} m</b>.</p>
        <p><b>Fais défiler la colonne</b> (avec le doigt ou la molette) pour descendre. Le <b>trait jaune</b> est ta profondeur ; le tableau à côté dit ce qu'on trouve là.</p>
        <div class="encadre">${nb(FOND)} m, c'est presque 11 km. Si on posait le mont Everest (${nb(F('everest'))} m) au fond, son sommet serait encore à plus de 2 km sous la surface !</div>
        <button class="montre" data-action="aller" data-z="${FOND - F('everest')}">Montre-moi le sommet de l'Everest</button>`,
      entree(app) { app.aller(0, false); },
    },
    {
      chapitre: 'Plonger', titre: 'La lumière s\'éteint, couleur par couleur',
      texte: () => `<p>La lumière du Soleil est un <span class="mot" data-def="On le voit dans un arc-en-ciel : la lumière blanche contient du rouge, de l'orange, du jaune, du vert, du bleu et du violet.">mélange de couleurs</span>. L'eau <b>avale</b> ces couleurs, mais pas toutes à la même vitesse.</p>
        <div data-hypothese="couleur"></div>
        <div data-quand="hypothese-couleur" class="cache"><p>Regarde les barres du tableau en descendant : le <b>rouge</b> part en premier. Dans l'eau la plus pure, il n'en reste que 1 % à ${nb(profondeurOuReste('rouge', 0.01))} m environ ; l'orange tient jusqu'à ${nb(profondeurOuReste('orange', 0.01))} m, le jaune ${nb(profondeurOuReste('jaune', 0.01))} m, le vert ${nb(profondeurOuReste('vert', 0.01))} m. Ce qui va le plus loin, c'est le <b>bleu</b> et le violet.</p>
        <button class="montre" data-action="aller" data-z="10">Montre-moi à 10 m</button> <button class="montre" data-action="aller" data-z="100">Montre-moi à 100 m</button>
        <p>Voilà pourquoi la mer est bleue, et pourquoi, en plongée, un maillot rouge paraît brun puis noir. Le livre <a href="livre.html?l=vivant/couleurs-abysses">« Rouge dans le noir »</a> explique tout ça.</p></div>`,
      entree(app, livre) {
        app.voiler('lumiere');
        placerHypothese(livre, {
          id: 'couleur', question: 'En descendant, quelle couleur de la lumière l\'eau avale-t-elle <b>en premier</b> ?',
          rappel: ['La lumière du Soleil est un mélange de couleurs (celles de l\'arc-en-ciel).', 'Vue d\'un bateau ou sous l\'eau, la mer paraît <b>bleue</b>.'],
          choix: [{ v: 'rouge', t: 'Le rouge', icone: '🔴' }, { v: 'vert', t: 'Le vert', icone: '🟢' }, { v: 'bleu', t: 'Le bleu', icone: '🔵' }],
          pourquoi: [
            { v: 'reste', t: 'La mer paraît bleue : le bleu est ce qui reste', juste: true },
            { v: 'eau', t: 'L\'eau est bleue, alors elle avale le bleu', retour: 'C\'est l\'inverse : un objet a la couleur qu\'il <b>renvoie</b>, pas celle qu\'il garde. L\'eau garde (avale) le rouge et laisse passer le bleu.' },
            { v: 'fort', t: 'Le rouge est une couleur forte, elle tient bon', retour: 'Pour nos yeux, le rouge « flashe »… mais l\'eau l\'avale très vite : il n\'en reste que 1 % vers une douzaine de mètres.' },
          ],
          reponse: 'rouge', motResultat: 'Ce que montrent les barres',
          reveler: () => { app.voiler('lumiere', false); app.aller(10, false); },
        });
      },
    },
    {
      chapitre: 'Plonger', titre: 'Cinq étages',
      texte: () => `<p>Les océanographes découpent l'océan en <b>cinq étages</b> :</p><ul>
        ${ZONES.map((z) => `<li><b>${z.nom}</b> (« ${z.surnom} ») : de ${nb(z.min)} à ${nb(z.max)} m <button class="montre petit" data-action="aller" data-z="${(z.min + z.max) / 2}">Y aller</button></li>`).join('')}
        </ul>
        <p>En haut, assez de lumière pour que les algues fassent de la <span class="mot" data-def="Les plantes et les algues fabriquent leur nourriture avec la lumière du Soleil, de l'eau et du gaz carbonique.">photosynthèse</span> : environ ${F('epi_vie')} % des êtres vivants de la mer vivent là. Le crépuscule commence là où il ne reste que ${F('meso_lumiere_1pc')} % de la lumière. En dessous de ${nb(F('zone_meso_max'))} m, c'est le noir complet : plus aucun rayon de Soleil.</p>
        <p class="aby-note">Mot savant : <i>pélagique</i> vient du grec <i>pélagos</i>, « la haute mer ».</p>`,
    },
    {
      chapitre: 'Plonger', titre: 'Le froid',
      texte: () => `<p>En surface, dans les mers chaudes, l'eau dépasse souvent ${F('temp_surface_tropiques')} °C. Puis elle se refroidit vite : vers ${nb(F('zone_meso_max'))} m, il ne fait plus que ${F('temp_1000m_min')} à ${F('temp_1000m_max')} °C.</p>
        <div data-hypothese="froid"></div>
        <div data-quand="hypothese-froid" class="cache"><p>Plus bas, il fait froid <b>partout et tout le temps</b> : environ ${F('temp_bathy')} °C dans la zone de minuit, ${F('temp_abysses_min')} à ${F('temp_abysses_max')} °C dans les abysses. Ni été ni hiver.</p>
        <p>Tout au fond de Challenger, on a mesuré ${String(F('challenger_temperature')).replace('.', ',')} °C : un peu <i>plus</i> chaud que les abysses, parce que l'eau très comprimée se réchauffe un tout petit peu.</p>
        <button class="montre" data-action="aller" data-z="2500">Montre-moi la zone de minuit</button></div>`,
      entree(app, livre) {
        app.voiler('temperature');
        placerHypothese(livre, {
          id: 'froid', question: `Dans les abysses, vers ${nb(F('zone_bathy_max'))} m, quelle est la température de l'eau ?`,
          rappel: ['Le Soleil chauffe la mer <b>par le haut</b>.', `Sa lumière ne descend pas plus bas que ${nb(F('zone_meso_max'))} m.`],
          choix: [
            { v: 'gelee', t: 'Sous 0 °C : de la glace', icone: '🧊' },
            { v: 'froide', t: 'Quelques degrés, juste au-dessus de 0 °C', icone: '🥶' },
            { v: 'tiede', t: `Comme en surface, ${F('temp_surface_tropiques')} °C ou plus`, icone: '🌤️' },
            { v: 'chaude', t: 'Chaude : le centre de la Terre chauffe le fond', icone: '🌋' },
          ],
          pourquoi: [
            { v: 'soleil', t: 'Le Soleil ne chauffe que le haut', juste: true },
            { v: 'terre', t: 'Le fond est plus près du centre chaud de la Terre', retour: 'Le centre de la Terre est très chaud, mais sous des kilomètres de roche : le fond reste froid, sauf tout près des <a href="livre.html?l=vivant/sources-chaudes">sources chaudes</a>.' },
            { v: 'glace', t: 'Si froid, l\'eau doit geler', retour: 'L\'eau de mer est salée et très comprimée : elle reste liquide un peu sous 0 °C. Et la glace, plus légère que l\'eau, flotte : elle ne peut pas rester au fond.' },
          ],
          reponse: 'froide', motResultat: 'Ce qu\'on mesure',
          reveler: () => { app.voiler('temperature', false); app.aller(F('zone_bathy_max'), false); },
        });
      },
    },
    {
      chapitre: 'La pression', titre: 'Le poids de l\'eau',
      texte: () => `<p>Au-dessus de toi, il y a de l'eau, et l'eau est lourde. Plus tu descends, plus il y en a au-dessus : ça appuie de plus en plus. C'est la <span class="mot" data-def="La force qui appuie sur chaque petit carré d'une surface.">pression</span>.</p>
        <p>La règle est simple : <b>tous les ${F('pression_10m')} m, on ajoute le poids de toute l'air au-dessus de nous</b> (on dit « une atmosphère »). Une atmosphère, c'est environ ${String(F('atm_kgf_cm2')).replace('.', ',')} kg posé sur chaque carré de 1 cm de côté.</p>
        <div data-hypothese="cent"></div>
        <div data-quand="hypothese-cent" class="cache"><p>Vers ${nb(PROF_CENT)} m : 100 kg, le poids d'un gros adulte, sur un ongle ! Fais défiler la colonne pour vérifier d'autres profondeurs.</p>
        <button class="montre" data-action="aller" data-z="100">Montre-moi à 100 m</button></div>`,
      entree(app, livre) {
        app.voiler('pression');
        placerHypothese(livre, {
          id: 'cent', question: 'À quelle profondeur l\'eau pose-t-elle <b>100 kg</b> sur ton ongle (un carré de 1 cm) ?',
          rappel: [`En surface, l'air pose déjà <b>une atmosphère</b> : ${String(F('atm_kgf_cm2')).replace('.', ',')} kg sur ton ongle.`, `Tous les <b>${F('pression_10m')} m</b> de descente, on ajoute une atmosphère de plus.`],
          nombre: { min: 10, max: 10000, echelle: 'log', depart: 100, unite: 'm', format: (v) => nb(Math.round(v)), reperes: [{ v: 100, t: '100 m' }, { v: 1000, t: '1 000 m' }, { v: 10000, t: '10 000 m' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'calcul', t: '100 kg, c\'est environ 100 atmosphères, donc environ 100 fois 10 m', juste: true },
            { v: 'fond', t: 'Il faut aller tout au fond', retour: `Au fond, c'est bien plus : plus d'une tonne ! 100 kg arrivent déjà vers ${nb(PROF_CENT)} m.` },
            { v: 'peu', t: 'L\'eau est lourde : quelques mètres suffisent', retour: 'L\'eau est lourde, mais un carré de 1 cm est tout petit : 10 m d\'eau au-dessus ne posent qu\'environ 1 kg dessus.' },
          ],
          reponse: PROF_CENT,
          expliquer: () => `100 ÷ ${String(F('atm_kgf_cm2')).replace('.', ',')} ≈ ${nb(100 / F('atm_kgf_cm2'))} atmosphères ; moins celle de l'air, il en reste ${nb(100 / F('atm_kgf_cm2') - 1)}, soit ${nb(100 / F('atm_kgf_cm2') - 1)} × ${F('pression_10m')} m ≈ <b>${nb(PROF_CENT)} m</b>.`,
          reveler: () => { app.voiler('pression', false); app.aller(PROF_CENT, false); },
        });
      },
    },
    {
      chapitre: 'La pression', titre: 'Au fond : plus d\'une tonne sur un ongle',
      texte: () => `<div data-hypothese="fond"></div>
        <div data-quand="hypothese-fond" class="cache"><p>Au fond de Challenger, avec la règle des ${F('pression_10m')} m, on trouve ${nb(pressionAtm(FOND))} atmosphères : <b>${nb(kgParCm2(FOND) / 1000, 2)} tonnes</b> sur un carré de 1 cm de côté. Plus qu'un bébé cachalot (${F('bebe_cachalot')} tonne) posé sur ton ongle !</p>
        <p>La vraie mesure, faite en 2019 à ${nb(F('challenger_pression_profondeur'))} m, donne ${nb(F('challenger_pression_mesuree'), 2)} bars (un bar, c'est presque une atmosphère). Notre règle simple tombe donc presque juste.</p>
        <button class="montre" data-action="aller" data-z="${FOND}">Montre-moi le fond</button></div>
        <p>Pourquoi les poissons ne sont-ils pas écrasés ? Parce que leur corps est rempli d'eau et de chair, pas d'air : <b>la même pression est dedans et dehors</b>, rien ne s'écrase. Ce qui s'écraserait, ce sont les bulles d'air, comme nos poumons.</p>`,
      entree(app, livre) {
        app.voiler('pression');
        placerHypothese(livre, {
          id: 'fond', question: `Tout au fond de Challenger, à ${nb(FOND)} m, combien de kilos l'eau pose-t-elle sur ton ongle ?`,
          rappel: [`Une atmosphère de plus tous les ${F('pression_10m')} m ; une atmosphère, c'est ${String(F('atm_kgf_cm2')).replace('.', ',')} kg sur ton ongle.`, `Page d'avant : 100 kg vers ${nb(PROF_CENT)} m.`],
          nombre: { min: 10, max: 100000, echelle: 'log', depart: 100, unite: 'kg', format: (v) => nb(Math.round(v)), reperes: [{ v: 100, t: '100 kg' }, { v: 1000, t: '1 tonne' }, { v: 10000, t: '10 tonnes' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'calcul', t: `Environ ${nb(Math.round(FOND / 1000))} fois plus profond que ${nb(PROF_CENT)} m, donc environ ${nb(Math.round(FOND / 1000))} fois 100 kg`, juste: true },
            { v: 'ecrase', t: 'Tellement que rien ne pourrait vivre', retour: 'C\'est énorme… et pourtant des animaux vivent tout au fond : leur corps, plein d\'eau, n\'a pas d\'air à écraser.' },
          ],
          reponse: kgParCm2(FOND),
          expliquer: () => `${nb(FOND)} ÷ ${F('pression_10m')} = ${nb(FOND / F('pression_10m'))} atmosphères d'eau, plus celle de l'air : ${nb(pressionAtm(FOND))} × ${String(F('atm_kgf_cm2')).replace('.', ',')} kg ≈ <b>${nb(kgParCm2(FOND))} kg</b>.`,
          reveler: () => { app.voiler('pression', false); app.aller(FOND, false); },
        });
      },
    },
    {
      chapitre: 'Qui vit où ?', titre: 'Chacun son étage',
      texte: () => `<p>Les traits bleus sur la colonne montrent <b>de quelle profondeur à quelle profondeur</b> on a trouvé chaque animal. Touche un nom pour voir sa carte et sa photo, puis sa <b>fiche</b>.</p>
        <button class="montre" data-action="voir" data-id="poissons-lanternes">Montre-moi les poissons-lanternes</button>
        <button class="montre" data-action="voir" data-id="baudroie-abyssale">Montre-moi la baudroie</button>
        <div data-quand="bete" class="cache"><p>Certains font de grands voyages : les poissons-lanternes passent la journée entre 300 et ${nb(espece('poissons-lanternes').profondeur_m.max)} m, et remontent la nuit pour manger près de la surface.</p></div>${vig('poissons-lanternes', 'baudroie-abyssale')}`,
    },
    {
      chapitre: 'Qui vit où ?', titre: 'Les plongeurs qui respirent de l\'air',
      texte: () => `<p>Les baleines doivent remonter respirer. Pourtant, certaines descendent très loin :</p><ul>
        <li>le <b>cachalot</b> jusqu'à ${nb(espece('cachalot').profondeur_m.max)} m, pour chasser le calmar géant ;</li>
        <li>la <b>baleine à bec de Cuvier</b>, record des mammifères : ${nb(espece('baleine-a-bec-de-cuvier').profondeur_m.max)} m, et une plongée de 222 minutes !</li></ul>
        <button class="montre" data-action="voir" data-id="baleine-a-bec-de-cuvier">Montre-moi la baleine à bec</button>
        <p>Leur truc : des côtes souples. Les poumons s'aplatissent sous la pression au lieu d'éclater.</p>${vig('cachalot', 'baleine-a-bec-de-cuvier', 'calmar-geant')}`,
    },
    {
      chapitre: 'Records', titre: 'Jusqu\'au fond',
      texte: () => `<p>En ${F('trieste_annee')}, deux hommes, Jacques Piccard et Don Walsh, sont descendus au fond de Challenger dans le <b>Trieste</b>, un <span class="mot" data-def="Un sous-marin d'exploration : une boule d'acier pour les passagers, accrochée sous un gros flotteur rempli d'essence.">bathyscaphe</span> : environ ${nb(F('trieste_profondeur'))} m.</p>
        <button class="montre" data-action="aller" data-z="${F('trieste_profondeur')}">Montre-moi le Trieste</button>
        <p>Les poissons, eux, ne descendent pas jusque-là. Le record filmé : un <b>poisson-limace</b> à ${nb(F('record_poisson'))} m. Vers ${nb(8000)} à ${nb(8500)} m, la pression serait trop forte pour tout poisson.</p>
        <button class="montre" data-action="voir" data-id="poisson-limace-des-mariannes">Montre-moi le poisson-limace des Mariannes</button>
        <p>Mais tout au fond, il y a encore de la vie : on a remonté <b>vivant</b> un petit crustacé (un amphipode) de ${nb(F('challenger_amphipode'))} m.</p>${vig('poisson-limace-des-mariannes', 'hirondellea')}`,
      entree(app) { app.aller(F('trieste_profondeur'), false); },
    },
    {
      chapitre: 'Records', titre: 'Ce qu\'il faut retenir',
      texte: () => `<div class="encadre retiens"><ul>
        <li>La lumière s'éteint couleur par couleur : le rouge d'abord, le bleu en dernier. Sous ${nb(F('zone_meso_max'))} m, c'est le noir.</li>
        <li>Il fait froid (${F('temp_abysses_min')} à ${F('temp_bathy')} °C) et ça ne change jamais.</li>
        <li>La pression augmente d'une atmosphère tous les ${F('pression_10m')} m.</li>
        <li>Chaque animal a son étage ; la vie va jusqu'au fond.</li></ul></div>
        <p>La suite : pourquoi tant d'animaux des abysses sont <b>rouges ou noirs</b>, et comment ils <b>font de la lumière</b>.</p>`,
    },
  ],
};

// En changeant de page, on remonte à la surface et l'animal choisi par un « Montre-moi » est oublié
// (puis la page va où elle veut, ex. le Trieste).
for (const page of livreDescente.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => {
    if (!app || !app.effacer) return entreePage && entreePage(app, livre);
    app.effacer();
    if (entreePage) entreePage(app, livre);
    requestAnimationFrame(() => app.recentrer());
  };
}

export default livreDescente;
