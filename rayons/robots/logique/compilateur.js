// SPDX-License-Identifier: LGPL-3.0-or-later
// Un compilateur en tout petit (étape C du processeur labyrinthe, choix C-L73 à C-L76) : il traduit un programme écrit
// avec les blocs de l'atelier des labyrinthes (« pour chaque case », « si la pièce dit pile », « casser le mur… »,
// « poser la case courante sur la pile »…) en instructions du PROCESSEUR V2 (instructions2.js), puis en octets.
// Module pur (aucun document, aucun Blockly) : l'atelier, les livres et les tests s'en servent.
//
// Il lit le JSON de Blockly des blocs de l'atelier « Mon processeur fabrique des labyrinthes » (types « g_… ») ET celui
// de l'atelier à blocs des labyrinthes (mêmes noms sans « g_ » : il compile directement ses programmes officiels).
//
// COMMENT LA MACHINE VOIT LE LABYRINTHE (le « modèle » du compilateur) :
//   - le pion (la case courante) est le registre X : 0 = A1 … 24 = E5 ; la souris du dessin est sur la case X ;
//   - « visitée » = la marque de la case n'est pas 0 (MARQUER écrit 1) ; le compilateur compte les cases marquées (NBV) ;
//   - la pile du programme est la pile du processeur (EMPILER / DÉPILER), et le compilateur compte sa hauteur (PROF) ;
//   - la liste (le serpentin) est une rangée de 25 cases de la mémoire, et sa longueur (LONG) ;
//   - quelques cases de travail (AVANT : la case d'avant, D : une direction, CIBLE, SX : X gardé…) ;
//   - tout ça est rangé JUSTE APRÈS le programme ; la pile du processeur garde le haut de la mémoire.
// UN BLOC → QUELQUES INSTRUCTIONS : « pour chaque case » devient une boucle sur X (une case de compteur, « X ← K »,
// « K + 1 », « K = 25 ? ») ; « si » devient un test puis un saut ; les gros morceaux qui servent souvent (« un voisin
// non visité au hasard », « marquer ») deviennent des SOUS-PROGRAMMES, écrits une fois et appelés par APPELER / RETOUR.
//
//   compiler2(json) → { ok, erreurs: [{ id, phrase }], octets (256), lignes: [{ adresse, code, arg, nom, bloc, routine,
//                       com, etiquette }], parBloc: { idBloc: [adresses] }, variables: [{ nom, adresse, phrase }],
//                       instructions, taille (octets du programme), finDonnees, texte }
//   typeNu(type) ; BLOCS_COMPILES ; ROUTINES (le nom et la phrase de chaque sous-programme)
import { codeDe2, nom2 } from './instructions2.js';

export const TAILLE_LISTE = 25;
export const typeNu = (t) => String(t || '').replace(/^g_/, '');
const DIR = { nord: 0, est: 1, sud: 2, ouest: 3 };

/** Les cases de travail du compilateur, et ce qu'elles veulent dire */
export const VARIABLES = {
  NBV: 'le nombre de cases marquées', PROF: 'la hauteur de la pile (combien de cases posées)', LONG: 'la longueur de la liste', AVANT: 'la case d\'avant',
  TMP: 'une case de brouillon', SX: 'X gardé pendant un sous-programme', D: 'une direction (0 nord, 1 est, 2 sud, 3 ouest)', N: 'un compteur de directions',
  CIBLE: 'la case choisie', LISTE: 'la liste (25 cases)',
};
/** Les sous-programmes que le compilateur sait écrire */
export const ROUTINES = {
  marquer: 'marquer la case X (et compter les cases marquées)',
  'choisir-tout': 'choisir un voisin au hasard (pas le bord)',
  'choisir-nv': 'choisir au hasard un voisin non visité',
  'choisir-v': 'choisir au hasard un voisin visité',
  'choisir-pnv': 'choisir au hasard un voisin non visité, par un passage (sans mur)',
  'dir-avant': 'trouver la direction de la case d\'avant',
  liste: 'choisir au hasard une case de la liste',
  ajouter: 'ajouter la case X au bout de la liste',
  aller: 'le pion va dans la case de ACC (la case d\'avant retient X)',
};

/** Ce que sait traduire le compilateur (le reste : une erreur gentille) */
export const BLOCS_COMPILES = {
  quand_lancer: true, pour_chaque: ['toutes'], repeter: true, tant_que: true, si: true, si_sinon: true, sortir: true, arreter: true,
  aller: ['depart', 'nord', 'est', 'sud', 'ouest', 'voisin', 'voisin-non-visite', 'voisin-visite', 'passage-non-visite', 'haut-pile', 'liste', 'hasard', 'avant'],
  avancer: ['nord', 'est', 'sud', 'ouest', 'voisin', 'voisin-non-visite'],
  casser: ['nord', 'est', 'sud', 'ouest', 'avant', 'voisin', 'voisin-visite'],
  marquer: true, empiler: true, depiler: true, ajouter: ['courante'], vider: true, afficher: true,
};
const CONDITIONS_COMPILEES = new Set(['pile', 'face', 'bord-nord', 'bord-est', 'bord-sud', 'bord-ouest', 'pas-bord-nord', 'pas-bord-est', 'pas-bord-sud', 'pas-bord-ouest',
  'visitee', 'pas-visitee', 'voisins-non-visites', 'aucun-voisin-non-visite', 'voisins-visites', 'passages-non-visites', 'aucun-passage-non-visite',
  'pile-pas-vide', 'pile-vide', 'liste-pas-vide', 'liste-vide', 'reste-non-visitees', 'toutes-visitees', 'fromage', 'pas-fromage']);
const LIEU_ROUTINE = { voisin: 'choisir-tout', 'voisin-non-visite': 'choisir-nv', 'voisin-visite': 'choisir-v', 'passage-non-visite': 'choisir-pnv' };

export function compiler2(json) {
  const hauts = (json && json.blocks && json.blocks.blocks) || [];
  const depart = hauts.find((b) => typeNu(b.type) === 'quand_lancer');
  const erreurs = [];
  const prog = []; // { i (nom d'instruction), a (nombre | { v } | { e }), bloc, routine, com } ou { etiq }
  const vars = []; // les noms, dans l'ordre où ils servent
  const routines = new Set();
  let bloc = depart ? depart.id : null, routine = null, nEtiq = 0, nCompteurs = 0;
  const V = (nom) => { if (!vars.includes(nom)) vars.push(nom); return { v: nom }; };
  const E = (nom) => ({ e: nom });
  const nouvelle = (p) => `${p}${++nEtiq}`;
  const emit = (i, a = 0, com = '') => { prog.push({ i, a, bloc, routine, com }); };
  const etiq = (nom) => prog.push({ etiq: nom });
  const dire = (b, phrase) => erreurs.push({ id: b ? b.id : null, phrase });
  // de petits morceaux qui reviennent souvent
  const ch = (n, com) => emit('CHARGER LE NOMBRE', n, com);
  const appeler = (r, com) => { routines.add(r); emit('APPELER', E(`R:${r}`), com || ROUTINES[r]); };
  const allerACC = () => appeler('aller', 'le pion va dans la case de ACC');
  let choixFrais = null; // la question d'un « si » vient de chercher un voisin (C-L75 : on réutilise ce qu'elle a trouvé)
  let empile = false;
  // sauter vers L quand c'est FAUX ; on n'a que « si zéro » et « si retenue » : pour « si pas zéro », deux sauts
  const sauterSi = (drapeau, L) => {
    if (drapeau === 'Z') emit('SAUTER SI ZÉRO', E(L));
    else if (drapeau === 'R') emit('SAUTER SI RETENUE', E(L));
    else { const ok = nouvelle('ok'); emit(drapeau === 'NZ' ? 'SAUTER SI ZÉRO' : 'SAUTER SI RETENUE', E(ok), 'c\'est vrai : on continue'); emit('SAUTER', E(L), 'sinon, c\'est faux : on saute'); etiq(ok); }
  };

  let trouve = null; // la routine de recherche que la dernière question a appelée (si « vrai » veut dire « trouvé »)
  /** Le test d'une condition : émet les instructions, renvoie le drapeau qui veut dire FAUX (Z, NZ, R, NR) */
  function tester(cond, b) {
    trouve = null;
    if (!CONDITIONS_COMPILEES.has(cond)) { dire(b, `La condition « ${cond} » : ce petit compilateur ne sait pas encore la traduire.`); return 'Z'; }
    const bord = /^(pas-)?bord-(\w+)$/.exec(cond);
    if (bord) { ch(DIR[bord[2]], `direction ${bord[2]}`); emit('VOISIN', 0, 'la case voisine (255 = le bord)'); emit('AJOUTER LE NOMBRE', 1, '255 + 1 = 0 : zéro veut dire « au bord »'); return bord[1] ? 'Z' : 'NZ'; }
    switch (cond) {
      case 'pile': emit('HASARD', 1, 'la pièce : 1 = pile, 0 = face'); return 'Z';
      case 'face': emit('HASARD', 1, 'la pièce : 1 = pile, 0 = face'); return 'NZ';
      case 'visitee': emit('LIRE MARQUE', 0, 'la marque de la case X'); return 'Z';
      case 'pas-visitee': emit('LIRE MARQUE', 0, 'la marque de la case X'); return 'NZ';
      case 'voisins-non-visites': case 'aucun-voisin-non-visite': appeler('choisir-nv', 'y a-t-il un voisin non visité ?'); emit('AJOUTER LE NOMBRE', 1, '255 (aucun) + 1 = 0'); if (cond === 'voisins-non-visites') { trouve = 'choisir-nv'; return 'Z'; } return 'NZ';
      case 'voisins-visites': appeler('choisir-v', 'y a-t-il un voisin visité ?'); emit('AJOUTER LE NOMBRE', 1, '255 (aucun) + 1 = 0'); trouve = 'choisir-v'; return 'Z';
      case 'passages-non-visites': case 'aucun-passage-non-visite': appeler('choisir-pnv', 'un passage vers une case non visitée ?'); emit('AJOUTER LE NOMBRE', 1, '255 (aucun) + 1 = 0'); if (cond === 'passages-non-visites') { trouve = 'choisir-pnv'; return 'Z'; } return 'NZ';
      case 'pile-pas-vide': emit('CHARGER', V('PROF'), 'la hauteur de la pile'); return 'Z';
      case 'pile-vide': emit('CHARGER', V('PROF'), 'la hauteur de la pile'); return 'NZ';
      case 'liste-pas-vide': emit('CHARGER', V('LONG'), 'la longueur de la liste'); return 'Z';
      case 'liste-vide': emit('CHARGER', V('LONG'), 'la longueur de la liste'); return 'NZ';
      case 'reste-non-visitees': case 'toutes-visitees': emit('CHARGER', V('NBV'), 'les cases marquées'); emit('ENLEVER LE NOMBRE', 25, '25 − … = 0 : toutes marquées'); return cond === 'reste-non-visitees' ? 'Z' : 'NZ';
      case 'fromage': case 'pas-fromage': emit('X → ACC'); emit('ENLEVER LE NOMBRE', 24, 'le fromage est en E5 (24)'); return cond === 'fromage' ? 'NZ' : 'Z';
      default: return 'Z';
    }
  }

  function instructions(premier, boucles) {
    for (let b = premier; b; b = b.next && b.next.block) instruction(b, boucles);
  }
  const corps = (b, nom) => (b.inputs && b.inputs[nom] && b.inputs[nom].block) || null;
  const champ = (b, nom) => (b.fields ? b.fields[nom] : undefined);

  function instruction(b, boucles) {
    const frais = choixFrais;
    choixFrais = null;
    const avant = bloc;
    bloc = b.id || null;
    const t = typeNu(b.type);
    const permis = BLOCS_COMPILES[t];
    const valeur = { aller: 'LIEU', avancer: 'LIEU', casser: 'MUR', pour_chaque: 'SORTE', ajouter: 'QUOI' }[t];
    if (!permis) dire(b, `Le bloc « ${t.replace(/_/g, ' ')} » : ce petit compilateur ne sait pas encore le traduire en instructions.`);
    else if (Array.isArray(permis) && !permis.includes(champ(b, valeur))) dire(b, `« ${t.replace(/_/g, ' ')} ${champ(b, valeur)} » : ce petit compilateur ne sait pas encore traduire ce choix-là.`);
    else if (t === 'aller' && champ(b, 'FILTRE') && champ(b, 'FILTRE') !== 'tout') dire(b, 'Un tirage 🎲 avec un filtre : ce petit compilateur ne sait pas encore le traduire.');
    else if (t === 'pour_chaque' && String(champ(b, 'ENSEMBLE')).toUpperCase() === 'TRUE') dire(b, '« pour chaque case… en même temps » : un processeur ne fait qu\'une chose à la fois ! Décoche « en même temps ».');
    else traduire(t, b, boucles, frais);
    bloc = avant;
  }

  function traduire(t, b, boucles, frais) {
    switch (t) {
      case 'pour_chaque': {
        const K = V(`K${++nCompteurs}`), haut = nouvelle('chaque'), fin = nouvelle('fin');
        ch(0, 'pour chaque case : le compteur K part de 0'); emit('RANGER', K);
        etiq(haut); emit('CHARGER', K); emit('ACC → X', 0, 'le pion va dans la case K');
        instructions(corps(b, 'FAIRE'), [...boucles, fin]);
        bloc = b.id;
        emit('CHARGER', K, 'case suivante : K + 1'); emit('AJOUTER LE NOMBRE', 1); emit('RANGER', K);
        emit('ENLEVER LE NOMBRE', 25, 'K = 25 ? alors c\'est fini'); emit('SAUTER SI ZÉRO', E(fin)); emit('SAUTER', E(haut), 'sinon, on recommence');
        etiq(fin); return;
      }
      case 'repeter': {
        const R = V(`K${++nCompteurs}`), haut = nouvelle('rep'), fin = nouvelle('fin');
        ch(Math.max(0, Math.min(255, Math.round(+champ(b, 'N') || 0))), 'répéter : combien de fois'); emit('RANGER', R);
        etiq(haut); emit('CHARGER', R); emit('SAUTER SI ZÉRO', E(fin), 'plus de tour : fini'); emit('ENLEVER LE NOMBRE', 1); emit('RANGER', R, 'un tour de moins');
        instructions(corps(b, 'FAIRE'), [...boucles, fin]);
        bloc = b.id;
        emit('SAUTER', E(haut)); etiq(fin); return;
      }
      case 'tant_que': {
        const haut = nouvelle('tantque'), fin = nouvelle('fin');
        etiq(haut); sauterSi(tester(champ(b, 'COND'), b), fin);
        choixFrais = trouve;
        instructions(corps(b, 'FAIRE'), [...boucles, fin]);
        bloc = b.id;
        emit('SAUTER', E(haut), 'on revient à la question'); etiq(fin); return;
      }
      case 'si': {
        const fin = nouvelle('finsi');
        sauterSi(tester(champ(b, 'COND'), b), fin);
        choixFrais = trouve;
        instructions(corps(b, 'ALORS'), boucles);
        etiq(fin); return;
      }
      case 'si_sinon': {
        const sinon = nouvelle('sinon'), fin = nouvelle('finsi');
        const faux = tester(champ(b, 'COND'), b);
        if (faux === 'NZ' || faux === 'NR') {
          // « si pas zéro » n'existe pas : on écrit le « sinon » d'abord, et « si zéro » saute au « alors » (un saut de moins)
          const alors = nouvelle('alors');
          emit(faux === 'NZ' ? 'SAUTER SI ZÉRO' : 'SAUTER SI RETENUE', E(alors), 'c\'est vrai : au « alors »');
          instructions(corps(b, 'SINON'), boucles);
          bloc = b.id;
          emit('SAUTER', E(fin), 'fin du « sinon »');
          etiq(alors); instructions(corps(b, 'ALORS'), boucles);
          etiq(fin); return;
        }
        sauterSi(faux, sinon);
        choixFrais = trouve;
        instructions(corps(b, 'ALORS'), boucles);
        bloc = b.id;
        emit('SAUTER', E(fin), 'fin du « si » : on saute le « sinon »');
        etiq(sinon); instructions(corps(b, 'SINON'), boucles);
        etiq(fin); return;
      }
      case 'sortir': if (!boucles.length) dire(b, '« sortir de la boucle » n\'est dans aucune boucle.'); else emit('SAUTER', E(boucles[boucles.length - 1]), 'sortir de la boucle'); return;
      case 'arreter': emit('STOP'); return;
      case 'marquer': appeler('marquer'); return;
      case 'afficher': emit('X → ACC'); emit('AFFICHER', 0, 'afficher la case X'); return;
      case 'empiler': empile = true; emit('X → ACC'); emit('EMPILER', 0, 'la case X sur la pile'); emit('CHARGER', V('PROF')); emit('AJOUTER LE NOMBRE', 1); emit('RANGER', V('PROF'), 'une case de plus sur la pile'); return;
      case 'depiler': {
        const fin = nouvelle('vide');
        emit('CHARGER', V('PROF')); emit('SAUTER SI ZÉRO', E(fin), 'pile vide : rien à enlever');
        emit('DÉPILER'); emit('CHARGER', V('PROF')); emit('ENLEVER LE NOMBRE', 1); emit('RANGER', V('PROF'), 'une case de moins'); etiq(fin); return;
      }
      case 'ajouter': appeler('ajouter'); return;
      case 'vider': ch(0); emit('RANGER', V('LONG'), 'la liste est vide'); return;
      case 'casser': {
        const m = champ(b, 'MUR');
        if (m in DIR) { ch(DIR[m], `direction ${m}`); emit('CASSER'); return; }
        const fin = nouvelle('rien');
        if (m === 'avant') { appeler('dir-avant'); emit('AJOUTER LE NOMBRE', 1, '255 (pas voisine) + 1 = 0'); emit('SAUTER SI ZÉRO', E(fin)); emit('ENLEVER LE NOMBRE', 1); emit('CASSER', 0, 'vers la case d\'avant'); etiq(fin); return; }
        appeler(LIEU_ROUTINE[m]); emit('AJOUTER LE NOMBRE', 1, '255 (aucun) + 1 = 0'); emit('SAUTER SI ZÉRO', E(fin)); emit('CHARGER', V('D'), 'la direction choisie'); emit('CASSER'); etiq(fin); return;
      }
      case 'aller': case 'avancer': {
        const lieu = champ(b, 'LIEU'), fin = nouvelle('rien');
        const casse = t === 'avancer';
        if (lieu === 'depart') { ch(0, 'A1 = la case 0'); allerACC(); return; }
        if (lieu === 'hasard') { emit('HASARD', 24, 'une case de 0 à 24'); allerACC(); return; }
        if (lieu === 'avant') { emit('CHARGER', V('AVANT')); allerACC(); return; }
        if (lieu === 'haut-pile') { emit('CHARGER', V('PROF')); emit('SAUTER SI ZÉRO', E(fin), 'pile vide'); emit('DÉPILER', 0, 'regarder le haut de la pile…'); emit('EMPILER', 0, '… et le remettre'); allerACC(); etiq(fin); return; }
        if (lieu === 'liste') { appeler('liste'); emit('AJOUTER LE NOMBRE', 1); emit('SAUTER SI ZÉRO', E(fin), 'liste vide'); emit('ENLEVER LE NOMBRE', 1); allerACC(); etiq(fin); return; }
        if (lieu in DIR) {
          ch(DIR[lieu], `direction ${lieu}`); emit('VOISIN'); emit('AJOUTER LE NOMBRE', 1, '255 (le bord) + 1 = 0'); emit('SAUTER SI ZÉRO', E(fin), 'au bord : on ne bouge pas'); emit('ENLEVER LE NOMBRE', 1);
          if (casse) { emit('RANGER', V('CIBLE')); ch(DIR[lieu]); emit('CASSER', 0, '🔨 casser le mur'); emit('CHARGER', V('CIBLE')); }
        } else if (frais && frais === LIEU_ROUTINE[lieu]) {
          // la question juste avant vient de trouver ce voisin : CIBLE et D sont prêts (le compilateur est malin)
          if (casse) { emit('CHARGER', V('D'), 'la direction trouvée par la question'); emit('CASSER', 0, '🔨 casser le mur'); }
          emit('CHARGER', V('CIBLE'), 'la case trouvée par la question');
        } else {
          appeler(LIEU_ROUTINE[lieu]); emit('AJOUTER LE NOMBRE', 1, '255 (aucun) + 1 = 0'); emit('SAUTER SI ZÉRO', E(fin), 'personne : on ne bouge pas');
          if (casse) { emit('CHARGER', V('D'), 'la direction choisie'); emit('CASSER', 0, '🔨 casser le mur'); }
          emit('CHARGER', V('CIBLE'), 'la case choisie');
        }
        allerACC();
        if (casse) appeler('marquer');
        etiq(fin); return;
      }
      default: dire(b, `Le bloc « ${t} » : pas encore traduit.`);
    }
  }

  // les sous-programmes : écrits une seule fois, après le programme
  function ecrireRoutine(r) {
    bloc = null; routine = r;
    etiq(`R:${r}`);
    if (r === 'marquer') {
      const fin = nouvelle('deja');
      emit('LIRE MARQUE', 0, 'déjà marquée ?'); emit('ENLEVER LE NOMBRE', 1, 'marque ≥ 1 : retenue'); emit('SAUTER SI RETENUE', E(fin), 'oui : rien à faire');
      ch(1); emit('MARQUER', 0, 'la marque 1 = visitée'); emit('CHARGER', V('NBV')); emit('AJOUTER LE NOMBRE', 1); emit('RANGER', V('NBV'), 'une case marquée de plus');
      etiq(fin); emit('RETOUR');
    } else if (r.startsWith('choisir-')) {
      const sorte = r.slice(8), b2 = nouvelle('dir'), suivant = nouvelle('suivant'), rien = nouvelle('aucun');
      emit('X → ACC'); emit('RANGER', V('SX'), 'garder X'); emit('HASARD', 3, 'une direction de départ au hasard'); emit('RANGER', V('D')); ch(4); emit('RANGER', V('N'), '4 directions à essayer');
      etiq(b2); emit('CHARGER', V('SX')); emit('ACC → X'); emit('CHARGER', V('D')); emit('VOISIN', 0, 'la voisine dans la direction D');
      emit('AJOUTER LE NOMBRE', 1); emit('SAUTER SI ZÉRO', E(suivant), 'le bord : direction suivante'); emit('ENLEVER LE NOMBRE', 1); emit('RANGER', V('CIBLE'));
      if (sorte === 'pnv') { emit('CHARGER', V('D')); emit('MUR ?'); emit('ENLEVER LE NOMBRE', 1, 'un mur (1) : retenue'); emit('SAUTER SI RETENUE', E(suivant), 'un mur : direction suivante'); }
      if (sorte !== 'tout') {
        emit('CHARGER', V('CIBLE')); emit('ACC → X', 0, 'aller voir la voisine…'); emit('LIRE MARQUE', 0, '… sa marque');
        if (sorte === 'v') emit('SAUTER SI ZÉRO', E(suivant), 'pas visitée : direction suivante');
        else { emit('ENLEVER LE NOMBRE', 1); emit('SAUTER SI RETENUE', E(suivant), 'visitée : direction suivante'); }
      }
      emit('CHARGER', V('SX')); emit('ACC → X', 0, 'X revient'); emit('CHARGER', V('CIBLE'), 'trouvé : ACC = la case'); emit('RETOUR');
      etiq(suivant); emit('CHARGER', V('D')); emit('AJOUTER LE NOMBRE', 1); emit('RANGER', V('D'), 'direction suivante'); emit('CHARGER', V('N')); emit('ENLEVER LE NOMBRE', 1); emit('RANGER', V('N'));
      emit('SAUTER SI ZÉRO', E(rien), 'les 4 essayées'); emit('SAUTER', E(b2));
      etiq(rien); emit('CHARGER', V('SX')); emit('ACC → X'); ch(255, 'aucune : 255'); emit('RETOUR');
    } else if (r === 'dir-avant') {
      const b2 = nouvelle('dir'), trouve = nouvelle('trouve'), rien = nouvelle('aucun');
      ch(0); emit('RANGER', V('D'));
      etiq(b2); emit('CHARGER', V('D')); emit('VOISIN'); emit('SOUSTRAIRE', V('AVANT'), 'la voisine est-elle la case d\'avant ?'); emit('SAUTER SI ZÉRO', E(trouve));
      emit('CHARGER', V('D')); emit('AJOUTER LE NOMBRE', 1); emit('RANGER', V('D')); emit('ENLEVER LE NOMBRE', 4); emit('SAUTER SI ZÉRO', E(rien)); emit('SAUTER', E(b2));
      etiq(trouve); emit('CHARGER', V('D'), 'ACC = la direction'); emit('RETOUR');
      etiq(rien); ch(255, 'pas voisine : 255'); emit('RETOUR');
    } else if (r === 'liste') {
      const vide = nouvelle('vide'), petit = nouvelle('petit'), grand = nouvelle('grand'), pris = nouvelle('pris');
      emit('CHARGER', V('LONG')); emit('SAUTER SI ZÉRO', E(vide), 'liste vide');
      emit('X → ACC'); emit('RANGER', V('SX'), 'garder X');
      emit('CHARGER', V('LONG')); emit('ENLEVER LE NOMBRE', 9); emit('SAUTER SI RETENUE', E(grand), 'plus de 8 cases ?');
      etiq(petit); emit('HASARD', 7, 'un rang de 0 à 7…'); emit('SOUSTRAIRE', V('LONG')); emit('SAUTER SI RETENUE', E(petit), '… trop grand : on relance'); emit('ADDITIONNER', V('LONG')); emit('SAUTER', E(pris));
      etiq(grand); emit('HASARD', 31, 'un rang de 0 à 31…'); emit('SOUSTRAIRE', V('LONG')); emit('SAUTER SI RETENUE', E(grand), '… trop grand : on relance'); emit('ADDITIONNER', V('LONG'));
      etiq(pris); emit('ACC → X'); emit('CHARGER +X', V('LISTE'), 'la case de ce rang'); emit('RANGER', V('CIBLE')); emit('CHARGER', V('SX')); emit('ACC → X', 0, 'X revient'); emit('CHARGER', V('CIBLE')); emit('RETOUR');
      etiq(vide); ch(255); emit('RETOUR');
    } else if (r === 'aller') {
      emit('RANGER', V('TMP'), 'la nouvelle case'); emit('X → ACC'); emit('RANGER', V('AVANT'), 'la case d\'avant ← X'); emit('CHARGER', V('TMP')); emit('ACC → X', 0, 'X ← la nouvelle case'); emit('RETOUR');
    } else if (r === 'ajouter') {
      const plein = nouvelle('plein');
      emit('X → ACC'); emit('RANGER', V('SX'), 'garder X'); emit('CHARGER', V('LONG')); emit('ENLEVER LE NOMBRE', 25); emit('SAUTER SI RETENUE', E(plein), 'liste pleine');
      emit('CHARGER', V('LONG')); emit('ACC → X', 0, 'X = le bout de la liste'); emit('CHARGER', V('SX')); emit('RANGER +X', V('LISTE'), 'ranger la case au bout');
      emit('CHARGER', V('LONG')); emit('AJOUTER LE NOMBRE', 1); emit('RANGER', V('LONG'), 'la liste grandit');
      etiq(plein); emit('CHARGER', V('SX')); emit('ACC → X', 0, 'X revient'); emit('RETOUR');
    }
  }

  // ---------- le programme ----------
  if (!depart) dire(null, 'Il manque le bloc 🏁 « Quand je lance le programme » : c\'est sous lui que le programme commence.');
  else {
    bloc = depart.id;
    ch(0, 'le pion part de A1 (la case 0)'); emit('ACC → X');
    instructions(depart.next && depart.next.block, []);
    bloc = depart.id;
    emit('STOP', 0, 'fin du programme');
  }
  // (une routine peut en appeler une autre : on écrit jusqu'à ce qu'il n'en manque plus)
  const ecrites = new Set();
  for (let encore = true; encore;) {
    encore = false;
    for (const r of [...routines]) if (!ecrites.has(r)) { ecrites.add(r); ecrireRoutine(r); encore = true; }
  }

  // ---------- les adresses ----------
  const etiquettes = {};
  let adr = 0;
  for (const x of prog) { if (x.etiq) etiquettes[x.etiq] = adr; else adr += 2; }
  const taille = adr;
  const variables = [];
  const adrVar = {};
  for (const nom of vars) {
    adrVar[nom] = adr;
    variables.push({ nom, adresse: adr, phrase: VARIABLES[nom] || (/^K\d+$/.test(nom) ? 'un compteur de boucle' : nom) });
    adr += nom === 'LISTE' ? TAILLE_LISTE : 1;
  }
  const finDonnees = adr;
  // la pile : 25 cases si le programme empile des cases, plus les adresses de retour des sous-programmes
  const pile = (empile ? 25 : 0) + 4;
  if (finDonnees > 256 - pile) dire(null, `Ton programme est trop long : ${taille / 2} instructions (${taille} cases) et ${finDonnees - taille} cases de travail ; il ne reste pas ${pile} cases pour la pile (la mémoire a 256 cases).`);
  const octets = new Array(256).fill(0);
  const lignes = [];
  const parBloc = {};
  let a = 0;
  let enAttente = null;
  for (const x of prog) {
    if (x.etiq) { enAttente = enAttente ? `${enAttente}, ${x.etiq}` : x.etiq; continue; }
    const code = codeDe2(x.i);
    const arg = typeof x.a === 'number' ? x.a : x.a.v !== undefined ? adrVar[x.a.v] : etiquettes[x.a.e];
    if (a < 255) { octets[a] = code; octets[a + 1] = arg & 255; }
    const l = { adresse: a, code, arg: arg & 255, nom: nom2(code, arg & 255), bloc: x.bloc, routine: x.routine, com: x.com || '', etiquette: enAttente };
    if (x.a && x.a.v) l.variable = x.a.v;
    if (x.a && x.a.e) l.vers = x.a.e;
    enAttente = null;
    lignes.push(l);
    if (x.bloc) (parBloc[x.bloc] = parBloc[x.bloc] || []).push(a);
    a += 2;
  }
  const texte = lignes.map((l) => `${l.etiquette ? `${l.etiquette.replace(/R:/g, 'sous-programme ')} :\n` : ''}${String(l.adresse).padStart(3)}  ${l.nom}${l.variable ? ` (${l.variable})` : ''}${l.com ? `   ; ${l.com}` : ''}`);
  return { ok: !erreurs.length, erreurs, octets, lignes, parBloc, variables, instructions: lignes.length, taille, finDonnees, pile, texte, routines: [...ecrites] };
}
