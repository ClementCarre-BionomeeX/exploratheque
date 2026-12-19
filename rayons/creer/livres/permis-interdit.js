// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Ce qu'on peut faire, ce qu'on ne peut pas » : demander la permission (L122-4), ce qui est toujours libre
// (regarder, s'inspirer d'une idée), les exceptions de L122-5 (cercle de famille, copie privée, courte citation,
// parodie, enseignement), ce qui n'est jamais permis (droit moral), trier « s'inspirer ou copier ? », cartes de
// situations, et lire un crédit sur Internet.
import { el, appli, avecLecture, encadreLoi, source, ligneHypothese } from '../droits/droits.js';
import { hypothese } from '../../../commun/hypothese.js';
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
  app.vider('tri'); app.titre('S\'inspirer, copier ou parodier ? Une seule réponse par dessin.');
  const noms = { inspiration: '💡 S\'inspirer', copie: '📄 Copier', parodie: '😂 Parodier' };
  const faits = new Set();
  app.lignes = {};
  app.corps.append(
    el('figure', { class: 'dessin-modele' }, el('div', { html: ORIGINAL.svg() }), el('figcaption', {}, `L'original : ${ORIGINAL.titre}`)),
    el('div', { class: 'grille-dessins' }, ...DESSINS.map((d) => {
      const h = ligneHypothese(livre, {
        id: `tri-${d.id}`, choix: Object.entries(noms), reponse: d.reponse, explication: () => d.explication,
        apres: () => { faits.add(d.id); if (faits.size === DESSINS.length) { livre.signaler('tri'); livre.reussir('tri'); } },
      });
      app.lignes[d.id] = h;
      return el('div', { class: 'carte-dessin', 'data-dessin': d.id, 'data-attendu': d.reponse }, el('div', { html: d.svg() }), el('p', {}, d.legende), h.el);
    })),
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
  const etat = { taille: null, nom: null, but: null };
  const res = el('div', { class: 'carte-appli resultat-citation' }, 'Fais tes trois choix, puis ton hypothèse : ta citation est-elle permise ?');
  const complet = () => etat.taille !== null && etat.nom !== null && etat.but !== null;
  const juger = () => {
    const court = etat.taille === 'phrase';
    const ok = court && etat.nom && etat.but === 'expose';
    const raisons = [];
    if (!court) raisons.push(etat.taille === 'tout' ? 'recopier toute l\'histoire, ce n\'est plus une <b>courte</b> citation' : 'un paragraphe entier, c\'est trop long pour une petite histoire');
    if (!etat.nom) raisons.push('il faut écrire <b>le nom de l\'auteur et la source</b>');
    if (etat.but !== 'expose') raisons.push('la citation doit servir à <b>expliquer, critiquer ou informer</b>, pas seulement à décorer');
    return { ok, raisons };
  };
  // Le verdict n'apparaît qu'après l'hypothèse (règle « hypothèse d'abord ») ; changer un choix relance une manche
  const afficher = () => {
    const { ok, raisons } = juger();
    res.innerHTML = ok ? `✅ C'est une courte citation permise :<br><q>${HISTOIRE[0]}</q> — Sacha, « Pistache et la souris ».` : `✋ Pas une citation permise : ${raisons.join(' ; ')}. Il faudrait demander à Sacha.`;
    res.className = `carte-appli resultat-citation ${ok ? 'bon' : 'attention'}`;
    livre.signaler(ok ? 'citation-ok' : 'citation-non');
  };
  const h = hypothese({
    livre, id: 'citation', compact: true, memoire: false,
    question: '🔬 D\'après les trois règles, ta citation est-elle permise ?',
    choix: [{ v: 'oui', t: '✅ Permise' }, { v: 'non', t: '✋ Pas permise' }],
    pret: () => (complet() ? true : 'Fais d\'abord tes trois choix (quoi, le nom, pour quoi faire).'),
    reponse: () => (juger().ok ? 'oui' : 'non'),
    reveler: () => afficher(),
    comparer: (pari, vrai) => `${pari === vrai ? '👍 Ton hypothèse tient.' : '🤔 Ton hypothèse ne tient pas.'} ${vrai === 'oui' ? 'Courte, avec le nom et la source, pour expliquer : les trois règles sont respectées.' : `Il manque au moins une règle : ${juger().raisons.join(' ; ')}.`}`,
  });
  const relancer = () => { if (h.etat !== 'question') h.recommencer(); res.className = 'carte-appli resultat-citation'; res.textContent = complet() ? 'Et maintenant : ta citation est-elle permise ? Fais ton hypothèse.' : 'Fais tes trois choix, puis ton hypothèse.'; };
  const choix = (cle, options) => el('div', { class: 'reponses-droits', 'data-choix': cle }, ...options.map(([v, t]) => el('button', { class: 'reponse', 'data-valeur': String(v), onclick: (e) => {
    etat[cle] = v; e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); relancer();
  } }, t)));
  app.corps.append(
    el('div', { class: 'histoire-sacha' }, el('b', {}, '« Pistache et la souris », une histoire de Sacha'), el('p', {}, HISTOIRE.join(' '))),
    el('p', { class: 'etiquette' }, '1. Qu\'est-ce que tu recopies ?'), choix('taille', [['phrase', 'Une phrase'], ['paragraphe', 'La moitié'], ['tout', 'Toute l\'histoire']]),
    el('p', { class: 'etiquette' }, '2. Tu écris le nom de Sacha et le titre ?'), choix('nom', [[true, 'Oui'], [false, 'Non']]),
    el('p', { class: 'etiquette' }, '3. Pour quoi faire ?'), choix('but', [['expose', 'Pour mon exposé sur les dragons'], ['affiche', 'Pour décorer une affiche']]),
    h.el, res, encadreLoi('citationNom', 'citation'));
  app.hCitation = h;
  app.citer = (taille, nom, but) => { for (const [k, v] of [['taille', taille], ['nom', nom], ['but', but]]) app.corps.querySelector(`[data-choix="${k}"] [data-valeur="${v}"]`).click(); };
  // « Montre-moi » : les choix, puis la réponse montrée (rien n'est noté)
  app.montrerCitation = (taille, nom, but) => { app.citer(taille, nom, but); h.montrer(); afficher(); };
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
  app.vider('situations'); app.titre('Permis, il faut demander, ou jamais ? Une seule réponse par carte.');
  const faits = new Set(); let bons = 0;
  const cartes = melanger(SITUATIONS);
  app.lignes = [];
  app.corps.append(el('div', { class: 'liste-usages' }, ...cartes.map((s, i) => {
    const h = ligneHypothese(livre, {
      id: `situation-${SITUATIONS.indexOf(s)}`, choix: CATEGORIES.map(([k, t]) => [k, t]), reponse: s.reponse,
      explication: () => `${s.pourquoi} <small class="note-source">${s.faits.map((f) => F[f].ref).filter((v, k, t) => t.indexOf(v) === k).join(' ; ')}</small>`,
      apres: (bilan) => {
        faits.add(i); if (bilan.proche) bons++;
        app.info(`${faits.size} sur ${cartes.length} : ${bons} hypothèse${bons > 1 ? 's' : ''} confirmée${bons > 1 ? 's' : ''}.`);
        if (faits.size === cartes.length) { livre.signaler('situations'); livre.reussir('situations'); }
      },
    });
    app.lignes.push(h);
    return el('div', { class: 'usage-droits', 'data-situation': i, 'data-attendu': s.reponse }, el('p', {}, s.texte), h.el);
  })));
}

const CREDIT = [
  ['auteur', 'Frank Vassen from Brussels, Belgium', 'le nom de l\'auteur', 'C\'est le nom de l\'auteur de la photo : c\'est lui qu\'on cite.'],
  ['licence', 'CC BY 2.0', 'la licence', 'CC BY 2.0, c\'est une licence : elle permet de réutiliser la photo en citant l\'auteur.'],
  ['source', 'Wikimedia Commons', 'la source (où on l\'a trouvée)', 'C\'est le site où on a trouvé la photo : la source.'],
];
function sceneInternet(app, livre) {
  app.vider('internet'); app.titre('Sur Internet : trouve l\'auteur et la licence');
  const trouve = new Set();
  const zone = (cle, texte) => el('span', { class: 'zone-credit', 'data-credit': cle }, texte);
  app.lignes = CREDIT.map(([cle, , quoi, dit]) => ligneHypothese(livre, {
    id: `credit-${cle}`, question: `🔎 Où est <b>${quoi}</b> ?`,
    choix: CREDIT.map(([k, t]) => [k, t]), reponse: cle, explication: () => dit, mot: 'C\'est plutôt',
    apres: () => { trouve.add(cle); app.corps.querySelector(`.zone-credit[data-credit="${cle}"]`)?.classList.add('trouve'); if (trouve.size === CREDIT.length) livre.signaler('credit'); },
  }));
  app.corps.append(el('div', { class: 'faux-site' },
    el('div', { class: 'barre-site' }, '🌐 commons.wikimedia.org'),
    el('img', { src: 'rayons/vivant/insectes/images/hanneton.jpg', alt: 'Un hanneton commun' }),
    el('p', { class: 'credit-photo' }, 'Photo : ', zone('auteur', CREDIT[0][1]), ' — ', zone('licence', CREDIT[1][1]), ' — ', zone('source', CREDIT[2][1]))),
  ...app.lignes.map((h) => el('div', { class: 'usage-droits' }, h.el)),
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
        <p>Pour chaque dessin à droite, fais ton hypothèse (une seule réponse), puis lis l'explication.</p>
        <button class="montre" data-action="exemple">Montre-moi un exemple</button>
        <div class="cache encadre retiens" data-quand="tri">Même idée, autre dessin : inspiration. Même dessin : copie. Pour rire, en exagérant : parodie.</div>
        ${source('parodie')}`,
      entree(app, livre) { sceneTri(app, livre); },
      actions: { exemple(app) { app.lignes.decalque?.montrer(); } },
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
        <p>Fais tes trois choix à droite, puis ton <b>hypothèse</b> : ta citation est-elle permise ? Ensuite seulement, le livre te répond.</p>
        <button class="montre" data-action="bonne">Montre-moi une bonne citation</button>
        <button class="montre" data-action="mauvaise">Montre-moi une citation trop longue</button>
        ${source('citationNom')}`,
      entree(app, livre) { sceneCitation(app, livre); },
      actions: { bonne(app) { app.montrerCitation('phrase', true, 'expose'); }, mauvaise(app) { app.montrerCitation('tout', true, 'expose'); } },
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
        <p>Pour chaque carte, une seule réponse : appuie-toi sur les règles des pages d'avant. Ensuite, tu verras ce que dit la loi, et pourquoi.</p>
        <button class="montre" data-action="exemple">Montre-moi un exemple</button>
        <div class="cache encadre retiens" data-quand="situations">Bravo, tu connais les règles mieux que beaucoup de grands !</div>`,
      entree(app, livre) { sceneSituations(app, livre); },
      actions: { exemple(app) { app.lignes.find((h) => h.etat === 'question')?.montrer(); } },
    },
    {
      chapitre: 'Jouer', titre: 'Et sur Internet ?',
      texte: `<p>Ce qu'on trouve sur Internet n'est <b>pas libre</b> pour autant : chaque image, chaque texte a un auteur.</p>
        <p>Mais certains auteurs donnent leur permission <b>à l'avance</b>, avec une <b>licence</b>. Elle est souvent écrite à côté de l'œuvre, avec le nom de l'auteur.</p>
        <p>Sous la photo, une ligne de crédit. Pour chaque question à droite, fais ton hypothèse (une seule réponse) : où est le nom de l'auteur ? la licence ? la source ?</p>
        <button class="montre" data-action="trouver">Montre-moi</button>
        <div class="cache encadre retiens" data-quand="credit">Une licence, c'est une permission donnée d'avance. C'est le sujet du livre suivant !</div>
        ${source('wikipediaImages')}`,
      entree(app, livre) { sceneInternet(app, livre); },
      actions: { trouver(app) { app.lignes.forEach((h) => h.montrer()); app.corps.querySelectorAll('.zone-credit').forEach((b) => b.classList.add('trouve')); } },
    },
  ],
});
