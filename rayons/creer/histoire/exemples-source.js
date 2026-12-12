// SPDX-License-Identifier: LGPL-3.0-or-later
// Les petites BD d'exemple de « Rendre une histoire meilleure », écrites en abrégé puis construites
// en vrais documents BD (format de rayons/creer/bd/format.js).
//   construireBD(def) → document BD complet ; node rayons/creer/histoire/fabriquer-exemples.mjs écrit exemples/*.json
// Les mêmes outils de mise en page servent au « plan d'histoire » (histoire-libre) : planDeBD(etapes).

export const PERSONNAGES = {
  plume: { id: 'plume', nom: 'Plume', tete: 'rond', peau: '#f4f4f4', yeux: 'ronds', couleurYeux: '#3a2a1a', expression: 'joyeux', cheveux: 'aucun', couleurCheveux: '#f4f4f4', oreilles: 'lapin', corps: 'moyen', habits: 'salopette', couleurHabits: '#5bbf5f', couleurBas: '#3a3a52', accessoire: 'aucun' },
  tom: { id: 'tom', nom: 'Tom', tete: 'rond', peau: '#f6c69c', yeux: 'points', couleurYeux: '#3a2a1a', expression: 'joyeux', cheveux: 'herisses', couleurCheveux: '#b5652e', oreilles: 'aucune', corps: 'fin', habits: 'pull', couleurHabits: '#e8536a', couleurBas: '#3a3a52', accessoire: 'aucun' },
  lila: { id: 'lila', nom: 'Lila', tete: 'ovale', peau: '#a86b42', yeux: 'grands', couleurYeux: '#3a2a1a', expression: 'joyeux', cheveux: 'couettes', couleurCheveux: '#2b2620', oreilles: 'aucune', corps: 'moyen', habits: 'robe', couleurHabits: '#7d4fb3', couleurBas: '#3a3a52', accessoire: 'noeud' },
  mamie: { id: 'mamie', nom: 'Mamie Jo', tete: 'rond', peau: '#ffe0c4', yeux: 'points', couleurYeux: '#2f86c4', expression: 'joyeux', cheveux: 'chignon', couleurCheveux: '#f2f2f2', oreilles: 'aucune', corps: 'rond', habits: 'pull', couleurHabits: '#2f86c4', couleurBas: '#3a3a52', accessoire: 'lunettes' },
  fee: { id: 'fee', nom: 'La fée', tete: 'ovale', peau: '#c7c2f0', yeux: 'amande', couleurYeux: '#7d4fb3', expression: 'joyeux', cheveux: 'longs', couleurCheveux: '#e8c15a', oreilles: 'aucune', corps: 'fin', habits: 'robe', couleurHabits: '#c2477f', couleurBas: '#c2477f', accessoire: 'couronne' },
};

const L = 297, MARGE = 10, GOUTTIERE = 5, H_LIGNE = 92;
const r1 = (v) => Math.round(v * 10) / 10;

/**
 * Construit un document BD à partir d'une description abrégée :
 * { id, titre, lignes: [[case, …], …] } ; case = { w (largeur relative), decor, recit, persos: [{ p, x (0..1), taille, expr, miroir }],
 *   bulles: [{ t, de (indice du perso), forme, x, y, w, h (0..1 dans la case) }], onomato: { t, style, x, y, w, h }, hauteur (relative) }
 */
export function construireBD(def) {
  const personnages = [];
  const page = { id: 'pg1', orientation: 'paysage', cases: [], elements: [] };
  const hauteurs = def.lignes.map((l) => l[0].hauteurLigne || 1);
  const hTot = def.lignes.length * H_LIGNE + (def.lignes.length - 1) * GOUTTIERE;
  const hUtile = hTot - GOUTTIERE * (def.lignes.length - 1);
  const sommeH = hauteurs.reduce((a, b) => a + b, 0);
  let y = MARGE, n = 0, ne = 0;
  const nid = (t) => `${t}${++ne}`;
  def.lignes.forEach((ligne, il) => {
    const h = r1(hUtile * hauteurs[il] / sommeH);
    const somme = ligne.reduce((a, c) => a + (c.w || 1), 0);
    const lUtile = L - 2 * MARGE - GOUTTIERE * (ligne.length - 1);
    let x = MARGE;
    for (const c of ligne) {
      const w = r1(lUtile * (c.w || 1) / somme);
      const cs = { id: `c${++n}`, x: r1(x), y: r1(y), w, h };
      page.cases.push(cs);
      remplirCase(page, cs, c, personnages, nid);
      x += w + GOUTTIERE;
    }
    y += h + GOUTTIERE;
  });
  return { format: 'exploratheque-bd', version: 1, id: `bd-exemple-${def.id}`, titre: def.titre, auteur: 'L\'Exploratheque', licence: 'CC BY-SA', source: `exemple:${def.id}`, personnages, pages: [page] };
}

function remplirCase(page, cs, c, personnages, nid) {
  const E = page.elements;
  E.push({ id: nid('f'), type: 'fond', case: cs.id, decor: c.decor || 'ciel', ...(c.decor === 'couleur' ? { couleur: c.couleur || '#ffd84a' } : {}) });
  let haut = cs.y + 2;
  if (c.recit) {
    const hr = r1(Math.min(cs.h * 0.3, 7 + Math.ceil(c.recit.length / (cs.w / 2.9)) * 5.4));
    E.push({ id: nid('r'), type: 'recitatif', case: cs.id, x: r1(cs.x + 2), y: r1(cs.y + 2), w: r1(cs.w - 4), h: hr, texte: c.recit, police: 4.6 });
    haut = cs.y + 2 + hr + 2;
  }
  const tetes = [];
  for (const p of c.persos || []) {
    if (!personnages.some((x) => x.id === p.p)) personnages.push({ ...PERSONNAGES[p.p] });
    const ch = r1(cs.h * (p.taille || 0.6));
    const cw = r1(ch * 100 / 160);
    const cx = cs.x + cs.w * (p.x ?? 0.5);
    const e = { id: nid('p'), type: 'personnage', case: cs.id, x: r1(cx - cw / 2), y: r1(cs.y + cs.h - ch - (p.bas ?? 2)), w: cw, h: ch, persoId: p.p };
    if (p.expr) e.expression = p.expr;
    if (p.miroir) e.miroir = true;
    E.push(e);
    tetes.push({ x: cx, y: e.y + ch * 0.12 });
  }
  if (c.onomato) {
    const o = c.onomato;
    E.push({ id: nid('o'), type: 'onomatopee', case: cs.id, x: r1(cs.x + cs.w * (o.x ?? 0.55)), y: r1(cs.y + cs.h * (o.y ?? 0.3)), w: r1(cs.w * (o.w ?? 0.4)), h: r1(cs.h * (o.h ?? 0.22)), texte: o.t, style: o.style || 'boum', couleur: o.couleur || '#e8536a' });
  }
  for (const b of c.bulles || []) {
    const w = r1(cs.w * (b.w ?? 0.62)), h = r1(cs.h * (b.h ?? 0.26));
    const bx = r1(cs.x + cs.w * (b.x ?? 0.04)), by = r1(b.y != null ? cs.y + cs.h * b.y : haut);
    const t = tetes[b.de ?? 0];
    E.push({ id: nid('b'), type: 'bulle', case: cs.id, x: bx, y: by, w, h, forme: b.forme || 'parole', texte: b.t, police: b.police || 5, queue: t ? { x: r1(t.x), y: r1(Math.max(by + h + 3, t.y)) } : null });
  }
}

/** Le cadre (en mm) qui entoure toutes les cases d'une page : pour n'afficher que la bande dessinée */
export function cadreCases(doc, page = 0) {
  const cs = doc.pages[page].cases;
  const x0 = Math.min(...cs.map((c) => c.x)), y0 = Math.min(...cs.map((c) => c.y));
  const x1 = Math.max(...cs.map((c) => c.x + c.w)), y1 = Math.max(...cs.map((c) => c.y + c.h));
  return { x: x0 - 2, y: y0 - 2, w: x1 - x0 + 4, h: y1 - y0 + 4 };
}

// ---------------------------------------------------------------- Les paires d'exemples
// Chaque paire : mauvais (avant) → bon (après), avec ce qui a changé, dit simplement.
export const PAIRES = [
  {
    id: 'probleme', titre: 'Il ne se passe rien',
    pourquoi: 'Dans la première BD, Plume veut voir la mer… et elle la voit tout de suite. Aucun problème : on ne se demande jamais « et après ? ».',
    change: 'On a ajouté un <b>problème</b> (le train part sans elle) et un <b>effort</b> (elle marche). Du coup, la fin a du goût : elle l\'a méritée.',
    mauvais: { titre: 'Plume voit la mer (avant)', lignes: [[
      { decor: 'maison', recit: 'Plume voulait voir la mer.', persos: [{ p: 'plume' }] },
      { decor: 'ville', recit: 'Elle prit le train.', persos: [{ p: 'plume', taille: 0.5 }] },
      { decor: 'mer', recit: 'Elle vit la mer. Fin.', persos: [{ p: 'plume' }] },
    ]] },
    bon: { titre: 'Plume voit la mer (après)', lignes: [[
      { decor: 'maison', persos: [{ p: 'plume', x: 0.3 }, { p: 'mamie', x: 0.72, miroir: true }], bulles: [{ t: 'Un jour, je verrai la mer, Mamie !', de: 0, w: 0.7, y: 0.05 }] },
      { decor: 'ville', persos: [{ p: 'plume', expr: 'surpris', x: 0.3 }], onomato: { t: 'TCHOU !', style: 'boum', x: 0.5, y: 0.3, w: 0.45 }, bulles: [{ t: 'Attends ! Le train !', forme: 'cri', de: 0, x: 0.04, y: 0.04, w: 0.6 }] },
      { decor: 'foret', recit: 'Alors elle partit à pied, toute la journée.', persos: [{ p: 'plume', expr: 'neutre', taille: 0.5 }] },
      { decor: 'mer', persos: [{ p: 'plume', expr: 'joyeux', x: 0.4 }], bulles: [{ t: 'J\'ai réussi… toute seule !', de: 0, y: 0.06, w: 0.75 }] },
    ]] },
  },
  {
    id: 'but', titre: 'On ne sait pas ce que veut le héros',
    pourquoi: 'Tom se promène, ramasse une feuille, voit un oiseau, rentre. On ne sait pas ce qu\'il cherche, alors on ne sait pas quoi espérer pour lui.',
    change: 'Dès la première case, Tom <b>dit ce qu\'il veut</b> et <b>pourquoi</b> (une plume bleue pour l\'anniversaire de Mamie Jo, avant ce soir). Chaque case nous rapproche ou nous éloigne de son but.',
    mauvais: { titre: 'Tom dans la forêt (avant)', lignes: [[
      { decor: 'foret', recit: 'Tom marchait dans la forêt.', persos: [{ p: 'tom' }] },
      { decor: 'foret', recit: 'Il ramassa une feuille.', persos: [{ p: 'tom', expr: 'neutre' }] },
      { decor: 'foret', recit: 'Il vit un oiseau.', persos: [{ p: 'tom', expr: 'neutre' }], onomato: { t: 'cui cui', style: 'doux', couleur: '#2f86c4', x: 0.5, y: 0.35 } },
      { decor: 'maison', recit: 'Puis il rentra chez lui.', persos: [{ p: 'tom', expr: 'neutre' }] },
    ]] },
    bon: { titre: 'Tom dans la forêt (après)', lignes: [[
      { decor: 'foret', persos: [{ p: 'tom', x: 0.35 }], bulles: [{ t: 'Il me faut une plume bleue pour le chapeau de Mamie Jo… avant son anniversaire, ce soir !', de: 0, w: 0.9, h: 0.34, y: 0.04, police: 4.6 }] },
      { decor: 'foret', persos: [{ p: 'tom', expr: 'triste' }], bulles: [{ t: 'Que des plumes grises…', de: 0, y: 0.06, w: 0.7 }] },
      { decor: 'foret', persos: [{ p: 'tom', expr: 'surpris', x: 0.35 }], onomato: { t: 'cui cui', style: 'doux', couleur: '#2f86c4', x: 0.05, y: 0.04 }, bulles: [{ t: 'Un geai ! Doucement…', forme: 'chuchote', de: 0, y: 0.2, x: 0.4, w: 0.58 }] },
      { decor: 'maison', persos: [{ p: 'tom', x: 0.3 }, { p: 'mamie', x: 0.72, miroir: true, expr: 'surpris' }], bulles: [{ t: 'Joyeux anniversaire !', de: 0, y: 0.05, w: 0.7 }] },
    ]] },
  },
  {
    id: 'montrer', titre: 'Montrer plutôt que dire',
    pourquoi: 'La première BD <b>dit</b> que Lila est fâchée, dans une boîte de texte. On le lit… mais on ne le ressent pas.',
    change: 'La deuxième BD le <b>montre</b> : le château écrasé, le visage de Lila, son cri. Personne n\'écrit « elle était fâchée », et pourtant on le sait !',
    mauvais: { titre: 'Le château de sable (avant)', lignes: [[
      { w: 2, decor: 'mer', recit: 'Lila était très fâchée parce que son frère Tom avait marché sur son château de sable. Elle n\'était pas contente du tout.', persos: [{ p: 'lila', x: 0.3, expr: 'neutre' }, { p: 'tom', x: 0.7, expr: 'neutre', miroir: true }] },
    ]] },
    bon: { titre: 'Le château de sable (après)', lignes: [[
      { decor: 'mer', persos: [{ p: 'lila', x: 0.5, expr: 'joyeux', taille: 0.55 }], bulles: [{ t: 'Encore une tour…', de: 0, w: 0.7, y: 0.05 }] },
      { decor: 'mer', persos: [{ p: 'tom', x: 0.5, expr: 'surpris', taille: 0.55 }], onomato: { t: 'CRAC', style: 'boum', x: 0.35, y: 0.08, w: 0.5, h: 0.25 } },
      { decor: 'couleur', persos: [{ p: 'lila', x: 0.5, expr: 'fache', taille: 0.95, bas: -20 }], bulles: [{ t: 'MON CHÂTEAU !!!', forme: 'cri', de: 0, x: 0.05, y: 0.04, w: 0.9, h: 0.26 }] },
    ]] },
  },
  {
    id: 'dialogue', titre: 'Des dialogues qui sonnent vrai',
    pourquoi: 'Dans la première BD, Lila parle comme une fiche d\'identité : elle dit son nom, son âge et ce qu\'elle ressent, à son propre frère ! Personne ne parle comme ça.',
    change: 'Dans la deuxième, les phrases sont <b>courtes</b>, on se coupe la parole, on s\'exclame. Et on comprend quand même tout : ils vont à la plage, Tom dormait, il a oublié son seau.',
    mauvais: { titre: 'Le réveil (avant)', lignes: [[
      { w: 1.4, decor: 'maison', persos: [{ p: 'lila', x: 0.3 }, { p: 'tom', x: 0.72, miroir: true, expr: 'neutre' }], bulles: [{ t: 'Bonjour Tom. Je suis Lila, ta sœur, et j\'ai huit ans. Je suis contente car nous allons à la plage aujourd\'hui.', de: 0, w: 0.8, h: 0.36, y: 0.04, police: 4.4 }] },
      { w: 1.4, decor: 'maison', persos: [{ p: 'lila', x: 0.3, expr: 'neutre' }, { p: 'tom', x: 0.72, miroir: true }], bulles: [{ t: 'Bonjour Lila. Je suis content aussi. Je vais prendre mon seau.', de: 1, w: 0.75, h: 0.3, x: 0.22, y: 0.04, police: 4.6 }] },
    ]] },
    bon: { titre: 'Le réveil (après)', lignes: [[
      { decor: 'maison', persos: [{ p: 'lila', x: 0.3, expr: 'joyeux' }, { p: 'tom', x: 0.75, miroir: true, expr: 'neutre', taille: 0.4 }], bulles: [{ t: 'Tom ! TOM ! Debout !', forme: 'cri', de: 0, w: 0.75, y: 0.04 }] },
      { decor: 'maison', persos: [{ p: 'tom', x: 0.5, expr: 'neutre' }], bulles: [{ t: 'Mmh… quoi ?', forme: 'chuchote', de: 0, w: 0.6, y: 0.06, x: 0.2 }] },
      { decor: 'maison', persos: [{ p: 'lila', x: 0.5, expr: 'joyeux' }], bulles: [{ t: 'La plage ! On part dans dix minutes !', de: 0, w: 0.85, y: 0.04 }] },
      { decor: 'maison', persos: [{ p: 'tom', x: 0.5, expr: 'surpris' }], bulles: [{ t: 'Dix minutes ?! Mon seau !', forme: 'cri', de: 0, w: 0.85, y: 0.04 }] },
    ]] },
  },
  {
    id: 'fin', titre: 'Une fin qui vient du héros',
    pourquoi: 'Plume est bloquée par la rivière… et une fée arrive de nulle part pour la porter. Le problème est réglé, mais <b>pas par Plume</b>. On se sent un peu volé !',
    change: 'Dans la deuxième, c\'est Plume qui trouve la solution, grâce à ce qu\'on sait d\'elle : elle adore les cailloux. Elle surmonte sa peur de l\'eau, pierre après pierre.',
    mauvais: { titre: 'La rivière (avant)', lignes: [[
      { decor: 'foret', recit: 'Une rivière barrait la route de Plume.', persos: [{ p: 'plume', expr: 'peur' }] },
      { decor: 'ciel', recit: 'Soudain, une fée arriva et la porta de l\'autre côté.', persos: [{ p: 'fee', x: 0.35, taille: 0.65 }, { p: 'plume', x: 0.7, taille: 0.45, bas: 20 }] },
      { decor: 'mer', recit: 'Et Plume vit la mer. Fin.', persos: [{ p: 'plume' }] },
    ]] },
    bon: { titre: 'La rivière (après)', lignes: [[
      { decor: 'foret', persos: [{ p: 'plume', expr: 'peur' }], bulles: [{ t: 'De l\'eau profonde… Je n\'y arriverai jamais.', forme: 'pensee', de: 0, w: 0.8, y: 0.04 }] },
      { decor: 'foret', persos: [{ p: 'plume', expr: 'surpris', x: 0.4 }], bulles: [{ t: 'Des cailloux… comme ceux que je collectionne !', de: 0, w: 0.85, y: 0.04 }] },
      { decor: 'foret', recit: 'Un caillou… puis un autre… sans regarder en bas.', persos: [{ p: 'plume', expr: 'neutre', taille: 0.5 }], onomato: { t: 'hop', style: 'doux', couleur: '#2f86c4', x: 0.6, y: 0.45, w: 0.35 } },
      { decor: 'mer', persos: [{ p: 'plume', expr: 'joyeux' }], bulles: [{ t: 'J\'ai traversé !', forme: 'cri', de: 0, w: 0.7, y: 0.05 }] },
    ]] },
  },
  {
    id: 'rythme', titre: 'Le rythme : aller vite, ralentir',
    pourquoi: 'Toutes les cases ont la même taille, et on raconte tout : se lever, manger, s\'habiller… Le moment le plus fort (la course elle-même) passe aussi vite que le petit-déjeuner.',
    change: 'On <b>saute</b> les moments sans intérêt (« Le jour de la course… »), et on <b>ralentit</b> au moment fort : une case muette, puis une grande case pour la descente. La taille des cases, c\'est le rythme de la BD.',
    mauvais: { titre: 'La course de luges (avant)', lignes: [[
      { decor: 'maison', recit: 'Lila se leva.', persos: [{ p: 'lila', expr: 'neutre' }] },
      { decor: 'maison', recit: 'Elle mangea ses tartines.', persos: [{ p: 'lila', expr: 'neutre' }] },
      { decor: 'maison', recit: 'Elle mit son bonnet.', persos: [{ p: 'lila', expr: 'neutre' }] },
    ], [
      { decor: 'montagne', recit: 'Elle alla à la course.', persos: [{ p: 'lila', expr: 'neutre' }] },
      { decor: 'montagne', recit: 'La course commença.', persos: [{ p: 'lila', expr: 'neutre' }] },
      { decor: 'montagne', recit: 'Elle gagna.', persos: [{ p: 'lila' }] },
    ]] },
    bon: { titre: 'La course de luges (après)', lignes: [[
      { decor: 'montagne', recit: 'Le jour de la grande course de luges…', persos: [{ p: 'lila', x: 0.3 }, { p: 'tom', x: 0.72, miroir: true, taille: 0.45 }], bulles: [{ t: 'Prête ?', de: 1, x: 0.45, w: 0.45, y: 0.3, h: 0.18 }] },
      { w: 0.6, decor: 'montagne', persos: [{ p: 'lila', expr: 'neutre', taille: 0.9, bas: -18 }] },
      { w: 0.6, decor: 'montagne', onomato: { t: 'GO !', style: 'boum', x: 0.1, y: 0.25, w: 0.8, h: 0.4 } },
    ], [
      { w: 3, hauteurLigne: 1, decor: 'montagne', persos: [{ p: 'tom', x: 0.25, expr: 'surpris', taille: 0.5 }, { p: 'lila', x: 0.62, expr: 'joyeux', taille: 0.75 }], onomato: { t: 'FIIIOUUU', style: 'boum', x: 0.72, y: 0.12, w: 0.26, h: 0.3, couleur: '#2f86c4' }, bulles: [{ t: 'Plus vite… PLUS VITE !', forme: 'cri', de: 1, x: 0.3, y: 0.05, w: 0.38, h: 0.3 }] },
    ]] },
  },
];

/** Tous les exemples : [{ id, def }] (id = probleme-mauvais, probleme-bon, …) */
export function tousLesExemples() {
  return PAIRES.flatMap((p) => [{ id: `${p.id}-mauvais`, def: { id: `${p.id}-mauvais`, ...p.mauvais } }, { id: `${p.id}-bon`, def: { id: `${p.id}-bon`, ...p.bon } }]);
}

// ---------------------------------------------------------------- Le plan d'histoire → squelette de BD
/**
 * etapes : [{ nom, texte }] (5 ou 6) ; heros : fiche (facultatif, personnage du format BD).
 * Renvoie un document BD : une page portrait, une case par étape, un récitatif avec la phrase, le héros dans chaque case.
 */
export function planDeBD(etapes, { titre = 'Mon histoire', auteur = '', heros = null, decor = 'foret' } = {}) {
  const lignes = [];
  for (let i = 0; i < etapes.length; i += 2) lignes.push(etapes.slice(i, i + 2));
  const LP = 210, HP = 297;
  const hl = r1((HP - 2 * MARGE - GOUTTIERE * (lignes.length - 1)) / lignes.length);
  const page = { id: 'pg1', orientation: 'portrait', cases: [], elements: [] };
  const personnages = heros ? [{ ...heros, id: 'heros' }] : [];
  let y = MARGE, n = 0;
  lignes.forEach((ligne) => {
    const w = r1((LP - 2 * MARGE - GOUTTIERE * (ligne.length - 1)) / ligne.length);
    ligne.forEach((et, k) => {
      const c = { id: `c${++n}`, x: r1(MARGE + k * (w + GOUTTIERE)), y: r1(y), w: ligne.length === 1 ? r1(LP - 2 * MARGE) : w, h: hl };
      page.cases.push(c);
      page.elements.push({ id: `f${n}`, type: 'fond', case: c.id, decor: et.decor || decor });
      page.elements.push({ id: `r${n}`, type: 'recitatif', case: c.id, x: r1(c.x + 2), y: r1(c.y + 2), w: r1(c.w - 4), h: r1(Math.min(c.h * 0.32, 8 + Math.ceil((et.texte || '').length / (c.w / 2.9)) * 5.2)), texte: et.texte || `${et.nom}…`, police: 4.8 });
      if (heros) {
        const ch = r1(c.h * 0.5), cw = r1(ch * 100 / 160);
        page.elements.push({ id: `p${n}`, type: 'personnage', case: c.id, x: r1(c.x + c.w / 2 - cw / 2), y: r1(c.y + c.h - ch - 2), w: cw, h: ch, persoId: 'heros' });
      }
    });
    y += hl + GOUTTIERE;
  });
  return { format: 'exploratheque-bd', version: 1, id: `bd-plan-${Date.now().toString(36)}`, titre, auteur, source: 'plan-histoire', personnages, pages: [page] };
}
