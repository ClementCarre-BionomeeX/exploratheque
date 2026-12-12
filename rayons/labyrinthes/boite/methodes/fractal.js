// SPDX-License-Identifier: LGPL-3.0-or-later
// Le labyrinthe fractal : un petit labyrinthe parfait (k × k) sert de modèle.
// Niveau 1 : le petit labyrinthe. Niveau n : on prend le petit labyrinthe EN GRAND (chaque case devient un bloc),
// on recopie le niveau n − 1 dans chaque bloc, et là où le grand modèle a un passage entre deux blocs,
// on ouvre UNE SEULE porte dans le mur qui les sépare (le dé choisit où). Ailleurs, le mur reste fermé.
// Chaque bloc est parfait, le grand modèle est parfait, une porte par passage : le tout reste parfait.

import { Labyrinthe, analyser, nomCase } from '../modele.js';
import { labyrintheParfait, deGraine } from '../bizarres.js';

/** Recopie le labyrinthe « l » dans le bloc (bx, by) de « dest » (taille du bloc = l.colonnes) */
export function recopier(dest, l, bx, by) {
  const s = l.colonnes;
  for (const k of l.passages) {
    const [a, b] = k.split('-').map(Number);
    dest.casser(dest.index(bx * s + l.x(a), by * s + l.y(a)), dest.index(bx * s + l.x(b), by * s + l.y(b)));
  }
}

/** La porte n° i (0…s−1) dans le mur entre les blocs A et B (cases du modèle), blocs de taille s : [a, b] */
export function porte(dest, modele, A, B, s, i) {
  if (A > B) [A, B] = [B, A];
  const ax = modele.x(A); const ay = modele.y(A);
  if (B === A + 1) return [dest.index(ax * s + s - 1, ay * s + i), dest.index((ax + 1) * s, ay * s + i)]; // mur vertical
  return [dest.index(ax * s + i, ay * s + s - 1), dest.index(ax * s + i, (ay + 1) * s)];                  // mur horizontal
}

/** Le labyrinthe fractal de niveau « niveau » fait avec le petit labyrinthe « petit » (carré k × k) */
export function fractale(petit, niveau, aleatoire = Math.random) {
  if (niveau <= 1) return petit.copie();
  const avant = fractale(petit, niveau - 1, aleatoire);
  const s = avant.colonnes; const k = petit.colonnes;
  const lab = new Labyrinthe(k * s, k * s);
  for (let by = 0; by < k; by++) for (let bx = 0; bx < k; bx++) recopier(lab, avant, bx, by);
  for (const cle of petit.passages) {
    const [A, B] = cle.split('-').map(Number);
    const [a, b] = porte(lab, petit, A, B, s, Math.floor(aleatoire() * s));
    lab.casser(a, b);
  }
  return lab;
}

export default {
  id: 'fractal',
  nom: 'Le labyrinthe fractal',
  des: ['nombre'],
  preparer(p) {
    // grille (k·k) × (k·k) : chaque bloc k × k a sa couleur
    const k = Math.round(Math.sqrt(p.lab.colonnes));
    for (let c = 0; c < p.n; c++) p.couleurs[c] = Math.floor(p.lab.y(c) / k) * k + Math.floor(p.lab.x(c) / k);
  },
  *etapes(p) {
    const lab = p.lab; const k = Math.round(Math.sqrt(lab.colonnes));
    const g = yield deGraine(`On fabrique d'abord un petit labyrinthe parfait ${k} × ${k} (avec le fil d'Ariane).`);
    const petit = labyrintheParfait(k, k, g);
    const nomBloc = (B) => `le bloc ${nomCase(petit, B)}`;
    for (let B = 0; B < k * k; B++) {
      yield {
        type: 'copier', graine: g, bloc: B,
        texte: B === 0
          ? `Voici le <b>petit labyrinthe parfait</b> ${k} × ${k}, dans le bloc en haut à gauche. C'est notre modèle.`
          : `On le recopie, exactement pareil, dans ${nomBloc(B)}.${B === k * k - 1 ? ` Il y a maintenant ${k * k} copies, mais elles sont toutes <b>fermées</b> : on ne peut pas passer d'un bloc à l'autre.` : ''}`,
      };
    }
    yield {
      type: 'grand', graine: g,
      texte: `Maintenant, regarde le <b>même petit labyrinthe en grand</b> : chaque bloc est une de ses cases. Ses murs sont en rouge. Là où il a un <b>passage</b> entre deux blocs, on va ouvrir <b>une seule porte</b> ; là où il a un mur rouge, tout reste fermé.`,
    };
    for (const cle of [...petit.passages].sort((x, y) => Number(x.split('-')[0]) - Number(y.split('-')[0]))) {
      const [A, B] = cle.split('-').map(Number);
      const v = yield { type: 'de', de: 'nombre', faces: k, texte: `Le grand modèle a un passage entre ${nomBloc(A)} et ${nomBloc(B)}. Le mur entre ces deux blocs fait ${k} cases de long : un dé à ${k} faces choisit où mettre la porte.` };
      const [a, b] = porte(lab, petit, A, B, k, v - 1);
      yield { type: 'casser', a, b, texte: `Porte n° ${v} : on casse le mur entre <b>${nomCase(lab, a)}</b> et <b>${nomCase(lab, b)}</b>. Une seule porte entre ces deux blocs.` };
    }
  },
  appliquer(p, a) {
    const k = Math.round(Math.sqrt(p.lab.colonnes));
    if (a.type === 'copier') {
      const petit = labyrintheParfait(k, k, a.graine);
      recopier(p.lab, petit, a.bloc % k, Math.floor(a.bloc / k));
      return true;
    }
    if (a.type === 'grand') { p.calque = { lab: labyrintheParfait(k, k, a.graine), facteur: k }; return true; }
    return false;
  },
  decrire(lab, a) {
    if (a.type === 'copier') return 'recopier le petit labyrinthe';
    if (a.type === 'grand') return 'regarder le modèle en grand';
    return null;
  },
};

/** Le motif du bloc (bx, by) de taille s : un petit Labyrinthe s × s */
export function motifBloc(lab, s, bx, by) {
  const m = new Labyrinthe(s, s);
  for (const [a, b] of m.murs()) {
    if (lab.ouvert(lab.index(bx * s + m.x(a), by * s + m.y(a)), lab.index(bx * s + m.x(b), by * s + m.y(b)))) m.casser(a, b);
  }
  return m;
}

/** Les portes ouvertes entre les blocs A et B (cases du modèle k × k), blocs de taille s : [[a, b]…] */
export function portesEntre(lab, modele, A, B, s) {
  const r = [];
  for (let i = 0; i < s; i++) { const [a, b] = porte(lab, modele, A, B, s, i); if (lab.ouvert(a, b)) r.push([a, b]); }
  return r;
}

/**
 * Est-ce un labyrinthe fractal de niveau 2 (grille k² × k², k = 2 ou 3) ?
 * Le modèle, c'est le bloc en haut à gauche. Renvoie { ok, message, ton, decor, modele }.
 */
export function jugerFractal(lab) {
  const k = Math.round(Math.sqrt(lab.colonnes));
  const modele = motifBloc(lab, k, 0, 0);
  const cases = {}; const murs = [];
  const lignes = [];
  const differents = [];
  for (let B = 1; B < k * k; B++) {
    const m = motifBloc(lab, k, B % k, Math.floor(B / k));
    if ([...m.passages].sort().join() !== [...modele.passages].sort().join()) differents.push(B);
  }
  const am = analyser(modele, 0);
  lignes.push(am.parfait ? `✅ Le bloc en haut à gauche est un petit labyrinthe parfait (${modele.nbPassages} passages pour ${k * k} cases).`
    : `❌ Le bloc en haut à gauche (le modèle) n'est pas un labyrinthe parfait : ${am.relie ? 'il a une boucle' : 'il n\'est pas tout relié'}.`);
  for (const B of differents) for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) cases[lab.index((B % k) * k + x, Math.floor(B / k) * k + y)] = 'attention';
  lignes.push(differents.length ? `❌ ${differents.length} bloc${differents.length > 1 ? 's' : ''} (en orange) ne ${differents.length > 1 ? 'sont' : 'est'} pas une copie exacte du modèle.` : '✅ Tous les blocs sont des copies exactes du modèle.');
  let trop = 0; let manque = 0;
  for (const [A, B] of modele.murs()) {
    const portes = portesEntre(lab, modele, A, B, k);
    const voulu = modele.ouvert(A, B) ? 1 : 0;
    if (portes.length > voulu) { trop++; for (const [a, b] of portes) murs.push({ a, b, ton: 'erreur' }); }
    if (portes.length < voulu) { manque++; for (let i = 0; i < k; i++) { const [a, b] = porte(lab, modele, A, B, k, i); murs.push({ a, b, ton: 'attention', attendu: true }); } }
  }
  if (!trop && !manque) lignes.push('✅ Une seule porte entre deux blocs, exactement là où le modèle a un passage.');
  if (trop) lignes.push(`❌ Trop de portes (en rouge) entre ${trop} paire${trop > 1 ? 's' : ''} de blocs : il faut une seule porte, et seulement là où le modèle a un passage.`);
  if (manque) lignes.push(`❌ ${manque} porte${manque > 1 ? 's' : ''} manquante${manque > 1 ? 's' : ''} (pointillés orange) : le modèle a un passage à cet endroit.`);
  const ok = am.parfait && !differents.length && !trop && !manque;
  const message = (ok ? '<b>Bravo, c\'est un vrai labyrinthe fractal… et il est parfait !</b><br>' : '<b>Pas encore un labyrinthe fractal.</b><br>') + lignes.join('<br>');
  return { ok, parfait: ok, message, ton: ok ? 'bon' : 'erreur', decor: { cases, murs }, modele };
}

