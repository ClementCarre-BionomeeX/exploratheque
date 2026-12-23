// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Qui es-tu, petite bête ? » : suivre une clé de détermination, puis fabriquer la sienne (activité « fabriquer »).
import { el, auHasard, nombre } from '../../../commun/outils.js';
import { F, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { arbreDuLivre, suivre, feuille, feuilles, couper, finie, verifier, nbQuestions, profondeur, profondeurMin, dessinerArbre, COURT, estFeuille } from '../insectes/arbre.js';
import { hypothese, placerHypothese } from '../../../commun/hypothese.js';
import { attend } from '../insectes/hypotheses-ins.js';

const C = await (await fetch(new URL('../insectes/donnees/cle.json', import.meta.url))).json();
const GRANDE = arbreDuLivre(C);
const MYSTERES = Object.keys(C.animaux);
const nomGroupe = (g) => C.groupes[g].nom;
const especes = (g) => (C.groupes[g].especes ? ` — environ ${n(C.groupes[g].especes, 0)} espèces ${src(C.groupes[g].especes)}` : '');

function monter(zone) {
  const app = appliSimple(zone, 'appli-cle');
  app.arbreSvg = svg('svg', { class: 'arbre-ins', role: 'img', 'aria-label': 'clé de détermination dessinée en arbre' });
  app.dessin = el('div', { class: 'arbre-defile' }, app.arbreSvg);
  return app;
}

/** Dessine la grande clé du livre ; chemin = nœuds traversés */
function grandeCle(app, { depuis = GRANDE, chemin = [], ici = null, images = true } = {}) {
  dessinerArbre(app.arbreSvg, depuis, {
    etiquette: (x) => COURT[x.question], feuilleTexte: (x) => nomGroupe(x.groupe), chemin: new Set(chemin), ici,
    photos: (x) => (images ? Object.keys(C.animaux).filter((a) => C.animaux[a].groupe === x.groupe).slice(0, 2) : []),
  });
}

/** Les groupes au bout des branches d'une clé, dans l'ordre du dessin */
const groupesDe = (n) => (n.question ? [...groupesDe(n.oui), ...groupesDe(n.non)] : [n.groupe]);
/** Quatre groupes à proposer pour la bête : le sien et trois autres, toujours les mêmes pour une bête donnée */
export function groupesProposes(depuis, id) {
  const tous = groupesDe(depuis), vrai = C.animaux[id].groupe;
  const autres = tous.filter((g) => g !== vrai);
  let d = 0; for (const c of id) d = (d * 31 + c.charCodeAt(0)) % 9973;
  const pris = new Set([vrai]);
  for (let i = 0; pris.size < Math.min(4, tous.length); i++) pris.add(autres[(d + i * 3) % autres.length]);
  return tous.filter((g) => pris.has(g));
}

// ---------- Suivre la clé avec une bête mystère ----------
function mystere(app, livre, { depuis = GRANDE, choix = MYSTERES } = {}) {
  const id = auHasard(choix.filter((a) => a !== app.derniere)); app.derniere = id;
  const bete = C.animaux[id];
  let ici = depuis; const chemin = [depuis]; const reponses = {};
  app.vider(); app.titre('Qui es-tu, petite bête ?');
  const zoneQ = el('div', { class: 'question-ins' });
  const haut = el('div', { class: 'duo-ins' }, photo(id, 'La bête mystère'), zoneQ);
  app.corps.append(haut, app.dessin, el('div', { class: 'rangee' }, el('button', { onclick: () => mystere(app, livre, { depuis, choix }) }, '🔄 Une autre bête')));
  // Hypothèse d'abord : l'enfant dit à quel groupe il pense, puis la clé vérifie (une seule réponse par bête)
  let finChemin = null, arrivee = null;
  const h = hypothese({
    livre, id: `mystere-${id}`, compact: true, memoire: false,
    question: 'Regarde bien la photo. <b>Ton hypothèse</b> : dans quel groupe est cette bête ? Ensuite, la clé va vérifier.',
    choix: groupesProposes(depuis, id).map((g) => ({ v: g, t: nomGroupe(g) })),
    reponse: bete.groupe, motResultat: 'La clé dit',
    reveler: () => new Promise((ok) => { finChemin = ok; poser(); }),
    comparer: (pari, vrai, { defaut }) => {
      const chemin = arrivee === vrai ? '' : ` Attention : ton chemin dans la clé est arrivé aux <b>${nomGroupe(arrivee)}</b> ; une réponse ne collait pas à la photo (voir le message).`;
      if (pari === vrai) return `Ton hypothèse : <b>${nomGroupe(pari)}</b>. ${arrivee === vrai ? 'La clé le confirme, question après question !' : 'C\'était bien ça.'}${chemin}`;
      return `${defaut.replace(/Une surprise.*$/, '')}Regarde sur l'arbre la question qui sépare ces deux groupes : c'est l'indice qui contredisait ton hypothèse.${chemin}`;
    },
  });
  const zoneH = el('div', {}, h.el);
  haut.after(zoneH);
  const poser = () => {
    if (attend(h)) { grandeCle(app, { depuis, images: false }); zoneQ.innerHTML = '<div class="q">D\'abord ton hypothèse (sous la photo).</div><div class="aide">Puis réponds aux questions de la clé en regardant la photo : le chemin s\'allume sur l\'arbre.</div>'; return; }
    grandeCle(app, { depuis, chemin, ici, images: false }); // pas de photos au bout des branches : ce serait trop facile
    if (!ici.question) {
      const juste = ici.groupe === bete.groupe;
      zoneQ.innerHTML = `<div class="q">Tu es arrivé à : <b>${nomGroupe(ici.groupe)}</b></div><div>${C.groupes[ici.groupe].savant}${especes(ici.groupe)}</div><div class="aide">${C.groupes[ici.groupe].texte}</div>`;
      if (juste) {
        livre.dire(`Bravo ! C'était bien ${bete.nom}${bete.latin ? ` (<i>${bete.latin}</i>)` : ''}. Tu l'as reconnu${['une'].includes(bete.nom.split(' ')[0]) ? 'e' : ''} en ${chemin.length - 1} questions.`, 'bon');
        livre.reussir(`cle-${id}`);
        livre.signaler('trouve', { id });
      } else {
        // retrouver la première question où la réponse ne correspond pas à la vraie bête
        const faute = chemin.find((x) => x.question && reponses[x.question] !== bete.r[x.question]);
        livre.dire(`Hmm… c'était ${bete.nom}, qui fait partie des <b>${nomGroupe(bete.groupe)}</b>. ${faute ? `Regarde encore la photo pour la question « ${COURT[faute.question]} » : la bonne réponse était <b>${bete.r[faute.question] ? 'oui' : 'non'}</b>.` : ''}`, 'attention');
      }
      arrivee = ici.groupe;
      if (finChemin) { finChemin(); finChemin = null; }
      return;
    }
    const q = C.questions[ici.question];
    zoneQ.replaceChildren(el('div', { class: 'q', html: q.q }),
      el('div', { class: 'rangee' },
        el('button', { class: 'vert', onclick: () => repondre(true) }, 'Oui'),
        el('button', { onclick: () => repondre(false) }, 'Non')),
      el('div', { class: 'aide', html: q.aide }));
  };
  const repondre = (r) => { reponses[ici.question] = r; ici = r ? ici.oui : ici.non; chemin.push(ici); livre.taire(); poser(); };
  poser();
}

// ---------- Fabriquer sa clé ----------
function atelier(app, livre, k, h = null) {
  const defi = C.defis[k];
  const cleGarde = `cle-defi-${k}`;
  // hypothèse d'abord : tant qu'elle n'est pas verrouillée, la clé repart de zéro et ne se construit pas
  let racine = (!attend(h) && livre.lire(cleGarde, null)) || feuille(defi.animaux);
  let choisie = null; const historique = [];
  app.vider(); app.titre(`${defi.titre} : fabrique ta clé`);
  const zoneQ = el('div', { class: 'question-ins' });
  const barre = el('div', { class: 'rangee' });
  app.corps.append(app.dessin, zoneQ, barre);
  const garder = () => livre.garder(cleGarde, JSON.parse(JSON.stringify(racine, (c, x) => (c.startsWith('_') ? undefined : x))));
  const etat = () => {
    const nq = nbQuestions(racine), p = profondeur(racine);
    const ok = finie(racine);
    app.info(`<span class="pastille-ins">${nq} question${nq > 1 ? 's' : ''}</span><span class="pastille-ins">au pire ${p} question${p > 1 ? 's' : ''} à poser</span>`
      + `<span class="pastille-ins ${ok ? 'bon' : 'attention'}">${ok ? 'chaque bête est seule dans sa case' : `${feuilles(racine).filter((f) => f.animaux.length > 1).length} case(s) encore à partager`}</span>`);
    return ok;
  };
  const dessiner = () => {
    // retrouver la feuille choisie (les objets peuvent avoir été recréés)
    dessinerArbre(app.arbreSvg, racine, {
      etiquette: (x) => COURT[x.question], photos: (x) => x.animaux,
      feuilleTexte: (x) => (x.animaux.length === 1 ? C.animaux[x.animaux[0]].nom.replace(/^(un|une) /, '') : `${x.animaux.length} bêtes : touche-moi`),
      choisie, clic: (f) => { if (f.animaux.length > 1 && !attend(h)) { choisie = f; dessiner(); questions(); } },
    });
    const fini = etat();
    if (fini) {
      const pb = verifier(C, racine, defi.animaux);
      const k2 = defi.animaux.length;
      if (!pb.length) {
        zoneQ.innerHTML = `<div class="q">✔ Ta clé marche !</div><div>Chaque bête arrive seule au bout de son chemin, et chaque question sépare vraiment.</div>`;
        livre.dire(`Bravo, ta clé marche ! Tu as posé <b>${nbQuestions(racine)} questions</b> pour ${k2} bêtes. Au pire, il faut poser <b>${profondeur(racine)}</b> questions pour reconnaître une bête ; le minimum possible serait ${profondeurMin(k2)}.`, 'bon');
        livre.reussir(`fabrique-${k}`);
        livre.signaler('finie', { k, nq: nbQuestions(racine), p: profondeur(racine) });
        if (app.quandFinie) { app.quandFinie({ nq: nbQuestions(racine), p: profondeur(racine) }); app.quandFinie = null; }
      }
    } else if (attend(h)) {
      zoneQ.innerHTML = '<div class="q">🔬 D\'abord ton hypothèse (dans le texte, à gauche).</div><div class="aide">Puis tu construiras ta clé pour la vérifier.</div>';
    } else if (!choisie) {
      zoneQ.innerHTML = '<div class="q">Touche une case orange qui contient plusieurs bêtes.</div><div class="aide">Puis choisis une question qui les sépare en deux groupes : les « oui » et les « non ».</div>';
    }
  };
  const questions = () => {
    if (!choisie || attend(h)) return;
    const noms = choisie.animaux.map((a) => C.animaux[a].nom).join(', ');
    zoneQ.replaceChildren(el('div', { class: 'q', html: `Quelle question pour séparer : <b>${noms}</b> ?` }),
      el('div', { class: 'choix-questions' }, ...Object.keys(C.questions).map((q) =>
        el('button', { class: 'petit', onclick: () => essayer(q), html: C.questions[q].q }))));
  };
  const essayer = (q) => {
    const r = couper(C, choisie, q);
    if (!r.ok) {
      if (r.raison === 'inconnu') livre.dire(`Nos sources ne disent pas clairement si ${r.inconnus.map((a) => C.animaux[a].nom).join(' et ')} a cette caractéristique. Choisis une autre question.`, 'attention');
      else livre.dire(`Cette question ne sépare rien : pour toutes ces bêtes, la réponse est <b>${r.raison === 'tous-oui' ? 'oui' : 'non'}</b>. Une bonne question doit faire deux groupes.`, 'attention');
      return;
    }
    livre.taire();
    historique.push(JSON.stringify(racine, (c, x) => (c.startsWith('_') ? undefined : x)));
    choisie.question = q; choisie.oui = feuille(r.oui); choisie.non = feuille(r.non); delete choisie.animaux;
    choisie = feuilles(racine).find((f) => f.animaux.length > 1) || null;
    garder(); dessiner(); questions();
  };
  barre.append(
    el('button', { onclick: () => { if (historique.length) { racine = JSON.parse(historique.pop()); choisie = null; garder(); dessiner(); } } }, '↶ Annuler'),
    el('button', { onclick: () => { racine = feuille(defi.animaux); choisie = racine; historique.length = 0; garder(); livre.taire(); dessiner(); questions(); } }, '↺ Recommencer'));
  if (racine.animaux) choisie = racine;
  dessiner(); questions();
  app.cle = { racine: () => racine, defi };
  app.debloquer = () => { if (racine.animaux) choisie = racine; dessiner(); questions(); };
}

/** Les hypothèses des trois défis : on prévoit, puis la clé construite vérifie */
const HYP_DEFIS = [
  {
    id: 'defi1', question: 'Pour séparer ces 4 bêtes, combien de questions y aura-t-il <b>en tout</b> dans ta clé ?',
    rappel: ['Au début, les 4 bêtes sont dans une seule case.', 'Chaque question coupe une case en deux : 1 case → 2 cases → 3 cases…', 'À la fin, chaque bête est seule dans sa case.'],
    nombre: { min: 1, max: 10, pas: 1, depart: 5, unite: 'questions' }, tolerance: 0, reponse: 3,
    pourquoi: [
      { v: 'cases', t: 'Chaque question ajoute une case : pour 4 cases, 3 questions', juste: true },
      { v: 'deux', t: '2 questions, car 2 × 2 = 4', retour: '2 questions suffisent sur un chemin (au pire), mais l\'arbre entier en contient plus : chaque question n\'ajoute qu\'une seule case.' },
    ],
  },
  {
    id: 'defi2', question: 'Avec les questions de l\'appli, peut-on faire une clé où l\'on pose <b>au pire 3 questions</b> pour ces 6 coléoptères ?',
    rappel: ['3 questions qui coupent chaque fois en deux moitiés : 2 × 2 × 2 = 8 cases, assez pour 6 bêtes.', 'Pour ça, la première question devrait couper les 6 en deux groupes de 3.'],
    choix: [{ v: 'oui', t: 'Oui, en coupant bien en deux', icone: '✂️' }, { v: 'non', t: 'Non, pas avec ces questions', icone: '🚫' }],
    reponse: 'non', motResultat: 'Les questions de l\'appli montrent',
    pourquoi: [
      { v: 'familles', t: 'Chaque question parle d\'une seule famille (lamelles, museau, mandibules…)', juste: true },
      { v: 'calcul', t: '2 × 2 × 2 = 8, c\'est plus que 6', retour: 'Le calcul dit que c\'est possible en théorie ; encore faut-il des questions qui coupent en deux moitiés.' },
    ],
  },
  {
    id: 'defi3', question: 'Pour séparer ces 8 bêtes, combien de questions y aura-t-il <b>en tout</b> dans ta clé ?',
    rappel: ['Chaque question coupe une case en deux.', 'Au défi 1, tu as séparé 4 bêtes.'],
    nombre: { min: 1, max: 16, pas: 1, depart: 4, unite: 'questions' }, tolerance: 0, reponse: 7,
    pourquoi: [
      { v: 'cases', t: '8 bêtes = 8 cases : 7 questions, quoi que je fasse', juste: true },
      { v: 'trois', t: '3 questions, car 2 × 2 × 2 = 8', retour: '3, c\'est la longueur d\'un chemin dans une clé parfaite. L\'arbre entier contient une question par embranchement : 7.' },
    ],
  },
];
function pageDefi(app, livre, k) {
  const o = HYP_DEFIS[k];
  app.quandFinie = null; app.debloquer = null; // rien de la page d'avant
  const h = placerHypothese(livre, {
    ...o, rejouer: false, // une clé par défi : on vérifie sur la clé construite
    reveler: (pari, { restaure }) => (restaure ? undefined : new Promise((ok) => { app.quandFinie = ok; if (app.debloquer) app.debloquer(); })),
    comparer: (pari, vrai, { defaut }) => {
      if (k === 1) return `${defaut} Chaque question ne met qu'une seule famille du côté « oui » : impossible de couper en deux moitiés.`;
      const r = app.cle && app.cle.racine();
      return `${defaut}${r && finie(r) ? ` Ta clé : ${nbQuestions(r)} questions dans l'arbre, pour ${C.defis[k].animaux.length} bêtes. Chaque question a ajouté une case.` : ''}`;
    },
  });
  atelier(app, livre, k, h);
}

/** Essayer la clé fabriquée : une bête au hasard, on suit les questions de l'enfant */
function essayerSaCle(app, livre) {
  let k = 2; while (k >= 0 && !(livre.lire(`cle-defi-${k}`, null) && finie(livre.lire(`cle-defi-${k}`)))) k--;
  app.vider(); app.titre('Essaie ta clé');
  if (k < 0) { app.corps.append(el('p', {}, 'Fabrique d\'abord une clé (page précédente), puis reviens ici.')); return; }
  const racine = livre.lire(`cle-defi-${k}`);
  const id = auHasard(C.defis[k].animaux);
  let ici = racine; const chemin = [racine];
  const zoneQ = el('div', { class: 'question-ins' });
  app.corps.append(el('div', { class: 'duo-ins' }, photo(id, 'Qui est-ce ?'), zoneQ), app.dessin,
    el('button', { onclick: () => essayerSaCle(app, livre) }, '🔄 Une autre bête'));
  const poser = () => {
    dessinerArbre(app.arbreSvg, racine, { etiquette: (x) => COURT[x.question], photos: () => [], feuilleTexte: (x) => (chemin.includes(x) ? C.animaux[x.animaux[0]].nom.replace(/^(un|une) /, '') : '?'), chemin: new Set(chemin), ici });
    if (estFeuille(ici)) {
      const ok = ici.animaux[0] === id;
      zoneQ.innerHTML = `<div class="q">Ta clé dit : <b>${C.animaux[ici.animaux[0]].nom}</b></div>`;
      livre.dire(ok ? 'Ta clé a reconnu la bête !' : `Ce n'était pas ça : c'était ${C.animaux[id].nom}. Une de tes réponses ne correspondait pas à la photo.`, ok ? 'bon' : 'attention');
      if (ok) livre.signaler('reconnue');
      return;
    }
    zoneQ.replaceChildren(el('div', { class: 'q', html: C.questions[ici.question].q }), el('div', { class: 'rangee' },
      el('button', { class: 'vert', onclick: () => { ici = ici.oui; chemin.push(ici); poser(); } }, 'Oui'),
      el('button', { onclick: () => { ici = ici.non; chemin.push(ici); poser(); } }, 'Non')));
  };
  poser();
}

function galerieFamilles(app) {
  app.vider(); app.titre('Six grandes familles de coléoptères');
  const fam = [['lucane', 'lucanides'], ['hanneton', 'scarabeides'], ['balanin', 'curculionides'], ['rosalie', 'cerambycides'], ['coccinelle', 'coccinellides'], ['carabe', 'carabides']];
  app.corps.append(el('div', { class: 'galerie-ins' }, ...fam.map(([p, g]) =>
    photo(p, `<b>${nomGroupe(g)}</b><br>${C.groupes[g].texte}<br>≈ ${n(C.groupes[g].especes, 0)} espèces`))));
  app.corps.append(app.dessin);
  dessinerArbre(app.arbreSvg, arbreDuLivre(C, 'coleoptere'), { etiquette: (x) => COURT[x.question], feuilleTexte: (x) => nomGroupe(x.groupe), photos: (x) => Object.keys(C.animaux).filter((a) => C.animaux[a].groupe === x.groupe).slice(0, 1) });
}

export default {
  titre: 'Qui es-tu, petite bête ?',
  sousTitre: 'la clé de détermination, puis la tienne',
  monter,
  // sur téléphone, l'arbre de la clé ne glisse plus au doigt : boutons ▲ ▼ ◀ ▶ (commun/telephone.js)
  telephoneFenetres: '.arbre-defile',
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Une clé pour reconnaître les bêtes',
      texte: `<p>Tu trouves une petite bête sous une pierre. Comment savoir ce que c'est ?</p>
        <p>Les naturalistes utilisent une <b><span class="mot" data-def="Une suite de questions à deux réponses (oui ou non). Chaque réponse t'envoie vers une autre question, jusqu'au nom de la bête.">clé de détermination</span></b>. C'est une suite de questions auxquelles on répond par <b>oui</b> ou par <b>non</b>, en regardant bien la bête.</p>
        <p>Chaque réponse t'envoie vers une nouvelle question… jusqu'à arriver au nom du groupe de la bête.</p>
        <p>Les savants l'appellent une clé <span class="mot" data-def="Du grec « dikha », en deux, et « tomê », coupure : on coupe chaque fois en deux.">dichotomique</span> : à chaque question, exactement <b>deux</b> choix ${src('cleDichotomique')}.</p>
        <button class="montre" data-action="voir">Montre-moi la clé du livre</button>
        <div data-quand="vue" class="cache"><p>Dessinée, la clé ressemble à un <b>arbre à l'envers</b> : la première question en haut, les noms des bêtes en bas, au bout des branches.</p></div>`,
      entree(app) { app.vider(); app.titre('La clé du livre'); app.corps.append(app.dessin); grandeCle(app); app.info(''); },
      actions: { voir(app, livre) { grandeCle(app); app.dessin.classList.add('clignote'); setTimeout(() => app.dessin.classList.remove('clignote'), 2800); livre.signaler('vue'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'D\'abord : est-ce un insecte ?',
      texte: `<p>La première question compte les <b>pattes</b>.</p>
        <ul><li>Un <b>insecte</b> a toujours <b>6 pattes</b>, accrochées au milieu du corps (le <span class="mot" data-def="La partie du milieu du corps d'un insecte, entre la tête et l'abdomen. Les pattes et les ailes y sont accrochées.">thorax</span>). ${src('sixPattes')}</li>
        <li>Une <b>araignée</b> en a <b>8</b> : ce n'est <b>pas</b> un insecte, c'est un <span class="mot" data-def="Le groupe des araignées, scorpions et acariens.">arachnide</span>.</li>
        <li>Le <b>cloporte</b> en a <b>14</b> : c'est un cousin des crevettes !</li>
        <li>Le <b>mille-pattes</b> en a beaucoup plus : une ou deux paires sur chaque anneau ${src('myriapodes')}.</li></ul>
        ${vignettes([['araignee', 'Une araignée : 8 pattes'], ['cloporte', 'Un cloporte : 14 pattes'], ['mille-pattes', 'Un mille-pattes (<i>Lithobius</i>)']])}
        <p>Ensuite, chez les insectes, on regarde surtout les <b>ailes</b> et la <b>bouche</b>.</p>
        <button class="montre" data-action="mystere">Montre-moi une bête mystère</button>
        <p>Réponds aux questions en regardant la photo. Le chemin s'allume sur l'arbre.</p>`,
      entree(app, livre) { mystere(app, livre); },
      actions: { mystere(app, livre) { mystere(app, livre); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Les coléoptères : les ailes en étui',
      texte: `<p>Les <b><span class="mot" data-def="Les « scarabées » au sens large : tous les insectes dont les ailes de devant sont devenues des étuis durs. Du grec « koleos », étui, et « pteron », aile.">coléoptères</span></b> sont reconnaissables à leurs ailes de devant devenues dures : les <b><span class="mot" data-def="Les deux ailes de devant d'un coléoptère, dures comme une carapace. Elles protègent les vraies ailes, repliées dessous.">élytres</span></b>. ${src('elytres')}</p>
        <p>C'est le plus grand groupe d'animaux connu : environ <b>${n('especesColeopteres', 0)} espèces</b> décrites ${src('especesColeopteres')} !</p>
        <p>Pour les ranger en <b>familles</b>, on regarde les <b>antennes</b> (en lamelles ? très longues ? coudées ?), la <b>tête</b> (un long museau ?), les <b>mandibules</b>, la forme du corps.</p>
        <button class="montre" data-action="familles">Montre-moi six grandes familles</button>
        <button class="montre" data-action="mystereColeo">Montre-moi un coléoptère mystère</button>
        <div class="encadre">En vrai, les spécialistes regardent aussi les tout petits morceaux des pattes (les <span class="mot" data-def="Le bout de la patte d'un insecte, fait de petits morceaux articulés, avec des griffes au bout.">tarses</span>), les pièces de la bouche, et le dessous du corps, souvent à la loupe ${src('identification')}.</div>`,
      entree(app) { galerieFamilles(app); },
      actions: {
        familles(app) { galerieFamilles(app); },
        mystereColeo(app, livre) { mystere(app, livre, { depuis: arbreDuLivre(C, 'coleoptere'), choix: MYSTERES.filter((a) => C.animaux[a].r.elytres) }); },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Pourquoi un arbre ?',
      texte: `<p>Une clé de détermination est un <b>arbre</b> ${src('cleArbre')}, comme l'arbre des <a href="livre.html?l=labyrinthes/secret">labyrinthes parfaits</a> ou l'<a href="livre.html?l=vivant/arbre-du-vivant">arbre du vivant</a> :</p>
        <ul><li>chaque question est un <b>embranchement</b> à deux branches ;</li>
        <li>il n'y a jamais de boucle : on ne revient jamais à une question déjà posée ;</li>
        <li>chaque bête est au bout d'<b>un seul chemin</b>.</li></ul>
        <p>Une règle étonnante : pour séparer <b>k</b> bêtes, il faut toujours exactement <b>k − 1</b> questions dans l'arbre. Chaque question coupe une case en deux : on passe de 1 case à 2, puis 3… jusqu'à k cases.</p>
        <p>Mais on n'est pas obligé de les poser toutes : on suit un seul chemin. Avec de bonnes questions qui coupent en deux moitiés, 3 questions suffisent pour 8 bêtes, car 2 × 2 × 2 = 8.</p>
        <button class="montre" data-action="voir">Montre-moi la clé du livre</button>`,
      entree(app) { app.vider(); app.titre('La clé du livre'); app.corps.append(app.dessin); grandeCle(app); },
      actions: { voir(app) { grandeCle(app); } },
    },
    {
      chapitre: 'Fabriquer', titre: 'Fabrique ta clé (défi 1)',
      texte: `<p>À toi de construire une clé ! Au début, toutes les bêtes sont dans la même case.</p>
        <ol><li>Touche une case orange qui contient plusieurs bêtes.</li>
        <li>Choisis une question. L'appli range chaque bête du côté <b>oui</b> ou du côté <b>non</b>.</li>
        <li>Continue jusqu'à ce que chaque bête soit <b>seule</b> dans sa case.</li></ol>
        <p>L'appli vérifie les vraies règles : une question qui ne sépare rien est refusée, et à la fin chaque bête doit arriver seule au bout de son chemin.</p>
        <p>Avant de construire, fais ton hypothèse : ta clé servira à la vérifier.</p>
        <div data-hypothese="defi1"></div>
        <div data-quand="finie" class="cache encadre retiens">Ta clé est un arbre : chaque question coupe une case en deux. Combien de questions as-tu posées en tout ? Compare avec le nombre de bêtes !</div>`,
      entree(app, livre) { pageDefi(app, livre, 0); },
    },
    {
      chapitre: 'Fabriquer', titre: 'Défi 2 : six coléoptères',
      texte: `<p>Six coléoptères : un hanneton, un lucane, une coccinelle, un carabe, une rosalie et un balanin.</p>
        <p>Ils ont tous des élytres : la question des élytres ne sépare rien ici ! Il faut regarder les antennes, les mandibules, le museau, la forme du corps.</p>
        <p>Essaie de faire une clé où l'on pose <b>le moins de questions possible au pire</b>. Avec 6 bêtes, 3 questions pourraient suffire (2 × 2 × 2 = 8, c'est plus que 6)… si on trouvait des questions qui coupent bien en deux. Est-ce possible avec ces questions-là ?</p>
        <div data-hypothese="defi2"></div>
        <div data-quand="finie" class="cache"><p>Ici, chaque question ne met qu'<b>une seule</b> famille du côté « oui » : impossible de couper en deux moitiés. Les vraies clés des savants ont le même problème, c'est pourquoi elles sont souvent longues.</p></div>`,
      entree(app, livre) { pageDefi(app, livre, 1); },
    },
    {
      chapitre: 'Fabriquer', titre: 'Défi 3 : huit bêtes',
      texte: `<p>Huit bêtes, dont une mouche et un papillon. Pense à commencer par une question qui sépare beaucoup de bêtes d'un coup : laquelle ?</p>
        <div data-hypothese="defi3"></div>
        <div data-quand="finie" class="cache encadre retiens">8 bêtes → 7 questions dans l'arbre, quoi que tu fasses. Ce qui change, c'est la longueur des chemins.</div>`,
      entree(app, livre) { pageDefi(app, livre, 2); },
    },
    {
      chapitre: 'Fabriquer', titre: 'Essaie ta clé',
      texte: `<p>Une clé, c'est fait pour servir ! L'appli prend une bête au hasard parmi celles de ta dernière clé finie.</p>
        <p>Réponds à <b>tes</b> questions en regardant la photo : ta clé trouve-t-elle la bonne bête ?</p>
        <div data-quand="reconnue" class="cache"><p>Ta clé marche pour n'importe qui : quelqu'un qui ne connaît pas ces bêtes peut la suivre et trouver leur nom. C'est exactement à ça que servent les clés des naturalistes.</p></div>`,
      entree(app, livre) { essayerSaCle(app, livre); },
    },
  ],
};
