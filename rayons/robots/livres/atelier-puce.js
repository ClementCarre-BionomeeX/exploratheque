// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « Construis tes composants » (planche 🔬 Dans la puce) : on dope une barre de silicium case par case,
// le banc d'essai dit ce qu'on a fabriqué (résistance, diode, LED, transistor NPN/PNP… ou rien d'utile), le teste,
// trace sa courbe, et cinq défis vérifiés. Moteur : puce/atelier.js + puce/composant.js.
import { el } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { modele, MOTS, LIENS } from '../puce/dessins.js';
import { src } from '../puce/faits.js';
import { creerAtelier } from '../puce/atelier.js';
import { BASE_MAX, R_N, R_P, R_PUR, BETA, MATERIAUX, DEFIS } from '../puce/composant.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Une page de défi : le défi choisi, et la prédiction (« qu'as-tu fabriqué ? ») avant le verdict et le banc */
const defi = (id, plus) => ({ entree(app, livre) { app.atelier.choisir(id); app.atelier.prediction(true); if (plus) plus(app, livre); } });
const PREDIRE = '<p>🔬 Quand ta barre est prête, dis d\'abord <b>ce que tu as fabriqué</b> (une seule réponse) : ensuite seulement, l\'atelier te le dit et tu peux la tester.</p>';
const v = (x) => String(x).replace('.', ',');

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Construis tes composants',
  sousTitre: 'dope ta barre de silicium, et teste ce que tu as fabriqué',
  appliLarge: true,
  etatGarde: 'atelier : la barre dopée, son matériau, le banc d\'essai et le défi choisi restent d\'une page à l\'autre (c\'est le travail de l\'enfant)',
  // 💾 Mes projets (commun/projets.js) : un projet = la barre dopée et son matériau
  projets: { atelier: 'robots-composants', titre: '🧱 L\'atelier des composants', icone: '🧱', cles: ['barre', 'materiau'] },
  monter(zone, livre) {
    const titre = el('h3', { class: 'titre-appli' }, '🧱 L\'atelier des composants');
    zone.append(titre);
    return { atelier: creerAtelier(zone, livre) };
  },
  pages: [
    {
      chapitre: 'L\'atelier', titre: 'Ta barre de silicium',
      texte: `<p>Voici une barre de <b>10 cases</b> de cristal. Au départ, elle est en silicium pur.</p>
<ol><li>Choisis un outil : <b>🟠 N</b> (ajouter du phosphore), <b>🟢 P</b> (ajouter du bore) ou <b>⚪ pur</b> (pour effacer).</li>
<li>Touche les cases pour les doper.</li>
<li>Le <b>banc d'essai</b> te dit ce que tu as fabriqué, et te laisse le tester avec une pile (ou un robinet, pour un transistor).</li></ol>
<p>Des fils de métal (en gris) touchent les deux bouts de la barre. Si ta barre a trois zones, un troisième fil touche celle du milieu : la base.</p>
<p>Tu peux aussi changer de <b>matériau</b> : silicium (Si), ou deux matériaux « 13 + 15 » qui font de la lumière (GaAsP et InGaN), vus dans ${LIENS.livre('jonction-pn', 'La jonction PN')}.</p>
<button class="montre" data-action="exemple">Montre-moi un exemple</button>`,
      entree(app) { app.atelier.prediction(false); },
      actions: { exemple(app, livre) { if (livre.projets) livre.projets.exemple('Une barre toute N'); app.atelier.construire('nnnnnnnnnn', 'silicium'); app.atelier.pile(2); } },
    },
    {
      chapitre: 'Les défis', titre: 'Défi 1 : une résistance',
      texte: `<p>Fabrique une barre qui laisse passer le courant <b>dans les deux sens</b>, puis vérifie-le : mets la pile à l'endroit, puis à l'envers (au moins 1 V chaque fois).</p>
<p>💭 Indice : il faut des porteurs libres partout, et aucune jonction.</p>
${PREDIRE}
<p>Regarde la courbe : pour une résistance, c'est une <b>droite</b> qui passe par le milieu. Ouvre « Comment lire » sous le graphique si besoin.</p>`,
      ...defi('resistance'),
    },
    {
      chapitre: 'Les défis', titre: 'Défi 2 : la barre la plus conductrice',
      texte: `<p>Avec les 10 cases, fabrique la résistance qui laisse passer le <b>plus</b> de courant.</p>
<p>💭 Indice : relis ${LIENS.livre('dopage', 'Le dopage')}, page « Électrons rapides, trous lents » ${src('mobiliteElectrons')}.</p>
<div data-hypothese="meilleure-barre"></div>
<div class="cache" data-quand="defi"><p>Dans l'atelier, une case N freine ${R_N} Ω, une case P ${R_P} Ω (deux fois plus : les trous avancent moins facilement), et une case pure ${(R_PUR / 1e6)} million d'ohms : presque un isolant !</p></div>`,
      ...defi('meilleure', (app, livre) => {
        const h = placerHypothese(livre, {
          id: 'meilleure-barre', question: 'Avant de construire : quelle barre laissera passer le plus de courant ?',
          rappel: 'Dans le silicium, les électrons libres avancent environ deux fois plus facilement que les trous.',
          choix: [{ v: 'n', t: '10 cases N', icone: '🟠' }, { v: 'p', t: '10 cases P', icone: '🟢' }, { v: 'pareil', t: 'Pareil', icone: '⚖️' }],
          pourquoi: [
            { v: 'electrons', t: 'Les électrons de N avancent plus facilement que les trous de P', juste: true },
            { v: 'pareil', t: 'Autant de cases dopées, autant de courant', retour: 'Autant de porteurs, oui… mais pas aussi rapides : les trous avancent moins facilement.' },
          ],
          reponse: 'n',
          expliquer: () => `Dans l'atelier, une case N freine ${R_N} Ω, une case P ${R_P} Ω. À toi de le vérifier sur le banc !`,
        });
        h.el.hypothese = h;
      }),
    },
    {
      chapitre: 'Les défis', titre: 'Défi 3 : une diode',
      texte: `<p>Fabrique un composant qui laisse passer le courant dans <b>un</b> sens et le bloque dans l'autre. Teste les deux sens.</p>
<p>💭 Indice : il te faut une jonction.</p>
${PREDIRE}
<p>Essaie aussi de mettre une case de silicium pur entre ta zone P et ta zone N : l'atelier te dira ce qu'il en pense !</p>`,
      ...defi('diode'),
    },
    {
      chapitre: 'Les défis', titre: 'Défi 4 : une LED rouge',
      texte: `<p>Fabrique une diode qui fait de la lumière <b>rouge</b>, et allume-la.</p>
<p>💭 Indices : le silicium ne fait pas de lumière. Et une LED a un seuil : pour le rouge, au moins ${v(MATERIAUX.rouge.seuil)} V dans l'atelier, et un peu plus à cause des résistances des cases.</p>
${PREDIRE}
<p>Essaie aussi le bleu (InGaN) : il faut pousser plus fort !</p>`,
      ...defi('led'),
    },
    {
      chapitre: 'Les défis', titre: 'Défi 5 : un transistor NPN',
      texte: `<p>Fabrique un transistor <b>NPN</b>, puis ouvre et ferme son robinet de base : la LED témoin doit s'allumer.</p>
<p>💭 Indice : la base doit être <b>fine</b> ${src('npnMince')}. Dans l'atelier, ${BASE_MAX} cases au plus. Avec une base plus épaisse, essaie, et lis ce que dit l'atelier.</p>
<p>Le courant du collecteur vaut ${BETA} fois le courant de base, jusqu'à ce que la pile et la LED témoin ne puissent pas en donner plus.</p>
${PREDIRE}`,
      ...defi('transistor'),
    },
    {
      chapitre: 'Et ensuite', titre: 'Ce que l\'atelier simplifie',
      texte: (livre) => `<p>Défis réussis : <b>${DEFIS.filter((d) => `defi-${d.id}` in livre.reussites()).length} sur ${DEFIS.length}</b>.</p>
${modele(`L'atelier est un ${MOTS.modele} simplifié, mais honnête :
<ul><li>une case dopée est une petite résistance (N : ${R_N} Ω, P : ${R_P} Ω) : des réglages, pas des mesures ;</li>
<li>la jonction suit la vraie loi des diodes, avec un seuil choisi dans la fourchette de chaque matériau ;</li>
<li>le transistor suit « courant du collecteur = ${BETA} × courant de base », plafonné par le circuit ;</li>
<li>de vraies puces mélangent des zones très dopées et peu dopées, en 3D, minuscules : les grands utilisent un modèle bien plus précis.</li></ul>
Faux dans les détails, utile pour comprendre : ${LIENS.vraiUtile}`)}
<p>Comment fabrique-t-on de vraies barres dopées, des milliards à la fois ? ${LIENS.livre('fabriquer-puce', 'Comment on fabrique une puce')}.</p>
<p>Et pour brancher des transistors dans de vrais circuits : ${LIENS.livre('labo-circuits', 'Le labo des circuits')}.</p>`,
      entree(app) { app.atelier.prediction(false); },
      quand: { defi(d, livre) { livre.majTexte(); } },
    },
  ],
};
