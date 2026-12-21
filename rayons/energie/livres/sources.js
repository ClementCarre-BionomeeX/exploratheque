// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « D'où vient notre énergie ? » : presque tout vient du Soleil ; le mélange mondial (2024, en exajoules) ;
// les combustibles fossiles (du Soleil d'il y a très longtemps) ; le vent, l'eau, le Soleil et le nucléaire pour
// l'électricité ; ce qui ne vient pas du Soleil. Des faits, calmement.
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, grands, nb, barres, puissanceDix } from '../commun.js';
import { F, src } from '../faits.js';

const EXA = mot('exajoule', 'Un milliard de milliards de joules : un 1 suivi de 18 zéros (10¹⁸ J).');
const MIX = [
  { id: 'petrole', icone: '🛢️', t: 'pétrole', cle: 'mixPetrole', couleur: '#7c6250' },
  { id: 'charbon', icone: '⚫', t: 'charbon', cle: 'mixCharbon', couleur: '#3a4248' },
  { id: 'gaz', icone: '🔥', t: 'gaz naturel', cle: 'mixGaz', couleur: '#ef8e39' },
  { id: 'renouvelables', icone: '🌬️', t: 'autres renouvelables (vent, Soleil…)', cle: 'mixRenouvelables', couleur: '#2e9b4b' },
  { id: 'nucleaire', icone: '⚛️', t: 'nucléaire', cle: 'mixNucleaire', couleur: '#b03a3a' },
  { id: 'hydro', icone: '💧', t: 'barrages (hydraulique)', cle: 'mixHydro', couleur: '#2a6fb0' },
];
export const totalMix = () => MIX.reduce((a, m) => a + F[m.cle].v, 0);
export const partFossile = () => (F.mixPetrole.v + F.mixCharbon.v + F.mixGaz.v) / totalMix();
const ELEC = [
  { t: '💧 barrages', v: F.hydroElec.v, cle: 'hydroElec', an: 2025 },
  { t: '☀️ Soleil', v: F.solaireElec.v, cle: 'solaireElec', an: 2025 },
  { t: '⚛️ nucléaire', v: F.nucleaireElec.v, cle: 'nucleaireElec', an: 2023 },
  { t: '🌬️ vent', v: F.eolienElec.v, cle: 'eolienElec', an: 2025 },
];

function pageSoleil(app) {
  app.vider(); app.titre('Le Soleil et nous');
  const res = el('div', { class: 'cache' }, grands([['☀️ sur la Terre, chaque seconde', `${puissanceDix(F.terreSeconde.v)} J`], ['🏙️ toute l\'humanité, chaque seconde', `${puissanceDix(F.pHumanite.v, 2)} J`], ['rapport', `≈ ${nb(Math.round(F.terreSeconde.v / F.pHumanite.v / 100) * 100)} fois`]]));
  app.corps.append(el('div', { class: 'grands-en' }, el('div', {}, 'la Terre au soleil', el('b', {}, '🌍☀️'))), res);
  app.soleil = { montrer() { res.classList.remove('cache'); } };
}
function pageMix(app, { flou = false } = {}) {
  app.vider(); app.titre(`Le monde en ${F.mixAnnee.v}`);
  const g = barres(MIX.map((m) => ({ t: `${m.icone} ${m.t.split(' (')[0]}`, v: F[m.cle].v, couleur: m.couleur, phrase: `${m.icone} ${m.t} : ${nb(F[m.cle].v, 1)} exajoules en ${F.mixAnnee.v}, soit ${nb((F[m.cle].v / totalMix()) * 100, 0)} % du total.` })),
    { format: (v) => `${nb(v, 0)} EJ`, titreAxe: `énergie fournie dans le monde en ${F.mixAnnee.v}, en exajoules (EJ)`, max: 210 });
  const zone = el('div', {}, g);
  if (flou) zone.classList.add('flou-hyp-en');
  app.corps.append(el('details', { class: 'lire-graphique', open: true }, el('summary', {}, '📖 Comment lire ces barres'),
    el('ol', {}, el('li', {}, 'Chaque barre est une source d\'énergie ; sa longueur dit combien elle a fourni en une année.'), el('li', {}, 'L\'unité est l\'exajoule : un milliard de milliards de joules.'), el('li', {}, 'Pour avoir une part, on divise une barre par le total de toutes les barres.'), el('li', {}, 'Touche une barre pour lire sa valeur en phrase.'))),
    zone, el('p', { class: 'note-en', html: `Total : ${nb(totalMix(), 0)} EJ. Sources ${MIX.map((m) => src(m.cle)).join(' ')}` }));
  app.mix = { zone };
}
function pageElec(app, { flou = false } = {}) {
  app.vider(); app.titre('Qui fait l\'électricité ?');
  const g = barres(ELEC.map((x) => ({ t: x.t, v: x.v, phrase: `${x.t} : environ ${x.v} % de l'électricité du monde en ${x.an}.` })), { format: (v) => `${v} %`, titreAxe: 'part de l\'électricité du monde (en %)', max: 20 });
  const zone = el('div', {}, g);
  if (flou) zone.classList.add('flou-hyp-en');
  app.corps.append(el('details', { class: 'lire-graphique', open: true }, el('summary', {}, '📖 Comment lire ces barres'),
    el('ol', {}, el('li', {}, 'Chaque barre : la part de l\'électricité du monde faite par cette source, sur 100.'), el('li', {}, 'Ce n\'est que l\'électricité, pas toute l\'énergie (les voitures, le chauffage au gaz…).'), el('li', {}, 'Le reste, qu\'on ne dessine pas, vient surtout des centrales au charbon et au gaz.'))),
    zone, el('p', { class: 'note-en', html: `Sources : ${ELEC.map((x) => src(x.cle)).join(' ')} (années ${[...new Set(ELEC.map((x) => x.an))].join(' et ')}).` }));
  app.elec = { zone };
}
function pageFossiles(app) {
  app.vider(); app.titre('Du Soleil enfoui');
  app.corps.append(el('div', { class: 'chaine-en' }, ...[['☀️', 'Soleil'], ['🌿', 'plantes et plancton d\'autrefois'], ['🪨', 'enfouis sous la terre pendant des millions d\'années'], ['🛢️', 'charbon, pétrole, gaz'], ['🔥', 'chaleur quand on les brûle']].flatMap(([i, t], k) => [k ? el('span', { class: 'fleche-en' }, '→') : null, el('span', { class: 'maillon-en' }, el('span', { class: 'icone-en' }, i), t)])),
    el('p', { class: 'note-en' }, 'Dessin de la chaîne : chaque étape a pris un temps immense.'));
}

export default {
  titre: 'D\'où vient notre énergie ?',
  sousTitre: 'le Soleil, le vent, l\'eau, les fossiles et les atomes',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le Soleil',
      titre: 'Une pluie d\'énergie',
      texte: `<p>Chaque seconde, la lumière du Soleil apporte à la Terre ${puissanceDix(F.terreSeconde.v)} joules ${src('terreSeconde')}. Toute l'humanité, elle, utilise environ ${puissanceDix(F.pHumanite.v, 2)} joules par seconde (des watts !) ${src('pHumanite')}.</p>
        <div data-hypothese="soleil"></div>
        <div data-quand="hypothese-soleil" class="cache"><p>Le Soleil apporte environ <b>${nb(Math.round(F.terreSeconde.v / F.pHumanite.v / 100) * 100)} fois</b> plus d'énergie que ce que l'humanité utilise. L'énergie ne manque pas : ce qui est difficile, c'est de la <b>récolter</b> et de la <b>garder</b> pour quand on en a besoin.</p></div>`,
      entree(app, livre) {
        pageSoleil(app);
        avantDeVoir(livre, {
          id: 'soleil', question: 'Combien de fois plus d\'énergie le Soleil apporte-t-il à la Terre que ce que l\'humanité utilise ?',
          rappel: '10¹⁷, c\'est 10 000 fois 10¹³ (on compte les zéros).',
          nombre: { min: 0.01, max: 1e8, echelle: 'log', unite: 'fois', depart: 1 },
          pourquoi: [{ v: 'zeros', t: 'Je compare les puissances de 10 : 17 − 13 = 4 zéros de plus', juste: true }, { v: 'moins', t: 'On utilise tellement d\'énergie !', retour: 'C\'est beaucoup pour nous, mais le Soleil inonde la Terre entière, jour après jour.' }],
          reponse: F.terreSeconde.v / F.pHumanite.v, reveler: () => app.soleil.montrer(),
        });
      },
    },
    {
      chapitre: 'Le monde',
      titre: 'Le mélange du monde',
      texte: `<p>Voici d'où venait l'énergie fournie dans le monde en ${F.mixAnnee.v}, en ${EXA}s ${src('mixAnnee')}. Le graphique est flouté le temps de ta réponse.</p>
        <p>Les <b>combustibles fossiles</b>, ce sont le charbon, le pétrole et le gaz.</p>
        <div data-hypothese="fossiles"></div>
        <div data-quand="hypothese-fossiles" class="cache"><p>Charbon + pétrole + gaz = ${nb(F.mixCharbon.v + F.mixPetrole.v + F.mixGaz.v, 0)} EJ sur ${nb(totalMix(), 0)} EJ : environ <b>${nb(partFossile() * 100, 0)} %</b>. Aujourd'hui, la plus grande partie de notre énergie vient encore des fossiles, et la part des autres sources grandit d'année en année.</p></div>`,
      entree(app, livre) {
        pageMix(app, { flou: true });
        avantDeVoir(livre, {
          id: 'fossiles', question: 'Quelle part de l\'énergie du monde vient des combustibles fossiles (charbon, pétrole, gaz) ?',
          nombre: { min: 0, max: 100, pas: 1, unite: '%', depart: 50 }, tolerance: 10,
          pourquoi: [{ v: 'voitures', t: 'Voitures, avions, chauffage : presque tout marche aux fossiles', juste: true }, { v: 'electricite', t: 'Tout marche à l\'électricité maintenant', retour: 'L\'électricité n\'est qu\'une partie de l\'énergie, et elle-même vient souvent de centrales au charbon ou au gaz.' }],
          reponse: partFossile() * 100, reveler: () => app.mix.zone.classList.remove('flou-hyp-en'),
        });
      },
    },
    {
      titre: 'Du Soleil enfoui',
      texte: `<p>Le charbon, le pétrole et le gaz se sont formés sous terre à partir de restes d'êtres vivants très anciens : plantes, animaux, plancton ${src('fossileOrigine')}.</p>
        <div data-hypothese="origine"></div>
        <div data-quand="hypothese-origine" class="cache"><p>Ces plantes et ce plancton avaient grandi grâce à la lumière du Soleil, il y a des millions d'années. Brûler du pétrole, c'est libérer de la lumière du Soleil gardée sous terre ! C'est pour ça qu'on dit « fossile ». Et comme il a fallu des millions d'années pour les fabriquer, on ne peut pas les refaire à notre rythme.</p></div>`,
      entree(app, livre) {
        pageFossiles(app);
        avantDeVoir(livre, {
          id: 'origine', question: 'Tout au début de la chaîne, d\'où vient l\'énergie du pétrole ?',
          choix: [{ v: 'terre', t: 'De la chaleur du centre de la Terre', icone: '🌋' }, { v: 'soleil', t: 'Du Soleil, il y a très longtemps', icone: '☀️' }, { v: 'pierre', t: 'Des pierres elles-mêmes', icone: '🪨' }],
          pourquoi: [{ v: 'vivant', t: 'Il vient d\'êtres vivants, qui avaient besoin du Soleil', juste: true }, { v: 'chaud', t: 'C\'est chaud sous la terre', retour: 'La chaleur a aidé à transformer les restes, mais l\'énergie elle-même était déjà dans les plantes et le plancton.' }],
          reponse: 'soleil',
        }, { flous: [app.corps.querySelector('.chaine-en')] });
      },
    },
    {
      chapitre: 'L\'électricité',
      titre: 'Le vent, l\'eau, le Soleil, les atomes',
      texte: `<p>Pour fabriquer de l'électricité sans brûler de fossiles, on a des barrages, des éoliennes, des panneaux solaires et des centrales nucléaires. Une seule grande éolienne peut fournir jusqu'à ${nb(F.pEolienne.v / 1e6)} millions de watts ${src('pEolienne')}.</p>
        <div data-hypothese="elec"></div>
        <div data-quand="hypothese-elec" class="cache"><p>Les <b>barrages</b> font le plus d'électricité de ces quatre-là : environ ${F.hydroElec.v} % de l'électricité du monde ${src('hydroElec')}. Le Soleil (${F.solaireElec.v} %) ${src('solaireElec')} et le vent (plus de ${F.eolienElec.v} %) ${src('eolienElec')} grandissent très vite ; le nucléaire en fait environ ${F.nucleaireElec.v} % ${src('nucleaireElec')}.</p></div>`,
      entree(app, livre) {
        pageElec(app, { flou: true });
        avantDeVoir(livre, {
          id: 'elec', question: 'Parmi ces quatre sources, laquelle fait le plus d\'électricité dans le monde ?',
          choix: [{ v: 'vent', t: 'Le vent', icone: '🌬️' }, { v: 'eau', t: 'Les barrages', icone: '💧' }, { v: 'soleil', t: 'Le Soleil', icone: '☀️' }, { v: 'nucleaire', t: 'Le nucléaire', icone: '⚛️' }],
          pourquoi: [{ v: 'ancien', t: 'Les barrages existent depuis très longtemps', juste: true }, { v: 'nouveau', t: 'Les éoliennes sont partout', retour: 'Elles sont de plus en plus nombreuses, mais les grands barrages ont une énorme avance.' }],
          reponse: 'eau', reveler: () => app.elec.zone.classList.remove('flou-hyp-en'),
        });
      },
    },
    {
      titre: 'Ce qui ne vient pas du Soleil',
      texte: `<p>Le vent ? Le Soleil chauffe l'air inégalement, l'air chaud monte, l'air frais prend sa place : ça fait du vent. L'eau des barrages ? Le Soleil l'a évaporée de la mer, elle est retombée en pluie sur les montagnes. Le bois ? Un arbre a grandi au soleil.</p>
        <div data-hypothese="pas-soleil"></div>
        <div data-quand="hypothese-pas-soleil" class="cache"><p>L'uranium des centrales nucléaires était déjà dans les roches quand la Terre s'est formée  : son énergie est cachée dans ses noyaux, elle ne vient pas de la lumière du Soleil. C'est une des rares énergies qui ne viennent pas du Soleil (avec la chaleur du centre de la Terre et les marées, que tire la Lune).</p></div>`,
      entree(app, livre) {
        pageElec(app);
        avantDeVoir(livre, {
          id: 'pas-soleil', question: 'Laquelle de ces énergies ne vient <b>pas</b> du Soleil ?',
          choix: [{ v: 'vent', t: 'Le vent', icone: '🌬️' }, { v: 'bois', t: 'Le bois', icone: '🪵' }, { v: 'barrage', t: 'Un barrage', icone: '💧' }, { v: 'uranium', t: 'L\'uranium', icone: '⚛️' }],
          pourquoi: [{ v: 'noyau', t: 'Son énergie est dans ses noyaux, pas dans la lumière', juste: true }, { v: 'eau', t: 'L\'eau vient de la pluie, pas du Soleil', retour: 'Pour que la pluie tombe sur la montagne, le Soleil a dû évaporer l\'eau de la mer.' }],
          reponse: 'uranium',
        });
      },
    },
    {
      titre: 'Ce qu\'il faut retenir',
      texte: `<ul><li>☀️ Presque toute notre énergie vient, au bout de la chaîne, du Soleil ;</li>
        <li>🛢️ aujourd'hui, la plus grande partie vient des fossiles (du Soleil d'il y a des millions d'années) ;</li>
        <li>💧🌬️☀️⚛️ pour l'électricité, on a aussi les barrages, le vent, le Soleil et le nucléaire ;</li>
        <li>🔁 chaque source passe par une chaîne de transformations, avec ses pertes (livre <a href="livre.html?l=energie/rendement">Où va l'énergie perdue ?</a>).</li></ul>
        <p>À toi de monter tes propres chaînes dans l'atelier <a href="livre.html?l=energie/machine">La machine à énergie</a> !</p>
        <button class="montre" data-action="mix">Montre-moi le mélange du monde</button>`,
      entree(app) { pageElec(app); },
      actions: { mix: (app) => pageMix(app) },
    },
  ],
};
