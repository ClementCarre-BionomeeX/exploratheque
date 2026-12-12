// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir du labyrinthe, livre 5 : en profondeur (le fil, une pile) et en largeur (l'onde, une file). Et les deux ondes.
import { livreChemins, lien } from '../chemins/vue.js';
import { scene } from '../chemins/labyrinthes.js';
import { profondeur, largeur, deuxOndes, Recherche } from '../chemins/chercheurs.js';
import { nomCase } from '../boite/modele.js';

const S0 = () => scene('parfait', 8, 8, 3);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 && !/s$/.test(mot) ? 's' : ''}`;
const ONDE = { nombres: 'dist', degrade: true, fil: false };

/** Un labyrinthe tressé où le fil trouve un chemin plus long que l'onde */
function sceneDetour() {
  for (let g = 1; g < 300; g++) {
    const S = scene('tresse', 8, 8, g);
    const p = profondeur(S.lab, S.depart, S.sortie, { film: false }); const l = largeur(S.lab, S.depart, S.sortie, { film: false });
    if (p.chemin.length - l.chemin.length >= 6) return S;
  }
  return scene('tresse', 8, 8, 1);
}

function jeuOnde(app, livre, S) {
  let R = new Recherche(S.lab, S.depart, S.sortie, { mode: 'onde' });
  const dessiner = (chemin = null) => app.montrer(R.image('', { chemin }), { ...ONDE, cible: 'cases' });
  app.surCase = (c) => {
    const { lab } = S;
    if (R.fini) return;
    if (R.sorties.includes(c)) { livre.dire(`<b>${nomCase(lab, c)}</b> est déjà sortie de la file.`, 'attention'); return; }
    if (!R.liste.includes(c)) { livre.dire(`<b>${nomCase(lab, c)}</b> n'est pas dans la file : l'onde ne l'a pas encore touchée.`, 'attention'); return; }
    const m = Math.min(...R.liste.map((x) => R.score(x)));
    if (R.score(c) > m) {
      const bon = R.meilleures();
      livre.dire(`Pas encore ! <b>${nomCase(lab, c)}</b> est à ${pluriel(R.score(c), 'pas')}, mais ${bon.map((x) => `<b>${nomCase(lab, x)}</b>`).join(', ')} ${bon.length > 1 ? 'sont' : 'est'} à ${pluriel(m, 'pas')} seulement. L'onde touche d'abord les cases les plus proches.`, 'erreur');
      return;
    }
    const nouv = R.prendre(c);
    if (c === S.sortie) {
      const ch = R.chemin();
      dessiner(ch);
      livre.dire(`🧀 L'onde touche le fromage : <b>${pluriel(R.g.get(c), 'pas')}</b> du départ. Pour retrouver le chemin, on part du fromage et on descend les nombres un par un : ${R.g.get(c)}, ${R.g.get(c) - 1}, ${R.g.get(c) - 2}… jusqu'à 0.`, 'bon');
      livre.reussir('onde'); livre.signaler('fini');
      return;
    }
    livre.dire(nouv.length ? `Bien ! L'onde passe de <b>${nomCase(lab, c)}</b> à ${nouv.map((v) => `<b>${nomCase(lab, v)}</b>`).join(', ')} : ${pluriel(R.g.get(c) + 1, 'pas')}.` : `Bien ! Rien de nouveau autour de <b>${nomCase(lab, c)}</b> : un cul-de-sac.`, '');
    dessiner();
  };
  dessiner();
  return { recommencer() { R = new Recherche(S.lab, S.depart, S.sortie, { mode: 'onde' }); livre.taire(); dessiner(); } };
}

export default livreChemins({
  titre: 'Le fil et l\'onde',
  sousTitre: 'chercher en profondeur, chercher en largeur',
  pages: [
    {
      chapitre: 'Comprendre', titre: 'En profondeur : le fil',
      texte: `<p>Première idée : faire comme ${lien('backtracker', 'le fil d\'Ariane')}, mais pour <b>chercher</b> au lieu de fabriquer.</p>
        <ol class="etapes-algo">
          <li>On avance vers une case voisine <b>pas encore visitée</b> (on essaie nord, est, sud, ouest) et on déroule le fil.</li>
          <li>Coincé ? On <b>recule</b> le long du fil jusqu'à une case qui a encore un voisin libre.</li>
          <li>On s'arrête sur le fromage. Le fil <b>est</b> le chemin.</li>
        </ol>
        <p>On va le plus loin possible dans un couloir avant d'en essayer un autre : c'est chercher <b>en profondeur</b>. Le fil, c'est une <b>pile</b> : on pose et on enlève en haut.</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        <p>Une souris peut le faire dans le noir : il lui suffit d'un fil.</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('En profondeur'); app.panneaux({ compteurs: true, pile: true }); app.montrer({ courante: app.S.depart, vus: [app.S.depart], pile: [app.S.depart] }); },
      actions: { voir(app) { const { lab, depart, sortie } = app.S; app.animer(profondeur(lab, depart, sortie).images, 120); } },
    },
    {
      chapitre: 'Comprendre', titre: 'En largeur : l\'onde',
      texte: `<p>Deuxième idée : verser une goutte d'encre en 🏠 et la regarder se répandre, comme une <b>onde</b> dans l'eau.</p>
        <ul>
          <li>D'abord les cases à <b>1 pas</b> du départ, puis celles à <b>2 pas</b>, puis à 3…</li>
          <li>Chaque case reçoit son <b>nombre de pas</b> depuis le départ, écrit dedans.</li>
        </ul>
        <p>Pour ne rien oublier, on range les cases touchées dans une <b>file</b>, comme à la boulangerie : on ajoute à la fin, on sert le premier.</p>
        <button class="montre" data-action="voir">Montre-moi l'onde</button>
        <p>Il faut voir toute la carte : l'onde avance partout à la fois, une souris ne peut pas être à plusieurs endroits en même temps !</p>
        <div class="encadre">Dans le rayon Villes, <a href="livre.html?l=villes/chemin-court">le chemin le plus court</a> utilise la <b>même onde</b>, mais avec des routes de longueurs différentes (c'est la méthode de Dijkstra). Ici, chaque pas compte pour 1.</div>`,
      entree(app) { app.S = S0(); app.etabli.titre('En largeur'); app.panneaux({ compteurs: true, liste: true }); app.options = ONDE; const { lab, depart, sortie } = app.S; app.montrer(largeur(lab, depart, sortie).images[0]); },
      actions: { voir(app) { const { lab, depart, sortie } = app.S; app.animer(largeur(lab, depart, sortie).images, 120); } },
    },
    {
      chapitre: 'Regarder', titre: 'Le fil, pas à pas',
      texte: `<p>Appuie sur <b>Étape ▶</b>. Le panneau « Le fil (la pile) » montre les cases du fil, la plus récente en haut.</p>
        <ul>
          <li>Une case <b>grise</b> : déjà visitée, on n'y retourne plus.</li>
          <li>Coincé : on enlève la case du haut de la pile, on recule.</li>
        </ul>
        <p>Remarque : quand on arrive au fromage, on n'a peut-être pas tout visité. On s'arrête dès qu'on l'a trouvé.</p>`,
      entree(app) { app.S = scene('parfait', 6, 6, 5); app.etabli.titre('En profondeur, pas à pas'); app.panneaux({ compteurs: true, pile: true }); const { lab, depart, sortie } = app.S; app.film(profondeur(lab, depart, sortie).images); },
    },
    {
      chapitre: 'Regarder', titre: 'L\'onde, pas à pas',
      texte: `<p>Appuie sur <b>Étape ▶</b>. À chaque étape, on <b>sort la première case de la file</b>, et on ajoute à la fin ses voisins pas encore touchés, avec un pas de plus.</p>
        <ul>
          <li>Les nombres : le nombre de pas depuis 🏠.</li>
          <li>Les couleurs : du bleu (près) au jaune (loin).</li>
          <li>En pointillés orange : les cases dans la file.</li>
        </ul>
        <p>Regarde la file : les nombres y sont toujours rangés, et ne diffèrent jamais de plus de 1.</p>`,
      entree(app) { app.S = scene('parfait', 6, 6, 5); app.etabli.titre('L\'onde, pas à pas'); app.panneaux({ compteurs: true, liste: true }); app.options = ONDE; const { lab, depart, sortie } = app.S; app.film(largeur(lab, depart, sortie).images); },
    },
    {
      chapitre: 'À toi de jouer', titre: 'Sois l\'onde',
      texte: `<p>C'est toi l'onde ! <b>Touche la case</b> que l'onde doit toucher maintenant : une case de la file (pointillés orange) avec le <b>plus petit nombre</b>.</p>
        <p>Les nouvelles cases et leurs nombres s'écrivent tout seuls.</p>
        <p>Quand l'onde touche le fromage, je te montre comment retrouver le chemin.</p>
        <div class="encadre defi">Deux cases ont le même nombre ? Tu peux prendre n'importe laquelle : elles sont à la même distance.</div>`,
      entree(app, livre) {
        app.etabli.titre('À toi : sois l\'onde'); app.panneaux({ compteurs: true, liste: true });
        let graine = 13; app.S = scene('parfait', 5, 5, graine);
        let jeu = jeuOnde(app, livre, app.S);
        app.boutons([
          { texte: '↺ Recommencer', action: () => jeu.recommencer() },
          { texte: '🎲 Un autre', action: () => { graine = Math.floor(Math.random() * 9999) + 1; app.S = scene('parfait', 5, 5, graine); jeu = jeuOnde(app, livre, app.S); } },
          { texte: '🔁 Tressé', titre: 'Un labyrinthe avec des boucles', action: () => { graine = Math.floor(Math.random() * 9999) + 1; app.S = scene('tresse', 5, 5, graine); jeu = jeuOnde(app, livre, app.S); } },
        ]);
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le plus court chemin',
      texte: `<p>Dans un labyrinthe parfait, le fil et l'onde trouvent le même chemin : il n'y en a qu'un !</p>
        <p>Mais dans un ${lien('tresse', 'labyrinthe tressé')}, il y a plusieurs chemins. Le fil prend <b>le premier</b> qu'il trouve. L'onde, elle, trouve toujours <b>le plus court</b>. Pourquoi ?</p>
        <ul>
          <li>L'onde touche toutes les cases à 1 pas, puis toutes celles à 2 pas, etc. Elle ne touche une case à 5 pas qu'après avoir fini <b>toutes</b> celles à 4 pas.</li>
          <li>Donc la <b>première fois</b> qu'elle touche le fromage, c'est par le chemin le plus court : s'il y en avait un plus court, elle l'aurait touché plus tôt !</li>
        </ul>
        <button class="montre" data-action="comparer">Montre-moi le fil et l'onde dans un labyrinthe tressé</button>
        <div class="encadre retiens">Le fil (en profondeur) : peu de mémoire, une souris peut le faire, mais pas forcément le plus court. L'onde (en largeur) : il faut la carte, mais elle donne toujours le plus court chemin.</div>`,
      entree(app) { app.S = sceneDetour(); app.etabli.titre('Labyrinthe tressé'); app.panneaux({ compteurs: true }); app.montrer({ courante: null }); },
      actions: {
        comparer(app) {
          const { lab, depart, sortie } = app.S;
          const p = profondeur(lab, depart, sortie, { film: false }); const l = largeur(lab, depart, sortie, { film: false });
          app.options = { fil: false };
          app.animer([{ courante: null }, { courante: null, chemin: p.chemin, pile: p.chemin }, { courante: null, chemin: p.chemin, pile: p.chemin }, { courante: null, chemin: l.chemin }], 1200,
            () => app.etabli.info(`Le fil : ${pluriel(p.chemin.length - 1, 'pas')} · l'onde : ${pluriel(l.chemin.length - 1, 'pas')}`));
          app.etabli.info(`Le fil trouve ${pluriel(p.chemin.length - 1, 'pas')}… puis l'onde…`);
        },
      },
    },
    {
      chapitre: 'Les deux ondes', titre: 'L\'onde des deux côtés',
      texte: `<p>Et si on versait de l'encre <b>des deux côtés</b> ? Une onde bleue part de 🏠, une onde rose part de 🧀. Elles avancent chacune leur tour, d'un pas à la fois.</p>
        <p>Quand elles se <b>touchent</b>, on a trouvé le chemin : on recolle le morceau bleu et le morceau rose.</p>
        <button class="montre" data-action="une">Montre-moi une seule onde</button>
        <button class="montre" data-action="deux">Montre-moi les deux ondes</button>
        <p>Pourquoi c'est souvent plus rapide ? Une onde qui va loin devient très <b>large</b>. Deux petites ondes qui vont chacune à mi-chemin touchent moins de cases qu'une grande.</p>
        <div class="encadre">Pour la course entre une et deux ondes sur des centaines de labyrinthes : ${lien('course', 'La course des chercheurs')}.</div>`,
      entree(app) { app.S = scene('tresse', 10, 10, 4); app.etabli.titre('Une onde, ou deux ?'); app.panneaux({ compteurs: true }); app.options = ONDE; app.montrer({ courante: null }); },
      actions: {
        une(app) { const { lab, depart, sortie } = app.S; const r = largeur(lab, depart, sortie); app.animer(r.images, 60, () => app.etabli.info(`Une onde : ${r.explorees} cases sorties de la file`)); },
        deux(app) { const { lab, depart, sortie } = app.S; const r = deuxOndes(lab, depart, sortie); app.animer(r.images, 500, () => app.etabli.info(`Deux ondes : ${r.explorees} cases sorties des files`)); },
      },
    },
    {
      chapitre: 'Les deux ondes', titre: 'Les deux ondes, pas à pas',
      texte: `<p>Appuie sur <b>Étape ▶</b>. À chaque étape, une des deux ondes avance d'un rang : toutes les cases de son bord avancent d'un pas.</p>
        <ul>
          <li><b>Bleu</b> : l'onde partie de 🏠 ; <b>rose</b> : celle partie de 🧀.</li>
          <li>Les nombres : les pas depuis 🏠 (bleu) ou depuis 🧀 (rose).</li>
        </ul>
        <p>Au moment où elles se touchent : le pas bleu + le pas rose = la longueur du chemin.</p>`,
      entree(app) { app.S = scene('tresse', 8, 8, 4); app.etabli.titre('Deux ondes, pas à pas'); app.panneaux({ compteurs: true }); app.options = { nombres: 'dist', fil: false }; const { lab, depart, sortie } = app.S; app.film(deuxOndes(lab, depart, sortie).images); },
    },
  ],
});
