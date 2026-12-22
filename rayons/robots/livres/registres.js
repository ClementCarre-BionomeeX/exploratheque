// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Registres et compteur » : ranger un nombre dans des bascules (registre de 4 puis 8 bits) et compter
// tout seul au rythme de l'horloge. Niveaux registre4, registre8, compteur.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele } from '../logique/outils.js';
import { NIVEAUX } from '../logique/niveaux.js';
import { PANNEAUX_CPU, GALERIE_CPU } from '../logique/telephone-cpu.js';

export default {
  titre: 'Registres et compteur',
  telephonePanneaux: PANNEAUX_CPU, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux (logique/telephone-cpu.js)
  sousTitre: 'ranger des nombres, et compter tout seul',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Registres', titre: 'Un tiroir à nombre',
      texte: `<p>Une bascule D garde <b>un</b> ${MOTS.bit}. Pour garder un nombre de 0 à 15, il faut 4 bits : 4 bascules côte à côte, qui prennent leur photo au même tic. Ça s'appelle un <b>registre</b> : un petit tiroir où l'ordinateur range un nombre.</p>
<p>Mais attention : une bascule D prend une photo à <b>chaque</b> tic. Pour qu'un registre garde son nombre pendant plusieurs tics, il faut un levier <b>C</b> (Charger) :</p>
<ul><li>C = 1 : au tic, le registre prend le nouveau nombre D ;</li><li>C = 0 : au tic, il… reprend une photo de lui-même. Il garde son nombre !</li></ul>
<p>Tu as tout ce qu'il faut dans ta bibliothèque : tes bascules D et ton aiguilleur de bus.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte REGISTRE-4 est prête : un tiroir à nombre.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'registre4', { hauteur: 'min(50vh, 460px)' }); },
    },
    {
      chapitre: 'Registres', titre: 'Un octet',
      texte: `<p>Les ordinateurs rangent souvent les nombres par paquets de 8 bits : un ${MOTS.octet}. Avec 8 fils, on va de 0 à 255.</p>
<p>Pas besoin de refaire 8 bascules : prends <b>deux</b> registres de 4 bits. L'un garde les 4 petits fils (1, 2, 4, 8), l'autre les 4 grands (16, 32, 64, 128).</p>
<p>Tu verras : en ouvrant ta boîte REGISTRE-8 (🔍), on trouve tes deux registres de 4 ; en ouvrant l'un d'eux, tes bascules ; puis tes verrous, ta bascule RS, et enfin les portes et leurs transistors. Plus de cent portes rangées dans une seule boîte !</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte REGISTRE-8 est prête. Le futur processeur en aura plusieurs.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'registre8', { hauteur: 'min(50vh, 460px)' }); },
    },
    {
      chapitre: 'Compter', titre: 'Le compteur',
      texte: `<p>Dernier défi de l'étage : un circuit qui <b>compte tout seul</b>. À chaque tic, le nombre N avance de 1 : 1, 2, 3… 15, puis il repart à 0, comme le compteur kilométrique d'un vélo.</p>
<p>Il faut 4 bascules D pour garder N, et des portes qui calculent « N + 1 » pour le tic suivant. Regarde comment on compte en binaire :</p>
<table class="table-verite"><tr><th>N</th><th class="entree-table">8</th><th class="entree-table">4</th><th class="entree-table">2</th><th class="entree-table">1</th></tr>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<tr><td>${n}</td>${[3, 2, 1, 0].map((k) => `<td>${(n >> k) & 1}</td>`).join('')}</tr>`).join('')}</table>
<p>Le fil « 1 » change à <b>chaque</b> fois. Le fil « 2 » change une fois sur deux… Quand change-t-il exactement ? Les 💡 indices t'aident.</p>
${modele('À l\'allumage, tes bascules peuvent partir de n\'importe quel nombre (comme une vraie puce sans bouton « remise à zéro »). Le juge vérifie donc que N <b>avance de 1</b> à chaque tic, d\'où qu\'il parte.')}
<p data-quand="reussi" class="cache">🎁 Ta boîte COMPTEUR est prête. Dans un processeur, un compteur comme le tien dit quelle instruction lire ensuite : c'est le « compteur de programme ».</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'compteur', { hauteur: 'min(52vh, 480px)' }); },
    },
    {
      chapitre: 'Et après ?', titre: 'L\'étage d\'au-dessus',
      texte: `<p>Tu as construit l'étage de la <b>mémoire</b> : des nombres qui restent, et un compteur qui avance tout seul.</p>
<p>L'étage suivant : additionner deux nombres avec des portes (tes OU-X vont resservir !), soustraire, comparer, jusqu'à une petite unité de calcul. Ça commence par ${LIENS.livre('binaire', 'Compter en binaire')} et ${LIENS.livre('additionneur', 'L\'additionneur')}.</p>
<p>Puis une mémoire avec des cases numérotées (ton décodeur !) dans ${LIENS.livre('memoire-vive', 'La mémoire vive')}, ton compteur devenu « compteur de programme » dans ${LIENS.livre('suivre-programme', 'Suivre un programme')}, et bientôt un processeur.</p>
<p>Ton arbre de progression est dans ${LIENS.atelier}.</p>`,
      entree(app) {
        app.vider(); app.titre('Ton étage « mémoire »');
        const ids = NIVEAUX.filter((n) => n.etage === 'memoire').map((n) => n.id);
        app.corps.append(el('div', { class: 'mes-boites', html: ids.map((id) => { const n = NIVEAUX.find((x) => x.id === id); return `<div>${app.etat.reussis[id] ? '✔️' : '⬜'} <b>${n.icone} ${n.titre}</b></div>`; }).join('') }));
      },
    },
  ],
};
