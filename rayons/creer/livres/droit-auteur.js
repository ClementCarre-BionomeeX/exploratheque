// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « C'est moi qui l'ai créé ! » : le droit d'auteur en France — une œuvre, la protection automatique,
// droits moraux et patrimoniaux, la durée (vie + 70 ans), la feuille et l'œuvre, le © et la marque, signer son œuvre.
import { el, appli, avecLecture, encadreLoi, source, toileDessin, imprimer, ligneHypothese } from '../droits/droits.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { AUTEURS, anneeDomainePublic } from '../droits/faits.js';
import { echapper } from '../../../commun/outils.js';

const AUJOURDHUI = new Date().getFullYear();
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;

// ---------- Les scènes de l'appli ----------
const OEUVRES = [
  { id: 'dessin', icone: '🖍️', nom: 'Un dessin', oeuvre: true },
  { id: 'histoire', icone: '📖', nom: 'Une histoire', oeuvre: true },
  { id: 'chanson', icone: '🎵', nom: 'Une chanson', oeuvre: true },
  { id: 'photo', icone: '📷', nom: 'Une photo', oeuvre: true },
  { id: 'bd', icone: '💬', nom: 'Une BD', oeuvre: true },
  { id: 'logiciel', icone: '💻', nom: 'Un jeu programmé', oeuvre: true },
  { id: 'sculpture', icone: '🗿', nom: 'Une sculpture en pâte à modeler', oeuvre: true },
  { id: 'idee', icone: '💡', nom: 'L\'idée «\u00a0un dragon qui a peur des souris\u00a0»', oeuvre: false },
  { id: 'style', icone: '🎨', nom: 'L\'idée de «\u00a0tout dessiner en violet\u00a0»', oeuvre: false },
];
function sceneOeuvres(app, livre) {
  app.vider('oeuvres'); app.titre('Œuvre protégée, ou simple idée ? Une seule réponse par carte.');
  const faits = new Set();
  app.lignes = {};
  const grille = el('div', { class: 'liste-usages' }, ...OEUVRES.map((o) => {
    const h = ligneHypothese(livre, {
      id: `oeuvre-${o.id}`, choix: [['oeuvre', '✔ Œuvre protégée'], ['idee', '💡 Idée libre']], reponse: o.oeuvre ? 'oeuvre' : 'idee',
      explication: () => (o.oeuvre ? 'C\'est une <b>œuvre de l\'esprit</b>, protégée dès qu\'elle existe.' : 'Une idée toute seule n\'est pas protégée. Ce qui l\'est, c\'est <b>le dessin ou l\'histoire</b> que tu en fais.'),
      apres: () => { faits.add(o.id); if (faits.size === OEUVRES.length) { livre.signaler('toutes'); livre.reussir('oeuvres'); } },
    });
    app.lignes[o.id] = h;
    return el('div', { class: 'usage-droits ligne-oeuvre', 'data-oeuvre': o.id }, el('p', {}, `${o.icone} ${o.nom}`), h.el);
  }));
  app.corps.append(grille, encadreLoi('toutesOeuvres', 'pasLesIdees'));
}

function sceneToile(app, livre) {
  app.vider('toile'); app.titre('Dessine quelque chose… n\'importe quoi !');
  const t = toileDessin({ largeur: 420, hauteur: 280 });
  const tampon = el('div', { class: 'tampon-droits cache' }, '© Déjà à toi !');
  const cadre = el('div', { class: 'toile-tampon' }, t.noeud, tampon);
  t.surTrait = (n) => {
    tampon.classList.remove('cache');
    const h = new Date();
    app.info(`Trait n° ${n} à ${h.getHours()} h ${String(h.getMinutes()).padStart(2, '0')} : ton dessin est <b>déjà protégé</b>, même s'il n'est pas fini. Tu n'as rien eu à remplir, rien à payer.`, 'bon');
    livre.signaler('trait');
  };
  app.toile = t;
  app.corps.append(cadre, encadreLoi('automatique', 'inacheve', 'sansFormalite'));
}

function sceneFamilles(app, livre) {
  app.vider('familles'); app.titre('Les deux familles de droits');
  const famille = (id, icone, nom, dureeTxt, items) => el('button', { class: `famille-droits ${id}`, 'data-famille': id, onclick: (e) => {
    e.currentTarget.classList.toggle('ouverte'); livre.signaler(`famille-${id}`);
  } }, el('span', { class: 'icone' }, icone), el('b', {}, nom), el('small', {}, dureeTxt), el('ul', {}, ...items.map((i) => el('li', {}, i))));
  app.corps.append(el('div', { class: 'deux-colonnes' },
    famille('moral', '❤️', 'Les droits moraux', 'pour toujours, et personne ne peut te les prendre', ['ton nom sur ton œuvre', 'qu\'on ne l\'abîme pas', 'décider quand la montrer', 'pouvoir la retirer']),
    famille('patrimonial', '🔑', 'Les droits patrimoniaux', 'toute ta vie, puis encore 70 ans', ['autoriser ou interdire les copies', 'autoriser ou interdire qu\'on la montre au public', 'demander de l\'argent en échange'])),
  encadreLoi('deuxFamilles', 'exploitation'));
}

const MORAUX = [
  { id: 'paternite', icone: '✍️', nom: 'Le droit au nom (paternité)', histoire: 'Ton poème est affiché à la bibliothèque. Ton nom doit être écrit dessous, et pas celui de quelqu\'un d\'autre.', loi: 'moraux4' },
  { id: 'respect', icone: '🛡️', nom: 'Le droit au respect de l\'œuvre', histoire: 'Quelqu\'un veut ajouter des moustaches sur ton portrait et l\'exposer avec ton nom. Tu peux refuser qu\'on abîme ton œuvre.', loi: 'respect' },
  { id: 'divulgation', icone: '🚪', nom: 'Le droit de divulgation', histoire: 'Ton histoire est dans ton cahier secret. C\'est toi seule qui décides si, quand et comment les autres la découvrent.', loi: 'divulgation' },
  { id: 'retrait', icone: '↩️', nom: 'Le droit de retrait et de repentir', histoire: 'Tu as permis à un éditeur de publier ton livre, puis tu changes d\'avis. La loi te laisse le retirer… mais tu dois d\'abord dédommager l\'éditeur.', loi: 'retraitIndemnite' },
];
function sceneMoraux(app, livre) {
  app.vider('moraux'); app.titre('Les quatre droits moraux : touche une carte');
  const vus = new Set();
  app.corps.append(el('div', { class: 'grille-droits large' }, ...MORAUX.map((m) => el('button', { class: 'carte-moral', 'data-moral': m.id, onclick: (e) => {
    e.currentTarget.classList.add('retournee'); vus.add(m.id);
    if (vus.size === MORAUX.length) { livre.signaler('moraux'); livre.reussir('moraux'); }
  } }, el('span', { class: 'icone' }, m.icone), el('b', {}, m.nom), el('span', { class: 'dos-carte' }, m.histoire)))),
  encadreLoi('moral', 'moralPerpetuel', 'divulgation', 'retrait'));
}

const USAGES = [
  { id: 'imprimer', texte: 'Imprimer ton dessin en 100 affiches', droit: 'reproduction' },
  { id: 'photocopier', texte: 'Photocopier ton histoire', droit: 'reproduction' },
  { id: 'enregistrer', texte: 'Enregistrer ta chanson sur un disque', droit: 'reproduction' },
  { id: 'scene', texte: 'Chanter ta chanson sur une scène, devant le public', droit: 'representation' },
  { id: 'internet', texte: 'Mettre ton dessin sur un site Internet', droit: 'representation' },
  { id: 'radio', texte: 'Passer ta chanson à la radio', droit: 'representation' },
  { id: 'film', texte: 'Faire un film à partir de ton histoire', droit: 'adaptation' },
  { id: 'traduire', texte: 'Traduire ton histoire en anglais', droit: 'adaptation' },
];
const NOMS_DROITS = { reproduction: '📠 Reproduire (copier)', representation: '📢 Représenter (montrer au public)', adaptation: '🔁 Adapter (transformer)' };
function scenePatrimoniaux(app, livre) {
  app.vider('patrimoniaux'); app.titre('Pour chaque usage : quel droit faut-il demander à l\'auteur ? (une seule réponse)');
  const faits = new Set(); let bons = 0;
  app.lignes = {};
  const liste = el('div', { class: 'liste-usages' }, ...USAGES.map((u) => {
    const h = ligneHypothese(livre, {
      id: `usage-${u.id}`, choix: Object.entries(NOMS_DROITS), reponse: u.droit,
      explication: () => `${u.texte}, c'est <b>${NOMS_DROITS[u.droit].slice(3).toLowerCase()}</b>. Copier = reproduire ; montrer au public = représenter ; transformer = adapter.`,
      apres: (bilan) => { faits.add(u.id); if (bilan.proche) bons++; if (faits.size === USAGES.length) { livre.signaler('patrimoniaux', { bons }); livre.reussir('patrimoniaux'); } },
    });
    app.lignes[u.id] = h;
    return el('div', { class: 'usage-droits', 'data-usage': u.id }, el('p', {}, u.texte), h.el);
  }));
  app.corps.append(liste, encadreLoi('reproduction', 'representation', 'sansConsentement', 'adaptation'));
}

// L'auteur de l'hypothèse : sa frise reste cachée (seulement sa vie) tant que l'hypothèse n'est pas verrouillée
const MYSTERE = 'Hergé';
function sceneDuree(app, livre, choisi = AUTEURS.find((a) => a.nom === 'Jules Verne'), { cache = false } = {}) {
  app.dureeCachee = cache;
  app.vider('duree'); app.titre('Combien de temps dure le droit d\'auteur ?');
  const debut = 1600, fin = 2100;
  const x = (an) => `${((an - debut) / (fin - debut)) * 100}%`;
  const ligne = (a) => {
    const libre = anneeDomainePublic(a.deces);
    const mystere = cache && a.nom === MYSTERE;
    return el('button', { class: `frise-auteur ${a === choisi ? 'choisi' : ''}${mystere ? ' mystere' : ''}`, 'data-auteur': a.nom, disabled: mystere, title: mystere ? 'Fais d\'abord ton hypothèse, à gauche' : null, onclick: () => { sceneDuree(app, livre, a, { cache: app.dureeCachee }); livre.signaler('auteur', a); } },
      el('span', { class: 'nom-frise' }, `${a.icone} ${a.nom}`),
      el('span', { class: 'barre-frise' },
        el('i', { class: 'vie', style: { left: x(a.naissance), width: `calc(${x(a.deces)} - ${x(a.naissance)})` }, title: `sa vie : ${a.naissance}–${a.deces}` }),
        mystere ? null : el('i', { class: 'protege', style: { left: x(a.deces), width: `calc(${x(libre)} - ${x(a.deces)})` }, title: `70 ans après : jusqu'à ${libre - 1}` }),
        mystere ? el('i', { class: 'mystere', style: { left: x(a.deces), width: `calc(100% - ${x(a.deces)})` } }, '?') : el('i', { class: 'libre', style: { left: x(libre), width: `calc(100% - ${x(libre)})` }, title: `libre depuis ${libre}` })));
  };
  const regle = el('div', { class: 'regle-frise' }, ...[1600, 1700, 1800, 1900, 2000, 2100].map((an) => el('span', { style: { left: x(an) } }, String(an))),
    el('b', { class: 'aujourdhui', style: { left: x(AUJOURDHUI) } }, `aujourd'hui (${AUJOURDHUI})`));
  const libre = anneeDomainePublic(choisi.deces);
  const etat = libre <= AUJOURDHUI ? `est dans le <b>domaine public</b> depuis le 1<sup>er</sup> janvier ${libre}` : `sera dans le domaine public le 1<sup>er</sup> janvier ${libre}`;
  app.corps.append(
    el('div', { class: 'legende-frise' }, el('span', { class: 'l-vie' }, 'la vie de l\'auteur'), el('span', { class: 'l-protege' }, '+ 70 ans protégés'), el('span', { class: 'l-libre' }, 'domaine public : libre')),
    el('div', { class: 'frise-droits' }, regle, ...AUTEURS.map(ligne)),
    el('div', { class: 'carte-appli calcul-droits', html: `<b>${choisi.nom}</b> (${choisi.naissance}–${choisi.deces}) : ${choisi.deces} + 70 années = ${choisi.deces + 70}. L'œuvre (${choisi.oeuvre}) ${etat}.` }),
    encadreLoi('duree', 'duree70', 'prorogation'));
  app.info(libre <= AUJOURDHUI ? 'Dans le domaine public, tout le monde peut copier, montrer, adapter, vendre… mais il faut toujours dire le nom de l\'auteur !' : 'Pas encore libre : pour l\'instant, il faut demander à ceux qui ont hérité des droits.', libre <= AUJOURDHUI ? 'bon' : 'attention');
}

const FEUILLE = [
  { texte: 'L\'accrocher dans son salon', ok: true },
  { texte: 'La garder dans un tiroir', ok: true },
  { texte: 'L\'imprimer sur des tasses pour les vendre', ok: false },
  { texte: 'La mettre sur Internet en disant que c\'est elle qui l\'a faite', ok: false },
];
function sceneFeuille(app, livre) {
  app.vider('feuille'); app.titre('Tu offres ton dessin à Mamie. Qu\'a-t-elle le droit de faire ? (une seule réponse)');
  const fait = new Set();
  app.lignes = {};
  app.corps.append(el('div', { class: 'feuille-mamie' }, el('span', { class: 'icone-geante' }, '🖼️👵'), el('p', {}, 'Mamie possède maintenant la feuille. Mais l\'œuvre, elle, reste à toi.')),
    ...FEUILLE.map((f, i) => {
      const h = ligneHypothese(livre, {
        id: `feuille-${i}`, choix: [['oui', '✅ Oui'], ['non', '✋ Non']], reponse: f.ok ? 'oui' : 'non',
        explication: () => (f.ok ? 'La feuille est à elle, elle en fait ce qu\'elle veut.' : 'Avoir la feuille ne donne pas les droits d\'auteur. Il faudrait te demander.'),
        apres: () => { fait.add(i); if (fait.size === FEUILLE.length) livre.signaler('feuille'); },
      });
      app.lignes[i] = h;
      return el('div', { class: 'usage-droits', 'data-feuille': i }, el('p', {}, f.texte), h.el);
    }), encadreLoi('objet'));
}

const PROTECTIONS = [
  { texte: 'Ton dessin de licorne', bonne: 'auteur' },
  { texte: 'Le nom d\'une marque de céréales et son logo', bonne: 'marque' },
  { texte: 'Une nouvelle machine qui plie le linge toute seule', bonne: 'brevet' },
  { texte: 'La musique d\'un dessin animé', bonne: 'auteur' },
];
function sceneMarque(app, livre) {
  app.vider('marque'); app.titre('Droit d\'auteur, marque ou brevet ? (une seule réponse)');
  const noms = { auteur: '© Droit d\'auteur (automatique)', marque: '® Marque (à enregistrer)', brevet: '⚙️ Brevet (pour une invention)' };
  const pourquoi = { auteur: 'Une œuvre (un dessin, une musique) : le droit d\'auteur, automatique.', marque: 'Un nom ou un logo qui distingue des produits : une marque, à enregistrer.', brevet: 'Une invention technique : un brevet.' };
  const fait = new Set();
  app.lignes = {};
  app.corps.append(
    el('div', { class: 'deux-colonnes' },
      el('div', { class: 'carte-appli' }, el('b', {}, '© Droit d\'auteur'), el('p', {}, 'Pour les œuvres. Automatique, sans rien demander. Dure toute la vie de l\'auteur + 70 ans.')),
      el('div', { class: 'carte-appli' }, el('b', {}, '® Marque'), el('p', {}, 'Pour un nom ou un logo qui distingue des produits. Il faut l\'enregistrer (à l\'INPI en France). Dure 10 ans, et on peut renouveler.'))),
    ...PROTECTIONS.map((p, i) => {
      const h = ligneHypothese(livre, {
        id: `protection-${i}`, choix: Object.entries(noms), reponse: p.bonne,
        explication: (v) => pourquoi[v],
        apres: () => { fait.add(i); if (fait.size === PROTECTIONS.length) livre.signaler('marque'); },
      });
      app.lignes[i] = h;
      return el('div', { class: 'usage-droits', 'data-protection': i }, el('p', {}, p.texte), h.el);
    }),
    encadreLoi('copyrightSigne', 'marque', 'marqueEnregistrement', 'marqueDix', 'brevet'));
}

function sceneSigner(app, livre) {
  app.vider('signer'); app.titre('Signe ton œuvre');
  const t = app.toileSigner || toileDessin({ largeur: 420, hauteur: 260 });
  app.toileSigner = t;
  const nom = el('input', { type: 'text', class: 'champ-droits', placeholder: 'Ton nom ou ton surnom d\'artiste', maxlength: 40, value: livre.lire('nom', ''), 'aria-label': 'Ton nom' });
  const titre = el('input', { type: 'text', class: 'champ-droits', placeholder: 'Le titre de ton œuvre', maxlength: 60, value: livre.lire('titre', ''), 'aria-label': 'Titre de l\'œuvre' });
  const carte = el('div', { class: 'certificat-droits cache' });
  const fabriquer = () => {
    if (!nom.value.trim()) { app.info('Écris d\'abord ton nom (ou ton surnom d\'artiste).', 'attention'); nom.focus(); return; }
    livre.garder('nom', nom.value.trim()); livre.garder('titre', titre.value.trim());
    const d = new Date();
    const date = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    carte.innerHTML = `<div class="certificat-bord"><p class="certificat-haut">Œuvre originale</p>
      <img src="${t.image()}" alt="Le dessin" data-pas-zoom>
      <p class="certificat-titre">${echapper(titre.value.trim() || 'Sans titre')}</p>
      <p>Œuvre de : <b>${echapper(nom.value.trim())}</b></p>
      <p>Créée le ${date}</p>
      <p class="certificat-note">Cette carte n'est pas un papier officiel : en France, le droit d'auteur existe tout seul, dès la création. Elle rappelle simplement qui a fait cette œuvre, et quand.</p></div>`;
    carte.classList.remove('cache');
    livre.signaler('signe'); livre.reussir('signe');
    app.info('Voilà ta carte ! Tu peux l\'imprimer. Garde aussi tes brouillons datés : ils montrent que c\'est toi qui as créé l\'œuvre, et quand.', 'bon');
  };
  app.corps.append(t.noeud, el('div', { class: 'rangee champs-signer' }, nom, titre),
    el('div', { class: 'rangee' }, el('button', { class: 'principal gros-bouton', 'data-role': 'signer', onclick: fabriquer }, '✍️ Signer mon œuvre'),
      el('button', { class: 'gros-bouton', 'data-role': 'imprimer', onclick: () => { if (carte.classList.contains('cache')) fabriquer(); if (!carte.classList.contains('cache')) imprimer(carte); } }, '🖨️ Imprimer la carte')),
    carte, encadreLoi('nomAuteur', 'preuve'));
  app.fabriquerCertificat = fabriquer;
  app.nomSigner = nom;
}

// ---------- Le livre ----------
export default avecLecture({
  titre: 'C\'est moi qui l\'ai créé !',
  // sur téléphone : la frise des auteurs se feuillette ◀ ▶, sa règle des années reste (commun/telephone.js)
  telephoneGalerie: { el: '.frise-droits', garde: '.regle-frise' },
  sousTitre: 'le droit d\'auteur, en France',
  monter(zone) { return appli(zone, 'appli-droit-auteur'); },
  pages: [
    {
      chapitre: 'Une œuvre', titre: 'Qu\'est-ce qu\'une œuvre ?',
      texte: `<p>Un dessin, une histoire, une chanson, une photo, une BD, un jeu que tu programmes… Tout ce que tu crées avec ton imagination est une ${mot('œuvre de l\'esprit', 'Une création qui vient de la tête de quelqu\'un : un dessin, un texte, une musique…')}.</p>
        <p>La loi les protège <b>toutes</b>, qu'elles soient belles ou ratées, longues ou courtes, faites par un enfant ou par un grand artiste.</p>
        <p>Mais attention : une <b>idée</b> toute seule n'est pas protégée. « Un dragon qui a peur des souris », c'est une idée libre. Ce qui est protégé, c'est <b>ton</b> dessin de ce dragon, avec tes traits et tes couleurs. Il doit être ${mot('original', 'Il montre ta personnalité : ce sont tes choix à toi.')}.</p>
        <button class="montre" data-action="montrerIdee">Montre-moi une idée et une œuvre</button>
        <div class="cache encadre retiens" data-quand="toutes">Une œuvre originale est protégée. Une idée seule ne l'est pas.</div>
        ${source('toutesOeuvres')}`,
      entree(app, livre) { sceneOeuvres(app, livre); },
      actions: { montrerIdee(app) {
        for (const id of ['idee', 'dessin']) app.lignes[id]?.montrer();
        app.corps.querySelector('[data-oeuvre="dessin"]')?.classList.add('clignote');
      } },
    },
    {
      chapitre: 'Une œuvre', titre: 'Protégée toute seule, tout de suite',
      texte: `<p>Bonne nouvelle : en France, tu n'as <b>rien à faire</b> pour que ton œuvre soit protégée. Pas de formulaire, pas de tampon, rien à payer.</p>
        <p>Dès que tu la crées, elle est à toi. Même si elle n'est <b>pas finie</b> ! Les grands appellent ça le <b>droit d'auteur</b>, et toi, tu es l'${mot('auteur', 'La personne qui a créé l\'œuvre. La loi ne demande pas d\'âge : un enfant peut être auteur.')}.</p>
        <p>Essaie : fais un trait dans le cadre à droite.</p>
        <button class="montre" data-action="gribouiller">Montre-moi</button>
        <div class="cache encadre retiens" data-quand="trait">Le droit d'auteur naît « du seul fait de la création ». Ton gribouillis est déjà protégé.</div>
        ${source('automatique')}`,
      entree(app, livre) { sceneToile(app, livre); },
      actions: { gribouiller(app) {
        const pts = []; for (let i = 0; i <= 40; i++) pts.push([60 + i * 7.5, 140 + Math.sin(i / 3) * 50]);
        app.toile.tracer(pts, '#2f6db5');
      } },
    },
    {
      chapitre: 'Tes droits', titre: 'Deux familles de droits',
      texte: `<p>Le droit d'auteur, c'est en fait deux familles de droits.</p>
        <p>❤️ Les <b>droits moraux</b> protègent le lien entre toi et ton œuvre : ton nom, le respect de ton travail. Ils durent <b>pour toujours</b>, et tu ne peux ni les vendre ni les donner.</p>
        <p>🔑 Les <b>droits patrimoniaux</b> (on dit aussi « droits d'exploitation ») te laissent décider qui peut copier ton œuvre ou la montrer au public, et si tu veux être payée pour ça. Ceux-là, tu peux les prêter ou les vendre.</p>
        <button class="montre" data-action="ouvrir">Montre-moi les deux familles</button>
        ${source('deuxFamilles')}`,
      entree(app, livre) { sceneFamilles(app, livre); },
      actions: { ouvrir(app) { app.corps.querySelectorAll('.famille-droits').forEach((b) => b.click()); } },
    },
    {
      chapitre: 'Tes droits', titre: 'Les droits moraux',
      texte: `<p>Il y a quatre droits moraux :</p>
        <ul><li>✍️ <b>Le nom</b> : ton nom reste sur ton œuvre (${mot('paternité', 'Le fait d\'être reconnu comme l\'auteur.')}).</li>
        <li>🛡️ <b>Le respect</b> : on ne peut pas abîmer ou déformer ton œuvre.</li>
        <li>🚪 <b>La divulgation</b> : toi seule décides quand la montrer pour la première fois.</li>
        <li>↩️ <b>Le retrait</b> : tu peux changer d'avis… en dédommageant celui à qui tu avais donné la permission.</li></ul>
        <p>Ils sont ${mot('perpétuels', 'Ils ne s\'arrêtent jamais.')} et ${mot('inaliénables', 'Personne ne peut les acheter ni te les prendre.')}.</p>
        <button class="montre" data-action="retourner">Montre-moi des exemples</button>
        ${source('moral')}`,
      entree(app, livre) { sceneMoraux(app, livre); },
      actions: { retourner(app) { app.corps.querySelectorAll('.carte-moral').forEach((b) => b.click()); } },
    },
    {
      chapitre: 'Tes droits', titre: 'Les droits patrimoniaux',
      texte: `<p>Pour se servir de ton œuvre, il faut ta permission. Il y a trois grandes façons de s'en servir :</p>
        <ul><li>📠 <b>La reproduire</b> : en faire des copies (imprimer, photocopier, enregistrer).</li>
        <li>📢 <b>La représenter</b> : la montrer au public (sur scène, à la radio, sur Internet).</li>
        <li>🔁 <b>L'adapter</b> : la transformer (un film tiré de ton livre, une traduction).</li></ul>
        <p>À droite, pour chaque usage, fais ton hypothèse : quel droit faut-il demander ? Une seule réponse, puis l'explication.</p>
        <button class="montre" data-action="exemple">Montre-moi un exemple</button>
        <div class="cache encadre retiens" data-quand="patrimoniaux">Sans la permission de l'auteur, copier, montrer au public ou transformer une œuvre est interdit.</div>
        ${source('sansConsentement')}`,
      entree(app, livre) { scenePatrimoniaux(app, livre); },
      actions: { exemple(app) { app.lignes.imprimer?.montrer(); } },
    },
    {
      chapitre: 'Combien de temps', titre: 'Toute la vie, et 70 ans après',
      texte: `<p>Les droits patrimoniaux durent <b>toute la vie</b> de l'auteur. Ensuite, ils passent à sa famille (ses ${mot('héritiers', 'Les personnes qui reçoivent ce qui appartenait à quelqu\'un après sa vie.')}) jusqu'à la fin de l'année, puis pendant encore <b>70 ans</b>.</p>
        <p>Après, l'œuvre entre dans le ${mot('domaine public', 'Les œuvres libres : tout le monde peut les copier, les jouer, les adapter.')} le 1<sup>er</sup> janvier. Tout le monde peut alors s'en servir… en citant toujours le nom de l'auteur, car les droits moraux, eux, ne s'arrêtent jamais.</p>
        <div data-hypothese="herge"></div>
        <p>Ensuite, touche les auteurs sur la frise.</p>
        <button class="montre" data-action="auteur" data-nom="Hergé">Montre-moi un auteur encore protégé</button>
        <p class="petit-texte">Il existe des cas spéciaux qui rallongent cette durée (par exemple pour certains auteurs pendant les guerres).</p>
        ${source('duree70')}`,
      entree(app, livre) {
        sceneDuree(app, livre, undefined, { cache: true });
        const herge = AUTEURS.find((a) => a.nom === MYSTERE);
        app.hDuree = placerHypothese(livre, {
          id: 'herge', question: `${herge.nom}, l'auteur de Tintin, est mort en ${herge.deces}. En quelle année Tintin entre-t-il dans le domaine public ?`,
          rappel: ['Les droits durent toute la vie de l\'auteur, puis jusqu\'à la fin de l\'année, puis encore 70 ans.', 'Le domaine public commence un 1<sup>er</sup> janvier.'],
          nombre: { min: herge.deces, max: 2100, pas: 1, depart: 2000, format: (v) => String(Math.round(v)), formatEcart: (v) => `${Math.round(v)} an${Math.round(v) > 1 ? 's' : ''}` }, tolerance: 1,
          pourquoi: [{ v: 'regle', t: 'Sa mort + 70 ans, puis le 1er janvier suivant', juste: true }, { v: 'mort', t: 'Tout de suite, à sa mort' }, { v: 'cent', t: '100 ans après sa naissance' }],
          reponse: anneeDomainePublic(herge.deces),
          reveler: () => sceneDuree(app, livre, herge),
          comparer: (pari, vrai, { defaut }) => `${defaut} Le calcul : ${herge.deces} + 70 = ${herge.deces + 70}, et le domaine public commence le 1<sup>er</sup> janvier suivant : ${vrai}.`,
        });
      },
      actions: { auteur(app, livre, d) { if (d.nom === MYSTERE && app.hDuree && app.hDuree.etat === 'question') app.hDuree.montrer(); sceneDuree(app, livre, AUTEURS.find((a) => a.nom === d.nom)); } },
    },
    {
      chapitre: 'Combien de temps', titre: 'La feuille et l\'œuvre',
      texte: `<p>Imagine que tu offres ton dessin à ta Mamie. La <b>feuille</b> est maintenant à elle : elle peut l'accrocher, la garder.</p>
        <p>Mais l'<b>œuvre</b>, elle, reste à toi ! Avoir l'objet ne donne pas les droits d'auteur. Pour imprimer ton dessin sur des tasses, il faudrait te demander.</p>
        <p>C'est pareil pour un livre que tu achètes : tu possèdes le livre en papier, pas l'histoire.</p>
        <button class="montre" data-action="repondre">Montre-moi</button>
        ${source('objet')}`,
      entree(app, livre) { sceneFeuille(app, livre); },
      actions: { repondre(app) { Object.values(app.lignes).forEach((h) => h.montrer()); } },
    },
    {
      chapitre: 'Combien de temps', titre: 'Le © et la marque',
      texte: `<p>Tu as déjà vu le signe <b>©</b> (« copyright ») sur des livres ? En France, il n'est <b>pas obligatoire</b> : ton œuvre est protégée avec ou sans lui. Il sert juste à rappeler qu'elle est protégée.</p>
        <p>Une <b>marque</b>, c'est autre chose : un nom ou un logo qui sert à reconnaître des produits (des céréales, des jouets…). Elle n'est pas automatique : il faut l'${mot('enregistrer', 'La déclarer à l\'INPI, l\'Institut national de la propriété industrielle, et payer.')}, et elle dure 10 ans, renouvelables.</p>
        <p>Et une nouvelle invention technique se protège par un <b>brevet</b>.</p>
        <button class="montre" data-action="trier">Montre-moi</button>
        ${source('copyrightSigne')}`,
      entree(app, livre) { sceneMarque(app, livre); },
      actions: { trier(app) { Object.values(app.lignes).forEach((h) => h.montrer()); } },
    },
    {
      chapitre: 'Signer', titre: 'Signe ton œuvre',
      texte: `<p>La loi dit que l'auteur est, sauf preuve contraire, celui dont le <b>nom</b> est sur l'œuvre quand on la montre. Alors : <b>signe</b> tes créations !</p>
        <p>Dessine à droite, écris ton nom (ou ton surnom d'artiste) et un titre. Tu obtiens une carte « Œuvre de… » à imprimer.</p>
        <p>Cette carte n'est pas un papier officiel : tu n'en as pas besoin, ton œuvre est déjà protégée. Elle rappelle à tout le monde qui l'a faite.</p>
        <button class="montre" data-action="signerExemple">Montre-moi</button>
        <div class="cache encadre retiens" data-quand="signe">Bravo, artiste ! Ensuite, découvre ce que les autres ont le droit de faire avec ton œuvre.</div>
        ${source('nomAuteur')}`,
      entree(app, livre) { sceneSigner(app, livre); },
      actions: { signerExemple(app) {
        if (app.toileSigner.vide()) app.toileSigner.tracer([[80, 200], [140, 60], [200, 200], [260, 60], [320, 200]], '#c0392b');
        if (!app.nomSigner.value.trim()) app.nomSigner.value = 'Artiste mystère';
        app.fabriquerCertificat();
      } },
    },
  ],
});
