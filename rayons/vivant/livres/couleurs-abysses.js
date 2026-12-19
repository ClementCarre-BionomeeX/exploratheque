// SPDX-License-Identifier: LGPL-3.0-or-later
// Rouge dans le noir : un labo de lumière. On choisit la couleur de la lumière et celle de l'animal,
// et on voit, profondeur par profondeur, s'il reste visible. Puis la lampe rouge secrète du poisson-dragon.
import { el } from '../../../commun/outils.js';
import { F, COULEURS, lumiere, coefficients, profondeurOuReste, nb } from '../abysses/abysses-calculs.js';
import { choix, photoEspece, sources } from '../abysses/abysses-ui.js';
import { commentLire, zoneLecture, lisible } from '../../../commun/lire-graphique.js';

// Ce que renvoie chaque couleur d'animal, pour chaque couleur de lumière (schéma simple, de 0 à 1)
export const REFLETS = {
  rouge: { rouge: 1, orange: 0.3 },
  orange: { orange: 1, rouge: 0.6, jaune: 0.4 },
  jaune: { jaune: 1, orange: 0.6, vert: 0.5, rouge: 0.3 },
  vert: { vert: 1, cyan: 0.4, jaune: 0.3 },
  bleu: { bleu: 1, cyan: 0.5, violet: 0.4 },
  blanc: Object.fromEntries(['violet', 'bleu', 'cyan', 'vert', 'jaune', 'orange', 'rouge'].map((c) => [c, 0.9])),
  noir: Object.fromEntries(['violet', 'bleu', 'cyan', 'vert', 'jaune', 'orange', 'rouge'].map((c) => [c, 0.04])),
};
// Ce que voient les yeux (schéma) : la plupart des poissons des profondeurs voient surtout le bleu
export const YEUX = {
  humain: { violet: 1, bleu: 1, cyan: 1, vert: 1, jaune: 1, orange: 1, rouge: 1 },
  profond: { violet: 1, bleu: 1, cyan: 0.8, vert: 0.4, jaune: 0.1, orange: 0, rouge: 0 },
  dragon: { violet: 1, bleu: 1, cyan: 1, vert: 1, jaune: 0.8, orange: 0.7, rouge: 0.6 },
};
export const SEUIL_CACHE = 0.05; // l'œil reçoit moins de 5 % de ce que renvoie un animal blanc en plein soleil (ou collé à la lampe) : il paraît noir

const PROFS = [0, 5, 10, 25, 50, 100, 200, 400, 700];
const DISTANCES = [0.5, 1, 2, 3, 5, 8, 12];

/** Lumière de chaque couleur qui arrive (soleil : à la profondeur z ; lampe : aller-retour sur la distance d) */
function arrivee(source, couleurLumiere, x) {
  const r = {};
  for (const c of COULEURS) {
    const allumee = couleurLumiere === 'blanche' || couleurLumiere === c.nom ? 1 : 0;
    const k = coefficients(c.nom);
    r[c.nom] = allumee * (source === 'soleil' ? lumiere(c.nom, x) : k.reduce((s, a) => s + Math.exp(-a * 2 * x), 0) / k.length);
  }
  return r;
}
/** Ce que l'œil reçoit de l'animal, et comparé à un animal blanc au même endroit */
export function vu(source, couleurLumiere, couleurAnimal, x, yeux = 'humain') {
  const L = arrivee(source, couleurLumiere, x), R = REFLETS[couleurAnimal], S = YEUX[yeux];
  let anim = 0, blanc = 0, rgb = [0, 0, 0];
  for (const c of COULEURS) {
    const a = L[c.nom] * (R[c.nom] || 0) * S[c.nom];
    anim += a; blanc += L[c.nom] * 0.9 * S[c.nom];
    const h = c.ecran;
    rgb = rgb.map((v, i) => v + a * parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16));
  }
  // repère : un animal blanc en plein soleil (ou collé à la lampe), vu par nos yeux
  const L0 = arrivee(source, source === 'soleil' ? 'blanche' : couleurLumiere, 0);
  const ref = COULEURS.reduce((t, c) => t + L0[c.nom] * 0.9, 0);
  return { anim, blanc, ref, rapport: ref > 0 ? anim / ref : 0, rgb };
}
/** Profondeur (m) à partir de laquelle un animal de cette couleur paraît noir sous la lumière blanche du Soleil */
export function profondeurCache(couleurAnimal) {
  for (let z = 0; z <= 2000; z += 1) if (vu('soleil', 'blanche', couleurAnimal, z).rapport < SEUIL_CACHE) return z;
  return null;
}

function poisson(fill) {
  return `<svg viewBox="0 0 100 50" aria-hidden="true"><path d="M8 25 C 25 5, 65 5, 80 25 C 65 45, 25 45, 8 25 Z M78 25 L96 10 L96 40 Z" fill="${fill}" stroke="#ffffff22"/><circle cx="25" cy="21" r="3.2" fill="#000"/></svg>`;
}
function versEcran(rgb, total) {
  // on éclaircit (racine) pour voir les lumières faibles, mais le noir reste noir
  const m = Math.max(...rgb, 1e-9);
  const k = Math.pow(Math.min(1, total), 0.3) * 255 / m;
  return `rgb(${rgb.map((v) => Math.round(v * k)).join(',')})`;
}

function monter(zone, livre) {
  const etat = { source: 'soleil', lumiere: 'blanche', animal: 'rouge', yeux: 'humain' };
  const optionsLumiere = [{ v: 'blanche', texte: 'blanche (toutes)', couleur: '#fff' }, ...COULEURS.map((c) => ({ v: c.nom, texte: c.nom, couleur: c.ecran }))];
  const optionsAnimal = Object.keys(REFLETS).map((k) => ({ v: k, texte: k, couleur: { rouge: '#d22', orange: '#f80', jaune: '#fd0', vert: '#2b3', bleu: '#26f', blanc: '#fff', noir: '#111' }[k] }));
  const cSource = choix([{ v: 'soleil', texte: '☀️ Soleil, d\'en haut' }, { v: 'lampe', texte: '🔦 Lampe d\'un animal' }], etat.source, (v) => { etat.source = v; dessiner(); });
  const cLum = choix(optionsLumiere, etat.lumiere, (v) => { etat.lumiere = v; dessiner(); });
  const cAni = choix(optionsAnimal, etat.animal, (v) => { etat.animal = v; dessiner(); });
  const cYeux = choix([{ v: 'humain', texte: '👀 nos yeux' }, { v: 'profond', texte: '🐟 un poisson des profondeurs' }, { v: 'dragon', texte: '🐉 le poisson-dragon' }], etat.yeux, (v) => { etat.yeux = v; dessiner(); });
  const spectre = el('div', { class: 'aby-spectre' });
  const grille = el('div', { class: 'aby-bande-prof' });
  const bilan = el('p', {});
  const lecture = zoneLecture('Touche une case pour lire ce que l\'œil reçoit de l\'animal.');
  const lire = commentLire('couleurs-cases', 'la rangée de cases', [
    'Chaque case montre le <b>même animal</b>, à un endroit différent.',
    'Avec ☀️ le Soleil : le nombre en haut de la case est la <b>profondeur</b> en mètres. Les cases ne sont pas espacées pareil : 0, 5, 10, 25, 50, 100, 200, 400 et 700 m. La couleur du fond montre la lumière qui reste.',
    'Avec 🔦 une lampe : le nombre est la <b>distance</b> entre la lampe et l\'animal, en mètres.',
    'Le poisson est dessiné avec la couleur que l\'œil reçoit vraiment (un peu éclaircie pour l\'écran). Noir = on ne le voit plus : « 🙈 caché ».',
    `Règle du calcul : l\'animal est caché quand l\'œil reçoit de lui moins de ${SEUIL_CACHE * 100} sur 100 de ce que renvoie un animal blanc en plein soleil (ou collé à la lampe).`]);
  const ligneYeux = el('div', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'Qui regarde ?'), cYeux);
  zone.append(el('div', { class: 'aby-labo' },
    el('div', { class: 'titre-appli' }, 'Le labo des couleurs'),
    el('div', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'D\'où vient la lumière ?'), cSource),
    el('div', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'Couleur de la lumière'), cLum, spectre),
    el('div', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'Couleur de l\'animal'), cAni),
    ligneYeux, lire, grille, lecture, bilan,
    el('p', { class: 'aby-note' }, `Calcul : absorption de l'eau pure (Pope et Fry, 1997). Un animal est « caché » quand l'œil reçoit de lui moins de ${SEUIL_CACHE * 100} % de ce que renvoie un animal blanc en plein soleil (ou collé à la lampe) : il paraît alors noir, comme l'eau autour. Les reflets des couleurs d'animaux et les yeux sont un schéma simple.`),
    sources('couleurs_absorbees', 'rouge_invisible', 'poissons_sombres', 'yeux_bleu')));

  function dessiner() {
    cSource.poser(etat.source); cLum.poser(etat.lumiere); cAni.poser(etat.animal); cYeux.poser(etat.yeux);
    ligneYeux.classList.toggle('cache', etat.source !== 'lampe');
    spectre.replaceChildren(...COULEURS.map((c) => el('i', { style: { background: etat.lumiere === 'blanche' || etat.lumiere === c.nom ? c.ecran : '#222' } })));
    const xs = etat.source === 'soleil' ? PROFS : DISTANCES;
    const yeux = etat.source === 'soleil' ? 'humain' : etat.yeux;
    const res = xs.map((x) => ({ x, ...vu(etat.source, etat.lumiere, etat.animal, x, yeux) }));
    grille.replaceChildren(...res.map((r) => {
      const fond = etat.source === 'soleil' ? `hsl(205, 70%, ${Math.max(2, 45 * Math.pow(Math.max(r.blanc / r.ref, 1e-9), 0.4))}%)` : '#03080f';
      const cache = r.rapport < SEUIL_CACHE;
      const ou = etat.source === 'soleil' ? `À ${nb(r.x)} m de profondeur` : `À ${nb(r.x, 1)} m de la lampe`;
      const sur100 = r.rapport * 100;
      const phrase = `${ou}, l'œil reçoit de l'animal ${etat.animal} environ <b>${sur100 >= 1 ? nb(sur100, 0) : sur100 >= 0.1 ? nb(sur100, 1) : 'moins de 0,1'} sur 100</b> de ce que renverrait un animal blanc en plein soleil${etat.source === 'lampe' ? ' (ou collé à la lampe)' : ''}. ${cache ? `C'est moins de ${SEUIL_CACHE * 100} sur 100 : il paraît noir, il est <b>caché</b>.` : `C'est au moins ${SEUIL_CACHE * 100} sur 100 : il est <b>visible</b>.`}`;
      return lisible(el('div', { class: 'aby-case', style: { background: fond } },
        el('div', {}, etat.source === 'soleil' ? `${nb(r.x)} m` : `à ${nb(r.x, 1)} m`),
        el('div', { html: poisson(cache ? '#050505' : versEcran(r.rgb, r.rapport)) }),
        el('div', { class: 'vu' }, cache ? '🙈 caché' : '👁 visible')), phrase, lecture);
    }));
    const premier = res.find((r) => r.rapport < SEUIL_CACHE);
    bilan.innerHTML = etat.source === 'soleil'
      ? (premier ? `Un animal <b>${etat.animal}</b> sous cette lumière paraît noir dès <b>${nb(premier.x)} m</b> (dans nos cases).` : `Un animal <b>${etat.animal}</b> reste visible dans toutes ces cases.`)
      : (premier ? `Vu par ${etat.yeux === 'dragon' ? 'le poisson-dragon' : etat.yeux === 'profond' ? 'un poisson des profondeurs' : 'nous'}, l'animal <b>${etat.animal}</b> disparaît dès <b>${nb(premier.x, 1)} m</b> de la lampe.` : 'L\'animal reste visible à toutes ces distances.');
    livre.signaler('change', { ...etat, cache50: vu('soleil', 'blanche', etat.animal, 50).rapport < SEUIL_CACHE, premier: premier && premier.x });
  }
  const app = {
    etat,
    regler(o) { Object.assign(etat, o); dessiner(); },
    // le réglage du départ (celui d'un chargement neuf) : ce qu'un « Montre-moi » a choisi ne passe pas à la page suivante
    effacer() { app.regler({ source: 'soleil', lumiere: 'blanche', animal: 'rouge', yeux: 'humain' }); },
  };
  dessiner();
  return app;
}

const z1 = (c) => nb(profondeurOuReste(c, 0.01));

const livreCouleurs = {
  titre: 'Rouge dans le noir',
  sousTitre: 'pourquoi les animaux des abysses sont rouges ou noirs',
  monter,
  actions: {
    regler(app, livre, d) { app.regler(JSON.parse(d.etat)); },
  },
  pages: [
    {
      chapitre: 'La lumière', titre: 'Un arc-en-ciel caché',
      texte: `<p>La lumière du Soleil paraît blanche, mais c'est un <b>mélange</b> de couleurs : violet, bleu, cyan, vert, jaune, orange, rouge. Un arc-en-ciel les sépare.</p>
        <p>Un objet a une couleur parce qu'il <b>renvoie</b> certaines couleurs et <b>garde</b> les autres. Une tomate renvoie le rouge et avale le reste.</p>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"rouge","animal":"vert"}'>Montre-moi un poisson vert sous une lumière rouge</button>
        <div data-quand="change" class="cache"><p>Un poisson <b>vert</b> éclairé seulement en <b>rouge</b> n'a <b>rien à renvoyer</b> : il paraît noir, même à la surface ! Essaie d'autres mélanges avec les boutons.</p></div>`,
      entree(app) { app.regler({ source: 'soleil', lumiere: 'blanche', animal: 'rouge' }); },
    },
    {
      chapitre: 'La lumière', titre: 'L\'eau avale les couleurs',
      texte: () => `<p>L'eau n'est pas parfaitement transparente : elle avale un peu de lumière à chaque mètre. Et elle avale le <b>rouge</b> beaucoup plus vite que le <b>bleu</b>.</p>
        <p>Choisis une couleur de lumière et regarde à quelle profondeur l'animal blanc devient noir. Dans l'eau la plus pure, il reste 1 % de :</p>
        <ul><li>rouge jusqu'à ${z1('rouge')} m ;</li><li>orange jusqu'à ${z1('orange')} m ;</li><li>jaune jusqu'à ${z1('jaune')} m ;</li><li>vert jusqu'à ${z1('vert')} m ;</li><li>bleu jusqu'à ${z1('bleu')} m.</li></ul>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"rouge","animal":"blanc"}'>Montre-moi la lumière rouge</button>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"bleu","animal":"blanc"}'>Montre-moi la lumière bleue</button>
        <p class="aby-note">Mot savant : on dit que l'eau <i>absorbe</i> la lumière. C'est parce que les molécules d'eau se mettent à vibrer en avalant la lumière rouge.</p>`,
    },
    {
      chapitre: 'Se cacher', titre: 'Un poisson rouge dans le bleu',
      texte: () => `<p>Prends un poisson <b>rouge</b> et éclaire-le avec la vraie lumière du Soleil (blanche). En surface, il est bien rouge. Mais plus bas, il n'y a plus de rouge à renvoyer…</p>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"blanche","animal":"rouge"}'>Montre-moi le poisson rouge</button>
        <div data-quand="change" class="cache"><p>D'après notre calcul, dès environ <b>${nb(profondeurCache('rouge'))} m</b>, il renvoie si peu de lumière qu'il paraît <b>noir</b>, comme l'eau autour : il est <b>caché</b>.</p></div>
        <div class="encadre">C'est ce que disent les biologistes : dans les profondeurs, où l'eau a filtré la lumière rouge, une proie <b>rouge</b> est d'habitude <b>invisible</b>.</div>`,
    },
    {
      chapitre: 'Se cacher', titre: 'Rouge ou noir : deux façons de disparaître',
      texte: () => `<p>Beaucoup d'animaux des profondeurs sont <b>noirs</b> (ils se fondent dans le noir) ou <b>rouges</b> (ils paraissent noirs, puisqu'il n'y a plus de rouge).</p>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"blanche","animal":"noir"}'>Montre-moi un poisson noir</button>
        <p>Compare avec un poisson <b>bleu</b> : il renvoie justement la couleur qui reste… on le voit très loin !</p>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"blanche","animal":"bleu"}'>Montre-moi un poisson bleu</button>
        <p>Le <b>calmar vampire</b> va du noir velouté au rougeâtre ; le <b>poisson-dragon à mâchoire libre</b> s'appelle <i>niger</i>, « noir » en latin.</p>`,
      entree(app, livre) {
        const z = livre.zoneTexte;
        const b = el('div', { class: 'aby-grille2' }, photoEspece('calmar-vampire', { classe: 'moyenne' }), photoEspece('dragon-a-machoire-libre', { classe: 'moyenne' }));
        z.append(b);
      },
    },
    {
      chapitre: 'Se cacher', titre: 'Défi : la meilleure cachette',
      texte: () => `<div class="encadre defi">Tu es un petit animal à ${nb(50)} m de profondeur. Choisis ta couleur (avec la lumière <b>blanche</b> du Soleil) pour être <b>caché</b> à ${nb(50)} m.</div>
        <div data-quand="cache50" class="cache"><p>✔ Bravo : à ${nb(50)} m, cette couleur paraît noire. Les couleurs qui marchent : celles qui renvoient surtout ce que l'eau a déjà avalé (le rouge), ou rien du tout (le noir).</p></div>
        <div data-quand="vu50" class="cache"><p>✘ Raté : à ${nb(50)} m, il reste encore de la lumière de cette couleur. Essaie une autre couleur !</p></div>`,
      entree(app) { app.regler({ source: 'soleil', lumiere: 'blanche', animal: 'blanc' }); },
      quand: { change(d, livre) { if (d.source === 'soleil' && d.lumiere === 'blanche' && d.animal !== 'blanc') livre.signaler(d.cache50 ? 'cache50' : 'vu50'); } },
    },
    {
      chapitre: 'La lampe secrète', titre: 'Le poisson-dragon et sa lampe rouge',
      texte: `<p>Dans le noir complet, la seule lumière vient des animaux. Presque aucun animal des profondeurs ne sait faire de lumière <b>rouge</b>, et presque tous ont des yeux faits pour le <b>bleu</b> (la couleur qui reste, et celle de leurs lumières).</p>
        <p>Le <b>poisson-dragon à mâchoire libre</b> triche : sous ses yeux, il a une lampe <b>rouge</b>, et ses yeux, eux, voient le rouge. Les autres ne la voient pas : c'est une lampe <b>secrète</b> pour repérer les proies rouges !</p>
        <button class="montre" data-action="regler" data-etat='{"source":"lampe","lumiere":"rouge","animal":"rouge","yeux":"profond"}'>Montre-moi ce que voit un poisson ordinaire</button>
        <button class="montre" data-action="regler" data-etat='{"source":"lampe","lumiere":"rouge","animal":"rouge","yeux":"dragon"}'>Montre-moi ce que voit le poisson-dragon</button>
        <div data-quand="change" class="cache"><p>Regarde aussi la distance : la lumière rouge fait l'aller-retour jusqu'à la proie, et l'eau l'avale vite. La lampe rouge n'éclaire <b>que de près</b>.</p></div>`,
      entree(app, livre) { livre.zoneTexte.append(photoEspece('dragon-a-machoire-libre', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'La lampe secrète', titre: 'Ce qu\'il faut retenir',
      texte: () => `<div class="encadre retiens"><ul>
        <li>La lumière blanche est un mélange de couleurs ; l'eau avale le rouge en premier (1 % à ${z1('rouge')} m dans l'eau pure), le bleu en dernier.</li>
        <li>Une couleur qui n'est plus éclairée paraît noire : un animal rouge est caché dès quelques dizaines de mètres.</li>
        <li>Rouge ou noir, c'est le camouflage des profondeurs.</li>
        <li>Le poisson-dragon a une lampe rouge que presque personne d'autre ne voit.</li></ul></div>
        <p>Suite : <a href="livre.html?l=vivant/bioluminescence">les lumières des abysses</a>.</p>`,
    },
  ],
};

// En changeant de page, le labo revient au réglage du départ (puis la page règle ce qu'elle veut montrer).
for (const page of livreCouleurs.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.effacer) app.effacer(); if (entreePage) entreePage(app, livre); };
}

export default livreCouleurs;
