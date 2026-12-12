// SPDX-License-Identifier: LGPL-3.0-or-later
// Le carnet d'écrivain : idées, personnages, lieux, plan (début / milieu / fin) et « ma recette ».
// Partagé par tous les livres de la planche (bouton « 📓 Ranger dans mon carnet »), gardé sur l'appareil seulement.
import { lireStockage, garderStockage } from './commun.js';

export const CLE_CARNET = 'exploratheque.creer.carnet';
export const RUBRIQUES = [
  { id: 'idees', titre: 'Idées', icone: '💡', aide: 'Une idée, un « Et si… ? », une image qui te trotte dans la tête.' },
  { id: 'personnages', titre: 'Personnages', icone: '🧑‍🎤', aide: 'Qui est-ce ? Que veut-il ? Qu\'est-ce qui l\'en empêche ?' },
  { id: 'lieux', titre: 'Lieux', icone: '🗺️', aide: 'Où se passe l\'histoire ? Ce qu\'on y voit, entend, sent.' },
  { id: 'plan', titre: 'Plan', icone: '🧭', aide: 'Les grandes étapes : début, milieu, fin.' },
  { id: 'recette', titre: 'Ma recette', icone: '🍲', aide: 'Les méthodes que tu aimes mélanger, dans ton ordre.' },
];
export const PARTIES = [
  { id: 'debut', titre: 'Début' },
  { id: 'milieu', titre: 'Milieu' },
  { id: 'fin', titre: 'Fin' },
];

export function carnetVide() {
  return { idees: [], personnages: [], lieux: [], plan: { debut: [], milieu: [], fin: [] }, recette: [] };
}

/** Remet d'aplomb un carnet lu sur l'appareil (vieux ou abîmé) */
export function normaliser(c) {
  const v = carnetVide();
  if (!c || typeof c !== 'object') return v;
  for (const r of ['idees', 'personnages', 'lieux', 'recette']) if (Array.isArray(c[r])) v[r] = c[r].filter((x) => x && typeof x === 'object');
  if (c.plan && typeof c.plan === 'object') for (const p of PARTIES) if (Array.isArray(c.plan[p.id])) v.plan[p.id] = c.plan[p.id].map(String);
  return v;
}

const nouvelId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Ajoute une entrée (sans doublon exact). Renvoie true si quelque chose a été ajouté. */
export function ajouter(c, rubrique, entree) {
  if (rubrique === 'plan') {
    const partie = entree.partie || 'milieu';
    if (!entree.texte || c.plan[partie].includes(entree.texte)) return false;
    c.plan[partie].push(entree.texte);
    return true;
  }
  const cle = JSON.stringify({ ...entree, id: undefined });
  if (c[rubrique].some((e) => JSON.stringify({ ...e, id: undefined }) === cle)) return false;
  c[rubrique].push({ id: nouvelId(), ...entree });
  return true;
}

export function retirer(c, rubrique, id) { c[rubrique] = c[rubrique].filter((e) => e.id !== id); }

/** Le carnet entier en texte (pour l'imprimer ou le copier) */
export function enTexte(c) {
  const l = ['MON CARNET D\'ÉCRIVAIN', ''];
  if (c.idees.length) l.push('IDÉES', ...c.idees.map((e) => `- ${e.texte}`), '');
  if (c.personnages.length) l.push('PERSONNAGES', ...c.personnages.map((e) => `- ${e.nom || '?'}${e.veut ? ` : veut ${e.veut}` : ''}${e.obstacle ? ` ; mais ${e.obstacle}` : ''}${e.note ? ` (${e.note})` : ''}`), '');
  if (c.lieux.length) l.push('LIEUX', ...c.lieux.map((e) => `- ${e.nom || '?'}${e.note ? ` : ${e.note}` : ''}`), '');
  if (PARTIES.some((p) => c.plan[p.id].length)) {
    l.push('PLAN');
    for (const p of PARTIES) if (c.plan[p.id].length) l.push(`${p.titre} :`, ...c.plan[p.id].map((t) => `  - ${t}`));
    l.push('');
  }
  if (c.recette.length) l.push('MA RECETTE', ...c.recette.map((e, i) => `${i + 1}. ${e.texte}`), '');
  return l.join('\n');
}

// ---------- Stockage (navigateur seulement) ----------
export function lireCarnet() { return normaliser(lireStockage(CLE_CARNET, null)); }
export function garderCarnet(c) { return garderStockage(CLE_CARNET, c); }
/** Range une entrée dans le carnet de l'appareil ; renvoie true si elle est nouvelle */
export function ranger(rubrique, entree) {
  const c = lireCarnet();
  const ok = ajouter(c, rubrique, entree);
  garderCarnet(c);
  return ok;
}
