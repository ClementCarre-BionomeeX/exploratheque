// SPDX-License-Identifier: LGPL-3.0-or-later
// La division (recursive division) : à l'envers des autres méthodes ! On part d'une grande SALLE VIDE
// (tous les murs intérieurs cassés) et on AJOUTE des murs.
// Tant qu'il reste une salle d'au moins 2 × 2 (la dernière créée d'abord) :
//   - on choisit le sens du mur : en travers du côté le plus long (salle carrée : la pièce, pile = couché, face = debout) ;
//   - le dé de la position choisit où le poser ; on pose le mur d'un bord à l'autre de la salle (geste « poser ») ;
//   - le dé de la porte choisit UN morceau de ce mur, qu'on recasse : c'est la porte (geste « casser ») ;
//   - la salle est coupée en deux salles plus petites, reliées par cette seule porte.
// Une salle d'une seule case de large ou de haut est finie : c'est un couloir.
// État : p.etat.salles (la pile des salles à couper, { x, y, l, h }), p.etat.porte (les morceaux du dernier mur, en attente de sa porte).

import { nomCase } from '../modele.js';

const cle = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const assezGrande = (s) => s.l >= 2 && s.h >= 2;

export function dansSalle(lab, s, c) {
  const x = lab.x(c); const y = lab.y(c);
  return x >= s.x && x < s.x + s.l && y >= s.y && y < s.y + s.h;
}

/** La salle à couper maintenant (le haut de la pile), ou null */
export function salleCourante(p) {
  const s = p.etat.salles || [];
  return s.length ? s[s.length - 1] : null;
}

/** Sens du mur imposé par la forme de la salle : 'couche' (horizontal), 'debout' (vertical) ou null si la salle est carrée */
export function sensImpose(s) { return s.l > s.h ? 'debout' : s.h > s.l ? 'couche' : null; }

/**
 * Les morceaux [a, b] du mur qui traverse la salle s :
 * sens 'couche' : sous la ligne s.y + k − 1 ; sens 'debout' : à droite de la colonne s.x + k − 1 (k = 1, 2…).
 */
export function morceaux(lab, s, sens, k) {
  const r = [];
  if (sens === 'couche') { const y = s.y + k - 1; for (let x = s.x; x < s.x + s.l; x++) r.push([lab.index(x, y), lab.index(x, y + 1)]); }
  else { const x = s.x + k - 1; for (let y = s.y; y < s.y + s.h; y++) r.push([lab.index(x, y), lab.index(x + 1, y)]); }
  return r;
}

/** Le mur complet (dans la salle s) qui passe par le morceau a-b, ou null si ce morceau n'est pas à l'intérieur de s */
export function murPar(lab, s, a, b) {
  if (!s || !dansSalle(lab, s, a) || !dansSalle(lab, s, b)) return null;
  const [u, v] = a < b ? [a, b] : [b, a];
  if (v === u + 1) return { sens: 'debout', k: lab.x(u) - s.x + 1, morceaux: morceaux(lab, s, 'debout', lab.x(u) - s.x + 1) };
  return { sens: 'couche', k: lab.y(u) - s.y + 1, morceaux: morceaux(lab, s, 'couche', lab.y(u) - s.y + 1) };
}

/** Nombre de faces du dé de la position (0 si ce n'est pas le moment) */
export function facesPosition(p) {
  const s = salleCourante(p);
  if (!s || p.etat.porte) return 0;
  return (sensImpose(s) === 'debout' ? s.l : s.h) - 1;
}
/** Nombre de faces du dé de la porte (0 si ce n'est pas le moment) */
export function facesPorte(p) { return p.etat.porte ? p.etat.porte.length : 0; }

const NOM_SENS = { couche: 'couché ─ (de gauche à droite)', debout: 'debout │ (de haut en bas)' };

export default {
  id: 'division',
  nom: 'La division',
  des: ['piece', 'nombre'],
  preparer(p) {
    for (const [a, b] of p.lab.murs()) p.lab.casser(a, b);
    const s = { x: 0, y: 0, l: p.lab.colonnes, h: p.lab.lignes };
    p.etat.salles = assezGrande(s) ? [s] : [];
    p.etat.porte = null;
  },
  *etapes(p) {
    const lab = p.lab;
    while (salleCourante(p)) {
      const s = salleCourante(p);
      const nom = `la salle de <b>${nomCase(lab, lab.index(s.x, s.y))}</b> à <b>${nomCase(lab, lab.index(s.x + s.l - 1, s.y + s.h - 1))}</b> (${s.l} × ${s.h})`;
      const zone = { zones: [s] };
      let sens = sensImpose(s);
      let pourquoi;
      if (sens) {
        pourquoi = `On coupe ${nom}. Elle est plus ${sens === 'debout' ? 'large que haute' : 'haute que large'} : le mur sera ${NOM_SENS[sens]}, en travers du côté long.`;
      } else {
        const v = yield { type: 'de', de: 'piece', montrer: zone, texte: `On coupe ${nom}. Elle est carrée : on lance la pièce pour le sens du mur. Pile = couché ─, face = debout │.` };
        sens = v === 'pile' ? 'couche' : 'debout';
        pourquoi = `${v === 'pile' ? 'Pile' : 'Face'} : le mur sera ${NOM_SENS[sens]}.`;
      }
      const places = (sens === 'debout' ? s.l : s.h) - 1;
      let k = 1;
      if (places > 1) {
        k = yield { type: 'de', de: 'nombre', cle: 'position', faces: places, montrer: zone, texte: `${pourquoi} Il y a ${places} places possibles : on lance le dé de la position, à ${places} faces (1 = la place la plus ${sens === 'debout' ? 'à gauche' : 'en haut'}).` };
      }
      const m = morceaux(lab, s, sens, k);
      yield {
        type: 'poser', a: m[0][0], b: m[0][1], montrer: { ...zone, murs: m.map(([a, b]) => ({ a, b, ton: 'bon' })) },
        texte: `${places > 1 ? `Le dé a dit ${k} : ` : `${pourquoi} Une seule place possible : `}on <b>pose un mur</b> de ${m.length} morceaux, d'un bord à l'autre de la salle. La salle est coupée en deux… plus aucun passage entre les deux moitiés !`,
      };
      const d = yield { type: 'de', de: 'nombre', cle: 'porte', faces: m.length, montrer: { murs: m.map(([a, b]) => ({ a, b, ton: 'attention' })) }, texte: `Il faut <b>une porte</b> dans ce mur, une seule. On lance le dé de la porte, à ${m.length} faces (1 = le morceau le plus ${sens === 'debout' ? 'en haut' : 'à gauche'}).` };
      const [a, b] = m[d - 1];
      const restes = (p.etat.salles || []).length; // après la pose, les deux moitiés assez grandes sont sur la pile
      yield {
        type: 'casser', a, b, montrer: { murs: [{ a, b, ton: 'bon' }] },
        texte: `Le dé a dit ${d} : on casse le morceau entre <b>${nomCase(lab, a)}</b> et <b>${nomCase(lab, b)}</b>. C'est la <b>seule porte</b> entre les deux moitiés.`
          + (restes ? ` Il reste ${restes} salle${restes > 1 ? 's' : ''} assez grande${restes > 1 ? 's' : ''} à couper.` : ' Toutes les salles sont des couloirs d\'une case de large : c\'est fini !'),
      };
    }
  },
  appliquer(p, a) {
    if (a.type === 'poser') {
      const lab = p.lab; const salles = p.etat.salles || (p.etat.salles = []);
      let i = salles.length - 1; let mur = null;
      for (; i >= 0; i--) { mur = murPar(lab, salles[i], a.a, a.b); if (mur) break; }
      if (!mur) { lab.fermer(a.a, a.b); p.etat.porte = [[a.a, a.b]]; return true; }
      for (const [u, v] of mur.morceaux) lab.fermer(u, v);
      const s = salles[i];
      const moities = mur.sens === 'couche'
        ? [{ x: s.x, y: s.y, l: s.l, h: mur.k }, { x: s.x, y: s.y + mur.k, l: s.l, h: s.h - mur.k }]
        : [{ x: s.x, y: s.y, l: mur.k, h: s.h }, { x: s.x + mur.k, y: s.y, l: s.l - mur.k, h: s.h }];
      salles.splice(i, 1);
      // la deuxième moitié (en bas / à droite) d'abord : la première (en haut / à gauche) sera coupée la prochaine
      for (const m of [moities[1], moities[0]]) if (assezGrande(m)) salles.push(m);
      p.etat.porte = mur.morceaux;
      return true;
    }
    if (a.type === 'casser') {
      p.lab.casser(a.a, a.b);
      if (p.etat.porte && p.etat.porte.some(([u, v]) => cle(u, v) === cle(a.a, a.b))) p.etat.porte = null;
      return true;
    }
    return false;
  },
  decrire(lab, a) {
    if (a.type === 'poser') return `poser un mur d'un bord à l'autre de la salle, en passant entre <b>${nomCase(lab, a.a)}</b> et <b>${nomCase(lab, a.b)}</b>`;
    if (a.type === 'casser') return `ouvrir la porte entre <b>${nomCase(lab, a.a)}</b> et <b>${nomCase(lab, a.b)}</b>`;
    return null;
  },
};
