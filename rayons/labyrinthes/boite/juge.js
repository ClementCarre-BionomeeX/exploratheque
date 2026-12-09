// Le juge : rejoue la méthode de référence avec LES DÉS DE L'ENFANT et compare ses gestes.
//
//   const v = juger(methode, colonnes, lignes, journal.entrees);
//   v.ok        tout est juste et fini
//   v.erreur    { indice, fait, attendu, sorte, message, ensuite } — la première fois que
//               l'enfant a CONTINUÉ sur un mauvais état (les erreurs défaites sont oubliées)
//   v.manque    { attendu, message } — c'était juste, mais pas fini
//   v.eff       les entrées effectives (après les « annuler ») ; v.erreur.indice pointe dedans
//
// Règles pour les dés : quand la méthode demande un dé, on prend le DERNIER lancer de cette sorte
// fait juste avant le geste suivant (relancer avant d'agir n'est pas une faute). Les lancers d'une
// autre sorte placés après lui restent pour les demandes suivantes (pièce puis dé de la série).
// Un lancer inutile (pas demandé par la méthode) est ignoré.

import { effectif } from './journal.js';
import { memeAction, nomCase } from './modele.js';
import { nouveauPlateau, appliquer, decrire } from './methode.js';
import { facesDe } from './des.js';

const nomDe = (d) => {
  if (d.de === 'nombre') return `le dé à ${facesDe(d).length} faces`;
  return { piece: 'la pièce', direction: 'le dé des directions', case: 'le dé des cases', mur: 'le dé des murs' }[d.de] || 'le dé';
};

export function juger(methode, colonnes, lignes, entrees) {
  const eff = effectif(entrees);
  const ref = nouveauPlateau(methode, colonnes, lignes);
  const lab = ref.lab;
  const dire = (a) => decrire(methode, lab, a);
  const ici = () => (ref.courante !== null && ref.courante !== undefined ? `La case courante était <b>${nomCase(lab, ref.courante)}</b>. ` : '');
  const gen = methode.etapes(ref);
  let r = gen.next();
  let pos = 0;
  const lancers = []; // valeurs de dés utilisées, dans l'ordre

  const actionsApres = (k) => eff.slice(k + 1).filter((e) => e.type !== 'de').length;
  const suite = (k) => {
    const n = actionsApres(k);
    return n ? `<br>Ensuite tu as continué ${n} fois à partir de cet état faux : tout ce qui suit est construit dessus.` : '';
  };
  const erreur = (indice, fait, attendu, sorte, message) => ({
    ok: false, eff, lancers, plateauReference: ref,
    erreur: { indice, fait, attendu, sorte, message: message + suite(indice), ensuite: actionsApres(indice) },
  });

  while (!r.done) {
    const e = r.value;
    if (e.type === 'de') {
      let k = pos; let dernier = -1;
      while (k < eff.length && eff[k].type === 'de') { if (eff[k].de === e.de) dernier = k; k++; }
      if (dernier < 0) {
        if (k >= eff.length) return { ok: false, eff, lancers, plateauReference: ref, manque: { attendu: e, message: `Ce n'est pas encore fini. ${ici()}La suite : lancer ${nomDe(e)}. <i>${e.texte || ''}</i>` } };
        return erreur(k, eff[k], e, 'de-oublie',
          `${ici()}Tu as voulu ${dire(eff[k])} <b>sans lancer ${nomDe(e)}</b>. Il fallait d'abord le lancer : c'est le hasard qui choisit. <i>${e.texte || ''}</i>`);
      }
      const faces = facesDe(e);
      const lancer = eff[dernier];
      if ((lancer.faces && lancer.faces !== faces.length) || !faces.includes(lancer.valeur)) {
        return erreur(dernier, lancer, e, 'de-faux',
          `${ici()}Tu as lancé un dé à ${lancer.faces} faces, mais il en fallait ${faces.length}. <i>${e.texte || ''}</i>`);
      }
      lancers.push(lancer.valeur);
      pos = dernier + 1; // les lancers d'autres dés qui suivent servent aux demandes suivantes
      r = gen.next(lancer.valeur);
      continue;
    }
    while (pos < eff.length && eff[pos].type === 'de') pos++; // lancers inutiles : ignorés
    if (pos >= eff.length) {
      // Fini plus tôt ? Accepté si tout ce qui reste est facultatif.
      let reste = e;
      while (!r.done && r.value.type !== 'de' && r.value.facultatif) { appliquer(methode, ref, r.value); r = gen.next(); reste = r.value; }
      if (r.done) break;
      return { ok: false, eff, lancers, plateauReference: ref, manque: { attendu: reste, message: `Ce n'est pas encore fini. ${ici()}La suite : ${reste.type === 'de' ? `lancer ${nomDe(reste)}` : dire(reste)}. <i>${reste.texte || ''}</i>` } };
    }
    const fait = eff[pos];
    if (!memeAction(fait, e)) {
      return erreur(pos, fait, e, 'action',
        `${ici()}Tu as voulu <b>${dire(fait)}</b>.<br>Il fallait <b>${dire(e)}</b>. <i>${e.texte || ''}</i>`);
    }
    appliquer(methode, ref, e);
    pos++;
    r = gen.next();
  }
  while (pos < eff.length && eff[pos].type === 'de') pos++;
  if (pos < eff.length) {
    return erreur(pos, eff[pos], { type: 'fin' }, 'en-trop', `Le labyrinthe était déjà fini, mais tu as encore voulu <b>${dire(eff[pos])}</b>.`);
  }
  return { ok: true, eff, lancers, plateauReference: ref };
}

/** Pour les tests : la prochaine étape attendue si tout est juste jusque-là (ou null) */
export function prochaineEtape(methode, colonnes, lignes, entrees) {
  const v = juger(methode, colonnes, lignes, entrees);
  if (v.manque) { const a = { ...v.manque.attendu }; delete a.texte; return a; }
  return null;
}

