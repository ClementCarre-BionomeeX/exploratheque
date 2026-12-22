// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « Mon processeur fabrique des labyrinthes » (étape C du processeur labyrinthe) : l'atelier à blocs du
// processeur v2 (logique/atelier-generateur.js) avec les blocs de l'atelier des labyrinthes, un petit compilateur qui
// les traduit en code machine (logique/compilateur.js), quatre défis « fabriquer » jugés parfaits sur 40 graines du dé
// (arbre binaire, serpentin, promenade au hasard, fil d'Ariane), un défi « chercher » (Trémaux : afficher le chemin),
// le compteur d'instructions de chaque méthode (un graphique, « comment lire »), et un mode libre.
import { el } from '../../../commun/outils.js';
import { creerAtelierGenerateur } from '../logique/atelier-generateur.js';
import { DEFIS_GEN, mesurer } from '../logique/defis-generateur.js';
import { compiler2 } from '../logique/compilateur.js';
import { LIENS, modele } from '../logique/outils.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { SOURCES } from '../../labyrinthes/blocs/programmes/sources.js';
import { programme } from '../../labyrinthes/blocs/ecrire.js';
import { CLE_IMPORT } from '../../labyrinthes/blocs/code-machine.js';

const LAB = (id, titre) => `<a href="livre.html?l=labyrinthes/${id}">« ${titre} »</a>`;
const garantie = (id, titre) => `<a href="livre.html?l=labyrinthes/${id}">« Pourquoi ça marche toujours ? » dans ${titre}</a>`;

const defi = (id, texte, bravo) => ({
  chapitre: DEFIS_GEN[id].sorte === 'chercher' ? 'Chercher' : 'Fabriquer', titre: `Défi : ${DEFIS_GEN[id].titre[0].toLowerCase()}${DEFIS_GEN[id].titre.slice(1)}`,
  texte: `${texte}
<p>Touche <b>✅ Vérifier</b> : le juge compile ton programme et le fait tourner avec <b>40 graines du dé</b>. ${DEFIS_GEN[id].sorte === 'chercher' ? 'Dans les 40 labyrinthes, le chemin affiché doit être le bon, sans casser un seul mur.' : 'Les 40 labyrinthes doivent être <b>parfaits</b> : tout relié, aucune boucle (24 passages pour 25 cases).'} Bloqué ? <b>💡 Un indice</b>.</p>
<p data-quand="reussi" class="cache">🎉 ${bravo}</p>`,
  entree(app) { app.choisir(id); },
});

/** Les méthodes du compteur d'instructions : les programmes officiels de l'atelier des labyrinthes, compilés */
const METHODES = [['arbre-binaire', 'L\'arbre binaire'], ['sidewinder', 'Le serpentin'], ['backtracker', 'Le fil d\'Ariane'], ['aldous-broder', 'La promenade au hasard']];
function compteur(zone) {
  const mesures = METHODES.map(([id, nom]) => {
    const c = compiler2(programme(SOURCES.find((s) => s.id === id).instructions()));
    return { id, nom, code: c.instructions, ...mesurer(c.octets, 'fabriquer', 30) };
  });
  const max = Math.max(...mesures.map((m) => m.max));
  const W = 560, H = 40 + mesures.length * 58, G = 170, L = W - G - 70;
  const x = (v) => G + (v / max) * L;
  let g = '';
  for (let k = 0; k <= 4; k++) { const v = Math.round((max / 4) * k / 500) * 500; g += `<line x1="${x(v)}" x2="${x(v)}" y1="20" y2="${H - 18}" class="grille-graphe"/><text x="${x(v)}" y="${H - 4}" text-anchor="middle" class="axe-graphe">${v.toLocaleString('fr-FR')}</text>`; }
  mesures.forEach((m, k) => {
    const y = 28 + k * 58;
    g += `<g class="barre-compteur" data-methode="${m.id}"><title>${m.nom} : ${m.moyenne} instructions en moyenne (de ${m.min} à ${m.max})</title>`
      + `<text x="${G - 10}" y="${y + 20}" text-anchor="end" class="nom-graphe">${m.nom}</text>`
      + `<rect x="${G}" y="${y + 6}" width="${Math.max(2, x(m.moyenne) - G)}" height="22" rx="4" class="barre-graphe"/>`
      + `<line x1="${x(m.min)}" x2="${x(m.max)}" y1="${y + 40}" y2="${y + 40}" class="etendue-graphe"/><line x1="${x(m.min)}" x2="${x(m.min)}" y1="${y + 35}" y2="${y + 45}" class="etendue-graphe"/><line x1="${x(m.max)}" x2="${x(m.max)}" y1="${y + 35}" y2="${y + 45}" class="etendue-graphe"/>`
      + `<text x="${x(m.moyenne) + 8}" y="${y + 23}" class="valeur-graphe">${m.moyenne.toLocaleString('fr-FR')}</text></g>`;
  });
  const svg = `<svg viewBox="0 0 ${W} ${H}" class="graphe-compteur" role="img" aria-label="Instructions pour fabriquer un labyrinthe 5 × 5, par méthode">${g}</svg>`;
  const table = `<table class="table-verite"><tr><th class="entree-table">méthode</th><th>blocs → instructions écrites</th><th class="attendu-table">instructions jouées (moyenne)</th><th>de… à…</th></tr>${mesures.map((m) => `<tr><td>${m.nom}</td><td>${m.code}</td><td><b>${m.moyenne.toLocaleString('fr-FR')}</b></td><td>${m.min.toLocaleString('fr-FR')} à ${m.max.toLocaleString('fr-FR')}</td></tr>`).join('')}</table>`;
  zone.append(el('h4', {}, '🔢 Combien d\'instructions pour fabriquer un labyrinthe 5 × 5 ? (30 graines du dé)'), el('div', { html: svg }),
    aideLecture(['Une barre par méthode : sa longueur = le nombre moyen d\'instructions que le processeur a JOUÉES pour fabriquer un labyrinthe 5 × 5.', 'Le trait fin en dessous va du labyrinthe le plus rapide au plus lent (30 graines du dé) : le hasard change la durée.', 'Plus la barre est longue, plus c\'est long à fabriquer. À 3 000 instructions par seconde (ton processeur simulé), 6 000 instructions = 2 secondes.', 'Attention : ce n\'est pas la longueur du PROGRAMME (le tableau la donne : les instructions écrites), mais le travail fait.'], { titre: 'Comment lire ce graphique' }),
    el('details', { class: 'aide-lire' }, el('summary', {}, '📋 Les nombres (tableau)'), el('div', { html: table })));
  return mesures;
}

export default {
  titre: 'Mon processeur fabrique des labyrinthes',
  sousTitre: 'les blocs des labyrinthes, compilés pour TON processeur v2',
  appliLarge: true,
  // Sur téléphone (commun/telephone.js) : un panneau à la fois ; la réserve est dans le tiroir « ➕ Blocs »
  telephonePanneaux: [
    { nom: '🧩 Programme', el: '.ap-titre, .ap-gauche > .ap-blocs, .ap-verdict, .ap-indices', remplir: '.ap-blocs' },
    { nom: '🐭 Labyrinthe', el: '.ap-col-lab' },
    { nom: '💾 Mémoire', el: '.ap-memoire' },
    { nom: '⚙️ Processeur', el: '.ap-vue, .ap-gauche > .ap-lien' },
    { nom: '📺 Sorties', el: '.ap-sous-titre, .ap-proc, .atelier-proc > div:has(> .sorties-cpu)' },
  ],
  // 💾 Mes projets (commun/projets.js) : un projet = le programme de chaque défi et du mode libre
  projets: { atelier: 'robots-generateur', titre: '🏭 Mon processeur fabrique des labyrinthes', icone: '🏭', cles: /^gen-.+$/ },
  async monter(zone, livre) { return creerAtelierGenerateur(zone, livre); },
  pages: [
    {
      chapitre: 'Compiler', titre: 'Des blocs au code machine',
      texte: `<p>Ce sont les <b>mêmes blocs</b> que dans ${LAB('atelier-blocs', 'l\'atelier à blocs')} des labyrinthes : mêmes mots, mêmes couleurs. Mais ici, un <b>petit compilateur</b> les traduit en instructions de TON processeur v2 (${LIENS.livre('processeur-v2', 'Le processeur labyrinthe v2')}), et c'est le processeur qui fabrique le labyrinthe.</p>
<p>Le programme d'exemple : <b>pour chaque case</b>, la marquer et <b>casser le mur de l'est</b>. Deux blocs dans une boucle… et regarde combien d'instructions dans le code machine, à droite !</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="arret" class="cache">🔨 Cinq couloirs. Pas parfait : rien ne relie les lignes. Il faudra du hasard, et une méthode qui garantit que tout est relié.</p>`,
      entree(app) { app.choisir('exemple'); },
      actions: {
        montrer(app, livre) {
          const id = app.compilation.lignes.find((l) => l.adresse === 6).bloc;
          const b = app.ws.getBlockById(id);
          if (b) { window.Blockly.common.setSelected(b); app.ws.ab.selection = b; }
          app.lierBloc(id);
          livre.dire(`Le bloc <b>pour chaque case</b> devient ${app.compilation.parBloc[id].length} instructions : un compteur K (une case de travail) qui part de 0, « X ← K » pour placer le pion, puis « K + 1 », « K = 25 ? » et un saut qui remonte. Touche ⏯ Jouer, en bas.`, '');
        },
      },
    },
    {
      chapitre: 'Compiler', titre: 'Un compilateur en tout petit',
      texte: `<p>Un ${'<span class="mot" data-def="Un programme qui traduit un langage facile à écrire (les blocs) en instructions que le processeur comprend (le code machine).">compilateur</span>'} traduit chaque bloc en quelques instructions, toujours de la même façon :</p>
<ul><li><b>pour chaque case</b> → une boucle : un compteur K, X ← K, … K + 1, K = 25 ? ;</li>
<li><b>si … sinon</b> → une question, puis « SAUTER SI ZÉRO » par-dessus le « alors » ; la pièce 🪙 = <b>HASARD 1</b> ;</li>
<li><b>casser le mur du nord</b> → CHARGER LE NOMBRE 0 (le nord), CASSER ;</li>
<li><b>marquer</b>, <b>un voisin non visité 🎲</b>… → des <b>sous-programmes</b> : écrits UNE fois à la fin, et appelés avec <b>APPELER</b> (📦 dans le code machine). Ils reviennent avec <b>RETOUR</b>, grâce à la pile ;</li>
<li>les <b>cases de travail</b> (le compteur K, la hauteur de la pile, la case d'avant…) sont rangées juste après le programme ; la pile garde le haut de la mémoire.</li></ul>
<p>Ici, la pièce décide entre le nord et l'est. Touche le bloc <b>si</b> pour voir sa traduction.</p>
${modele('Les vrais compilateurs (pour Python, C, Scratch…) font la même chose, en beaucoup plus malin : ils cherchent la traduction la plus courte et la plus rapide. Le nôtre a une petite astuce : quand « si la case a des voisins non visités » vient de trouver un voisin, le bloc « avancer vers un voisin non visité » qui suit réutilise ce voisin au lieu de chercher encore.')}
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="arret" class="cache">🤔 Presque un labyrinthe… mais au bord du nord, « casser le mur du nord » ne casse rien : des cases restent coupées. C'est tout le travail du défi de l'arbre binaire !</p>`,
      entree(app) { app.choisir('exemple-si'); },
      actions: {
        montrer(app, livre) {
          const l = app.compilation.lignes.find((x) => x.nom === 'HASARD 1');
          const b = l && app.ws.getBlockById(l.bloc);
          if (b) { window.Blockly.common.setSelected(b); app.ws.ab.selection = b; app.lierBloc(b.id); }
          livre.dire('Le bloc <b>si la pièce dit pile</b> : HASARD 1 (0 ou 1), puis « SAUTER SI ZÉRO » vers le « sinon », et à la fin du « alors », un SAUTER par-dessus le « sinon ».', '');
        },
      },
    },
    defi('arbre-binaire', `<p>Dans ${LAB('arbre-binaire', 'L\'arbre binaire')}, chaque case casse le mur du nord OU celui de l'est. Ta version doit marcher même au bord !</p>
<p>Pourquoi est-ce toujours parfait ? Chaque case a une flèche vers le nord ou l'est, et toutes les flèches mènent au coin E1 : ${garantie('arbre-binaire', 'L\'arbre binaire')}.</p>`,
    'Ton processeur fabrique des labyrinthes parfaits ! Chaque case casse un seul mur, vers le nord ou l\'est : 24 murs pour 25 cases (le coin E1 ne casse rien).'),
    defi('sidewinder', `<p>${LAB('sidewinder', 'Le serpentin')} travaille ligne par ligne, avec une « série » de cases (la <b>liste</b>). Le compilateur range la liste dans 25 cases de la mémoire, et tire une case de la série avec HASARD… et un essai de plus quand le dé tombe trop loin (« SAUTER SI RETENUE »).</p>
<p>La garantie : ${garantie('sidewinder', 'Le serpentin')}.</p>`,
    'Le serpentin tourne sur ton processeur : chaque série reçoit UNE porte vers le nord, c\'est ce qui garantit qu\'il n\'y a pas de boucle.'),
    defi('aldous-broder', `<p>${LAB('aldous-broder', 'La promenade au hasard')} : se promener n'importe où, et ne casser un mur que pour entrer dans une case <b>jamais visitée</b>.</p>
<p>Le compilateur compte les cases marquées (une case de travail) : « la grille a encore des cases non visitées » devient « 25 − marquées = 0 ? ». La garantie : ${garantie('aldous-broder', 'La promenade au hasard')}.</p>`,
    'La promenade au hasard tourne sur ton processeur. Elle tombe juste à chaque fois… mais regarde le compteur d\'instructions : elle marche beaucoup !'),
    defi('backtracker', `<p>${LAB('backtracker', 'Le fil d\'Ariane')} : avancer vers un voisin pas visité en déroulant le fil (la <b>pile</b>), et reculer au cul-de-sac. Maintenant, la pile du programme est la VRAIE pile de ton processeur : EMPILER, DÉPILER.</p>
<p>La garantie : ${garantie('backtracker', 'Le fil d\'Ariane')}.</p>`,
    'Le fil d\'Ariane tourne sur ton processeur, avec sa vraie pile : jusqu\'à 25 cases empilées tout en haut de la mémoire.'),
    defi('tremaux', `<p>Cette fois, le labyrinthe est déjà là (parfait). Il faut <b>trouver le chemin</b> de la maison 🏠 (A1) au fromage 🧀 (E5), en marquant les cases vues, comme ${LAB('tremaux', 'La craie de Trémaux')}.</p>
<p>Avec 16 cases, c'était impossible (${LIENS.livre('souris-processeur', 'Le processeur labyrinthe')}, « Ce qui ne tient pas dans 16 cases »). Avec 256 cases, X et une pile, ça devient possible ! Et l'onde ou A* aussi : il suffirait d'une liste de cases à visiter et d'une distance par case (une marque).</p>
<p>Le juge veut que tu <b>affiches</b> le chemin (📺 afficher la case courante), case par case, dans un sens ou dans l'autre.</p>`,
    'Ta souris trouve toujours le chemin : la pile, au moment où l\'on arrive au fromage, EST le chemin.'),
    {
      chapitre: 'Compter', titre: 'Le compteur d\'instructions',
      texte: `<p>Toutes ces méthodes fabriquent des labyrinthes parfaits. Mais laquelle travaille le moins ? Le processeur peut <b>compter</b> les instructions qu'il joue !</p>
<p>Le graphique compare les programmes de ${LAB('atelier-blocs', 'l\'atelier à blocs')}, compilés pour ton processeur, sur 30 graines du dé.</p>
<div data-hypothese="methode-plus-chere"></div>
<div data-quand="hypothese-methode-plus-chere" class="cache"><ul><li><b>L'arbre binaire</b> passe UNE fois dans chaque case, et fait très peu dans chacune : le moins de travail.</li>
<li><b>Le serpentin</b> passe aussi une fois par case, mais tient sa liste à jour : un peu plus.</li>
<li><b>Le fil d'Ariane</b> passe deux fois par case (en avançant, puis en reculant) et cherche des voisins à chaque pas : plus cher par pas.</li>
<li><b>La promenade au hasard</b> repasse souvent par des cases déjà vues : le hasard décide quand elle a fini, d'où un trait fin très long (parfois rapide, parfois très lent).</li></ul></div>
${modele('C\'est ce que les informaticiens appellent la COMPLEXITÉ : comment le travail grandit quand le labyrinthe grandit. Doubler le côté (10 × 10, quatre fois plus de cases) fait environ quatre fois plus de travail pour l\'arbre binaire… et bien plus pour la promenade au hasard, qui se perd de plus en plus.')}`,
      entree(app, livre) {
        app.choisir('libre');
        const zone = app.zoneCompteur();
        app.mesures = compteur(zone);
        const debloquer = bloquerAvant(zone);
        app.debloquer = debloquer;
        const plus = app.mesures.reduce((a, b) => (b.moyenne > a.moyenne ? b : a));
        placerHypothese(livre, {
          id: 'methode-plus-chere', question: 'Pour fabriquer un labyrinthe 5 × 5, quelle méthode fera jouer <b>le plus</b> d\'instructions au processeur (en moyenne) ?',
          rappel: ['L\'arbre binaire et le serpentin passent une fois dans chaque case.', 'Le fil d\'Ariane avance, puis recule : deux passages par case, et il cherche des voisins libres.', 'La promenade au hasard va n\'importe où, même dans les cases déjà visitées, jusqu\'à les avoir toutes vues.'],
          choix: METHODES.map(([id, nom]) => ({ v: id, t: nom })),
          pourquoi: [{ v: 'hasard', t: 'Repasser au hasard par des cases déjà vues, ça coûte cher', juste: true }, { v: 'pile', t: 'Une pile et des retours en arrière, c\'est plus compliqué', retour: 'Plus compliqué à écrire, oui ; mais le fil d\'Ariane ne passe que deux fois par case. Ce qui coûte, c\'est de repasser souvent au même endroit.' }],
          reponse: plus.id, motResultat: 'Le compteur dit',
          expliquer: () => `${plus.nom} : ${plus.moyenne.toLocaleString('fr-FR')} instructions en moyenne (de ${plus.min.toLocaleString('fr-FR')} à ${plus.max.toLocaleString('fr-FR')}).`,
          reveler: () => { debloquer(); },
        });
      },
      sortie(app) { if (app.debloquer) { app.debloquer(); app.debloquer = null; } app.zoneCompteur(false); },
    },
    {
      chapitre: 'Mode libre', titre: 'Ta méthode à toi',
      texte: `<p>Plus de juge : invente une méthode, regarde sa traduction, fais-la tourner. Change la graine du dé (🎲) pour voir un autre labyrinthe. Le verdict « parfait » s'affiche sous le labyrinthe.</p>
<ul><li>Une promenade qui casse <b>toujours</b> le mur vers la case d'avant (même déjà visitée) : parfait ? Pourquoi ?</li><li>Un fil d'Ariane qui commence au milieu (aller en une case au hasard 🎲) ?</li><li>« pour chaque case : casser un mur au hasard » : parfait ?</li></ul>
<p>Un programme trop long ? Le compteur, au-dessus du code machine, dit combien de cases il reste sur 256.</p>`,
      entree(app, livre) {
        app.choisir('libre');
        // venu de « ⚙️ Voir en code machine » de l'atelier à blocs des labyrinthes : son programme
        if (livre.params && livre.params.get('depuis') === 'atelier') {
          let json = null;
          try { json = JSON.parse(localStorage.getItem(CLE_IMPORT)); localStorage.removeItem(CLE_IMPORT); } catch { json = null; }
          // un programme venu d'ailleurs : un exemple, il ne remplace aucun projet (💾 Mes projets)
          if (json && json.blocks) { if (livre.projets) livre.projets.exemple('Programme de l\'atelier à blocs'); app.charger(json); livre.dire('Voici le programme de l\'atelier à blocs des labyrinthes, traduit pour ton processeur v2. Touche ⏯ Jouer, en bas.', 'bon'); }
        }
      },
    },
  ],
};
