// SPDX-License-Identifier: LGPL-3.0-or-later
// Le « mode scientifique » de l'atelier des machines mystères (demande du 13/12) : pas de liste d'idées, pas d'indice.
// L'enfant fait des essais (son carnet de laboratoire), écrit son MODÈLE avec les blocs, et le soumet à la machine.
// La machine ne dit jamais « c'est la bonne règle » : elle pose de NOUVELLES QUESTIONS (des essais jamais faits) où il
// faut prédire sa réponse. Si le modèle se trompe quelque part, une de ces questions est justement un cas où il se
// trompe (un contre-exemple : une expérience, pas un indice). S'il les prédit toutes : « modèle utile pour l'instant »
// (jamais « vrai », « juste » ni « prouvé » : un modèle est plus ou moins utile ; l'issue interne s'appelle encore 'solide').
// Puis la science continue : le modèle le plus simple (nombre de blocs), d'autres questions, moins d'essais.
// Module pur (sans page) : tests/science-machines-check.mjs l'importe tel quel.
import { MONDES, essaisDe, desaccord, compiler, versArbre, nettoyerArbre, lire, decoder } from './briques.js';
import { entree, machineDeBibliotheque, machineInventee, machineDuJour, versMachine } from './atelier-regles.js';

/** Le nombre de questions d'une mise à l'épreuve */
export const NB_QUESTIONS = 5;
/** Sur cent questions « difficiles », combien viennent des essais ordinaires (le reste : de nouvelles sortes d'essais) */
const PART_ORDINAIRES = 0.7;
/** Combien de désaccords on regarde avant d'en choisir un pour une question */
const DESACCORDS_MAX = 24;
/** Combien de tirages au plus pour trouver des questions difficiles */
const TIRAGES_MAX = 4000;

/**
 * La taille d'un modèle : le nombre de blocs posés dans la machine 🤖 (une condition = 1 bloc, un bloc en C = 1 bloc,
 * plus ce qu'il contient). Les blocs en C vides ne comptent pas, la machine elle-même non plus.
 */
export function tailleModele(regle) {
  const a = nettoyerArbre(versArbre(regle).a);
  if (!a) return 0;
  const compter = (n) => (n.t === 'l' ? 1 : 1 + n.e.reduce((s, x) => s + compter(x), 0));
  return a.t === 'et' ? a.e.reduce((s, x) => s + compter(x), 0) : compter(a);
}

/** La taille du modèle de la machine elle-même (le plus simple connu) */
export const tailleReference = (machine) => tailleModele(machine.briques);

export const memeEssai = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const memeModele = (a, b) => !!a && !!b && JSON.stringify(nettoyerArbre(versArbre(a).a)) === JSON.stringify(nettoyerArbre(versArbre(b).a));

/** Tous les essais connus : l'exemple de départ (qui dit OUI), puis le carnet */
export const carnetComplet = (machine, essais) => [{ t: machine.exemple, oui: true, depart: true }, ...essais];

/** Le premier essai du carnet que le modèle contredit : { i (0 = l'exemple de départ, sinon n° de l'essai), t, oui, modele } ou null */
export function contreditCarnet(machine, f, essais) {
  const tous = carnetComplet(machine, essais);
  const i = tous.findIndex((e) => f(e.t) !== e.oui);
  return i < 0 ? null : { i, t: tous[i].t, oui: tous[i].oui, modele: !tous[i].oui };
}

/** Le modèle répond-il exactement comme la machine, sur tous les cas (ou un très grand nombre, voir briques.js) ? */
export const equivalent = (machine, f) => !desaccord(essaisDe(machine.monde), machine.f, f);

/** Des cas où le modèle et la machine ne sont pas d'accord (les plus petits d'abord), hors des essais déjà faits */
export function desaccords(machine, f, deja = [], max = DESACCORDS_MAX) {
  for (const etage of essaisDe(machine.monde)) {
    const t = [];
    for (const x of etage) {
      if (f(x) !== machine.f(x) && !deja.some((d) => memeEssai(d, x))) { t.push(x); if (t.length >= max) break; }
    }
    if (t.length) return t;
  }
  return [];
}

/**
 * Des questions « difficiles » : des essais jamais faits, où au moins une idée simple (les rivales de la machine) se
 * tromperait. Moitié OUI, moitié NON autant que possible. Surtout des essais ordinaires, parfois de nouvelles sortes
 * d'essais (grands nombres, mots inventés…).
 */
export function casDifficiles(machine, deja, n, alea) {
  const etages = essaisDe(machine.monde);
  const rivales = (machine.idees || []).filter((id) => id !== machine.regle).map((id) => machine.regles[id].f);
  const pris = [];
  const voulu = { true: Math.ceil(n / 2), false: Math.floor(n / 2) };
  const tirer = () => {
    const etage = etages.length > 1 && alea() > PART_ORDINAIRES ? etages[1] : etages[0];
    return etage[Math.floor(alea() * etage.length)];
  };
  const nouveau = (t) => !deja.some((d) => memeEssai(d, t)) && !pris.some((d) => memeEssai(d, t));
  for (let k = 0; k < TIRAGES_MAX && pris.length < n; k++) {
    const t = tirer();
    if (!nouveau(t)) continue;
    const oui = machine.f(t);
    if (voulu[oui] <= 0 && k < TIRAGES_MAX / 2) continue;
    if (rivales.length && k < TIRAGES_MAX / 2 && !rivales.some((g) => g(t) !== oui)) continue;
    pris.push(t); voulu[oui]--;
  }
  return pris;
}

/**
 * Les nouvelles questions pour un modèle : n essais jamais faits. Si le modèle se trompe quelque part, une des
 * questions (parmi les trois premières) est un cas où il se trompe. Chaque question : { t, oui (machine), modele }.
 */
export function poserQuestions(machine, f, deja, alea, n = NB_QUESTIONS) {
  const fautes = desaccords(machine, f, deja);
  const piege = fautes.length ? fautes[Math.floor(alea() * Math.min(fautes.length, 8))] : null;
  const qs = casDifficiles(machine, piege ? [...deja, piege] : deja, piege ? n - 1 : n, alea);
  if (piege) qs.splice(Math.floor(alea() * Math.min(3, qs.length + 1)), 0, piege);
  return qs.map((t) => ({ t, oui: machine.f(t), modele: f(t) }));
}

/** Le bilan scientifique (pas une note) : essais, questions, versions, taille du dernier modèle */
export function bilanLabo(etat) {
  const derniere = etat.versions[etat.versions.length - 1];
  return {
    essais: etat.essais.filter((e) => !e.q).length,
    questions: etat.essais.filter((e) => e.q).length,
    versions: etat.versions.length,
    taille: derniere ? derniere.taille : 0,
    solide: etat.versions.some((v) => v.issue === 'solide'),
    simple: etat.versions.some((v) => v.issue === 'solide' && v.simple),
  };
}

// =====================================================================
// Retrouver une machine par son identifiant (pour reprendre une séance gardée, ou passer du mode guidé au mode scientifique)
// =====================================================================
/** La machine n° 1 de Wason (« La machine mystère ») écrite en briques : trois nombres qui montent, exemple 2 – 4 – 6 */
export function machineWason() {
  const idees = ['tout monte', 'tout pas:2', 'chaque pair', 'tout milieuEntre', 'tout somme3', 'tout differents', 'chaque inf:10'].map((r) => lire('nombres', r));
  return versMachine({ id: 'wason', m: 'nombres', niv: 1, regle: idees[0], exemple: [2, 4, 6], idees });
}

export function machineParId(id) {
  if (id === 'wason') return machineWason();
  const e = entree(id);
  if (e) return machineDeBibliotheque(e);
  let x = /^gen-([a-z]+)-(\d)-(\d+)$/.exec(id);
  if (x && MONDES[x[1]]) return machineInventee(x[1], Number(x[2]), Number(x[3]));
  x = /^jour-(\d{4}-\d\d-\d\d)$/.exec(id);
  if (x) return machineDuJour(x[1]);
  x = /^fab-(.+)$/.exec(id);
  if (x) {
    const d = decoder(x[1]);
    if (!d) return null;
    const m = versMachine({ id, m: d.regle.m, regle: d.regle, exemple: d.exemple, idees: [], nom: d.nom });
    m.code = x[1];
    return m;
  }
  return null;
}

export { compiler };
