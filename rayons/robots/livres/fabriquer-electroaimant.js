// SPDX-License-Identifier: LGPL-3.0-or-later
// Fiche à fabriquer « Fabriquer un électroaimant » : le matériel, le montage à cocher (et à imprimer),
// le carnet de mesures (tours de fil → trombones) comparé au modèle jouet du livre « L'aimant qu'on allume ».
import { el, nombre } from '../../../commun/outils.js';
import { appli, securite, essai, graphe, s, mot, etapes, boutonImprimer } from '../moteurs/dessins.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { F, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const EMAILLE = mot('fil émaillé', 'Du fil de cuivre recouvert d\'un vernis très fin (souvent rouge ou doré). Le vernis empêche les tours de se toucher. On le gratte aux deux bouts pour que le courant puisse entrer.');

const ETAPES = [
  'Un adulte prépare : un gros clou ou un boulon en fer (environ 8 cm), 2 à 3 mètres de fil de cuivre émaillé fin (ou de fil électrique fin isolé), une pile AA, du ruban adhésif, des trombones.',
  'L\'adulte gratte le vernis (ou enlève le plastique) sur 2 cm à chaque bout du fil, avec du papier de verre.',
  'Laisse 20 cm de fil libre, puis enroule le fil autour du clou, toujours dans le même sens, tours serrés les uns à côté des autres. Compte tes tours !',
  'Arrivé au bout du clou, continue par-dessus la première couche si tu veux plus de tours (toujours dans le même sens). Laisse 20 cm libres à la fin.',
  'Fixe les deux bouts avec un morceau de ruban adhésif pour que la bobine ne se défasse pas.',
  'Tiens la pile par le milieu. Avec l\'adulte, pose un bout de fil sur le + et l\'autre sur le − (on peut les tenir avec du ruban adhésif).',
  'Approche la pointe du clou des trombones : combien en soulève-t-il ? Note-le dans le carnet.',
  'Débranche la pile après quelques secondes : les trombones tombent ! (S\'il en reste un collé, c\'est que le clou garde un tout petit peu d\'aimantation.)',
];

/** Le carnet : mesures de l'enfant (tours → trombones) et la courbe du modèle jouet */
function carnet(app, livre) {
  app.vider(); app.titre('Mon carnet d\'électroaimant');
  const mesures = livre.lire('mesures', []);
  const G = graphe({ largeur: 560, hauteur: 280, x: { min: 0, max: 200, titre: 'tours de fil', format: (v) => nombre(v, 0) }, y: { min: 0, max: 20, titre: 'trombones soulevés', format: (v) => nombre(v, 0) },
    aide: ['Chaque point rouge est une de tes mesures : sa place de gauche à droite dit le nombre de tours, sa hauteur le nombre de trombones.', 'La ligne bleue est le modèle jouet du livre « L\'aimant qu\'on allume » (1 pile, avec le clou).', 'Tes points ne seront pas exactement sur la ligne : ton fil, ton clou et tes trombones sont différents. Ce qui compte : est-ce que ça monte quand les tours augmentent ?', 'Touche un point pour lire ta mesure.'] });
  const liste = el('div', { class: 'grands-rob' });
  function dessiner() {
    G.effacer();
    let d = '';
    for (let t = 0; t <= 200; t += 5) d += `${d ? 'L' : 'M'}${G.X(t)},${G.Y(C.trombones(t, 1, true))}`;
    G.couche.append(s('path', { d, class: 'courbe-vitesse-rob' }));
    mesures.forEach((m) => G.couche.append(s('circle', { cx: G.X(Math.min(m.tours, 200)), cy: G.Y(Math.min(m.trombones, 20)), r: 7, class: 'point-sien-rob', onclick: () => G.lire(`Ta mesure : <b>${m.tours} tours</b>${m.clou ? '' : ' (sans clou)'}, <b>${m.trombones}</b> trombone${m.trombones > 1 ? 's' : ''}. Le modèle prévoyait ${C.trombones(m.tours, 1, m.clou)}.`) })));
    liste.replaceChildren(...mesures.map((m, i) => el('div', {}, `mesure ${i + 1}`, el('b', {}, `${m.tours} tours → ${m.trombones}`))));
  }
  const tours = el('input', { type: 'number', min: 1, max: 1000, step: 1, placeholder: 'tours', 'aria-label': 'nombre de tours de fil' });
  const nb = el('input', { type: 'number', min: 0, max: 100, step: 1, placeholder: 'trombones', 'aria-label': 'nombre de trombones soulevés' });
  const clou = el('input', { type: 'checkbox', checked: true, 'aria-label': 'avec le clou' });
  const msg = el('p', { class: 'etiquette' });
  function ajouter(t = +tours.value, n = +nb.value, avecClou = clou.checked) {
    if (!(t >= 1 && t <= 1000 && n >= 0 && n <= 100 && Number.isInteger(n))) { msg.textContent = 'Vérifie tes nombres : des tours entre 1 et 1000, des trombones entre 0 et 100.'; return false; }
    mesures.push({ tours: Math.round(t), trombones: n, clou: avecClou }); livre.garder('mesures', mesures.slice(-20));
    msg.textContent = 'Mesure ajoutée.'; dessiner(); livre.signaler('mesure', { n: mesures.length });
    if (mesures.length >= 3) livre.reussir('carnet');
    return true;
  }
  app.corps.append(G.boite, el('div', { class: 'rangee' }, 'Tours :', tours, 'Trombones :', nb, el('label', {}, clou, ' avec le clou'), el('button', { class: 'principal', onclick: () => ajouter() }, 'Ajouter')), msg, liste,
    el('button', { class: 'petit', onclick: () => { mesures.length = 0; livre.garder('mesures', []); dessiner(); } }, 'Effacer mes mesures'));
  app.carnet = { ajouter, mesures };
  dessiner();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Fabriquer un électroaimant',
  sousTitre: 'fiche à fabriquer : un clou, du fil, une pile',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Préparer',
      titre: 'Ce qu\'on va fabriquer',
      texte: `<p>Un vrai électroaimant, comme celui de William Sturgeon en ${F.sturgeon.v} ${src('sturgeon')} : un clou en fer, du fil enroulé autour, une pile. Il soulève des trombones… et les lâche quand on débranche.</p>
        <p>Si tu ne l'as pas encore lu, le livre <a href="livre.html?l=robots/electroaimant">L'aimant qu'on allume</a> explique pourquoi ça marche.</p>
        <p><b>Matériel :</b> un gros clou ou un boulon en fer, 2 à 3 m de ${EMAILLE} (ou de fil électrique fin), une pile AA, du ruban adhésif, du papier de verre, une boîte de trombones.</p>
        ${securite(`Une bobine sur une pile, c'est presque un court-circuit : le fil et la pile <b>chauffent</b> ${src('courtCircuitChaud')}. On branche <b>quelques secondes</b> seulement, avec <b>une seule pile AA</b>, jamais une batterie de téléphone, jamais la prise du mur. Lis <a href="livre.html?l=robots/securite">la sécurité</a> avec l'adulte.`)}`,
      entree: (app, livre) => carnet(app, livre),
    },
    {
      chapitre: 'Fabriquer',
      titre: 'La fiche de montage',
      texte: `<ol>${ETAPES.map((e) => `<li>${e}</li>`).join('')}</ol>
        ${securite('Si le fil ou la pile deviennent chauds : on débranche tout de suite et on attend.')}`,
      entree: (app, livre) => {
        app.vider(); app.titre('À cocher pendant le montage');
        app.corps.append(etapes(ETAPES, livre, 'etapes', () => { livre.reussir('montage'); livre.signaler('fini'); }), el('div', { class: 'rangee' }, boutonImprimer()));
      },
    },
    {
      chapitre: 'Expériences',
      titre: 'Expérience 1 : plus de tours',
      texte: `<p>Le livre de l'électroaimant dit : plus de tours, plus fort ${src('produitNI')}. Vérifions-le pour de vrai ! D'abord, ton hypothèse :</p>
        <div data-hypothese="vrai-tours"></div>
        ${essai('Fais une bobine de <b>20 tours</b>, compte les trombones. Puis ajoute des tours (40, puis 60…) et recompte à chaque fois. Note chaque mesure dans le carnet de l\'appli.')}
        <p>Tes points ne seront pas pile sur la ligne du modèle, et c'est normal : un modèle est une recette simplifiée (voir <a href="livre.html?l=science/modeles">Tous les modèles sont faux</a>). La question : <b>est-ce que ça monte ?</b></p>
        <p class="etiquette">Astuce de scientifique : refais chaque mesure 3 fois, et garde celle du milieu (voir <a href="livre.html?l=science/mesurer">Mesurer, c'est se tromper un peu</a>).</p>
        <button class="montre" data-action="exemple">Ajoute un exemple de mesure</button>`,
      entree: (app, livre) => {
        carnet(app, livre);
        placerHypothese(livre, {
          id: 'vrai-tours', question: 'Avec ta vraie bobine, quand tu passes de 20 à 40 tours, le nombre de trombones…',
          rappel: 'La force d\'un électroaimant dépend du nombre de tours × le courant.',
          choix: [{ v: 'plus', t: 'augmente', icone: '⬆️' }, { v: 'pareil', t: 'ne change pas', icone: '⏸️' }, { v: 'moins', t: 'diminue', icone: '⬇️' }],
          pourquoi: [{ v: 'tours', t: 'Chaque tour ajoute son petit aimant', juste: true }, { v: 'pile', t: 'C\'est la pile qui compte, pas les tours' }],
          reponse: 'plus', motResultat: 'Ce que prévoit le modèle',
          expliquer: () => `Le modèle jouet prévoit ${C.trombones(20, 1, true)} trombone avec 20 tours et ${C.trombones(40, 1, true)} avec 40. À toi de voir ce que fait TA bobine : note tes mesures, et compare.`,
        });
      },
      actions: { exemple: (app) => app.carnet.ajouter(40, 2, true) },
    },
    {
      titre: 'Expérience 2 : sans le clou',
      texte: `<p>Garde la même bobine, mais fais glisser le clou hors du fil (si ta bobine tient toute seule, ou enroule une autre bobine sur un crayon en bois).</p>
        <div data-hypothese="vrai-clou"></div>
        ${essai('Compte les trombones <b>avec</b> le clou, puis <b>sans</b>. Coche ou décoche « avec le clou » dans le carnet.')}
        <div data-quand="hypothese-vrai-clou" class="cache"><p>Le fer du clou concentre le champ magnétique ${src('coeurFer')} : sans lui, ta bobine soulève sans doute beaucoup moins, peut-être rien du tout.</p></div>`,
      entree: (app, livre) => {
        carnet(app, livre);
        placerHypothese(livre, {
          id: 'vrai-clou', question: 'Sans le clou, ta bobine soulèvera…',
          rappel: 'Dans le livre de l\'électroaimant, le fer du clou devient lui-même un aimant.',
          choix: [{ v: 'plus', t: 'plus de trombones', icone: '⬆️' }, { v: 'pareil', t: 'autant', icone: '⏸️' }, { v: 'moins', t: 'moins, ou rien', icone: '⬇️' }],
          pourquoi: [{ v: 'fer', t: 'Sans fer, le champ n\'est plus concentré', juste: true }, { v: 'fil', t: 'C\'est le fil qui fait l\'aimant' }],
          reponse: 'moins', motResultat: 'Ce que prévoit le modèle',
          expliquer: () => 'Le modèle jouet prévoit environ 10 fois moins sans le clou. Ta mesure dira si c\'est vrai pour ta bobine.',
        });
      },
    },
    {
      titre: 'Expérience 3 : la boussole',
      texte: `<p>Pose une boussole sur la table et approche la pointe de ton électroaimant branché. L'aiguille tourne !</p>
        <div data-hypothese="vrai-boussole"></div>
        ${essai('Retourne la pile (le + à la place du −) et approche à nouveau. Que fait l\'aiguille ?')}
        <div data-quand="hypothese-vrai-boussole" class="cache"><p>Elle est attirée de l'autre côté : le nord et le sud de ton électroaimant se sont échangés. C'est exactement l'astuce du moteur électrique (livre <a href="livre.html?l=robots/moteur">Comment tourne un moteur</a>).</p></div>
        <p>Et pour aller encore plus loin : <a href="livre.html?l=robots/moteur-simple">le moteur le plus simple du monde</a>.</p>`,
      entree: (app, livre) => {
        carnet(app, livre);
        placerHypothese(livre, {
          id: 'vrai-boussole', question: 'La pile retournée, l\'aiguille de la boussole…',
          rappel: 'Retourner la pile fait passer le courant dans l\'autre sens dans la bobine.',
          choix: [{ v: 'autre', t: 'est attirée de l\'autre côté', icone: '↩️' }, { v: 'meme', t: 'fait pareil', icone: '↪️' }, { v: 'rien', t: 'ne bouge plus', icone: '⏸️' }],
          pourquoi: [{ v: 'poles', t: 'Le nord et le sud de la bobine s\'échangent', juste: true }, { v: 'pile', t: 'Une pile marche pareil dans les deux sens' }],
          reponse: 'autre', motResultat: 'Ce que prévoit le livre',
          expliquer: () => 'Vérifie-le avec ta vraie boussole !',
        });
      },
    },
  ],
};
