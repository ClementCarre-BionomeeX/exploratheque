// Atelier à blocs : programmer ses propres méthodes de labyrinthes avec des blocs (Blockly).
// L'atelier est dans ../blocs/ (blocs, interprète, programmes des méthodes).
// livre.html?l=labyrinthes/atelier-blocs&programme=<id> ouvre le programme officiel d'une méthode.

import { creerAtelierBlocs } from '../blocs/atelier.js';
import { X, programme } from '../blocs/ecrire.js';
import { PROGRAMMES, lireProgramme, programmeExiste } from '../blocs/programmes/index.js';
import { lancer, compterInstructions, chapeaux } from '../blocs/interprete.js';
import { analyser, nomCase } from '../boite/modele.js';

const {
  pourChaque, cases, aller, cette, casserDir, courante, repeter, caseHasard, marquer, depart, avancer, voisine,
  hasard, voisins, tantQue, non, vide, siSinon, piece, colorierNouvelle, empiler, pile, hautPile, depiler,
  toutesVisitees, retenir, boite, casser,
} = X;

// ---------- Les petits programmes des « Montre-moi » ----------
const PETITS = {
  couloirs: { titre: 'Les couloirs', taille: [5, 5], prog: () => programme([
    pourChaque(cases('toutes'), [aller(cette()), casserDir('est', courante())]),
  ]) },
  sauts: { titre: 'Des sauts au hasard', taille: [5, 5], prog: () => programme([
    repeter(8, [aller(caseHasard()), marquer(courante())]),
  ]) },
  equerre: { titre: 'Une équerre', taille: [5, 5], prog: () => programme([
    aller(depart()), marquer(courante()),
    repeter(4, [avancer(voisine('est', courante()))]),
    repeter(4, [avancer(voisine('sud', courante()))]),
  ]) },
  serpent: { titre: 'Le serpent au hasard', taille: [5, 5], prog: () => programme([
    aller(depart()), marquer(courante()),
    repeter(12, [avancer(hasard(voisins('non-visites', courante())))]),
  ]) },
  coince: { titre: 'Jusqu\'à être coincé', taille: [6, 6], prog: () => programme([
    aller(depart()), marquer(courante()),
    tantQue(non(vide(voisins('non-visites', courante()))), [avancer(hasard(voisins('non-visites', courante())))]),
  ]) },
  confettis: { titre: 'Les confettis', taille: [6, 6], prog: () => programme([
    pourChaque(cases('toutes'), [siSinon(piece(), [colorierNouvelle(cette())], [marquer(cette())])]),
  ]) },
  fil: { titre: 'Aller et retour avec la pile', taille: [6, 6], prog: () => programme([
    aller(depart()), marquer(courante()), empiler(courante()),
    tantQue(non(vide(voisins('non-visites', courante()))), [avancer(hasard(voisins('non-visites', courante()))), empiler(courante())]),
    tantQue(non(vide(pile())), [aller(hautPile()), depiler()]),
  ]) },
  rond: { titre: 'Un programme qui tourne en rond', taille: [5, 5], prog: () => programme([
    tantQue(non(toutesVisitees()), [aller(depart())]),
  ]) },
  // Défi 3 : la promenade au hasard… qui casse même quand la case est déjà visitée
  boucles: { titre: 'Programme à réparer', taille: [5, 5], prog: () => programme([
    aller(depart()), marquer(courante()),
    tantQue(non(toutesVisitees()), [
      retenir('suivante', hasard(voisins('tous', courante()))),
      casser(courante(), boite('suivante')),
      marquer(boite('suivante')),
      aller(boite('suivante')),
    ]),
  ]) },
};

function chargerPetit(app, livre, cle, lire = true) {
  const p = PETITS[cle];
  app.atelier.charger(p.prog(), { colonnes: p.taille[0], lignes: p.taille[1] });
  if (lire) { app.atelier.vitesse(Math.min(Number(livre.lire('vitesse', 3)) || 3, 4)); app.atelier.lecture(); }
}

// ---------- Les vérifications des défis ----------
const GRAINES = [3, 17, 42, 101, 2024];

/** Lance le programme de l'espace plusieurs fois (hasards différents). Renvoie le premier essai raté, ou null. */
function essayer(app, { ouest = false } = {}) {
  const json = app.atelier.lire();
  const c = Math.max(4, app.atelier.colonnes); const l = Math.max(4, app.atelier.lignes);
  for (const g of GRAINES) {
    const r = lancer(json, c, l, g);
    const a = analyser(r.plateau.lab);
    if (r.fin !== 'fini' || !a.parfait || (ouest && r.ouest.length)) return { r, a, c, l };
  }
  return null;
}

function raconterEchec(app, livre, rate, extra = '') {
  const { r, a, c, l } = rate;
  const lab = r.plateau.lab;
  const cases = {};
  for (const k of a.nonAtteintes) cases[k] = 'loin';
  for (const k of a.casesBoucle) cases[k] = 'boucle';
  let pourquoi;
  if (r.fin === 'sans-depart') pourquoi = 'Il manque le bloc <b>🏁 Quand je lance le programme</b>.';
  else if (r.fin !== 'fini') pourquoi = 'Le programme ne s\'arrête pas (il tourne en rond) : regarde tes boucles « tant que ».';
  else if (!a.relie) pourquoi = `Le labyrinthe n'est pas tout relié : ${a.nonAtteintes.length} case${a.nonAtteintes.length > 1 ? 's' : ''} (en violet) ne ${a.nonAtteintes.length > 1 ? 'peuvent' : 'peut'} pas être atteinte${a.nonAtteintes.length > 1 ? 's' : ''} depuis A1.`;
  else if (a.boucle) pourquoi = `Le labyrinthe a ${a.nbBoucles > 1 ? `${a.nbBoucles} boucles` : 'une boucle'} (cases en rouge).`;
  else pourquoi = extra;
  const decor = { cases, pion: false };
  if (r.ouest && r.ouest.length && a.parfait && r.fin === 'fini') {
    const [de, vers] = r.ouest[0];
    decor.fleches = [[de, vers]]; decor.cases = { [vers]: 'erreur' };
    pourquoi = `Le pion a fait un pas vers l'ouest : de <b>${nomCase(lab, de)}</b> à <b>${nomCase(lab, vers)}</b> (flèche).`;
  }
  app.atelier.montrer(r.plateau, decor);
  livre.dire(`Pas encore ! J'ai essayé ton programme sur une grille ${c} × ${l}, avec plusieurs hasards différents.<br>${pourquoi}`, 'erreur');
}

function verifierDefi(app, livre, cle) {
  const json = app.atelier.lire();
  if (!chapeaux(json).length) { livre.dire('Il manque le bloc <b>🏁 Quand je lance le programme</b>.', 'attention'); return false; }
  if (cle === 'cinq') {
    const n = compterInstructions(json);
    if (n > 5) { livre.dire(`Ton programme a <b>${n} blocs-instructions</b>. Il en faut 5 au plus. (Les blocs ronds ou pointus qu'on emboîte <i>dedans</i> ne comptent pas.)`, 'erreur'); return false; }
  }
  const rate = essayer(app, { ouest: cle === 'ouest' });
  if (rate) { raconterEchec(app, livre, rate); return false; }
  const n = compterInstructions(json);
  const bravo = {
    ouest: 'Bravo ! Le pion n\'a <b>jamais</b> fait un pas vers l\'ouest, et tous les labyrinthes sont parfaits.',
    cinq: `Bravo ! Avec seulement <b>${n} bloc${n > 1 ? 's' : ''}-instruction${n > 1 ? 's' : ''}</b>, ton programme fait des labyrinthes parfaits.`,
    boucles: 'Bravo, programme réparé ! Plus aucune boucle : tous les labyrinthes sont parfaits.',
  }[cle];
  livre.dire(`${bravo}<br>J'ai essayé ${GRAINES.length} fois, avec des hasards différents.`, 'bon');
  livre.reussir(`defi-${cle}`);
  livre.signaler(`defi-${cle}`);
  app.atelier.recommencer(false);
  return true;
}

const verifier = (cle) => (app, livre) => verifierDefi(app, livre, cle);
const montre = (action, texte = 'Montre-moi', extra = '') => `<button class="montre" data-action="${action}"${extra}>${texte}</button>`;
const reussi = (livre, cle) => (livre.reussites()[`defi-${cle}`] ? '<p class="encadre">✅ Défi déjà réussi !</p>' : '');

export default {
  titre: 'Atelier à blocs',
  sousTitre: 'programme tes propres méthodes',
  async monter(zone, livre) {
    const atelier = await creerAtelierBlocs({ livre, sauvegarde: 'programme' });
    zone.append(atelier.el);
    atelier.demarrerEspace();
    const app = { atelier, annonce: null };
    const id = livre.params.get('programme');
    const sauve = livre.lire('programme', null);
    if (id && programmeExiste(id)) {
      const p = await lireProgramme(id);
      atelier.charger(p.blocs, { colonnes: p.colonnes, lignes: p.lignes });
      app.annonce = `Voici <b>${p.titre}</b> écrit en blocs. ${p.explication}<br>Appuie sur <b>▶ Lecture</b> pour le regarder construire, ou sur <b>⏭ Pas à pas</b>.`;
    } else if (sauve && sauve.json && chapeaux(sauve.json).length) {
      atelier.charger(sauve.json, { colonnes: sauve.colonnes, lignes: sauve.lignes }, { garderAvant: false });
      if (id) app.annonce = 'Je ne connais pas ce programme. Voici ton programme à toi.';
    } else {
      atelier.charger(PETITS.couloirs.prog(), { colonnes: 5, lignes: 5 }, { garderAvant: false });
    }
    return app;
  },
  actions: {
    couloirs: (app, livre) => chargerPetit(app, livre, 'couloirs'),
    methode: async (app, livre, d) => {
      const p = await lireProgramme(d.id);
      if (!p) return;
      app.atelier.charger(p.blocs, { colonnes: p.colonnes, lignes: p.lignes });
      livre.dire(`<b>${p.titre}</b> : ${p.explication}<br>Appuie sur <b>▶ Lecture</b> ou <b>⏭ Pas à pas</b>.`);
    },
  },
  pages: [
    {
      chapitre: 'Les blocs', titre: 'Un programme, c\'est une recette',
      texte: `<p>Dans les autres livres, c'est <b>toi</b> qui fabriques le labyrinthe en suivant une méthode. Ici, tu écris la méthode avec des <b>blocs</b>, et c'est l'ordinateur qui la suit… <b>exactement</b>, sans jamais se tromper ni rien deviner.</p>
        <p>Un programme commence toujours par le bloc <b>🏁 Quand je lance le programme</b>. Les blocs accrochés dessous sont faits <b>l'un après l'autre</b>, de haut en bas.</p>
        <p>Pour prendre un bloc, touche une couleur dans le menu à gauche des blocs, puis fais glisser le bloc. Pour en jeter un, fais-le glisser sur la poubelle.</p>
        <p>${montre('couloirs')} Ce programme passe dans chaque case et casse le mur de l'est. Est-ce que ça fait un labyrinthe parfait ?</p>`,
    },
    {
      chapitre: 'Les blocs', titre: 'Les cases',
      texte: `<p>Les blocs verts (<b>Cases</b>) désignent une case. Ils sont ronds : on les emboîte <i>dans</i> d'autres blocs.</p>
        <ul>
          <li><b>case de départ</b> : A1, en haut à gauche.</li>
          <li><b>case courante</b> : là où est le pion bleu.</li>
          <li><b>🎲 case au hasard</b> : n'importe laquelle, tirée au sort.</li>
          <li><b>la case au nord de…</b> : une voisine. Au bord, il n'y en a pas : ça donne <i>rien</i>.</li>
          <li><b>voisins non visités de…</b> : une <i>liste</i> de cases (aussi : visités, d'une autre couleur…).</li>
        </ul>
        <p>${montre('sauts')} Huit sauts au hasard : le pion va dans une case au hasard et la marque.</p>`,
      actions: { sauts: (app, livre) => chargerPetit(app, livre, 'sauts') },
    },
    {
      chapitre: 'Les blocs', titre: 'Les actions',
      texte: `<p>Les blocs orange (<b>Actions</b>) changent le plateau :</p>
        <ul>
          <li><b>aller en</b> (déplacer le pion), <b>marquer</b> (case grise « visitée ») ;</li>
          <li><b>casser le mur entre</b> deux cases, ou <b>casser le mur de l'est de</b> une case ;</li>
          <li><b>avancer vers… en cassant le mur</b> : casser + aller + marquer, trois blocs en un ;</li>
          <li><b>colorier</b>, <b>numéroter</b>, et même <b>poser un mur</b>.</li>
        </ul>
        <p>Le bloc <b>répéter 4 fois</b> (marron, dans <b>Contrôle</b>) fait 4 fois ce qu'il y a dedans.</p>
        <p>${montre('equerre')} Une équerre : 4 pas vers l'est, puis 4 pas vers le sud.</p>
        <div class="encadre">Essaie <b>⏭ Pas à pas</b> : à chaque appui, un seul bloc est fait, et il s'allume en jaune. La bulle dit ce qu'il a fait.</div>`,
      actions: { equerre: (app, livre) => chargerPetit(app, livre, 'equerre') },
    },
    {
      chapitre: 'Les blocs', titre: 'Le hasard',
      texte: `<p>Les blocs violets (<b>Hasard</b>) tirent au sort :</p>
        <ul>
          <li><b>🎲 prendre au hasard dans</b> une liste : une case de la liste (rien si elle est vide) ;</li>
          <li><b>🪙 la pièce dit pile</b> : vrai une fois sur deux ;</li>
          <li><b>🎲 un nombre au hasard entre… et…</b></li>
        </ul>
        <p>${montre('serpent')} Le serpent : 12 fois, il avance vers un voisin <b>non visité</b> pris au hasard. Relance-le plusieurs fois : il ne fait jamais le même chemin. Parfois il est coincé avant la fin : « prendre au hasard » dans une liste vide donne <i>rien</i>, et avancer vers rien… ne fait rien !</p>`,
      actions: { serpent: (app, livre) => chargerPetit(app, livre, 'serpent') },
    },
    {
      chapitre: 'Les blocs', titre: 'Si, tant que, pour chaque',
      texte: `<p>Les blocs marron (<b>Contrôle</b>) décident de ce qu'on fait :</p>
        <ul>
          <li><b>répéter 10 fois</b> : un nombre de tours connu d'avance ;</li>
          <li><b>tant que</b> <i>condition</i> : on refait tant que c'est vrai ;</li>
          <li><b>si</b> <i>condition</i> <b>alors… sinon…</b> : l'un ou l'autre ;</li>
          <li><b>pour chaque case de</b> <i>liste</i> : une fois par case ; dedans, <b>cette case</b> est la case du tour.</li>
        </ul>
        <p>Les conditions sont les blocs bleus pointus (<b>Conditions</b>) : <i>est visitée</i>, <i>est vide</i>, <i>et</i>, <i>ou</i>, <i>pas</i>…</p>
        <p>${montre('coince')} Le serpent continue <b>tant que</b> la liste des voisins non visités n'est pas vide.</p>
        <p>${montre('confettis')} Pour chaque case : <b>si</b> la pièce dit pile, une nouvelle couleur, <b>sinon</b> on la marque.</p>`,
      actions: { coince: (app, livre) => chargerPetit(app, livre, 'coince'), confettis: (app, livre) => chargerPetit(app, livre, 'confettis') },
    },
    {
      chapitre: 'Les blocs', titre: 'La mémoire : pile, liste, boîtes',
      texte: `<p>Les blocs roses (<b>Mémoire</b>) retiennent des cases :</p>
        <ul>
          <li>la <b>pile</b> : on pose une case <b>en haut</b>, on enlève <b>le haut</b> (comme une pile d'assiettes) ;</li>
          <li>la <b>liste</b> : on ajoute, on retire, on prend au hasard dedans ;</li>
          <li>les <b>📦 boîtes</b> : « retenir… dans 📦 suivante » range une case (ou un nombre) sous un nom. Touche <b>📦 Créer une boîte</b> pour en inventer une.</li>
        </ul>
        <p>${montre('fil')} Le serpent pose chaque case sur la pile (le fil rose). Quand il est coincé, il revient en arrière en enlevant le haut de la pile, jusqu'à ce qu'elle soit vide.</p>`,
      actions: { fil: (app, livre) => chargerPetit(app, livre, 'fil') },
    },
    {
      chapitre: 'Les blocs', titre: 'Lecture, vitesse et juge',
      texte: `<p><b>▶ Lecture</b> fait tout le programme tout seul, à la vitesse du curseur (de 🐢 à 🚀). <b>⏸ Pause</b> l'arrête, <b>⏭ Pas à pas</b> avance d'un seul bloc. <b>⏹ Recommencer</b> remet le plateau à zéro. Tu peux choisir la taille de la grille.</p>
        <p>Quand le programme est fini, le <b>juge</b> regarde le labyrinthe, comme dans l'atelier libre : tout est relié ? pas de boucle ? Les cases qu'on ne peut pas atteindre depuis A1 deviennent violettes, les boucles rouges.</p>
        <p>Et si un programme ne s'arrête jamais ? ${montre('rond')} Ce programme attend que toutes les cases soient visitées… mais il ne marque rien ! Au bout d'un moment, je l'arrête gentiment.</p>`,
      actions: { rond: (app, livre) => { chargerPetit(app, livre, 'rond', false); app.atelier.vitesse(6); app.atelier.lecture(); } },
    },
    {
      chapitre: 'Les méthodes', titre: 'Les méthodes en blocs',
      texte: () => `<p>Chaque méthode des autres livres peut s'écrire en blocs. Touche une méthode pour voir son programme, puis lance-le. Ensuite, <b>modifie-le</b> : que se passe-t-il si tu enlèves un bloc ? si tu changes « non visités » en « tous » ?</p>
        <div class="ab-liste-methodes">${PROGRAMMES.map((p) => montre('methode', p.titre, ` data-id="${p.id}"`)).join(' ')}</div>
        <p class="encadre">Ligne par ligne (Eller) et la division sont les plus longs : ils utilisent des couleurs, des boîtes et des nombres. La division commence par casser <b>tous</b> les murs, puis elle <b>pose</b> des murs.</p>
        <p>Dans chaque livre de méthode, le bouton <b>🧩 Voir en blocs</b> ouvre directement son programme ici.</p>`,
    },
    {
      chapitre: 'Défis', titre: 'Défi 1 : jamais vers l\'ouest',
      texte: (livre) => `<p>Écris un programme qui fabrique un labyrinthe <b>parfait</b>, mais où le pion ne fait <b>jamais un pas vers l'ouest</b> (vers la case juste à sa gauche, ou plus loin à gauche dans la même ligne). Sauter à la ligne d'en dessous est permis.</p>
        <p>Je vais l'essayer ${GRAINES.length} fois avec des hasards différents.</p>
        <p class="encadre">Indice : quelle méthode avance toujours en lisant, de gauche à droite ?</p>
        ${montre('verifierOuest', '✔ Vérifie mon programme')}
        ${reussi(livre, 'ouest')}`,
      actions: { verifierOuest: verifier('ouest') },
    },
    {
      chapitre: 'Défis', titre: 'Défi 2 : 5 blocs au plus',
      texte: (livre) => `<p>Écris un programme qui fait <b>toujours</b> un labyrinthe parfait avec <b>5 blocs-instructions au plus</b> (sans compter 🏁).</p>
        <p>Les blocs-instructions sont ceux qui s'empilent (aller, casser, répéter, tant que, si…). Les blocs qu'on emboîte <i>dedans</i> (cases, conditions, hasard, nombres) ne comptent pas.</p>
        <p class="encadre">Indice : le bloc « avancer vers… en cassant le mur » fait trois choses à la fois. Et « aller en » peut sauter n'importe où, même dans une case déjà visitée…</p>
        ${montre('verifierCinq', '✔ Vérifie mon programme')}
        ${reussi(livre, 'cinq')}`,
      actions: { verifierCinq: verifier('cinq') },
    },
    {
      chapitre: 'Défis', titre: 'Défi 3 : répare ce programme',
      texte: (livre) => `<p>Ce programme est la promenade au hasard… mais il fait des <b>boucles</b> ! ${montre('chargerBoucles', 'Montre-moi le programme')}</p>
        <p>Regarde-le tourner, trouve pourquoi il fait des boucles, et répare-le. Il doit faire un labyrinthe parfait <b>à chaque fois</b>.</p>
        <p class="encadre">Indice : rappelle-toi la garantie. On ne casse un mur que vers une case… ?</p>
        ${montre('verifierBoucles', '✔ Vérifie mon programme')}
        ${reussi(livre, 'boucles')}`,
      actions: {
        chargerBoucles: (app, livre) => chargerPetit(app, livre, 'boucles'),
        verifierBoucles: verifier('boucles'),
      },
    },
  ].map((pg) => ({
    ...pg,
    entree(app, livre) { annoncer(app, livre); },
    sortie(app) { app.atelier.quitter(); },
  })),
};

/** Le message « Voici le programme de… » (après « Voir en blocs ») : dit une seule fois, sur la première page ouverte */
function annoncer(app, livre) {
  if (app && app.annonce) { livre.dire(app.annonce); app.annonce = null; }
}

