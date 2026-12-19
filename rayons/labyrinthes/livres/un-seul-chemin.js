// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir du labyrinthe, livre 1 : dans un labyrinthe parfait, il n'y a qu'un seul chemin entre deux cases.
import { livreChemins, lien } from '../chemins/vue.js';
import { scene } from '../chemins/labyrinthes.js';
import { CHERCHEURS, cheminPar, carreaux } from '../chemins/chercheurs.js';
import { nomCase, Labyrinthe } from '../boite/modele.js';

const S0 = () => scene('parfait', 8, 8, 3);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 && !/s$/.test(mot) ? 's' : ''}`;

/** Le film : on suit le seul chemin, en regardant les couloirs qui partent sur le côté */
function filmChemin(S) {
  const { lab, depart, sortie } = S;
  const ch = cheminPar(lab, depart, sortie);
  const images = [];
  for (let k = 0; k < ch.length; k++) {
    const c = ch[k];
    const cotes = lab.relieesA(c).filter((v) => v !== ch[k - 1] && v !== ch[k + 1]);
    let t;
    if (k === 0) t = `Départ en <b>${nomCase(lab, c)}</b> 🏠.`;
    else if (c === sortie) t = `🧀 Arrivé en <b>${nomCase(lab, c)}</b> ! Le chemin fait <b>${pluriel(k, 'pas')}</b>, et c'est le seul.`;
    else t = `Pas ${k} : <b>${nomCase(lab, c)}</b>.`;
    if (c !== sortie) {
      if (cotes.length) t += ` Ici, ${cotes.length > 1 ? `${cotes.length} couloirs partent` : 'un couloir part'} sur le côté (en orange) : ${cotes.length > 1 ? 'ils finissent' : 'il finit'} forcément en cul-de-sac, sinon il y aurait une boucle.`;
      else if (k > 0) t += ' Pas de choix ici : un seul couloir continue.';
    }
    images.push({ courante: c, vus: ch.slice(0, k + 1), pile: ch.slice(0, k + 1), pas: k, orange: c === sortie ? [] : cotes, chemin: c === sortie ? ch : null, texte: t });
  }
  return images;
}

/** Le jeu : tracer le chemin en touchant les cases voisines ; retoucher l'avant-dernière pour reculer */
function jeuTracer(app, livre, S) {
  let suite = [S.depart]; let pas = 0; const vues = new Set([S.depart]);
  const dessiner = (fini = false) => {
    app.montrer({ courante: suite[suite.length - 1], vus: [...vues], pile: suite.slice(), pas, chemin: fini ? suite : null }, { ...app.options, cible: 'cases' });
  };
  app.surCase = (c) => {
    const { lab } = S; const der = suite[suite.length - 1];
    if (der === S.sortie) return;
    if (suite.length > 1 && c === suite[suite.length - 2]) { suite.pop(); pas++; livre.taire(); dessiner(); return; }
    if (c === der) return;
    if (!lab.sontVoisines(der, c)) { livre.dire('Touche une case <b>juste à côté</b> du pion.', 'attention'); return; }
    if (!lab.ouvert(der, c)) { livre.dire(`Il y a un mur entre <b>${nomCase(lab, der)}</b> et <b>${nomCase(lab, c)}</b>.`, 'attention'); return; }
    if (suite.includes(c)) { livre.dire('Tu es déjà passé par là.', 'attention'); return; }
    suite.push(c); vues.add(c); pas++; livre.taire();
    if (c === S.sortie) {
      dessiner(true);
      const court = cheminPar(lab, S.depart, S.sortie).length - 1;
      livre.dire(`🧀 Bravo ! Ton chemin fait <b>${pluriel(suite.length - 1, 'pas')}</b>. Tu as fait ${pluriel(pas, 'pas')} en tout, allers-retours compris, et regardé ${pluriel(vues.size, 'case')}. ${suite.length - 1 === court ? 'C\'est <b>le</b> chemin : il n\'y en a pas d\'autre.' : ''}`, 'bon');
      livre.reussir('tracer'); livre.signaler('arrive');
      return;
    }
    dessiner();
  };
  dessiner();
  return { recommencer() { suite = [S.depart]; pas = 0; vues.clear(); vues.add(S.depart); livre.taire(); dessiner(); } };
}

/** Un labyrinthe tressé : deux chemins de 🏠 à 🧀 (vert et bleu) */
function actionTresse(app, livre) {
  const T = scene('tresse', 8, 8, 3); app.S = T; app.surCase = null;
  const { lab, depart, sortie } = T;
  const ch = cheminPar(lab, depart, sortie);
  let autre = null;
  for (let k = 0; k < ch.length - 1 && !autre; k++) {
    const sans = (a, b) => Labyrinthe.cle(a, b) !== Labyrinthe.cle(ch[k], ch[k + 1]);
    autre = cheminPar(lab, depart, sortie, sans);
  }
  const cases = {}; if (autre) for (const c of autre) cases[c] = 'choix';
  const fl = (t) => t.slice(0, -1).map((x, k) => [x, t[k + 1]]);
  app.etabli.titre('Labyrinthe tressé : des boucles');
  app.montrer({ courante: null, chemin: ch }, { cases, fleches: [...fl(ch), ...(autre ? fl(autre) : [])] });
  app.etabli.info(autre ? `Deux chemins : ${pluriel(ch.length - 1, 'pas')} (vert) et ${pluriel(autre.length - 1, 'pas')} (bleu).` : '');
  livre.signaler('tresse');
}

/** Toutes les méthodes sur le même labyrinthe : le même chemin, pas le même travail */
function actionTous(app, livre) {
  const { lab, depart, sortie } = app.S;
  const ref = cheminPar(lab, depart, sortie);
  const res = CHERCHEURS.map((ch) => ({ ch, r: ch.f(lab, depart, sortie, { film: false }) }));
  const memes = res.filter((x) => x.r.trouve && x.r.chemin.join() === ref.join()).length;
  app.montrer({ courante: null, chemin: ref });
  app.etabli.info(`${memes} méthodes sur ${res.length} : le même chemin de ${pluriel(ref.length - 1, 'pas')}`);
  livre.dire(`<b>${memes} méthodes sur ${res.length}</b> trouvent exactement le même chemin (en vert). Mais pas avec le même travail :<br>${res.map(({ ch, r }) => `${ch.icone} ${ch.nom} : <b>${r.explorees}</b> cases regardées${ch.vue === 'souris' ? ' 🐭' : ' 🗺️'}`).join('<br>')}`, 'bon');
}

export default livreChemins({
  titre: 'Un seul chemin',
  sousTitre: 'le travail du chercheur de sortie',
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Trouver la sortie',
      texte: `<p>Tu es une petite souris 🐭 dans un labyrinthe. Tu pars de ta maison 🏠 (la case de départ) et le fromage 🧀 est à la sortie, tout au fond. Comment trouver le chemin ? Sur le plateau, le museau de la souris montre où elle regarde.</p>
        <p>Il y a deux façons très différentes de chercher :</p>
        <ul>
          <li><b>Vue d'en haut</b> : on a la <b>carte</b> de tout le labyrinthe, comme sur un dessin. On peut réfléchir avant de bouger.</li>
          <li><b>Vue de la souris</b> : on est <b>dedans</b>. On ne voit que les murs de sa case. Le reste est caché, comme dans le brouillard.</li>
        </ul>
        <button class="montre" data-action="haut">Montre-moi la vue d'en haut</button>
        <button class="montre" data-action="souris">Montre-moi la vue de la souris</button>
        <p>Dans ce rayon, chaque livre raconte une <b>méthode</b> pour trouver la sortie. Certaines marchent à l'aveugle, comme une souris. D'autres ont besoin de la carte.</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('Où est le chemin ?'); app.montrer({ courante: app.S.depart }); },
      actions: {
        haut(app) { app.etabli.titre('Vue d\'en haut : on voit tout'); app.options = {}; app.montrer({ courante: app.S.depart }); },
        souris(app) { app.etabli.titre('Vue de la souris : presque tout est caché'); app.options = { souris: true }; app.montrer({ courante: app.S.depart, vus: [app.S.depart] }); },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Un seul chemin',
      texte: `<p>Notre labyrinthe est <b>parfait</b> (voir ${lien('secret', 'Le secret des labyrinthes parfaits')}) :</p>
        <ol>
          <li><b>Tout est relié</b> : il existe <b>au moins un</b> chemin entre deux cases.</li>
          <li><b>Pas de boucle</b> : il n'en existe <b>pas deux</b>.</li>
        </ol>
        <p>Pourquoi pas deux ? Imagine deux chemins différents de 🏠 à 🧀. Tu pars par le premier, et tu reviens par le second : tu as fait un tour, une <b>boucle</b> ! Or il n'y en a pas.</p>
        <p><b>Touche une case</b>, puis une autre : je te montre <b>le</b> chemin entre les deux.</p>
        <div class="encadre retiens">Dans un labyrinthe parfait, entre deux cases, il y a <b>exactement un</b> chemin. Trouver la sortie, c'est trouver <b>ce</b> chemin-là.</div>
        <div data-hypothese="tresse-chemins"></div>
        <div data-quand="hypothese-tresse-chemins" class="cache"><button class="montre" data-action="tresse">Remontre-moi le labyrinthe tressé</button></div>
        <div data-quand="tresse" class="cache"><p>Le ${lien('tresse', 'labyrinthe tressé')} a des boucles : entre 🏠 et 🧀, il y a <b>plusieurs</b> chemins (vert et bleu). Là, on peut chercher <b>le plus court</b>. C'est une autre histoire, qu'on retrouve avec l'onde et A*.</p></div>`,
      entree(app, livre) {
        app.S = S0(); app.etabli.titre('Touche deux cases');
        let premiere = null;
        const vide = () => app.montrer({ courante: null }, { cible: 'cases' });
        vide();
        app.surCase = (c) => {
          const { lab } = app.S;
          if (premiere === null) { premiere = c; app.montrer({ courante: null }, { cible: 'cases', cases: { [c]: 'attention' } }); app.etabli.info(`De <b>${nomCase(lab, c)}</b> à… ?`); return; }
          const ch = cheminPar(lab, premiere, c);
          app.montrer({ courante: null, chemin: ch }, { cible: 'cases' });
          app.etabli.info(`De ${nomCase(lab, premiere)} à ${nomCase(lab, c)} : un seul chemin, ${pluriel(ch.length - 1, 'pas')}.`);
          livre.taire(); premiere = null;
        };
      },
      hypothese: (app, livre) => ({
        id: 'tresse-chemins',
        question: 'Et dans un labyrinthe <b>tressé</b>, entre 🏠 et 🧀, combien de chemins ?',
        rappel: ['Un labyrinthe tressé est un labyrinthe parfait dont on a ouvert des culs-de-sac : il a des <b>boucles</b>.', 'Ci-dessus : deux chemins différents entre deux cases, ça fait une boucle.'],
        choix: [{ v: 'un', t: 'Toujours un seul', icone: '1️⃣' }, { v: 'plusieurs', t: 'Plusieurs', icone: '🔀' }],
        pourquoi: [
          { v: 'boucle', t: 'Une boucle donne deux façons de passer', juste: true },
          { v: 'relie', t: 'Tout est encore relié, donc un seul chemin', retour: '« Tout est relié » dit qu\'il y a <b>au moins</b> un chemin. C\'est « pas de boucle » qui empêchait d\'en avoir deux.' },
        ],
        reponse: 'plusieurs',
        reveler: () => actionTresse(app, livre),
      }),
      actions: {
        tresse(app, livre) { actionTresse(app, livre); },
      },
    },
    {
      chapitre: 'Regarder', titre: 'Le chemin, pas à pas',
      texte: `<p>Regarde ce labyrinthe 6 × 6 (36 cases) : on va y suivre le seul chemin de 🏠 à 🧀. Mais d'abord, ton estimation :</p>
        <div data-hypothese="longueur"></div>
        <div data-quand="hypothese-longueur" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle : on suit le seul chemin de 🏠 à 🧀.</p>
        <ul>
          <li>Les cases <b>orange</b> : des couloirs qui partent sur le côté. Ils ne mènent nulle part : chacun finit en cul-de-sac.</li>
          <li>Le <b>fil rose</b> : le chemin déjà fait.</li>
        </ul>
        <p>Facile quand on connaît la réponse ! Toute la difficulté, c'est de choisir le bon couloir à chaque <span class="mot" data-def="Une case d'où partent au moins trois couloirs : il faut choisir.">carrefour</span> sans savoir où il mène.</p></div>`,
      entree(app) { app.S = scene('parfait', 6, 6, 5); app.etabli.titre('Le seul chemin'); app.panneaux({ compteurs: true }); app.film(filmChemin(app.S)); },
      hypothese: (app) => {
        const { lab, depart, sortie } = app.S; const rue = carreaux(lab, depart, sortie);
        return {
          id: 'longueur',
          question: 'Combien de <b>pas</b> fait le chemin de 🏠 à 🧀 ? Suis-le des yeux sur la carte, ou estime.',
          rappel: [`Sans les murs, il faudrait <b>${rue} pas</b> (${lab.colonnes - 1} vers la droite + ${lab.lignes - 1} vers le bas) : les murs ne peuvent que rallonger.`, 'Le labyrinthe est parfait : il n\'y a qu\'<b>un</b> chemin, et il ne passe jamais deux fois par la même case.'],
          nombre: { min: rue, max: lab.n - 1, pas: 1, depart: rue, unite: 'pas' },
          tolerance: 2,
          pourquoi: [
            { v: 'suivi', t: 'Je l\'ai suivi des yeux sur la carte', juste: true },
            { v: 'rue', t: 'À peu près les pas de rue', retour: 'Les pas de rue oublient les murs : ici, les murs obligent à de grands détours.' },
            { v: 'moitie', t: 'À peu près la moitié des cases' },
          ],
          reponse: (pari, images) => images[images.length - 1].chemin.length - 1,
          expliquer: (v) => `Le chemin passe par ${v + 1} des ${lab.n} cases (avec 🏠 et 🧀).`,
        };
      },
    },
    {
      chapitre: 'À toi de jouer', titre: 'Trace le chemin',
      texte: `<p>Trouve le chemin de 🏠 à 🧀. <b>Touche une case voisine</b> du pion pour avancer.</p>
        <ul>
          <li>Pour <b>reculer</b>, touche la case d'où tu viens.</li>
          <li><b>🐭 Mode souris</b> : tu ne vois que les cases où tu es déjà passé. Beaucoup plus dur !</li>
        </ul>
        <p>Les compteurs disent combien de <b>pas</b> tu as faits (allers-retours compris) et combien de <b>cases</b> tu as regardées.</p>
        <div class="encadre defi">En mode souris, arrives-tu au fromage en moins de pas que la première fois ? Essaie d'avoir une <b>méthode</b>, plutôt que de compter sur la chance.</div>`,
      entree(app, livre) {
        app.etabli.titre('À toi : de 🏠 à 🧀'); app.panneaux({ compteurs: true });
        let graine = 11;
        app.S = scene('parfait', 7, 7, graine);
        let jeu = jeuTracer(app, livre, app.S);
        app.boutons([
          { texte: '↺ Recommencer', action: () => jeu.recommencer() },
          { texte: '🎲 Un autre labyrinthe', action: () => { graine = Math.floor(Math.random() * 9999) + 1; app.S = scene('parfait', 7, 7, graine); jeu = jeuTracer(app, livre, app.S); } },
        ]);
        app.boutonSouris(() => jeu.recommencer());
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le même chemin pour tout le monde',
      texte: `<p>Puisqu'il n'y a qu'<b>un seul</b> chemin, toutes les méthodes qui trouvent la sortie trouvent… <b>le même</b> !</p>
        <div data-hypothese="memes"></div>
        <div data-quand="hypothese-memes" class="cache"><button class="montre" data-action="tous">Remontre-moi toutes les méthodes sur ce labyrinthe</button></div>
        <p>Alors, qu'est-ce qui change d'une méthode à l'autre ?</p>
        <ul>
          <li><b>Le travail</b> : combien de cases elle regarde avant de trouver.</li>
          <li><b>Ce qu'elle a besoin de savoir</b> :
            <ul>
              <li>🐭 <b>à l'aveugle</b>, comme une souris : ${lien('main-sur-le-mur', 'la main sur le mur')} (et le Pledge), ${lien('tremaux', 'la craie de Trémaux')}, ${lien('profondeur-largeur', 'en profondeur avec un fil')} ;</li>
              <li>🗺️ <b>avec la carte</b>, vue d'en haut : ${lien('culs-de-sac', 'boucher les culs-de-sac')}, ${lien('profondeur-largeur', 'l\'onde')}, ${lien('a-etoile', 'A* et le glouton')}.</li>
            </ul></li>
        </ul>
        <div class="encadre retiens">Labyrinthe parfait : un seul chemin, donc toutes les méthodes trouvent le même. La différence, c'est le <b>nombre de cases regardées</b> et ce qu'il faut <b>savoir</b> (la carte, ou seulement ses murs).</div>
        <p>Pour les voir toutes courir ensemble : ${lien('course', 'La course des chercheurs')}.</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('Un labyrinthe 8 × 8'); app.montrer({ courante: null }); },
      hypothese: (app, livre) => ({
        id: 'memes',
        question: `${CHERCHEURS.length} méthodes cherchent la sortie de ce labyrinthe parfait, et toutes la trouvent. Combien trouveront <b>exactement le même</b> chemin ?`,
        rappel: ['Labyrinthe parfait : entre deux cases, il y a <b>exactement un</b> chemin.'],
        nombre: { min: 0, max: CHERCHEURS.length, pas: 1, depart: 1, unite: 'méthodes' },
        tolerance: 0,
        pourquoi: [
          { v: 'un', t: 'Il n\'y a qu\'un chemin, donc toutes', juste: true },
          { v: 'methode', t: 'Chaque méthode a sa façon de chercher, donc son chemin', retour: 'Les façons de chercher sont différentes, mais il n\'y a qu\'<b>un</b> chemin à trouver : elles finissent toutes dessus.' },
        ],
        reponse: () => { const { lab, depart, sortie } = app.S; const ref = cheminPar(lab, depart, sortie).join(); return CHERCHEURS.filter((ch) => { const r = ch.f(lab, depart, sortie, { film: false }); return r.trouve && r.chemin.join() === ref; }).length; },
        reveler: () => actionTous(app, livre),
      }),
      actions: {
        tous(app, livre) { actionTous(app, livre); },
      },
    },
  ],
});
