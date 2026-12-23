// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre : « L'atelier des machines mystères » — cent machines à règle cachée dans cinq mondes, un générateur
// sans fin, un défi en peu d'essais, la machine du jour, et une fabrique pour piéger quelqu'un (mode deux joueurs).
// Suite de « La machine mystère » (boite-noire.js), même panneau de jeu (methode/machine-ui.js).
import { monterAtelier, MODES } from '../methode/atelier-ui.js';
import { BIBLIOTHEQUE, parMonde, SCORE } from '../methode/atelier-regles.js';
import { MONDES, ORDRE_MONDES, NIVEAUX_ATELIER, lire, decoder } from '../methode/briques.js';
import { machineWason } from '../methode/labo.js';
import { LIVRES_LIES } from '../methode/labo-ui.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const NB = BIBLIOTHEQUE.length;
const parNiveau = (n) => BIBLIOTHEQUE.filter((e) => e.niv === n).length;
const VICIEUSES = BIBLIOTHEQUE.filter((e) => e.vicieuse).length;

/** Après chaque test : un mot sur les paris */
function remarquePari(b, livre) {
  if (b.n < 3) return;
  if (b.chercheNon === 0) livre.dire(`${b.n} tests, et à chaque fois tu pariais <b>OUI</b>. Un test où tu es sûr d'avoir OUI peut-il tuer ton idée ? Essaie un essai où ton idée dit NON 🎯.`, 'attention');
}

/** Une page qui ouvre un mode de l'appli */
const pageMode = (mode, titre, texte, extra = {}) => ({
  chapitre: 'Essayer',
  titre,
  texte,
  entree(app) { if (app.mode !== mode) app.choisirMode(mode); },
  quand: { test(d, livre) { remarquePari(d.bilan, livre); }, ...(extra.quand || {}) },
  actions: extra.actions,
});

/** Le tableau d'honneur, recalculé à chaque fois */
function tableauHonneur(livre) {
  const ets = livre.lire('etoiles', {});
  const lignes = ORDRE_MONDES.map((m) => {
    const cases = NIVEAUX_ATELIER.map((n) => {
      const liste = BIBLIOTHEQUE.filter((e) => e.m === m && e.niv === n.n);
      const t = liste.filter((e) => ets[e.id] && ets[e.id].trouve).length;
      const p = liste.filter((e) => ets[e.id] && ets[e.id].prouvee).length;
      return `<td><b>${t}</b>/${liste.length}${p ? `<br><small>${p} ⭐⭐</small>` : ''}</td>`;
    }).join('');
    return `<tr><th>${MONDES[m].icone} ${MONDES[m].nom}</th>${cases}</tr>`;
  }).join('');
  const recs = livre.lire('records', {});
  const listeRecs = Object.entries(recs).map(([cle, r]) => { const [m, n] = cle.split('-'); return `<li>${MONDES[m].icone} ${MONDES[m].nom} ${NIVEAUX_ATELIER[n - 1].icone} : <b>${r.score}</b> points (${r.tests} test${r.tests > 1 ? 's' : ''}, ${r.chercheNon} 🎯)</li>`; }).join('');
  const jours = Object.values(livre.lire('jour', {})).filter((x) => x.trouve).length;
  const machines = livre.lire('machines', []).length;
  const labo = Object.values(livre.lire('laboRecords', {}));
  const total = Object.values(ets).filter((x) => x.trouve).length;
  const prouvees = Object.values(ets).filter((x) => x.prouvee).length;
  return `
    <p>Machines de la bibliothèque trouvées : <b>${total}</b> sur ${NB}, dont <b>${prouvees}</b> prouvées ⭐⭐.</p>
    <table class="at-honneur"><thead><tr><th>Monde</th>${NIVEAUX_ATELIER.map((n) => `<th>${n.icone}<br><small>${n.nom}</small></th>`).join('')}</tr></thead><tbody>${lignes}</tbody></table>
    <p>🏆 Records du défi : ${listeRecs ? `</p><ul>${listeRecs}</ul>` : 'pas encore de record.</p>'}
    <p>📅 Machines du jour trouvées : <b>${jours}</b> · 🛠 Machines fabriquées et gardées : <b>${machines}</b></p>
    <p>🥼 Séries lancées dans le labo : <b>${((livre.lire('paillasse', {}).encours || {}).series || []).filter((s) => s.reponses).length + (livre.lire('paillasse', {}).anciennes || []).reduce((n, x) => n + x.series.filter((s) => s.reponses).length, 0)}</b>.</p>
    <p>🧪 Plans d'expérience lancés : <b>${(livre.lire('plans', {}).historique || []).length}</b>, dont <b>${(livre.lire('plans', {}).historique || []).filter((x) => !x.refutee).length}</b> où l'idée a résisté.</p>
    <p>🔬 Mode scientifique : <b>${labo.filter((x) => x.solide).length}</b> modèle${labo.filter((x) => x.solide).length > 1 ? 's' : ''} utile${labo.filter((x) => x.solide).length > 1 ? 's' : ''}, dont <b>${labo.filter((x) => x.simple).length}</b> 🏅 le plus simple.</p>`;
}

const livreAtelier = {
  titre: 'L\'atelier des machines mystères',
  // Sur téléphone (commun/telephone.js) : la machine, la règle en blocs, la vérification et les mondes dans des panneaux
  telephonePanneaux: [
    { nom: '🤖 Machine', el: '.at-panneau > .lb-bascule, .at-panneau > .mt-machine, .at-panneau > .carte-appli:has(.mt-entree), .lb-labo > .mt-machine, .lb-labo > .carte-appli:has(.mt-entree)' },
    { nom: '💡 Idées', el: '.at-panneau > .mt-idees' },
    // (le mode scientifique, sans liste d'idées : son carnet de labo et son modèle en blocs)
    { nom: '📓 Carnet', el: '.lb-labo > .lb-carnet' },
    { nom: '🧩 Ta règle', el: '.at-panneau > .carte-appli:has(.mt-choix) > .mt-choix, .lb-labo > .lb-modele', remplir: '.mb-blocs' },
    { nom: '✔️ Vérifier', el: '.at-panneau > .carte-appli:has(.mt-choix) > :not(.mt-choix), .at-panneau > .carte-appli:has(.mt-historique)' },
    { nom: '🗺️ Mondes', el: '.mt-app > .at-onglets, .lb-labo > .lb-liens' },
    { nom: '🎚️ Mode', el: '.mt-app > .at-mode' },
  ],
  sousTitre: `${NB} machines, une infinité d'inventées, et les tiennes`,
  appliLarge: true, // la réserve de blocs reste lisible à 1024 px (commun/reserve-blocs.js)
  // 💾 Mes projets (commun/projets.js) : un projet = les machines fabriquées + la séance du mode scientifique (carnet de
  // laboratoire, versions du modèle) + les plans d'expérience (le plan en cours et l'histoire des plans) + le 🥼 labo (séries, carnet). Les étoiles, records et machines du jour restent au joueur (sa progression).
  projets: { atelier: 'science-machines', titre: '🛠 Atelier des machines mystères', icone: '🛠', cles: ['machines', 'labo', 'plans', 'paillasse'] },

  monter(zone, livre) {
    const app = monterAtelier(zone, livre);
    // une machine reçue par un lien « …#m=CODE » : on l'ouvre en mode deux joueurs, sur la page « À deux »
    const recu = /^#m=([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (recu && decoder(recu[1])) {
      app.ouvrirCode(recu[1]);
      app.recue = true;
      const page = this.pages.findIndex((p) => p.id === 'deux');
      history.replaceState(null, '', `${location.pathname}${location.search}#p${page + 1}`);
    }
    // « …#sci=wason » (depuis « La machine mystère ») : la machine 2-4-6 en mode scientifique, sur sa page
    if (location.hash === '#sci=wason') {
      if (livre.projets) livre.projets.exemple('La machine 2 – 4 – 6');
      app.choisirMode('science', { machine: machineWason() });
      const page = this.pages.findIndex((p) => p.id === 'science');
      history.replaceState(null, '', `${location.pathname}${location.search}#p${page + 1}`);
    }
    // « …#plan » (depuis « Vrai ou utile ? ») : le mode plan d'expérience, sur sa page
    if (location.hash === '#plan') {
      app.choisirMode('plan');
      const page = this.pages.findIndex((p) => p.id === 'plan');
      history.replaceState(null, '', `${location.pathname}${location.search}#p${page + 1}`);
    }
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre',
      titre: 'Bienvenue dans l\'atelier',
      texte: `
        <p>Tu as aimé <a href="livre.html?l=science/boite-noire">la machine mystère</a> ? Ici, il y en a <b>${NB}</b>, rangées du plus facile au plus dur, dans <b>cinq mondes</b> : nombres, formes et couleurs, mots, cartes à jouer et dés. Et quand tu les auras toutes trouvées, l'ordinateur sait en <b>inventer</b> sans fin.</p>
        <p>En haut de l'appli, neuf façons de jouer :</p>
        <ul>${MODES.map((m) => `<li>${m.icone} <b>${m.nom}</b></li>`).join('')}</ul>
        <p>Toutes marchent pareil : la machine cache une règle, tu fais des essais, et tu cherches la règle. Commence par une machine facile :</p>
        <button class="montre" data-action="premiere">Montre-moi une machine 🌱 facile</button>
        <p>Les niveaux : ${NIVEAUX_ATELIER.map((n) => `${n.icone} ${n.nom} (${parNiveau(n.n)} machines)`).join(', ')}.</p>`,
      entree(app) { if (app.mode !== 'hasard') app.choisirMode('hasard'); },
      actions: { premiere(app) { app.choisirMode('hasard'); app.monde = 'nombres'; app.niveau = 1; app.chargerBibliotheque('n-sept', { source: 'hasard' }); app.dessinerMode(); } },
      quand: { test(d, livre) { remarquePari(d.bilan, livre); } },
    },
    {
      titre: 'Les règles du jeu',
      texte: `
        <ol>
          <li><b>Regarde l'exemple de départ</b> : la machine dit OUI. Imagine une règle (une ${mot('hypothèse', 'Une idée qu\'on propose et qu\'on va mettre à l\'épreuve. Elle peut être vraie ou fausse.')}).</li>
          <li><b>Parie avant chaque test</b> : « je parie OUI » ou « je parie NON ». Si la machine te surprend 😮, ton idée a un problème : tant mieux, tu apprends quelque chose !</li>
          <li><b>Regarde les idées encore possibles</b> 📋 : chaque idée qui se trompe sur un seul essai est tuée ✂, et l'appli te dit par quel essai.</li>
          <li><b>Annonce la règle</b> : 💡 en la choisissant dans la liste, ou 🧩 en la construisant toi-même avec des blocs (page 4).</li>
        </ol>
        <p>⭐ = tu as trouvé la règle. ⭐⭐ = tu l'as <b>prouvée</b> : quand tu l'as annoncée, tes tests avaient déjà tué toutes les autres idées de la liste.</p>
        <p>Et si tu sèches complètement ? « 🏳 J'abandonne » montre la règle, avec tous tes tests. Seulement à ce moment-là : avant, la règle reste bien cachée, promis.</p>
        <button class="montre" data-action="deuxTests">Montre-moi deux tests</button>
        <div data-quand="demo" class="cache encadre">Le 1er test était un pari OUI, le 2e un pari NON 🎯. Regarde les compteurs sous les boutons, et la liste des idées : combien sont tombées ?</div>`,
      actions: {
        deuxTests(app, livre) {
          app.choisirMode('hasard'); app.chargerBibliotheque('n-pairs', { source: 'hasard' });
          app.panneau.poser([6, 8, 10]); app.panneau.tester(true, [6, 8, 10]);
          app.panneau.poser([12, 8, 4]); app.panneau.tester(false, [12, 8, 4]);
          livre.signaler('demo');
        },
      },
      quand: { test(d, livre) { remarquePari(d.bilan, livre); } },
    },
    {
      titre: 'L\'astuce du scientifique : cherche le NON',
      texte: `
        <p>Tu te souviens de la machine de Wason ? Les gens ne testaient que des essais qui <b>allaient dans le sens</b> de leur idée. Résultat : la machine disait OUI, OUI, OUI… et ils n'apprenaient rien.</p>
        <p>Le truc des scientifiques, c'est de faire exprès des essais où <b>ton idée dit NON</b>. Imagine : tu penses que la règle de cette machine est « trois nombres pairs ». Un essai qui pourrait te donner tort : <b>1 – 3 – 6</b>, où ton idée dit NON.</p>
        <button class="montre" data-action="chercheNon">Montre-moi 1 – 3 – 6</button>
        <div data-quand="cherche" class="cache encadre">La machine a dit OUI : surprise ! L'idée « trois nombres pairs » est morte, avec d'autres. Un seul essai « dangereux » pour ton idée t'en a appris plus que dix essais sans danger.</div>
        <div class="encadre retiens">Avant chaque test, demande-toi : « est-ce que ce test <b>pourrait</b> montrer que j'ai tort ? » Si la réponse est non, il ne t'apprendra presque rien.</div>
        <p>Dans l'appli, les tests où tu pariais NON sont comptés 🎯, et ils rapportent des points dans le défi.</p>`,
      actions: {
        chercheNon(app, livre) {
          app.choisirMode('hasard'); app.chargerBibliotheque('n-somme-paire', { source: 'hasard', voirIdees: true });
          app.panneau.poser([1, 3, 6]); const t = app.panneau.tester(false, [1, 3, 6]);
          livre.signaler('cherche'); livre.dire(`1 – 3 – 6 → OUI. Idées tuées d'un coup : ${t.elimine.length}.`, 'bon');
        },
      },
      quand: { test(d, livre) { remarquePari(d.bilan, livre); } },
    },
    {
      titre: 'Écrire une règle avec des blocs',
      texte: `
        <p>Choisir dans une liste, c'est bien. Mais un vrai scientifique doit pouvoir <b>dire</b> sa règle. Ici, pas de clavier (la machine ne comprendrait pas les phrases tapées), mais des <b>blocs</b>, comme dans Scratch : tu les poses dans le gros bloc 🤖 « La machine dit OUI quand… ».</p>
        <p><span class="at-exemple-bloc"><span>le 1er nombre ▾</span> <span>✔ ▾</span> <span>est plus grand que ▾</span> <span>10 ▾</span></span></p>
        <ul>
          <li>Chaque <b>bloc bleu</b> est une condition. Ses menus ▾ choisissent de quoi on parle (le 1er nombre, chaque nombre, au moins un nombre, la somme…), « ✔ » ou « ✘ ne… pas » pour dire le contraire, puis la propriété et parfois une valeur.</li>
          <li>Les <b>blocs verts</b> 📜 parlent des trois ensemble : « les trois nombres montent »…</li>
          <li>Pour poser un bloc de la réserve, touche-le : il se pose tout seul dans la machine. Tu peux aussi le glisser avec le doigt.</li>
        </ul>
        <p>Les blocs en forme de C contiennent d'autres blocs :</p>
        <ul>
          <li><span class="at-exemple-bloc c">TOUTES ces conditions (ET)</span> : toutes doivent être vraies (c'est aussi ce que fait la machine 🤖 avec les blocs posés dedans) ;</li>
          <li><span class="at-exemple-bloc ou">AU MOINS UNE (OU)</span> : une seule suffit ;</li>
          <li><span class="at-exemple-bloc sauf">SAUF SI</span> : si ce qu'il contient est vrai, la machine dit NON.</li>
        </ul>
        <p>On peut mettre des C dans des C : « au moins une de ces conditions : (toutes celles-ci) ou (celle-là) ». Sous les blocs, l'appli écrit ta règle en français pour que tu la relises.</p>
        <button class="montre" data-action="briques">Montre-moi les blocs</button>
        <p>Quand tu touches « 🔎 Comparer avec la machine », l'appli essaie ta règle et celle de la machine sur <b>tous</b> les cas possibles (ou, pour les nombres et les mots, sur des dizaines de milliers d'essais). Si elles ne sont pas d'accord une seule fois, elle te montre ce ${mot('contre-exemple', 'Un essai où ta règle et celle de la machine ne disent pas la même chose. Un seul suffit pour montrer qu\'une règle est fausse.')}.</p>
        <div class="encadre">Bonus : deux phrases <b>différentes</b> peuvent être <b>la même règle</b>. « Au moins un nombre est pair » et « ce n'est pas vrai que chaque nombre est impair » disent OUI et NON exactement aux mêmes essais. L'appli les accepte toutes les deux !</div>`,
      actions: {
        briques(app) {
          if (!app.machine || !app.machine.monde) app.chargerBibliotheque('n-sept', { source: 'hasard' });
          app.panneau.ouvrirBriques();
        },
      },
      quand: { regle(r, livre) { if (r.ecrite && !r.ok) livre.dire('Pas encore : regarde le contre-exemple, l\'appli l\'a testé pour toi.', 'attention'); } },
    },
    {
      titre: 'Les cinq mondes',
      texte: `
        <ul class="at-mondes-liste">
          <li>🔢 <b>Nombres</b> : trois nombres entiers. Pairs, impairs, ${mot('premiers', 'Un nombre premier est plus grand que 1 et ne se divise exactement que par 1 et par lui-même : 2, 3, 5, 7, 11, 13… 9 n\'est pas premier (9 = 3 × 3).')}, sommes, écarts… <button class="montre" data-action="monde" data-monde="nombres">Montre-moi</button></li>
          <li>🔷 <b>Formes et couleurs</b> : trois tuiles. Chacune a une forme, une couleur, une taille (grande ou petite) et 1, 2 ou 3 dessins. <button class="montre" data-action="monde" data-monde="tuiles">Montre-moi</button></li>
          <li>🔤 <b>Mots</b> : tu tapes un mot. Les accents ne comptent pas (é est un e), et les voyelles sont a, e, i, o, u, y. <button class="montre" data-action="monde" data-monde="mots">Montre-moi</button></li>
          <li>🃏 <b>Cartes à jouer</b> : trois cartes d'un paquet de 52, comme dans le <a href="./#cartes">rayon des cartes</a>. L'as vaut 1, le valet 11, la dame 12, le roi 13. <button class="montre" data-action="monde" data-monde="cartes">Montre-moi</button></li>
          <li>🎲 <b>Dés</b> : trois dés. Il n'y a que 216 lancers possibles : l'appli les connaît tous. <button class="montre" data-action="monde" data-monde="des">Montre-moi</button></li>
        </ul>
        <p>Dans chaque monde, il y a des machines « 😈 vicieuses mais justes » (${VICIEUSES} en tout) : leur exemple de départ est fait pour te tromper… mais la règle ne triche jamais.</p>`,
      actions: {
        monde(app, livre, d) {
          app.choisirMode('hasard'); app.monde = d.monde; app.niveau = 1;
          app.chargerBibliotheque(parMonde(d.monde)[0].id, { source: 'hasard' }); app.dessinerMode();
        },
      },
      quand: { test(d, livre) { remarquePari(d.bilan, livre); } },
    },
    pageMode('hasard', 'Une machine au hasard', `
      <p>Choisis un monde et un niveau, puis :</p>
      <ul>
        <li>🎲 <b>une machine de la bibliothèque</b> (celles que tu n'as pas encore trouvées d'abord) ;</li>
        <li>∞ <b>une machine inventée</b> : l'ordinateur assemble des conditions au hasard. Il jette les règles « bêtes » (toujours OUI, toujours NON) et celles qui disent exactement pareil qu'une règle plus simple.</li>
      </ul>
      <div class="encadre defi">À toi : trouve <b>et prouve</b> (⭐⭐) une machine 🌿 moyenne, dans le monde que tu veux.</div>
      <div data-quand="gagne-hasard" class="cache encadre retiens">Défi réussi ! Une règle prouvée, c'est une règle dont toutes les rivales sont mortes.</div>`, {
      quand: {
        trouve(d, livre) {
          if (d.niv.niveau >= 2 && d.r.prouvee && d.niv.idees.length) { livre.reussir('defi-hasard'); livre.signaler('gagne-hasard'); }
        },
      },
    }),
    pageMode('parcours', 'Le parcours', `
      <p>Dans chaque monde, les machines de la bibliothèque sont rangées du 🌱 au 🔥. Une case s'ouvre quand tu as trouvé (ou abandonné 🏳) celle d'avant. Tes étoiles restent gardées.</p>
      <p>Conseil : n'aie pas peur d'abandonner une machine 🔥. Regarder la règle et relire ses tests, c'est aussi apprendre… et la case suivante s'ouvre quand même.</p>
      <div class="encadre defi">À toi : trouve 5 machines du parcours dans un même monde.</div>
      <div data-quand="gagne-parcours" class="cache encadre retiens">Cinq machines dans un même monde : bravo, explorateur !</div>`, {
      quand: {
        trouve(d, livre) {
          const ets = livre.lire('etoiles', {});
          if (ORDRE_MONDES.some((m) => parMonde(m).filter((e) => ets[e.id] && ets[e.id].trouve).length >= 5)) { livre.reussir('defi-parcours'); livre.signaler('gagne-parcours'); }
        },
      },
    }),
    pageMode('defi', 'Le défi en peu d\'essais', `
      <p>Un vrai scientifique ne fait pas mille expériences au hasard : il choisit celles qui apprennent le plus. Ici, chaque test <b>coûte</b> des points, et chaque test qui cherchait le NON 🎯 en <b>rapporte</b>.</p>
      <p>Le score : tu pars de <b>${SCORE.depart}</b> points ; chaque test coûte <b>${SCORE.parTest}</b> points ; chaque test où tu pariais NON 🎯 en rend <b>${SCORE.parNon}</b> ; et si tu <b>prouves</b> la règle (⭐⭐), tu gagnes <b>${SCORE.preuve}</b> points de plus. Le chrono tourne pour le plaisir, il ne compte pas.</p>
      <p>Les machines du défi sont inventées par l'ordinateur : impossible de les connaître par cœur ! Ton meilleur score est gardé pour chaque monde et chaque niveau.</p>
      <div class="encadre defi">À toi : fais au moins 100 points à un défi.</div>
      <div data-quand="defi" class="cache encadre">Regarde ta bulle de score sous le texte. Pour faire mieux : moins de tests, mais des tests plus « dangereux » pour tes idées.</div>`, {
      quand: { defi(d, livre) { if (d.score >= 100) livre.reussir('defi-100'); } },
    }),
    pageMode('jour', 'La machine du jour', `
      <p>Chaque jour, une nouvelle machine, la <b>même pour tout le monde</b> : l'ordinateur l'invente à partir de la date. Le lundi est 🌱 facile, et la difficulté monte jusqu'au week-end 🔥.</p>
      <p>Idée de jeu : papa (ou un copain) cherche la machine du jour sur son téléphone, toi sur la tablette. Qui la prouve avec le moins de tests ?</p>`),
    {
      ...pageMode('fabrique', 'Fabrique ta machine', `
        <p>À ton tour d'inventer une règle ! Dans l'onglet 🛠 :</p>
        <ol>
          <li>choisis un monde ;</li>
          <li>construis ta règle secrète avec les blocs ;</li>
          <li>donne un exemple de départ qui dit OUI (🎲 l'appli peut t'en trouver un) ;</li>
          <li>garde-la 💾, partage son code 🔗, ou touche « 👥 Faire deviner » et passe la tablette.</li>
        </ol>
        <p>L'appli te dit à combien d'essais sur 100 (tirés au hasard) ta machine dit OUI. Page suivante : comment faire une <b>bonne</b> machine.</p>
        <div class="encadre defi">À toi : fabrique une machine et garde-la 💾.</div>`),
    },
    {
      chapitre: 'Essayer',
      titre: 'Une bonne machine',
      texte: `
        <p>Fabriquer une machine, c'est facile. Fabriquer une <b>bonne</b> machine, c'est un art. Quelques conseils :</p>
        <ul>
          <li><b>Ni toujours OUI, ni toujours NON.</b> Une machine qui dit OUI à tout n'a pas de mystère. Une machine qui ne dit presque jamais OUI est impossible à trouver : ce n'est pas un bon jeu, c'est une loterie.</li>
          <li><b>Un exemple piégeux</b> : choisis un exemple qui fait penser à une autre règle. Pour « au moins un nombre est premier », l'exemple 2 – 4 – 6 fait croire à « trois nombres pairs »… alors que c'est le 2 qui compte !</li>
          <li><b>Vicieuse mais juste</b> : ta règle doit pouvoir être trouvée en testant. Pas de règle qui change selon l'heure, pas de triche : la même entrée donne toujours la même réponse.</li>
          <li><b>Simple à dire</b> : les meilleures règles tiennent en un ou deux blocs. Une règle de cinq blocs imbriqués, même ton papa risque de ne jamais la trouver !</li>
        </ul>
        <button class="montre" data-action="exemple">Montre-moi une machine vicieuse mais juste</button>
        <div data-quand="vicieuse" class="cache encadre">Regarde : un bloc AU MOINS UNE (OU) avec deux conditions, et un exemple où les trois dés sont pairs. Celui qui cherche pensera « trois dés pairs »… À lui de trouver le cas où des dés impairs disent aussi OUI !</div>`,
      entree(app) { if (app.mode !== 'fabrique') app.choisirMode('fabrique'); },
      actions: {
        exemple(app, livre) {
          Object.assign(app.fab, { monde: 'des', regle: lire('des', 'chaque pair ou chaque impair'), exemple: [2, 6, 4], nom: 'Tous pareils… ou presque', index: -1 });
          app.choisirMode('fabrique', { garder: true });
          livre.signaler('vicieuse');
        },
      },
    },
    {
      id: 'deux',
      ...pageMode('deux', 'À deux : piège papa !', `
        <p>Le jeu se joue dans les deux sens :</p>
        <ul>
          <li><b>Toi, tu fabriques</b> une machine et papa cherche. Toi, tu ne dis rien : c'est la machine qui répond !</li>
          <li><b>Papa fabrique</b> une machine pour toi, avec les mêmes blocs (si on connaît Scratch, c'est encore plus facile).</li>
        </ul>
        <p>L'écran de celui qui cherche cache la règle. Il teste, il parie, puis il construit la règle avec les blocs : l'appli la compare à la machine sur tous les cas. S'il abandonne 🏳, la règle s'affiche avec <b>tout l'historique</b> de ses tests.</p>
        <p>Papa est sur son téléphone ? Dans la fabrique, « 🔗 Code à partager » donne un lien : il ouvre la même machine, règle cachée, sur n'importe quel appareil.</p>
        <button class="montre" data-action="exemple">Montre-moi une machine à deviner</button>
        <div data-quand="trouve" class="cache encadre">Machine trouvée ! Regardez ensemble l'historique : qui a cherché le NON le plus souvent ?</div>`),
      actions: {
        exemple(app) {
          app.faireDeviner({ regle: lire('nombres', 'e1 sup:#2 ou e2 egal:7'), exemple: [9, 7, 9], nom: 'La machine de papa' });
        },
      },
    },
    {
      id: 'science',
      ...pageMode('science', 'Le mode scientifique', `
        <p>Dans le mode 🔬 <b>scientifique</b>, pas de liste d'idées, pas d'indice : comme un vrai chercheur, tu es seul face à la machine.</p>
        <ol>
          <li><b>Expérimente</b> : chaque essai s'écrit dans ton 📓 carnet de laboratoire. Ajoute des notes ✏, marque les essais 😮 surprenants, range-les.</li>
          <li><b>Propose une ${mot('hypothèse', 'Une idée qu\'on propose et qu\'on va mettre à l\'épreuve. Elle peut être vraie ou fausse.')}</b> : écris ta règle avec les blocs. C'est ton ${mot('modèle', 'Une façon simple de décrire comment marche quelque chose, pour pouvoir PRÉDIRE ce qui va se passer.')}.</li>
          <li><b>Mets-la à l'épreuve</b> : la machine ne te dira jamais « c'est la bonne règle » (un modèle n'est jamais « vrai » : il est plus ou moins <b>utile</b>). Elle te pose de <b>nouvelles questions</b> (des essais que tu n'as jamais faits) : prédis sa réponse, puis regarde.</li>
          <li><b>Le ${mot('contre-exemple', 'Un essai où ton modèle et la machine ne disent pas la même chose. Un seul suffit pour montrer qu\'un modèle est faux.')}</b> : ton modèle a prédit OUI et la machine dit NON ? Il n'a pas su prédire ce cas : il doit changer. Tu l'améliores : version 2, version 3… Changer d'avis devant un fait nouveau, c'est exactement ce que font les scientifiques.</li>
          <li><b>Utile pour l'instant</b> : un modèle qui prédit toutes les nouvelles questions est « utile pour l'instant ». Jamais « vrai » ni « prouvé » : une question nouvelle peut toujours le mettre en défaut.</li>
          <li><b>Plus utile, plus simple</b> : un modèle est <b>plus utile</b> s'il prédit plus de cas. Et si deux modèles écrits différemment prédisent les mêmes cas, on garde le <b>plus simple</b>, celui qui a le moins de blocs : c'est le ${mot('rasoir d\'Ockham', 'Une vieille règle des savants (Guillaume d\'Ockham, au Moyen Âge) : entre deux explications qui prédisent aussi bien, on garde la plus simple.')}.</li>
        </ol>
        <p>Tu as tendance à changer d'idée à chaque essai ? Essaie le mode 🧪 <b>Plan d'expérience</b> (deux pages plus loin) : tu prépares tous tes tests avant de lancer.</p>
        <button class="montre" data-action="wason">Montre-moi la machine 2 – 4 – 6 en mode scientifique</button>
        <div class="encadre defi">À toi : obtiens un modèle utile pour toutes les questions <b>et</b> le plus simple 🏅, dans le monde que tu veux.</div>
        <div data-quand="tombe" class="cache encadre">Ton modèle n'a pas su prédire un cas ? Bonne nouvelle : tu viens d'apprendre quelque chose que tu ne savais pas. Regarde le contre-exemple dans ton carnet, et fais une nouvelle version.</div>
        <div data-quand="gagne-science" class="cache encadre retiens">Modèle utile et le plus simple : bravo, chercheur !</div>
        <div class="encadre">${LIVRES_LIES}</div>`, {
        quand: {
          solide(d, livre) { if (d.simple) { livre.reussir('defi-science'); livre.signaler('gagne-science'); } },
        },
        actions: { wason(app, livre) { if (livre.projets) livre.projets.exemple('La machine 2 – 4 – 6'); app.choisirMode('science', { machine: machineWason() }); } },
      }),
    },
    {
      id: 'plan-quoi',
      chapitre: 'Essayer',
      titre: 'Qu\'est-ce qu\'un plan d\'expérience ?',
      texte: `
        <p>Quand on cherche une règle, on a envie de faire <b>un</b> essai, de regarder la réponse, de changer d'idée, de refaire <b>un</b> essai… On saute d'idée en idée, et on ne va jamais au bout d'aucune.</p>
        <p>Les scientifiques font autrement. Avant de toucher à la machine, ils écrivent un ${mot('plan d\'expérience', 'La liste de toutes les expériences qu\'on va faire, préparée AVANT de commencer, avec ce qu\'on s\'attend à voir pour chacune.')} :</p>
        <ol>
          <li><b>Mon idée</b> : la règle que je crois deviner.</li>
          <li><b>Mon plan</b> : 5 à 10 tests, et pour chacun ce que la machine répondra <b>si mon idée marche</b> (« OUI ici, NON là »).</li>
          <li><b>Je regarde mon plan</b> : est-ce qu'il peut <b>piéger</b> mon idée ? Un test où toutes les idées disent la même chose ne sert à rien.</li>
          <li><b>Je lance tout</b>, et je compare : ✔ la machine a répondu comme prévu, ✘ elle m'a surpris.</li>
        </ol>
        <p><b>Un exemple</b> avec la machine 2 – 4 – 6. Mon idée : « chaque nombre = celui d'avant + 2 ». Mon plan :</p>
        <table class="pl-exemple">
          <thead><tr><th>Test</th><th>Mon idée prédit</th><th>Pourquoi ce test ?</th></tr></thead>
          <tbody>
            <tr><td>8 – 10 – 12</td><td>OUI</td><td>pour voir si ça marche ailleurs</td></tr>
            <tr><td>20 – 22 – 24</td><td>OUI</td><td>♻ le test d'avant fait déjà ce travail</td></tr>
            <tr><td>5 – 5 – 17</td><td>NON</td><td>💤 ne sert pas : toutes les idées disent NON ici</td></tr>
            <tr><td>1 – 2 – 3</td><td>NON 🎯</td><td>un piège : « ça monte » dirait OUI</td></tr>
            <tr><td>4 – 8 – 12</td><td>NON 🎯</td><td>un piège : « trois nombres pairs » dirait OUI</td></tr>
            <tr><td>3 – 5 – 7</td><td>OUI</td><td>des nombres impairs, pour changer</td></tr>
          </tbody>
        </table>
        <button class="montre" data-action="montrerPlan">Montre-moi ce plan dans l'atelier</button>
        <div data-quand="plan-montre" class="cache encadre">Regarde l'étape 3 : la machine juge ton <b>plan</b> avant de le lancer. Puis touche « 🚀 Lancer tout le plan ».</div>
        <div data-quand="plan-lance" class="cache encadre">Les deux pièges 🎯 ont marché : 1 – 2 – 3 et 4 – 8 – 12 font dire OUI à la machine. L'idée « +2 » est contredite : il faut la changer. Sans ces deux tests « dangereux », on aurait cru à notre idée !</div>
        <div class="encadre retiens">Un bon plan contient des tests où ton idée dit <b>NON</b> : on n'essaie pas de confirmer son idée, on essaie de la <b>piéger</b>. Et si elle résiste à tous les pièges, elle n'est pas « vraie » pour autant : elle est <b>utile pour l'instant</b> (voir <a href="livre.html?l=science/vrai-ou-utile">Vrai ou utile ?</a>).</div>`,
      entree(app) { if (app.mode !== 'plan') app.choisirMode('plan'); },
      actions: {
        montrerPlan(app, livre) {
          if (livre.projets) livre.projets.exemple('Le plan de la machine 2 – 4 – 6');
          app.choisirMode('plan', { machine: machineWason(), neuf: true });
          app.plan.choisirIdee('idee1');
          for (const [t, pari] of [[[8, 10, 12], true], [[20, 22, 24], true], [[5, 5, 17], false], [[1, 2, 3], false], [[4, 8, 12], false], [[3, 5, 7], true]]) {
            app.plan.ajouter(t); app.plan.parier(app.plan.lignes.length - 1, pari);
          }
          livre.signaler('plan-montre');
        },
      },
    },
    {
      id: 'plan-simple',
      chapitre: 'Essayer',
      titre: 'Il y a toujours une règle plus compliquée',
      texte: `
        <p>Imagine : ton idée est « les trois nombres montent », et tous tes tests sont d'accord avec elle. Est-ce que c'est sûr ?</p>
        <p>Non ! Une autre règle dit exactement pareil sur tous tes tests : « les trois nombres montent, <b>sauf si le 1er nombre vaut 37</b> ». Tu n'as pas essayé 37 ? Alors tes tests ne peuvent pas départager ces deux règles. Et on peut en inventer autant qu'on veut : sauf si le 1er vaut 38, 39, 40…</p>
        <div class="encadre">Avec des tests, on ne peut <b>jamais</b> éliminer toutes les règles possibles : il reste toujours des règles plus compliquées qui collent.</div>
        <p>Alors que font les scientifiques ? Ils gardent <b>la plus simple qui marche</b>. C'est le ${mot('rasoir d\'Ockham', 'Une vieille règle des savants (Guillaume d\'Ockham, au Moyen Âge) : entre deux explications qui prédisent aussi bien, on garde la plus simple.')} : on « rase » tout ce qui ne sert à rien. Une règle avec un « sauf si le 1er vaut 37 » sans aucune raison, on la jette.</p>
        <p>Dans l'atelier, une règle est d'autant plus simple qu'elle a <b>moins de blocs</b>. L'appli connaît un grand inventaire de règles sur trois nombres (toutes celles d'un bloc, et les paires de blocs les plus simples). Quand tu prépares un plan, elle cherche les règles <b>aussi simples que ton idée</b> qui donneraient les mêmes réponses : celles-là, ton plan doit les départager. Les plus compliquées, elle te les montre juste pour te rappeler qu'il y en a toujours.</p>
        <button class="montre" data-action="montrerSimple">Montre-moi un plan qui départage « monte » de toutes les règles d'un bloc</button>
        <div data-quand="simple-montre" class="cache encadre">Regarde l'étape 3 : aucune règle d'un bloc ne colle, mais des règles plus compliquées, si. C'est normal : ton plan est bon, et « monte » est la plus simple qui marche… pour l'instant !</div>
        <div class="encadre retiens">Une idée qui résiste à tous les tests n'est pas « vraie » : elle est la plus simple qui marche, donc la plus <b>utile</b> pour l'instant. Pour en savoir plus : <a href="livre.html?l=science/vrai-ou-utile">Vrai ou utile ?</a></div>`,
      entree(app) { if (app.mode !== 'plan') app.choisirMode('plan'); },
      actions: {
        montrerSimple(app, livre) {
          if (livre.projets) livre.projets.exemple('Le plan « monte » de la machine 2 – 4 – 6');
          app.choisirMode('plan', { machine: machineWason(), neuf: true });
          app.plan.choisirIdee('regle');
          for (const t of [[1, 2, 3], [3, 2, 1], [-5, 0, 99], [10, 9, 50], [5, 5, 6], [0, 1, 0], [-99, -98, -97], [50, 60, 55], [7, 8, 90], [90, 91, 92]]) {
            app.plan.ajouter(t); app.plan.parier(app.plan.lignes.length - 1, t[0] < t[1] && t[1] < t[2]);
          }
          livre.signaler('simple-montre');
        },
      },
    },
    {
      id: 'plan',
      ...pageMode('plan', 'Le mode plan d\'expérience', `
        <p>Dans l'onglet 🧪 <b>Plan d'expérience</b>, pas de test isolé : tu prépares tout, puis tu lances tout.</p>
        <ol>
          <li><b>Mon idée</b> : écris-la avec les blocs (ou choisis une idée toute prête).</li>
          <li><b>Mon plan</b> : ajoute 5 à 10 tests. Pour chacun, l'appli te dit ce que ton idée prédit ; à toi de le confirmer (OUI ou NON).</li>
          <li><b>La machine juge ton plan</b>, sans rien dévoiler : « si tout se passe comme ton idée le prédit, est-ce que ça la départagera des autres idées ? ». Elle te montre les idées que ton plan ne sépare pas, les tests qui ne servent à rien 💤 et ceux qui font le même travail qu'un autre ♻. Mais c'est toi qui cherches les bons tests : elle ne t'en proposera jamais.</li>
          <li><b>Tout d'un coup</b> : le tableau des réponses ✔ / ✘, puis la conclusion. Tes plans restent dans 📜 <b>Mes plans d'expérience</b> (et dans 💾 Mes projets).</li>
        </ol>
        <div class="encadre defi">À toi : un plan d'au moins 6 tests, avec au moins un test où ton idée dit NON 🎯, que la machine juge suffisant pour départager toutes les idées.</div>
        <div data-quand="gagne-plan" class="cache encadre retiens">Défi réussi : un plan qui pouvait vraiment piéger ton idée !</div>
        <p>Envie d'aller plus loin ? Le mode 🔬 <b>scientifique</b> (bouton sous les résultats) met ton idée à l'épreuve sans aucune liste d'idées.</p>`, {
        quand: {
          'plan-lance'(d, livre) {
            const r = d.resultat;
            if (r.lignes.length >= 6 && r.lignes.some((l) => l.pari === false) && !r.nbRivales) { livre.reussir('defi-plan'); livre.signaler('gagne-plan'); }
          },
        },
      }),
    },
    {
      id: 'paillasse',
      ...pageMode('paillasse', 'Le labo 🥼 : sans aucune aide', `
        <p>Trois façons de faire de la science avec les machines, <b>du plus aidé au moins aidé</b> :</p>
        <ol>
          <li>🔬 <b>Scientifique</b> : tu écris ton modèle, la machine le met à l'épreuve avec ses questions.</li>
          <li>🧪 <b>Plan d'expérience</b> : tu prépares tes tests et tes prédictions, la machine juge ton plan avant de le lancer.</li>
          <li>🥼 <b>Labo</b> : comme un vrai chercheur dans son laboratoire. <b>Personne ne t'aide.</b></li>
        </ol>
        <p>Dans le labo, la machine ne te demande pas ton idée, ne prend pas tes prédictions et ne juge rien. Tu as un <b>carnet</b> où tu écris ce que tu veux : ton idée, ce que tu crois que la machine va répondre. Tu prépares une série de tests, tu la lances d'un coup, et la machine montre <b>seulement ses réponses</b> : pas de ✔, pas de ✘, pas de « bravo ». C'est toi qui compares avec ce que tu avais écrit, et qui écris ta <b>conclusion</b>.</p>
        <p>Ensuite, une autre série si tu veux. Et seulement quand ta conclusion est écrite, tu peux demander une 🔍 <b>relecture</b> (ce que l'analyse du plan d'expérience t'aurait dit) ou la règle de la machine.</p>
        <div class="encadre defi">À toi : trouve une règle dans le labo avec au plus trois séries, et écris dans ta conclusion pourquoi tu y crois.</div>
        <div class="encadre">Un vrai chercheur écrit ses prédictions AVANT l'expérience : comme ça, il ne peut pas se raconter après coup qu'il « l'avait bien dit ». 📚 <a href="livre.html?l=science/bonne-experience">Une expérience honnête</a></div>`),
    },
    {
      chapitre: 'À retenir',
      titre: 'Le tableau d\'honneur',
      etatGarde: 'le tableau d\'honneur se lit à gauche : l\'atelier reste dans le mode où l\'enfant travaillait (rien de « Montre-moi » : la page d\'avant n\'en a pas)',
      texte: (livre) => `
        ${tableauHonneur(livre)}
        <div class="encadre retiens">
          <ul>
            <li>On ne trouve pas une règle en confirmant son idée, mais en essayant de la <b>tuer</b> : cherche le NON 🎯.</li>
            <li>Une idée qui survit à des tests dangereux devient solide. Une idée qui n'a jamais couru de risque ne vaut pas grand-chose.</li>
            <li>Deux phrases différentes peuvent dire la même règle : ce qui compte, c'est ce qu'elles répondent à chaque essai. Entre deux modèles qui répondent pareil, on préfère le plus simple.</li>
            <li>Un modèle n'est jamais « vrai » : il est plus ou moins <b>utile</b>. Celui qui prédit toutes les questions est « utile pour l'instant » ; une question nouvelle peut toujours le mettre en défaut, et c'est comme ça qu'on l'améliore.</li>
            <li>Un seul ${mot('contre-exemple', 'Un essai où l\'idée et la réalité ne sont pas d\'accord.')} suffit pour montrer qu'une règle est fausse ; mille exemples qui marchent ne prouvent pas qu'elle est vraie (sauf si on a essayé <b>tous</b> les cas, comme l'appli avec les 216 lancers de trois dés).</li>
          </ul>
        </div>`,
      entree(app, livre) { livre.majTexte(); },
    },
  ],
};

// Ce qu'un « Montre-moi » a mis dans l'atelier (machine d'exemple, tests joués, blocs ouverts, mode) ne passe pas
// à la page suivante : on y revient à l'atelier d'un chargement neuf (retour de Clément, 19/12). Ce que l'enfant a
// joué lui-même, sans « Montre-moi », reste : c'est son atelier.
for (const page of livreAtelier.pages) {
  for (const [nom, action] of Object.entries(page.actions || {})) {
    page.actions[nom] = (app, livre, d) => {
      if (app && !app.parMontreMoi && app.instantane) app.avantMontreMoi = app.instantane(); // le travail de l'enfant, avant l'exemple
      const r = action(app, livre, d); if (app) app.parMontreMoi = true; return r;
    };
  }
  const entreePage = page.entree;
  page.entree = (app, livre) => {
    if (app && app.parMontreMoi) { app.parMontreMoi = false; app.remettre(); }
    if (entreePage) entreePage(app, livre);
  };
}

export default livreAtelier;
