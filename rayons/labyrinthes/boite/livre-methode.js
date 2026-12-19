// SPDX-License-Identifier: LGPL-3.0-or-later
// Fabrique un livre « méthode » en 4 parties : Comprendre, Regarder, À toi de jouer, Pourquoi ça marche toujours ?
// Si l'atelier à blocs a un programme pour ce livre (blocs/programmes/), un bouton « 🧩 Voir en blocs » l'y ouvre.
//
//   export default livreMethode({
//     titre, sousTitre, methode,
//     etabli: { des: […], pile, liste, compteur },     // widgets montrés (Regarder + Jouer)
//     decor: (plateau) => ({ … }),                       // décor commun (voir dessin.js)
//     regarder: { colonnes, lignes, graine, intro, fin },
//     jouer: { colonnes, lignes, geste, gesteCase, boutons, bravo },
//     atelier: { …cfg de creerAtelier… }   // à la place de « jouer » : atelier libre jugé sur le résultat
//     demo: { compteur: true, … }          // cfg de l'établi de démonstration
//     pages: [ { chapitre, titre, texte, vue: 'demo' | 'film' | 'jeu', entree, sortie, actions, quand, hypothese }, … ],
//   });
//
// Hypothèse d'abord (règle de Clément, 19/12) : une page peut porter
//   hypothese: (app, livre) => ({ id, question, rappel, nombre | choix, pourquoi, reponse, comparer, … })
// (options de commun/hypothese.js ; le texte de la page contient <div data-hypothese="<id>"></div>).
// Sur une page « film », le film attend au départ (boutons éteints) jusqu'au verrou ; `reponse` peut être une
// fonction (pari, film) => valeur lue dans le film courant (app.film.images). Au verrou, le film saute à la fin
// (finFilm: false pour rester au départ) ; la réponse écrite se met dans <div data-quand="hypothese-<id>">.
//
// Chaque page choisit sa VUE (ce que montre la page de droite) :
//   'film' le film pas à pas, 'jeu' l'atelier noté, 'demo' un établi libre pour les explications
//   (app.demo.montrer(plateau, decor), app.demo.barre pour des boutons, app.exemple(graine) pour un labyrinthe fini,
//    app.surCaseDemo = (i) => … / app.surMurDemo = (a, b) => … pour réagir aux touchers, avec decor.cible).

import { el, hasardGraine } from '../../../commun/outils.js';
import { creerEtabli } from './etabli.js';
import { creerFilm } from './film.js';
import { creerJeu } from './jeu.js';
import { creerAtelier } from './atelier.js';
import { derouler, nouveauPlateau } from './methode.js';
import { programmeExiste } from '../blocs/programmes/index.js';
import { placerHypothese } from '../../../commun/hypothese.js';

export function livreMethode(cfg) {
  const { methode } = cfg;
  return {
    titre: cfg.titre,
    sousTitre: cfg.sousTitre,
    monter(zone, livre) {
      const vues = {};
      const app = { livre, methode, vues };
      app.demo = creerEtabli({
        titre: '', ...(cfg.demo || {}),
        surCase: (i) => app.surCaseDemo && app.surCaseDemo(i),
        surMur: (a, b) => app.surMurDemo && app.surMurDemo(a, b),
      });
      vues.demo = el('div', { class: 'vue vue-demo' }, app.demo.el);
      app.film = creerFilm({ methode, livre, etabli: cfg.etabli, decor: cfg.decor, ...cfg.regarder });
      vues.film = el('div', { class: 'vue vue-film' }, app.film.el);
      if (cfg.atelier) {
        // pas de méthode à suivre : un atelier libre jugé seulement sur le résultat
        app.atelier = creerAtelier({ livre, sauvegarde: 'jeu', ...cfg.atelier });
        app.jeu = { el: app.atelier.el, reprendre: () => app.atelier.reprendre(), quitter() {} };
      } else {
        app.jeu = creerJeu({ methode, livre, etabli: cfg.etabli, decor: cfg.decor, sauvegarde: 'jeu', ...cfg.jouer });
      }
      vues.jeu = el('div', { class: 'vue vue-jeu' }, app.jeu.el);
      zone.append(vues.demo, vues.film, vues.jeu);
      boutonVoirEnBlocs(app, livre);
      app.vue = (nom) => { for (const [k, v] of Object.entries(vues)) v.classList.toggle('cache', k !== nom); app.vueCourante = nom; };
      /** Vide l'établi de démonstration (titre, info, boutons) */
      app.viderDemo = (titre = '') => {
        app.demo.titre(titre); app.demo.info(''); app.demo.barre.replaceChildren();
        app.surCaseDemo = null; app.surMurDemo = null;
      };
      /** Un labyrinthe fini fabriqué par la méthode (toujours le même pour une graine donnée) */
      app.exemple = (graine = 3, colonnes = cfg.regarder?.colonnes || 5, lignes = cfg.regarder?.lignes || 5) =>
        derouler(methode, colonnes, lignes, hasardGraine(graine));
      app.depart = (colonnes = 5, lignes = 5) => nouveauPlateau(methode, colonnes, lignes);
      app.vue('demo');
      if (cfg.monter) cfg.monter(app, livre);
      return app;
    },
    actions: cfg.actions,
    quand: cfg.quand,
    pages: cfg.pages.map((pg) => ({
      ...pg,
      entree(app, livre) {
        const vue = pg.vue || 'demo';
        app.vue(vue);
        if (vue === 'film') app.film.reprendre();
        if (vue === 'jeu') { app.jeu.reprendre(); }
        if (vue === 'demo') app.viderDemo();
        if (pg.entree) pg.entree(app, livre);
        if (pg.hypothese) poserHypothese(app, livre, pg, vue);
      },
      sortie(app, livre) {
        app.film.quitter();
        app.jeu.quitter();
        if (app.demoMinuteur) { clearInterval(app.demoMinuteur); app.demoMinuteur = null; }
        app.film.debloquer();
        app.hyp = null; app.hyps = [];
        if (pg.sortie) pg.sortie(app, livre);
      },
    })),
  };
}

/** Les boîtes « Mon hypothèse » d'une page (voir l'en-tête ; une ou une liste) ; sur un film, il attend le verrou */
function poserHypothese(app, livre, pg, vue) {
  const liste = [].concat(typeof pg.hypothese === 'function' ? pg.hypothese(app, livre) : pg.hypothese).filter(Boolean);
  const film = vue === 'film';
  if (film) app.film.bloquer();
  const images = () => app.film.images;
  app.hyps = liste.map((o) => placerHypothese(livre, {
    ...o,
    reponse: typeof o.reponse === 'function' ? (pari, r) => o.reponse(pari, film ? images() : r) : o.reponse,
    reveler: async (pari, ctx) => {
      if (film) {
        app.film.debloquer();
        if (!ctx.restaure && o.finFilm !== false) app.film.aller(images().length - 1);
      }
      return o.reveler ? o.reveler(pari, ctx) : undefined;
    },
  }));
  app.hyp = app.hyps[0];
}

/**
 * « 🧩 Voir en blocs » : si l'atelier à blocs a le programme officiel de cette méthode
 * (blocs/programmes/<id>.json, id du livre ou de la méthode), un bouton l'ouvre là-bas.
 * Il se met en haut de l'établi de démonstration et du film.
 */
function boutonVoirEnBlocs(app, livre) {
  const id = [livre && livre.id, app.methode && app.methode.id].find((x) => x && programmeExiste(x));
  if (!id) return;
  for (const etabli of [app.demo, app.film.etabli]) {
    const haut = etabli.el.querySelector('.etabli-haut');
    if (haut) {
      haut.append(el('a', {
        class: 'bouton voir-blocs', href: `livre.html?l=labyrinthes/atelier-blocs&programme=${id}`,
        title: 'Voir le programme de cette méthode dans l\'atelier à blocs',
      }, '🧩 Voir en blocs'));
    }
  }
  app.voirEnBlocs = id;
}

/** Joue une suite d'images dans l'établi de démonstration (petite animation) */
export function animerDemo(app, images, montrer, pas = 500) {
  if (app.demoMinuteur) clearInterval(app.demoMinuteur);
  let i = 0;
  montrer(images[0], 0);
  app.demoMinuteur = setInterval(() => {
    i++;
    if (i >= images.length) { clearInterval(app.demoMinuteur); app.demoMinuteur = null; return; }
    montrer(images[i], i);
  }, pas);
}
