// SPDX-License-Identifier: LGPL-3.0-or-later
// Atelier « Fabrique ton personnage » : remplit la fiche personnage PARTAGÉE (rayons/creer/histoire/commun.js,
// la même que « Le héros et ce qu'il veut »), l'imprime sur la feuille A4 « Mon personnage » (personnage/feuille.js),
// puis envoie le personnage dans l'atelier de BD (ficheVersPersoBD + adresse #bd=… de bd/format.js).
// Tout reste sur l'appareil (localStorage du joueur actif).
import { el } from '../../../commun/outils.js';
import { dessinerPerso, MORCEAUX, lireFiches, garderFiches, nouvelleFiche, completerFiche, rangeeChoix, avecLisMoi, ficheVersPersoBD,
  CHAMPS_FICHE, CHAMPS_FICHE_PLUS, SORTES, CARACTERES, JAMAIS_OBLIGE } from '../histoire/commun.js';
import { adresseDocument, casesModele, validerDocument } from '../bd/format.js';
import { feuilleHTML, imprimerFeuille, ajusterFeuille, SYMBOLES_FEUILLE } from '../personnage/feuille.js';

// (une idée touchée par erreur ne doit pas effacer ce que l'enfant a écrit lui-même : on demande, 31/12)
const peutRemplacer = (v, idees) => !v.trim() || idees.includes(v) || confirm('Remplacer ce que tu as écrit par cette idée ?');

const CHAMPS = Object.fromEntries([...CHAMPS_FICHE, ...CHAMPS_FICHE_PLUS].map((c) => [c.cle, c]));
// Libellés de la feuille papier quand ils diffèrent de ceux du livre « Le héros »
const LIBELLES = { nom: 'Nom ou surnom', veut: 'Son rêve (ce qu\'il ou elle veut le plus)', peur: 'Il ou elle a peur de', aime: 'Il ou elle aime', defaut: 'Son défaut' };
export const SECTIONS = [
  { id: 'qui', titre: '🪪 Qui est-ce ?', champs: ['nom', 'age', 'habite'] },
  { id: 'allure', titre: '👀 Son allure', champs: ['taille', 'yeux', 'cheveuxPoils', 'vetements', 'signe', 'objet'] },
  { id: 'caractere', titre: '😊 Son caractère', champs: ['aime', 'naimePas'] },
  { id: 'fond', titre: '💭 Au fond de lui', champs: ['veut', 'peur', 'talent', 'defaut'] },
  { id: 'proches', titre: '🤝 Amis et rival', champs: ['amis', 'rival'] },
  { id: 'aventure', titre: '🧭 L\'aventure', champs: ['debut'] },
  { id: 'dessin', titre: '✏️ Son dessin', champs: [] },
];
const EXEMPLE = {
  exemple: true, nom: 'Pistache', age: '9 ans', habite: 'dans un vieux phare', sorte: 'animal', taille: 'petite et ronde', yeux: 'verts et rieurs', cheveuxPoils: 'poils roux tout doux',
  vetements: 'un ciré jaune', signe: 'une oreille pliée', objet: 'une boussole qui chante', caractere: ['curieux', 'drôle', 'têtu'], caractereAutre: '', aime: 'les tempêtes vues de la fenêtre',
  naimePas: 'les chaussettes mouillées', veut: 'faire le tour des îles en bateau', peur: 'les endroits trop silencieux', talent: 'elle parle aux mouettes', defaut: 'elle n\'écoute pas les conseils',
  amis: 'Grisou le phoque', rival: 'Capucine la pie', debut: 'Un jour, une bouteille arrive au pied du phare, avec une carte dedans.', pourquoi: '', qualite: '',
  perso: { espece: 'chat', peau: '#e0a878', cheveux: 'aucun', couleurCheveux: '#8a4b1c', habit: '#d07a00', accessoire: 'aucun', expression: 'content' },
};
const DECOR_DE = [[/for[eê]t|bois|arbre/i, 'foret'], [/mer|plage|phare|[iî]le|bateau|port/i, 'mer'], [/ch[aâ]teau|royaume/i, 'chateau'], [/ville|rue|immeuble/i, 'ville'],
  [/espace|[ée]toile|plan[eè]te|lune/i, 'espace'], [/montagne/i, 'montagne'], [/[ée]cole/i, 'ecole'], [/maison|chez/i, 'maison'], [/ciel|nuage/i, 'ciel']];

/** Le document BD qui présente le personnage : une grande case (décor, personnage, bulle, récitatif) et une case pour la suite */
export function bdDuPersonnage(f) {
  const nom = (f.nom || '').trim() || 'Mon héros';
  const decor = (DECOR_DE.find(([re]) => re.test(f.habite || '')) || [null, 'foret'])[1];
  const cases = casesModele('2', 'portrait');
  const [c1, c2] = cases;
  const ch = Math.round(c1.h * 0.62), cw = Math.round(ch * 100 / 160);
  const px = Math.round(c1.x + c1.w * 0.3 - cw / 2), py = Math.round(c1.y + c1.h - ch - 4);
  const bonjour = `Bonjour ! Je m'appelle ${nom}.${f.veut ? ` Mon rêve : ${f.veut}.` : ''}`;
  const debut = (f.debut || '').trim();
  const elements = [
    { id: 'f1', type: 'fond', case: c1.id, decor },
    { id: 'p1', type: 'personnage', case: c1.id, x: px, y: py, w: cw, h: ch, persoId: 'heros' },
    { id: 'b1', type: 'bulle', forme: 'parole', x: Math.round(c1.x + c1.w * 0.52), y: Math.round(c1.y + 8), w: Math.round(c1.w * 0.42), h: 34, texte: bonjour.slice(0, 160), queue: { x: px + cw - 4, y: py + Math.round(ch * 0.22) }, police: 5 },
    { id: 'f2', type: 'fond', case: c2.id, decor },
    { id: 'r2', type: 'recitatif', case: c2.id, x: c2.x + 3, y: c2.y + 3, w: c2.w - 6, h: 16, texte: debut ? (/^un jour/i.test(debut) ? debut : `Un jour, ${debut}`).slice(0, 200) : 'Un jour…', police: 5 },
  ];
  return { format: 'exploratheque-bd', version: 1, id: `bd-perso-${Date.now().toString(36)}`, titre: `${nom} entre en scène`, auteur: '', source: 'fiche-personnage',
    personnages: [{ ...ficheVersPersoBD(f), id: 'heros' }], pages: [{ id: 'pg1', orientation: 'portrait', cases, elements }] };
}

function monter(zone, livre) {
  const app = { fiches: lireFiches().map(completerFiche), courante: livre.lire('courante', null), section: 'qui' };
  const barre = el('div', { class: 'hs-barre' });
  const onglets = el('div', { class: 'hs-onglets cp-onglets' });
  const editeur = el('div', { class: 'cp-editeur' });
  const apercu = el('div', { class: 'cp-apercu', title: 'La feuille A4 telle qu\'elle sera imprimée' });
  zone.append(el('div', { class: 'cp-fabrique' }, barre, el('div', { class: 'cp-fabrique-corps' }, el('div', { class: 'cp-fabrique-edit' }, onglets, editeur), el('div', { class: 'cp-fabrique-apercu' }, el('div', { class: 'hs-etiquette' }, '🖨️ Ta feuille A4'), apercu))));

  const fiche = () => app.fiches.find((f) => f.id === app.courante) || null;
  const numero = (f) => app.fiches.filter((x) => !x.exemple).indexOf(f) + 1 || '';
  let attente = null;
  const sauver = () => { garderFiches(app.fiches); };
  const majApercu = () => {
    const f = fiche();
    apercu.innerHTML = f ? `${SYMBOLES_FEUILLE}<div class="cp-apercu-page">${feuilleHTML(f, { numero: numero(f) })}</div>` : '<p class="hs-vide">Choisis ou crée une fiche.</p>';
    ajusterApercu();
  };
  const ajusterApercu = () => {
    const page = apercu.querySelector('.cp-apercu-page');
    if (!page) return;
    ajusterFeuille(page);
    const k = apercu.clientWidth / page.firstElementChild.offsetWidth;
    page.style.transform = `scale(${k})`;
    apercu.style.height = `${page.firstElementChild.offsetHeight * k}px`;
  };
  window.addEventListener('resize', ajusterApercu);
  const maj = () => { sauver(); clearTimeout(attente); attente = setTimeout(majApercu, 120); dessinerBarre(); livre.signaler('fiche', fiche()); };

  function dessinerBarre() {
    const f = fiche();
    barre.replaceChildren(
      ...app.fiches.map((x) => el('button', { type: 'button', class: x.id === app.courante ? 'actif' : '', 'data-fiche': x.id, onclick: () => app.choisir(x.id) }, x.exemple ? `📘 ${x.nom || 'exemple'}` : (x.nom || 'sans nom'))),
      el('button', { type: 'button', class: 'vert', 'data-role': 'nouvelle', onclick: () => app.nouvelle() }, '➕ Nouvelle fiche'),
      f ? el('button', { type: 'button', 'data-role': 'imprimer', onclick: () => app.imprimer() }, '🖨️ Imprimer') : '',
      f ? el('button', { type: 'button', 'data-role': 'vers-bd', onclick: () => app.versBD() }, '🎨 Dans l\'atelier BD') : '',
      f ? el('button', { type: 'button', class: 'petit', 'data-role': 'effacer', onclick: () => app.effacer() }, '🗑️ Effacer') : '');
  }

  const champTexte = (f, cle) => {
    const c = CHAMPS[cle];
    const long = cle === 'debut';
    const champ = el(long ? 'textarea' : 'input', { type: long ? null : 'text', maxlength: long ? '200' : '60', rows: long ? '3' : null, 'data-cle': cle, placeholder: 'écris ici, ou touche une idée',
      oninput: () => { f[cle] = champ.value; maj(); } });
    champ.value = f[cle] || '';
    return el('div', { class: 'hs-champ' }, el('label', {}, LIBELLES[cle] || c.label, champ),
      el('div', { class: 'hs-idees' }, ...c.idees.slice(0, 5).map((i) => el('button', { type: 'button', class: 'petit', onclick: () => { if (!peutRemplacer(champ.value, c.idees)) return; champ.value = i; f[cle] = i; maj(); } }, i))));
  };

  function dessinerEditeur() {
    const f = fiche();
    onglets.replaceChildren(...SECTIONS.map((s) => el('button', { type: 'button', class: s.id === app.section ? 'actif' : '', 'data-section': s.id, onclick: () => app.montrer(s.id) }, s.titre)));
    editeur.replaceChildren();
    if (!f) { editeur.append(el('p', { class: 'hs-vide' }, 'Appuie sur ', el('b', {}, '➕ Nouvelle fiche'), ' pour commencer.')); return; }
    const s = SECTIONS.find((x) => x.id === app.section) || SECTIONS[0];
    const contenu = [];
    if (s.id === 'qui') {
      contenu.push(champTexte(f, 'nom'), champTexte(f, 'age'), champTexte(f, 'habite'),
        el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, 'C\'est :'), rangeeChoix(SORTES, f.sorte, (v) => { f.sorte = v; maj(); dessinerEditeur(); }, { classe: 'cp-sortes' })));
      if (f.sorte === 'autre') contenu.push(champTexte(f, 'sorteAutre'));
    }
    if (s.id === 'allure') {
      const morceau = (titre, cle, choix, couleurs) => el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, titre),
        rangeeChoix(choix, f.perso[cle], (v) => { f.perso[cle] = v; maj(); vue.innerHTML = dessinerPerso(f.perso); if (cle === 'espece') dessinerEditeur(); }, { couleurs }));
      const vue = el('div', { class: 'hs-perso-petit', html: dessinerPerso(f.perso) });
      contenu.push(el('details', { class: 'hs-apparence cp-morceaux' }, el('summary', {}, '🎨 Son personnage en morceaux (pour la BD)'), vue,
        morceau('Espèce', 'espece', MORCEAUX.espece), morceau('Couleur de peau ou de poil', 'peau', MORCEAUX.peau, true),
        f.perso.espece === 'enfant' ? morceau('Cheveux', 'cheveux', MORCEAUX.cheveux) : null,
        f.perso.espece === 'enfant' || f.perso.espece === 'dragon' ? morceau(f.perso.espece === 'dragon' ? 'Couleur des ailes' : 'Couleur des cheveux', 'couleurCheveux', MORCEAUX.couleurCheveux, true) : null,
        morceau('Habit', 'habit', MORCEAUX.habit, true), morceau('Accessoire', 'accessoire', MORCEAUX.accessoire), morceau('Expression', 'expression', MORCEAUX.expression)));
      for (const cle of s.champs) contenu.push(champTexte(f, cle));
    }
    if (s.id === 'caractere') {
      const dit = el('p', { class: 'hs-dit' }, `Coche 3 mots (${f.caractere.length} sur 3).`);
      const grille = el('div', { class: 'hs-choix cp-caracteres' }, ...CARACTERES.map((m) => el('button', { type: 'button', class: f.caractere.includes(m) ? 'actif' : '', 'aria-pressed': f.caractere.includes(m) ? 'true' : 'false', 'data-mot': m, onclick: (e) => {
        const b = e.currentTarget;
        if (f.caractere.includes(m)) f.caractere = f.caractere.filter((x) => x !== m);
        else if (f.caractere.length >= 3) { dit.textContent = 'Trois mots suffisent : décoches-en un pour en choisir un autre.'; return; }
        else f.caractere.push(m);
        b.classList.toggle('actif', f.caractere.includes(m)); b.setAttribute('aria-pressed', f.caractere.includes(m) ? 'true' : 'false');
        dit.textContent = `Coche 3 mots (${f.caractere.length} sur 3).`;
        maj();
      } }, m)));
      contenu.push(el('div', { class: 'hs-etiquette' }, 'Son caractère'), grille, dit, champTexte(f, 'caractereAutre'), ...s.champs.map((c) => champTexte(f, c)));
    }
    if (['fond', 'proches', 'aventure'].includes(s.id)) for (const cle of s.champs) contenu.push(champTexte(f, cle));
    if (s.id === 'dessin') contenu.push(app.toile(f));
    editeur.append(el('div', { class: 'cp-section', 'data-section': s.id }, ...contenu));
  }

  // ---------- La toile à dessin (gardée en image PNG dans la fiche) ----------
  app.toile = (f) => {
    const L = 672, H = 300;
    const canvas = el('canvas', { width: String(L), height: String(H), class: 'cp-toile', 'aria-label': 'dessine ton personnage ici' });
    const ctx = canvas.getContext('2d');
    const fond = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, L, H); };
    fond();
    if (f.dessin) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, L, H); img.src = f.dessin; }
    const outil = { couleur: '#2b2620', epaisseur: 5 };
    let trace = null;
    const point = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * L / r.width, (e.clientY - r.top) * H / r.height]; };
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); trace = point(e); ctx.beginPath(); ctx.arc(trace[0], trace[1], outil.epaisseur / 2, 0, 7); ctx.fillStyle = outil.couleur; ctx.fill(); e.preventDefault(); });
    canvas.addEventListener('pointermove', (e) => {
      if (!trace) return;
      const p = point(e);
      ctx.strokeStyle = outil.couleur; ctx.lineWidth = outil.epaisseur; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(trace[0], trace[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); trace = p;
    });
    const finir = () => { if (!trace) return; trace = null; garderDessin(); };
    canvas.addEventListener('pointerup', finir); canvas.addEventListener('pointercancel', finir);
    const garderDessin = () => { try { f.dessin = canvas.toDataURL('image/png'); maj(); livre.signaler('dessin', true); } catch (err) { console.warn('dessin non gardé', err); } };
    const couleurs = rangeeChoix(['#2b2620', '#c0392b', '#2f6db5', '#2e8b57', '#d07a00', '#e8c25a', '#7d4fb3', '#8a5a33'], outil.couleur, (v) => { outil.couleur = v; outil.epaisseur = Math.min(outil.epaisseur, 12); }, { couleurs: true });
    const epaisseurs = rangeeChoix([['3', '✏️ Fin'], ['7', '🖍️ Moyen'], ['14', '🖌️ Gros'], ['gomme', '🧽 Gomme']], '7', (v) => { if (v === 'gomme') { outil.couleur = '#fff'; outil.epaisseur = 26; } else outil.epaisseur = Number(v); });
    outil.epaisseur = 7;
    const depart = el('button', { type: 'button', 'data-role': 'depart-morceaux', onclick: () => {
      const img = new Image();
      img.onload = () => { const h = H - 20, w = h * 200 / 240; ctx.drawImage(img, (L - w) / 2, 10, w, h); garderDessin(); };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(dessinerPerso(f.perso))}`;
    } }, '🧩 Poser mon personnage en morceaux');
    const vider = el('button', { type: 'button', 'data-role': 'vider', onclick: () => { if (!confirm('Effacer tout le dessin ?')) return; fond(); f.dessin = ''; maj(); } }, '🗑️ Tout effacer');
    return el('div', { class: 'cp-dessin' }, el('p', { class: 'hs-dit' }, 'Dessine avec le doigt ou la souris. Ce dessin ira dans le cadre de ta feuille.'), canvas,
      el('div', { class: 'hs-etiquette' }, 'Couleur'), couleurs, el('div', { class: 'hs-etiquette' }, 'Pinceau'), epaisseurs, el('div', { class: 'cp-centre' }, depart, vider));
  };

  // ---------- Actions ----------
  Object.assign(app, {
    fiche,
    choisir(id) { app.courante = id; livre.garder('courante', id); dessinerBarre(); dessinerEditeur(); majApercu(); },
    montrer(section) { app.section = section; dessinerEditeur(); if (window.matchMedia('(max-width: 900px)').matches) editeur.scrollIntoView?.({ block: 'nearest' }); },
    nouvelle(modele) {
      const f = completerFiche(nouvelleFiche());
      if (modele) Object.assign(f, JSON.parse(JSON.stringify(modele)));
      app.fiches.push(f); sauver(); app.section = 'qui'; app.choisir(f.id); livre.signaler('nouvelle', f); return f;
    },
    exemple() { const f = app.fiches.find((x) => x.exemple && x.nom === EXEMPLE.nom); if (f) app.choisir(f.id); else app.nouvelle(EXEMPLE); return fiche(); },
    effacer() {
      const f = fiche(); if (!f) return;
      if (!confirm(`Effacer la fiche « ${f.nom || 'sans nom'} » ?`)) return;
      app.fiches = app.fiches.filter((x) => x !== f); sauver(); app.choisir(app.fiches.length ? app.fiches[app.fiches.length - 1].id : null);
    },
    imprimer() { const f = fiche(); if (!f) return; imprimerFeuille(f, { numero: numero(f) }); livre.signaler('imprime'); },
    async versBD() {
      const f = fiche(); if (!f) return null;
      const doc = bdDuPersonnage(f);
      const pb = validerDocument(doc);
      if (pb.length) console.warn('BD du personnage :', pb);
      livre.reussir('bd');
      const adresse = await adresseDocument(doc);
      location.href = adresse;
      return adresse;
    },
  });
  const choisie = app.fiches.find((x) => x.id === app.courante) || app.fiches.filter((x) => !x.exemple).pop() || app.fiches[app.fiches.length - 1];
  app.choisir(choisie ? choisie.id : null);
  return app;
}

const section = (id) => (app) => { if (!app.fiche()) app.nouvelle(); app.montrer(id); };

export default avecLisMoi({
  titre: 'Fabrique ton personnage',
  // sur téléphone, si la fabrique ne tient pas : les fiches, la fiche à remplir, la feuille A4 (commun/telephone.js)
  telephonePanneaux: [
    { nom: '📁 Fiches', el: '.cp-fabrique > .hs-barre' },
    { nom: '✏️ Remplir', el: '.cp-fabrique-corps > .cp-fabrique-edit' },
    { nom: '🖨️ Feuille A4', el: '.cp-fabrique-corps > .cp-fabrique-apercu' },
  ],
  telephonePanneauxSiBesoin: true,
  sousTitre: 'la fiche complète, à imprimer et à mettre en BD',
  appliLarge: true,
  // 💾 Mes projets (commun/projets.js) : un projet = un jeu de fiches personnage. Les autres livres (héros, mythes, BD…)
  // lisent et écrivent la même clé : elle porte toujours le projet ouvert (miroir), et ce qu'ils y ajoutent y est repris.
  projets: { atelier: 'creer-personnages', titre: '🧑‍🎨 Fabrique ton personnage', icone: '🧑‍🎨', cles: ['courante'], brutes: ['exploratheque.creer.histoire.fiches'], miroir: true },
  monter,
  pages: [
    {
      chapitre: 'Commencer', titre: 'Ta fiche personnage',
      texte: `<p>Ici, tu remplis la <b>fiche complète</b> de ton personnage, la même que la feuille « Mon personnage » à imprimer.</p>
        <p>C'est la même fiche que dans <a href="livre.html?l=creer/histoire-heros">Le héros et ce qu'il veut</a> : ce que tu y as déjà écrit est là. Choisis une fiche en haut, ou fais-en une nouvelle.</p>
        <p>Tout reste <b>sur cet appareil</b>. Tu peux laisser des cases vides : elles garderont leurs lignes pour écrire à la main.</p>
        <button class="montre" data-action="exemple">Montre-moi une fiche remplie</button>
        <button class="montre" data-action="nouvelle">➕ Nouvelle fiche</button>`,
      actions: { exemple(app, livre) { app.exemple(); livre.dire('Voici <b>Pistache</b>, inventée pour ce livre. Regarde la feuille A4 à droite (ou en dessous).', 'bon'); }, nouvelle(app, livre) { app.nouvelle(); livre.dire('Une fiche toute neuve ! Commence par son nom.', 'bon'); } },
    },
    {
      chapitre: 'Remplir', titre: 'Qui est-ce ?',
      texte: `<p>Son <b>nom</b> (ou son surnom), son <b>âge</b>, <b>où il vit</b>, et ce qu'il est : un humain, un animal, un robot, une créature… ou autre chose !</p>
        <p>Un nom bien choisi dit déjà quelque chose : « Pistache » sonne doux et rigolo, « Capitaine Tonnerre » sonne fort.</p>`,
      entree: section('qui'),
    },
    {
      chapitre: 'Remplir', titre: 'Son allure',
      texte: `<p>Sa <b>taille</b>, ses <b>yeux</b>, ses <b>cheveux ou poils</b>, ses <b>vêtements</b>, et surtout un <b>signe particulier</b> : ce petit détail qu'on remarque tout de suite (une oreille pliée, une tache en étoile…).</p>
        <p>Et son <b>objet fétiche</b> : celui qu'il garde toujours sur lui, comme un porte-bonheur.</p>
        <p>Rappelle-toi le <a href="livre.html?l=creer/perso-silhouette">test de la silhouette</a> : le reconnaîtrait-on en noir ?</p>`,
      entree: section('allure'),
    },
    {
      chapitre: 'Remplir', titre: 'Son caractère',
      texte: `<p>Choisis <b>trois mots</b> qui le décrivent le mieux. Pas plus : trois, c'est assez pour qu'on s'en souvienne.</p>
        <p>Puis ce qu'il <b>aime</b> et ce qu'il <b>n'aime pas</b>. Les petites manies rendent un personnage vivant !</p>`,
      entree: section('caractere'),
    },
    {
      chapitre: 'Remplir', titre: 'Au fond de lui',
      texte: `<p>Son <b>rêve</b> (ce qu'il veut le plus), ce qui lui fait <b>peur</b>, son <b>talent</b> (ou un pouvoir !) et son <b>défaut</b>.</p>
        <p>Le rêve fait avancer l'histoire ; la peur et le défaut la rendent difficile ; le talent l'aide à s'en sortir. Voir <a href="livre.html?l=creer/perso-arc">Ce qu'il veut, ce qui l'en empêche</a>.</p>
        ${JAMAIS_OBLIGE}`,
      entree: section('fond'),
    },
    {
      chapitre: 'Remplir', titre: 'Ses amis et son rival',
      texte: `<p>Qui l'accompagne ? Et qui veut la même chose que lui ?</p>
        <p>Un ami <b>différent</b> de lui fait un beau duo ; un rival n'est pas forcément méchant. Voir <a href="livre.html?l=creer/perso-duo">Les amis, le duo et le rival</a>.</p>`,
      entree: section('proches'),
    },
    {
      chapitre: 'Remplir', titre: 'Le début de son aventure',
      texte: `<p>« Un jour… » : qu'est-ce qui arrive et change tout ? Une lettre, une porte, une rencontre, une disparition…</p>
        <p>Une ou deux phrases suffisent. C'est la première case de ta future BD !</p>`,
      entree: section('aventure'),
    },
    {
      chapitre: 'Remplir', titre: 'Son dessin',
      texte: `<p>Dessine ton personnage avec le doigt ou la souris. Le dessin ira dans le grand cadre de la feuille.</p>
        <p>Tu peux partir de ton <b>personnage en morceaux</b> (bouton 🧩) et lui ajouter des détails.</p>
        <p>Tu préfères dessiner au crayon sur papier ? Laisse vide : le cadre restera blanc sur la feuille imprimée.</p>
        <p>📄 Et pour raconter son histoire en 6 cases dessinées : <a href="rayons/creer/personnage/fiche-aventure.html" target="_blank" rel="noopener">la feuille « L'aventure de mon personnage » à imprimer</a>.</p>`,
      entree: section('dessin'),
    },
    {
      chapitre: 'Imprimer', titre: 'Imprimer et mettre en BD',
      texte: `<p><b>🖨️ Imprimer</b> : ta fiche sort sur <b>une feuille A4</b>, avec tes réponses écrites sur les lignes. Les cases vides gardent leurs lignes pour écrire à la main.</p>
        <p><b>🎨 Dans l'atelier BD</b> : ton personnage entre en scène dans une nouvelle BD, avec son décor, une bulle pour se présenter et le début de son aventure. À toi de continuer !</p>
        <button class="montre" data-action="imprimer">🖨️ Imprimer ma fiche</button>
        <button class="montre" data-action="bd">🎨 L'envoyer dans l'atelier BD</button>`,
      entree(app) { if (!app.fiche()) app.exemple(); app.montrer('qui'); }, // l'onglet ouvert à la page d'avant (✏️ dessin…) se referme
      actions: { imprimer(app) { app.imprimer(); }, bd(app) { app.versBD(); } },
    },
  ],
});
