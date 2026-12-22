// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le circuit qui fait le tour » : la boucle, l'interrupteur, le court-circuit, série et parallèle, le va-et-vient.
import { el } from '../../../commun/outils.js';
import { appli, securite, modele, phrase, MOTS, LIENS, SECURITE_BASE, pari, hypotheseAvant } from '../circuits/outils-livres.js';
import { F, src } from '../circuits/faits.js';
import { creerBac } from '../circuits/bac.js';
import { PLANS } from '../circuits/plans.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Monte un bac à sable dans la page ; chaque changement est raconté au livre par « surveiller » */
function bac(app, livre, titre, options, surveiller) {
  app.vider(); app.titre(titre);
  app.bac = creerBac(app.corps, { colonnes: 5, lignes: 3, vue: 'dessin', ...options, quand: (ev, d) => { if (ev === 'change' && surveiller) surveiller(d, livre, app); if (ev === 'grille') livre.dire('💥 Une pièce a grillé : elle a reçu trop de courant. Touche-la avec ✋ pour la changer.', 'erreur'); } });
  return app.bac;
}
const lampes = (d) => d.pieces.filter((p) => p.type === 'lampe');
const allumees = (d) => lampes(d).filter((p) => p.allume > 0.05);

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Le circuit qui fait le tour',
  sousTitre: 'pourquoi le courant a besoin d\'une boucle',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'La boucle', titre: 'Allumer une lampe',
      texte: `<p>Sur la table : une <b>pile plate</b> (4,5 V), une <b>lampe</b>, des fils. Un fil manque, en bas à droite.</p>
<p>Regarde l'appli : la lampe n'est reliée à la pile que par <b>un seul</b> côté, et elle est éteinte.</p>
<div data-hypothese="boucle"></div>
<p>Ensuite, pose le fil qui manque : l'outil <b>〰️ fil</b> est déjà choisi, touche le trait vide entre deux points.</p>
<button class="montre" data-action="fermer">Montre-moi</button>
<div data-quand="allume" class="cache"><p>💡 Elle s'allume ! Et regarde les petits points jaunes : ils montrent le ${MOTS.courant}. Il sort par le <b>+</b> de la pile, traverse la lampe, et <b>revient</b> par le <b>−</b>.</p>
<p>Un seul côté ne suffit pas : il faut que le chemin fasse <b>tout le tour</b>. Ce chemin fermé s'appelle un <b>${MOTS.circuit}</b>, comme un circuit de course qui revient à son départ.</p></div>
${SECURITE_BASE}`,
      entree(app, livre) {
        let fini = null;
        const b = bac(app, livre, 'Pose le fil qui manque', { outils: ['fil'], circuit: PLANS.presque }, (d, l) => { if (allumees(d).length) { l.signaler('allume'); l.reussir('allumer'); if (fini) { fini(); fini = null; } } });
        const fermer = () => { if (!allumees(b.bilan()).length) b.poser({ type: 'fil', de: [4, 2], vers: [3, 2] }); };
        hypotheseAvant(app, livre, { id: 'boucle', question: 'Le courant sort par le <b>+</b> de la pile et traverse la lampe. Quand le dernier fil sera posé, que fera-t-il ensuite ?',
          rappel: 'Sans le dernier fil, la lampe reste éteinte, alors qu\'elle touche déjà la pile par un côté.',
          choix: [{ v: 'moins', t: 'Il revient à la pile, par le −', icone: '🔁' }, { v: 'reste', t: 'Il s\'arrête dans la lampe : elle le consomme', icone: '💡' }, { v: 'sort', t: 'Il sort dans l\'air', icone: '💨' }],
          reponse: 'moins', motResultat: 'Ce que montrent les petits points',
          pourquoi: [
            { v: 'eteinte', t: 'Avec un seul côté relié, elle reste éteinte : il faut un chemin de retour', juste: true },
            { v: 'mange', t: 'Une lampe mange le courant pour briller', retour: 'La lampe prend de l\'<b>énergie</b>, mais les électrons ressortent tous : ils reviennent à la pile.' },
          ],
          reveler: (v, { restaure }) => { if (restaure) { fermer(); return undefined; } livre.dire('🔒 Hypothèse verrouillée. Pose le fil qui manque et regarde les petits points jaunes.'); return allumees(b.bilan()).length ? undefined : new Promise((ok) => { fini = ok; }); } });
      },
      actions: { fermer(app) { app.hyp.montrer(); app.bac.poser({ type: 'fil', de: [4, 2], vers: [3, 2] }); } },
    },
    {
      chapitre: 'La boucle', titre: 'Ouvert, fermé',
      texte: `<p>Quand la boucle est complète, on dit que le circuit est <b>fermé</b> : le courant passe.</p>
<p>Si on coupe la boucle à <b>n'importe quel endroit</b>, le circuit est <b>ouvert</b> ${src('circuitOuvert')} : le courant s'arrête <b>partout</b>, même loin de la coupure.</p>
<div data-hypothese="coupure"></div>
<p>Ensuite, essaie : choisis <b>🗑️ Enlever</b> et touche un fil, n'importe lequel. Puis remets-le avec <b>〰️ fil</b>.</p>
<button class="montre" data-action="couper">Montre-moi</button>
<p data-quand="hypothese-coupure" class="cache">Tout s'est arrêté : plus de petits points nulle part. Le courant ne peut pas « attendre » à la coupure : sans boucle complète, il ne coule pas du tout.</p>`,
      entree(app, livre) {
        const b = bac(app, livre, 'Coupe la boucle où tu veux', { outils: ['fil'], circuit: PLANS.simple }, (d, l) => { if (!allumees(d).length) l.signaler('eteint'); });
        const couper = () => { const f = b.trouver('fil').find((p) => p.de[1] === 2 && p.vers[1] === 2); if (f) b.charger(b.pieces.filter((p) => p !== f)); };
        hypotheseAvant(app, livre, { id: 'coupure', question: 'On coupe un fil <b>en bas</b>, loin de la lampe. La lampe…',
          rappel: 'Le courant fait tout le tour : du + de la pile, par la lampe, jusqu\'au −.',
          choix: [{ v: 'eteint', t: 's\'éteint tout de suite', icone: '⚫' }, { v: 'faible', t: 'brille un peu moins', icone: '🔅' }, { v: 'reste', t: 'reste allumée : la coupure est loin', icone: '💡' }],
          reponse: 'eteint', motResultat: 'Ce qui se passe',
          pourquoi: [
            { v: 'tour', t: 'Sans boucle complète, rien ne coule nulle part', juste: true },
            { v: 'loin', t: 'La coupure est loin de la lampe', retour: 'La distance ne compte pas : une boucle coupée n\'importe où, c\'est une boucle coupée partout.' },
          ],
          reveler: () => couper() });
      },
      actions: { couper(app) { app.hyp.montrer(); const f = app.bac.trouver('fil').find((p) => p.de[1] === 2 && p.vers[1] === 2); if (f) app.bac.charger(app.bac.pieces.filter((p) => p !== f)); } },
    },
    {
      chapitre: 'La boucle', titre: 'L\'interrupteur',
      texte: `<p>Un <b>interrupteur</b>, c'est un pont qu'on lève ou qu'on baisse : il ouvre ou ferme la boucle exprès.</p>
<p>Touche l'interrupteur (en bas) avec <b>✋ Toucher</b>.</p>
<button class="montre" data-action="basculer">Montre-moi</button>
<p data-quand="allume" class="cache">✅ Fermé : la lampe brille. Ouvert : elle s'éteint. C'est exactement ce qui se passe quand tu appuies sur l'interrupteur de ta chambre (mais là, c'est le courant de la maison : on ne l'ouvre jamais !).</p>
<p>Le robot aussi a un interrupteur : celui qui le met en marche. Ses capteurs et son petit cerveau électronique en ont d'autres, minuscules, qui s'ouvrent et se ferment des millions de fois par seconde.</p>`,
      entree(app, livre) {
        bac(app, livre, 'Ouvre et ferme l\'interrupteur', { outils: ['fil', 'interrupteur'], circuit: PLANS.interrupteur }, (d, l) => { if (allumees(d).length) l.signaler('allume'); });
        app.bac.outil('toucher');
      },
      actions: { basculer(app) { app.bac.toucherPiece(app.bac.trouver('interrupteur')[0].id); } },
    },
    {
      chapitre: 'Attention', titre: 'Le court-circuit',
      texte: `<p>Un fil, ça ne freine presque pas le courant. Une lampe, si : il faut forcer pour la traverser.</p>
<p>Et si on ajoute un fil <b>à côté</b> de la lampe, d'un bout à l'autre ?</p>
<div data-hypothese="court"></div>
<button class="montre" data-action="court">Montre-moi</button>
<div data-quand="court" class="cache"><p>Le courant prend le chemin <b>facile</b> : le fil. La lampe s'éteint, et un courant <b>énorme</b> sort de la pile ${src('courtCircuitCourant')}. C'est un <b>court-circuit</b> : un raccourci entre deux points qui devraient avoir des tensions différentes ${src('courtCircuit')}.</p>
${securite(`Dans la vraie vie, un court-circuit vide la pile très vite et la fait <b>chauffer</b>. Avec une batterie au lithium (téléphone, tablette), ça peut devenir dangereux : c'est un des risques que ces batteries surveillent ${src('lithiumChauffe')}. Si tu vois un court-circuit : on débranche tout de suite. On ne relie jamais les deux bouts d'une pile par un fil.`)}
<p>Enlève le fil du raccourci (🗑️) : tout redevient normal.</p></div>`,
      entree(app, livre) {
        const b = bac(app, livre, 'Un fil à côté de la lampe', { outils: ['fil'], circuit: [...PLANS.simple, { type: 'fil', de: [2, 0], vers: [2, 1] }, { type: 'fil', de: [2, 1], vers: [3, 1] }] }, (d, l) => { if (d.courtCircuit) l.signaler('court'); });
        hypotheseAvant(app, livre, { id: 'court', question: 'Quand le fil d\'à côté sera fermé, par où passera le courant ?',
          rappel: 'Un fil ne freine presque pas le courant. Une lampe, si.',
          choix: [{ v: 'lampe', t: 'Par la lampe, comme avant', icone: '💡' }, { v: 'moitie', t: 'Moitié par la lampe, moitié par le fil', icone: '½' }, { v: 'fil', t: 'Presque tout par le fil', icone: '〰️' }],
          reponse: 'fil', motResultat: 'Ce que montre le labo',
          pourquoi: [
            { v: 'facile', t: 'Le courant prend surtout le chemin qui freine le moins', juste: true },
            { v: 'lampe', t: 'Le courant va toujours vers la lampe', retour: 'Le courant ne « sait » pas où est la lampe : il passe là où ça freine le moins.' },
          ],
          reveler: () => { if (!b.bilan().courtCircuit) b.poser({ type: 'fil', de: [3, 1], vers: [3, 0] }); } });
      },
      actions: { court(app) { app.hyp.montrer(); if (!app.bac.bilan().courtCircuit) app.bac.poser({ type: 'fil', de: [3, 1], vers: [3, 0] }); } },
    },
    {
      chapitre: 'Deux lampes', titre: 'L\'une après l\'autre : en série',
      texte: `<p>Deux lampes <b>à la file</b>, sur le même chemin : on dit qu'elles sont <b>en série</b>.</p>
<p>Tout le courant traverse la première, puis la seconde : c'est le même courant dans les deux ${src('serieMemeCourant')}.</p>
<p>🤔 <b>Ton hypothèse</b> dans l'appli : brillent-elles autant qu'une lampe seule ?</p>
<div data-quand="parie" class="cache"><p>Elles brillent <b>moins</b> : la poussée de la pile doit traverser deux lampes au lieu d'une, chacune n'en reçoit que la moitié.</p>
<p>Et si tu enlèves une lampe (🗑️) ? <b>Les deux</b> s'éteignent : la boucle est coupée. Les vieilles guirlandes de Noël étaient faites comme ça : une ampoule cassée, et toute la guirlande s'éteignait !</p></div>
<button class="montre" data-action="enlever">Montre-moi : enlever une lampe</button>`,
      entree(app, livre) {
        const b = bac(app, livre, 'Deux lampes en série', { outils: ['fil', 'lampe'], circuit: PLANS.serie });
        const k = () => Math.round(b.bilan().pieces.find((p) => p.type === 'lampe').allume * 100);
        app.corps.append(pari('Comparées à une lampe seule, elles brillent…', [{ v: 'plus', t: 'plus fort' }, { v: 'pareil', t: 'pareil' }, { v: 'moins', t: 'moins fort' }], () => {
          livre.signaler('parie'); livre.reussir('serie');
        }, { livre, id: 'serie', reponse: 'moins', motResultat: 'Ce que mesure le labo',
          rappel: 'En série, tout le courant traverse la première lampe, puis la seconde.',
          pourquoi: [
            { v: 'partage', t: 'La poussée de la pile doit traverser deux lampes', juste: true },
            { v: 'meme', t: 'C\'est le même courant que pour une lampe seule', retour: 'C\'est le même courant dans les deux lampes, oui… mais deux lampes freinent plus qu\'une : ce courant est plus petit qu\'avec une lampe seule.' },
            { v: 'deux', t: 'Deux lampes, ça fait plus de lumière', retour: 'Plus de lampes, mais pas plus de poussée : la pile n\'en a pas davantage à donner.' },
          ],
          expliquer: () => `Chaque lampe brille à <b>${k()} %</b> de son éclat normal.` }));
      },
      actions: { enlever(app) { const l = app.bac.trouver('lampe')[0]; app.bac.charger(app.bac.pieces.filter((p) => p !== l)); } },
    },
    {
      chapitre: 'Deux lampes', titre: 'Chacune son chemin : en parallèle',
      texte: `<p>Maintenant, chaque lampe a <b>son propre chemin</b> entre les deux bouts de la pile : elles sont <b>en parallèle</b>.</p>
<p>Chacune reçoit toute la poussée de la pile ${src('paralleleMemeTension')}.</p>
<p>🤔 <b>Parie</b> : brillent-elles autant qu'une lampe seule ?</p>
<div data-quand="parie" class="cache"><p>Oui, <b>pareil</b> qu'une lampe seule ! Et si tu en enlèves une, l'autre <b>reste allumée</b> : son chemin à elle n'est pas coupé.</p>
<p>C'est comme ça que sont branchées les lampes d'une maison. Le prix à payer : la pile fournit deux fois plus de courant, elle s'use deux fois plus vite.</p></div>
<button class="montre" data-action="enlever">Montre-moi : enlever une lampe</button>`,
      entree(app, livre) {
        const b = bac(app, livre, 'Deux lampes en parallèle', { outils: ['fil', 'lampe'], circuit: PLANS.parallele });
        const k = () => Math.round(b.bilan().pieces.find((p) => p.type === 'lampe').allume * 100);
        app.corps.append(pari('Comparées à une lampe seule, elles brillent…', [{ v: 'plus', t: 'plus fort' }, { v: 'pareil', t: 'pareil' }, { v: 'moins', t: 'moins fort' }], () => {
          livre.signaler('parie'); livre.reussir('parallele');
        }, { livre, id: 'parallele', reponse: 'pareil', motResultat: 'Ce que mesure le labo',
          rappel: 'En parallèle, chaque lampe a son propre chemin entre les deux bouts de la pile.',
          pourquoi: [
            { v: 'toute', t: 'Chacune reçoit toute la poussée de la pile', juste: true },
            { v: 'partage', t: 'Elles se partagent la pile, donc moins fort', retour: 'Elles se partagent le <b>courant</b> de la pile (elle en donne deux fois plus), mais chacune reçoit <b>toute</b> la poussée.' },
          ],
          expliquer: () => `Chaque lampe brille à <b>${k()} %</b> de son éclat normal (presque tout : la pile perd un tout petit peu de sa poussée à l'intérieur).` }));
      },
      actions: { enlever(app) { const l = app.bac.trouver('lampe')[1]; app.bac.charger(app.bac.pieces.filter((p) => p !== l)); } },
    },
    {
      chapitre: 'Défis', titre: 'Le va-et-vient de l\'escalier',
      texte: `<p>En bas de l'escalier, tu allumes. En haut, tu éteins. Puis en haut tu rallumes, et en bas tu éteins ! Comment est-ce possible avec <b>une seule</b> lampe ?</p>
<p>Il faut deux <b>inverseurs</b> ${src('vaEtVient')} : un inverseur a trois pattes, et une petite lame qui relie la patte du milieu soit à la patte du haut, soit à celle du bas.</p>
<p>Les deux inverseurs sont reliés par <b>deux</b> fils. La lampe s'allume quand les deux lames sont du <b>même côté</b>.</p>
<div data-hypothese="inverseur"></div>
<p>Ensuite, touche un inverseur (✋), puis l'autre, plusieurs fois. Suis le chemin des petits points avec ton doigt.</p>
<button class="montre" data-action="basculer">Montre-moi</button>
<p data-quand="vaetvient" class="cache">✅ Chacun des deux inverseurs peut allumer <b>ou</b> éteindre, quel que soit l'état de l'autre. Bravo !</p>`,
      entree(app, livre) {
        let changements = 0, avant = null;
        const b = bac(app, livre, 'Le va-et-vient', { lignes: 4, outils: ['fil', 'inverseur'], circuit: PLANS.vaEtVient }, (d, l) => {
          const on = allumees(d).length > 0;
          if (avant !== null && on !== avant) { changements++; if (changements >= 3) { l.signaler('vaetvient'); l.reussir('va-et-vient'); } }
          avant = on;
        });
        app.bac.outil('toucher');
        const allumee = () => allumees(b.bilan()).length > 0;
        hypotheseAvant(app, livre, { id: 'inverseur', question: `La lampe est ${allumee() ? 'allumée' : 'éteinte'}. Si on touche <b>un seul</b> des deux inverseurs, la lampe…`,
          rappel: 'La lampe s\'allume quand les deux lames sont du <b>même côté</b>.',
          choix: [{ v: 'change', t: 'change : allumée ↔ éteinte', icone: '🔁' }, { v: 'rien', t: 'ne change pas : il faut toucher les deux', icone: '✋✋' }],
          reponse: 'change', motResultat: 'Ce qui se passe',
          pourquoi: [{ v: 'cote', t: 'Une lame qui bascule : les deux lames ne sont plus du même côté (ou le redeviennent)', juste: true }],
          reveler: (v, { restaure }) => { if (!restaure) b.toucherPiece(b.trouver('inverseur')[0].id); } });
      },
      actions: { basculer(app) { app.hyp.montrer(); const [a, b] = app.bac.trouver('inverseur'); app.bac.toucherPiece(a.id); app.plusTard(() => app.bac.toucherPiece(b.id), 900); app.plusTard(() => app.bac.toucherPiece(a.id), 1800); } },
    },
    {
      chapitre: 'Défis', titre: 'À toi de construire',
      texte: (livre) => `<p>Le plan de travail est vide. Toutes les pièces sont là. Quelques défis :</p>
<ol><li>${livre.reussites().defi1 ? '✔️ ' : ''}Allume une lampe avec une pile.</li>
<li>${livre.reussites().defi2 ? '✔️ ' : ''}Deux lampes allumées qui brillent fort (presque tout leur éclat).</li>
<li>${livre.reussites().defi3 ? '✔️ ' : ''}Une lampe, un interrupteur… et le moteur qui tourne en même temps.</li></ol>
<p>Astuce : touche une pile avec <b>🔄 Retourner</b> pour inverser ses bouts. Et si tu fais un court-circuit, l'appli te prévient.</p>
${modele(`Notre labo calcule les courants pour de vrai, avec les règles des électriciens. Mais la lampe et le moteur y sont des ${MOTS.modele}s simples : une vraie lampe change un peu quand elle chauffe, un vrai moteur qui tourne freine le courant. Voir ${LIENS.modeles}.`)}
<p>Pour aller plus loin, le grand ${LIENS.livre('labo-circuits', 'Labo des circuits')} t'attend, avec des LED, des résistances et le multimètre.</p>`,
      entree(app, livre) {
        bac(app, livre, 'Plan de travail libre', { colonnes: 6, lignes: 4, outils: ['fil', 'pile', 'lampe', 'interrupteur', 'moteur'] }, (d, l) => {
          const al = allumees(d), m = d.pieces.filter((p) => p.type === 'moteur' && p.allume > 0.3);
          if (d.courtCircuit) return;
          if (al.length >= 1 && !l.reussites().defi1) { l.reussir('defi1'); l.majTexte(); l.dire('✔️ Défi 1 réussi !', 'bon'); }
          if (al.filter((p) => p.allume > 0.8).length >= 2 && !l.reussites().defi2) { l.reussir('defi2'); l.majTexte(); l.dire('✔️ Défi 2 réussi : deux lampes qui brillent fort, c\'est du parallèle !', 'bon'); }
          if (al.length && m.length && d.pieces.some((p) => p.type === 'interrupteur' && p.ferme) && !l.reussites().defi3) { l.reussir('defi3'); l.majTexte(); l.dire('✔️ Défi 3 réussi !', 'bon'); }
        });
        app.bac.etat.reglages.pile = 'plate';
      },
    },
  ],
};
