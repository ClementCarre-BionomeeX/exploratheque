// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Aiguilleurs et bus » : l'aiguilleur (multiplexeur), le décodeur, les nombres écrits en 0 et 1,
// les bus (plusieurs fils = un nombre), et l'aiguilleur de bus. Niveaux mux, dec, mux4.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre } from '../logique/outils.js';
import { creerPlan } from '../logique/plan.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Un petit tableau : les nombres de 0 à 15 en binaire */
function tableBinaire(max = 15) {
  let h = '<table class="table-verite"><tr><th>nombre</th><th class="entree-table">8</th><th class="entree-table">4</th><th class="entree-table">2</th><th class="entree-table">1</th></tr>';
  for (let n = 0; n <= max; n++) h += `<tr><td>${n}</td>${[3, 2, 1, 0].map((k) => `<td>${(n >> k) & 1}</td>`).join('')}</tr>`;
  return `${h}</table>`;
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Aiguilleurs et bus',
  sousTitre: 'choisir un chemin, et écrire des nombres avec des fils',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Aiguiller', titre: 'L\'aiguilleur',
      texte: `<p>Sur une voie ferrée, un <b>aiguillage</b> choisit par où passe le train. Un ordinateur a besoin de la même chose : choisir <b>quel fil</b> on écoute.</p>
<p>L'<b>aiguilleur</b> (les ingénieurs disent « multiplexeur ») a trois entrées : A, B, et le levier C.</p>
<ul><li>C = 0 → la sortie S recopie <b>A</b> ;</li><li>C = 1 → la sortie S recopie <b>B</b>.</li></ul>
<p>À toi de le fabriquer avec des portes ! Quand le juge dit oui, il devient ta boîte 🔀 AIGUILLEUR.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte AIGUILLEUR est prête. Elle servira dans la mémoire : une case qui doit choisir entre « garder l'ancien nombre » et « prendre le nouveau », c'est un aiguillage !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'mux'); },
    },
    {
      chapitre: 'Aiguiller', titre: 'Le décodeur',
      texte: `<p>Dans un immeuble, chaque appartement a un <b>numéro</b>. Le facteur lit le numéro et va à la bonne porte. Le <b>décodeur</b> fait pareil : il lit un numéro écrit avec deux fils X et Y, et allume <b>une seule</b> lampe, celle qui porte ce numéro.</p>
<table class="table-verite"><tr><th class="entree-table">X</th><th class="entree-table">Y</th><th>numéro</th><th class="attendu-table">lampe allumée</th></tr><tr><td>0</td><td>0</td><td>0</td><td>S0</td></tr><tr><td>0</td><td>1</td><td>1</td><td>S1</td></tr><tr><td>1</td><td>0</td><td>2</td><td>S2</td></tr><tr><td>1</td><td>1</td><td>3</td><td>S3</td></tr></table>
<p>Plus tard, c'est lui qui choisira <b>quelle case</b> de la mémoire on lit (chaque case a son numéro, comme un appartement).</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte DÉCODEUR est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'dec'); },
    },
    {
      chapitre: 'Les nombres', titre: 'Compter avec des 0 et des 1',
      texte: `<p>Avec un seul fil, on ne dit que 0 ou 1. Avec <b>plusieurs fils</b>, on peut écrire de vrais nombres !</p>
<p>Chaque fil a une <b>valeur</b> : le premier vaut 1, le suivant 2, puis 4, puis 8 (chaque fois le double). Pour lire le nombre, on <b>additionne</b> les valeurs des fils allumés.</p>
<p>Exemple : les fils 8 et 2 allumés, les autres éteints → 8 + 2 = <b>10</b>. On l'écrit 1010.</p>
<div data-hypothese="max-4-fils"></div>
<div data-quand="hypothese-max-4-fils" class="cache"><p>Avec 4 fils, on va de 0 (tout éteint) à 8 + 4 + 2 + 1 = <b>15</b> (tout allumé). Avec 8 fils (un ${MOTS.octet}), on va jusqu'à <b>255</b>.</p></div>
<p>C'est comme nos chiffres, mais avec seulement deux chiffres au lieu de dix : on dit « en binaire ».</p>
<p>Dans l'appli : touche les petits carrés de l'interrupteur à 4 fils pour écrire des nombres. Essaie d'écrire 10, puis 15.</p>
<p data-quand="dix" class="cache">✅ 10 = 8 + 2 : les fils 8 et 2 sont allumés.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Un nombre sur 4 fils');
        app.plan = creerPlan(app.corps, {
          schema: { pieces: [{ id: 'n', type: 'interrupteur', nom: 'N', largeur: 4, x: 20, y: 40, fixe: true }, { id: 'l', type: 'lampe', nom: 'L', largeur: 4, x: 300, y: 40, fixe: true }], fils: [{ de: ['n', 'S'], vers: ['l', 'A'] }] },
          lectureSeule: true, hauteur: 'min(30vh, 260px)',
          quand: (ev, d) => { if (ev === 'bascule' && d.v === 10) livre.signaler('dix'); },
        });
        const aide = el('details', { class: 'aide-lire', html: `<summary>📋 Les nombres de 0 à 15 en binaire</summary>${tableBinaire()}` });
        app.corps.append(aide);
        const debloquer = bloquerAvant(app.plan.boite, aide);
        placerHypothese(livre, {
          id: 'max-4-fils', question: 'Avec 4 fils (qui valent 1, 2, 4 et 8), quel est le <b>plus grand</b> nombre qu\'on peut écrire ?',
          rappel: ['On lit le nombre en additionnant les valeurs des fils allumés.', 'Chaque fil est soit éteint (0), soit allumé (1).'],
          nombre: { min: 0, max: 32, pas: 1, depart: 8 }, tolerance: 0,
          pourquoi: [{ v: 'tout', t: 'Tout allumé : on additionne toutes les valeurs', juste: true }, { v: 'gros', t: 'Le plus gros fil, 8', retour: 'Le fil 8 tout seul fait 8… mais on peut allumer les autres en même temps : 8 + 4 + 2 + 1.' }, { v: 'seize', t: '16, car 4 fils font 16 nombres', retour: 'Bien vu : il y a 16 nombres… mais on commence à 0. De 0 à 15, ça fait 16 nombres.' }],
          reponse: 15,
          reveler: () => { debloquer(); app.plan.basculer('n', 15); },
        });
      },
    },
    {
      chapitre: 'Les nombres', titre: 'Le bus : plein de fils d\'un coup',
      texte: `<p>Dessiner 8 fils côte à côte, c'est vite illisible. Alors on les range ensemble dans un ${MOTS.bus} : sur le plan, un bus est un <b>gros fil bleu</b>, avec le nombre qu'il porte écrit dessus.</p>
<p>Deux pièces font passer des fils au bus et retour :</p>
<ul><li><b>⇉ Regrouper</b> : plusieurs fils entrent (1, 2, 4, 8), un bus sort ;</li>
<li><b>⇇ Séparer</b> : un bus entre, ses fils ressortent un par un.</li></ul>
<p>Essaie dans l'appli : allume des fils à gauche, regarde le nombre sur le bus, et les fils qui ressortent à droite.</p>
<p>Un bus ne se branche que sur une broche de la même largeur (4 sur 4, 8 sur 8) : le plan te le dira si tu te trompes.</p>`,
      entree(app) {
        app.vider(); app.titre('Regrouper et séparer');
        const pieces = [0, 1, 2, 3].map((k) => ({ id: `i${k}`, type: 'interrupteur', nom: String(2 ** k), x: 20, y: 300 - k * 90 }));
        pieces.push({ id: 'r', type: 'regrouper', largeur: 4, x: 170, y: 90 }, { id: 's', type: 'separer', largeur: 4, x: 380, y: 90 });
        [0, 1, 2, 3].forEach((k) => pieces.push({ id: `l${k}`, type: 'lampe', nom: String(2 ** k), x: 520, y: 300 - k * 90 }));
        const fils = [...[0, 1, 2, 3].flatMap((k) => [{ de: [`i${k}`, 'S'], vers: ['r', String(k)] }, { de: ['s', String(k)], vers: [`l${k}`, 'A'] }]), { de: ['r', 'S'], vers: ['s', 'A'] }];
        app.plan = creerPlan(app.corps, { schema: { pieces, fils }, lectureSeule: true, hauteur: 'min(50vh, 440px)' });
      },
    },
    {
      chapitre: 'Les nombres', titre: 'L\'aiguilleur de bus',
      texte: `<p>Dernier défi de l'étage : un aiguilleur pour des <b>nombres</b>. A, B et S sont des bus de 4 fils ; C choisit lequel des deux nombres sort.</p>
<p>Tu as ta boîte AIGUILLEUR (pour un seul fil), et les pièces Séparer et Regrouper. Combien d'aiguilleurs faut-il pour 4 fils ?</p>
<p>Le juge essaie les <b>512</b> façons de régler A, B et C (16 × 16 × 2) : il est très patient.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte AIGUILLEUR-4 est prête : un aiguilleur de nombres. Prochain étage : ${LIENS.livre('horloge', 'L\'horloge et le chronogramme')}, puis la mémoire.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'mux4', { hauteur: 'min(56vh, 520px)' }); },
    },
  ],
};
