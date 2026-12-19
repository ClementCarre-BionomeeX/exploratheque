// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir du labyrinthe, livre 2 : la main sur le mur (et le Pledge, qui ajoute un compteur de virages).
import { livreChemins, lien } from '../chemins/vue.js';
import { scene, tresse } from '../chemins/labyrinthes.js';
import { mainDroite, pledge, pasMainDroite, passagesParcourus, piegeMainDroite, piegePledge, cheminPar } from '../chemins/chercheurs.js';
import { nomCase } from '../boite/modele.js';

const S0 = () => scene('parfait', 8, 8, 3);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 && !/s$/.test(mot) ? 's' : ''}`;
const vers = (d) => (d === 'ouest' || d === 'est' ? `vers l'${d}` : `vers le ${d}`);
const NOM_TOUR = { 1: 'À droite', 0: 'Tout droit', 3: 'À gauche', 2: 'Demi-tour' };
/** Joue une animation de résultat (lancer(fin)) et attend sa fin, au plus `max` ms ; tout de suite en revenant sur la page */
const attendre = (lancer, { restaure } = {}, max = 4000) => new Promise((ok) => { lancer(restaure ? null : ok); setTimeout(ok, restaure ? 0 : max); });
const SORT = [{ v: 'sort', t: 'Elle trouve la sortie', icone: '🧀' }, { v: 'rond', t: 'Elle tourne en rond pour toujours', icone: '🔁' }];
let piege = null; let pieges = null;
const lePiege = () => (piege = piege || piegeMainDroite(tresse));
const lePledge = () => (pieges = pieges || piegePledge(tresse));

/** Le jeu : l'enfant fait les pas de la main droite ; le juge vérifie chaque pas */
function jeuMain(app, livre, S) {
  let e;
  const depart = () => { e = { c: S.depart, regard: 'sud', trace: [S.depart], vus: new Set([S.depart]), justes: 0, ecarts: 0 }; };
  const dessiner = (chemin = null) => app.montrer({ courante: e.c, regard: e.regard, vus: [...e.vus], pile: e.trace.slice(), pas: e.trace.length - 1, chemin }, { ...app.options, regard: true, cible: 'cases' });
  depart();
  app.surCase = (c) => {
    const { lab } = S;
    if (e.c === S.sortie) return;
    if (c === e.c) return;
    if (!lab.sontVoisines(e.c, c)) { livre.dire('Touche une case <b>juste à côté</b> du pion.', 'attention'); return; }
    // un seul essai par pas (hypothèse d'abord) : une erreur est expliquée, puis la souris fait le bon pas
    const p = pasMainDroite(lab, e.c, e.regard);
    const juste = c === p.v;
    const essais = p.essais.map((x) => `${NOM_TOUR[x.tour]} (${vers(x.dir)}) : ${x.ouvert ? '<b>ouvert</b>' : 'mur'}`).join(' ; ');
    if (juste) e.justes++; else e.ecarts++;
    const regardAvant = e.regard;
    e.c = p.v; e.regard = p.regard; e.trace.push(p.v); e.vus.add(p.v);
    if (juste) livre.dire(`${NOM_TOUR[p.tour]} : bien ! Tu regardes maintenant ${vers(e.regard)}.`, '');
    else livre.dire(`Tu regardais ${vers(regardAvant)} (la flèche). La main droite essaie dans l'ordre : ${essais}. Elle va donc en <b>${nomCase(lab, p.v)}</b> : la souris y est allée pour toi.`, 'erreur');
    if (e.c === S.sortie) {
      const ch = cheminPar(lab, S.depart, S.sortie);
      dessiner(ch);
      livre.dire(`🧀 Sorti en <b>${pluriel(e.trace.length - 1, 'pas')}</b>, sans jamais lâcher le mur ! Tu as choisi comme la main droite <b>${e.justes} fois sur ${e.justes + e.ecarts}</b>. ${e.trace.length === ch.length ? 'Pas un seul aller-retour : la main droite est allée tout droit au fromage.' : `Le chemin, lui, fait ${pluriel(ch.length - 1, 'pas')} : les autres pas sont des allers-retours dans les culs-de-sac.`}`, 'bon');
      livre.reussir('main'); livre.signaler('arrive');
      return;
    }
    dessiner();
  };
  dessiner();
  return { recommencer() { depart(); livre.taire(); dessiner(); } };
}

/** Le tour complet de la haie, sans fromage ; fin() à la fin */
function actionTour(app, livre, fin) {
  const { lab, depart } = app.S;
  const r = mainDroite(lab, depart, null);
  const fois = Object.values(passagesParcourus(r.trace));
  const tous2 = fois.length === lab.nbPassages && fois.every((n) => n === 2);
  app.animer(r.images.slice(0, -1), 70, () => {
    app.etabli.info(`${pluriel(r.pas, 'pas')} = 2 × ${lab.nbPassages} couloirs${tous2 ? ' : chaque couloir deux fois' : ''}`);
    livre.signaler('tour'); if (fin) fin();
  });
}

/** La main droite dans le labyrinthe à îlots ; fin() à la fin */
function actionRate(app, livre, fin) {
  const { lab, depart, sortie } = app.S;
  const r = mainDroite(lab, depart, sortie);
  app.animer(r.images, 110, () => { app.etabli.info(`${r.trouve ? 'Trouvé' : `Raté : ${pluriel(lab.n - r.explorees, 'case')} jamais visitée${lab.n - r.explorees > 1 ? 's' : ''}`}`); livre.signaler('rate'); if (fin) fin(); });
}

/** Le Pledge sans compteur ; fin() à la fin */
function actionNaif(app, livre, fin) {
  const { lab, depart, sortie } = app.S; const r = pledge(lab, depart, sortie, { cap: lePledge().cap, naif: true });
  app.animer(r.images, 90, () => { app.etabli.info(r.trouve ? 'Sorti' : 'Sans compteur : elle tourne en rond'); livre.signaler('naif'); if (fin) fin(); });
}

export default livreChemins({
  titre: 'La main sur le mur',
  sousTitre: 'ne jamais lâcher le mur, et le Pledge',
  pages: [
    {
      chapitre: 'Comprendre', titre: 'La règle de la main droite',
      texte: `<p>Une méthode de souris, qui marche <b>dans le noir</b> : on pose la <b>main droite</b> sur le mur, et on ne la lâche <b>jamais</b>.</p>
        <p>À chaque case, on essaie dans cet ordre :</p>
        <ol class="etapes-algo">
          <li>tourner à <b>droite</b> ;</li>
          <li>sinon aller <b>tout droit</b> ;</li>
          <li>sinon tourner à <b>gauche</b> ;</li>
          <li>sinon (cul-de-sac) faire <b>demi-tour</b>.</li>
        </ol>
        <p>La flèche violette montre où regarde la souris : « à droite », c'est à <b>sa</b> droite à elle.</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        <p>Pas besoin de carte, pas besoin de mémoire : juste une main et un mur.</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('Main droite sur le mur'); app.panneaux({ compteurs: true }); app.options = { regard: true }; app.montrer({ courante: app.S.depart, regard: 'sud', vus: [app.S.depart] }); },
      actions: {
        voir(app) { const { lab, depart, sortie } = app.S; app.animer(mainDroite(lab, depart, sortie).images, 160); },
      },
    },
    {
      chapitre: 'Regarder', titre: 'Pas à pas',
      texte: `<p>La souris va sortir de ce labyrinthe 6 × 6 avec la main droite. Avant de regarder :</p>
        <div data-hypothese="pas-main"></div>
        <div data-quand="hypothese-pas-main" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>La <b>flèche</b> : où regarde la souris.</li>
          <li>Le <b>fil rose</b> : tous les pas déjà faits, allers-retours compris.</li>
        </ul>
        <p>Regarde ce qui se passe dans un cul-de-sac : la souris en fait le tour, la main toujours sur le mur, et ressort par où elle est entrée.</p>
        <p>À la fin, le chemin vert est le chemin <b>sans les allers-retours</b>.</p></div>`,
      entree(app) { app.S = scene('parfait', 6, 6, 5); app.etabli.titre('Main droite, pas à pas'); app.panneaux({ compteurs: true }); app.options = { regard: true }; const { lab, depart, sortie } = app.S; app.film(mainDroite(lab, depart, sortie).images); },
      hypothese: (app) => {
        const { lab, depart, sortie } = app.S; const ch = cheminPar(lab, depart, sortie).length - 1;
        return {
          id: 'pas-main',
          question: 'Combien de <b>pas</b> fera la souris, allers-retours compris, avant d\'arriver au fromage ?',
          rappel: [`Le seul chemin de 🏠 à 🧀 fait <b>${pluriel(ch, 'pas')}</b>.`, 'Quand la main droite entre dans un cul-de-sac, elle en fait le tour et ressort par où elle est entrée.'],
          nombre: { min: ch, max: 4 * lab.n, pas: 1, depart: ch, unite: 'pas' },
          tolerance: 4,
          pourquoi: [
            { v: 'chemin', t: 'Juste le chemin : elle sait où aller', retour: 'Elle ne voit rien : à chaque couloir à droite, elle y va, même si c\'est un cul-de-sac.' },
            { v: 'culs', t: 'Le chemin, plus un aller-retour dans chaque cul-de-sac qu\'elle longe à droite', juste: true },
            { v: 'tout', t: 'Elle visite tout le labyrinthe, deux fois', retour: 'Seulement si le fromage est au tout dernier endroit du tour de la haie. Ici, elle s\'arrête dès qu\'elle le trouve.' },
          ],
          reponse: (pari, images) => images[images.length - 1].pas,
          expliquer: (v) => `${pluriel(v - ch, 'pas')} de plus que le chemin : ce sont les allers-retours.`,
        };
      },
    },
    {
      chapitre: 'À toi de jouer', titre: 'À toi, main droite',
      texte: `<p>Sois la souris ! <b>Touche la case</b> où la main droite t'emmène.</p>
        <ul>
          <li>La flèche montre où tu regardes.</li>
          <li>Essaie d'abord à <b>ta</b> droite, puis tout droit, puis à gauche, puis demi-tour.</li>
        </ul>
        <p>Un seul essai par pas : si tu te trompes, je t'explique ce que la main aurait senti, et la souris fait le bon pas. À la fin, je te dis combien de fois tu as choisi comme la main droite.</p>
        <div class="encadre defi">Essaie en <b>🐭 mode souris</b> : tu ne vois plus que les cases où tu es passé. Ça marche quand même ! C'est tout l'intérêt de cette méthode.</div>`,
      entree(app, livre) {
        app.etabli.titre('À toi : main droite'); app.panneaux({ compteurs: true });
        let graine = 21; app.S = scene('parfait', 6, 6, graine);
        let jeu = jeuMain(app, livre, app.S);
        app.boutons([
          { texte: '↺ Recommencer', action: () => jeu.recommencer() },
          { texte: '🎲 Un autre labyrinthe', action: () => { graine = Math.floor(Math.random() * 9999) + 1; app.S = scene('parfait', 6, 6, graine); jeu = jeuMain(app, livre, app.S); } },
        ]);
        app.boutonSouris();
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le tour de la haie',
      texte: `<p>Dans un labyrinthe <b>parfait</b>, tous les murs se tiennent : ils sont accrochés au bord, comme une seule grande <b>haie</b> qui fait des branches.</p>
        <p>Avec la main sur le mur, on fait le <b>tour de la haie</b>, comme on ferait le tour d'un buisson en le touchant. On longe chaque branche d'un côté, on en fait le bout, on revient de l'autre côté.</p>
        <div data-hypothese="tour-haie"></div>
        <div data-quand="tour" class="cache"><p>Chaque couloir a été parcouru <b>exactement deux fois</b>, une fois dans chaque sens : un aller et un retour. Aucune case n'est oubliée. Donc, où que soit le fromage, on finit par passer dessus !</p></div>
        <div data-quand="hypothese-tour-haie" class="cache"><button class="montre" data-action="tour">Remontre-moi le tour complet</button>
        <button class="montre" data-action="milieu">Et si le fromage est au milieu ?</button></div>
        <div class="encadre retiens">Labyrinthe parfait : la main sur le mur fait le tour de toute la haie, donc passe par <b>toutes</b> les cases. Elle trouve toujours la sortie, même au milieu.</div>
        <p>🐭💻 Cette règle est si simple qu'elle tient dans <b>12 octets</b> : le même algorithme tourne sur le petit processeur que tu peux construire au rayon Les robots (<a href="livre.html?l=robots/souris-programmer">« Ma souris a un processeur »</a>).</p>`,
      entree(app) { app.S = S0(); app.etabli.titre('La haie'); app.panneaux({ compteurs: true }); app.options = { regard: true }; app.montrer({ courante: app.S.depart, regard: 'sud', vus: [app.S.depart] }); },
      hypothese: (app, livre) => ({
        id: 'tour-haie',
        question: 'Sans fromage, la souris fait le tour complet de la haie et revient en 🏠. Combien de fois passe-t-elle dans <b>chaque</b> couloir ?',
        rappel: ['On longe chaque branche de la haie d\'un côté, on en fait le bout, on revient de l\'autre côté.'],
        choix: [{ v: '1', t: 'Une fois', icone: '1️⃣' }, { v: '2', t: 'Deux fois', icone: '2️⃣' }, { v: 'variable', t: 'Ça dépend du couloir', icone: '🔀' }],
        pourquoi: [
          { v: 'aller-retour', t: 'Chaque couloir a un mur de chaque côté : un aller, un retour', juste: true },
          { v: 'pas-retour', t: 'On ne repasse jamais au même endroit', retour: 'Dans un cul-de-sac, on est bien obligé de ressortir par où on est entré !' },
        ],
        reponse: () => { const { lab, depart } = app.S; const f = Object.values(passagesParcourus(mainDroite(lab, depart, null).trace)); return f.length === lab.nbPassages && f.every((n) => n === 2) ? '2' : 'variable'; },
        reveler: (pari, ctx) => attendre((ok) => actionTour(app, livre, ok), ctx),
      }),
      actions: {
        tour(app, livre) { actionTour(app, livre); },
        milieu(app) {
          const { lab, depart } = app.S;
          const sortie = lab.index(3, 4);
          app.S = { ...app.S, sortie };
          const r = mainDroite(lab, depart, sortie);
          app.animer(r.images, 110, () => app.etabli.info(`Fromage au milieu trouvé en ${pluriel(r.pas, 'pas')}`));
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Quand ça rate',
      texte: `<p>Dans un ${lien('tresse', 'labyrinthe tressé')}, il y a des boucles. Certains murs ne touchent plus le bord : ce sont des <b>îlots</b>, des petits buissons tout seuls au milieu.</p>
        <p>Ici, le fromage est au milieu, près d'un îlot.</p>
        <div data-hypothese="rate"></div>
        <div data-quand="hypothese-rate" class="cache"><p>La main droite fait le tour de la grande haie du bord… mais ne va <b>jamais</b> autour des îlots. Si le fromage est au milieu, près d'un îlot, elle ne le trouve pas : elle revient au départ et recommence, pour toujours.</p>
        <button class="montre" data-action="rate">Remontre-moi</button></div>
        <div data-quand="rate" class="cache"><p>Les cases jamais visitées sont restées blanches. La souris est revenue en 🏠 en regardant du même côté qu'au début : la suite sera exactement pareille, pour toujours.</p></div>
        <div class="encadre attention">Si le fromage est sur le <b>bord</b>, ça marche encore (le bord fait partie de la grande haie). Le piège, c'est le fromage au milieu, ou une souris qui part du milieu : voir le <b>Pledge</b>, page suivante.</div>`,
      entree(app) {
        const t = lePiege(); app.S = { lab: t.lab, depart: 0, sortie: t.sortie };
        app.etabli.titre('Labyrinthe tressé, fromage au milieu'); app.panneaux({ compteurs: true }); app.options = { regard: true };
        app.montrer({ courante: 0, regard: 'sud', vus: [0] });
      },
      hypothese: (app, livre) => ({
        id: 'rate',
        question: 'La souris part de 🏠, la main droite sur le mur. Trouvera-t-elle le fromage ?',
        rappel: ['Avec la main sur le mur, on fait le tour du mur qu\'on touche, comme le tour d\'un buisson.', 'Le mur du bord et les îlots ne se touchent pas.'],
        choix: SORT,
        pourquoi: [
          { v: 'haie', t: 'Elle ne fait que le tour de la haie du bord, jamais celui des îlots', juste: true },
          { v: 'toujours', t: 'La main sur le mur trouve toujours', retour: 'Toujours… dans un labyrinthe <b>parfait</b>, où tous les murs sont accrochés au bord. Ici, il y a des îlots.' },
        ],
        reponse: () => (mainDroite(app.S.lab, app.S.depart, app.S.sortie, { film: false }).trouve ? 'sort' : 'rond'),
        reveler: (pari, ctx) => attendre((ok) => actionRate(app, livre, ok), ctx),
      }),
      actions: {
        rate(app, livre) { actionRate(app, livre); },
      },
    },
    {
      chapitre: 'Le Pledge', titre: 'Un cap et un compteur',
      texte: `<p>Une souris part du <b>milieu</b> d'un labyrinthe tressé. La sortie est sur le bord. Avec la main droite, elle peut tomber sur un îlot et en faire le tour pour toujours.</p>
        <button class="montre" data-action="main">Montre-moi la main droite</button>
        <p>Le <b>Pledge</b> (du nom de Jon Pledge, un Anglais d'Exeter) ajoute deux choses :</p>
        <ol class="etapes-algo">
          <li>Un <b>cap</b> : une direction choisie au départ (ici l'est). On marche <b>tout droit</b> vers le cap.</li>
          <li>Au premier mur, on tourne à <b>gauche</b> et on suit le mur de la <b>main droite</b>, en comptant les virages : <b>+1</b> à droite, <b>−1</b> à gauche.</li>
          <li>Quand le compteur revient à <b>0</b>, on regarde de nouveau vers le cap : on <b>lâche le mur</b> et on repart tout droit.</li>
        </ol>
        <div data-hypothese="pledge"></div>
        <div data-quand="hypothese-pledge" class="cache"><button class="montre" data-action="pledge">Remontre-moi le Pledge</button></div>`,
      entree(app) {
        const t = lePledge(); app.S = { lab: t.lab, depart: t.depart, sortie: t.sortie };
        app.etabli.titre('Départ au milieu, sortie sur le bord'); app.panneaux({ compteurs: true }); app.options = { regard: true };
        app.montrer({ courante: t.depart, regard: 'est', vus: [t.depart] });
      },
      hypothese: (app) => ({
        id: 'pledge',
        question: 'Avec son cap et son compteur, le Pledge fera-t-il sortir la souris partie du milieu ?',
        rappel: ['La sortie est sur le <b>bord</b>.', 'Le Pledge lâche le mur seulement quand le compteur de virages revient à 0.'],
        choix: SORT,
        pourquoi: [
          { v: 'tout-droit', t: 'Tout droit vers le cap, on finit par toucher le bord', juste: true },
          { v: 'ilot', t: 'Il peut tourner autour d\'un îlot comme la main droite', retour: 'C\'est justement le rôle du compteur : après un tour d\'îlot, il ne vaut pas 0, alors on ne lâche pas le mur au mauvais moment.' },
        ],
        reponse: () => { const { lab, depart, sortie } = app.S; return pledge(lab, depart, sortie, { cap: lePledge().cap, film: false }).trouve ? 'sort' : 'rond'; },
        reveler: (pari, ctx) => attendre((ok) => { const { lab, depart, sortie } = app.S; const r = pledge(lab, depart, sortie, { cap: lePledge().cap }); app.animer(r.images, 60, () => { app.etabli.info(r.trouve ? `Le Pledge sort en ${pluriel(r.pas, 'pas')}` : 'Raté'); if (ok) ok(); }); }, ctx),
      }),
      actions: {
        main(app) { const { lab, depart, sortie } = app.S; const r = mainDroite(lab, depart, sortie, { regard: 'est' }); app.animer(r.images, 110, () => app.etabli.info(r.trouve ? 'Trouvé' : 'La main droite tourne autour d\'un îlot, pour toujours')); },
        pledge(app) { const { lab, depart, sortie } = app.S; const r = pledge(lab, depart, sortie, { cap: lePledge().cap }); app.animer(r.images, 110, () => app.etabli.info(r.trouve ? `Le Pledge sort en ${pluriel(r.pas, 'pas')}` : 'Raté')); },
      },
    },
    {
      chapitre: 'Le Pledge', titre: 'Le Pledge pas à pas',
      texte: `<p>Appuie sur <b>Étape ▶</b> et lis la bulle : elle donne le <b>compteur de virages</b> à chaque pas.</p>
        <ul>
          <li>Tant que la souris est loin des murs, elle va tout droit vers l'est.</li>
          <li>Quand elle suit un mur, le compteur monte et descend.</li>
          <li>Elle ne lâche le mur que quand le compteur vaut <b>0</b>.</li>
        </ul>
        <p>Un demi-tour au fond d'un cul-de-sac compte pour deux virages à gauche : <b>−2</b>.</p>`,
      entree(app) {
        const t = lePledge(); app.S = { lab: t.lab, depart: t.depart, sortie: t.sortie };
        app.etabli.titre('Le Pledge'); app.panneaux({ compteurs: true }); app.options = { regard: true };
        app.film(pledge(t.lab, t.depart, t.sortie, { cap: t.cap }).images);
      },
    },
    {
      chapitre: 'Le Pledge', titre: 'Pourquoi le compteur ?',
      texte: `<p>Et si on lâchait le mur dès qu'on regarde vers le cap, sans compteur ? C'est tentant… mais :</p>
        <div data-hypothese="naif"></div>
        <div data-quand="hypothese-naif" class="cache"><button class="montre" data-action="naif">Remontre-moi le Pledge sans compteur</button>
        <p>Le compteur, lui, se souvient de <b>combien on a tourné en tout</b>. Après un tour complet autour d'un îlot, il vaut <b>+4</b> ou <b>−4</b>, pas 0 : on regarde vers l'est, mais on ne lâche pas. On continue à suivre le mur, et on finit par quitter l'îlot pour de bon.</p></div>
        <div data-quand="naif" class="cache"><p>Elle tourne en rond ! Elle fait le tour d'un îlot, se retrouve face à l'est, lâche le mur, repart tout droit… et retombe sur le même îlot.</p></div>
        <div class="encadre retiens">Le Pledge sort toujours, d'où qu'on parte, si la sortie est sur le bord. Il marche à l'aveugle : un cap, une main, un compteur. Mais il ne sait pas trouver un fromage posé au milieu : pour ça, il faut une mémoire, comme ${lien('tremaux', 'la craie de Trémaux')}.</div>`,
      entree(app) {
        const t = lePledge(); app.S = { lab: t.lab, depart: t.depart, sortie: t.sortie };
        app.etabli.titre('Sans compteur ?'); app.panneaux({ compteurs: true }); app.options = { regard: true };
        app.montrer({ courante: t.depart, regard: 'est', vus: [t.depart] });
      },
      hypothese: (app, livre) => ({
        id: 'naif',
        question: 'Sans compteur : on lâche le mur dès qu\'on regarde vers l\'est. La souris sortira-t-elle ?',
        rappel: ['Elle part du milieu, cap à l\'est, et il y a des îlots.', 'Faire le tour complet d\'un îlot, c\'est se retrouver face à la même direction qu\'au début.'],
        choix: SORT,
        pourquoi: [
          { v: 'tour', t: 'Après un tour d\'îlot, elle regarde l\'est et lâche au même endroit', juste: true },
          { v: 'cap', t: 'Le cap suffit : tout droit vers l\'est', retour: 'Tout droit… jusqu\'au même îlot ! Sans compteur, elle ne sait pas qu\'elle vient d\'en faire le tour.' },
        ],
        reponse: () => { const { lab, depart, sortie } = app.S; return pledge(lab, depart, sortie, { cap: lePledge().cap, naif: true, film: false }).trouve ? 'sort' : 'rond'; },
        reveler: (pari, ctx) => attendre((ok) => actionNaif(app, livre, ok), ctx),
      }),
      actions: {
        naif(app, livre) { actionNaif(app, livre); },
      },
    },
  ],
});
