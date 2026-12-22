// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La mémoire : des portes qui se tiennent la main » : la boucle qui se souvient, la bascule RS (niveau rs),
// le verrou D (niveau verrou), la bascule D qui prend une photo au tic (niveau bascule-d).
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, planAvecChrono, modele } from '../logique/outils.js';
import { symbolePorte } from '../logique/dessins.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'La mémoire : des portes qui se tiennent la main',
  sousTitre: 'comment des portes qui oublient tout fabriquent un souvenir',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'La boucle', titre: 'Une porte qui se parle à elle-même',
      texte: `<p>Jusqu'ici, les fils allaient toujours de gauche à droite. Et si on renvoyait la sortie d'une porte… dans sa propre entrée ?</p>
<p>Essaie avec une porte <b>NON</b> : sa sortie revient dans son entrée.</p>
<div data-hypothese="non-boucle"></div>
<div data-quand="hypothese-non-boucle" class="cache"><p>Si elle dit 1, elle reçoit 1, donc elle dit 0, donc elle reçoit 0, donc elle dit 1… Elle n'arrête jamais de changer d'avis : on dit qu'elle <b>oscille</b>.</p>
<p>Dans l'appli, tire le fil de la sortie de NON vers son entrée, et regarde.</p>
<button class="montre" data-action="boucler">Montre-moi</button></div>
<p data-quand="oscille" class="cache">⚠️ Le plan te prévient : ça clignote sans fin. (Les vraies puces font exprès ce genre de boucle pour fabriquer… des horloges !)</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Une porte NON qui se reboucle');
        planAvecChrono(app, { pieces: [{ id: 'n', type: 'non', x: 160, y: 60 }, { id: 's', type: 'lampe', nom: 'S', x: 360, y: 60, fixe: true }], fils: [{ de: ['n', 'S'], vers: ['s', 'A'] }] },
          { signaux: [{ nom: 'S' }], reserve: [], quand: (ev) => { if (ev === 'relie' && !app.plan.sim.stabiliser(30).stable) livre.signaler('oscille'); } });
        const debloquer = bloquerAvant(app.plan.boite, app.chrono.boite);
        placerHypothese(livre, {
          id: 'non-boucle', question: 'On branche la sortie de la porte NON sur sa propre entrée. Que fait la lampe S ?',
          rappel: ['La porte NON fait toujours le contraire de ce qu\'elle reçoit.', 'Une porte réagit tout de suite (en un « temps de porte ») quand son entrée change.'],
          choix: [{ v: 'allumee', t: 'Elle reste allumée', icone: '💡' }, { v: 'eteinte', t: 'Elle reste éteinte', icone: '⚫' }, { v: 'oscille', t: 'Elle change sans arrêt', icone: '〰️' }],
          pourquoi: [{ v: 'contraire', t: 'Elle reçoit sa propre réponse, et doit dire le contraire… à chaque fois', juste: true }, { v: 'calme', t: 'Elle finit par se calmer sur une valeur', retour: 'Pour se calmer, il faudrait une valeur égale à son contraire : ça n\'existe pas avec 0 et 1. Avec DEUX portes, en revanche… (page suivante).' }],
          reponse: 'oscille', motResultat: 'Ce qui se passe',
          reveler: () => { debloquer(); app.plan.relier('n|S|s', 'n|A|e'); },
        });
      },
      actions: { boucler(app) { app.plan.relier('n|S|s', 'n|A|e'); } },
    },
    {
      chapitre: 'La boucle', titre: 'Deux portes qui se tiennent la main',
      texte: `<p>Avec <b>deux</b> portes, la boucle peut devenir calme… et se souvenir ! Prenons deux portes NON-OU (« OU, puis on retourne tout »).</p>
<div class="symboles-logique">${symbolePorte('nonou', { taille: 130 })}</div>
<p>Chacune envoie sa sortie dans une entrée de l'autre : elles se tiennent la main. Il reste une entrée libre à chacune :</p>
<ul><li><b>M</b> (Mettre) : un petit coup sur M, et Q s'allume ;</li><li><b>E</b> (Effacer) : un petit coup sur E, et Q s'éteint.</li></ul>
<div data-hypothese="rs-souvenir"></div>
<div data-quand="hypothese-rs-souvenir" class="cache"><p>Le plus important : quand on <b>relâche</b> M et E (tous les deux à 0), Q <b>garde</b> ce qu'il était. Les deux portes se tiennent mutuellement dans leur état. Ça, c'est un souvenir : un ${MOTS.bit} de mémoire !</p>
<p>Essaie dans l'appli : M à 1 puis à 0, regarde Q ; puis E à 1 puis à 0.</p>
<button class="montre" data-action="memoriser">Montre-moi</button></div>
<p data-quand="souvient" class="cache">✅ M est revenu à 0, et Q est resté allumé : le circuit se souvient qu'on a appuyé sur M.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Deux NON-OU qui se tiennent la main');
        let vuM = false;
        planAvecChrono(app, {
          pieces: [{ id: 'm', type: 'interrupteur', nom: 'M', x: 20, y: 30, fixe: true }, { id: 'e', type: 'interrupteur', nom: 'E', x: 20, y: 200, fixe: true },
            { id: 'a', type: 'nonou', x: 220, y: 40 }, { id: 'b', type: 'nonou', x: 220, y: 180 }, { id: 'q', type: 'lampe', nom: 'Q', x: 420, y: 40, fixe: true }],
          fils: [{ de: ['e', 'S'], vers: ['a', 'A'] }, { de: ['b', 'S'], vers: ['a', 'B'] }, { de: ['m', 'S'], vers: ['b', 'B'] }, { de: ['a', 'S'], vers: ['b', 'A'] }, { de: ['a', 'S'], vers: ['q', 'A'] }],
        }, { signaux: [{ nom: 'M' }, { nom: 'E' }, { nom: 'Q' }], lectureSeule: true, quand: (ev, d) => {
          if (ev !== 'bascule') return;
          const v = Object.fromEntries(app.plan.schema.pieces.filter((p) => p.type === 'interrupteur').map((p) => [p.nom, p.v || 0]));
          if (v.M) vuM = true;
          if (vuM && !v.M && !v.E && app.plan.sim.lampe('q') === 1) livre.signaler('souvient');
          void d;
        } });
        // on part d'une mémoire effacée (à l'allumage, une vraie bascule peut partir sur 0 ou sur 1)
        app.plan.basculer('e', 1); app.plan.basculer('e', 0);
        app.chrono.effacer(); app.chrono.ajouter({ M: 0, E: 0, Q: app.plan.sim.lampe('q') });
        const debloquer = bloquerAvant(app.plan.boite, app.chrono.boite);
        placerHypothese(livre, {
          id: 'rs-souvenir', question: 'Q est éteinte. On met M à 1 (Q s\'allume)… puis on <b>relâche</b> M (M = 0, E = 0). Que fait Q ?',
          rappel: ['Une porte NON-OU donne 1 seulement si ses deux entrées valent 0.', 'Chaque porte reçoit la sortie de l\'autre : elles se tiennent la main.', 'Une porte toute seule n\'a aucune mémoire (livre de l\'horloge).'],
          choix: [{ v: 'garde', t: 'Q reste allumée', icone: '💡' }, { v: 'eteint', t: 'Q s\'éteint', icone: '⚫' }, { v: 'oscille', t: 'Q change sans arrêt', icone: '〰️' }],
          pourquoi: [{ v: 'tient', t: 'Chaque porte garde l\'autre dans son état', juste: true }, { v: 'oublie', t: 'Les portes oublient tout dès que l\'entrée s\'éteint', retour: 'Une porte seule, oui. Mais ici, la porte du bas reçoit encore le 1… de la porte du haut : la boucle le garde.' }],
          reponse: 'garde', motResultat: 'Ce qui se passe',
          reveler: () => { debloquer(); app.plan.basculer('m', 1); app.plan.basculer('m', 0); },
        });
      },
      actions: { memoriser(app) { app.plan.basculer('m', 1); app.plan.basculer('m', 0); } },
    },
    {
      chapitre: 'Bascules', titre: 'Défi : ta bascule RS',
      texte: `<p>À toi de la construire ! Deux portes NON-OU, des fils qui se croisent, M et E à gauche, Q à droite.</p>
<p>Le juge joue un petit chronogramme : Mettre, relâcher, Effacer, relâcher… et regarde si Q se souvient.</p>
<p>Une fois réussie, elle devient ta boîte 🤝 <b>RS</b>.</p>
${modele('Attention à ne pas mettre M et E à 1 <b>en même temps</b> puis les relâcher ensemble : les deux portes se disputent et, dans la vraie vie, on ne sait pas laquelle gagne. Les ingénieurs disent que c\'est « interdit ». (Ici, le labo décide qu\'une des deux répond un tout petit peu plus vite, comme dans une vraie puce.)')}
<p data-quand="reussi" class="cache">🎁 Ta boîte RS est prête : un bit de mémoire.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'rs'); },
    },
    {
      chapitre: 'Bascules', titre: 'Défi : le verrou D',
      texte: `<p>La bascule RS a un défaut : il faut deux boutons (M et E). On voudrait plutôt dire : « <b>garde ce nombre-là</b> », avec un seul fil D (la Donnée).</p>
<p>Le <b>verrou D</b> a deux entrées :</p>
<ul><li><b>D</b> : la valeur à retenir ;</li><li><b>O</b> (Ouvert) : quand O = 1, le verrou est ouvert et Q recopie D ; quand O = 0, il est fermé et Q garde la dernière valeur, même si D change.</li></ul>
<p>Tu as ta boîte RS : il faut juste décider <b>quand</b> appuyer sur M et sur E.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte VERROU est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'verrou'); },
    },
    {
      chapitre: 'Bascules', titre: 'Défi : la bascule D, l\'appareil photo',
      texte: `<p>Le verrou laisse tout passer tant qu'il est ouvert. Dans un ordinateur, on veut mieux : une mémoire qui prend une <b>photo</b> de D seulement à l'instant précis du <b>tic</b> (quand l'horloge monte), et qui ne bouge plus jusqu'au tic suivant.</p>
<p>C'est la <b>bascule D</b>. L'astuce est celle d'un <b>sas</b> (deux portes, jamais ouvertes en même temps) : deux verrous à la file, l'un ouvert quand l'horloge vaut 0, l'autre quand elle vaut 1.</p>
<p>Lis bien le chronogramme attendu (pointillés) : Q ne change qu'aux tics ⏫.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte BASCULE-D est prête. C'est la brique de base de toutes les mémoires rapides des processeurs : la suite est dans ${LIENS.livre('registres', 'Registres et compteur')}.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'bascule-d', { hauteur: 'min(44vh, 400px)' }); },
    },
    {
      chapitre: 'Bascules', titre: 'Ce que tu as fabriqué',
      texte: `<p>Récapitulons ton escalier :</p>
<ol><li>des transistors → des portes ;</li><li>deux portes qui se tiennent la main → un bit qui se souvient (RS) ;</li>
<li>+ deux robinets → un verrou qu'on ouvre et qu'on ferme (D) ;</li><li>deux verrous en sas → une bascule qui prend une photo au tic.</li></ol>
<p>Chaque marche est une boîte faite avec les boîtes de la marche d'en dessous. Dans ${LIENS.atelier}, ouvre ta BASCULE-D (🔍) : tu verras tes deux verrous ; ouvre un verrou : ta bascule RS ; ouvre une porte : ses transistors.</p>`,
      entree(app) {
        app.vider(); app.titre('Ta bibliothèque');
        const noms = ['RS', 'VERROU', 'BASCULE-D'];
        app.corps.append(el('div', { class: 'mes-boites', html: noms.map((nm) => `<div>${app.etat.boites[nm] ? '🎁' : '⬜'} <b>${nm}</b><br><small>${app.etat.boites[nm] ? 'fabriquée' : 'pas encore'}</small></div>`).join('') }));
      },
    },
  ],
};
