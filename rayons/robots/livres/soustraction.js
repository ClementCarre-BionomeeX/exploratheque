// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Soustraire et comparer » (planche « Comment pense un ordinateur », vague 2) : les nombres négatifs avec le
// compteur kilométrique qui revient en arrière (le « complément à 2 », sans le mot savant d'abord), le « retourné
// plus 1 », puis les niveaux non8 (retourner un octet), sous8 (le soustracteur), zero8 (le détecteur de zéro) et
// comparer (égal, plus petit).
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, mot } from '../logique/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const bits8 = (n) => Array.from({ length: 8 }, (_, i) => (n >> (7 - i)) & 1);

/** Deux compteurs qui reculent ensemble : un compteur kilométrique (3 chiffres) et un « compteur » de 8 fils */
function compteurs(app, livre) {
  app.vider(); app.titre('Le compteur qui revient en arrière');
  let v = 3;
  const zone = el('div', { 'aria-live': 'polite' });
  const dessiner = () => {
    const d = ((v % 1000) + 1000) % 1000, b = ((v % 256) + 256) % 256;
    zone.innerHTML = `<p class="lecture-km">🚲 Le compteur de vélo (3 chiffres)</p>
<div class="compteur-km">${String(d).padStart(3, '0').split('').map((c) => `<span>${c}</span>`).join('')}</div>
<p class="lecture-km">${d >= 500 ? `${d} juste avant 000… on peut le lire <b>−${1000 - d}</b>` : `on lit <b>${d}</b>`}</p>
<p class="lecture-km">💡 Le compteur de l'ordinateur (8 fils)</p>
<div class="compteur-km binaire">${bits8(b).map((c) => `<span class="${c ? 'un' : ''}">${c}</span>`).join('')}</div>
<p class="lecture-km">${b >= 128 ? `${b} … avec les négatifs, on le lit <b>−${256 - b}</b>` : `on lit <b>${b}</b>`}</p>`;
    if (v < 0) livre.signaler('negatif', { v });
    if (v <= -3) livre.reussir('compteur-arriere');
  };
  const pas = (k) => { v += k; dessiner(); };
  app.corps.append(zone, el('div', { class: 'rangee' },
    el('button', { class: 'principal', 'data-reculer': '1', onclick: () => pas(-1) }, '◀️ Reculer de 1'),
    el('button', { class: 'petit', 'data-avancer': '1', onclick: () => pas(1) }, 'Avancer de 1 ▶️'),
    el('button', { class: 'petit', onclick: () => { v = 3; dessiner(); } }, '↺ Revenir à 3')));
  dessiner();
  app.compteurs = { pas, get v() { return v; } };
}

/** B, son retourné, + 1 : on obtient −B ; et B + (−B) fait le tour du compteur et retombe sur 0 */
function retournePlusUn(app, livre) {
  app.vider(); app.titre('Le retourné plus 1');
  let B = 5;
  const zone = el('div', { 'aria-live': 'polite' });
  const ligne = (titre, n, { cliquable = false, neuf = null } = {}) => `<tr><td>${titre}</td><td>${neuf === null ? '' : neuf}</td>${bits8(n).map((c, i) => `<td>${cliquable ? `<button class="bit-addition" data-bit="${7 - i}">${c}</button>` : c}</td>`).join('')}<td>= ${n}</td></tr>`;
  const dessiner = () => {
    const r = 255 - B, m = (r + 1) & 255;
    zone.innerHTML = `<table class="table-addition">${ligne('B', B, { cliquable: true })}${ligne('B retourné', r)}${ligne('+ 1 → « moins B »', m)}
<tr class="trait"><td>B + « moins B »</td><td>${B ? '<s>1</s>' : ''}</td>${bits8(0).map(() => '<td>0</td>').join('')}<td>= 0</td></tr></table>
<p>${B ? `« Moins ${B} » s'écrit ${m} : ${m} − 256 = <b>−${B}</b>. Et ${B} + ${m} = ${B + m} = 256 : le 9ᵉ chiffre (barré) n'a pas de fil, il tombe. Reste <b>0</b>, comme le compteur qui fait le tour !` : 'Zéro retourné plus 1 donne 256 : le 9ᵉ chiffre tombe, il reste 0. « Moins zéro », c\'est zéro : tout va bien.'}</p>`;
    livre.signaler('change', { B });
  };
  zone.addEventListener('click', (e) => { const x = e.target.closest('[data-bit]'); if (!x) return; B ^= 1 << +x.dataset.bit; dessiner(); livre.reussir('retourne-plus-un'); });
  app.corps.append(el('p', {}, 'Touche les chiffres de B pour le changer.'), zone);
  dessiner();
  app.retourne = { regler(n) { B = n & 255; dessiner(); } };
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Soustraire et comparer',
  sousTitre: 'les nombres négatifs du compteur qui recule',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Les négatifs', titre: 'Le compteur qui revient en arrière',
      texte: `<p>Un ordinateur n'a que des fils allumés ou éteints : pas de signe « − ». Comment écrire −1 ?</p>
<p>Pense au compteur d'un vélo (ou d'une voiture) qui a 3 chiffres. S'il pouvait <b>reculer</b> : 003, 002, 001, 000… puis <b>999</b> ! Le nombre juste avant 000, c'est 999. Alors on peut décider que 999 <b>veut dire −1</b>, 998 veut dire −2, et ainsi de suite.</p>
<div data-hypothese="zero-moins-un"></div>
<div data-quand="hypothese-zero-moins-un" class="cache"><p>L'ordinateur fait exactement pareil avec ses 8 fils : 00000000 moins 1 donne <b>11111111</b> (255), qu'on lit −1.</p>
<p>Recule les deux compteurs en dessous de zéro et compare.</p>
<button class="montre" data-action="reculer">Montre-moi</button></div>
<p data-quand="negatif" class="cache">✅ Le compteur a fait le tour. Sur 8 fils, les nombres de 128 à 255 servent de négatifs (de −128 à −1) quand on en a besoin. Le fil 128 allumé veut dire « négatif ».</p>`,
      entree(app, livre) {
        compteurs(app, livre);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'zero-moins-un', question: 'Le compteur de 8 fils est à 00000000. Il recule de 1. Quel nombre (de 0 à 255) montrent ses 8 fils ?',
          rappel: ['Le compteur de vélo à 3 chiffres : 000 moins 1 donne 999, le plus grand nombre qu\'il sait écrire.', 'Avec 8 fils, on écrit les nombres de 0 à 255.'],
          nombre: { min: 0, max: 255, pas: 1, depart: 128 }, tolerance: 0,
          pourquoi: [{ v: 'tour', t: 'Comme le vélo : il fait le tour et tombe sur le plus grand', juste: true }, { v: 'zero', t: 'Il reste bloqué à 0', retour: 'Un compteur n\'a pas de butée : comme le vélo qui passe de 000 à 999, il fait le tour.' }],
          reponse: 255,
          comparer: (pari, vrai, { defaut }) => `${defaut} 0 − 1 = <b>11111111</b> = 255 : tous les fils s'allument, comme les 9 du vélo. C'est pour ça qu'on peut lire 255 comme « −1 ».`,
          reveler: () => { debloquer(); app.compteurs.pas(-3); app.compteurs.pas(-1); },
        });
      },
      actions: { reculer(app) { for (let k = 0; k < 6; k++) app.compteurs.pas(-1); } },
    },
    {
      chapitre: 'Les négatifs', titre: 'Le retourné plus 1',
      texte: `<p>Comment trouver vite l'écriture de « moins B » ? La ruse : <b>retourner tous les fils</b> de B (les 0 deviennent 1 et les 1 deviennent 0), puis <b>ajouter 1</b>.</p>
<p>Pourquoi ça marche ? B plus B retourné, ça donne toujours 11111111 (chaque colonne fait 0 + 1 ou 1 + 0, jamais de retenue) : c'est 255, c'est-à-dire −1. Donc B retourné = −1 − B, et en ajoutant 1 : <b>B retourné + 1 = −B</b>.</p>
<p>Les ingénieurs appellent ça le ${mot('complément à 2', 'Le nom savant de « retourner tous les fils et ajouter 1 » : la façon d\'écrire les nombres négatifs dans presque tous les ordinateurs.')}.</p>
<p>Et voilà pourquoi c'est génial : pour <b>soustraire</b> B, il suffit d'<b>additionner</b> « B retourné + 1 ». Pas besoin de fabriquer une machine à soustraire : ton additionneur sait déjà tout faire !</p>
<div data-hypothese="moins-cinq"></div>
<div data-quand="hypothese-moins-cinq" class="cache"><button class="montre" data-action="cinq">Montre-moi</button></div>`,
      entree(app, livre) {
        retournePlusUn(app, livre);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'moins-cinq', question: 'Avec la ruse « retourner puis ajouter 1 », comment s\'écrit <b>moins 5</b> sur 8 fils ? (le nombre de 0 à 255)',
          rappel: ['5 = 00000101.', 'Retourner : chaque 0 devient 1, chaque 1 devient 0. Retourner un nombre, c\'est le retirer de 255.', 'Puis on ajoute 1.'],
          nombre: { min: 0, max: 255, pas: 1, depart: 128 }, tolerance: 0,
          pourquoi: [{ v: 'ruse', t: 'Retourné : 255 − 5 = 250, plus 1', juste: true }, { v: 'tour', t: 'Comme le compteur : 5 pas avant 0, en partant de 256', juste: false, retour: 'C\'est une autre bonne façon de voir : 256 − 5. Les deux chemins mènent au même nombre !' }],
          reponse: 251,
          comparer: (pari, vrai, { defaut }) => `${defaut} 00000101 retourné = 11111010 (250), plus 1 = <b>11111011</b> = 251. Et 5 + 251 = 256 : le 9ᵉ chiffre tombe, il reste 0.`,
          reveler: () => { debloquer(); app.retourne.regler(5); },
        });
      },
      actions: { cinq(app) { app.retourne.regler(5); } },
    },
    {
      chapitre: 'Soustraire', titre: 'Défi : retourner un octet',
      texte: `<p>Premier outil : une boîte qui <b>retourne</b> les 8 fils d'un ${MOTS.octet}. Le fil 1 de S fait le contraire du fil 1 de A, et ainsi de suite.</p>
<p>Remarque : S = 255 − A. Retourner un nombre, c'est le retirer de 255 (11111111).</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte NON-8 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'non8', { hauteur: 'min(56vh, 520px)' }); },
    },
    {
      chapitre: 'Soustraire', titre: 'Défi : le soustracteur',
      texte: `<p>À toi : S = A − B, avec ton NON-8 et ton ADD-8. Il faut ajouter à A « B retourné, plus 1 ».</p>
<p>Le « plus 1 » est caché quelque part : ton additionneur a une entrée de retenue Re, qui ajoute justement 1 quand elle vaut 1…</p>
<p>La sortie <b>Rs</b> (la retenue qui sort de l'additionneur) a un sens magique ici : elle vaut <b>1 quand A est au moins aussi grand que B</b> (le compteur n'est pas passé sous zéro), et 0 sinon.</p>
<p>Exemples : 9 − 4 = 5 (Rs = 1) ; 4 − 9 = 251, qu'on lit −5 (Rs = 0).</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte SOUS-8 est prête : un soustracteur fait… d'un additionneur !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'sous8', { hauteur: 'min(56vh, 520px)' }); },
    },
    {
      chapitre: 'Comparer', titre: 'Défi : le détecteur de zéro',
      texte: `<p>Une question que l'ordinateur se pose tout le temps : « ce nombre vaut-il <b>zéro</b> ? » (par exemple : le compte à rebours est-il fini ?).</p>
<p>Z doit s'allumer seulement si les 8 fils de A sont <b>tous</b> éteints. Si un seul fil est allumé, Z reste éteint.</p>
<p>Le juge essaie les 256 nombres.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte ZÉRO est prête. Elle va servir deux fois : pour comparer, et dans l'unité de calcul (le « drapeau zéro »).</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'zero8', { hauteur: 'min(56vh, 520px)' }); },
    },
    {
      chapitre: 'Comparer', titre: 'Défi : le comparateur',
      texte: `<p>Dernier défi du livre : comparer deux nombres A et B.</p>
<ul><li><b>EG</b> (égal) s'allume quand A = B ;</li><li><b>PP</b> (plus petit) s'allume quand A est plus petit que B.</li></ul>
<p>Tu n'as besoin d'aucune nouvelle idée : tu as un soustracteur et un détecteur de zéro. Deux nombres égaux ont une différence… nulle !</p>
${modele('Ici, les nombres vont de 0 à 255 (sans négatifs). Pour comparer des nombres avec des négatifs, il faut regarder aussi le fil 128 : c\'est une autre histoire.')}
<p data-quand="reussi" class="cache">🎁 Ta boîte COMPARER est prête. Prochain livre : ${LIENS.livre('operations', 'ET, OU et décalage')}.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'comparer', { hauteur: 'min(56vh, 520px)' }); },
    },
  ],
};
