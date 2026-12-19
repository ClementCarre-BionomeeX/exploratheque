// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « Mélanger les méthodes : mon carnet d'écrivain » : la plupart des écrivains mélangent ;
// fabrique ta recette ; et le carnet (idées, personnages, lieux, plan) que remplissent aussi les autres livres.
// Tout est gardé sur l'appareil ; imprimable ; le plan peut partir dans l'atelier de BD.
import { el } from '../../../commun/outils.js';
import { preparer, mot, source, libre, imprimer } from '../methodes/commun.js';
import * as K from '../methodes/carnet.js';

export const METHODES = [
  { id: 'etsi', texte: '❓ Une question « Et si… ? »', livre: 'methode-debut' },
  { id: 'perso', texte: '🧑 Un personnage et ce qu\'il veut', livre: 'methode-debut' },
  { id: 'image', texte: '🖼️ Partir d\'une image ou d\'un lieu', livre: 'methode-debut' },
  { id: 'fin', texte: '🏁 Choisir la fin', livre: 'methode-fin' },
  { id: 'fil', texte: '🧵 Remonter le fil depuis la fin', livre: 'methode-fin' },
  { id: 'indices', texte: '🔎 Placer des indices', livre: 'methode-fin' },
  { id: 'flocon', texte: '❄️ Faire grandir un flocon', livre: 'methode-flocon' },
  { id: 'cartes', texte: '🃏 Ranger des cartes de scènes', livre: 'methode-flocon' },
  { id: 'jet', texte: '✏️ Écrire un premier jet sans s\'arrêter', livre: 'methode-debut' },
  { id: 'de', texte: '🎲 Lancer le dé des surprises', livre: 'methode-debut' },
  { id: 'voix', texte: '🔊 Relire à voix haute', livre: 'methode-debut' },
  { id: 'reecrire', texte: '✂️ Réécrire', livre: 'methode-debut' },
  { id: 'contrainte', texte: '🔤 S\'imposer une contrainte', livre: 'methode-contraintes' },
  { id: 'plusieurs', texte: '👥 Écrire à plusieurs', livre: 'methode-contraintes' },
  { id: 'bd', texte: '🎨 Dessiner la BD', livre: 'atelier-bd' },
];
// Des recettes d'exemple (inventées) : chacun mélange à sa façon
export const RECETTES = [
  { titre: 'Le jardinier prudent', etapes: ['etsi', 'jet', 'fin', 'reecrire'] },
  { titre: 'L\'architecte détective', etapes: ['fin', 'fil', 'indices', 'cartes', 'jet', 'voix'] },
  { titre: 'L\'explorateur farceur', etapes: ['image', 'de', 'jet', 'contrainte', 'reecrire'] },
];
const texteMethode = (id) => (METHODES.find((m) => m.id === id) || {}).texte || id;

function monter(zone, livre) {
  const app = { rubrique: 'recette', c: K.lireCarnet(), confirmer: false };
  const onglets = el('div', { class: 'em-onglets em-onglets-carnet' });
  const corps = el('div', { class: 'em-carnet' });
  const actions = el('div', { class: 'em-boutons' });
  zone.append(onglets, corps, actions);

  const garder = () => { K.garderCarnet(app.c); livre.signaler('carnet', app.rubrique); };
  app.recharger = () => { app.c = K.lireCarnet(); app.dessiner(); };
  window.addEventListener('storage', (e) => { if (e.key === K.CLE_CARNET) app.recharger(); });

  const champ = (attrs) => el('input', { type: 'text', class: 'em-champ', ...attrs });
  const supprimer = (rubrique, id) => el('button', { class: 'petit', 'aria-label': 'Enlever', title: 'Enlever', onclick: () => { K.retirer(app.c, rubrique, id); garder(); app.dessiner(); } }, '✖');

  const vues = {
    idees() {
      const t = champ({ placeholder: 'Une idée, un « Et si… ? »…', 'aria-label': 'Nouvelle idée', 'data-champ': 'idee' });
      const ajouter = () => { if (K.ajouter(app.c, 'idees', { texte: t.value.trim() }) && t.value.trim()) { garder(); app.dessiner(); } else t.focus(); };
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter') ajouter(); });
      return [el('div', { class: 'em-ligne' }, t, el('button', { class: 'principal', onclick: ajouter }, '+ Ajouter')),
        el('ul', { class: 'em-liste-carnet' }, ...app.c.idees.filter((x) => x.texte).map((x) => el('li', {}, el('span', {}, x.texte), supprimer('idees', x.id))))];
    },
    personnages() {
      const nom = champ({ placeholder: 'Qui ? (ex. une sorcière distraite)', 'aria-label': 'Qui', 'data-champ': 'nom' });
      const veut = champ({ placeholder: 'Veut… (ex. ouvrir une boulangerie)', 'aria-label': 'Ce qu\'il veut', 'data-champ': 'veut' });
      const obstacle = champ({ placeholder: 'Mais… (ex. elle brûle tous les gâteaux)', 'aria-label': 'Obstacle', 'data-champ': 'obstacle' });
      const ajouter = () => { if (!nom.value.trim()) { nom.focus(); return; } K.ajouter(app.c, 'personnages', { nom: nom.value.trim(), veut: veut.value.trim(), obstacle: obstacle.value.trim() }); garder(); app.dessiner(); };
      return [el('div', { class: 'em-grille-champs' }, nom, veut, obstacle, el('button', { class: 'principal', onclick: ajouter }, '+ Ajouter')),
        el('ul', { class: 'em-liste-carnet' }, ...app.c.personnages.map((p) => el('li', {}, el('span', {}, el('b', {}, p.nom || '?'), p.veut ? ` veut ${p.veut}` : '', p.obstacle ? `, mais ${p.obstacle}` : ''), supprimer('personnages', p.id))))];
    },
    lieux() {
      const nom = champ({ placeholder: 'Où ? (ex. un phare au bout du monde)', 'aria-label': 'Lieu', 'data-champ': 'lieu' });
      const note = champ({ placeholder: 'Ce qu\'on y voit, entend, sent…', 'aria-label': 'Détails du lieu', 'data-champ': 'note' });
      const ajouter = () => { if (!nom.value.trim()) { nom.focus(); return; } K.ajouter(app.c, 'lieux', { nom: nom.value.trim(), note: note.value.trim() }); garder(); app.dessiner(); };
      return [el('div', { class: 'em-grille-champs' }, nom, note, el('button', { class: 'principal', onclick: ajouter }, '+ Ajouter')),
        el('ul', { class: 'em-liste-carnet' }, ...app.c.lieux.map((p) => el('li', {}, el('span', {}, el('b', {}, p.nom), p.note ? ` : ${p.note}` : ''), supprimer('lieux', p.id))))];
    },
    plan() {
      return [el('div', { class: 'em-colonnes' }, ...K.PARTIES.map((part, i) => {
        const t = champ({ placeholder: 'Une étape…', 'aria-label': `Nouvelle étape (${part.titre})`, 'data-champ': `plan-${part.id}` });
        const ajouter = () => { if (K.ajouter(app.c, 'plan', { partie: part.id, texte: t.value.trim() })) { garder(); app.dessiner(); } else t.focus(); };
        t.addEventListener('keydown', (e) => { if (e.key === 'Enter') ajouter(); });
        return el('div', { class: 'em-colonne', 'data-partie': part.id }, el('h4', {}, part.titre),
          ...app.c.plan[part.id].map((x, k) => el('div', { class: 'em-carte-scene' }, el('span', {}, x), el('div', { class: 'em-fleches' },
            i > 0 ? el('button', { class: 'petit', 'aria-label': `Vers ${K.PARTIES[i - 1].titre}`, onclick: () => { app.c.plan[part.id].splice(k, 1); app.c.plan[K.PARTIES[i - 1].id].push(x); garder(); app.dessiner(); } }, '⬅') : null,
            k > 0 ? el('button', { class: 'petit', 'aria-label': 'Monter', onclick: () => { const l = app.c.plan[part.id]; [l[k - 1], l[k]] = [l[k], l[k - 1]]; garder(); app.dessiner(); } }, '⬆') : null,
            i < 2 ? el('button', { class: 'petit', 'aria-label': `Vers ${K.PARTIES[i + 1].titre}`, onclick: () => { app.c.plan[part.id].splice(k, 1); app.c.plan[K.PARTIES[i + 1].id].push(x); garder(); app.dessiner(); } }, '➡') : null,
            el('button', { class: 'petit', 'aria-label': 'Enlever', onclick: () => { app.c.plan[part.id].splice(k, 1); garder(); app.dessiner(); } }, '✖')))),
          el('div', { class: 'em-ligne' }, t, el('button', { class: 'petit', 'aria-label': `Ajouter au ${part.titre}`, onclick: ajouter }, '+')));
      })), el('div', { class: 'em-boutons' }, el('button', { onclick: () => app.envoyerBD() }, '🎨 Ce plan dans l\'Atelier BD'))];
    },
    recette() {
      const libreT = champ({ placeholder: 'Ou une étape à toi…', 'aria-label': 'Mon étape', 'data-champ': 'etape' });
      const ajouterTexte = (texte) => { app.c.recette.push({ id: `r${Date.now().toString(36)}${app.c.recette.length}`, texte }); garder(); app.dessiner(); };
      return [
        el('div', { class: 'em-etiquette' }, '🍲 Ma recette d\'écrivain, dans l\'ordre :'),
        app.c.recette.length ? el('ol', { class: 'em-recette' }, ...app.c.recette.map((r, k) => el('li', {}, el('span', {}, r.texte),
          k > 0 ? el('button', { class: 'petit', 'aria-label': 'Monter', onclick: () => { const l = app.c.recette; [l[k - 1], l[k]] = [l[k], l[k - 1]]; garder(); app.dessiner(); } }, '⬆') : null,
          supprimer('recette', r.id)))) : el('p', { class: 'em-petit' }, 'Encore vide : touche des ingrédients ci-dessous pour les ajouter.'),
        el('div', { class: 'em-etiquette' }, 'Les ingrédients (les méthodes de cette planche) :'),
        el('div', { class: 'em-ingredients' }, ...METHODES.map((m) => el('button', { class: 'em-ingredient', onclick: () => ajouterTexte(m.texte) }, m.texte))),
        el('div', { class: 'em-ligne' }, libreT, el('button', { onclick: () => { if (libreT.value.trim()) ajouterTexte(`⭐ ${libreT.value.trim()}`); else libreT.focus(); } }, '+ Ajouter')),
      ];
    },
  };

  app.recetteExemple = (i) => {
    const r = RECETTES[i % RECETTES.length];
    app.c.recette = r.etapes.map((id, k) => ({ id: `r${Date.now().toString(36)}${k}`, texte: texteMethode(id) }));
    garder(); app.aller('recette');
    livre.dire(`Recette d'exemple : « ${r.titre} ». Change-la comme tu veux : ajoute, enlève, déplace.`);
  };
  app.envoyerBD = async () => {
    const scenes = K.PARTIES.flatMap((p) => app.c.plan[p.id]);
    if (!scenes.length) { livre.dire('Ton plan est vide : écris quelques étapes (début, milieu, fin), ou range un fil depuis le livre <a href="livre.html?l=creer/methode-fin">Partir de la fin</a>.', 'attention'); return null; }
    try {
      const B = await import('../methodes/bd-squelette.js');
      const adresse = await B.adresseAtelier(B.squeletteDepuisScenes('Mon plan', scenes));
      app.derniereAdresse = adresse;
      if (!app.pasDeNavigation) location.href = adresse;
      return adresse;
    } catch (e) { livre.dire('L\'atelier de BD n\'est pas encore disponible ici.', 'attention'); return null; }
  };

  app.dessiner = () => {
    onglets.replaceChildren(...K.RUBRIQUES.map((r) => {
      const n = r.id === 'plan' ? K.PARTIES.reduce((a, p) => a + app.c.plan[p.id].length, 0) : app.c[r.id].length;
      return el('button', { class: app.rubrique === r.id ? 'actif' : '', onclick: () => app.aller(r.id) }, `${r.icone} ${r.titre}`, n ? el('span', { class: 'em-compteur' }, String(n)) : null);
    }));
    const r = K.RUBRIQUES.find((x) => x.id === app.rubrique);
    corps.replaceChildren(el('p', { class: 'em-note' }, r.aide), ...vues[app.rubrique]());
    actions.replaceChildren(
      el('button', { onclick: () => imprimer('Mon carnet d\'écrivain', K.enTexte(app.c)) }, '🖨️ Imprimer mon carnet'),
      app.confirmer
        ? el('button', { class: 'danger', onclick: () => { app.c = K.carnetVide(); app.confirmer = false; garder(); app.dessiner(); } }, '⚠️ Oui, tout effacer')
        : el('button', { onclick: () => { app.confirmer = true; app.dessiner(); setTimeout(() => { app.confirmer = false; app.dessiner(); }, 4000); } }, '🗑 Effacer le carnet'));
  };
  app.aller = (rubrique) => { app.rubrique = rubrique; app.c = K.lireCarnet(); app.dessiner(); };
  app.dessiner();
  return app;
}

const rubrique = (id, extra) => ({ entree(app) { app.aller(id); }, ...extra });

export default preparer({
  titre: 'Mélanger les méthodes : mon carnet d\'écrivain',
  sousTitre: 'ta façon à toi d\'écrire, et tout ce que tu inventes au même endroit',
  // 💾 Mes projets (commun/projets.js) : un projet = tout un carnet d'écrivain (recette, idées, personnages…)
  etatGarde: 'le carnet d\'écrivain (recette, idées, plan…) est le travail de l\'enfant : il reste d\'une page à l\'autre, même une recette d\'exemple qu\'il peut changer',
  projets: { atelier: 'creer-carnet', titre: '📔 Mon carnet d\'écrivain', icone: '📔', brutes: [K.CLE_CARNET] },
  monter,
  pages: [
    rubrique('recette', {
      chapitre: 'Mélanger',
      titre: 'La plupart des écrivains mélangent',
      texte: `
        <p>Dans cette planche, tu as vu plusieurs méthodes : partir du début, partir de la fin, le flocon, les contraintes… Laquelle est la bonne ? <b>Aucune et toutes</b> !</p>
        <p>Relis bien la phrase de George R. R. Martin : il se dit « <b>bien plus</b> jardinier qu'architecte ». ${source('martinLui')} Bien plus, pas complètement : lui aussi mélange.</p>
        <ul>
          <li>📐 Même Poe, qui dit avoir tout calculé depuis la fin, a peut-être arrangé son récit après coup. ${source('poeDoute')}</li>
          <li>✂️ Hemingway, lui, dit avoir écrit 39 versions de la fin d'un de ses romans : préparer ne l'empêchait pas de changer. ${source('hemingway')}</li>
          <li>❄️ Ingermanson, l'inventeur du flocon, dit lui-même que sa façon de construire une histoire, c'est « juste son goût personnel ». ${source('floconGout')}</li>
        </ul>
        ${libre('Beaucoup d\'écrivains font comme ça, mais tu peux inventer ta façon. Il n\'y a pas de police des écrivains !')}`,
    }),
    rubrique('recette', {
      titre: 'Fabrique ta recette',
      texte: `
        <p>Une méthode d'écriture, c'est un peu comme une <b>recette de cuisine</b> : des ingrédients, dans un certain ordre. Et chaque cuisinier a sa recette.</p>
        <p>À droite, touche les ingrédients pour composer <b>ta</b> recette, dans l'ordre où tu aimerais les utiliser. Tu peux aussi écrire une étape à toi (« je dessine d'abord le héros », « j'écris dans le jardin »…).</p>
        <button class="montre" data-action="exemple">Montre-moi une recette d'exemple</button>
        <p>Essaie une recette pour ta prochaine histoire. Ensuite, garde ce qui a marché, change le reste. C'est comme ça qu'on trouve <b>sa</b> méthode : en essayant.</p>`,
      actions: { exemple(app, livre) { app.n = (app.n ?? -1) + 1; if (livre.projets) livre.projets.exemple('Une recette d\'exemple'); app.recetteExemple(app.n); } },
    }),
    rubrique('idees', {
      chapitre: 'Mon carnet',
      titre: 'Un carnet d\'écrivain',
      texte: `
        <p>Beaucoup d'écrivains ont toujours un <b>carnet</b> sur eux. Une idée arrive dans le bus, sous la douche, en rêvant ? Hop, on la note avant qu'elle s'envole.</p>
        <p>Voici le tien. Il a cinq parties : <b>idées</b>, <b>personnages</b>, <b>lieux</b>, <b>plan</b> et <b>ma recette</b>.</p>
        <p>Les autres livres de cette planche le remplissent aussi : quand tu touches « 📓 Ranger dans mon carnet » (un « Et si… ? », un fil depuis la fin, un cadavre exquis…), ça arrive ici.</p>
        <p>Une idée n'a pas besoin d'être une histoire entière : « un escalier qui monte dans les nuages » suffit. Les idées se mélangent souvent plus tard.</p>
        <div data-quand="carnet" class="cache encadre">📓 C'est noté ! Tout reste sur cet appareil : rien n'est envoyé sur Internet.</div>`,
    }),
    rubrique('personnages', {
      titre: 'Les personnages',
      texte: `
        <p>Pour chaque personnage, trois choses suffisent pour commencer : <b>qui</b> il est, ce qu'il <b>veut</b>, et ce qui l'en <b>empêche</b>.</p>
        <p>Un personnage qui ne veut rien est difficile à raconter. Un personnage qui veut très fort quelque chose de difficile, c'est déjà une histoire !</p>
        <p>Pour aller plus loin : <a href="livre.html?l=creer/histoire-heros">Le héros et ce qu'il veut</a> et l'étape 3 du <a href="livre.html?l=creer/methode-flocon">flocon</a>.</p>`,
    }),
    rubrique('lieux', {
      titre: 'Les lieux',
      texte: `
        <p>Un lieu peut presque être un personnage : un château qui grince, une forêt qui chuchote, une cuisine qui sent la cannelle.</p>
        <p>Pour chaque lieu, note ce qu'on y <b>voit</b>, mais aussi ce qu'on y <b>entend</b>, ce qu'on y <b>sent</b>, ce qu'on y <b>touche</b>. Ce sont ces détails qui font entrer le lecteur dans l'histoire (c'est l'outil « 👃 ajouter un sens » de <a href="livre.html?l=creer/methode-debut">la réécriture</a>).</p>`,
    }),
    rubrique('plan', {
      titre: 'Le plan',
      texte: `
        <p>Le plan range les grandes étapes de ton histoire en trois colonnes : <b>début</b>, <b>milieu</b>, <b>fin</b>. Les flèches les déplacent.</p>
        <p>Un fil fait dans <a href="livre.html?l=creer/methode-fin">Partir de la fin</a> peut arriver ici tout seul (bouton « 📓 Ranger dans mon carnet »).</p>
        <p>Et quand ton plan te plaît, le bouton « 🎨 Ce plan dans l'Atelier BD » prépare une planche avec une case par étape, et un petit texte dans chaque case pour te rappeler quoi dessiner.</p>
        ${libre('Un plan peut être très précis, ou juste trois mots. Les deux sont des plans !')}`,
    }),
    rubrique('idees', {
      chapitre: 'Garder',
      titre: 'Imprimer et garder',
      texte: `
        <p>Ton carnet est gardé dans ce navigateur, sur cet appareil. Rien n'est envoyé sur Internet : c'est ton carnet secret.</p>
        <p>Attention : si quelqu'un efface les données du navigateur, le carnet disparaît. Pour le garder pour de bon, <b>imprime-le</b> (bouton « 🖨️ Imprimer mon carnet ») et colle la feuille dans un vrai cahier.</p>
        <p>Et n'oublie pas : tout ce que tu inventes t'appartient. Le livre <a href="livre.html?l=creer/droit-auteur">C'est moi qui l'ai créé !</a> explique pourquoi.</p>
        ${libre('Ce sont des façons de faire, chaque écrivain a la sienne : mélange-les, ou invente la tienne. Bonne écriture !')}`,
    }),
  ],
});
