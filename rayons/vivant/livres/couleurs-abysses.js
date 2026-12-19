// SPDX-License-Identifier: LGPL-3.0-or-later
// Rouge dans le noir : un labo de lumière. On choisit la couleur de la lumière et celle de l'animal,
// et on voit, profondeur par profondeur, s'il reste visible. Puis la lampe rouge secrète du poisson-dragon.
import { el } from '../../../commun/outils.js';
import { F, COULEURS, lumiere, coefficients, profondeurOuReste, nb } from '../abysses/abysses-calculs.js';
import { choix, photoEspece, sources, voiler } from '../abysses/abysses-ui.js';
import { placerHypothese } from '../../../commun/hypothese.js';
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
/** Distance (m, au dixième) à partir de laquelle la lampe rouge n'éclaire plus assez une proie rouge pour l'œil du poisson-dragon */
export function porteeLampeRouge() {
  for (let d = 0; d <= 50; d += 0.1) if (vu('lampe', 'rouge', 'rouge', d, 'dragon').rapport < SEUIL_CACHE) return Math.round(d * 10) / 10;
  return null;
}
/** Le défi de la cachette : cette couleur est-elle cachée à 50 m (lumière blanche du Soleil) ? */
export const PROF_CACHETTE = 50;
export const cacheA = (couleur, z = PROF_CACHETTE) => vu('soleil', 'blanche', couleur, z).rapport < SEUIL_CACHE;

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
  const resultats = el('div', { class: 'aby-resultats' }, grille, lecture, bilan); // voilé tant que l'hypothèse de la page n'est pas verrouillée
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
    ligneYeux, lire, resultats,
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
    effacer() { voiler(resultats, false); app.regler({ source: 'soleil', lumiere: 'blanche', animal: 'rouge', yeux: 'humain' }); },
    voiler(oui = true) { voiler(resultats, oui); },
  };
  dessiner();
  return app;
}

const z1 = (c) => nb(profondeurOuReste(c, 0.01));
const CACHEES = Object.keys(REFLETS).filter((c) => cacheA(c));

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
        <div data-hypothese="vert-rouge"></div>
        <div data-quand="hypothese-vert-rouge" class="cache"><p>Un poisson <b>vert</b> éclairé seulement en <b>rouge</b> n'a <b>rien à renvoyer</b> : il paraît noir, même à la surface ! Essaie d'autres mélanges avec les boutons.</p>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"rouge","animal":"vert"}'>Montre-moi un poisson vert sous une lumière rouge</button></div>`,
      entree(app, livre) {
        app.regler({ source: 'soleil', lumiere: 'blanche', animal: 'rouge' });
        app.voiler();
        placerHypothese(livre, {
          id: 'vert-rouge', question: 'Un poisson <b>vert</b>, juste sous la surface, éclairé <b>seulement</b> par une lumière <b>rouge</b>. De quelle couleur le vois-tu ?',
          rappel: ['Un objet <b>renvoie</b> certaines couleurs et <b>garde</b> les autres : une tomate renvoie le rouge.', 'Un poisson vert renvoie le vert (et un peu de ses voisins, cyan et jaune).'],
          choix: [{ v: 'vert', t: 'Vert', icone: '🟢' }, { v: 'rouge', t: 'Rouge', icone: '🔴' }, { v: 'marron', t: 'Un mélange marron', icone: '🟤' }, { v: 'noir', t: 'Noir', icone: '⚫' }],
          pourquoi: [
            { v: 'rien', t: 'Il n\'y a pas de vert dans la lumière : il n\'a rien à renvoyer', juste: true },
            { v: 'sien', t: 'Un poisson vert reste vert', retour: 'Sa peau est verte… mais pour paraître vert, il faut de la lumière verte à renvoyer. Ici il n\'y en a pas.' },
            { v: 'melange', t: 'Le rouge et le vert se mélangent', retour: 'Les couleurs se mélangent quand deux lumières arrivent ensemble à l\'œil. Ici, le poisson ne renvoie rien du rouge : il ne reste rien à mélanger.' },
          ],
          reponse: 'noir', motResultat: 'Ce que montre le labo',
          reveler: () => { app.voiler(false); app.regler({ source: 'soleil', lumiere: 'rouge', animal: 'vert' }); },
        });
      },
    },
    {
      chapitre: 'La lumière', titre: 'L\'eau avale les couleurs',
      texte: () => `<p>L'eau n'est pas parfaitement transparente : elle avale un peu de lumière à chaque mètre. Et elle avale le <b>rouge</b> beaucoup plus vite que le <b>bleu</b>.</p>
        <div data-hypothese="un-pourcent"></div>
        <div data-quand="hypothese-un-pourcent" class="cache"><p>Choisis une couleur de lumière et regarde à quelle profondeur l'animal blanc devient noir. Dans l'eau la plus pure, il reste 1 % de :</p>
        <ul><li>rouge jusqu'à ${z1('rouge')} m ;</li><li>orange jusqu'à ${z1('orange')} m ;</li><li>jaune jusqu'à ${z1('jaune')} m ;</li><li>vert jusqu'à ${z1('vert')} m ;</li><li>bleu jusqu'à ${z1('bleu')} m.</li></ul>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"rouge","animal":"blanc"}'>Montre-moi la lumière rouge</button>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"bleu","animal":"blanc"}'>Montre-moi la lumière bleue</button></div>
        <p class="aby-note">Mot savant : on dit que l'eau <i>absorbe</i> la lumière. C'est parce que les molécules d'eau se mettent à vibrer en avalant la lumière rouge.</p>`,
      entree(app, livre) {
        app.voiler();
        placerHypothese(livre, {
          id: 'un-pourcent', question: 'Dans l\'eau la plus pure, à quelle profondeur ne reste-t-il plus que <b>1 %</b> de la lumière <b>rouge</b> du Soleil ?',
          rappel: [`Pour le <b>bleu</b>, il reste 1 % à environ ${z1('bleu')} m.`, 'L\'eau avale le rouge <b>beaucoup plus vite</b> que le bleu.'],
          nombre: { min: 1, max: 1000, echelle: 'log', depart: 100, unite: 'm', format: (v) => nb(v, v < 10 ? 1 : 0), reperes: [{ v: 10, t: '10 m' }, { v: 100, t: '100 m' }, { v: 1000, t: '1 000 m' }] },
          tolerance: 2,
          pourquoi: [
            { v: 'vite', t: 'Beaucoup plus vite que le bleu : bien moins profond', juste: true },
            { v: 'proche', t: 'À peu près comme le bleu', retour: `Le rouge s'éteint plus de ${nb(Math.floor(profondeurOuReste('bleu', 0.01) / profondeurOuReste('rouge', 0.01)))} fois plus vite que le bleu !` },
          ],
          reponse: profondeurOuReste('rouge', 0.01),
          expliquer: () => `Orange : ${z1('orange')} m, jaune : ${z1('jaune')} m, vert : ${z1('vert')} m, bleu : ${z1('bleu')} m.`,
          reveler: () => { app.voiler(false); app.regler({ source: 'soleil', lumiere: 'rouge', animal: 'blanc' }); },
        });
      },
    },
    {
      chapitre: 'Se cacher', titre: 'Un poisson rouge dans le bleu',
      texte: () => `<p>Prends un poisson <b>rouge</b> et éclaire-le avec la vraie lumière du Soleil (blanche). En surface, il est bien rouge. Mais plus bas, il n'y a plus de rouge à renvoyer…</p>
        <div data-hypothese="poisson-rouge"></div>
        <div data-quand="hypothese-poisson-rouge" class="cache"><p>D'après notre calcul, dès environ <b>${nb(profondeurCache('rouge'))} m</b>, il renvoie si peu de lumière qu'il paraît <b>noir</b>, comme l'eau autour : il est <b>caché</b>.</p>
        <button class="montre" data-action="regler" data-etat='{"source":"soleil","lumiere":"blanche","animal":"rouge"}'>Montre-moi le poisson rouge</button></div>
        <div class="encadre">C'est ce que disent les biologistes : dans les profondeurs, où l'eau a filtré la lumière rouge, une proie <b>rouge</b> est d'habitude <b>invisible</b>.</div>`,
      entree(app, livre) {
        app.voiler();
        placerHypothese(livre, {
          id: 'poisson-rouge', question: 'À partir de quelle profondeur le poisson rouge paraît-il <b>noir</b> (caché) ?',
          rappel: ['Il ne renvoie que le <b>rouge</b> (et un peu d\'orange).', `Page d'avant : il reste 1 % du rouge vers ${z1('rouge')} m, et 1 % de l'orange vers ${z1('orange')} m.`, `Caché = l'œil reçoit de lui moins de ${SEUIL_CACHE * 100} sur 100 de ce que renvoie un animal blanc en plein soleil.`],
          nombre: { min: 1, max: 1000, echelle: 'log', depart: 100, unite: 'm', format: (v) => nb(v, v < 10 ? 1 : 0), reperes: [{ v: 10, t: '10 m' }, { v: 100, t: '100 m' }] },
          tolerance: 2.5,
          pourquoi: [
            { v: 'rouge', t: 'Dès que le rouge commence à manquer, il n\'a presque plus rien à renvoyer', juste: true },
            { v: 'noir', t: 'Seulement dans le noir complet, tout en bas', retour: 'Pas besoin d\'attendre le noir : il suffit que <b>sa</b> couleur ait disparu. Le bleu qui reste, il ne le renvoie pas.' },
          ],
          reponse: profondeurCache('rouge'),
          comparer: (pari, vrai, { defaut }) => `${defaut} Même avant que le rouge ait <i>tout</i> disparu, le poisson renvoie déjà bien moins qu'un animal blanc, qui profite aussi du vert et du bleu.`,
          reveler: () => { app.voiler(false); app.regler({ source: 'soleil', lumiere: 'blanche', animal: 'rouge' }); },
        });
      },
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
      texte: () => `<div class="encadre defi">Tu es un petit animal à ${nb(PROF_CACHETTE)} m de profondeur, sous la lumière <b>blanche</b> du Soleil. Choisis ta couleur pour être <b>caché</b>. Une seule réponse : réfléchis avec ce que tu sais !</div>
        <div data-hypothese="cachette"></div>
        <div data-quand="hypothese-cachette" class="cache"><p>À ${nb(PROF_CACHETTE)} m, les couleurs qui cachent : ${CACHEES.join(', ')}. Ce sont celles qui renvoient surtout ce que l'eau a déjà avalé (le rouge, l'orange, le jaune), ou rien du tout (le noir). Essaie-les toutes dans le labo.</p></div>`,
      entree(app, livre) {
        app.regler({ source: 'soleil', lumiere: 'blanche', animal: 'blanc' });
        app.voiler();
        placerHypothese(livre, {
          id: 'cachette', question: `Quelle couleur te cache à ${nb(PROF_CACHETTE)} m ?`,
          rappel: [`Il reste 1 % du rouge vers ${z1('rouge')} m, de l'orange vers ${z1('orange')} m, du jaune vers ${z1('jaune')} m, du vert vers ${z1('vert')} m, du bleu vers ${z1('bleu')} m.`, 'Un animal paraît noir quand il ne reste presque plus rien de la couleur qu\'il renvoie.'],
          choix: ['rouge', 'jaune', 'vert', 'bleu', 'blanc', 'noir'].map((c) => ({ v: c, t: c.charAt(0).toUpperCase() + c.slice(1), icone: { rouge: '🔴', jaune: '🟡', vert: '🟢', bleu: '🔵', blanc: '⚪', noir: '⚫' }[c] })),
          pourquoi: [
            { v: 'avalee', t: 'Ma couleur a déjà été avalée par l\'eau à cette profondeur', juste: true },
            { v: 'rien', t: 'Je ne renvoie aucune couleur', juste: true },
            { v: 'eau', t: 'Je suis de la couleur de l\'eau', retour: 'Bonne idée près de la surface… mais un animal bleu renvoie justement le bleu qui reste : dans la mer, il se voit de loin.' },
          ],
          reponse: (pari) => (cacheA(pari) ? pari : 'noir'),
          comparer: (pari) => {
            const r = vu('soleil', 'blanche', pari, PROF_CACHETTE).rapport * 100;
            return cacheA(pari)
              ? `Ta couleur, <b>${pari}</b> : à ${nb(PROF_CACHETTE)} m, l'œil reçoit de toi moins de ${SEUIL_CACHE * 100} sur 100 de ce que renverrait un animal blanc en plein soleil (${r < 1 ? 'presque rien' : `${nb(r, 0)} sur 100`}). Tu es <b>caché</b>, comme ton hypothèse le disait. Les autres couleurs qui cachent ici : ${CACHEES.filter((c) => c !== pari).join(', ')}.`
              : `Ta couleur, <b>${pari}</b> : à ${nb(PROF_CACHETTE)} m, l'œil reçoit encore ${nb(r, 0)} sur 100 de ce que renverrait un animal blanc en plein soleil. C'est au moins ${SEUIL_CACHE * 100} : on te voit encore. ${pari === 'vert' ? 'Le vert faiblit, mais il en reste encore un peu : tout juste visible !' : 'Il reste beaucoup de bleu à cette profondeur, et tu en renvoies.'} Les couleurs qui cachent ici : ${CACHEES.join(', ')}.`;
          },
          reveler: (pari) => { app.voiler(false); app.regler({ source: 'soleil', lumiere: 'blanche', animal: pari }); },
        });
      },
    },
    {
      chapitre: 'La lampe secrète', titre: 'Le poisson-dragon et sa lampe rouge',
      texte: `<p>Dans le noir complet, la seule lumière vient des animaux. Presque aucun animal des profondeurs ne sait faire de lumière <b>rouge</b>, et presque tous ont des yeux faits pour le <b>bleu</b> (la couleur qui reste, et celle de leurs lumières).</p>
        <p>Le <b>poisson-dragon à mâchoire libre</b> triche : sous ses yeux, il a une lampe <b>rouge</b>, et ses yeux, eux, voient le rouge. Les autres ne la voient pas : c'est une lampe <b>secrète</b> pour repérer les proies rouges !</p>
        <div data-hypothese="lampe"></div>
        <div data-quand="hypothese-lampe" class="cache"><p>La lumière rouge fait l'aller-retour jusqu'à la proie, et l'eau l'avale vite : la lampe rouge n'éclaire <b>que de près</b>.</p>
        <button class="montre" data-action="regler" data-etat='{"source":"lampe","lumiere":"rouge","animal":"rouge","yeux":"profond"}'>Montre-moi ce que voit un poisson ordinaire</button>
        <button class="montre" data-action="regler" data-etat='{"source":"lampe","lumiere":"rouge","animal":"rouge","yeux":"dragon"}'>Montre-moi ce que voit le poisson-dragon</button></div>`,
      entree(app, livre) {
        livre.zoneTexte.append(photoEspece('dragon-a-machoire-libre', { classe: 'moyenne' }));
        app.voiler();
        placerHypothese(livre, {
          id: 'lampe', question: 'Jusqu\'à quelle distance la lampe rouge du poisson-dragon lui montre-t-elle une proie rouge ?',
          rappel: [`L'eau avale vite le rouge : il n'en reste que 1 % après ${z1('rouge')} m d'eau.`, 'La lumière de la lampe fait un <b>aller-retour</b> : de la lampe à la proie, puis de la proie à l\'œil.'],
          nombre: { min: 0.1, max: 100, echelle: 'log', depart: 10, unite: 'm', format: (v) => nb(v, v < 10 ? 1 : 0), reperes: [{ v: 1, t: '1 m' }, { v: 10, t: '10 m' }, { v: 100, t: '100 m' }] },
          tolerance: 2,
          pourquoi: [
            { v: 'aller-retour', t: 'Aller et retour : deux fois plus d\'eau, la lumière s\'éteint vite', juste: true },
            { v: 'loin', t: 'Une lampe porte loin dans le noir', retour: 'Dans l\'air, oui. Dans l\'eau, la lumière rouge est avalée en quelques mètres : la lampe n\'éclaire que de près.' },
          ],
          reponse: porteeLampeRouge(),
          expliquer: () => 'Un poisson ordinaire, lui, ne voit pas du tout le rouge : pour lui, la proie reste noire même collée à la lampe.',
          reveler: () => { app.voiler(false); app.regler({ source: 'lampe', lumiere: 'rouge', animal: 'rouge', yeux: 'dragon' }); },
        });
      },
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
