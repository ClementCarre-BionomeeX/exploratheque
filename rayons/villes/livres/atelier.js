// SPDX-License-Identifier: LGPL-3.0-or-later
// Atelier des villes : ta propre carte (placer, déplacer, relier) et toutes les méthodes du rayon, pas à pas.
import { creerAppli } from '../carte.js';
import { villesAuHasard, SEPT } from '../donnees.js';
import { km, kmComparables, total, kruskal, echangeQuiRaccourcit, meilleurTour, reseauSolideBrut, verdictEuler, impairs } from '../geo.js';
import { analyser, sceneReseau, modeRelier, modeSaboteur, filmKruskal, filmPrim, filmDijkstra, filmVoisin, filmSolide, sceneTour, pastille, pluriel, nomFil, N } from '../jeu.js';

const MAX_VILLES = 12;

function monterAtelier(app, livre) {
  const sauve = livre.lire('carte', null);
  const etat = { villes: sauve?.villes || SEPT.map((v) => ({ ...v })), fils: sauve?.fils || [] };
  let outil = 'villes';
  const garder = () => livre.garder('carte', { villes: etat.villes, fils: etat.fils });

  const infos = () => {
    const a = analyser(etat.villes, etat.fils);
    app.info(pastille(pluriel(a.n, 'ville')) + pastille(pluriel(a.nbFils, 'fil')) + pastille(`${km(a.total)} km`)
      + pastille(a.relie ? 'tout est relié' : `${a.morceaux} morceaux`, a.relie ? 'bon' : 'attention') + (a.boucle.length ? pastille('boucles', 'attention') : ''));
  };
  const dessiner = (choisie = null) => {
    const sc = sceneReseau(etat.villes, etat.fils, { boucles: true, choisie });
    if (outil === 'villes') sc.deplacables = etat.villes.map((_, i) => i);
    app.carte.dessiner(sc);
    infos();
  };

  const choisir = (o) => {
    outil = o; app.film.arreter(); livre.taire(); app.gestes = {};
    if (o === 'villes') {
      app.gestes.point = (x, y) => {
        if (etat.villes.some((v) => v.x === x && v.y === y)) return;
        if (etat.villes.length >= MAX_VILLES) { livre.dire(`${MAX_VILLES} villes au plus dans l'atelier.`, 'attention'); return; }
        etat.villes.push({ x, y }); garder(); dessiner();
      };
      app.gestes.ville = (i) => {
        etat.villes.splice(i, 1);
        etat.fils = etat.fils.filter((f) => f.a !== i && f.b !== i).map((f) => ({ a: f.a > i ? f.a - 1 : f.a, b: f.b > i ? f.b - 1 : f.b }));
        garder(); dessiner();
      };
      app.gestes.deplacer = (i, x, y, fini) => {
        const p = { x: Math.round(x), y: Math.round(y) };
        if (etat.villes.some((v, j) => j !== i && v.x === p.x && v.y === p.y)) return;
        etat.villes[i] = p; dessiner();
        if (fini) garder();
      };
    } else if (o === 'fils') {
      modeRelier(app, etat, { dessiner: (c) => dessiner(c), apres: () => { app.film.arreter(); garder(); } });
    } else if (o === 'saboteur') {
      modeSaboteur(app, etat, { villes: true });
    }
    if (o !== 'saboteur') dessiner();
    for (const id of ['villes', 'fils', 'saboteur']) app.bouton(id)?.classList.toggle('actif', id === o);
  };

  const film = (images, titre) => { app.gestes = {}; for (const id of ['villes', 'fils', 'saboteur']) app.bouton(id)?.classList.remove('actif'); app.titre(titre); app.film.charger(images); };
  const assez = (n) => { if (etat.villes.length < n) { livre.dire(`Il faut au moins ${n} villes. Choisis l'outil 🏠 Villes et touche la grille.`, 'attention'); return false; } return true; };

  // Dijkstra : on choisit le départ et l'arrivée en touchant deux villes
  const lancerOnde = () => {
    if (!assez(2)) return;
    if (!etat.fils.length) { livre.dire('L\'onde roule sur <b>tes fils</b> (ce sont les routes). Pose d\'abord des fils avec l\'outil 🔌 Fils.', 'attention'); return; }
    app.film.arreter(); app.gestes = {};
    let depart = null;
    livre.dire('Touche la ville de <b>départ</b>, puis la ville d\'<b>arrivée</b>. L\'onde ne roule que sur tes fils.');
    app.gestes.ville = (i) => {
      if (depart === null) { depart = i; app.carte.dessiner({ ...sceneReseau(etat.villes, etat.fils, { couleurs: false }), tons: { [i]: 'attention' } }); return; }
      const f = filmDijkstra(etat.villes, etat.fils, depart, i);
      film(f.images, `L'onde de ${N(depart, etat.villes)} à ${N(i, etat.villes)}`);
      if (f.dist[i] === Infinity) livre.dire(`${N(i, etat.villes)} n'est pas reliée à ${N(depart, etat.villes)} : l'onde ne l'atteindra jamais.`, 'attention');
    };
  };

  app.boutons([
    { id: 'villes', texte: '🏠 Villes', titre: 'Toucher la grille : ajouter une ville. Toucher une ville : l\'enlever. La faire glisser : la déplacer.', action: () => choisir('villes') },
    { id: 'fils', texte: '🔌 Fils', titre: 'Toucher deux villes : poser ou enlever un fil', action: () => choisir('fils') },
    { id: 'saboteur', texte: '✂ Saboteur', titre: 'Couper un fil ou mettre une ville en panne', action: () => choisir('saboteur') },
    { classe: 'petit', texte: '✔ Le plus court ?', action: () => {
      choisir('fils');
      const a = analyser(etat.villes, etat.fils);
      const min = total(etat.villes, kruskal(etat.villes).fils);
      if (!a.relie) { livre.dire(`Ton réseau n'est pas tout relié (${a.morceaux} morceaux). Le réseau le plus court fait ${km(min)} km.`, 'attention'); return; }
      if (a.boucle.length) { livre.dire(`Il y a une boucle : un fil est de trop. Le réseau le plus court fait ${km(min)} km.`, 'attention'); return; }
      const e = echangeQuiRaccourcit(etat.villes, etat.fils);
      if (!e) { livre.dire(`<b>${km(a.total)} km</b> : c'est le réseau le plus court !`, 'bon'); return; }
      const sc = sceneReseau(etat.villes, etat.fils, { couleurs: false });
      sc.fils = sc.fils.map((f, k) => (k === e.enlever ? { ...f, ton: 'erreur', tirets: true } : f)); sc.fils.push({ ...e.ajouter, ton: 'choix' });
      app.carte.dessiner(sc);
      const fc = kmComparables([a.total, min]);
      livre.dire(`Ton réseau : ${fc.texte(a.total)} km ; le plus court : <b>${fc.texte(min)} km</b>.${fc.precis ? ' <i>(avec un chiffre de plus : au dixième, ils s\'écrivaient pareil)</i>' : ''} Échange : ajoute ${nomFil(e.ajouter, etat.villes)} (bleu), enlève ${nomFil(etat.fils[e.enlever], etat.villes)} (rouge).`, 'attention');
    } },
    { classe: 'petit', texte: '👪 Familles (Kruskal)', action: () => { if (assez(2)) film(filmKruskal(etat.villes).images, 'Les familles qui fusionnent'); } },
    { classe: 'petit', texte: '🟠 Tache (Prim)', action: () => { if (assez(2)) film(filmPrim(etat.villes, 0).images, 'La tache qui pousse'); } },
    { classe: 'petit', texte: '🌊 Onde (Dijkstra)', action: lancerOnde },
    { classe: 'petit', texte: '📮 Plus proche voisin', action: () => { if (assez(3)) film(filmVoisin(etat.villes, 0).images, 'Le plus proche voisin'); } },
    { classe: 'petit', texte: '🏆 Meilleur tour', action: () => {
      if (!assez(3)) return;
      if (etat.villes.length > 9) { livre.dire(`Avec ${etat.villes.length} villes, il y a trop de tours à essayer pour l'atelier (9 villes au plus).`, 'attention'); return; }
      app.film.arreter(); app.gestes = {};
      const b = meilleurTour(etat.villes); app.titre('Le meilleur tour'); app.carte.dessiner(sceneTour(etat.villes, b.ordre));
      livre.dire(`Le meilleur tour fait <b>${km(b.longueur)} km</b>. Le plus proche voisin (depuis A) fait ${km(filmVoisin(etat.villes, 0).longueur)} km.`, 'bon');
    } },
    { classe: 'petit', texte: '⚡ Réseau solide', action: () => {
      if (!assez(3)) return;
      const f = filmSolide(etat.villes);
      film(f.images, 'Un réseau qui résiste à une panne');
      if (etat.villes.length <= 7) { const b = reseauSolideBrut(etat.villes); const fc2 = kmComparables([f.total, b.total]); livre.dire(`Méthode simple : ${fc2.texte(f.total)} km. Le vrai meilleur (en essayant tout) : <b>${fc2.texte(b.total)} km</b>.${f.total > b.total + 1e-6 ? ' La méthode simple n\'est pas parfaite ici !' : ' Ici, la méthode simple a trouvé le meilleur.'}`); }
      else livre.dire(`Méthode simple : ${km(f.total)} km. (Trop de villes pour essayer tous les réseaux : 7 au plus.)`);
    } },
    { classe: 'petit', texte: '✏ Sans lever le crayon ?', action: () => {
      if (!etat.fils.length) { livre.dire('Pose d\'abord des fils.', 'attention'); return; }
      const v = verdictEuler(etat.villes.length, etat.fils); const k = impairs(etat.villes.length, etat.fils).length;
      choisir('fils');
      livre.dire(v === 'coupe' ? 'Tes fils ne sont pas tous reliés : impossible de tout tracer d\'un seul trait.' : `${pluriel(k, 'ville impaire', 'villes impaires')} : ${v === 'boucle' ? 'possible, et on revient au départ' : v === 'chemin' ? 'possible, en partant d\'une ville impaire' : 'impossible'}.`, v === 'boucle' || v === 'chemin' ? 'bon' : 'attention');
    } },
    { classe: 'petit', texte: '🎲 Carte au hasard', action: () => { const g = (livre.lire('graine', 0) || 0) + 1; livre.garder('graine', g); etat.villes = villesAuHasard(7, 200 + g); etat.fils = []; garder(); app.titre('Ma carte'); choisir('villes'); } },
    { classe: 'petit', texte: '🧹 Enlever les fils', action: () => { etat.fils = []; garder(); app.titre('Ma carte'); choisir(outil === 'saboteur' ? 'fils' : outil); } },
  ]);
  app.titre('Ma carte');
  choisir('villes');
  return { etat, choisir };
}

export default {
  titre: 'Atelier des villes',
  sousTitre: 'ta carte, toutes les méthodes',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    {
      chapitre: 'Ta carte', titre: 'Fabrique ta carte',
      texte: `<p>Ici, c'est toi qui dessines le pays. Choisis un outil sous la carte :</p>
        <ul>
          <li><b>🏠 Villes</b> : touche un point de la grille pour <b>ajouter</b> une ville ; touche une ville pour l'<b>enlever</b> ; fais-la <b>glisser</b> pour la déplacer.</li>
          <li><b>🔌 Fils</b> : touche deux villes pour poser un fil (ou l'enlever). Les fils en rouge forment une boucle.</li>
          <li><b>✂ Saboteur</b> : coupe un fil ou mets une ville en panne. Les villes coupées deviennent grises.</li>
        </ul>
        <p>Ta carte est gardée : tu la retrouveras la prochaine fois.</p>
        <p>Page suivante : toutes les méthodes du rayon, sur ta carte.</p>`,
      entree(app, livre) { app.reinit(); app.atelier = monterAtelier(app, livre); },
    },
    {
      chapitre: 'Les méthodes', titre: 'Les méthodes, sur ta carte',
      texte: `<p>Chaque bouton lance une méthode sur <b>ta</b> carte, pas à pas (<b>Étape ▶</b>). La bulle ici explique chaque étape.</p>
        <ul>
          <li><b>✔ Le plus court ?</b> : ton réseau est-il le plus court ? Sinon, un échange qui raccourcit (<a href="livre.html?l=villes/moins-de-fil">livre</a>).</li>
          <li><b>👪 Familles</b> et <b>🟠 Tache</b> : le réseau le plus court, par Kruskal et par Prim.</li>
          <li><b>🌊 Onde</b> : le chemin le plus court sur <b>tes fils</b>, d'une ville à une autre (<a href="livre.html?l=villes/chemin-court">livre</a>).</li>
          <li><b>📮 Plus proche voisin</b> et <b>🏆 Meilleur tour</b> : le grand tour (<a href="livre.html?l=villes/grand-tour">livre</a>).</li>
          <li><b>⚡ Réseau solide</b> : la méthode simple pour résister à une panne, comparée au vrai meilleur (<a href="livre.html?l=villes/panne">livre</a>).</li>
          <li><b>✏ Sans lever le crayon ?</b> : peut-on tracer tous tes fils d'un seul trait (<a href="livre.html?l=villes/sans-lever">livre</a>) ?</li>
        </ul>
        <div class="encadre defi">Invente une carte où le plus proche voisin fait au moins <b>30 % de trop</b> par rapport au meilleur tour !</div>`,
      entree(app, livre) { app.reinit(); app.atelier = monterAtelier(app, livre); },
    },
  ],
};
