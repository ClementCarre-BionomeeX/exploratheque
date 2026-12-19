// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir du labyrinthe, livre 4 : boucher les culs-de-sac jusqu'à ce qu'il ne reste que le chemin.
import { livreChemins, lien } from '../chemins/vue.js';
import { scene } from '../chemins/labyrinthes.js';
import { boucher, culsDeSacOuverts, cheminPar } from '../chemins/chercheurs.js';
import { nomCase } from '../boite/modele.js';

const S0 = () => scene('parfait', 8, 8, 3);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 && !/s$/.test(mot) ? 's' : ''}`;

function jeuBoucher(app, livre, S) {
  const bouchees = new Set();
  const { lab, depart, sortie } = S;
  const dessiner = (chemin = null) => app.montrer({ courante: null, bouchees: [...bouchees], chemin }, { cible: 'cases' });
  app.surCase = (c) => {
    if (bouchees.has(c)) { livre.dire('Cette case est déjà bouchée.', 'attention'); return; }
    if (c === depart || c === sortie) { livre.dire('On ne bouche jamais 🏠 ni 🧀 : ce sont les deux bouts du chemin !', 'erreur'); return; }
    const sorties = lab.relieesA(c).filter((v) => !bouchees.has(v)).length;
    if (sorties > 1) { livre.dire(`<b>${nomCase(lab, c)}</b> a encore <b>${sorties} sorties</b> pas bouchées : ce n'est pas un cul-de-sac. Elle est peut-être sur le chemin !`, 'erreur'); return; }
    bouchees.add(c);
    const reste = culsDeSacOuverts(lab, bouchees, depart, sortie);
    if (!reste.length) {
      const ch = cheminPar(lab, depart, sortie, (a, b) => !bouchees.has(a) && !bouchees.has(b));
      dessiner(ch);
      livre.dire(`Plus aucun cul-de-sac ! Tu as bouché ${pluriel(bouchees.size, 'case')}. Il reste exactement le chemin : ${pluriel(ch.length - 1, 'pas')}, en vert.`, 'bon');
      livre.reussir('boucher'); livre.signaler('fini');
      return;
    }
    livre.dire(`Bouchée ! Encore ${pluriel(reste.length, 'cul-de-sac')}.`.replace('culs-de-sacs', 'culs-de-sac').replace('cul-de-sacs', 'culs-de-sac'), '');
    dessiner();
  };
  dessiner();
  return { recommencer() { bouchees.clear(); livre.taire(); dessiner(); } };
}

/** Boucher tous les culs-de-sac en même temps, tour par tour ; fin() à la fin */
function actionEnsemble(app, livre, fin, pas = 650) {
  const { lab, depart, sortie } = app.S; const r = boucher(lab, depart, sortie, { ensemble: true });
  app.animer(r.images, pas || 650, () => { app.etabli.info(`${pluriel(r.tours, 'tour')} au lieu de ${r.bouchees} cases une par une`); livre.signaler('ensemble'); if (fin) fin(); });
}

/** Boucher les culs-de-sac dans un labyrinthe tressé */
function actionTresse(app, livre) {
  app.S = scene('tresse', 8, 8, 3); const { lab, depart, sortie } = app.S;
  const r = boucher(lab, depart, sortie);
  app.etabli.titre('Un labyrinthe tressé');
  app.animer(r.images, 300, () => { app.etabli.info(`${pluriel(r.bouchees, 'case')} bouchée${r.bouchees > 1 ? 's' : ''}, ${lab.n - r.bouchees} restent`); livre.signaler('tresse'); });
}

export default livreChemins({
  titre: 'Boucher les culs-de-sac',
  sousTitre: 'jusqu\'à ce qu\'il ne reste que le chemin',
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Un cul-de-sac ne mène nulle part',
      texte: `<p>Cette fois, on regarde la <b>carte</b>, d'en haut.</p>
        <p>Un <b>cul-de-sac</b>, c'est une case qui n'a qu'<b>une seule sortie</b> (et qui n'est ni 🏠 ni 🧀). Le chemin de 🏠 à 🧀 ne peut pas passer par là : il faudrait entrer et ressortir par la même porte.</p>
        <p>Alors on le <b>bouche</b>, comme si on le remplissait de sable. Et souvent, la case d'à côté devient à son tour un cul-de-sac ! On recommence, encore et encore.</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        <p>Les cases <b>orange</b> sont les culs-de-sac du moment. Les cases <b>brunes</b> sont bouchées.</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('Les culs-de-sac'); app.panneaux({ compteurs: true }); const { lab, depart, sortie } = app.S; app.montrer({ courante: null, bouchees: [], orange: culsDeSacOuverts(lab, new Set(), depart, sortie) }); },
      actions: { voir(app) { const { lab, depart, sortie } = app.S; app.animer(boucher(lab, depart, sortie).images, 90); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Tout d\'un seul coup',
      texte: `<p>On peut aussi boucher <b>tous les culs-de-sac en même temps</b> : chaque case regarde la même photo du labyrinthe, et toutes celles qui n'ont qu'une sortie se bouchent d'un seul coup. Puis on recommence avec les nouveaux.</p>
        <div data-hypothese="tours"></div>
        <div data-quand="hypothese-tours" class="cache"><button class="montre" data-action="ensemble">Remontre-moi, tout d'un coup</button></div>
        <div data-quand="ensemble" class="cache"><p>Le sable avance d'une case par tour dans chaque impasse, toutes à la fois. Le nombre de <b>tours</b>, c'est donc la longueur de la plus longue impasse, comptée depuis le chemin.</p></div>
        <p>C'est l'idée de la case « en même temps » de l'${lien('atelier-blocs', 'atelier à blocs', 9)} (page « Tout d'un seul coup »).</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('Tout d\'un seul coup'); app.panneaux({ compteurs: true }); const { lab, depart, sortie } = app.S; app.montrer({ courante: null, bouchees: [], orange: culsDeSacOuverts(lab, new Set(), depart, sortie) }); },
      hypothese: (app, livre) => {
        const { lab, depart, sortie } = app.S; const r = boucher(lab, depart, sortie, { film: false });
        return {
          id: 'tours',
          question: 'Tout d\'un coup, combien de <b>tours</b> faudra-t-il pour boucher tous les culs-de-sac ?',
          rappel: [`Une par une, on boucherait <b>${pluriel(r.bouchees, 'case')}</b>.`, 'À chaque tour, <b>toutes</b> les cases orange du moment se bouchent en même temps ; puis de nouveaux culs-de-sac apparaissent derrière elles.'],
          nombre: { min: 1, max: r.bouchees, pas: 1, depart: r.bouchees, unite: 'tours' },
          tolerance: 3,
          pourquoi: [
            { v: 'cases', t: 'Un tour par case à boucher', retour: 'Ce serait vrai une par une. Tout d\'un coup, plusieurs impasses avancent pendant le même tour.' },
            { v: 'impasse', t: 'Autant de tours que la plus longue impasse a de cases', juste: true },
            { v: 'culs', t: 'Autant de tours que de cases orange au départ' },
          ],
          reponse: () => boucher(lab, depart, sortie, { ensemble: true, film: false }).tours,
          reveler: (pari, ctx) => new Promise((ok) => { actionEnsemble(app, livre, ctx.restaure ? null : ok, ctx.restaure ? 0 : 250); if (ctx.restaure) ok(); else setTimeout(ok, 6000); }),
        };
      },
      actions: {
        ensemble(app, livre) { actionEnsemble(app, livre); },
      },
    },
    {
      chapitre: 'Regarder', titre: 'Pas à pas',
      texte: `<p>Regarde ce labyrinthe 6 × 6 (36 cases). On va boucher ses culs-de-sac, un par un, jusqu'au bout. Avant :</p>
        <div data-hypothese="restent"></div>
        <div data-quand="hypothese-restent" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b>. À chaque étape, on bouche le premier cul-de-sac dans l'ordre de lecture (de gauche à droite, ligne par ligne).</p>
        <ul>
          <li><b>Orange</b> : les culs-de-sac qui restent.</li>
          <li><b>Rouge</b> : la case qu'on vient de boucher.</li>
          <li><b>Brun</b> : déjà bouché.</li>
        </ul>
        <p>Regarde le compteur de culs-de-sac : quand on bouche le bout d'un couloir, la case d'avant devient un cul-de-sac. Mais à un carrefour, non : il lui reste d'autres sorties.</p></div>`,
      entree(app) { app.S = scene('parfait', 6, 6, 5); app.etabli.titre('Boucher, pas à pas'); app.panneaux({ compteurs: true }); const { lab, depart, sortie } = app.S; app.film(boucher(lab, depart, sortie).images); },
      hypothese: (app) => ({
        id: 'restent',
        question: 'Quand il n\'y aura plus aucun cul-de-sac, combien de cases resteront <b>pas bouchées</b> ?',
        rappel: ['On ne bouche jamais 🏠 ni 🧀, ni une case qui a encore deux sorties ouvertes.', 'Le labyrinthe est parfait : un seul chemin de 🏠 à 🧀.'],
        nombre: { min: 2, max: app.S.lab.n, pas: 1, depart: 2, unite: 'cases' },
        tolerance: 2,
        pourquoi: [
          { v: 'chemin', t: 'Il reste exactement les cases du chemin', juste: true },
          { v: 'deux', t: 'Seulement 🏠 et 🧀', retour: 'Les cases du chemin ont toujours deux sorties ouvertes (celle d\'avant, celle d\'après) : on ne peut pas les boucher.' },
          { v: 'moitie', t: 'À peu près la moitié' },
        ],
        reponse: (pari, images) => app.S.lab.n - (images[images.length - 1].bouchees || []).length,
        expliquer: () => 'Ce qui reste, c\'est le chemin de 🏠 à 🧀 (avec 🏠 et 🧀).',
      }),
    },
    {
      chapitre: 'À toi de jouer', titre: 'À toi de boucher',
      texte: `<p><b>Touche un cul-de-sac</b> pour le boucher : une case qui n'a plus qu'<b>une</b> sortie pas bouchée.</p>
        <p>Continue jusqu'à ce qu'il n'y en ait plus. Le chemin apparaîtra tout seul.</p>
        <ul>
          <li>Jamais 🏠 ni 🧀.</li>
          <li>Une case avec deux sorties ouvertes ou plus : pas touche !</li>
        </ul>
        <div class="encadre defi">Remarque : ici, il faut voir la carte. Une souris dans le noir ne pourrait pas savoir quelles cases sont des culs-de-sac sans y aller.</div>`,
      entree(app, livre) {
        app.etabli.titre('À toi : bouche les culs-de-sac'); app.panneaux({ compteurs: true });
        let graine = 31; app.S = scene('parfait', 6, 6, graine);
        let jeu = jeuBoucher(app, livre, app.S);
        app.boutons([
          { texte: '↺ Recommencer', action: () => jeu.recommencer() },
          { texte: '🎲 Un autre labyrinthe', action: () => { graine = Math.floor(Math.random() * 9999) + 1; app.S = scene('parfait', 6, 6, graine); jeu = jeuBoucher(app, livre, app.S); } },
        ]);
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi il ne reste que le chemin',
      texte: `<p>À la fin, il n'y a plus aucun cul-de-sac. Que reste-t-il ?</p>
        <ul>
          <li>Ce qui reste est <b>relié</b> : boucher un cul-de-sac ne coupe jamais rien (on n'enlève qu'un bout).</li>
          <li>Ce qui reste n'a <b>pas de boucle</b> : le labyrinthe parfait n'en avait pas.</li>
          <li>Les seules cases à une seule sortie sont 🏠 et 🧀.</li>
        </ul>
        <p>Un morceau relié, sans boucle, avec seulement deux bouts : c'est un <b>seul couloir</b>, de 🏠 à 🧀. C'est <b>le</b> chemin !</p>
        <div class="encadre retiens">Boucher les culs-de-sac marche toujours dans un labyrinthe parfait. Il faut la <b>carte</b> (vue d'en haut), et on regarde toutes les cases.</div>
        <p>Et dans un ${lien('tresse', 'labyrinthe tressé')} ?</p>
        <div data-hypothese="tresse-reste"></div>
        <div data-quand="hypothese-tresse-reste" class="cache"><button class="montre" data-action="tresse">Remontre-moi dans un labyrinthe tressé</button></div>
        <div data-quand="tresse" class="cache"><p>Il reste plein de cases : des <b>boucles</b>. La méthode a seulement nettoyé un peu, elle ne dit pas quel chemin prendre. Il faut alors une autre méthode, comme ${lien('profondeur-largeur', 'l\'onde')}.</p></div>`,
      entree(app) { app.S = S0(); app.etabli.titre('Un labyrinthe parfait'); app.panneaux({ compteurs: true }); const { lab, depart, sortie } = app.S; app.montrer(boucher(lab, depart, sortie, { film: true }).images.at(-1)); },
      hypothese: (app, livre) => ({
        id: 'tresse-reste',
        question: 'On bouche les culs-de-sac d\'un labyrinthe <b>tressé</b> 8 × 8. Que restera-t-il à la fin ?',
        rappel: ['Tresser, c\'est ouvrir les culs-de-sac : il en reste très peu, ou aucun.', 'Une case sur une boucle a toujours au moins deux sorties.'],
        choix: [{ v: 'chemin', t: 'Seulement le chemin', icone: '➖' }, { v: 'presque-tout', t: 'Presque tout le labyrinthe, avec ses boucles', icone: '🔁' }],
        pourquoi: [
          { v: 'pas-de-cul', t: 'Sans cul-de-sac, il n\'y a rien à boucher', juste: true },
          { v: 'marche', t: 'La méthode marche toujours', retour: 'Elle marche toujours dans un labyrinthe <b>parfait</b> : là, tout ce qui n\'est pas le chemin finit en cul-de-sac. Les boucles, elles, n\'ont pas de bout.' },
        ],
        reponse: () => { const T = scene('tresse', 8, 8, 3); const r = boucher(T.lab, T.depart, T.sortie, { film: false }); return T.lab.n - r.bouchees > 2 * cheminPar(T.lab, T.depart, T.sortie).length ? 'presque-tout' : 'chemin'; },
        reveler: () => { actionTresse(app, livre); },
      }),
      actions: {
        tresse(app, livre) { actionTresse(app, livre); },
      },
    },
  ],
});
