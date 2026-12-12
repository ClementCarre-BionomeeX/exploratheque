// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir du labyrinthe, livre 3 : la craie de Trémaux (marquer les couloirs une fois, deux fois).
import { livreChemins, lien } from '../chemins/vue.js';
import { scene, tresse } from '../chemins/labyrinthes.js';
import { tremaux, tremauxDepart, tremauxPermis, tremauxAller, tremauxChemin, mainDroite, piegeMainDroite } from '../chemins/chercheurs.js';
import { nomCase } from '../boite/modele.js';

const pluriel = (n, mot) => `${n} ${mot}${n > 1 && !/s$/.test(mot) ? 's' : ''}`;
let piege = null;
const lePiege = () => (piege = piege || piegeMainDroite(tresse));

/** Un petit labyrinthe tressé où la règle 2 (demi-tour) sert pendant le film */
function sceneFilm() {
  for (let g = 1; g < 200; g++) {
    const S = scene('tresse', 6, 6, g);
    const r = tremaux(S.lab, S.depart, S.sortie);
    if (r.images.some((im) => /règle 2/.test(im.texte)) && r.images.length < 60) return S;
  }
  return scene('tresse', 6, 6, 1);
}

const image = (e, plus = {}) => ({ courante: e.c, vus: e.vues.slice(), marques: { ...e.marques }, pas: e.pas, ...plus });

/** Le jeu : l'enfant choisit où aller, la craie se met toute seule ; le juge vérifie les règles */
function jeuCraie(app, livre, S) {
  let e = tremauxDepart(S.depart);
  const dessiner = (chemin = null) => app.montrer(image(e, { chemin }), { ...app.options, fil: false, cible: 'cases' });
  app.surCase = (c) => {
    const { lab } = S;
    if (e.c === S.sortie || c === e.c) return;
    if (!lab.sontVoisines(e.c, c)) { livre.dire('Touche une case <b>juste à côté</b> du pion.', 'attention'); return; }
    if (!lab.ouvert(e.c, c)) { livre.dire('Il y a un mur.', 'attention'); return; }
    const p = tremauxPermis(lab, e);
    if (!p.permis.includes(c)) {
      const t = (e.marques[[e.c, c].sort((a, b) => a - b).join('-')] || 0);
      let pourquoi;
      if (p.regle === 'retour') pourquoi = `${p.texte}`;
      else if (t >= 2) pourquoi = 'Ce couloir a déjà <b>deux traits</b> : on n\'y va plus jamais.';
      else if (p.regle === 'neuf') pourquoi = `Ce couloir a déjà un trait, mais il en reste ${p.permis.length > 1 ? 'qui n\'ont' : 'un qui n\'a'} <b>aucun</b> trait (${p.permis.map((v) => nomCase(lab, v)).join(', ')}). Règle 1 : d'abord un couloir neuf.`;
      else pourquoi = p.texte;
      livre.dire(`Pas là ! ${pourquoi}`, 'erreur');
      return;
    }
    e = tremauxAller(e, c);
    if (e.c === S.sortie) {
      const ch = tremauxChemin(lab, e, S.depart);
      dessiner(ch);
      livre.dire(`🧀 Trouvé en <b>${pluriel(e.pas, 'pas')}</b> ! Les couloirs à <b>un seul trait</b> (en vert) forment le chemin du retour : ${pluriel(ch.length - 1, 'pas')}.`, 'bon');
      livre.reussir('craie'); livre.signaler('arrive');
      return;
    }
    const suite = tremauxPermis(lab, e);
    livre.dire(suite.regle === 'retour' ? `Case <b>déjà vue</b>, et tu viens d'un couloir neuf : que dit la règle 2 ?` : '', suite.regle === 'retour' ? 'attention' : '');
    if (suite.regle !== 'retour') livre.taire();
    dessiner();
  };
  dessiner();
  return { recommencer() { e = tremauxDepart(S.depart); livre.taire(); dessiner(); } };
}

export default livreChemins({
  titre: 'La craie de Trémaux',
  sousTitre: 'des traits sur les couloirs : une fois, deux fois',
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Des traits de craie',
      texte: `<p>Une méthode de souris… avec un morceau de <b>craie</b>. Elle a été inventée il y a longtemps par un Français, Charles Trémaux.</p>
        <p>Chaque fois qu'on passe dans un couloir, on trace un <b>trait</b> à sa porte (en bleu ; le deuxième trait est rouge). Puis on suit trois règles :</p>
        <ol class="etapes-algo">
          <li><b>Couloir neuf d'abord</b> : s'il y a un couloir sans trait, on en prend un.</li>
          <li><b>Déjà vu ? Demi-tour !</b> Si on arrive par un couloir neuf dans une case <b>déjà visitée</b>, on fait demi-tour tout de suite.</li>
          <li>Sinon, on reprend le couloir à <b>un</b> trait. <b>Jamais</b> un couloir à deux traits.</li>
        </ol>
        <button class="montre" data-action="voir">Montre-moi</button>
        <p>La règle 2 sert quand il y a des <b>boucles</b> : on vient de faire un tour, inutile de le refaire.</p>`,
      entree(app) { app.S = sceneFilm(); app.etabli.titre('Trémaux'); app.panneaux({ compteurs: true }); app.options = { fil: false }; app.montrer({ courante: app.S.depart, vus: [app.S.depart] }); },
      actions: { voir(app) { const { lab, depart, sortie } = app.S; app.animer(tremaux(lab, depart, sortie).images, 260); } },
    },
    {
      chapitre: 'Regarder', titre: 'Pas à pas',
      texte: `<p>Appuie sur <b>Étape ▶</b> et lis la bulle : elle dit quelle règle sert à chaque pas.</p>
        <ul>
          <li><b>Un trait bleu</b> : couloir parcouru une fois.</li>
          <li><b>Deux traits rouges</b> : parcouru deux fois (un aller, un retour). Fermé pour toujours.</li>
        </ul>
        <p>Ce labyrinthe est <b>tressé</b> : il a des boucles. Guette la règle 2 !</p>
        <p>À la fin, les couloirs à <b>un seul trait</b> donnent le chemin.</p>`,
      entree(app) { app.S = sceneFilm(); app.etabli.titre('Trémaux, pas à pas'); app.panneaux({ compteurs: true }); app.options = { fil: false }; const { lab, depart, sortie } = app.S; app.film(tremaux(lab, depart, sortie).images); },
    },
    {
      chapitre: 'À toi de jouer', titre: 'À toi, avec la craie',
      texte: `<p>Trouve le fromage avec la craie de Trémaux. <b>Touche une case voisine</b> pour y aller : le trait se trace tout seul.</p>
        <ol class="etapes-algo">
          <li>Couloir <b>sans trait</b> d'abord.</li>
          <li>Case déjà vue par un couloir neuf : <b>demi-tour</b>.</li>
          <li>Sinon, couloir à <b>un</b> trait ; jamais deux.</li>
        </ol>
        <p>Si tu casses une règle, je te le dis.</p>
        <div class="encadre defi">Joue en <b>🐭 mode souris</b> : la craie est ta seule mémoire. Et essaie le <b>labyrinthe tressé</b>, plein de boucles.</div>`,
      entree(app, livre) {
        app.etabli.titre('À toi : la craie'); app.panneaux({ compteurs: true });
        let sorte = 'parfait'; let graine = 8;
        const nouveau = () => { app.S = scene(sorte, 6, 6, graine); app.etabli.titre(sorte === 'tresse' ? 'À toi : labyrinthe tressé' : 'À toi : labyrinthe parfait'); return jeuCraie(app, livre, app.S); };
        let jeu = nouveau();
        app.boutons([
          { texte: '↺ Recommencer', action: () => jeu.recommencer() },
          { texte: '🎲 Un autre', action: () => { graine = Math.floor(Math.random() * 9999) + 1; jeu = nouveau(); } },
          { texte: '🔁 Parfait / tressé', action: () => { sorte = sorte === 'tresse' ? 'parfait' : 'tresse'; jeu = nouveau(); } },
        ]);
        app.boutonSouris();
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi ça marche partout',
      texte: `<p>La craie de Trémaux trouve toujours la sortie, <b>même avec des boucles</b>. Pourquoi ?</p>
        <ul>
          <li><b>Ça s'arrête</b> : un couloir ne reçoit jamais plus de deux traits. Donc on le parcourt au plus deux fois. Le nombre de pas est limité : on ne tourne pas en rond pour toujours.</li>
          <li><b>On n'oublie rien</b> : on ne revient en arrière (sur un couloir à un trait) que quand tout ce qui part d'ici a été essayé. C'est exactement ce que fait le fil d'Ariane, ${lien('profondeur-largeur', 'en profondeur')} : la craie remplace le fil.</li>
          <li><b>Le chemin du retour</b> : les couloirs à un seul trait relient toujours le départ à l'endroit où l'on est.</li>
        </ul>
        <button class="montre" data-action="piege">Montre-moi le piège de la main droite</button>
        <div data-quand="piege" class="cache"><p>Dans ce labyrinthe tressé, avec le fromage au milieu, ${lien('main-sur-le-mur', 'la main droite')} tourne en rond pour toujours. La craie, elle, le trouve.</p></div>
        <div class="encadre retiens">Trémaux marche dans <b>tous</b> les labyrinthes, à l'aveugle. Le prix : il faut une mémoire (la craie), et on fait au plus deux fois chaque couloir.</div>`,
      entree(app) {
        const t = lePiege(); app.S = { lab: t.lab, depart: 0, sortie: t.sortie };
        app.etabli.titre('Labyrinthe tressé, fromage au milieu'); app.panneaux({ compteurs: true }); app.options = { fil: false };
        app.montrer({ courante: 0, vus: [0] });
      },
      actions: {
        piege(app, livre) {
          const { lab, depart, sortie } = app.S;
          const m = mainDroite(lab, depart, sortie, { film: false });
          const r = tremaux(lab, depart, sortie);
          app.animer(r.images, 120, () => { app.etabli.info(`Main droite : ${m.trouve ? 'trouvé' : 'tourne en rond'} · Trémaux : trouvé en ${pluriel(r.pas, 'pas')}`); livre.signaler('piege'); });
        },
      },
    },
  ],
});
