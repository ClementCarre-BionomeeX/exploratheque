// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « NON-ET, la porte qui sait tout faire » : refaire NON, ET, OU avec seulement des NON-ET (niveaux nand-*),
// puis fabriquer le OU exclusif (niveau oux), première vraie boîte de l'enfant.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele } from '../logique/outils.js';
import { symbolePorte } from '../logique/dessins.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const tableNonEt = '<table class="table-verite"><tr><th class="entree-table">A</th><th class="entree-table">B</th><th class="attendu-table">A NON-ET B</th></tr><tr><td>0</td><td>0</td><td>1</td></tr><tr><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>1</td></tr><tr><td>1</td><td>1</td><td>0</td></tr></table>';

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'NON-ET, la porte qui sait tout faire',
  sousTitre: 'une seule sorte de porte pour tout construire',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'L\'idée', titre: 'Une porte pour les gouverner toutes',
      texte: `<p>Imagine une boîte de LEGO avec <b>une seule sorte de brique</b>… et pourtant on peut tout construire avec. C'est ce que fait la porte <b>NON-ET</b> en logique.</p>
<div class="symboles-logique">${symbolePorte('nonet', { taille: 140 })}</div>
<p>Rappel : NON-ET, c'est « ET, puis on retourne tout ». Elle ne donne 0 que dans un seul cas : quand A <b>et</b> B valent 1.</p>
${tableNonEt}
<p>Avec seulement des NON-ET, on peut refaire NON, ET, OU… et donc <b>n'importe quelle</b> règle, donc un ordinateur entier ! Les ingénieurs disent qu'elle est <b>universelle</b>.</p>
<p>Pourquoi c'est pratique ? Une usine de puces n'a qu'à savoir fabriquer très bien <b>une seule</b> sorte de porte, en milliards d'exemplaires. Et une porte NON-ET, c'est seulement deux transistors à la file (souviens-toi de ${LIENS.livre('porte-transistor', 'Une porte NON avec un transistor')}).</p>`,
      entree(app) {
        app.vider(); app.titre('La porte NON-ET');
        app.corps.append(el('div', { class: 'symboles-logique', html: symbolePorte('nonet', { taille: 240 }) }), el('div', { class: 'q-sci', html: tableNonEt }));
      },
    },
    {
      chapitre: 'Défis', titre: 'Défi 1 : un NON en NON-ET',
      texte: `<p>Dans la réserve, il n'y a que des NON-ET. Fabrique une porte NON : la lampe S fait toujours le contraire de A.</p>
<p>Regarde bien la table de NON-ET : que fait-elle quand A et B reçoivent <b>la même chose</b> ?</p>
<p>Comment faire : touche <b>NON-ET</b> dans la réserve, glisse la porte où tu veux, puis tire les fils de rond en rond. Un même fil de sortie peut aller vers <b>plusieurs</b> entrées. Puis <b>✅ Vérifier</b>.</p>
<p data-quand="reussi" class="cache">🎉 Une NON-ET dont les deux entrées sont reliées fait un NON !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'nand-non'); },
    },
    {
      chapitre: 'Défis', titre: 'Défi 2 : un ET en NON-ET',
      texte: `<p>Toujours avec seulement des NON-ET : fabrique une porte <b>ET</b>.</p>
<p>Un NON-ET, c'est un ET « retourné ». Comment le remettre à l'endroit ?</p>
<p data-quand="reussi" class="cache">🎉 Deux NON-ET font un ET : le second retourne ce que le premier avait retourné.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'nand-et'); },
    },
    {
      chapitre: 'Défis', titre: 'Défi 3 : un OU en NON-ET',
      texte: `<p>Le plus malin : une porte <b>OU</b> avec seulement des NON-ET.</p>
<p>Il te faudra 3 portes. Le bouton 💡 donne des indices (jamais la réponse).</p>
<p data-quand="reussi" class="cache">🎉 Bravo ! Tu viens de découvrir tout seul une règle qu'un mathématicien, Augustus De Morgan, a écrite il y a longtemps : « NON (A ET B) », c'est pareil que « (NON A) OU (NON B) ».</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'nand-ou'); },
    },
    {
      chapitre: 'Ta première boîte', titre: 'Le OU exclusif',
      texte: `<p>Il manque une porte très utile : le <b>OU exclusif</b> (on l'écrit OU-X). Elle s'allume quand A et B sont <b>différents</b> : l'un ou l'autre, mais pas les deux.</p>
<table class="table-verite"><tr><th class="entree-table">A</th><th class="entree-table">B</th><th class="attendu-table">A OU-X B</th></tr><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>1</td></tr><tr><td>1</td><td>1</td><td>0</td></tr></table>
<p>Là, tu as droit à toutes les portes. Quand le juge dit oui, ton montage <b>devient une boîte</b> 🎁 OU-X, rangée dans ta bibliothèque : tu la retrouveras dans la réserve de ${LIENS.atelier} et des niveaux suivants (elle servira pour additionner et pour compter !).</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte OU-X est prête. Dans l'atelier, touche-la puis 🔍 Ouvrir : tu retrouveras ton montage dedans.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'oux'); },
    },
    {
      chapitre: 'Ta première boîte', titre: 'Pourquoi des boîtes ?',
      texte: `<p>Ta boîte OU-X contient 3 portes. Bientôt, tu feras des boîtes qui contiennent des boîtes qui contiennent des boîtes… Une petite mémoire de 8 ${MOTS.bit}s contient déjà plus de 100 portes !</p>
<p>Si on devait tout dessiner porte par porte, on ne verrait plus rien. Avec les boîtes, on regarde seulement ce qui compte <b>à l'étage où on travaille</b>.</p>
${modele('Dans l\'atelier, une boîte sans mémoire déjà vérifiée est calculée en un seul coup (on a noté sa table de vérité une fois pour toutes) : c\'est plus rapide pour l\'ordinateur qui fait la simulation, et ça répond exactement pareil. Les ordinateurs qui dessinent les vraies puces font la même chose.')}
<p>La suite : ${LIENS.livre('aiguillages', 'Aiguilleurs et bus')}.</p>`,
      entree(app) {
        app.vider(); app.titre('Tes boîtes');
        const b = app.etat.boites['OU-X'];
        app.corps.append(el('div', { class: 'q-sci', html: b ? `🎁 Ta boîte <b>OU-X</b> est dans ta bibliothèque (${b.schema.pieces.length - 3} portes dedans).` : 'Ta boîte OU-X n\'est pas encore fabriquée : elle se fait à la page d\'avant.' }));
      },
    },
  ],
};
