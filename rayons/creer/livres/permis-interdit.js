// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Ce qu'on peut faire, ce qu'on ne peut pas » : demander la permission (L122-4), ce qui est toujours libre
// (regarder, s'inspirer d'une idée), les exceptions de L122-5 (cercle de famille, copie privée, courte citation,
// parodie, enseignement), ce qui n'est jamais permis (droit moral), trier « s'inspirer ou copier ? », cartes de
// situations, et lire un crédit sur Internet.
import { el, appli, avecLecture, encadreLoi, source, boutonsReponse } from '../droits/droits.js';
import { DESSINS, SITUATIONS, ORIGINAL, dragon } from '../droits/situations.js';
import { F } from '../droits/faits.js';
import { melanger } from '../../../commun/outils.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const CATEGORIES = [['ok', '✅ Permis', 'cat-ok'], ['demander', '✋ Il faut demander', 'cat-demander'], ['non', '❌ Jamais', 'cat-non']];

function sceneOriginal(app, livre) {
  app.vider('original'); app.titre(`${ORIGINAL.titre} : à qui de décider ?`);
  app.corps.append(el('div', { class: 'original-droits', html: ORIGINAL.svg() }),
    el('div', { class: 'rangee legende-categories' }, ...CATEGORIES.map(([k, t, c]) => el('span', { class: `pastille-cat ${c}` }, t))),
    el('p', {}, 'Sacha a dessiné ce dragon. Pour presque tout ce qu\'on voudrait en faire, c\'est Sacha qui décide.'),
    encadreLoi('sansConsentement', 'adaptation'));
  livre.signaler('original');
}

const LIBRES = [
  { icone: '👀', titre: 'Regarder', texte: 'Regarder une œuvre, l\'écouter, la lire : toujours permis.' },
  { icone: '🗣️', titre: 'En parler', texte: 'Dire ce qu\'on en pense, l\'aimer ou pas, la raconter avec ses mots.' },
  { icone: '💡', titre: 'Prendre l\'idée', texte: 'Les idées sont libres : un dragon, une école de sorciers, un chat qui parle…' },
  { icone: '🎨', titre: 'Apprendre le style', texte: 'Dessiner « à la manière de », pour t\'entraîner, chez toi.' },
];
function sceneLibres(app, livre) {
  app.vider('libres'); app.titre('Ce qui est toujours permis');
  app.corps.append(el('div', { class: 'grille-droits large' }, ...LIBRES.map((l, i) => el('button', { class: 'carte-moral', 'data-libre': i, onclick: (e) => { e.currentTarget.classList.add('retournee'); livre.signaler('libre'); } },
    el('span', { class: 'icone' }, l.icone), el('b', {}, l.titre), el('span', { class: 'dos-carte' }, l.texte)))), encadreLoi('pasLesIdees'));
}

function sceneTri(app, livre) {
  app.vider('tri'); app.titre('S\'inspirer, copier ou parodier ?');
  const noms = { inspiration: '💡 S\'inspirer', copie: '📄 Copier', parodie: '😂 Parodier' };
  const faits = new Set();
  app.corps.append(
    el('figure', { class: 'dessin-modele' }, el('div', { html: ORIGINAL.svg() }), el('figcaption', {}, `L'original : ${ORIGINAL.titre}`)),
    el('div', { class: 'grille-dessins' }, ...DESSINS.map((d) => el('div', { class: 'carte-dessin', 'data-dessin': d.id, 'data-attendu': d.reponse },
      el('div', { html: d.svg() }), el('p', {}, d.legende),
      boutonsReponse(Object.entries(noms), (val, b) => {
        const carte = b.closest('.carte-dessin');
        if (carte.classList.contains('fait')) return;
        if (val === d.reponse) {
          b.classList.add('juste'); carte.classList.add('fait'); faits.add(d.id);
          app.info(d.explication, 'bon');
          if (faits.size === DESSINS.length) { livre.signaler('tri'); livre.reussir('tri'); }
        } else { b.classList.add('faux'); app.info('Regarde bien : est-ce le même dessin, trait pour trait ? Ou seulement la même idée ? Ou une blague qui exagère ?', 'attention'); }
      })))),
    encadreLoi('pasLesIdees', 'adaptation', 'parodie'));
}

const EXCEPTIONS_1 = [
  { id: 'famille', icone: '🛋️', titre: 'En famille, à la maison', texte: 'Regarder un film ou écouter de la musique en famille, gratuitement.', condition: 'seulement en privé, en famille, et sans faire payer', fait: 'famille' },
  { id: 'copie', icone: '📼', titre: 'La copie privée', texte: 'Copier pour soi une chanson achetée, pour l\'écouter dans la voiture.', condition: 'pour toi seule, à partir d\'un original obtenu honnêtement, pas pour le donner à toute la classe', fait: 'copiePrivee' },
];
const EXCEPTIONS_2 = [
  { id: 'citation', icone: '❝', titre: 'La courte citation', texte: 'Recopier une phrase d\'un livre dans ton exposé, pour l\'expliquer.', condition: 'courte, pour expliquer ou critiquer, avec le nom de l\'auteur et la source', fait: 'citation' },
  { id: 'parodie', icone: '🤡', titre: 'La parodie et la caricature', texte: 'Transformer une chanson pour en rire, exagérer un dessin pour faire rire.', condition: 'clairement pour rire, sans qu\'on puisse confondre avec l\'original', fait: 'parodie' },
  { id: 'ecole', icone: '🏫', titre: 'L\'enseignement', texte: 'La maîtresse montre un extrait de livre ou de film pour une leçon.', condition: 'des extraits, pour enseigner (pas pour s\'amuser), dans la classe ; une somme est versée aux auteurs', fait: 'enseignement' },
];
function sceneExceptions(app, livre, liste, titre) {
  app.vider('exceptions'); app.titre(titre);
  app.corps.append(el('div', { class: 'liste-exceptions' }, ...liste.map((x) => el('details', { class: 'exception-droits', 'data-exception': x.id, ontoggle: (e) => { if (e.currentTarget.open) livre.signaler('exception', x.id); } },
    el('summary', {}, el('span', { class: 'icone' }, x.icone), el('b', {}, x.titre)),
    el('p', {}, x.texte), el('p', { class: 'condition' }, '⚠️ À condition que : ', el('b', {}, x.condition)),
    el('blockquote', { class: 'loi-droits', html: `« ${F[x.fait].cite} »<cite>${F[x.fait].ref}</cite>` })))),
  encadreLoi('exceptions', 'troisEtapes'));
}

// L'atelier de la citation : une histoire de Sacha, on choisit quoi recopier et comment
const HISTOIRE = ['Le dragon Pistache avait peur des souris.', 'Chaque nuit, il gardait une lampe allumée au fond de sa grotte.', 'Un soir, une petite souris grise entra en éternuant.', 'Pistache sauta sur un rocher et cria si fort que la montagne trembla.', 'La souris, elle, voulait seulement emprunter un peu de feu pour cuire sa soupe.'];
function sceneCitation(app, livre) {
  app.vider('citation'); app.titre('L\'atelier de la citation');
  const etat = { taille: null, nom: false, but: null };
  const res = el('div', { class: 'carte-appli resultat-citation' }, 'Choisis ce que tu recopies, si tu écris le nom, et pourquoi.');
  const maj = () => {
    if (!etat.taille || !etat.but) return;
    const court = etat.taille === 'phrase';
    const ok = court && etat.nom && etat.but === 'expose';
    const raisons = [];
    if (!court) raisons.push(etat.taille === 'tout' ? 'recopier toute l\'histoire, ce n\'est plus une <b>courte</b> citation' : 'un paragraphe entier, c\'est trop long pour une petite histoire');
    if (!etat.nom) raisons.push('il faut écrire <b>le nom de l\'auteur et la source</b>');
    if (etat.but !== 'expose') raisons.push('la citation doit servir à <b>expliquer, critiquer ou informer</b>, pas seulement à décorer');
    res.innerHTML = ok ? `✅ C'est une courte citation permise :<br><q>${HISTOIRE[0]}</q> — Sacha, « Pistache et la souris ».` : `✋ Pas une citation permise : ${raisons.join(' ; ')}. Il faudrait demander à Sacha.`;
    res.className = `carte-appli resultat-citation ${ok ? 'bon' : 'attention'}`;
    livre.signaler(ok ? 'citation-ok' : 'citation-non');
  };
  const choix = (cle, options) => el('div', { class: 'reponses-droits', 'data-choix': cle }, ...options.map(([v, t]) => el('button', { class: 'reponse', 'data-valeur': String(v), onclick: (e) => {
    etat[cle] = v; e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); maj();
  } }, t)));
  app.corps.append(
    el('div', { class: 'histoire-sacha' }, el('b', {}, '« Pistache et la souris », une histoire de Sacha'), el('p', {}, HISTOIRE.join(' '))),
    el('p', { class: 'etiquette' }, '1. Qu\'est-ce que tu recopies ?'), choix('taille', [['phrase', 'Une phrase'], ['paragraphe', 'La moitié'], ['tout', 'Toute l\'histoire']]),
    el('p', { class: 'etiquette' }, '2. Tu écris le nom de Sacha et le titre ?'), choix('nom', [[true, 'Oui'], [false, 'Non']]),
    el('p', { class: 'etiquette' }, '3. Pour quoi faire ?'), choix('but', [['expose', 'Pour mon exposé sur les dragons'], ['affiche', 'Pour décorer une affiche']]),
    res, encadreLoi('citationNom', 'citation'));
  app.citer = (taille, nom, but) => { for (const [k, v] of [['taille', taille], ['nom', nom], ['but', but]]) app.corps.querySelector(`[data-choix="${k}"] [data-valeur="${v}"]`).click(); };
}

function sceneJamais(app, livre) {
  app.vider('jamais'); app.titre('Même avec une permission… jamais !');
  app.corps.append(
    el('div', { class: 'deux-colonnes' },
      el('figure', { class: 'dessin-modele' }, el('div', { html: dragon() }), el('figcaption', {}, 'Le vrai dessin, signé Sacha')),
      el('figure', { class: 'dessin-modele barre' }, el('div', { html: dragon({ signature: 'Max' }) }), el('figcaption', {}, 'Le même, signé Max ❌'))),
    el('p', {}, 'Sacha peut vendre à Max le droit d\'imprimer le dessin. Mais Max ne pourra jamais dire que c\'est lui qui l\'a dessiné.'),
    encadreLoi('moral', 'moralPerpetuel'));
  livre.signaler('jamais');
}

function sceneSituations(app, livre) {
  app.vider('situations'); app.titre('Permis, il faut demander, ou jamais ?');
  const faits = new Set();
  const cartes = melanger(SITUATIONS);
  app.corps.append(el('div', { class: 'liste-usages' }, ...cartes.map((s, i) => el('div', { class: 'usage-droits', 'data-situation': i, 'data-attendu': s.reponse },
    el('p', {}, s.texte),
    boutonsReponse(CATEGORIES, (val, b) => {
      const carte = b.closest('.usage-droits');
      if (carte.classList.contains('fait')) return;
      if (val === s.reponse) {
        b.classList.add('juste'); carte.classList.add('fait'); faits.add(i);
        carte.append(el('p', { class: 'pourquoi' }, s.pourquoi, ' ', el('small', { class: 'note-source' }, s.faits.map((f) => F[f].ref).filter((v, k, t) => t.indexOf(v) === k).join(' ; '))));
        app.info(`${faits.size} sur ${cartes.length} trouvées.`, 'bon');
        if (faits.size === cartes.length) { livre.signaler('situations'); livre.reussir('situations'); }
      } else { b.classList.add('faux'); app.info('Pas tout à fait. Demande-toi : est-ce une exception de la loi ? Est-ce que l\'auteur a déjà donné sa permission ?', 'attention'); }
    })))));
}

function sceneInternet(app, livre) {
  app.vider('internet'); app.titre('Sur Internet : trouve l\'auteur et la licence');
  const trouve = new Set();
  const zone = (cle, texte) => el('button', { class: 'zone-credit', 'data-credit': cle, onclick: (e) => {
    e.currentTarget.classList.add('trouve'); trouve.add(cle);
    app.info(cle === 'auteur' ? 'Bien vu : c\'est le nom de l\'auteur de la photo.' : cle === 'licence' ? 'Oui : CC BY 2.0, c\'est une licence. Elle permet de réutiliser la photo en citant l\'auteur.' : 'C\'est l\'adresse où on a trouvé la photo (la source).', 'bon');
    if (trouve.size === 3) livre.signaler('credit');
  } }, texte);
  app.corps.append(el('div', { class: 'faux-site' },
    el('div', { class: 'barre-site' }, '🌐 commons.wikimedia.org'),
    el('img', { src: 'rayons/vivant/insectes/images/hanneton.jpg', alt: 'Un hanneton commun' }),
    el('p', { class: 'credit-photo' }, 'Photo : ', zone('auteur', 'Frank Vassen from Brussels, Belgium'), ' — ', zone('licence', 'CC BY 2.0'), ' — ', zone('source', 'Wikimedia Commons'))),
  el('p', { class: 'petit-texte' }, 'C\'est une vraie photo utilisée dans le livre des insectes de ce site : son auteur l\'a partagée avec une licence qui demande de citer son nom. Alors on le cite !'),
  encadreLoi('wikipediaImages'));
}

export default avecLecture({
  titre: 'Ce qu\'on peut faire, ce qu\'on ne peut pas',
  sousTitre: 'avec l\'œuvre de quelqu\'un d\'autre',
  monter(zone) { return appli(zone, 'appli-permis'); },
  pages: [
    {
      chapitre: 'Le principe', titre: 'La règle : on demande',
      texte: `<p>Voici le dragon de Sacha. Si quelqu'un veut le <b>copier</b>, le <b>montrer au public</b> ou le <b>transformer</b>, il doit d'abord demander la permission à Sacha.</p>
        <p>Sans permission, c'est ${mot('illicite', 'Interdit par la loi.')}. Copier l'œuvre de quelqu'un sans demander, les grands appellent ça une ${mot('contrefaçon', 'Une copie faite sans la permission de l\'auteur.')}.</p>
        <p>Dans ce livre, on va trier les situations en trois familles : ✅ permis, ✋ il faut demander, ❌ jamais.</p>
        <button class="montre" data-action="voir">Montre-moi le dragon</button>
        ${source('sansConsentement')}`,
      entree(app, livre) { sceneOriginal(app, livre); },
      actions: { voir(app) { app.corps.querySelector('.original-droits')?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Le principe', titre: 'Ce qui est toujours permis',
      texte: `<p>Rassure-toi : on a le droit de faire plein de choses avec les œuvres des autres sans rien demander.</p>
        <p>On peut les <b>regarder</b>, en <b>parler</b>, dire qu'on aime ou qu'on n'aime pas.</p>
        <p>Et surtout, on peut <b>prendre une idée</b>. La loi ne protège pas les idées, seulement la façon dont chacun les dessine ou les écrit. C'est grâce à ça qu'il existe des milliers d'histoires de dragons différentes !</p>
        <button class="montre" data-action="tout">Montre-moi</button>
        ${source('pasLesIdees')}`,
      entree(app, livre) { sceneLibres(app, livre); },
      actions: { tout(app) { app.corps.querySelectorAll('[data-libre]').forEach((b) => b.click()); } },
    },
    {
      chapitre: 'Le principe', titre: 'S\'inspirer ou copier ?',
      texte: `<p>${mot('S\'inspirer', 'Avoir une idée en regardant le travail de quelqu\'un, puis faire sa propre œuvre.')}, c'est prendre une idée et faire <b>son propre dessin</b>. C'est permis, et tous les artistes le font.</p>
        <p><b>Copier</b>, c'est reprendre le dessin lui-même, même si on change les couleurs.</p>
        <p>Et <b>parodier</b>, c'est reprendre une œuvre pour en rire, en exagérant. La loi le permet aussi.</p>
        <p>Trie les dessins à droite.</p>
        <button class="montre" data-action="exemple">Montre-moi un exemple</button>
        <div class="cache encadre retiens" data-quand="tri">Même idée, autre dessin : inspiration. Même dessin : copie. Pour rire, en exagérant : parodie.</div>
        ${source('parodie')}`,
      entree(app, livre) { sceneTri(app, livre); },
      actions: { exemple(app) { app.corps.querySelector('[data-dessin="decalque"] [data-reponse="copie"]')?.click(); } },
    },
    {
      chapitre: 'Les exceptions', titre: 'Les exceptions : à la maison',
      texte: `<p>La loi prévoit des ${mot('exceptions', 'Des cas où l\'on peut se servir d\'une œuvre sans demander la permission.')} : des cas où l'auteur ne peut pas dire non. Elles ne marchent que si l'œuvre a déjà été montrée au public.</p>
        <p>🛋️ Regarder un film <b>en famille</b>, gratuitement, à la maison.</p>
        <p>📼 Faire une <b>copie pour soi</b> (la ${mot('copie privée', 'Une copie faite pour soi seul, pas pour la donner.')}), à partir d'un original obtenu honnêtement.</p>
        <button class="montre" data-action="ouvrir">Montre-moi les conditions</button>
        ${source('famille')}`,
      entree(app, livre) { sceneExceptions(app, livre, EXCEPTIONS_1, 'Les exceptions : à la maison'); },
      actions: { ouvrir(app) { app.corps.querySelectorAll('.exception-droits').forEach((d) => { d.open = true; }); } },
    },
    {
      chapitre: 'Les exceptions', titre: 'Citer, parodier, apprendre',
      texte: `<p>Trois autres exceptions :</p>
        <ul><li>❝ La <b>courte citation</b> : recopier un petit morceau pour expliquer ou critiquer, en écrivant <b>le nom de l'auteur et d'où ça vient</b>.</li>
        <li>🤡 La <b>parodie</b>, le ${mot('pastiche', 'Imiter le style de quelqu\'un, souvent pour s\'amuser.')} et la <b>caricature</b>, pour faire rire.</li>
        <li>🏫 L'<b>enseignement</b> : montrer des extraits en classe pour une leçon.</li></ul>
        <p>Mais une exception ne doit jamais faire du tort à l'auteur, par exemple en remplaçant l'achat de son livre.</p>
        <button class="montre" data-action="ouvrir">Montre-moi les conditions</button>
        ${source('citation')}`,
      entree(app, livre) { sceneExceptions(app, livre, EXCEPTIONS_2, 'Citer, parodier, apprendre'); },
      actions: { ouvrir(app) { app.corps.querySelectorAll('.exception-droits').forEach((d) => { d.open = true; }); } },
    },
    {
      chapitre: 'Les exceptions', titre: 'L\'atelier de la citation',
      texte: `<p>Pour ton exposé sur les dragons, tu veux citer l'histoire de Sacha. Une citation est permise si elle est :</p>
        <ol><li><b>courte</b> (un petit morceau, pas toute l'œuvre) ;</li>
        <li><b>avec le nom de l'auteur et la source</b> ;</li>
        <li><b>utile</b> : pour expliquer, critiquer, informer.</li></ol>
        <p>Essaie différents choix à droite.</p>
        <button class="montre" data-action="bonne">Montre-moi une bonne citation</button>
        <button class="montre" data-action="mauvaise">Montre-moi une citation trop longue</button>
        ${source('citationNom')}`,
      entree(app, livre) { sceneCitation(app, livre); },
      actions: { bonne(app) { app.citer('phrase', true, 'expose'); }, mauvaise(app) { app.citer('tout', true, 'expose'); } },
    },
    {
      chapitre: 'Jamais', titre: 'Ce qui n\'est jamais permis',
      texte: `<p>Certaines choses sont interdites <b>même si l'auteur est d'accord</b> pour qu'on utilise son œuvre.</p>
        <p>Personne ne peut dire « c'est moi qui l'ai fait » à la place du vrai auteur. Le droit au nom est attaché à l'auteur <b>pour toujours</b> : il ne se vend pas, il ne se donne pas.</p>
        <p>Tu peux permettre qu'on imprime ton dessin. Mais ton nom, lui, reste à toi.</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        ${source('moralPerpetuel')}`,
      entree(app, livre) { sceneJamais(app, livre); },
      actions: { voir(app) { app.corps.querySelector('.dessin-modele.barre')?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Jouer', titre: 'À toi de juger',
      texte: `<p>Voici des situations. Pour chacune, choisis :</p>
        <ul><li>✅ <b>Permis</b> : on peut le faire sans demander ;</li>
        <li>✋ <b>Il faut demander</b> : c'est l'auteur qui décide ;</li>
        <li>❌ <b>Jamais</b> : même pas avec une permission.</li></ul>
        <p>Après chaque bonne réponse, tu verras pourquoi.</p>
        <button class="montre" data-action="exemple">Montre-moi un exemple</button>
        <div class="cache encadre retiens" data-quand="situations">Bravo, tu connais les règles mieux que beaucoup de grands !</div>`,
      entree(app, livre) { sceneSituations(app, livre); },
      actions: { exemple(app) { const c = app.corps.querySelector('[data-situation]:not(.fait)'); c?.querySelector(`[data-reponse="${c.dataset.attendu}"]`).click(); } },
    },
    {
      chapitre: 'Jouer', titre: 'Et sur Internet ?',
      texte: `<p>Ce qu'on trouve sur Internet n'est <b>pas libre</b> pour autant : chaque image, chaque texte a un auteur.</p>
        <p>Mais certains auteurs donnent leur permission <b>à l'avance</b>, avec une <b>licence</b>. Elle est souvent écrite à côté de l'œuvre, avec le nom de l'auteur.</p>
        <p>Touche, sous la photo, le nom de l'auteur, la licence et la source.</p>
        <button class="montre" data-action="trouver">Montre-moi</button>
        <div class="cache encadre retiens" data-quand="credit">Une licence, c'est une permission donnée d'avance. C'est le sujet du livre suivant !</div>
        ${source('wikipediaImages')}`,
      entree(app, livre) { sceneInternet(app, livre); },
      actions: { trouver(app) { app.corps.querySelectorAll('.zone-credit').forEach((b) => b.click()); } },
    },
  ],
});
