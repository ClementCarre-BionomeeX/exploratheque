// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Comment on fabrique une puce » (planche 🔬 Dans la puce) : du sable au silicium très pur, le grand cristal tiré
// du bain, les galettes, la photolithographie (petit jeu), la salle blanche, et des milliards de transistors.
import { el, nombre } from '../../../commun/outils.js';
import { appli, modele, phrase, MOTS, LIENS, photo, reglette, s, hypothesePage } from '../puce/dessins.js';
import { F, src } from '../puce/faits.js';
import { creerLitho, MASQUES, ETAPES } from '../puce/litho.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** 99,9999999 % pur : il reste 0,0000001 % d'autre chose, soit 1 atome sur un milliard */
export const IMPURETES_SUR = Number((100 / (100 - F.purete.v)).toPrecision(6)); // (arrondi : les virgules des ordinateurs ne sont pas exactes)
/** Combien de fois moins d'impuretés que d'atomes de dopage « léger » (1 sur 100 millions) */
export const FOIS_PLUS_PUR = IMPURETES_SUR / (F.dopageLeger.v * 1e6);

/** Le grand cristal qu'on tire du bain : un dessin, une réglette pour tirer */
function tirage(app, livre) {
  app.vider(); app.titre('Tirer un cristal du bain');
  const S = s('svg', { class: 'litho-puce', viewBox: '0 0 300 300', role: 'img', 'aria-label': 'schéma : un creuset de silicium fondu, une tige qui monte en tirant un cristal' });
  const cristal = s('path', { fill: '#9aa7b8', stroke: '#5a6a80', 'stroke-width': 2 });
  const tige = s('line', { x1: 150, x2: 150, y1: 0, stroke: '#555', 'stroke-width': 4 });
  const fleche = s('path', { d: 'M150,0 l0,0', fill: 'none' });
  S.append(s('path', { d: 'M60,200 v70 q0,20 20,20 h140 q20,0 20,-20 v-70', fill: '#ddd', stroke: '#888', 'stroke-width': 3 }),
    s('rect', { x: 63, y: 222, width: 174, height: 66, fill: '#ff9b3d', opacity: 0.85 }),
    s('text', { x: 150, y: 262, 'text-anchor': 'middle', class: 'etiquette', style: 'font-size:13px', texte: 'silicium fondu' }), tige, cristal, fleche);
  const lu = phrase('');
  function maj(t) {
    // t de 0 à 1 : le germe touche le bain, puis remonte en faisant pousser un cylindre
    const bas = 222, haut = bas - t * 170;
    tige.setAttribute('y2', haut);
    const corps = Math.max(0, bas - haut - 26); // la partie droite du cylindre, sous l'épaule
    cristal.setAttribute('d', t < 0.2 ? `M146,${haut} h8 v${Math.max(8, bas - haut)} h-8 z` : `M146,${haut} h8 l30,18 v${corps} l-12,8 h-44 l-12,-8 v-${corps} l30,-18 z`);
    lu.innerHTML = t < 0.02 ? 'Le <b>germe</b> (un petit cristal) trempe dans le bain.' : t < 1 ? 'On tire tout doucement en tournant : les atomes du bain se rangent sous le germe, comme lui.' : 'Un grand cylindre : un seul cristal, tous les atomes rangés pareil ! 🎉';
    if (t >= 1) livre.signaler('tire');
  }
  app.tirer = reglette('⬆️ Tirer :', { min: 0, max: 1, pas: 0.05, valeur: 0, format: (x) => `${Math.round(x * 100)} %`, change: maj });
  app.corps.append(S, app.tirer.boite, lu, phrase('Schéma simplifié (pas à l\'échelle) : un vrai cristal peut être plus grand qu\'un enfant.', 'etiquette'));
  maj(0);
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Comment on fabrique une puce',
  sousTitre: 'du sable aux milliards de transistors',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le silicium', titre: 'Au début, du sable',
      texte: `<p>Une ${MOTS.puce} commence sur la plage ! Le sable est souvent du « sable de silice » ${src('sableSilice')}. La silice, c'est du dioxyde de silicium : du silicium accroché à de l'oxygène ${src('silice')}.</p>
<p>On chauffe très fort du sable (ou du quartz) avec du charbon très pur : le charbon emporte l'oxygène, et il reste du silicium pur à ${F.sable.v[0]}–${F.sable.v[1]} % ${src('sable')}.</p>
<p>🧪 Le carbone du charbon arrache l'oxygène du silicium : c'est une réaction chimique. Tu peux construire du dioxyde de silicium et du dioxyde de carbone dans ${LIENS.chimie}.</p>`,
      entree(app) { app.vider(); app.titre('Du silicium sorti du sable'); app.corps.append(photo('silicium-brut', 'Des morceaux de silicium déjà très purifié. Il a l\'air d\'un métal, mais c\'est un semi-conducteur.')); },
    },
    {
      chapitre: 'Le silicium', titre: 'Plus pur que pur',
      texte: `<p>${F.sable.v[1]} % de pureté, pour une puce, c'est beaucoup trop sale ! Les galettes des puces sont pures à <b>${nombre(F.purete.v, 7)} %</b> ou plus ${src('purete')} : on dit « neuf 9 ».</p>
<p>Qu'est-ce que ça veut dire ? Il reste 0,0000001 % d'autre chose : environ <b>1 atome étranger sur ${nombre(IMPURETES_SUR / 1e9)} milliard</b>.</p>
<p>Pourquoi si pur ? Souviens-toi : pour doper, on ajoute environ 1 atome sur 100 millions ${src('dopageLeger')}. Si le silicium contenait déjà plein d'intrus au hasard, on ne pourrait pas régler le dopage. Il faut d'abord <b>${nombre(FOIS_PLUS_PUR)} fois</b> moins d'intrus que ce qu'on va ajouter exprès.</p>
<button class="montre" data-action="neuf">Montre-moi les neuf 9</button>`,
      entree(app) {
        app.vider(); app.titre('99,9999999 %');
        app.nombre = el('div', { class: 'verdict-puce', style: { fontSize: '2em', textAlign: 'center' } }, ...String(F.purete.v).replace('.', ',').split('').map((c) => el('span', { class: c === '9' ? 'neuf' : '' }, c)), ' %');
        app.corps.append(app.nombre, phrase('Compte les 9 : deux avant la virgule, sept après. Neuf en tout.', 'etiquette'), photo('silicium', 'Un morceau de silicium très pur.'));
      },
      actions: { neuf(app, livre) { [...app.nombre.querySelectorAll('.neuf')].forEach((n, k) => n.animate([{ color: '#2b2620' }, { color: '#d0312d' }, { color: '#2b2620' }], { duration: 600, delay: k * 200 })); livre.dire('9, 9, puis 9 9 9 9 9 9 9 : neuf 9 !', 'bon'); } },
    },
    {
      chapitre: 'Le cristal', titre: 'Le grand cristal',
      texte: `<p>Ce silicium très pur, on le fait fondre. Puis on trempe dedans un petit cristal, le <b>germe</b> ${src('germe')}.</p>
<p>On le remonte <b>très lentement</b>, en le faisant tourner ${src('tirer')}. Les atomes du bain se collent dessous et se rangent exactement comme ceux du germe.</p>
<p>On obtient un grand cylindre fait d'un <b>seul cristal</b> ${src('lingot')} : partout le même rangement que celui du livre ${LIENS.livre('semi-conducteurs', 'Conducteurs, isolants… et entre les deux')}.</p>
<button class="montre" data-action="tirer">Montre-moi</button>`,
      entree(app, livre) { tirage(app, livre); app.corps.append(photo('lingot', 'Le haut d\'un vrai cristal de silicium tiré du bain, posé debout.')); },
      actions: { async tirer(app) { for (let k = 1; k <= 20; k++) { app.tirer.mettre(k / 20); await new Promise((r) => setTimeout(r, 60)); } } },
    },
    {
      chapitre: 'Le cristal', titre: 'Des galettes',
      texte: `<p>On découpe le cylindre en tranches très fines : des <b>galettes</b> (les grands disent « wafers ») ${src('galette')}.</p>
<p>Pour l'électronique, elles mesurent de 100 à 450 millimètres de diamètre ${src('galetteTailles')} : de la taille d'une soucoupe à celle d'une grande pizza.</p>
<p>Chaque galette deviendra des centaines de puces.</p>`,
      entree(app) { app.vider(); app.titre('Des galettes de plusieurs tailles'); app.corps.append(photo('galettes', 'Des galettes de silicium de plusieurs tailles, déjà couvertes de puces.')); },
    },
    {
      chapitre: 'Dessiner', titre: 'Dessiner avec la lumière',
      texte: `<p>Comment doper seulement <b>certains</b> endroits de la galette ? Avec de la lumière : la <b>photolithographie</b> ${src('litho')}.</p>
<ol><li>On étale une résine qui réagit à la lumière ${src('lithoResine')}.</li>
<li>On pose au-dessus un <b>masque</b>, avec des trous en forme du dessin voulu ${src('lithoMasque')}.</li>
<li>On éclaire : la lumière passe par les trous et change la résine en dessous ${src('lithoLumiere')}.</li>
<li>On enlève la résine éclairée : des fenêtres s'ouvrent. On dope par ces fenêtres, puis on enlève toute la résine.</li></ol>
<p>🎯 <b>À toi :</b> la galette est dopée P. On veut <b>deux zones N séparées par du P</b>, comme le MOSFET de ${LIENS.livre('transistor', 'Le transistor')}. Quel masque choisir ? Décide d'abord : l'usine fabriquera avec ton masque. Ensuite, tu pourras refaire les étapes toi-même.</p>
<div data-hypothese="masque"></div>
<p class="cache" data-quand="reussi">🎉 Bravo ! Dans une vraie usine, on recommence des dizaines de fois avec d'autres masques : pour la grille, l'isolant, les fils… Plus la lumière a de petites vagues, plus le dessin peut être fin ${src('lithoFinesse')}.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Le jeu de la photolithographie');
        let fini = true;   // la démonstration des 5 étapes (après le verrou) s'arrête si l'enfant prend une nouvelle galette
        app.litho = creerLitho(app.corps, { quand: (ev) => { if (ev === 'nouvelle') fini = true; if (ev === 'reussi') { livre.signaler('reussi'); livre.reussir('litho'); } } });
        app.arreter = () => { fini = true; };
        hypothesePage(app, livre, {
          id: 'masque', question: 'Quel masque donnera deux zones N séparées par du P ?',
          rappel: 'La lumière passe par les trous du masque. Là où elle passe, la résine s\'en va, et le phosphore entre : ces endroits deviennent N. Ailleurs, la résine protège : ça reste P.',
          choix: Object.entries(MASQUES).map(([v, m]) => ({ v, t: m.nom })),
          pourquoi: [
            { v: 'deux', t: 'Deux trous : deux zones N, avec du P entre elles', juste: true },
            { v: 'tout', t: 'Tout ouvert, pour bien doper partout', retour: 'Tout ouvert, toute la galette devient N : il ne reste plus de P pour séparer deux zones.' },
            { v: 'un', t: 'Une seule fenêtre suffit', retour: 'Une fenêtre fait une seule zone N : il en faut deux, une de chaque côté.' },
          ],
          reponse: 'deux', motResultat: 'Le masque qui marche',
          // l'usine fait les 5 étapes avec le masque choisi, sous les yeux de l'enfant
          reveler: async (v, { restaure }) => {
            if (restaure) return;
            fini = false;
            app.litho.masque(v);
            for (const e of ETAPES) {
              if (fini) return;
              app.litho.faire(e.id);
              await new Promise((r) => setTimeout(r, 450));
            }
            fini = true;
          },
        }, [app.litho.boite]);
      },
      actions: {},
    },
    {
      chapitre: 'L\'usine', titre: 'La salle blanche',
      texte: `<p>Une poussière, minuscule pour nous, est énorme à côté d'un transistor : en se posant sur une galette, elle peut faire des défauts. On fabrique donc les puces dans des usines spéciales dont le cœur est la <b>salle blanche</b> ${src('salleBlanche')}, où l'air est filtré pour enlever même les plus petites poussières ${src('airFiltre')}.</p>
<p>Les gens y portent des combinaisons. Ce n'est pas pour se protéger : c'est pour protéger les puces… de nous ${src('combinaisons')} !</p>
<p>Fabriquer les puces les plus fines prend en moyenne ${F.duree.v[1]} à ${F.duree.v[2]} semaines, parfois jusqu'à ${F.duree.v[0]} ${src('duree')} : des centaines d'étapes, l'une après l'autre.</p>`,
      entree(app) { app.vider(); app.titre('Dans une salle blanche'); app.corps.append(photo('salle-blanche', 'Une salle blanche (ici celle d\'un laboratoire de physique ; celles des usines de puces se ressemblent) : la combinaison couvre les cheveux, la bouche, le corps et les mains.')); },
    },
    {
      chapitre: 'L\'usine', titre: 'Des centaines de puces',
      texte: `<p>À la fin, la galette est couverte de petits carrés tous pareils : les puces. On les découpe, on les teste, on les met dans une petite boîte avec des pattes.</p>
<p>Le tout premier circuit avec plusieurs composants sur un même morceau de cristal a marché le ${F.kilby.v[0]} septembre ${F.kilby.v[1]} ${src('kilby')}. Aujourd'hui, une seule puce peut avoir plus de ${F.transistorsM3.v[1]} milliards de transistors ${src('transistorsM3')}.</p>`,
      entree(app) { app.vider(); app.titre('Une galette couverte de puces'); app.corps.append(photo('galette-puces', 'Une galette terminée : chaque petit carré est une puce.')); },
    },
    {
      chapitre: 'À retenir', titre: 'Du sable aux puces',
      texte: `<ol><li>Sable → silicium (chimie : on enlève l'oxygène).</li>
<li>Silicium → silicium <b>très</b> pur (neuf 9).</li>
<li>Bain fondu → un grand <b>cristal</b>.</li>
<li>Cristal → <b>galettes</b>.</li>
<li>Lumière + masques + dopage, des dizaines de fois → des milliards de zones N et P.</li>
<li>Découpe → des <b>puces</b>.</li></ol>
${modele('Les étapes sont racontées en très simplifié : une vraie usine en compte des centaines (nettoyages, fours, dépôts de métal, polissages…). Les grands les étudient pendant des années ; l\'idée de base, la lumière qui dessine où doper, est bien celle-là. ' + LIENS.vraiUtile)}
<p>Pour revoir comment chaque zone fonctionne : ${LIENS.livre('atelier-puce', 'Construis tes composants')}.</p>`,
      entree(app) { app.vider(); app.titre('Une puce, de près'); app.corps.append(photo('puce-fenetre', 'Une puce terminée, vue par la fenêtre de sa boîte : les fils fins la relient aux pattes.')); },
    },
  ],
};
