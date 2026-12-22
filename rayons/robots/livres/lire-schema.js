// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Lire un schéma » : dessin ou schéma, les symboles (jeu), suivre la boucle avec le doigt,
// quel schéma allume la lampe, la plaque d'essai, et construire un circuit d'après son schéma.
import { el, melanger } from '../../../commun/outils.js';
import { appli, securite, modele, phrase, MOTS, LIENS, SECURITE_BASE, hypothese, hypotheseAvant } from '../circuits/outils-livres.js';
import { F, src } from '../circuits/faits.js';
import { svgSymbole, NOMS } from '../circuits/symboles.js';
import { creerBac } from '../circuits/bac.js';
import { PLANS, chemin, TOUR } from '../circuits/plans.js';
import { photo } from './composants.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const PILE = { type: 'pile', pile: 'plate', inverse: true };
/** Les énigmes « la lampe va-t-elle s'allumer ? » : chaque circuit est calculé par le labo, la réponse n'est pas écrite à la main */
export const ENIGMES = [
  { nom: 'A', circuit: PLANS.simple },
  { nom: 'B', circuit: PLANS.interrupteur },
  { nom: 'C', circuit: [...PLANS.simple, ...chemin([[2, 0], [2, 1], [3, 1], [3, 0]])] },
  { nom: 'D', circuit: chemin(TOUR, { 2: { type: 'resistance', R: 470 }, 3: { type: 'led', couleur: 'verte', inverse: true }, 11: { type: 'pile', pile: 'neuf', inverse: true } }) },
  { nom: 'E', circuit: PLANS.parallele },
  { nom: 'F', circuit: chemin(TOUR, { 3: { type: 'lampe' }, 6: null, 11: PILE }) },
];
/** Le circuit à reconstruire (dernière page) */
export const CIBLE = chemin(TOUR, { 2: { type: 'resistance', R: 470 }, 3: { type: 'led', couleur: 'rouge' }, 9: { type: 'interrupteur', ferme: true }, 11: { type: 'pile', pile: 'neuf', inverse: true } });

const SYMBOLES_JEU = ['pile', 'resistance', 'lampe', 'led', 'diode', 'interrupteur', 'moteur', 'buzzer', 'condensateur', 'photoresistance', 'potentiometre', 'amperemetre', 'voltmetre', 'fusible'];

function vueDouble(app, livre) {
  app.vider(); app.titre('Le même circuit, deux façons de le dessiner');
  app.bac = creerBac(app.corps, { colonnes: 5, lignes: 3, circuit: PLANS.interrupteur, fige: true, multimetre: false, quand: (ev, d) => { if (ev === 'vue') livre.signaler('vue', d); } });
  app.bac.toucherPiece(app.bac.trouver('interrupteur')[0].id);
}

function jeuSymboles(app, livre) {
  app.vider(); app.titre('Le jeu des symboles');
  const etat = { bons: livre.lire('symboles', 0), nom: null };
  const grand = el('div', { class: 'symbole-geant' });
  const choix = el('div', { class: 'choix-elec' });
  const info = phrase('');
  const score = el('div', { class: 'score-elec' });
  function nouveau() {
    const tous = melanger(SYMBOLES_JEU);
    etat.nom = tous[0];
    grand.innerHTML = svgSymbole(etat.nom, { L: 80, hauteur: 80, largeur: 260 });
    // une seule réponse par symbole (« Mon hypothèse » compacte), puis la réponse et ce qui la reconnaît
    const h = hypothese({ livre, id: 'symbole', compact: true, memoire: false, question: 'Quel est ce symbole ?',
      choix: melanger(tous.slice(0, 4)).map((n) => ({ v: n, t: NOMS[n] })), reponse: etat.nom, motResultat: 'C\'est',
      expliquer: () => (INDICES[etat.nom] ? `Ce qui le reconnaît : ${INDICES[etat.nom]}.` : ''),
      apres: (bilan) => { if (bilan.proche) { etat.bons++; livre.garder('symboles', etat.bons); } majScore(); if (etat.bons >= 8) { livre.reussir('symboles'); livre.signaler('huit'); } } });
    choix.replaceChildren(h.el);
    info.textContent = 'Regarde bien sa forme (la liste est sur la page de gauche), puis touche ta réponse : une seule fois !';
  }
  const majScore = () => { score.textContent = `Bonnes réponses : ${etat.bons}${etat.bons >= 8 ? ' 🏅' : ' (8 pour la médaille)'}`; };
  app.corps.append(grand, info, choix, el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: nouveau }, '🎲 Un autre symbole'), score));
  app.symboles = { nouveau, bon: () => choix.querySelector(`.hyp-carte[data-v="${etat.nom}"]`).click() };
  nouveau(); majScore();
}
/** Ce qui reconnaît chaque symbole (rappelé après la réponse) */
const INDICES = {
  pile: 'un trait long (le +) et un trait court et épais (le −)', resistance: 'un rectangle', lampe: 'un rond avec une croix',
  led: 'un triangle contre une barre, avec deux petites flèches qui sortent', diode: 'un triangle contre une barre, sans flèches',
  interrupteur: 'un petit pont levé ou baissé', moteur: 'un rond avec un M', amperemetre: 'un rond avec un A', voltmetre: 'un rond avec un V',
  photoresistance: 'un rectangle avec des flèches qui arrivent (la lumière qui entre)', potentiometre: 'un rectangle traversé d\'une flèche (on le règle)',
};
const FEMININ = ['pile', 'resistance', 'lampe', 'led', 'diode', 'photoresistance'];
const article = (n) => `${FEMININ.includes(n) ? 'une' : 'un'} ${NOMS[n]}`;

function enigmes(app, livre) {
  app.vider(); app.titre('La lampe (ou la LED) va-t-elle s\'allumer ?');
  const grille = el('div', { class: 'schemas-elec' });
  const resultats = livre.lire('enigmes', {});
  for (const E of ENIGMES) {
    const case_ = el('div', { 'data-enigme': E.nom });
    const b = creerBac(case_, { colonnes: 5, lignes: 3, circuit: E.circuit, fige: true, multimetre: false, barre: false, secret: true, vue: 'schema', petit: true });
    const allume = () => b.bilan().pieces.some((p) => (p.type === 'lampe' || p.type === 'led') && p.allume > 0.05);
    // une hypothèse par schéma (une seule réponse), puis le labo calcule le circuit et l'explique
    const h = hypothese({ livre, id: `enigme-${E.nom}`, compact: true, memoire: false, question: 'À ton avis ?',
      choix: [{ v: 'oui', t: 'Elle s\'allume', icone: '💡' }, { v: 'non', t: 'Elle reste éteinte', icone: '⚫' }],
      reponse: () => (allume() ? 'oui' : 'non'), motResultat: 'Le labo calcule',
      reveler: () => { b.reveler(); },
      expliquer: () => EXPLICATIONS[E.nom],
      apres: (bilan) => {
        case_.classList.add(bilan.proche ? 'bon' : 'surprise');
        resultats[E.nom] = bilan.proche; livre.garder('enigmes', resultats);
        if (Object.values(resultats).filter(Boolean).length >= 5) livre.reussir('enigmes');
        livre.signaler('enigme', { nom: E.nom, ok: bilan.proche });
      } });
    h.el.querySelectorAll('.hyp-carte').forEach((x) => { x.dataset.oui = x.dataset.v === 'oui' ? '1' : '0'; });
    case_.append(el('b', {}, `Schéma ${E.nom}`), h.el);
    grille.append(case_);
  }
  app.corps.append(grille);
}
const EXPLICATIONS = {
  A: 'La boucle est complète.',
  B: 'L\'interrupteur est ouvert : la boucle est coupée.',
  C: 'Un fil fait un raccourci autour de la lampe : court-circuit !',
  D: 'La LED est à l\'envers : le triangle pointe contre le courant.',
  E: 'Chaque lampe a son chemin jusqu\'à la pile.',
  F: 'Il manque un fil à droite : la boucle n\'est pas fermée.',
};

function construire(app, livre) {
  app.vider(); app.titre('Construis le circuit du schéma');
  const modeleZone = el('div', { class: 'schemas-elec' }, el('div', {}, el('b', {}, 'Le schéma à construire')));
  creerBac(modeleZone.firstChild, { colonnes: 5, lignes: 3, circuit: CIBLE, fige: true, multimetre: false, barre: false, secret: true, vue: 'schema', petit: true });
  app.corps.append(modeleZone, el('b', {}, 'Ton plan de travail'));
  const attendu = compter(CIBLE);
  app.bac = creerBac(app.corps, { colonnes: 5, lignes: 3, vue: 'schema', outils: ['fil', 'pile', 'resistance', 'led', 'interrupteur'], quand: (ev, d) => {
    if (ev === 'grille') livre.dire('💥 La LED a grillé : il manque peut-être la résistance ? Touche-la avec ✋ pour la changer.', 'erreur');
    if (ev !== 'change') return;
    const n = compter(d.pieces);
    const memes = ['pile', 'resistance', 'led', 'interrupteur'].every((t) => n[t] === attendu[t]);
    const led = d.pieces.find((p) => p.type === 'led');
    if (memes && led && led.allume > 0.05 && !d.courtCircuit && d.pieces.some((p) => p.type === 'interrupteur' && p.ferme)) {
      livre.reussir('construire'); livre.signaler('construit');
      livre.dire('🎉 C\'est le circuit du schéma : la LED brille, protégée par sa résistance, et l\'interrupteur la commande !', 'bon');
    }
  } });
  app.bac.etat.reglages.pile = 'neuf'; app.bac.etat.reglages.R = 470;
}
const compter = (pieces) => pieces.reduce((n, p) => ({ ...n, [p.type]: (n[p.type] || 0) + 1 }), {});

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Lire un schéma',
  sousTitre: 'le langage secret des électroniciens',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Dessiner', titre: 'Dessin ou schéma ?',
      texte: `<p>Il y a deux façons de dessiner un circuit ${src('schemaSymboles')} :</p>
<ul><li>le <b>dessin</b> : chaque pièce ressemble à ce qu'elle est pour de vrai ;</li>
<li>le <b>${MOTS.schema}</b> : chaque pièce devient un petit <b>symbole</b>, toujours le même, et les fils deviennent des traits bien droits.</li></ul>
<p>Touche <b>📐 Voir le schéma</b>, puis <b>🖍️ Voir le dessin</b>. C'est exactement le même circuit !</p>
<button class="montre" data-action="schema">Montre-moi</button>
<p data-quand="vue" class="cache">Le schéma est moins joli… mais bien plus <b>rapide</b> à dessiner, et tout le monde le comprend : les symboles sont presque les mêmes dans le monde entier ${src('schemaInternational')}. Un électronicien japonais lit un schéma dessiné en France !</p>`,
      entree(app, livre) { vueDouble(app, livre); },
      actions: { schema(app) { app.bac.vue('schema'); } },
    },
    {
      chapitre: 'Dessiner', titre: 'Les symboles',
      texte: `<p>Quelques symboles à connaître :</p>
<ul><li><b>pile</b> : un trait long (le +) et un trait court et épais (le −) ;</li>
<li><b>résistance</b> : un rectangle ;</li>
<li><b>lampe</b> : un rond avec une croix ;</li>
<li><b>LED</b> : un triangle qui pointe vers une barre (le courant passe dans le sens de la pointe), avec deux petites flèches qui sortent (la lumière) ;</li>
<li><b>diode</b> : pareil, sans les flèches ;</li>
<li><b>interrupteur</b> : un petit pont levé (ouvert) ou baissé (fermé) ;</li>
<li><b>moteur</b>, <b>ampèremètre</b>, <b>voltmètre</b> : un rond avec une lettre (M, A, V).</li></ul>
<p>Joue au jeu des symboles. 8 bonnes réponses pour la médaille !</p>
<p data-quand="huit" class="cache">🏅 Tu lis les symboles !</p>`,
      entree(app, livre) { jeuSymboles(app, livre); },
    },
    {
      chapitre: 'Lire', titre: 'Suivre la boucle avec le doigt',
      texte: `<p>Pour savoir si une lampe va s'allumer, on fait comme le courant : on part du <b>+</b> de la pile et on suit les traits avec le doigt.</p>
<ul><li>Si on arrive au <b>−</b> de la pile en passant par la lampe, sans trou : elle s'allume.</li>
<li>Si on tombe sur un interrupteur ouvert ou un trou : la boucle est coupée.</li>
<li>Si on peut revenir au − <b>sans passer</b> par aucune pièce : court-circuit !</li>
<li>Une LED ou une diode à l'envers bloque le chemin.</li></ul>
<p>Six énigmes t'attendent. Pour chaque schéma, suis la boucle avec ton doigt, fais ton hypothèse (une seule réponse), puis le labo montre le courant.</p>
<p data-quand="enigme" class="cache">Quand tu touches une réponse, le labo calcule vraiment le circuit et montre le courant.</p>`,
      entree(app, livre) { enigmes(app, livre); },
    },
    {
      chapitre: 'Lire', titre: 'Le schéma d\'un robot',
      texte: `<p>Les schémas des vrais robots sont plus grands, mais faits des mêmes symboles. Voici une idée de tout petit robot qui avancerait quand il fait jour : une pile, une photorésistance, un moteur, en série.</p>
<p>Suis la boucle avec ton doigt : elle est complète.</p>
<div data-hypothese="robot-jour"></div>
<p>Ensuite, mesure toi-même le courant (🌊 Courant, puis touche le moteur).</p>
<button class="montre" data-action="mesurer">Montre-moi</button>
<p data-quand="hypothese-robot-jour" class="cache">Raté pour ce robot : même en plein jour, la photorésistance freine tellement qu'il ne passe que quelques milliampères. C'est bien trop peu pour un moteur, qui reste immobile. Le schéma est juste… mais l'idée ne marche pas !</p>
<p data-quand="hypothese-robot-jour" class="cache">Les vrais robots mettent un <b>petit cerveau électronique</b> entre le capteur et le moteur : le capteur donne l'information (« il fait jour »), et le cerveau commande le moteur avec la pile. C'est la planche 🤖 Le cerveau du robot.</p>
${modele('Notre photorésistance va de 1 kΩ (plein jour) à 100 kΩ (noir) et notre moteur est une simple résistance de 10 Ω : ce sont des réglages du modèle. Un vrai moteur a aussi besoin d\'un peu de courant juste pour démarrer.')}`,
      entree(app, livre) {
        app.vider(); app.titre('Un robot qui aimerait la lumière');
        app.bac = creerBac(app.corps, { colonnes: 5, lignes: 3, vue: 'schema', fige: true, circuit: chemin(TOUR, { 2: { type: 'photoresistance', lumiere: 1 }, 3: { type: 'moteur' }, 11: { type: 'pile', pile: 'neuf', inverse: true } }), quand: (ev, d) => { if (ev === 'mesure' && d.type === 'A') livre.signaler('mesure'); } });
        app.bac.outil('mesureA');
        hypotheseAvant(app, livre, { id: 'robot-jour', question: 'En plein jour, le moteur va-t-il tourner ?',
          rappel: ['La pile pousse avec 9 V.', 'En plein jour, la photorésistance freine encore 1 000 Ω ; le moteur, lui, a besoin d\'un gros courant.'],
          choix: [{ v: 'tourne', t: 'Oui, il tourne', icone: '🔄' }, { v: 'lent', t: 'Il tourne tout doucement', icone: '🐢' }, { v: 'immobile', t: 'Non, il reste immobile', icone: '⏸️' }],
          reponse: 'immobile', motResultat: 'L\'ampèremètre et le moteur disent',
          pourquoi: [
            { v: 'boucle', t: 'La boucle est complète, donc ça marche', retour: 'La boucle complète est nécessaire… mais pas suffisante : il faut aussi <b>assez</b> de courant.' },
            { v: 'frein', t: 'La photorésistance freine trop pour un moteur', juste: true },
          ],
          reveler: (v, { restaure }) => { if (!restaure) app.bac.mesurerI(app.bac.trouver('moteur')[0].id); } });
      },
      actions: { mesurer(app) { app.hyp.montrer(); app.bac.mesurerI(app.bac.trouver('moteur')[0].id); } },
    },
    {
      chapitre: 'Lire', titre: 'La plaque d\'essai',
      texte: `<p>Pour construire un circuit sans soudure, les électroniciens utilisent une <b>plaque d'essai</b> ${src('plaqueEssai')} : une plaquette pleine de petits trous.</p>
<p>Sous les trous, des lamelles de métal relient les trous <b>par rangées</b> ${src('plaqueRangees')}. Deux pattes plantées dans la même rangée sont reliées, comme par un fil.</p>
<p>On passe du schéma à la plaque en se demandant, pour chaque point du schéma : « dans quelle rangée je le mets ? ».</p>
${securite('Sur une plaque d\'essai aussi : petites piles seulement, et on vérifie qu\'aucune rangée ne relie directement le + et le − (court-circuit).')}
${SECURITE_BASE}`,
      entree(app) {
        app.vider(); app.titre('Une plaque d\'essai');
        app.corps.append(photo('plaque-essai', 'Une plaque d\'essai, vue de dessus. Les trous d\'une même petite rangée sont reliés en dessous.') || '', photo('multimetre', 'Un multimètre : ses deux fils (rouge et noir) mesurent la tension ou le courant.') || '');
      },
    },
    {
      chapitre: 'Construire', titre: 'Du schéma au circuit',
      texte: `<p>Dernier défi : en haut, un schéma (une pile de 9 V, une résistance, une LED, un interrupteur). En bas, ton plan de travail, en vue schéma.</p>
<p>Construis le même circuit. Attention au <b>sens</b> de la LED (🔄 pour la retourner) et à la résistance (470 Ω).</p>
<p>Ferme l'interrupteur (✋) pour vérifier.</p>
<p data-quand="construit" class="cache">🎉 Tu sais passer d'un schéma à un circuit. Prochaine étape : le grand ${LIENS.livre('labo-circuits', 'Labo des circuits')}.</p>`,
      entree(app, livre) { construire(app, livre); },
    },
  ],
};
