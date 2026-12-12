// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir du labyrinthe, livre 6 : A*, l'onde avec une boussole. Et le glouton pressé.
import { livreChemins, lien } from '../chemins/vue.js';
import { scene } from '../chemins/labyrinthes.js';
import { Recherche, chercher, largeur, etoile, glouton, carreaux } from '../chemins/chercheurs.js';
import { nomCase } from '../boite/modele.js';

const S0 = () => scene('parfait', 8, 8, 3);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 && !/s$/.test(mot) ? 's' : ''}`;
const SCORE = { nombres: 'score', degrade: true, fil: false };

/** Toutes les estimations (pour les écrire dans les cases) */
function estimations(S) {
  const scores = {};
  for (let c = 0; c < S.lab.n; c++) scores[c] = { g: 0, h: carreaux(S.lab, c, S.sortie) };
  return { courante: null, scores };
}

/** Un labyrinthe tressé où la boussole qui exagère (× 3) donne un chemin trop long */
export function sceneExagere() {
  for (let g = 1; g < 300; g++) {
    const S = scene('tresse', 8, 8, g);
    const l = largeur(S.lab, S.depart, S.sortie, { film: false }); const x = chercher(S.lab, S.depart, S.sortie, { film: false, poids: 3 });
    if (x.chemin.length - l.chemin.length >= 6) return S;
  }
  return null;
}
/** Un labyrinthe tressé où le glouton trouve un chemin bien plus long, en regardant plus de cases qu'A* */
export function sceneGlouton() {
  for (let g = 1; g < 400; g++) {
    const S = scene('tresse', 8, 8, g);
    const a = etoile(S.lab, S.depart, S.sortie, { film: false }); const x = glouton(S.lab, S.depart, S.sortie, { film: false });
    if (x.chemin.length - a.chemin.length >= 10 && x.explorees > a.explorees) return S;
  }
  return null;
}

function jeuEtoile(app, livre, S) {
  let R = new Recherche(S.lab, S.depart, S.sortie, { mode: 'etoile' });
  const dessiner = (chemin = null) => app.montrer(R.image('', { chemin }), { ...SCORE, cible: 'cases' });
  app.surCase = (c) => {
    const { lab } = S;
    if (R.fini) return;
    const n = (x) => `<b>${nomCase(lab, x)}</b>`;
    if (R.sorties.includes(c)) { livre.dire(`${n(c)} est déjà sortie de la liste.`, 'attention'); return; }
    if (!R.liste.includes(c)) { livre.dire(`${n(c)} n'est pas dans la liste « à visiter » (pointillés orange).`, 'attention'); return; }
    const m = Math.min(...R.liste.map((x) => R.score(x)));
    if (R.score(c) > m) {
      const bon = R.meilleures();
      livre.dire(`Pas celle-là : le score de ${n(c)} est ${R.g.get(c)} + ${R.h(c)} = <b>${R.score(c)}</b>. Mais ${bon.map((x) => `${n(x)} (${R.g.get(x)} + ${R.h(x)} = ${R.score(x)})`).join(', ')} ${bon.length > 1 ? 'ont' : 'a'} un score plus petit.`, 'erreur');
      return;
    }
    const nouv = R.prendre(c);
    if (c === S.sortie) {
      const ch = R.chemin(); dessiner(ch);
      const l = largeur(lab, S.depart, S.sortie, { film: false });
      livre.dire(`🧀 Trouvé ! Tu as sorti <b>${R.sorties.length} cases</b> de la liste. L'onde, sans boussole, en aurait sorti ${l.explorees}. Le chemin fait ${pluriel(ch.length - 1, 'pas')}.`, 'bon');
      livre.reussir('etoile'); livre.signaler('fini');
      return;
    }
    livre.dire(`Bien : ${n(c)} sort de la liste. ${nouv.length ? `Nouvelles cases : ${nouv.map((v) => `${n(v)} (${R.g.get(v)} + ${R.h(v)} = ${R.score(v)})`).join(', ')}.` : 'Rien de nouveau autour : cul-de-sac.'}`, '');
    dessiner();
  };
  dessiner();
  return { recommencer() { R = new Recherche(S.lab, S.depart, S.sortie, { mode: 'etoile' }); livre.taire(); dessiner(); } };
}

/** Montre une recherche finie, et écrit son bilan */
function bilan(app, r, nom, fin) {
  app.animer(r.images, 70, () => { app.etabli.info(`${nom} : ${r.explorees} cases regardées, chemin de ${pluriel(r.chemin.length - 1, 'pas')}`); if (fin) fin(); });
}

export default livreChemins({
  titre: 'A*, l\'onde avec une boussole',
  sousTitre: 'chercher d\'abord du côté du fromage',
  pages: [
    {
      chapitre: 'Comprendre', titre: 'La boussole',
      texte: `<p>${lien('profondeur-largeur', 'L\'onde')} part dans <b>toutes les directions</b>, même à l'opposé du fromage. Quel gâchis !</p>
        <p>Idée : donner à l'onde une <b>boussole</b>. Pour chaque case, on <b>estime</b> la distance jusqu'au fromage en comptant les <b>pas de rue</b> : combien de cases à droite et en bas, en <b>oubliant les murs</b>.</p>
        <p>Par exemple, de A1 au fromage en H8 : 7 cases vers la droite + 7 vers le bas = 14.</p>
        <button class="montre" data-action="voir">Montre-moi les estimations</button>
        <div data-quand="voir" class="cache"><p>Les nombres diminuent quand on s'approche du fromage. Mais attention : ce n'est qu'une <b>estimation</b>. Les murs obligent souvent à faire un détour, donc le vrai chemin est <b>plus long</b> (jamais plus court !).</p></div>`,
      entree(app) { app.S = S0(); app.etabli.titre('La boussole'); app.montrer({ courante: null }); },
      actions: { voir(app, livre) { app.options = { nombres: 'h', degrade: 'tout', fil: false }; app.montrer(estimations(app.S)); app.etabli.info('Estimation = pas de rue jusqu\'au fromage'); livre.signaler('voir'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Le score',
      texte: `<p>A* (on dit « A étoile ») range sa liste « à visiter » avec un <b>score</b> :</p>
        <p class="regle">score = pas déjà faits + estimation</p>
        <ul>
          <li><b>pas déjà faits</b> : depuis 🏠, comme les nombres de l'onde ;</li>
          <li><b>estimation</b> : la boussole, les pas de rue jusqu'à 🧀.</li>
        </ul>
        <p>À chaque étape, on sort la case de <b>plus petit score</b> : celle qui promet le chemin le plus court en passant par elle. Puis on ajoute ses voisins nouveaux, avec leur score.</p>
        <button class="montre" data-action="voir">Montre-moi A*</button>
        <p>Les nombres écrits sont les scores. Les cases de la liste sont colorées : bleu = petit score (prometteur), jaune = grand.</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('A*'); app.panneaux({ compteurs: true, liste: true }); app.options = SCORE; const { lab, depart, sortie } = app.S; app.montrer(etoile(lab, depart, sortie).images[0]); },
      actions: { voir(app) { const { lab, depart, sortie } = app.S; app.animer(etoile(lab, depart, sortie).images, 220); } },
    },
    {
      chapitre: 'Regarder', titre: 'Pas à pas',
      texte: `<p>Appuie sur <b>Étape ▶</b>. Le panneau « À visiter » montre la liste <b>rangée par score</b> : « 3+5=8 » veut dire 3 pas faits + 5 estimés = 8.</p>
        <ul>
          <li>On sort toujours la <b>première</b> de la liste rangée.</li>
          <li>Deux scores égaux ? On prend celle dont l'estimation est la plus petite (la plus proche du fromage).</li>
        </ul>
        <p>Regarde : A* fonce vers le fromage tant que ça marche. Quand un mur l'arrête, les scores grimpent, et il revient essayer une case qu'il avait laissée de côté.</p>`,
      entree(app) { app.S = scene('parfait', 6, 6, 5); app.etabli.titre('A*, pas à pas'); app.panneaux({ compteurs: true, liste: true }); app.options = SCORE; const { lab, depart, sortie } = app.S; app.film(etoile(lab, depart, sortie).images); },
    },
    {
      chapitre: 'À toi de jouer', titre: 'Choisis la prochaine case',
      texte: `<p>Sois A* ! <b>Touche la case</b> de la liste (pointillés orange) qui a le <b>plus petit score</b>.</p>
        <ul>
          <li>Le score est écrit dans chaque case ; le panneau « À visiter » le détaille.</li>
          <li>Égalité ? N'importe laquelle des meilleures est acceptée.</li>
        </ul>
        <p>À la fin, je compare avec l'onde sans boussole.</p>`,
      entree(app, livre) {
        app.etabli.titre('À toi : A*'); app.panneaux({ compteurs: true, liste: true });
        let graine = 17; app.S = scene('parfait', 6, 6, graine);
        let jeu = jeuEtoile(app, livre, app.S);
        app.boutons([
          { texte: '↺ Recommencer', action: () => jeu.recommencer() },
          { texte: '🎲 Un autre', action: () => { graine = Math.floor(Math.random() * 9999) + 1; app.S = scene('parfait', 6, 6, graine); jeu = jeuEtoile(app, livre, app.S); } },
          { texte: '🔁 Tressé', action: () => { graine = Math.floor(Math.random() * 9999) + 1; app.S = scene('tresse', 6, 6, graine); jeu = jeuEtoile(app, livre, app.S); } },
        ]);
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Moins de cases que l\'onde',
      texte: `<p>Dans un labyrinthe parfait, il n'y a qu'un chemin : A* et l'onde trouvent le même. Ce qui change, c'est le <b>travail</b>.</p>
        <button class="montre" data-action="onde">Montre-moi l'onde</button>
        <button class="montre" data-action="etoile">Montre-moi A*</button>
        <p>Compare le nombre de cases regardées (en haut à droite). La boussole évite d'aller fouiller les coins éloignés.</p>
        <p>Dans une <b>salle ouverte</b>, avec un seul grand mur, il y a des milliers de chemins. Là, le plus court compte vraiment !</p>
        <button class="montre" data-action="salleOnde">L'onde dans la salle</button>
        <button class="montre" data-action="salleEtoile">A* dans la salle</button>`,
      entree(app) { app.S = S0(); app.etabli.titre('Onde contre A*'); app.panneaux({ compteurs: true }); app.options = SCORE; app.montrer({ courante: null }); },
      actions: {
        onde(app) { app.S = S0(); app.options = { nombres: 'dist', degrade: true, fil: false }; const { lab, depart, sortie } = app.S; bilan(app, largeur(lab, depart, sortie), 'L\'onde'); },
        etoile(app) { app.S = S0(); app.options = SCORE; const { lab, depart, sortie } = app.S; bilan(app, etoile(lab, depart, sortie), 'A*'); },
        salleOnde(app) { app.S = scene('salle', 10, 8); app.etabli.titre('Une salle avec un mur en U'); app.options = { nombres: 'dist', degrade: true, fil: false }; const { lab, depart, sortie } = app.S; bilan(app, largeur(lab, depart, sortie), 'L\'onde'); },
        salleEtoile(app) { app.S = scene('salle', 10, 8); app.etabli.titre('Une salle avec un mur en U'); app.options = SCORE; const { lab, depart, sortie } = app.S; bilan(app, etoile(lab, depart, sortie), 'A*'); },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Ne jamais exagérer',
      texte: `<p>Avec des boucles, A* trouve-t-il toujours <b>le plus court</b> chemin ? Oui, à une condition : la boussole ne doit <b>jamais exagérer</b>.</p>
        <p>Les pas de rue n'exagèrent jamais : un mur ne peut que <b>rallonger</b> le chemin, jamais le raccourcir. Alors, quand le fromage sort de la liste avec un score de 12, toutes les autres cases de la liste ont un score d'au moins 12 : aucun chemin par elles ne peut faire moins.</p>
        <p>Et si la boussole exagère ? Essayons une boussole qui compte <b>trois fois</b> les pas de rue.</p>
        <button class="montre" data-action="juste">A* avec la bonne boussole</button>
        <button class="montre" data-action="exagere">A* avec la boussole qui exagère</button>
        <div data-quand="exagere" class="cache"><p>Elle fonce vers le fromage et prend le premier chemin qui y mène… qui n'est pas le plus court !</p></div>
        <div class="encadre retiens">Estimation qui n'exagère jamais = A* trouve toujours le plus court chemin, en regardant moins de cases que l'onde.</div>`,
      entree(app) { app.S = sceneExagere(); app.etabli.titre('Labyrinthe tressé'); app.panneaux({ compteurs: true }); app.options = { fil: false }; app.montrer({ courante: null }); },
      actions: {
        juste(app) { const { lab, depart, sortie } = app.S; app.options = { fil: false }; bilan(app, etoile(lab, depart, sortie), 'A*'); },
        exagere(app, livre) { const { lab, depart, sortie } = app.S; app.options = { fil: false }; bilan(app, chercher(lab, depart, sortie, { poids: 3 }), 'Boussole × 3', () => livre.signaler('exagere')); },
      },
    },
    {
      chapitre: 'Le glouton', titre: 'Le glouton pressé',
      texte: `<p>Encore plus simple qu'A* : le <b>glouton</b> ne regarde que la boussole. Son score, c'est seulement l'estimation. Il prend toujours la case qui <b>semble</b> la plus proche du fromage, sans compter les pas déjà faits.</p>
        <p>Dans beaucoup de labyrinthes parfaits, il va très vite. Mais il peut se faire <b>avoir</b> : il fonce dans un couloir qui va vers le fromage… et qui tourne mal.</p>
        <button class="montre" data-action="etoile">A* dans ce labyrinthe tressé</button>
        <button class="montre" data-action="glouton">Le glouton dans ce labyrinthe tressé</button>
        <div data-quand="glouton" class="cache"><p>Le glouton a regardé <b>plus</b> de cases qu'A*, et son chemin est bien <b>plus long</b> ! Il ne se souvient pas du chemin déjà fait, alors il ne voit pas qu'il fait un énorme détour.</p></div>
        <div class="encadre retiens">Le glouton : tentant, souvent rapide, mais <b>pas sûr</b>. A* : la boussole <b>plus</b> les pas déjà faits. C'est ce petit « plus » qui le rend sûr.</div>
        <p>Qui gagne le plus souvent ? Rendez-vous à ${lien('course', 'la course des chercheurs')}.</p>`,
      entree(app) { app.S = sceneGlouton(); app.etabli.titre('Labyrinthe tressé'); app.panneaux({ compteurs: true }); app.options = { fil: false }; app.montrer({ courante: null }); },
      actions: {
        etoile(app) { const { lab, depart, sortie } = app.S; app.options = { fil: false }; bilan(app, etoile(lab, depart, sortie), 'A*'); },
        glouton(app, livre) { const { lab, depart, sortie } = app.S; app.options = { fil: false }; bilan(app, glouton(lab, depart, sortie), 'Le glouton', () => livre.signaler('glouton')); },
      },
    },
  ],
});
