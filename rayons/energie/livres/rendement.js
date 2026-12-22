// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Où va l'énergie perdue ? » : le rendement (utile ÷ reçu), l'ampoule à filament contre la LED, le moteur
// électrique (gros ou petit), le corps humain, les chaînes qui multiplient les pertes. Diagrammes de flèches (sankey.js).
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, grands, nb } from '../commun.js';
import { sankey } from '../sankey.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

const RENDEMENT = mot('rendement', 'La part de l\'énergie reçue qui sert vraiment, en pourcentage : utile ÷ reçu.');
const milieu = (v) => (v[0] + v[1]) / 2;
// Les rendements choisis pour les dessins (dans les fourchettes des sources, dits dans le texte)
export const R = {
  ampoule: F.rAmpoule.v / 100,             // « moins de 5 % » : on prend 5 %, le meilleur cas
  led: 0.5,                                // les meilleures LED : « plus de la moitié »
  grosMoteur: 0.9,                         // 70 à 99,99 % au-dessus de 200 W
  petitMoteur: milieu(F.rPetitMoteur.v) / 100, // 30 à 60 % sous 10 W : 45 %
  muscle: 0.2,                             // 14 à 27 % : environ un cinquième
  panneau: 0.2,                            // les panneaux du commerce : un peu moins des meilleurs (24 %)
  batterie: milieu(F.rBatterie.v) / 100,   // 80 à 90 % : 85 %
  moteur: 0.8,                             // un moteur moyen
};

function page(app, titre, depart, etapes, { flou = false, id } = {}) {
  app.vider(); app.titre(titre);
  const d = sankey(depart, etapes, { id });
  if (flou) d.el.classList.add('flou-hyp-en');
  app.corps.append(d.el);
  app.diagramme = d.el;
}

export default {
  titre: 'Où va l\'énergie perdue ?',
  sousTitre: 'le rendement, et la chaleur qu\'on n\'a pas voulue',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Les lampes',
      titre: 'L\'ampoule qui chauffe',
      texte: `<p>Une vieille ampoule à filament éclaire en chauffant un petit fil jusqu'à ce qu'il brille. Touche-la après une heure : elle brûle les doigts !</p>
        <div data-hypothese="ampoule"></div>
        <div data-quand="hypothese-ampoule" class="cache"><p>Moins de <b>${F.rAmpoule.v} %</b> de l'énergie devient de la lumière visible : tout le reste devient de la chaleur ${src('rAmpoule')}. Une ampoule à filament est un petit radiateur qui éclaire un peu.</p></div>`,
      entree(app, livre) {
        page(app, 'L\'ampoule à filament', { t: 'électricité', v: 100 }, [{ t: 'ampoule à filament', icone: '🔆', r: R.ampoule, utile: 'lumière' }], { flou: true, id: 'sankey-ampoule' });
        avantDeVoir(livre, {
          id: 'ampoule', question: 'Sur 100 joules d\'électricité reçus par l\'ampoule, combien deviennent de la <b>lumière</b> ?',
          rappel: 'L\'énergie ne se perd pas : ce qui ne devient pas lumière devient autre chose.',
          nombre: { min: 0, max: 100, pas: 1, unite: 'joules', depart: 50 }, tolerance: 8,
          pourquoi: [{ v: 'chaude', t: 'Elle est brûlante : beaucoup part en chaleur', juste: true }, { v: 'lampe', t: 'Une lampe sert à éclairer, donc presque tout', retour: 'C\'est ce qu\'on voudrait ! Mais son filament doit être chauffé à blanc, et la chaleur s\'en va partout.' }],
          reponse: F.rAmpoule.v, comparer: (p, r, { defaut }) => `${defaut} (C'est « moins de ${r} » : ${r} est le meilleur cas.)`,
        }, { flous: [app.diagramme] });
      },
    },
    {
      titre: 'Le rendement',
      texte: `<p>La part de l'énergie qui sert vraiment s'appelle le ${RENDEMENT} :</p>
        <p class="formule-en">rendement = énergie utile ÷ énergie reçue</p>
        <p>L'ampoule à filament : moins de 5 sur 100, moins de <b>5 %</b>. Les meilleures lampes LED changent <b>plus de la moitié</b> de l'électricité en lumière ${src('rLed')} : à droite, on a dessiné une LED à 50 %.</p>
        <p>C'est pour ça qu'une LED de ${F.pLed.v} W ${src('pLed')} peut remplacer une ampoule de ${F.pAmpoule.v} W ${src('pAmpoule')} : il lui faut beaucoup moins d'électricité pour la même lumière. Et c'est la même physique que la LED du livre <a href="livre.html?l=robots/jonction-pn">La jonction PN</a> : un électron qui tombe dans un trou donne directement un grain de lumière, sans chauffer un fil.</p>
        <div data-hypothese="led"></div>
        <div data-quand="hypothese-led" class="cache"><p>Pour une même lumière, l'ampoule de ${F.pAmpoule.v} W chauffe bien plus : elle reçoit ${nb(F.pAmpoule.v / F.pLed.v, 0)} fois plus d'électricité, et presque tout devient chaleur.</p></div>`,
      entree(app, livre) {
        page(app, 'La lampe LED', { t: 'électricité', v: 100 }, [{ t: 'lampe LED', icone: '💡', r: R.led, utile: 'lumière' }], { id: 'sankey-led' });
        avantDeVoir(livre, {
          id: 'led', question: `Une LED de ${F.pLed.v} W et une ampoule de ${F.pAmpoule.v} W éclairent autant. Laquelle chauffe le plus la pièce ?`,
          choix: [{ v: 'led', t: 'La LED', icone: '💡' }, { v: 'ampoule', t: 'L\'ampoule', icone: '🔆' }, { v: 'pareil', t: 'Pareil : même lumière', icone: '🟰' }],
          pourquoi: [{ v: 'reste', t: 'Ce qui n\'est pas lumière devient chaleur, et l\'ampoule reçoit bien plus', juste: true }, { v: 'lumiere', t: 'La lumière, c\'est ce qui chauffe', retour: 'La lumière finit en chaleur elle aussi, mais elles en font autant toutes les deux. La différence, c\'est tout le reste.' }],
          reponse: 'ampoule',
        });
      },
    },
    {
      chapitre: 'Les moteurs',
      titre: 'Gros moteur, petit moteur',
      texte: `<p>Un moteur électrique change l'électricité en mouvement (livre <a href="livre.html?l=robots/moteur">Comment tourne un moteur</a>). Ses fils chauffent un peu, ses axes frottent.</p>
        <div data-hypothese="moteurs"></div>
        <div data-quand="hypothese-moteurs" class="cache"><p>Les gros moteurs (plus de 200 W) ont un rendement de ${F.rMoteur.v[0]} à ${nb(F.rMoteur.v[1], 2)} % ; les tout petits (moins de 10 W), seulement ${F.rPetitMoteur.v[0]} à ${F.rPetitMoteur.v[1]} % ${src('rMoteur')}. À droite, un petit moteur de jouet à ${nb(R.petitMoteur * 100)} % : presque la moitié de l'électricité réchauffe le moteur.</p></div>`,
      entree(app, livre) {
        page(app, 'Un petit moteur de jouet', { t: 'électricité', v: 100 }, [{ t: 'petit moteur', icone: '⚙️', r: R.petitMoteur, utile: 'mouvement' }], { flou: true, id: 'sankey-moteur' });
        avantDeVoir(livre, {
          id: 'moteurs', question: 'Un gros moteur de train ou un tout petit moteur de jouet : lequel perd la plus grande <b>part</b> de son énergie en chaleur ?',
          choix: [{ v: 'gros', t: 'Le gros moteur', icone: '🚆' }, { v: 'petit', t: 'Le petit moteur', icone: '🧸' }, { v: 'pareil', t: 'Pareil', icone: '🟰' }],
          pourquoi: [{ v: 'soin', t: 'Les gros moteurs sont faits avec plus de soin, et frottent moins pour leur taille', juste: true }, { v: 'chauffe', t: 'Un gros moteur chauffe plus', retour: 'Il chauffe plus en joules, oui, car il reçoit énormément. Mais en part de ce qu\'il reçoit, il perd moins.' }],
          reponse: 'petit',
        }, { flous: [app.diagramme] });
      },
    },
    {
      chapitre: 'Le corps',
      titre: 'Tes muscles',
      texte: `<p>Tes muscles changent l'énergie chimique de la nourriture en mouvement. Sont-ils meilleurs qu'un moteur ?</p>
        <div data-hypothese="muscles"></div>
        <div data-quand="hypothese-muscles" class="cache"><p>Les muscles ont un rendement de ${F.rMuscle.v[0]} à ${F.rMuscle.v[1]} % ${src('rMuscle')} : environ un cinquième. Les quatre autres cinquièmes deviennent de la <b>chaleur</b>. C'est pour ça que tu as chaud et que tu transpires quand tu cours : ton corps doit se débarrasser de cette chaleur !</p></div>`,
      entree(app, livre) {
        page(app, 'Les muscles', { t: 'nourriture', v: 100 }, [{ t: 'muscles', icone: '💪', r: R.muscle, utile: 'mouvement' }], { flou: true, id: 'sankey-muscles' });
        avantDeVoir(livre, {
          id: 'muscles', question: 'Sur 100 joules de nourriture utilisés par tes muscles, combien deviennent du <b>mouvement</b> ?',
          nombre: { min: 0, max: 100, pas: 1, unite: 'joules', depart: 50 }, tolerance: 10,
          pourquoi: [{ v: 'chaud', t: 'Quand je cours, j\'ai très chaud', juste: true }, { v: 'vivant', t: 'Le vivant est parfait', retour: 'Le vivant est très astucieux, mais il obéit aux mêmes règles que les machines.' }],
          reponse: R.muscle * 100,
        }, { flous: [app.diagramme] });
      },
    },
    {
      chapitre: 'Les chaînes',
      titre: 'Une chaîne de pertes',
      texte: `<p>Quand on enchaîne plusieurs convertisseurs, chacun garde seulement une part de ce qu'il reçoit. Les pertes se <b>multiplient</b>.</p>
        <p>Exemple : la lumière du Soleil tombe sur un panneau solaire (les meilleurs du commerce dépassent ${F.rPanneau.v} % ${src('rPanneau')} ; on prend 20 %), qui charge une batterie (${F.rBatterie.v[0]} à ${F.rBatterie.v[1]} % ${src('rBatterie')} ; on prend 85 %), qui fait tourner un moteur (80 %).</p>
        <div data-hypothese="chaine"></div>
        <div data-quand="hypothese-chaine" class="cache"><p>100 × 0,20 = 20 ; 20 × 0,85 = 17 ; 17 × 0,80 = <b>${nb(C.chaine(100, [R.panneau, R.batterie, R.moteur]).fin, 1)} joules</b>. Le reste n'a pas disparu : il a réchauffé le panneau, la batterie et le moteur. Les plantes font encore moins : ${F.rPlante.v[0]} à ${F.rPlante.v[1]} % de la lumière devient de l'énergie chimique ${src('rPlante')}.</p></div>`,
      entree(app, livre) {
        page(app, 'Soleil → panneau → batterie → moteur', { t: 'lumière du Soleil', v: 100 }, [
          { t: 'panneau', icone: '🔆', r: R.panneau }, { t: 'batterie', icone: '🔋', r: R.batterie }, { t: 'moteur', icone: '⚙️', r: R.moteur, utile: 'mouvement' }], { flou: true, id: 'sankey-chaine' });
        avantDeVoir(livre, {
          id: 'chaine', question: 'Sur 100 joules de lumière, combien en reste-t-il en <b>mouvement</b> au bout de la chaîne ?',
          rappel: 'Chaque appareil garde sa part de ce qu\'il reçoit : on multiplie.',
          nombre: { min: 0, max: 100, pas: 0.1, unite: 'joules', depart: 50 }, tolerance: 5,
          pourquoi: [{ v: 'multiplier', t: '20 % de 85 % de 80 %', juste: true }, { v: 'soustraire', t: 'On enlève les pertes une par une : 100 − 80 − 15 − 20', retour: 'On ne peut pas enlever des pourcentages comme ça : chaque appareil perd une part de ce qu\'IL reçoit, pas des 100 du départ.' }],
          reponse: C.chaine(100, [R.panneau, R.batterie, R.moteur]).fin,
        }, { flous: [app.diagramme] });
      },
    },
    {
      titre: 'Où va vraiment l\'énergie « perdue » ?',
      texte: `<p>Dans tous nos diagrammes, la flèche rouge part en <b>chaleur</b>. C'est presque toujours comme ça : les frottements, les fils qui chauffent, les muscles… Même le court-circuit du livre <a href="livre.html?l=robots/securite">Avant de bricoler</a> transforme toute l'énergie de la pile en chaleur.</p>
        <p>Cette chaleur n'est pas détruite (le premier principe !). Mais elle est <b>tiède et éparpillée</b> : on ne sait presque plus s'en servir. Pourquoi ? C'est la grande question de la planche 🔥 <b>Les lois de la chaleur</b> : <a href="livre.html?l=energie/entropie">Du chaud vers le froid</a>.</p>
        <button class="montre" data-action="velo">Montre-moi la chaîne du vélo</button>`,
      entree(app) { page(app, 'Une chaîne', { t: 'lumière du Soleil', v: 100 }, [{ t: 'panneau', icone: '🔆', r: R.panneau }, { t: 'batterie', icone: '🔋', r: R.batterie }, { t: 'moteur', icone: '⚙️', r: R.moteur, utile: 'mouvement' }], { id: 'sankey-chaine' }); },
      actions: { velo: (app) => page(app, 'Du blé au vélo', { t: 'lumière sur le blé', v: 100 }, [{ t: 'blé', icone: '🌾', r: milieu(F.rPlante.v) / 100 }, { t: 'muscles', icone: '💪', r: R.muscle, utile: 'mouvement du vélo' }], { id: 'sankey-velo' }) },
    },
  ],
};
