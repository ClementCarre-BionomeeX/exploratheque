// SPDX-License-Identifier: LGPL-3.0-or-later
// « Rendre une histoire meilleure » : six paires de petites BD, une version « avant » puis une version « après »,
// avec ce qui a changé. Chaque BD s'ouvre dans l'atelier pour la modifier soi-même.
import { el } from '../../../commun/outils.js';
import { dessinerPlanche, adresseExemple } from '../bd/format.js';
import { PAIRES, cadreCases } from '../histoire/exemples-source.js';
import { JAMAIS_OBLIGE, avecLisMoi } from '../histoire/commun.js';
import { sourceHTML } from '../histoire/faits.js';

const cache = new Map();
async function chargerExemple(id) {
  if (!cache.has(id)) cache.set(id, fetch(new URL(`../histoire/exemples/${id}.json`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(`exemple ${id} introuvable`); return r.json(); }));
  return cache.get(id);
}

function monter(zone, livre) {
  const app = {};
  const onglets = el('div', { class: 'hs-onglets' });
  const scene = el('div', { class: 'hs-exemples' });
  zone.append(onglets, scene);

  async function bd(id, etiquette, classe) {
    const cadre = el('div', { class: 'hs-bd-planche' });
    const bloc = el('figure', { class: `hs-bd ${classe}`, 'data-exemple': id },
      el('figcaption', {}, el('span', { class: 'hs-badge-version' }, etiquette),
        el('a', { class: 'bouton', href: adresseExemple(id), 'data-role': 'atelier' }, '✏️ Ouvrir dans l\'atelier BD')), cadre);
    const doc = await chargerExemple(id);
    const svg = dessinerPlanche(cadre, doc);
    const b = cadreCases(doc);
    svg.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`);
    return bloc;
  }

  app.paire = async (id) => {
    const p = PAIRES.find((x) => x.id === id);
    for (const b of onglets.children) b.classList.toggle('actif', b.dataset.paire === id);
    app.actuelle = id;
    const [avant, apres] = await Promise.all([bd(`${id}-mauvais`, '1. Une première idée', 'avant'), bd(`${id}-bon`, '2. On peut faire autrement : voilà une idée', 'apres')]);
    if (app.actuelle !== id) return;
    scene.replaceChildren(el('h3', { class: 'hs-titre-paire' }, p.titre), avant, el('div', { class: 'hs-transformation' }, '⬇️ on transforme ⬇️'), apres);
    livre.signaler('paire', id);
  };
  onglets.append(...PAIRES.map((p, i) => el('button', { type: 'button', 'data-paire': p.id, onclick: () => { livre.allerA(i + 1); } }, `${i + 1}. ${p.titre}`)));
  return app;
}

const pagePaire = (id, plus = '') => {
  const p = PAIRES.find((x) => x.id === id);
  return {
    chapitre: 'Les exemples', titre: p.titre,
    texte: `<p><b>Dans la première BD :</b> ${p.pourquoi}</p><p><b>Dans la deuxième :</b> ${p.change}</p>${plus}
      <p class="hs-dit">Appuie sur <b>✏️ Ouvrir dans l'atelier BD</b> pour la changer à ta façon.</p>`,
    entree(app) { app.paire(id); },
  };
};

export default avecLisMoi({
  titre: 'Rendre une histoire meilleure',
  sousTitre: 'six petites BD transformées',
  monter,
  pages: [
    {
      chapitre: 'Avant de commencer', titre: 'Une histoire, ça se transforme',
      texte: `<p>Même les grands auteurs ne réussissent pas leur histoire du premier coup. Ils écrivent une première version, la relisent, puis la <b>transforment</b>.</p>
        <p>Dans ce livre, six petites BD : une <b>première idée</b>, puis une <b>autre façon</b> de la raconter. On t'explique ce qui a changé.</p>
        <p>Ce ne sont pas des règles ! La première version n'est pas « interdite » : on peut faire autrement, voilà une idée.</p>
        ${JAMAIS_OBLIGE}`,
      entree(app) { app.paire('probleme'); },
    },
    pagePaire('probleme', '<p>C\'est l\'<b>élément perturbateur</b> du <a href="livre.html?l=creer/histoire-chemin">chemin d\'une histoire</a> : ce qui casse l\'équilibre du début.</p>'),
    pagePaire('but', '<p>Souvenir du <a href="livre.html?l=creer/histoire-heros">premier livre</a> : un héros, ce qu\'il <b>veut</b>, et <b>pourquoi</b>.</p>'),
    pagePaire('montrer', `<p>Les auteurs appellent ça « <b>montrer plutôt que dire</b> » : faire vivre l'histoire par les actions, les paroles, les visages, plutôt que de l'expliquer.</p>
      <p>On attribue souvent cette idée à l'écrivain russe Anton Tchekhov : « Ne me dis pas que la lune brille ; montre-moi son reflet sur un morceau de verre. » (on ne sait pas s'il l'a dit exactement comme ça).</p>
      ${sourceHTML('montrerDef', 'tchekhov')}`),
    pagePaire('dialogue', '<p>Astuces : lis tes bulles <b>à voix haute</b>. Si ça sonne bizarre, raccourcis. Et inutile qu\'un personnage dise ce que l\'autre sait déjà.</p>'),
    pagePaire('fin', `<p>Une solution qui tombe du ciel, les grands l'appellent un <i>deus ex machina</i>, du latin : « le dieu sorti de la machine ». Au théâtre de la Grèce antique, une grue faisait descendre un acteur qui jouait un dieu pour régler l'histoire.</p>
      ${sourceHTML('deusMot', 'deusSens')}`),
    pagePaire('rythme', '<p>En BD, une petite case passe vite ; une grande case donne le temps de regarder. Une case <b>muette</b> (sans texte) fait comme un silence.</p>'),
    {
      chapitre: 'À toi', titre: 'À toi de transformer',
      texte: `<p>Choisis une BD, appuie sur <b>✏️ Ouvrir dans l'atelier BD</b>, et change-la : une autre fin, d'autres bulles, un autre problème…</p>
        <p>Tu peux aussi prendre une <b>première idée</b> et la rendre meilleure autrement que nous !</p>
        <div class="encadre retiens">Un problème, un but clair, montrer plutôt que dire, des dialogues vivants, une fin qui vient du héros, un rythme qui ralentit au bon moment : <b>des idées pour s'aider</b>, pas des règles.</div>
        ${JAMAIS_OBLIGE}`,
      entree(app) { app.paire(app.actuelle || 'probleme'); },
      etatGarde: 'on garde la dernière paire de BD regardée : c\'est celle que l\'enfant va transformer',
    },
  ],
});
