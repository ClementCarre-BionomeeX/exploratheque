// SPDX-License-Identifier: LGPL-3.0-or-later
// L'atelier à blocs : l'espace Blockly + le plateau + les commandes (Lecture, Pas à pas, vitesse, taille).
//
//   const a = await creerAtelierBlocs({ livre, sauvegarde: 'programme' });
//   zone.append(a.el);  a.demarrerEspace();        // (Blockly a besoin d'être dans la page)
//   a.charger(json, { colonnes, lignes })           // un programme (JSON de Blockly) ; garde l'ancien pour « ↩ »
//   a.lire()                                        // le programme de l'espace
//   a.oublierAvant()                                // « ↩ Programme d'avant » grisé (en quittant une page du livre)
//   a.lecture(), a.pas(), a.pause(), a.recommencer(), a.vitesse(k)   (k de 1 à 6)
//   a.taille(c, l), a.graine = 12 (hasard fixé, sinon un nouveau à chaque lancement)
//   a.montrer(plateau, decor)                       // montrer un plateau (vérifications des défis)
//   a.compteur                                      // { tirages, utiles } : les tirages 🎲 et ceux qui ont mené à un mur cassé
//   a.toutLeBloc()                                  // dans une boucle « en même temps » : saute les sous-étapes, jusqu'au « tout d'un coup »
// À la fin : le même juge que l'atelier libre (jugerLibre) ; livre.signaler('programme-fini', verdict).

import { el } from '../../../commun/outils.js';
import { nomCase } from '../boite/modele.js';
import { creerEtabli } from '../boite/etabli.js';
import { jugerLibre } from '../boite/juge.js';
import { hasardGraine } from '../../../commun/outils.js';
import { chargerBlockly, creerEspace, lireEspace, chargerEspace, allumer, ajuster } from './espace.js';
import { executer, plateauDepart, chapeaux, MAX_ETAPES, MAX_SANS_CHANGEMENT } from './interprete.js';
import { codeMachine } from './code-machine.js';

const DELAIS = [1000, 550, 260, 110, 35, 0];       // vitesse 1 (tortue) … 6 (fusée)
const NOMS_VITESSE = ['très lent', 'lent', 'moyen', 'rapide', 'très rapide', 'fusée'];
const TAILLES = [[3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [10, 10], [12, 8]];

export async function creerAtelierBlocs({ livre, sauvegarde = 'programme', enregistrer = null } = {}) {
  await chargerBlockly();
  let colonnes = 6; let lignes = 6;
  let ws = null;
  let plateau = plateauDepart(colonnes, lignes);
  let gen = null;          // le programme en cours (générateur), ou null
  let etat = 'pret';       // pret | pause | lecture | fini
  let etapes = 0; let calme = 0;
  let minuteur = null; let image = null;
  let dernier = null;      // dernier évènement (pour les surbrillances)
  let compte = { tirages: 0, utiles: 0 }; // les tirages 🎲 du lancement en cours
  let vitesse = Number(livre?.lire('vitesse', 3)) || 3;
  let precedent = null;    // le programme d'avant (« ↩ »)
  let charge = false;      // on est en train de charger : ignorer les changements

  // ----- Le plateau -----
  const etabli = creerEtabli({ titre: '', pile: { titre: 'La pile' }, liste: { titre: 'La liste' }, compteur: true });
  etabli.el.classList.add('ab-etabli');

  // ----- Les commandes -----
  const btnLecture = el('button', { class: 'vert ab-lecture', onclick: () => (etat === 'lecture' ? a.pause() : a.lecture()) }, '▶ Lecture');
  const btnPas = el('button', { class: 'principal ab-pas', onclick: () => a.pas() }, '⏭ Pas à pas');
  const btnBloc = el('button', { class: 'principal ab-tout-bloc', hidden: true, title: 'Sauter les sous-étapes : tout change d\'un seul coup', onclick: () => a.toutLeBloc() }, '⏭ tout le bloc');
  const btnZero = el('button', { class: 'ab-zero', title: 'Remettre le plateau à zéro', onclick: () => a.recommencer() }, '⏹ Recommencer');
  const curseur = el('input', { type: 'range', min: 1, max: 6, step: 1, value: vitesse, 'aria-label': 'Vitesse', class: 'ab-vitesse',
    oninput: (e) => a.vitesse(Number(e.target.value)) });
  const nomVitesse = el('span', { class: 'etiquette ab-nom-vitesse' });
  const choixTaille = el('select', { 'aria-label': 'Taille de la grille', class: 'ab-taille', onchange: (e) => { const [c, l] = e.target.value.split('x').map(Number); a.taille(c, l); } },
    ...TAILLES.map(([c, l]) => el('option', { value: `${c}x${l}` }, `Grille ${c} × ${l}`)));
  // « Voir en code machine » : le même programme, traduit par le petit compilateur du processeur v2 (rayon Robots)
  const btnCode = el('button', { class: 'petit ab-code-machine', title: 'Traduire ce programme en instructions du processeur v2 (rayon Robots)', onclick: () => codeMachine(a.lire(), { colonnes, lignes, livre, zone: zoneCode }) }, '⚙️ Voir en code machine');
  const zoneCode = el('div', { class: 'ab-zone-code' });
  const btnAvant = el('button', { class: 'petit ab-avant', disabled: true, title: 'Remettre le programme qu\'il y avait avant', onclick: () => { if (precedent) a.charger(precedent.json, precedent.taille, { garderAvant: false }); } }, '↩ Programme d\'avant');
  const commandes = el('div', { class: 'ab-commandes' },
    el('div', { class: 'rangee' }, btnLecture, btnPas, btnBloc, btnZero),
    el('label', { class: 'ab-reglage' }, '🐢', curseur, '🚀', nomVitesse),
    el('div', { class: 'rangee' }, choixTaille, btnAvant, btnCode), zoneCode);
  const zoneBlocs = el('div', { class: 'ab-blocs' });
  const racine = el('div', { class: 'atelier-blocs', 'data-etat': 'pret' },
    commandes,
    el('div', { class: 'ab-corps' }, zoneBlocs, el('div', { class: 'ab-plateau' }, etabli.el)));

  function majBoutons() {
    racine.dataset.etat = etat;
    btnLecture.textContent = etat === 'lecture' ? '⏸ Pause' : etat === 'pause' ? '▶ Continuer' : '▶ Lecture';
    btnPas.disabled = etat === 'lecture';
    nomVitesse.textContent = NOMS_VITESSE[vitesse - 1];
    choixTaille.value = `${colonnes}x${lignes}`;
    if (!choixTaille.value) { choixTaille.append(el('option', { value: `${colonnes}x${lignes}` }, `Grille ${colonnes} × ${lignes}`)); choixTaille.value = `${colonnes}x${lignes}`; }
    btnAvant.disabled = !precedent;
    btnBloc.hidden = !(dernier && dernier.sous && gen);
  }
  const enSous = () => !!(dernier && dernier.sous);
  /** « 🎲 tirages : 12 — utiles : 7 » (rien tant qu'aucun dé n'a choisi de case) */
  const texteCompteur = () => (compte.tirages ? `<span class="ab-tirages">🎲 tirages : <b>${compte.tirages}</b> — utiles : <b>${compte.utiles}</b></span>` : '');

  function decorCourant() {
    const d = { pion: true, fil: plateau.pile.length > 1, cible: null };
    const ac = dernier && dernier.action;
    if (ac && ac.type === 'ensemble-sous') {
      // une sous-étape « en même temps » : les cases qui font ce bloc, leurs pions pâles, et les fantômes de ce qu'elles veulent changer
      d.cases = { ...ac.cases }; d.pions = ac.pions; d.fantomes = ac.fantomes; d.pion = false;
    } else if (ac && ac.type === 'ensemble') {
      // « en même temps » : tout ce qui vient de changer s'allume d'un coup
      d.murs = ac.murs; d.cases = { ...ac.cases };
    } else if (ac) {
      if ((ac.type === 'casser' || ac.type === 'fermer') && 'a' in ac) d.murs = [{ a: ac.a, b: ac.b, ton: ac.type === 'casser' ? 'bon' : 'attention' }];
      else if (ac.type === 'avancer') d.murs = [{ a: ac.a, b: ac.b, ton: 'bon' }];
      else if (Number.isInteger(ac.c)) d.cases = { [ac.c]: 'choix' };
    }
    return d;
  }
  function afficher(parler = true) {
    etabli.montrer(plateau, decorCourant());
    const ici = Number.isInteger(plateau.courante) ? ` · case courante <b>${nomCase(plateau.lab, plateau.courante)}</b>` : '';
    const sous = enSous() ? ` · <b>en même temps</b>, sous-étape ${dernier.sousEtape}/${dernier.sousEtapes}` : ici;
    const cpt = texteCompteur();
    etabli.info(`${enSous() ? `Étape ${etapes + 1}` : `Étape ${etapes}`}${sous}${cpt ? `<br>${cpt}` : ''}`);
    if (ws) allumer(ws, dernier ? dernier.id : null);
    btnBloc.hidden = !(enSous() && gen);
    if (parler && livre && dernier) livre.dire(enSous() ? `<b>Étape ${etapes + 1}</b>, ${dernier.texte.replace('<b>En même temps</b>, sous', 'en même temps, sous')}` : `<b>Étape ${etapes}</b> : ${dernier.texte}`);
  }

  function nouveauPlateau() {
    plateau = plateauDepart(colonnes, lignes);
    gen = null; etapes = 0; calme = 0; dernier = null;
    compte = { tirages: 0, utiles: 0 };
  }

  function demarrer() {
    const json = a.lire();
    if (!chapeaux(json).length) {
      if (livre) livre.dire('Il manque le bloc <b>🏁 Quand je lance le programme</b> (dans la réserve, famille <b>🔁 Contrôle</b>) : c\'est là que ton programme commence. Accroche tes blocs dessous.', 'attention');
      return false;
    }
    nouveauPlateau();
    const graine = a.graine || (Math.floor(Math.random() * 1e9) + 1);
    gen = executer(json, plateau, { aleatoire: hasardGraine(graine), compteur: compte });
    etat = 'pause';
    return true;
  }

  /** Une étape. Renvoie false quand le programme est fini (ou arrêté). */
  function unPas() {
    if (!gen) return false;
    let r;
    try { r = gen.next(); } catch (e) {
      console.error(e);
      arreter('Oups, quelque chose s\'est mal passé dans le programme. Essaie de le relancer.');
      return false;
    }
    if (r.done) { finir(); return false; }
    // une sous-étape « en même temps » : seulement pour regarder, elle ne compte pas comme une étape
    if (r.value.sous) { dernier = r.value; return true; }
    etapes++;
    dernier = r.value;
    if (dernier.arret) { arreter(dernier.arret); if (ws) allumer(ws, dernier.id); return false; }
    if (dernier.action && dernier.action.type === 'ensemble') eclair();
    calme = dernier.change ? 0 : calme + 1;
    if (calme > MAX_SANS_CHANGEMENT) {
      arreter(`🛑 <b>J'ai arrêté ton programme</b> : depuis ${MAX_SANS_CHANGEMENT} étapes, il tourne en rond sans rien changer sur le plateau. Ce n'est pas grave, ça arrive à tous les programmeurs !<br>Regarde le bloc allumé : est-ce qu'une boucle « tant que » attend quelque chose qui n'arrive jamais ?`);
      return false;
    }
    if (etapes > MAX_ETAPES) {
      arreter(`🛑 <b>J'ai arrêté ton programme</b> au bout de ${MAX_ETAPES} étapes : il ne finissait pas. Vérifie que tes boucles finissent par s'arrêter.`);
      return false;
    }
    return true;
  }

  function arreter(message) {
    stopper();
    gen = null; etat = 'fini';
    afficher(false);
    racine.dataset.verdict = 'arret';
    if (livre) { livre.dire(message, 'attention'); livre.signaler('programme-arrete', { etapes }); }
    majBoutons();
  }

  function finir() {
    stopper();
    gen = null; etat = 'fini'; dernier = null;
    plateau.courante = Number.isInteger(plateau.courante) ? plateau.courante : null;
    const v = jugerLibre(plateau.lab, 0);
    etabli.montrer(plateau, { pion: false, cible: null, ...v.decor });
    const cpt = texteCompteur();
    etabli.info(`Fini en ${etapes} étapes${cpt ? `<br>${cpt}` : ''}`);
    if (ws) allumer(ws, null);
    racine.dataset.verdict = v.parfait ? 'parfait' : 'imparfait';
    if (livre) {
      livre.dire(`🏁 Le programme est fini (${etapes} étapes).<br>${v.message}`, v.ton);
      livre.signaler('programme-fini', { parfait: v.parfait, analyse: v.analyse, etapes, compteur: { ...compte } });
    }
    a.verdict = v;
    majBoutons();
  }

  /** Un éclair sur le plateau : une boucle « en même temps » vient de tout changer d'un seul coup */
  function eclair() {
    const x = etabli.el;
    x.classList.remove('ab-eclair');
    void x.offsetWidth; // pour relancer l'animation
    x.classList.add('ab-eclair');
    clearTimeout(eclair.t);
    eclair.t = setTimeout(() => x.classList.remove('ab-eclair'), 900);
  }

  function stopper() {
    clearTimeout(minuteur); minuteur = null;
    if (image) cancelAnimationFrame(image); image = null;
    if (etat === 'lecture') etat = 'pause';
  }

  function boucleLecture() {
    if (etat !== 'lecture') return;
    const delai = DELAIS[vitesse - 1];
    if (delai > 0) {
      if (unPas()) { afficher(); minuteur = setTimeout(boucleLecture, delai); }
      return;
    }
    // fusée : beaucoup d'étapes par image
    const t0 = performance.now();
    let encore = true;
    while (encore && performance.now() - t0 < 14) encore = unPas();
    if (encore) { afficher(); image = requestAnimationFrame(boucleLecture); }
  }

  // Enregistrement automatique (400 ms après le dernier changement) : dans le projet courant (enregistrer, commun/projets.js)
  // ou, sans gestionnaire de projets, dans la mémoire du livre (clé « sauvegarde », comme avant les projets)
  const garder = () => { sauver.t = null; const d = { v: 2, json: a.lire(), colonnes, lignes }; if (enregistrer) enregistrer(d); else if (livre) livre.garder(sauvegarde, d); };
  function sauver() {
    if ((!livre && !enregistrer) || !ws) return;
    clearTimeout(sauver.t);
    sauver.t = setTimeout(garder, 400);
  }

  const a = {
    el: racine, etabli, graine: null, verdict: null,
    get espace() { return ws; },
    get plateau() { return plateau; },
    get etat() { return etat; },
    get etapes() { return etapes; },
    get compteur() { return { ...compte }; },
    /** dans une sous-étape « en même temps » ? { k, n } ou null */
    get sousEtape() { return enSous() ? { k: dernier.sousEtape, n: dernier.sousEtapes } : null; },
    get colonnes() { return colonnes; },
    get lignes() { return lignes; },
    /** À appeler quand l'atelier est dans la page */
    demarrerEspace() {
      if (ws) return;
      ws = creerEspace(zoneBlocs, {
        dire: (html) => { if (livre) livre.dire(html, 'attention'); },
        surChangement: () => {
          if (charge) return;
          if (gen || etat === 'fini') {
            stopper(); nouveauPlateau(); etat = 'pret'; afficher(false); majBoutons();
            racine.dataset.verdict = '';
            if (livre) livre.dire('Tu as changé le programme : le plateau est remis à zéro. Appuie sur <b>▶ Lecture</b> ou <b>⏭ Pas à pas</b> pour l\'essayer.');
          }
          sauver();
        },
      });
    },
    lire() { return ws ? lireEspace(ws) : { blocks: { languageVersion: 0, blocks: [] } }; },
    /** Met un programme dans l'espace. taille : { colonnes, lignes } (facultatif) */
    // sauver: false : ouvrir un projet ou un exemple, sans l'enregistrer (rien n'a encore changé)
    charger(json, taille = null, { garderAvant = true, sauver: aSauver = true } = {}) {
      if (garderAvant && ws) precedent = { json: a.lire(), taille: { colonnes, lignes } };
      charge = true;
      try { chargerEspace(ws, json); } finally { charge = false; }
      requestAnimationFrame(() => a.ajuster());
      if (taille && taille.colonnes) { colonnes = taille.colonnes; lignes = taille.lignes; }
      a.recommencer(false);
      if (aSauver) sauver(); else { clearTimeout(sauver.t); sauver.t = null; }
    },
    /** L'enregistrement en attente, tout de suite (avant de changer de projet, en quittant la page) */
    sauverMaintenant() { if (sauver.t) { clearTimeout(sauver.t); garder(); } },
    /** Le travail de l'atelier, comme il est enregistré */
    donnees() { return { v: 2, json: a.lire(), colonnes, lignes }; },
    lecture() {
      if (etat === 'fini' || etat === 'pret' || !gen) { if (!demarrer()) return; afficher(); }
      etat = 'lecture'; majBoutons();
      boucleLecture();
    },
    pause() { stopper(); majBoutons(); afficher(); },
    pas() {
      if (etat === 'lecture') return;
      if (etat === 'fini' || !gen) { if (!demarrer()) return; }
      if (unPas()) afficher();
      majBoutons();
    },
    /** Dans une boucle « en même temps » : sauter les sous-étapes, jusqu'au « tout d'un seul coup » */
    toutLeBloc() {
      if (!gen || !enSous()) return;
      const lisait = etat === 'lecture';
      if (lisait) stopper();
      let encore = true;
      while (encore && enSous()) encore = unPas();
      if (encore) afficher();
      if (lisait && encore) { etat = 'lecture'; majBoutons(); boucleLecture(); return; }
      majBoutons();
    },
    /** Tout le programme d'un coup (tests) */
    jusquAuBout() {
      if (!gen || etat === 'fini') { if (!demarrer()) return null; }
      while (unPas()) { /* on avance */ }
      return a.verdict;
    },
    recommencer(parler = true) {
      stopper(); nouveauPlateau(); etat = 'pret';
      racine.dataset.verdict = '';
      afficher(false); majBoutons();
      if (parler && livre) livre.dire('Le plateau est remis à zéro.');
    },
    vitesse(k) {
      vitesse = Math.max(1, Math.min(6, k)); curseur.value = vitesse;
      if (livre) livre.garder('vitesse', vitesse);
      majBoutons();
      if (etat === 'lecture') { stopper(); etat = 'lecture'; boucleLecture(); }
    },
    taille(c, l) {
      colonnes = c; lignes = l; a.recommencer(false); sauver();
    },
    montrer(p, decor = {}, info = 'Le labyrinthe d\'un essai') { stopper(); gen = null; etat = 'fini'; plateau = p; etabli.montrer(p, { cible: null, ...decor }); etabli.info(info); if (ws) allumer(ws, null); majBoutons(); },
    quitter() { if (etat === 'lecture') a.pause(); },
    /** Oublie le programme d'avant (« ↩ » grisé), comme à l'ouverture de l'atelier */
    oublierAvant() { precedent = null; majBoutons(); },
    ajuster() { if (ws) { window.Blockly.svgResize(ws); ajuster(ws); } },
  };
  window.addEventListener('pagehide', () => a.sauverMaintenant());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') a.sauverMaintenant(); });
  majBoutons();
  afficher(false);
  return a;
}
