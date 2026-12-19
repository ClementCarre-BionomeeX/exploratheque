// SPDX-License-Identifier: LGPL-3.0-or-later
// Atelier à blocs : programmer ses propres méthodes de labyrinthes avec des blocs (Blockly).
// L'atelier est dans ../blocs/ (blocs, interprète, programmes des méthodes).
// livre.html?l=labyrinthes/atelier-blocs&programme=<id> ouvre le programme officiel d'une méthode.

import { creerAtelierBlocs } from '../blocs/atelier.js';
import { X, programme } from '../blocs/ecrire.js';
import { PROGRAMMES, lireProgramme, programmeExiste } from '../blocs/programmes/index.js';
import { lancer, compterInstructions, chapeaux } from '../blocs/interprete.js';
import { estAJour, migrer } from '../blocs/migrer.js';
import { analyser, nomCase } from '../boite/modele.js';
import { SOURCES } from '../blocs/programmes/sources.js';
import { comparerFamilles, texteComparaison, FOIS } from '../blocs/comparer.js';
import { el } from '../../../commun/outils.js';
import { creerAtelierSouris } from '../blocs/atelier-souris.js';
import { SOURIS, programmeSouris } from '../blocs/programmes/souris.js';
import { sceneSouris, lancerSouris, verdictSouris, compterSouris, sceneIle } from '../blocs/interprete-souris.js';
import { programme as programmeVide } from '../blocs/ecrire.js';
import { etoile } from '../chemins/chercheurs.js';
import { projetsLabyrinthes, programmeFabriquer } from '../blocs/projets-laby.js';
import { REGLAGES_DEPART } from '../blocs/atelier-souris.js';
import { boutonProjets } from '../../../commun/projets.js';

const {
  pourChaque, pourChaqueEnsemble, aller, casser, repeter, marquer, avancer, tantQue, siSinon, colorier, empiler, depiler,
} = X;

/** Les blocs d'un programme officiel, avec la case « en même temps » cochée sur le premier « pour chaque » */
function enMemeTemps(id) {
  const l = SOURCES.find((x) => x.id === id).instructions();
  const pc = l.find((b) => b.type === 'pour_chaque');
  pc.fields.ENSEMBLE = 'TRUE';
  return programme(l);
}
/** Grandir depuis A1 : chaque case pas encore visitée s'accroche à un voisin déjà visité */
const grandir = (pour) => programme([
  aller('depart'), marquer(),
  pour('non-visitees', [casser('voisin-visite'), marquer()]),
]);

// ---------- Les petits programmes des « Montre-moi » ----------
const PETITS = {
  couloirs: { titre: 'Les couloirs', taille: [5, 5], prog: () => programme([
    pourChaque('toutes', [casser('est')]),
  ]) },
  sauts: { titre: 'Des sauts au hasard', taille: [5, 5], prog: () => programme([
    repeter(8, [aller('hasard'), marquer()]),
  ]) },
  equerre: { titre: 'Une équerre', taille: [5, 5], prog: () => programme([
    aller('depart'), marquer(),
    repeter(4, [avancer('est')]),
    repeter(4, [avancer('sud')]),
  ]) },
  serpent: { titre: 'Le serpent au hasard', taille: [5, 5], prog: () => programme([
    aller('depart'), marquer(),
    repeter(12, [avancer('voisin-non-visite')]),
  ]) },
  coince: { titre: 'Jusqu\'à être coincé', taille: [6, 6], prog: () => programme([
    aller('depart'), marquer(),
    tantQue('voisins-non-visites', [avancer('voisin-non-visite')]),
  ]) },
  confettis: { titre: 'Les confettis', taille: [6, 6], prog: () => programme([
    pourChaque('toutes', [siSinon('pile', [colorier('nouvelle')], [marquer()])]),
  ]) },
  fil: { titre: 'Aller et retour avec la pile', taille: [6, 6], prog: () => programme([
    aller('depart'), marquer(), empiler(),
    tantQue('voisins-non-visites', [avancer('voisin-non-visite'), empiler()]),
    tantQue('pile-pas-vide', [aller('haut-pile'), depiler()]),
  ]) },
  rond: { titre: 'Un programme qui tourne en rond', taille: [5, 5], prog: () => programme([
    tantQue('reste-non-visitees', [aller('depart')]),
  ]) },
  // « Tout d'un seul coup » : la case « en même temps »
  arbreEnsemble: { titre: 'L\'arbre binaire, tout d\'un coup', taille: [6, 6], vitesse: 2, prog: () => programme(SOURCES.find((x) => x.id === 'arbre-binaire-ensemble').instructions()) },
  arbreUnParUn: { titre: 'L\'arbre binaire, case par case', taille: [6, 6], prog: () => programme(SOURCES.find((x) => x.id === 'arbre-binaire').instructions()) },
  grandirUnParUn: { titre: 'Grandir depuis A1, case par case', taille: [5, 5], prog: () => grandir(pourChaque) },
  grandirEnsemble: { titre: 'Grandir depuis A1, en même temps', taille: [5, 5], vitesse: 2, prog: () => grandir(pourChaqueEnsemble) },
  serpentinEnsemble: { titre: 'Le serpentin, en même temps', taille: [5, 5], vitesse: 2, prog: () => enMemeTemps('sidewinder') },
  // « Aller plus vite » : les familles qui fusionnent en trois versions (vitesse rapide imposée : il y a beaucoup de tirages)
  familleNaif: { titre: 'Les familles, hasard naïf', taille: [6, 6], vitesseFixe: 5, prog: () => programme(SOURCES.find((x) => x.id === 'kruskal').instructions()) },
  familleFiltre: { titre: 'Les familles, hasard filtré', taille: [6, 6], vitesseFixe: 5, prog: () => programme(SOURCES.find((x) => x.id === 'kruskal-filtre').instructions()) },
  familleExact: { titre: 'Les familles, Kruskal exact', taille: [6, 6], vitesseFixe: 5, prog: () => programme(SOURCES.find((x) => x.id === 'kruskal-exact').instructions()) },
  // Défi 3 : la promenade au hasard… qui casse même quand la case est déjà visitée
  boucles: { titre: 'Programme à réparer', taille: [5, 5], prog: () => programme([
    aller('depart'), marquer(),
    tantQue('reste-non-visitees', [
      aller('voisin'),
      casser('avant'),
      marquer(),
    ]),
  ]) },
};
// ---------- « 💾 Mes projets » (commun/projets.js, blocs/projets-laby.js) ----------
// Un exemple (Montre-moi, « Voir en blocs », programme de départ) ne remplace JAMAIS un projet : il devient un nouveau
// projet « Exemple : … » seulement si on le change. « ↩ Programme d'avant » ramène au projet quitté.
// montre : l'exemple vient d'un « Montre-moi » de la page ; en quittant la page, s'il n'a pas été changé,
// l'atelier reprend le travail de l'enfant (remettreAtelier). Un exemple ouvert par l'adresse (« Voir en blocs ») reste.
/** Met un exemple dans l'atelier « Fabriquer » */
function exempleFabriquer(app, json, taille, nom, { montre = true } = {}) {
  app.projets.fabriquer.exemple(nom);
  app.atelier.charger(json, taille, { sauver: false });
  app.exempleMontre.fabriquer = montre;
}
/** Met un exemple dans l'atelier de la souris */
function exempleSouris(app, json, reglages, nom, { montre = true } = {}) {
  app.projets.souris.exemple(nom);
  app.souris.charger(json, reglages, { sauver: false });
  app.exempleMontre.souris = montre;
}

/** Le travail de l'enfant dans l'atelier « Fabriquer », comme à l'ouverture du livre : son projet courant, sinon le programme de départ */
function ouvrirDepartFabriquer(app) {
  const d = app.projets.fabriquer.demarrer();
  const r = d ? ouvrirFabriquer(app, d) : { ok: false };
  if (!r.ok) {
    if (d) app.projets.fabriquer.exemple(NOM_DEPART, { brut: true });
    app.atelier.charger(PETITS.couloirs.prog(), { colonnes: 5, lignes: 5 }, { garderAvant: false, sauver: false });
  }
  return r;
}
/** Le travail de l'enfant dans l'atelier de la souris : son projet courant, sinon le programme de départ */
function ouvrirDepartSouris(app) {
  const d = app.projets.souris.demarrer();
  if (!d || !ouvrirSouris(app, d)) {
    if (d) app.projets.souris.exemple(NOM_DEPART, { brut: true });
    app.souris.charger(departSouris(), { ...REGLAGES_DEPART }, { sauver: false });
  }
}

/**
 * En quittant une page : ce qu'un « Montre-moi » a mis dans l'atelier ne déborde pas sur la page suivante.
 * Le programme en cours s'arrête et le plateau revient à zéro ; un exemple d'un Montre-moi que l'enfant n'a pas
 * changé laisse la place à son projet (s'il l'a changé, c'est devenu son projet : il reste).
 */
function remettreAtelier(app) {
  const { atelier, souris } = app;
  atelier.sauverMaintenant();
  // Un exemple de « Montre-moi » est remplacé par le travail de l'enfant (plateau remis à zéro).
  // La course de l'enfant, elle, garde son plateau et son verdict quand il tourne la page (c'est son travail) :
  // on met seulement en pause une course en train de tourner.
  const exempleF = app.exempleMontre.fabriquer;
  if (exempleF && !app.projets.fabriquer.courant()) ouvrirDepartFabriquer(app);
  app.exempleMontre.fabriquer = false;
  if (exempleF) atelier.recommencer(false); else atelier.pause();
  atelier.oublierAvant();
  if (souris) {
    souris.sauverMaintenant();
    const exempleS = app.exempleMontre.souris;
    if (exempleS && !app.projets.souris.courant()) ouvrirDepartSouris(app);
    app.exempleMontre.souris = false;
    if (exempleS) souris.recommencer(false); else souris.pause();
  }
  app.boutonProjets.maj();
}

function chargerPetit(app, livre, cle, lire = true) {
  if (app.passer) app.passer('fabriquer');
  const p = PETITS[cle];
  exempleFabriquer(app, p.prog(), { colonnes: p.taille[0], lignes: p.taille[1] }, p.titre);
  if (lire) { app.atelier.vitesse(p.vitesseFixe || Math.min(Number(livre.lire('vitesse', 3)) || 3, p.vitesse || 4)); app.atelier.lecture(); }
}

// ---------- « Lancer 200 fois » : les trois versions des familles, mesurées ----------
async function lancer200(app, livre, bouton) {
  if (app.compare) return;
  app.compare = true;
  if (bouton) bouton.disabled = true;
  const c = 8; const l = 8;
  try {
    livre.dire(`Je fabrique ${FOIS} labyrinthes ${c} × ${l} avec chaque version…`);
    const r = await comparerFamilles({ fois: FOIS, colonnes: c, lignes: l, surProgres: (f, t) => livre.dire(`Je fabrique ${FOIS} labyrinthes ${c} × ${l} avec chaque version… ${Math.round((100 * f) / t)} %`) });
    livre.dire(texteComparaison(r, c, l, FOIS), 'bon');
    livre.signaler('compare', r);
  } finally { app.compare = false; if (bouton) bouton.disabled = false; }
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
    if (n > 5) { livre.dire(`Ton programme a <b>${n} blocs</b> (sans compter 🏁). Il en faut 5 au plus. Un bloc en C (répéter, tant que, si…) compte pour un, et les blocs qu'il contient comptent aussi.`, 'erreur'); return false; }
  }
  const rate = essayer(app, { ouest: cle === 'ouest' });
  if (rate) { raconterEchec(app, livre, rate); return false; }
  const n = compterInstructions(json);
  const bravo = {
    ouest: 'Bravo ! Le pion n\'a <b>jamais</b> fait un pas vers l\'ouest, et tous les labyrinthes sont parfaits.',
    cinq: `Bravo ! Avec seulement <b>${n} bloc${n > 1 ? 's' : ''}</b>, ton programme fait des labyrinthes parfaits.`,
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

// ===========================================================================
// Le mode « 🐭 Sortir » : la souris cherche le fromage (blocs/atelier-souris.js, blocs/interprete-souris.js)
// ===========================================================================

/** Un programme de départ : le chapeau et une boucle vide « tant que je ne suis pas sur le fromage » */
const departSouris = () => programmeVide([{ type: 's_tant_que', fields: { SUJET: 'moi', COND: 'pas-fromage' } }]);
const NOM_DEPART = 'Mon projet';

/** Ouvre un projet « Fabriquer » dans l'atelier (traduit dans les blocs d'aujourd'hui s'il le faut) : { ok, traduit } */
function ouvrirFabriquer(app, d) {
  const p = programmeFabriquer(d);
  if (!p || !p.json) return { ok: false, traduit: p ? p.traduit : null };
  // traduit : la traduction est enregistrée dans le projet (la copie de sécurité 🔒 garde l'original)
  app.atelier.charger(p.json, { colonnes: d.colonnes, lignes: d.lignes }, { garderAvant: false, sauver: !!p.traduit });
  return { ok: true, traduit: p.traduit };
}
/** Ouvre un projet de la souris dans son atelier */
function ouvrirSouris(app, d) {
  if (!d || !d.json || typeof d.json !== 'object') return false;
  // les réglages partent de ceux du départ (pas de ceux qu'un exemple a laissés)
  app.souris.charger(d.json, { ...REGLAGES_DEPART, ...(d.reglages || {}) }, { sauver: false });
  return true;
}

/** Passe d'un mode à l'autre (l'atelier de la souris est fabriqué la première fois qu'on en a besoin) */
async function passerMode(app, livre, cadre, mode) {
  if (mode === 'sortir' && !app.souris) {
    if (!app.fabriqueSouris) {
      app.fabriqueSouris = (async () => {
        const s = await creerAtelierSouris({ livre, enregistrer: (d) => app.projets.souris.enregistrer(d) });
        cadre.append(s.el);
        s.demarrerEspace();
        app.souris = s;
        // le projet courant de la souris (la migration de donnees['programme-souris'] est faite à l'ouverture du livre)
        ouvrirDepartSouris(app);
        app.boutonProjets.maj();
      })();
    }
    await app.fabriqueSouris;
  }
  if (mode === app.mode && (mode === 'fabriquer' || app.souris)) { majModes(app, cadre); app.boutonProjets.maj(); return; }
  app.mode = mode;
  if (mode === 'sortir') app.atelier.quitter(); else if (app.souris) app.souris.quitter();
  majModes(app, cadre);
  app.boutonProjets.maj();
  requestAnimationFrame(() => { if (mode === 'sortir') app.souris.ajuster(); else app.atelier.ajuster(); });
}
function majModes(app, cadre) {
  cadre.dataset.mode = app.mode;
  app.atelier.el.classList.toggle('cache', app.mode !== 'fabriquer');
  if (app.souris) app.souris.el.classList.toggle('cache', app.mode !== 'sortir');
  for (const b of cadre.querySelectorAll('.ab-mode')) b.setAttribute('aria-pressed', String(b.dataset.mode === app.mode));
}

/** Charge un programme de la souris, règle le labyrinthe, et lance (Montre-moi) */
async function montrerSouris(app, livre, id, reglages = null, vitesse = 4) {
  await app.passer('sortir');
  const s = SOURIS.find((x) => x.id === id);
  exempleSouris(app, programmeSouris(id), reglages, s.titre);
  app.souris.vitesse(Math.max(vitesse, Number(livre.lire('vitesse', 3)) || 3));
  livre.dire(`<b>${s.titre}</b> : ${s.explication}`);
  app.souris.lecture();
}
const ILE = () => sceneIle(7, programmeSouris('main-droite'));

// ---------- Les défis de la souris ----------
export const DEFI_COURT = 5;
/** Les labyrinthes PARFAITS du défi 1 : plusieurs fabrications, tailles, départs */
export const ESSAIS_PARFAITS = [
  ['backtracker', 6, 3, 'coin'], ['arbre-binaire', 7, 5, 'coin'], ['prim', 8, 8, 'milieu'], ['kruskal', 7, 11, 'coin'],
  ['wilson', 6, 2, 'milieu'], ['division', 9, 4, 'coin'], ['eller', 8, 6, 'milieu'], ['aldous-broder', 5, 9, 'coin'],
].map(([fabrique, taille, graine, depart]) => ({ sorte: 'parfait', fabrique, taille, graine, depart }));
/** Les labyrinthes TRESSÉS du défi 2 (départ au milieu : la main sur le mur s'y fait souvent piéger) */
export const ESSAIS_TRESSES = [[7, 1], [7, 2], [7, 3], [8, 4], [8, 5], [8, 6], [9, 7], [9, 8]]
  .map(([taille, graine]) => ({ sorte: 'tresse', fabrique: 'backtracker', taille, graine, depart: 'milieu' }));

/** Les labyrinthes du défi 3 (le plus court chemin) : les tressés, plus quelques parfaits */
export const ESSAIS_COURTS = [...ESSAIS_TRESSES, ...ESSAIS_PARFAITS.slice(0, 4)];

/** Le programme utilise-t-il la vue d'en haut (blocs 🗺️) ? */
export function avecCarte(json) {
  let oui = false;
  const voir = (b) => { if (!b || oui) return; if (b.type === 's_carte' || b.type === 's_vers_sortie') oui = true; for (const i of Object.values(b.inputs || {})) voir(i.block); if (b.next) voir(b.next.block); };
  for (const h of chapeaux(json)) voir(h.next && h.next.block);
  return oui;
}

/** Le nombre de pas du plus court chemin de 🏠 à 🧀 */
export const plusCourt = (S) => etoile(S.lab, S.depart, S.sortie, { film: false }).chemin.length - 1;

/** Essaie un programme de la souris sur des labyrinthes : le premier raté { r, S, reglage, court? }, ou null.
 *  court = true : il faut aussi sortir par le plus court chemin (sinon r.fin vaut 'trop-de-pas', et minimum le dit) */
export function essayerSouris(json, essais, { court = false } = {}) {
  for (const reglage of essais) {
    const S = sceneSouris({ ...reglage, colonnes: reglage.taille, lignes: reglage.taille });
    const r = lancerSouris(json, S);
    if (r.fin !== 'sortie') return { r, S, reglage };
    if (court && r.pas > plusCourt(S)) return { r, S, reglage, minimum: plusCourt(S) };
  }
  return null;
}

async function verifierSouris(app, livre, cle) {
  await app.passer('sortir');
  const json = app.souris.lire();
  if (!chapeaux(json).length) { livre.dire('Il manque le bloc <b>🏁 Quand je lance le programme</b>.', 'attention'); return false; }
  const n = compterSouris(json);
  if (cle !== 'souris-plus-court' && avecCarte(json)) {
    livre.dire('Dans ce défi, la souris est <b>dans</b> le labyrinthe : elle n\'a pas la carte ! Enlève les blocs <b>🗺️ La vue d\'en haut</b> (orange).', 'erreur');
    return false;
  }
  if (cle === 'souris-court' && n > DEFI_COURT) {
    livre.dire(`Ton programme a <b>${n} blocs</b> (sans compter 🏁). Il en faut ${DEFI_COURT} au plus. Un bloc en C (tant que, si, répéter) compte pour un, et les blocs qu'il contient comptent aussi.`, 'erreur');
    return false;
  }
  const essais = { 'souris-court': ESSAIS_PARFAITS, 'souris-tresse': ESSAIS_TRESSES, 'souris-plus-court': ESSAIS_COURTS }[cle];
  const rate = essayerSouris(json, essais, { court: cle === 'souris-plus-court' });
  if (rate && rate.minimum !== undefined) {
    app.souris.regler(rate.reglage);
    app.souris.montrer(rate.S, rate.r.souris, `Arrivée en ${rate.r.pas} pas (le plus court : ${rate.minimum})`);
    livre.dire(`Presque ! Sur ce labyrinthe (${rate.S.lab.colonnes} × ${rate.S.lab.lignes}), ta souris est bien sortie, mais en <b>${rate.r.pas} pas</b>. Le plus court chemin n'en fait que <b>${rate.minimum}</b> : ${rate.r.pas - rate.minimum} pas de trop.`, 'erreur');
    return false;
  }
  if (rate) {
    app.souris.regler(rate.reglage);
    app.souris.montrer(rate.S, rate.r.souris, `Là où la souris s'est arrêtée (${rate.r.pas} pas)`);
    const v = verdictSouris(rate.r, rate.S);
    livre.dire(`Pas encore ! J'ai essayé ton programme sur ${essais.length} labyrinthes ${cle === 'souris-court' ? 'parfaits' : 'tressés'}. Sur celui-ci (${rate.S.lab.colonnes} × ${rate.S.lab.lignes}, la souris est dessinée là où elle s'est arrêtée) :<br>${v.texte}`, 'erreur');
    return false;
  }
  const bravo = cle === 'souris-court'
    ? `Bravo ! Avec seulement <b>${n} bloc${n > 1 ? 's' : ''}</b>, ta souris sort des ${essais.length} labyrinthes parfaits que j'ai essayés.`
    : cle === 'souris-tresse' ? `Bravo ! Ta souris sort des ${essais.length} labyrinthes tressés, même ceux où la main sur le mur tourne autour d'une île.`
      : `Bravo ! Sur les ${essais.length} labyrinthes, ta souris prend toujours le plus court chemin : pas un pas de trop.`;
  livre.dire(bravo, 'bon');
  livre.reussir(`defi-${cle}`);
  livre.signaler(`defi-${cle}`);
  return true;
}

const PAGES_SOURIS = [
  {
    souris: true, chapitre: 'La souris', titre: 'Le pion souris',
    texte: `<p>Jusqu'ici, tu <b>fabriquais</b> des labyrinthes. Maintenant, change de mode avec le bouton <b>🐭 Sortir du labyrinthe</b>, en haut : le labyrinthe est déjà fait, la souris part de la maison 🏠, et c'est à <b>toi</b> d'écrire sa méthode pour trouver le fromage 🧀.</p>
      <p>La souris ne voit pas le labyrinthe d'en haut : seulement les murs autour d'elle. Tout ce qui n'a pas été vu est sous le <b>brouillard</b> (le bouton <b>👁 Tout voir</b> l'enlève, pour toi seulement : la souris, elle, ne voit toujours rien). Son petit museau montre où elle <b>regarde</b>.</p>
      <ul>
        <li><b>🐭 avancer d'une case</b>, <b>tourner</b> <i>à droite, à gauche, demi-tour</i> ;</li>
        <li><b>si</b> … / <b>tant que</b> … avec deux menus : d'abord <i>à droite, devant, à gauche, derrière</i> (toujours par rapport à la souris !), puis <i>il y a un passage</i>, <i>il y a un mur</i>… ;</li>
        <li><b>tant que je ne suis pas sur le fromage</b> : la boucle de presque toutes les méthodes.</li>
      </ul>
      <p>Quand la souris arrive sur le fromage, le programme s'arrête tout seul. Le <b>juge</b> dit alors si elle est sortie, en combien de <b>pas</b>, avec combien de <b>cases visitées</b> et de <b>virages</b> (comme dans la course des chercheurs).</p>
      <p>${montre('sourisToutDroit', 'Montre-moi une souris pas très maligne')} Elle va tout droit, et tourne à droite devant un mur… Le juge s'aperçoit vite qu'elle <b>tourne en rond</b> : elle revient exactement dans la même situation (même case, même regard, même endroit du programme), alors tout recommencerait pareil, pour toujours.</p>`,
    actions: { sourisToutDroit: (app, livre) => montrerSouris(app, livre, 'tout-droit', { sorte: 'parfait', fabrique: 'backtracker', taille: 7, depart: 'coin', graine: 1 }) },
  },
  {
    souris: true, chapitre: 'La souris', titre: 'La main sur le mur, en blocs',
    texte: `<p>La méthode la plus célèbre : garder la main droite <b>posée sur le mur</b>, sans jamais la lever. En blocs :</p>
      <ul>
        <li><b>si à droite il y a un passage</b> : je tourne à droite et j'avance (je suis le mur) ;</li>
        <li><b>sinon, si devant il y a un passage</b> : j'avance ;</li>
        <li><b>sinon</b> : je tourne à gauche, et je regarde encore.</li>
      </ul>
      <p>${montre('sourisDroite', 'Montre-moi la main droite')} ${montre('sourisGauche', 'Et la main gauche')}</p>
      <p>Dans un labyrinthe <b>parfait</b>, ça marche à tous les coups : tous les murs se tiennent entre eux et touchent le bord, la main finit donc par longer <b>tous</b> les couloirs (voir <a href="livre.html?l=labyrinthes/main-sur-le-mur">le livre de la main sur le mur</a>).</p>
      <p>${montre('sourisCourte', 'Montre-moi la main droite en 5 blocs')} La même méthode, écrite autrement : « tourner à droite, puis tant qu'il y a un mur devant, tourner à gauche, et avancer ». Compare les deux programmes : font-ils exactement les mêmes pas ?</p>
      <p>🐭💻 <b>Le même algorithme, mais sur TON processeur</b> : dans <a href="livre.html?l=robots/souris-programmer">« Ma souris a un processeur »</a>, chaque « si » devient une question au capteur et un saut, et la main droite tient dans 12 octets.</p>`,
    actions: {
      sourisDroite: (app, livre) => montrerSouris(app, livre, 'main-droite', { sorte: 'parfait', taille: 7, depart: 'coin' }),
      sourisGauche: (app, livre) => montrerSouris(app, livre, 'main-gauche', { sorte: 'parfait', taille: 7, depart: 'coin' }),
      sourisCourte: (app, livre) => montrerSouris(app, livre, 'main-courte', { sorte: 'parfait', taille: 7, depart: 'coin' }),
    },
  },
  {
    souris: true, chapitre: 'La souris', titre: 'Le piège de l\'île',
    texte: `<p>Un labyrinthe <b>tressé</b> a des boucles. Certains murs ne touchent plus le bord : ils forment une <b>île</b>, au milieu.</p>
      <p>${montre('sourisIle', 'Montre-moi la main droite près d\'une île')} La souris part du milieu, la main droite sur le mur… qui est le mur d'une île. Elle en fait le tour, revient au même endroit, en regardant du même côté : elle va tourner autour <b>pour toujours</b>. Le juge l'arrête et dit : « la souris tourne en rond ».</p>
      <p class="encadre">Pour s'en sortir, il faut se souvenir de quelque chose : <b>combien on a tourné</b> (le compteur de virages, page suivante) ou <b>où on est déjà passé</b> (la craie).</p>`,
    actions: { sourisIle: (app, livre) => montrerSouris(app, livre, 'main-droite', ILE(), 5) },
  },
  {
    souris: true, chapitre: 'La souris', titre: 'Pledge : compter ses virages',
    texte: `<p>La méthode de <b>Pledge</b> ajoute un <b>compteur de virages</b>, un nombre que la souris garde dans sa tête : <b>+1</b> quand elle tourne à droite, <b>−1</b> à gauche (blocs violets).</p>
      <ol>
        <li>Compteur à <b>0</b> : elle va <b>tout droit</b>, dans la direction de son départ (son <i>cap</i>).</li>
        <li>Un mur ? Elle tourne à gauche (−1) et suit le mur de la main droite, en comptant.</li>
        <li>Quand le compteur revient à <b>0</b>, elle regarde de nouveau vers son cap : elle lâche le mur et repart tout droit.</li>
      </ol>
      <p>${montre('sourisPledge', 'Montre-moi Pledge sur l\'île')} Le même labyrinthe que la page d'avant. Autour d'une île, après un tour complet, le compteur vaudrait <b>−4</b>, pas 0 : elle ne lâche pas le mur au mauvais moment, et finit par s'échapper. Regarde le compteur, sous le labyrinthe.</p>`,
    actions: { sourisPledge: (app, livre) => montrerSouris(app, livre, 'pledge', ILE(), 5) },
  },
  {
    souris: true, chapitre: 'La souris', titre: 'Trémaux : la craie',
    texte: `<p>Trémaux donne à la souris une <b>craie</b> (blocs verts) : elle trace un trait sur chaque couloir où elle entre, et elle peut lire les traits du couloir devant elle.</p>
      <ul>
        <li>elle prend d'abord un couloir <b>sans trait</b> ;</li>
        <li>si ce couloir mène à une case <b>déjà vue</b>, elle y va et revient aussitôt : deux traits, ce couloir est fini ;</li>
        <li>plus de couloir neuf ? elle reprend un couloir à <b>un</b> trait, <b>jamais</b> un couloir à deux traits.</li>
      </ul>
      <p>${montre('sourisTremaux', 'Montre-moi Trémaux sur l\'île')} Les traits sont dessinés en travers des couloirs (rouges quand il y en a deux). À la fin, les couloirs à <b>un seul</b> trait forment le chemin du retour (voir <a href="livre.html?l=labyrinthes/tremaux">le livre de Trémaux</a>).</p>
      <p class="encadre">Dans le programme, « chercher un couloir sans trait » se fait en tournant : <b>répéter 4 fois</b> : si devant le couloir a 0 trait, <b>sortir de la boucle</b> ; sinon tourner à gauche.</p>`,
    actions: { sourisTremaux: (app, livre) => montrerSouris(app, livre, 'tremaux', ILE(), 5) },
  },
  {
    souris: true, chapitre: 'La souris', titre: `Défi souris 1 : ${DEFI_COURT} blocs au plus`,
    texte: (livre) => `<p>Écris un programme de <b>${DEFI_COURT} blocs au plus</b> (sans compter 🏁) qui fait sortir la souris de <b>tous</b> les labyrinthes <b>parfaits</b>. La souris est <b>dans</b> le labyrinthe : pas de carte vue d'en haut !</p>
      <p>Je vais l'essayer sur ${ESSAIS_PARFAITS.length} labyrinthes parfaits, fabriqués de plusieurs façons, de plusieurs tailles, avec la maison dans le coin ou au milieu.</p>
      <p class="encadre">Indice : une boucle « tant que » peut en contenir une autre. Et quand on tourne à gauche, on peut regarder encore…</p>
      ${montre('verifierSourisCourt', '✔ Vérifie mon programme')}
      ${reussi(livre, 'souris-court')}`,
    actions: { verifierSourisCourt: (app, livre) => verifierSouris(app, livre, 'souris-court') },
  },
  {
    souris: true, chapitre: 'La souris', titre: 'Défi souris 2 : le labyrinthe tressé',
    texte: (livre) => `<p>Fais sortir la souris de <b>labyrinthes tressés</b>, la maison 🏠 au milieu. Attention aux <b>îles</b> : la main sur le mur ne suffit plus ! Et toujours sans la carte vue d'en haut.</p>
      <p>Je vais l'essayer sur ${ESSAIS_TRESSES.length} labyrinthes tressés. Pour t'entraîner, choisis <b>Tressé</b> et <b>🏠 au milieu</b> dans les menus au-dessus du programme, puis <b>🎲 Un autre</b>.</p>
      <p class="encadre">Indice : le compteur de virages (Pledge) ou la craie (Trémaux). Tu peux écrire le tien de mémoire, ou partir de la main droite et l'améliorer : ${montre('chargerMainDroite', 'mettre la main droite dans l\'atelier')}</p>
      ${montre('verifierSourisTresse', '✔ Vérifie mon programme')}
      ${reussi(livre, 'souris-tresse')}`,
    actions: {
      chargerMainDroite: async (app) => { await app.passer('sortir'); exempleSouris(app, programmeSouris('main-droite'), { sorte: 'tresse', depart: 'milieu', taille: 7 }, 'La main droite'); },
      verifierSourisTresse: (app, livre) => verifierSouris(app, livre, 'souris-tresse'),
    },
  },
  {
    souris: true, chapitre: 'La souris', titre: 'La vue d\'en haut : A*',
    texte: `<p>Jusqu'ici, la souris était <b>dans</b> le labyrinthe : elle ne voyait que les murs autour d'elle. Et si elle avait la <b>carte</b>, vue d'en haut, comme toi ? Deux blocs orange, famille <b>🗺️ La vue d'en haut</b> :</p>
      <ul>
        <li><b>🗺️ regarder la carte d'en haut</b> : la souris voit tout le labyrinthe (plus de brouillard) et cherche le <b>plus court chemin</b> jusqu'au fromage avec <b>A*</b>. Le chemin est dessiné en flèches ;</li>
        <li><b>🐭 un pas sur le plus court chemin</b> : elle se tourne vers la case suivante du chemin et avance d'une case. Dans une boucle <b>tant que je ne suis pas sur le fromage</b>, elle va jusqu'au bout.</li>
      </ul>
      <p>${montre('sourisEtoile', 'Montre-moi A* sur l\'île')} Le même labyrinthe que Pledge et Trémaux, celui de l'île. ${montre('comparerSouris', 'Compare les pas')}</p>
      <p>A* range les cases à visiter dans une liste, avec un <b>score</b> : les pas déjà faits depuis la souris, plus une <b>estimation</b> de ce qu'il reste (la distance en carreaux jusqu'au fromage, comme si les murs n'existaient pas). Il sort toujours la case au plus petit score : c'est l'onde, avec une boussole qui montre le fromage (voir <a href="livre.html?l=labyrinthes/a-etoile">le livre d'A*</a>).</p>
      <p class="encadre">Ce n'est pas de la triche… mais ce n'est plus le même problème : une vraie souris dans un vrai labyrinthe n'a pas la carte. Sans carte, il faut explorer (la main sur le mur, Pledge, Trémaux) et on fait des pas en trop.</p>`,
    actions: {
      sourisEtoile: (app, livre) => montrerSouris(app, livre, 'a-etoile', ILE(), 4),
      comparerSouris: (app, livre) => {
        const reglage = ILE();
        const S = sceneSouris({ ...reglage, colonnes: reglage.taille, lignes: reglage.taille });
        const lignes = ['pledge', 'tremaux', 'a-etoile'].map((id) => {
          const r = lancerSouris(programmeSouris(id), S);
          return `<li>${SOURIS.find((x) => x.id === id).titre} : <b>${r.fin === 'sortie' ? `${r.pas} pas` : 'pas sortie'}</b></li>`;
        });
        livre.dire(`Sur le labyrinthe de l'île (${S.lab.colonnes} × ${S.lab.lignes}), pour aller de 🏠 à 🧀 :<ul>${lignes.join('')}</ul>Personne ne peut faire moins que A* : c'est le plus court chemin.`);
      },
    },
  },
  {
    souris: true, chapitre: 'La souris', titre: 'Défi souris 3 : pas un pas de trop',
    texte: (livre) => `<p>Fais sortir la souris par le <b>plus court chemin</b> : pas un seul pas de trop ! Je vais essayer ton programme sur ${ESSAIS_COURTS.length} labyrinthes (tressés et parfaits, la maison 🏠 au coin ou au milieu), et compter ses pas.</p>
      <p>Les virages ne comptent pas : seulement les pas (les cases où elle avance).</p>
      <p class="encadre">Indice : sans carte, aucune souris ne peut être sûre de prendre le plus court chemin. Regarde la famille <b>🗺️ La vue d'en haut</b>… et n'oublie pas la boucle.</p>
      ${montre('verifierSourisPlusCourt', '✔ Vérifie mon programme')}
      ${reussi(livre, 'souris-plus-court')}`,
    actions: { verifierSourisPlusCourt: (app, livre) => verifierSouris(app, livre, 'souris-plus-court') },
  },
];

const livreAtelierBlocs = {
  titre: 'Atelier à blocs',
  sousTitre: 'programme tes propres méthodes',
  appliLarge: true, // la réserve de blocs reste lisible à 1024 px (commun/reserve-blocs.js)
  async monter(zone, livre) {
    const atelier = await creerAtelierBlocs({ livre, enregistrer: (d) => app.projets.fabriquer.enregistrer(d) });
    // Deux modes : « 🔨 Fabriquer » (l'atelier d'avant) et « 🐭 Sortir » (la souris), choisis en haut ou par &mode=sortir
    const btnFabriquer = el('button', { class: 'ab-mode', 'data-mode': 'fabriquer', 'aria-pressed': 'true' }, '🔨 Fabriquer un labyrinthe');
    const btnSortir = el('button', { class: 'ab-mode', 'data-mode': 'sortir', 'aria-pressed': 'false' }, '🐭 Sortir du labyrinthe');
    const cadre = el('div', { class: 'ab-deux-modes', 'data-mode': 'fabriquer' },
      el('div', { class: 'ab-modes rangee', role: 'group', 'aria-label': 'Mode de l\'atelier' }, btnFabriquer, btnSortir), atelier.el);
    zone.append(cadre);
    atelier.demarrerEspace();
    const app = { atelier, annonce: null, souris: null, mode: 'fabriquer', exempleMontre: { fabriquer: false, souris: false } };
    // 💾 Mes projets : une galerie par mode ; le travail gardé avant les projets devient « Mon projet » + sa copie de sécurité 🔒
    // (donnees.programme et donnees['programme-souris'] restent là où ils sont, sans changer)
    app.projets = projetsLabyrinthes(app, livre, {
      videFabriquer: () => ({ v: 2, json: programmeVide([]), colonnes: 6, lignes: 6 }),
      videSouris: () => ({ v: 1, json: departSouris(), reglages: { ...REGLAGES_DEPART } }),
      ouvrirFabriquer: (d) => ouvrirFabriquer(app, d).ok,
      ouvrirSouris: (d) => ouvrirSouris(app, d), // (la galerie de la souris ne s'ouvre qu'en mode Sortir)
    });
    const ancien = livre.lire('programme', null);
    app.projets.fabriquer.migrer(ancien && ancien.json && chapeaux(ancien.json).length ? ancien : null);
    const ancienSouris = livre.lire('programme-souris', null);
    app.projets.souris.migrer(ancienSouris && ancienSouris.json && chapeaux(ancienSouris.json).length ? ancienSouris : null);
    app.boutonProjets = boutonProjets(livre, () => (app.mode === 'sortir' && app.souris ? app.projets.souris : app.projets.fabriquer));
    for (const P of Object.values(app.projets)) P.abonner(() => app.boutonProjets.maj());
    app.passer = (mode) => passerMode(app, livre, cadre, mode);
    btnFabriquer.onclick = () => app.passer('fabriquer');
    btnSortir.onclick = () => app.passer('sortir');
    const id = livre.params.get('programme');
    let traduit = null;
    if (id && programmeExiste(id)) {
      app.projets.fabriquer.demarrer();
      const p = await lireProgramme(id);
      exempleFabriquer(app, p.blocs, { colonnes: p.colonnes, lignes: p.lignes }, p.titre, { montre: false });
      app.annonce = `Voici <b>${p.titre}</b> écrit en blocs. ${p.explication}<br>Appuie sur <b>▶ Lecture</b> pour le regarder construire, ou sur <b>⏭ Pas à pas</b>.<br><small>Ton projet à toi n'a pas bougé : il est dans <b>💾 Mes projets</b>.</small>`;
    } else {
      traduit = ouvrirDepartFabriquer(app).traduit || null;
      if (id) app.annonce = 'Je ne connais pas ce programme. Voici ton programme à toi.';
    }
    if (traduit && !app.annonce) {
      app.annonce = {
        ok: '🧩 Les blocs ont changé : ce sont maintenant des lignes toutes prêtes, avec des menus ▾. J\'ai traduit ton programme dans les nouveaux blocs. Vérifie-le avec <b>▶ Lecture</b> !',
        perdus: '🧩 Les blocs ont changé : ce sont maintenant des lignes toutes prêtes, avec des menus ▾. J\'ai traduit ton programme, mais quelques blocs posés à côté n\'existent plus : je les ai enlevés.',
        non: '🧩 Les blocs ont changé : ce sont maintenant des lignes toutes prêtes, avec des menus ▾, bien plus faciles à poser. Ton ancien programme utilisait des blocs qui n\'existent plus, et je n\'ai pas su le traduire. Désolé ! Tu peux le refaire avec les nouveaux blocs (les méthodes sont dans « Les méthodes en blocs »).',
      }[traduit];
    }
    if (livre.params.get('mode') === 'sortir' || livre.params.get('souris')) {
      // le livre s'ouvre sur la première page de « La souris » (sauf si l'adresse dit déjà quelle page)
      const k = livre.pages.findIndex((pg) => pg.souris);
      if (k >= 0 && !/^#p\d+$/.test(location.hash)) history.replaceState(null, '', `${location.pathname}${location.search}#p${k + 1}`);
      await app.passer('sortir');
      const s = SOURIS.find((x) => x.id === livre.params.get('souris'));
      if (s) { exempleSouris(app, programmeSouris(s.id), null, s.titre, { montre: false }); app.annonce = `Voici <b>${s.titre}</b> écrite en blocs. ${s.explication}<br>Appuie sur <b>▶ Lecture</b> pour regarder la souris.`; }
      else if (!app.annonce) app.annonce = '🐭 <b>Mode Sortir</b> : écris ta méthode pour faire sortir la souris du labyrinthe ! La page <b>« La souris »</b> explique les blocs.';
    }
    return app;
  },
  actions: {
    couloirs: (app, livre) => chargerPetit(app, livre, 'couloirs'),
    methode: async (app, livre, d) => {
      app.passer('fabriquer');
      const p = await lireProgramme(d.id);
      if (!p) return;
      exempleFabriquer(app, p.blocs, { colonnes: p.colonnes, lignes: p.lignes }, p.titre);
      livre.dire(`<b>${p.titre}</b> : ${p.explication}<br>Appuie sur <b>▶ Lecture</b> ou <b>⏭ Pas à pas</b>.`);
    },
  },
  pages: [
    {
      chapitre: 'Les blocs', titre: 'Un programme, c\'est une recette',
      texte: `<p>Dans les autres livres, c'est <b>toi</b> qui fabriques le labyrinthe en suivant une méthode. Ici, tu écris la méthode avec des <b>blocs</b>, et c'est l'ordinateur qui la suit… <b>exactement</b>, sans jamais se tromper ni rien deviner.</p>
        <p>Un programme commence toujours par le bloc <b>🏁 Quand je lance le programme</b>. Les blocs accrochés dessous sont faits <b>l'un après l'autre</b>, de haut en bas.</p>
        <p>Les blocs sont rangés à gauche, dans la <b>réserve</b>, par familles. Pour en prendre un :</p>
        <ul>
          <li><b>touche-le</b> : il se pose tout seul au bout du programme, ou <b>juste sous</b> le bloc que tu as touché avant (et <b>dedans</b> si c'est un bloc en C encore vide) ;</li>
          <li>ou <b>fais-le glisser</b> où tu veux.</li>
        </ul>
        <p>Les petits menus <b>▾</b> changent ce que fait le bloc. Pour jeter un bloc, fais-le glisser sur la poubelle. Les gros boutons <b>+</b> et <b>−</b> agrandissent ou rapetissent les blocs.</p>
        <p>${montre('couloirs')} Ce programme passe dans chaque case et casse le mur de l'est. Est-ce que ça fait un labyrinthe parfait ?</p>`,
    },
    {
      chapitre: 'Les blocs', titre: 'Le pion',
      texte: `<p>Tout se passe là où est le <b>pion bleu</b> : sa case s'appelle la <b>case courante</b>. Les blocs bleus (<b>🚶 Le pion</b>) le déplacent :</p>
        <ul>
          <li><b>aller en</b> <span class="mot" data-def="touche la flèche ▾ du bloc pour choisir">[menu ▾]</span> : il saute, sans rien casser. Le menu choisit où : la case de départ (A1), <b>une case au hasard 🎲</b>, la case à l'est, le haut de la pile…</li>
          <li>Au bord de la grille, la case « au nord » n'existe pas : ça donne <i>rien</i>, et le pion ne bouge pas.</li>
          <li><b>la case d'avant</b>, c'est la case où était le pion juste avant de bouger. Très utile !</li>
        </ul>
        <p>${montre('sauts')} Huit sauts au hasard : le pion va dans une case au hasard et la marque.</p>`,
      actions: { sauts: (app, livre) => chargerPetit(app, livre, 'sauts') },
    },
    {
      chapitre: 'Les blocs', titre: 'Les murs et les marques',
      texte: `<p>Ces blocs changent le plateau, toujours autour de la case courante :</p>
        <ul>
          <li><b>casser le mur</b> <i>du nord, de l'est…</i>, ou <i>vers la case d'avant</i> (orange) ;</li>
          <li><b>avancer vers… en cassant le mur</b> (bleu) : casser + aller + marquer, trois choses en un bloc ;</li>
          <li><b>marquer la case courante</b> (case grise « visitée »), <b>colorier</b> (vert) ;</li>
          <li>et même <b>poser le mur</b>, pour en remettre un.</li>
        </ul>
        <p>Le bloc <b>répéter 4 fois</b> (marron, dans <b>🔁 Contrôle</b>) fait 4 fois les lignes qu'il contient.</p>
        <p>${montre('equerre')} Une équerre : 4 pas vers l'est, puis 4 pas vers le sud.</p>
        <div class="encadre">Essaie <b>⏭ Pas à pas</b> : à chaque appui, un seul bloc est fait, et il s'allume en jaune. La bulle dit ce qu'il a fait.</div>`,
      actions: { equerre: (app, livre) => chargerPetit(app, livre, 'equerre') },
    },
    {
      chapitre: 'Les blocs', titre: 'Le hasard',
      texte: `<p>Le dé 🎲 dans un menu veut dire : <b>tiré au sort</b>.</p>
        <ul>
          <li><b>un voisin non visité 🎲</b> : une des cases voisines pas encore visitées (s'il n'y en a aucune : <i>rien</i>) ;</li>
          <li><b>une case au hasard 🎲</b> : n'importe laquelle de la grille ;</li>
          <li>dans un bloc <b>si</b>, <b>la pièce 🪙 dit pile</b> : vrai une fois sur deux.</li>
        </ul>
        <p>${montre('serpent')} Le serpent : 12 fois, il avance vers un voisin <b>non visité</b> pris au hasard. Relance-le plusieurs fois : il ne fait jamais le même chemin. Parfois il est coincé avant la fin : il n'y a plus de voisin non visité, et avancer vers <i>rien</i>… ne fait rien !</p>`,
      actions: { serpent: (app, livre) => chargerPetit(app, livre, 'serpent') },
    },
    {
      chapitre: 'Les blocs', titre: 'Si, tant que, pour chaque',
      texte: `<p>Les blocs marron (<b>🔁 Contrôle</b>) ont la forme d'un <b>C</b> : ils contiennent d'autres lignes et décident quand les faire.</p>
        <ul>
          <li><b>répéter 10 fois</b> : un nombre de tours connu d'avance ;</li>
          <li><b>tant que</b> … : on refait tant que c'est vrai ;</li>
          <li><b>si</b> … <b>sinon</b> … : l'un ou l'autre ;</li>
          <li><b>pour chaque case</b> … : le pion va dans chaque case, l'une après l'autre, et fait les lignes à chaque fois. (Sa petite case <b>en même temps ☐</b> : on la découvre plus loin, page « Tout d'un seul coup ».)</li>
        </ul>
        <p>La condition se choisit avec <b>deux menus</b> : d'abord de quoi on parle (<i>la case courante</i>, <i>la pile</i>, <i>la pièce</i>…), puis ce qu'on en dit (<i>a des voisins non visités</i>, <i>n'est pas vide</i>, <i>dit pile</i>…).</p>
        <p>${montre('coince')} Le serpent continue <b>tant que</b> la case courante a des voisins non visités.</p>
        <p>${montre('confettis')} Pour chaque case : <b>si</b> la pièce dit pile, une nouvelle couleur, <b>sinon</b> on la marque.</p>
        <p class="encadre">Un programme devient long ? Touche un bloc en C puis <b>▸ Replier</b> (ou touche-le deux fois, vite) : il tient sur une seule ligne. Pareil pour le déplier.</p>`,
      actions: { coince: (app, livre) => chargerPetit(app, livre, 'coince'), confettis: (app, livre) => chargerPetit(app, livre, 'confettis') },
    },
    {
      chapitre: 'Les blocs', titre: 'La mémoire : la pile et la liste',
      texte: `<p>Les blocs roses (<b>📚 La pile et la liste</b>) retiennent des cases :</p>
        <ul>
          <li>la <b>pile</b> : on pose la case courante <b>en haut</b>, on enlève <b>le haut</b> (comme une pile d'assiettes) ; « aller en <i>le haut de la pile</i> » y ramène le pion ;</li>
          <li>la <b>liste</b> : on ajoute la case courante (ou ses voisins non visités), on la retire, et « aller en <i>une case de la liste 🎲</i> » en tire une au sort.</li>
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
      texte: () => `<p>Chaque méthode des autres livres peut s'écrire en blocs. Touche une méthode pour voir son programme, puis lance-le. Ensuite, <b>modifie-le</b> : que se passe-t-il si tu enlèves un bloc ? si tu changes « un voisin non visité » en « un voisin » dans un menu ?</p>
        <div class="ab-liste-methodes">${PROGRAMMES.map((p) => montre('methode', p.titre, ` data-id="${p.id}"`)).join(' ')}</div>
        <p class="encadre">Ligne par ligne (Eller) et la division sont les plus longs : Eller utilise des couleurs (les familles), la division des <b>salles</b> rangées sur la pile. La division commence par casser <b>tous</b> les murs, puis elle <b>pose</b> des murs. Replie les blocs en C pour t'y retrouver !</p>
        <p>Dans chaque livre de méthode, le bouton <b>🧩 Voir en blocs</b> ouvre directement son programme ici.</p>`,
    },
    {
      chapitre: 'Tout d\'un coup', titre: 'Tout d\'un seul coup',
      texte: `<p>Le bloc <b>pour chaque case</b> a une petite case à cocher : <b>en même temps ☐</b>. Touche-la pour la cocher ✔.</p>
        <p>Cochée, les cases ne travaillent plus l'une après l'autre, mais <b>toutes à la fois</b>, comme une classe entière qui répond en même temps :</p>
        <ol>
          <li>on prend une <b>photo</b> du plateau, juste avant la boucle ;</li>
          <li>chaque case regarde <b>cette photo</b> (jamais ce que les autres sont en train de faire), avec le pion chez elle, et fait l'intérieur : elle <b>note</b> ce qu'elle veut changer (casser un mur, marquer, colorier) ; si l'intérieur a un 🎲, chaque case lance le sien ;</li>
          <li>puis <b>tous les changements arrivent d'un seul coup</b> : un éclair sur le plateau, et toute la boucle ne compte que pour <b>une seule étape</b>.</li>
        </ol>
        <p>${montre('arbreEnsemble', 'Montre-moi l\'arbre binaire, tout d\'un coup')} Ce sont <b>exactement les mêmes blocs</b> que l'arbre binaire, avec la case cochée : tout le labyrinthe apparaît en un éclair. ${montre('arbreUnParUn', 'Compare : case par case')}</p>
        <p><b>Regarder dedans</b> : avant l'éclair, les cases avancent <b>au pas, toutes ensemble</b>, bloc par bloc (ce sont des <i>sous-étapes</i>, pour regarder). Chaque bloc de l'intérieur s'allume <b>une seule fois</b> pour toutes les cases qui le font, avec un pion pâle dans chacune. À un <b>si</b>, les cases se séparent : en <b>vert</b> celles pour qui c'est vrai, en <b>orange</b> les autres. Ce que chaque case veut changer est dessiné en <b>pointillés</b> sur la photo : rien n'est encore fait, et personne ne regarde les pointillés des autres. Puis l'éclair fait tout. Avec ⏭ Pas à pas, tu vois chaque sous-étape ; le bouton <b>⏭ tout le bloc</b> saute directement à l'éclair.</p>
        <p class="encadre">On pourrait aussi regarder les cases une par une, dans n'importe quel ordre : comme chacune ne regarde que la <b>même photo</b>, l'ordre ne change rien au résultat.</p>
        <div class="encadre"><b>Pourquoi est-il quand même parfait ?</b> Dans l'arbre binaire, chaque case ne décide que pour <b>ses</b> murs à elle : celui du nord ou celui de l'est (c'est « chaque case a sa flèche », dans <a href="livre.html?l=labyrinthes/arbre-binaire">le livre de l'arbre binaire</a>). Elle n'a besoin de savoir ni ce que les autres ont cassé, ni dans quel ordre. Le résultat est donc le même, qu'on le fasse une case après l'autre ou toutes ensemble. Avec le même hasard, c'est même <b>exactement</b> le même labyrinthe.</div>
        <p>Les ordinateurs savent faire ça : une carte graphique a des milliers de petits calculateurs qui travaillent <b>en même temps</b>, chacun sur son petit bout d'image.</p>`,
      actions: {
        arbreEnsemble: (app, livre) => chargerPetit(app, livre, 'arbreEnsemble'),
        arbreUnParUn: (app, livre) => chargerPetit(app, livre, 'arbreUnParUn'),
      },
    },
    {
      chapitre: 'Tout d\'un coup', titre: 'Quand on ne peut pas tout faire d\'un coup',
      texte: `<p>Toutes les méthodes ne marchent pas « en même temps ». Ce programme fait grandir le labyrinthe depuis A1 : <b>pour chaque case non visitée</b>, on casse le mur vers un voisin <b>visité</b> 🎲, puis on la marque.</p>
        <p>${montre('grandirUnParUn', 'Montre-moi case par case')} Case par case, il est parfait : quand vient son tour, chaque case a déjà un voisin visité (au nord ou à l'ouest), qui vient d'être fait juste avant.</p>
        <p>${montre('grandirEnsemble', 'Montre-moi en même temps')} Cochée, c'est la catastrophe : sur la <b>photo</b>, seule A1 est visitée ! Seules B1 et A2 voient un voisin visité. Les autres ne voient <i>rien</i> à casser… et le juge montre en violet toutes les cases qu'on ne peut pas atteindre.</p>
        <p>Et certains blocs n'ont pas de sens quand tout le monde travaille à la fois : <b>la pile et la liste</b> (chacun la veut à son tour : on ne peut pas tous s'en servir en même temps), <b>déplacer le pion</b> ailleurs (il serait à plusieurs endroits à la fois !), <b>sortir de la boucle</b>. Si tu en mets un, je m'arrête gentiment et je te dis pourquoi. ${montre('serpentinEnsemble', 'Montre-moi le serpentin en même temps')}</p>
        <div class="encadre">La règle : on peut tout faire d'un coup quand chaque case peut décider <b>toute seule</b>, sans attendre les autres. Le fil d'Ariane, la promenade, la tache qui pousse, Wilson… ont chacun besoin de ce que l'étape <b>d'avant</b> a fait : ils restent une étape après l'autre.</div>`,
      actions: {
        grandirUnParUn: (app, livre) => chargerPetit(app, livre, 'grandirUnParUn'),
        grandirEnsemble: (app, livre) => chargerPetit(app, livre, 'grandirEnsemble'),
        serpentinEnsemble: (app, livre) => chargerPetit(app, livre, 'serpentinEnsemble'),
      },
    },
    {
      chapitre: 'Aller plus vite', titre: 'Les familles, en différence',
      texte: `<p>Dans <b>les familles qui fusionnent</b>, on tire une case au hasard, puis un de ses voisins. Même couleur ? On garde le mur : ce <b>tirage</b> 🎲 n'a servi à rien. À la fin, les familles sont grandes et presque tous les tirages tombent dans une même famille.</p>
        <p>Regarde le compteur sous le plateau : <b>🎲 tirages</b> (les cases tirées au sort) et <b>utiles</b> (celles qui ont mené à un mur cassé).</p>
        <p>${montre('familleNaif', 'Montre-moi le hasard naïf')} Vers la fin, le compteur des tirages s'emballe, celui des utiles avance à peine.</p>
        <p>Les blocs <b>aller en … 🎲</b> ont une deuxième ligne <b>↳</b> : parmi quelles cases on tire. Avec <b>↳ qui a un voisin d'une autre couleur</b>, puis <b>aller en un voisin 🎲 ↳ d'une autre couleur que la case courante</b>, chaque tirage casse un mur : plus besoin du « si » !</p>
        <p>${montre('familleFiltre', 'Montre-moi le hasard filtré')}</p>
        <p>Et le bloc <b>casser un mur au hasard 🎲 entre deux familles différentes</b> fait tout d'un coup : il tire directement un mur parmi ceux qui séparent deux couleurs.</p>
        <p>${montre('familleExact', 'Montre-moi Kruskal exact')}</p>
        <div class="encadre">Les trois font <b>toujours</b> un labyrinthe parfait : chaque mur cassé sépare deux familles différentes, qui fusionnent. Mais… font-elles <b>les mêmes</b> labyrinthes ? Page suivante !</div>`,
      actions: {
        familleNaif: (app, livre) => chargerPetit(app, livre, 'familleNaif'),
        familleFiltre: (app, livre) => chargerPetit(app, livre, 'familleFiltre'),
        familleExact: (app, livre) => chargerPetit(app, livre, 'familleExact'),
      },
    },
    {
      chapitre: 'Aller plus vite', titre: 'Plus vite… mais pas pareil',
      texte: `<p>La méthode de <b>Kruskal</b>, la vraie, dit : <b>chaque mur entre deux familles différentes a la même chance</b> d'être choisi. Seul le bloc <b>casser un mur au hasard entre deux familles différentes</b> fait exactement ça.</p>
        <ul>
          <li><b>Le hasard naïf</b> tire d'abord une case. Une case du <b>bord</b> n'a que 3 voisins (2 dans un coin) au lieu de 4 : quand on la tire, chacun de ses murs a plus de chances de sortir. Les murs du bord sont un peu avantagés.</li>
          <li><b>Le hasard filtré</b> change les chances autrement : une case qui n'a plus qu'<b>un seul</b> mur vers une autre couleur donne <b>ce</b> mur à chaque fois qu'on la tire, alors qu'une case qui en a quatre partage sa chance en quatre.</li>
        </ul>
        <p>Un mur avantagé est cassé plus tôt, et ça change un peu la forme des labyrinthes. Pas sur un seul : il faut en fabriquer beaucoup et compter.</p>
        <p>${montre('lancer200', `Lancer ${FOIS} fois`)} Je fabrique ${FOIS} labyrinthes avec chaque version, et je compte les <b>culs-de-sac</b> et les <b>passages le long du bord</b>.</p>
        <div class="encadre">Plus rapide n'est donc pas « pareil, en mieux » : le filtre change les chances. Les trois versions donnent des labyrinthes parfaits, mais pas tout à fait le même genre de labyrinthes.</div>`,
      actions: { lancer200: (app, livre) => lancer200(app, livre, document.querySelector('.texte button[data-action="lancer200"]')) },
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
      texte: (livre) => `<p>Écris un programme qui fait <b>toujours</b> un labyrinthe parfait avec <b>5 blocs au plus</b> (sans compter 🏁).</p>
        <p>Chaque bloc compte pour un : une ligne (aller, casser, marquer…) comme un bloc en C (répéter, tant que, si…). Les lignes rangées <i>dans</i> un bloc en C comptent aussi. Les menus ▾ ne comptent pas.</p>
        <p class="encadre">Indice : le bloc « avancer vers… en cassant le mur » fait trois choses à la fois. Et « aller en » peut sauter n'importe où, par exemple dans <i>une case visitée 🎲</i>…</p>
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
    ...PAGES_SOURIS,
  ].map((pg) => ({
    ...pg,
    async entree(app, livre) { if (pg.souris && app.passer) await app.passer('sortir'); annoncer(app, livre); },
    sortie(app) { remettreAtelier(app); },
  })),
};

// Pages 14, 15 et 22 : leur « Montre-moi » lance ou règle la course de l'enfant (pas un exemple) ; en tournant
// la page, sa course garde son plateau et son verdict (c'est son travail — décision du 19/12).
for (const n of [13, 14, 21]) {
  if (livreAtelierBlocs.pages[n]) livreAtelierBlocs.pages[n].etatGarde = 'la course de l\'enfant garde son plateau et son verdict quand on tourne la page (c\'est son travail)';
}
export default livreAtelierBlocs;

/** Le message « Voici le programme de… » (après « Voir en blocs ») : dit une seule fois, sur la première page ouverte */
function annoncer(app, livre) {
  if (app && app.annonce) { livre.dire(app.annonce); app.annonce = null; }
}

