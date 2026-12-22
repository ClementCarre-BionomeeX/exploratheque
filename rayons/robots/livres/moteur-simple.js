// SPDX-License-Identifier: LGPL-3.0-or-later
// Fiche à fabriquer « Le moteur le plus simple du monde » : le moteur homopolaire (pile AA, aimant au néodyme, fil de cuivre).
// Avec un adulte ; le fil et la pile chauffent si on laisse branché (source). Le dessin animé est un schéma.
import { el } from '../../../commun/outils.js';
import { appli, figure, schema, securite, essai, s, mot, etapes, boutonImprimer, avantDeVoir } from '../moteurs/dessins.js';
import { F, src } from '../moteurs/faits.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const HOMOPOLAIRE = mot('homopolaire', 'Un nom savant qui veut dire « un seul pôle » : le fil touche toujours le même côté de l\'aimant. Il n\'y a pas de collecteur.');
const NEODYME = mot('aimant au néodyme', 'Un petit aimant argenté très puissant. Il faut le manipuler doucement : il pince et peut se casser.');

/** Le dessin animé : la pile debout sur l'aimant, le fil qui tourne autour */
function dessinMoteur(app, livre) {
  app.vider(); app.titre('Le moteur homopolaire');
  const W = 420, H = 330, cx = 210;
  const S = schema(s('svg', { class: 'dessin-rob homopolaire-dessin', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'une pile debout sur un aimant rond, un fil de cuivre posé sur le haut de la pile qui tourne autour d\'elle' }), W, H);
  const derriere = s('g'), devant = s('g');
  S.append(derriere,
    s('rect', { x: cx - 50, y: 250, width: 100, height: 26, rx: 6, class: 'aimant-disque' }), s('text', { x: cx + 62, y: 268, class: 'etiq-rob petit', texte: 'aimant' }),
    s('rect', { x: cx - 26, y: 80, width: 52, height: 170, rx: 6, fill: '#c8902a', stroke: '#6a4a10', 'stroke-width': 2 }), s('rect', { x: cx - 26, y: 80, width: 52, height: 40, fill: '#333' }),
    s('rect', { x: cx - 8, y: 72, width: 16, height: 10, rx: 2, fill: '#999' }), s('text', { x: cx, y: 160, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 800, 'font-size': 13, texte: 'pile AA' }), s('text', { x: cx, y: 104, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 800, texte: '+' }),
    devant);
  const etat = { angle: 0, sens: 1, branche: true, aimantRetourne: false };
  const infoSens = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  const tic = () => {
    if (etat.branche) etat.angle += 0.06 * etat.sens * (etat.aimantRetourne ? -1 : 1);
    const x = Math.sin(etat.angle) * 70, z = Math.cos(etat.angle); // z > 0 : devant la pile
    const fil = s('path', { d: `M${cx} 72 Q ${cx + x * 0.5} 40 ${cx + x} 110 L ${cx + x} 230 Q ${cx + x * 0.9} 262 ${cx + x * 0.72} 262`, class: 'fil-cuivre', opacity: z > 0 ? 1 : 0.45 });
    derriere.replaceChildren(); devant.replaceChildren();
    (z > 0 ? devant : derriere).append(fil);
    app.anim = requestAnimationFrame(tic);
  };
  const majInfo = () => { infoSens.textContent = !etat.branche ? 'Le fil ne touche plus l\'aimant : plus de courant, il s\'arrête.' : `Le fil tourne ${etat.sens * (etat.aimantRetourne ? -1 : 1) > 0 ? 'dans un sens' : 'dans l\'autre sens'}.`; };
  const boutonRetourner = el('button', { onclick: () => { etat.aimantRetourne = !etat.aimantRetourne; majInfo(); livre.signaler('retourne'); } }, '🧲 Retourner l\'aimant');
  app.corps.append(S, el('div', { class: 'rangee' },
    boutonRetourner,
    el('button', { onclick: () => { etat.branche = !etat.branche; majInfo(); } }, '✋ Soulever / reposer le fil')), infoSens,
  figure('homopolaire', 'Un vrai moteur homopolaire : une pile, un aimant, une vis et un bout de fil. (Ici la vis tourne, accrochée à l\'aimant.)'));
  app.homo = { bouton: boutonRetourner, retourner() { etat.aimantRetourne = !etat.aimantRetourne; majInfo(); livre.signaler('retourne'); } };
  majInfo(); tic();
}

const ETAPES = [
  'Lis <a href="livre.html?l=robots/securite">la sécurité</a> avec l\'adulte. C\'est l\'adulte qui coupe et plie le fil.',
  'Matériel : une pile AA neuve (pas une batterie rechargeable au lithium), un aimant rond au néodyme un peu plus large que la pile, environ 15 cm de fil de cuivre nu et rigide (fil de terre dénudé, par exemple).',
  'Pose la pile debout, le − en bas, sur l\'aimant : il colle tout seul au fond de la pile.',
  'L\'adulte plie le fil : une petite pointe au milieu qui se pose sur le + de la pile, et deux bras qui descendent de chaque côté jusqu\'à frôler l\'aimant.',
  'Pose la pointe du fil sur le +. Les bouts du fil doivent toucher légèrement le bord de l\'aimant.',
  'Lâche : le fil se met à tourner ! S\'il ne tourne pas, ajuste les bouts pour qu\'ils touchent l\'aimant sans frotter trop fort.',
  'Après quelques secondes, enlève le fil : il ne faut pas le laisser tourner longtemps.',
  'Touche le fil du bout du doigt après l\'avoir enlevé : il est tiède, peut-être chaud. C\'est normal, c\'est pour ça qu\'on fait court.',
];

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Le moteur le plus simple du monde',
  sousTitre: 'fiche à fabriquer avec un adulte : le moteur homopolaire',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Découvrir',
      titre: 'Une pile, un aimant, un fil',
      texte: `<p>Le tout premier moteur électrique a été montré par Michael Faraday en ${F.homopolaire.v}, à Londres ${src('homopolaire')}. Il s'appelle le moteur ${HOMOPOLAIRE}.</p>
        <p>Il est très facile à fabriquer ${src('homopolaireFacile')} : une pile, un ${NEODYME} et un bout de fil de cuivre. Pas de bobine, pas de collecteur !</p>
        <p>Le courant part du + de la pile, descend dans le fil, entre dans l'aimant et remonte dans la pile par le −. L'aimant pousse le fil <b>de côté</b>… et comme le fil est posé sur la pile, il tourne autour, sans fin.</p>
        <div data-hypothese="aimant"></div>
        <div data-quand="hypothese-aimant" class="cache"><button class="montre" data-action="retourner">Retourne encore l'aimant</button></div>
        <div data-quand="retourne" class="cache"><p>Il tourne dans l'autre sens : le nord et le sud de l'aimant ont changé de place, donc la poussée aussi.</p></div>`,
      entree: (app, livre) => {
        dessinMoteur(app, livre);
        avantDeVoir(livre, {
          id: 'aimant', question: 'Si on retourne l\'aimant (le nord à la place du sud), le fil…',
          rappel: 'Le fil tourne parce que l\'aimant le pousse de côté. Un aimant a un nord et un sud.',
          choix: [{ v: 'autre', t: 'tourne dans l\'autre sens', icone: '↺' }, { v: 'meme', t: 'tourne pareil', icone: '↻' }, { v: 'stop', t: 's\'arrête', icone: '⏹' }],
          pourquoi: [
            { v: 'poussee', t: 'Le nord et le sud changent de place : la poussée change de côté', juste: true },
            { v: 'courant', t: 'Le courant n\'a pas changé, donc rien ne change', retour: 'Le courant est le même, mais l\'aimant est à l\'envers : la poussée vient de l\'autre côté.' },
          ],
          reponse: 'autre', reveler: () => app.homo.retourner(),
        }, { bloques: [app.homo.bouton] });
      },
      actions: { retourner: (app) => app.homo.retourner() },
    },
    {
      chapitre: 'Fabriquer',
      titre: 'La fiche de montage',
      texte: `${securite(`<b>Avec un adulte.</b> Ce moteur est un court-circuit volontaire : le fil et la pile <b>chauffent</b> si on le laisse tourner ${src('homopolaireChaud')}. On le fait tourner quelques secondes, puis on l'enlève. Une seule pile AA, jamais une batterie au lithium ${src('lithiumCourt')}. L'aimant au néodyme pince les doigts : on l'approche doucement ${src('neodymePince')}.`)}
        <ol>${ETAPES.map((e) => `<li>${e}</li>`).join('')}</ol>`,
      entree: (app, livre) => {
        app.vider(); app.titre('À cocher pendant le montage');
        app.corps.append(etapes(ETAPES, livre, 'etapes', () => { livre.reussir('montage'); livre.signaler('fini'); }), el('div', { class: 'rangee' }, boutonImprimer()));
      },
    },
    {
      chapitre: 'Expériences',
      titre: 'Pourquoi le fil tourne-t-il ?',
      texte: `<p>Tu te souviens de la boussole d'Ørsted (livre <a href="livre.html?l=robots/electroaimant">L'aimant qu'on allume</a>) ? Un fil où passe du courant devient un petit aimant.</p>
        <p>Ici, le petit aimant du fil et le gros aimant du bas se poussent. La poussée n'est ni vers le haut ni vers le bas : elle est <b>de côté</b>, en travers du fil. Toujours du même côté du fil… alors le fil fait le tour de la pile, comme un manège.</p>
        <p>Dans un « vrai » moteur, on enroule le fil en bobine pour que la poussée soit plus forte, et le collecteur garde la poussée dans le bon sens (livre <a href="livre.html?l=robots/moteur">Comment tourne un moteur</a>).</p>`,
      entree: (app, livre) => dessinMoteur(app, livre),
    },
    {
      titre: 'À toi d\'expérimenter',
      texte: `${essai('<b>Expérience 1 :</b> retourne l\'aimant (avec l\'adulte, en tirant doucement). Le fil tourne-t-il dans l\'autre sens ?')}
        ${essai('<b>Expérience 2 :</b> compte combien de tours fait le fil en 10 secondes. Note-le dans ton carnet. Avec une pile neuve et une pile usée, est-ce pareil ?')}
        ${essai('<b>Expérience 3 :</b> l\'adulte plie le fil en forme de cœur, de spirale ou de bonhomme. Lequel tourne le mieux ?')}
        <p>Entre deux essais, on enlève le fil pour le laisser refroidir.</p>`,
      entree: (app, livre) => dessinMoteur(app, livre),
    },
  ],
};
