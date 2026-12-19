// SPDX-License-Identifier: LGPL-3.0-or-later
// Dans un livre : sa place dans les parcours.
//   - barre du haut : « 🧭 n / N » vers l'arbre du parcours (seulement si le livre est dans un parcours) ;
//   - dernière page : « Avant ce livre : … / Après ce livre, tu peux : … » (pour tout livre qui a des prérequis ou des suites),
//     et le livre suivant conseillé du parcours.
// Chargé par commun/livre.js après l'ouverture du livre (import dynamique : un souci ici n'empêche jamais de lire).
import { el } from './outils.js';
import { toutesProgressions } from './progression.js';
import { livres, avant, apres, adresse, parcoursDe, parcoursChoisi, arbre, suivant, nombreLus } from './parcours-graphe.js';

/** Le parcours à montrer pour ce livre : celui du joueur s'il contient le livre, sinon le premier qui le contient */
function parcoursPour(cle) {
  const tous = parcoursDe(cle);
  const choisi = parcoursChoisi();
  return tous.find((p) => p.id === choisi?.id) || tous[0] || null;
}

function lien(cle, prog) {
  const l = livres.get(cle);
  const lu = prog[cle]?.termine;
  return el('a', { class: 'lien-livre', href: adresse(cle), 'data-livre': cle }, `${lu ? '✔ ' : ''}${l.livre.icone ? `${l.livre.icone} ` : ''}« ${l.livre.titre} »`);
}
const liste = (cles, prog) => cles.flatMap((c, i) => (i ? [', ', lien(c, prog)] : [lien(c, prog)]));

export function brancher(livre) {
  const cle = livre.chemin;
  if (!livres.has(cle) || livre.cle !== cle) return; // fiches à paramètre (ex. un élément) : pas dans les parcours
  const avants = avant(cle), apress = apres(cle);
  const def = parcoursPour(cle);

  if (def) {
    const a = arbre(def);
    const prog = toutesProgressions();
    const b = el('a', {
      class: 'bouton vers-parcours', href: `parcours.html?p=${def.id}&l=${cle}`,
      title: `Ce livre est dans le parcours « ${def.titre} » (${nombreLus(a, prog)} livres lus sur ${a.cles.size}) : voir l'arbre`,
    }, '🧭', el('span', { class: 'vers-parcours-texte' }, ` ${def.titre.length > 26 ? 'Parcours' : def.titre}`));
    livre.barre.insertBefore(b, livre.barre.querySelector('h1'));
  }

  if (!avants.length && !apress.length && !def) return;
  livre.finDeLivre = () => {
    // À la dernière page, le livre compte déjà comme lu (commun/livre.js l'écrit juste après le dessin)
    const prog = { ...toutesProgressions(), [cle]: { termine: true } };
    const bloc = el('div', { class: 'fin-parcours' }, el('h3', {}, '🧭 Et maintenant ?'));
    if (avants.length) bloc.append(el('p', { class: 'fin-avant' }, el('b', {}, 'Avant ce livre : '), ...liste(avants, prog)));
    if (apress.length) bloc.append(el('p', { class: 'fin-apres' }, el('b', {}, 'Après ce livre, tu peux lire : '), ...liste(apress, prog)));
    if (def) {
      const a = arbre(def);
      const s = suivant(a, prog);
      bloc.append(el('p', { class: 'fin-suivant' }, `Dans le parcours ${def.icone} « ${def.titre} » : ${nombreLus(a, prog)} / ${a.cles.size} livres. `,
        s ? el('a', { class: 'bouton principal suivant-parcours', href: adresse(s), 'data-livre': s }, `👉 Livre suivant du parcours : ${livres.get(s).livre.titre}`)
          : el('b', {}, '🎉 Tu as lu tout le parcours !'),
        ' ', el('a', { href: `parcours.html?p=${def.id}&l=${cle}` }, 'Voir l\'arbre')));
    }
    return bloc;
  };
  if (livre.page === livre.pages.length - 1) livre.majTexte();
}
