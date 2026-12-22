// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « ET, OU et décalage » (planche « Comment pense un ordinateur », vague 2) : les opérations « bit à bit »
// (chaque fil avec son voisin de même rang) et le décalage (multiplier ou diviser par 2 en poussant les fils).
// Niveaux et8, ou8, decalage.
import { appli, LIENS, niveauDansLivre, modele } from '../logique/outils.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Un exemple écrit : deux octets l'un sous l'autre et le résultat */
function exemple(a, b, op, r, nom) {
  const ligne = (t, n) => `<tr><td>${t}</td>${Array.from({ length: 8 }, (_, i) => `<td>${(n >> (7 - i)) & 1}</td>`).join('')}<td>= ${n}</td></tr>`;
  return `<table class="table-addition">${ligne('A', a)}${nom ? ligne(nom, b) : ''}<tr class="trait"><td>${op}</td>${Array.from({ length: 8 }, (_, i) => `<td>${(r >> (7 - i)) & 1}</td>`).join('')}<td>= ${r}</td></tr></table>`;
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'ET, OU et décalage',
  sousTitre: 'des calculs fil par fil, et pousser les fils pour multiplier',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Bit à bit', titre: 'ET bit à bit : le pochoir',
      texte: `<p>Une porte ET travaille sur un fil. Avec 8 portes ET côte à côte, on fait un « ET <b>bit à bit</b> » sur deux octets : le fil 1 avec le fil 1, le fil 2 avec le fil 2…</p>
${exemple(0b11001010, 0b00001111, 'A ET B', 0b00001010, 'B')}
<p>À quoi ça sert ? B est comme un <b>pochoir</b> : là où B a des 1, on garde les fils de A ; là où B a des 0, on les éteint. Ici, B = 00001111 garde seulement les 4 petits fils de A.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte ET-8 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'et8', { hauteur: 'min(58vh, 540px)' }); },
    },
    {
      chapitre: 'Bit à bit', titre: 'OU bit à bit : allumer des fils',
      texte: `<p>Même idée avec des portes OU : chaque fil de S s'allume si le fil de même rang est allumé dans A <b>ou</b> dans B.</p>
${exemple(0b11000000, 0b00000101, 'A OU B', 0b11000101, 'B')}
<p>À quoi ça sert ? À <b>allumer</b> certains fils sans toucher aux autres : là où B a des 1, S est allumé ; ailleurs, S recopie A.</p>
<p>Astuce : c'est le même montage que ton ET-8… avec d'autres portes. (Le bouton « ⬚ Choisir plusieurs » aide à ranger un gros montage.)</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte OU-8 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'ou8', { hauteur: 'min(58vh, 540px)' }); },
    },
    {
      chapitre: 'Décaler', titre: 'Décaler = multiplier par 2',
      texte: `<p>Avec nos chiffres, ajouter un 0 au bout d'un nombre le multiplie par <b>10</b> : 37 → 370. En binaire, chaque fil vaut le double du précédent, donc pousser tous les fils d'un cran vers les grands fils multiplie par <b>2</b> !</p>
${exemple(6, 0, 'G', 12, '')}
<p>6 = 00000110 devient 00001100 = 12. Et dans l'autre sens, pousser vers les petits fils <b>divise par 2</b> (le fil 1 tombe, c'est le reste) : 7 → 3.</p>
<p>Ce défi n'a besoin d'<b>aucune porte</b> : seulement des fils bien branchés. Un fil d'entrée qui ne reçoit rien vaut 0, c'est le 0 qui entre par le bout.</p>
${modele('Le fil 128 qui sort par le haut quand on multiplie par 2 est perdu : 200 × 2 = 400 ne tient pas sur 8 fils, on obtient 400 − 256 = 144. C\'est le même « tour du compteur » que dans ' + LIENS.livre('soustraction', 'Soustraire et comparer') + '.')}
<p data-quand="reussi" class="cache">🎁 Ta boîte DÉCALER est prête. Avec des décalages et des additions, on peut multiplier : 5 × 3 = 5 × 2 + 5. Le processeur s'en servira. Prochain livre : ${LIENS.livre('ual', 'L\'UAL et l\'accumulateur')}.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'decalage', { hauteur: 'min(58vh, 540px)' }); },
    },
  ],
};
