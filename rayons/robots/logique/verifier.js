// SPDX-License-Identifier: LGPL-3.0-or-later
// Le juge des niveaux : table de vérité (portes, aiguillages), chronogramme attendu (mémoire) ou programmes d'essai
// (le processeur, vague 4 : logique/ordinateur.js).
// Module pur (aucun document).
//   verifierNiveau(niveau, schema, boites) → { ok, lignes?, instants?, faute?, phrase }
//     phrase : ce qui ne va pas, en mots d'enfant — un RÉSULTAT (« avec A = 1, S devrait s'allumer »), jamais le montage.
import { lignesVerite, derouler, premiereErreur, compiler } from './moteur.js';
import { casDe, MAX_TOUS } from './niveaux.js';
import { PORTES } from './moteur.js';
import { verifierProcesseur } from './ordinateur.js';
import { verifierProcesseur2 } from './ordinateur2.js';

const OPTIONS = { rapide: true };

/** Les pièces interdites dans un niveau « seulement » */
function interdites(niveau, schema) {
  if (!niveau.seulement) return [];
  const permis = new Set([...niveau.seulement, 'interrupteur', 'lampe', 'horloge']);
  return schema.pieces.filter((p) => !permis.has(p.type));
}

const nomPiece = (p) => (PORTES[p.type] ? PORTES[p.type].nom : p.type === 'boite' ? p.boite : p.type);
const decrire = (e) => Object.entries(e).filter(([k]) => k !== 'H').map(([k, v]) => `${k} = ${v}`).join(', ');

export function verifierNiveau(niveau, schema, boites = {}) {
  const mauvaises = interdites(niveau, schema);
  if (mauvaises.length) return { ok: false, phrase: `Dans ce niveau, on n'a droit qu'aux portes ${niveau.seulement.map((t) => PORTES[t].nom).join(', ')}. Enlève : ${[...new Set(mauvaises.map(nomPiece))].join(', ')}.` };
  const v = niveau.verif;
  if (v.programmes) return verifierProcesseur(niveau, schema, boites);
  if (v.programmes2) return verifierProcesseur2(niveau, schema, boites);
  if (v.table) {
    // toutes les lignes jusqu'à 12 fils d'entrée ; au-delà, 3 000 cas choisis (le test les fait toutes)
    const lignes = lignesVerite(schema, boites, casDe(niveau), OPTIONS);
    const faute = premiereErreur(lignes, v.table);
    const tous = (niveau.entrees || []).reduce((s, e) => s + (e.largeur || 1), 0) <= MAX_TOUS;
    if (!faute) return { ok: true, lignes, phrase: tous ? 'Toutes les lignes de la table sont justes !' : `Les ${String(lignes.length).replace(/\B(?=(\d{3})+$)/g, '\u00a0')} cas essayés (dont les plus piégeux) sont justes !` };
    if (!faute.stable) return { ok: false, lignes, faute, phrase: `Avec ${decrire(faute.entrees)}, ton circuit n'arrête pas de changer : il oscille. Une boucle quelque part ?` };
    const [nm, attendu] = Object.entries(faute.attendu).find(([k, x]) => faute.sorties[k] !== x);
    return { ok: false, lignes, faute, phrase: `Avec ${decrire(faute.entrees)}, ${nm} vaut ${faute.sorties[nm]} mais devrait valoir ${attendu}.` };
  }
  const instants = derouler(schema, boites, v.suite, OPTIONS);
  const att = attenduDe(v, instants);
  for (let k = 0; k < instants.length; k++) {
    const a = att[k];
    if (!instants[k].stable) return { ok: false, instants, k, phrase: `À l'instant ${k + 1}, ton circuit n'arrête pas de changer : il oscille.` };
    if (!a) continue;
    for (const [nm, x] of Object.entries(a)) {
      if (instants[k].sorties[nm] !== x) return { ok: false, instants, k, phrase: `À l'instant ${k + 1} du chronogramme, ${nm} vaut ${instants[k].sorties[nm]} mais devrait valoir ${x}. Regarde où ta courbe quitte la courbe en pointillés.` };
    }
  }
  return { ok: true, instants, phrase: 'Ton chronogramme suit exactement celui qu\'on attendait !' };
}

/**
 * Le chronogramme attendu, instant par instant ({ Q: 1 } ou null = « on ne regarde pas »).
 * Pour un compteur (verif.compte), il part de la valeur du montage au premier instant puis avance de 1 à chaque tic.
 */
export function attenduDe(v, instants) {
  if (!v.compte) return v.attendu;
  const nm = v.compte;
  let n = instants && instants[0] ? instants[0].sorties[nm] : 0;
  const w = 4;
  return v.suite.map((x, k) => {
    if (k > 0 && x.H === 1 && v.suite[k - 1].H === 0) n = (n + 1) % (1 << w);
    return { [nm]: n };
  });
}

/** Le circuit compile-t-il sans souci ? (pour le test et le labo) */
export const essai = (schema, boites) => compiler(schema, boites, OPTIONS);
