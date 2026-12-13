// SPDX-License-Identifier: LGPL-3.0-or-later
// L'interprète du mode « 🐭 Sortir » : fait marcher la souris dans un labyrinthe, bloc par bloc.
// Pas besoin de Blockly (données seulement) : sert à l'atelier, aux défis et aux tests (node).
//
//   const S = sceneSouris({ sorte: 'parfait', fabrique: 'backtracker', colonnes: 7, lignes: 7, graine: 3, depart: 'coin' });
//   const m = nouvelleSouris(S);                 // { c, r, compteur, traits, vues, pas, virages, trace }
//   const gen = executerSouris(json, S, m);      // gen.next() → { value: { id, texte, action, ok?, fin? }, done }
//     action : { type: 'pas' | 'bosse' | 'tourner' | 'craie' | 'compteur' } ou null
//     fin    : 'sortie' (🧀 atteint : le programme s'arrête tout seul), 'rond' (la souris tourne en rond),
//              'sans-carte' (« un pas sur le plus court chemin » sans avoir regardé la carte)
//   Vue d'en haut : « 🗺️ regarder la carte » range dans m.chemin le plus court chemin (A*) de sa case au fromage,
//   et m.explorees le nombre de cases qu'A* a sorties de sa liste ; « 🐭 un pas sur le plus court chemin » le suit.
//   lancerSouris(json, S) → { fin: 'sortie' | 'rond' | 'fini' | 'trop-long' | 'sans-depart', pas, virages, vues, etapes, souris }
//
// Tourner en rond : la souris ne tire jamais au hasard. Si elle se retrouve dans EXACTEMENT la même situation
// (même bloc, mêmes tours de « répéter », même case, même regard, même compteur, et ni trait de craie ni case vue
// en plus), tout ce qui suit recommencera pareil, pour toujours : on l'arrête gentiment. Les traits de craie et les
// cases vues ne font que s'ajouter : leur NOMBRE suffit pour savoir que rien n'a changé.

import { Labyrinthe, nomCase, DIRECTIONS } from '../boite/modele.js';
import { scene as sceneChemins } from '../chemins/labyrinthes.js';
import { chapeaux } from './interprete.js';
import { CONDITIONS_SOURIS, QUARTS, texteConditionSouris } from './definitions-souris.js';
import { etoile } from '../chemins/chercheurs.js';

const ORDRE = DIRECTIONS.map((d) => d.nom); // nord, est, sud, ouest
const cle = Labyrinthe.cle;
export const MAX_ETAPES_SOURIS = 200000;
/** Le regard de départ de la souris */
export const REGARD_DEPART = 'est';

class Sortir { }
class Arret { }
class Fin { constructor(fin) { this.fin = fin; } }

/**
 * Un labyrinthe pour la souris : { lab, depart, sortie, sorte, fabrique, graine }.
 * depart : 'coin' (🏠 en A1) ou 'milieu' (🏠 au milieu) ; le fromage 🧀 est toujours dans le coin en bas à droite.
 */
export function sceneSouris({ sorte = 'parfait', fabrique = 'backtracker', colonnes = 7, lignes = 7, graine = 1, depart = 'coin' } = {}) {
  const S = sceneChemins(sorte === 'tresse' ? 'tresse' : 'parfait', colonnes, lignes, graine, fabrique);
  const d = depart === 'milieu' ? S.lab.index(Math.floor((colonnes - 1) / 2), Math.floor((lignes - 1) / 2)) : 0;
  return { lab: S.lab, depart: d, sortie: S.lab.n - 1, sorte, fabrique, graine, ouDepart: depart };
}

export function nouvelleSouris(S, regard = REGARD_DEPART) {
  return { c: S.depart, r: ORDRE.indexOf(regard), compteur: 0, traits: {}, nbTraits: 0, vues: new Set([S.depart]), pas: 0, virages: 0, trace: [S.depart], bosses: 0, chemin: null, explorees: 0, cartes: 0 };
}

const nomRegard = { nord: 'le nord ↑', est: 'l\'est →', sud: 'le sud ↓', ouest: 'l\'ouest ←' };
export const regardDe = (m) => ORDRE[m.r];
const signe = (n) => (n > 0 ? `+${n}` : `${n}`.replace('-', '−'));

export function* executerSouris(json, S, m) {
  const { lab } = S;
  const nom = (c) => `<b>${nomCase(lab, c)}</b>`;
  const tours = [];          // les tours en cours des blocs « répéter » (pour reconnaître la même situation)
  const deja = new Set();    // les situations déjà vues
  const champ = (b, n) => (b.fields ? b.fields[n] : undefined);
  const sous = (b, n) => (b.inputs && b.inputs[n] ? b.inputs[n].block || null : null);

  /** La case de ce côté (par rapport au regard), ou null (bord) */
  const caseCote = (cote) => lab.voisin(m.c, ORDRE[(m.r + QUARTS[cote]) % 4]);
  const ouvertCote = (cote) => { const v = caseCote(cote); return v !== null && lab.ouvert(m.c, v); };
  const traitsCote = (cote) => (ouvertCote(cote) ? m.traits[cle(m.c, caseCote(cote))] || 0 : null);

  function vrai(sujet, cond) {
    if (sujet === 'compteur') return { zero: m.compteur === 0, 'pas-zero': m.compteur !== 0, positif: m.compteur > 0, negatif: m.compteur < 0 }[cond] || false;
    if (sujet === 'moi') return cond === 'fromage' ? m.c === S.sortie : m.c !== S.sortie;
    if (!(sujet in QUARTS)) return false;
    switch (cond) {
      case 'passage': return ouvertCote(sujet);
      case 'mur': return !ouvertCote(sujet);
      case 'traits-0': case 'traits-1': case 'traits-2': { const t = traitsCote(sujet); return t !== null && Math.min(t, 2) === Number(cond.slice(7)); }
      // une case « vue » : la souris y est déjà passée (seulement s'il y a un passage : à travers un mur, on ne voit rien)
      case 'vue': return ouvertCote(sujet) && m.vues.has(caseCote(sujet));
      case 'pas-vue': return ouvertCote(sujet) && !m.vues.has(caseCote(sujet));
      default: return false;
    }
  }

  function situation(b) {
    return `${b.id}|${tours.join(',')}|${m.c}|${m.r}|${m.compteur}|${m.nbTraits}|${m.vues.size}|${m.chemin ? 1 : 0}`;
  }
  /** Chaque évènement : on regarde si la souris est déjà passée par exactement cette situation */
  function evt(b, texte, extra = {}) {
    const k = situation(b);
    if (deja.has(k)) return { id: b.id, texte, ...extra, rond: true };
    deja.add(k);
    return { id: b.id, texte, ...extra };
  }
  function* emettre(e) {
    if (e.rond) {
      yield { id: e.id, texte: e.texte, action: e.action || null, fin: 'rond' };
      throw new Fin('rond');
    }
    yield e;
  }

  function* suite(b) { while (b) { if (b.enabled !== false) yield* instruction(b); b = b.next ? b.next.block : null; } }
  function* boucle(corps) {
    try { yield* suite(corps); } catch (e) { if (e instanceof Sortir) return false; throw e; }
    return true;
  }

  function* instruction(b) {
    switch (b.type) {
      case 's_avancer': {
        const v = caseCote('devant');
        if (v === null || !lab.ouvert(m.c, v)) {
          m.bosses++;
          yield* emettre(evt(b, `Aïe ! Il y a un mur devant moi (je regarde vers ${nomRegard[ORDRE[m.r]]}) : je ne bouge pas.`, { action: { type: 'bosse' } }));
          break;
        }
        const de = m.c;
        m.c = v; m.pas++; m.trace.push(v);
        const neuve = !m.vues.has(v); m.vues.add(v);
        if (v === S.sortie) {
          yield { id: b.id, texte: `J'avance en ${nom(v)}… 🧀 <b>Le fromage !</b> Je suis sortie en <b>${m.pas} pas</b>.`, action: { type: 'pas', de, c: v }, fin: 'sortie' };
          throw new Fin('sortie');
        }
        yield* emettre(evt(b, `J'avance en ${nom(v)}${neuve ? '' : ' (je connais déjà cette case)'}.`, { action: { type: 'pas', de, c: v } }));
        break;
      }
      case 's_tourner': {
        const s = champ(b, 'SENS');
        const q = s === 'gauche' ? 3 : s === 'demi-tour' ? 2 : 1;
        m.r = (m.r + q) % 4; m.virages++;
        const t = s === 'gauche' ? 'Je tourne à <b>gauche</b>' : s === 'demi-tour' ? 'Je fais <b>demi-tour</b>' : 'Je tourne à <b>droite</b>';
        yield* emettre(evt(b, `${t} : je regarde vers ${nomRegard[ORDRE[m.r]]}.`, { action: { type: 'tourner' } }));
        break;
      }
      case 's_compteur': {
        const n = Number(champ(b, 'N')) || 0;
        m.compteur += n;
        yield* emettre(evt(b, `Compteur de virages ${signe(n)} : il vaut maintenant <b>${signe(m.compteur)}</b>.`, { action: { type: 'compteur' } }));
        break;
      }
      case 's_compteur_zero': m.compteur = 0; yield* emettre(evt(b, 'Le compteur de virages revient à <b>0</b>.', { action: { type: 'compteur' } })); break;
      case 's_craie': {
        const cote = champ(b, 'COTE') || 'devant';
        const v = caseCote(cote);
        if (v === null || !lab.ouvert(m.c, v)) { yield* emettre(evt(b, `Tracer un trait ${cote === 'derriere' ? 'derrière' : cote === 'devant' ? 'devant' : `à ${cote}`} : il y a un mur, pas de couloir. Rien à faire.`)); break; }
        const k = cle(m.c, v);
        m.traits[k] = (m.traits[k] || 0) + 1; m.nbTraits++;
        yield* emettre(evt(b, `✏️ Un trait de craie sur le couloir vers ${nom(v)} : il en a maintenant <b>${m.traits[k]}</b>.`, { action: { type: 'craie', a: m.c, b: v } }));
        break;
      }
      case 's_tant_que': {
        const su = champ(b, 'SUJET'); const co = champ(b, 'COND');
        for (;;) {
          const ok = vrai(su, co);
          yield* emettre(evt(b, ok ? `tant que « ${texteConditionSouris(su, co)} » : c'est <b>vrai</b>, on fait l'intérieur` : `tant que « ${texteConditionSouris(su, co)} » : c'est <b>faux</b>, la boucle s'arrête`, { ok }));
          if (!ok) break;
          if (!(yield* boucle(sous(b, 'FAIRE')))) break;
        }
        break;
      }
      case 's_si': case 's_si_sinon': {
        const su = champ(b, 'SUJET'); const co = champ(b, 'COND');
        const ok = vrai(su, co);
        const t = texteConditionSouris(su, co);
        yield* emettre(evt(b, ok ? `si « ${t} » : c'est <b>vrai</b>${b.type === 's_si' ? ', on fait l\'intérieur' : ', on fait le premier morceau'}` : `si « ${t} » : c'est <b>faux</b>${b.type === 's_si' ? ', on passe' : ', on fait le morceau « sinon »'}`, { ok }));
        if (ok) yield* suite(sous(b, 'ALORS'));
        else if (b.type === 's_si_sinon') yield* suite(sous(b, 'SINON'));
        break;
      }
      case 'repeter': {
        const n = Math.max(0, Math.floor(Number(champ(b, 'N'))) || 0);
        tours.push(0);
        try {
          for (let k = 1; k <= n; k++) {
            tours[tours.length - 1] = k;
            yield* emettre(evt(b, `répéter : tour ${k} sur ${n}`, { ok: true }));
            if (!(yield* boucle(sous(b, 'FAIRE')))) break;
          }
        } finally { tours.pop(); }
        if (!n) yield* emettre(evt(b, 'répéter 0 fois : rien à faire', { ok: false }));
        break;
      }
      case 's_carte': {
        const r = etoile(lab, m.c, S.sortie, { film: false });
        m.chemin = r.chemin; m.explorees = r.explorees; m.cartes++;
        const n = m.chemin ? m.chemin.length - 1 : 0;
        yield* emettre(evt(b, m.chemin
          ? `🗺️ Je regarde la carte d'en haut. Avec <b>A*</b>, j'ai sorti ${r.explorees} case${r.explorees > 1 ? 's' : ''} de la liste : le plus court chemin jusqu'au fromage fait <b>${n} pas</b> (les flèches).`
          : '🗺️ Je regarde la carte d\'en haut… il n\'y a aucun chemin jusqu\'au fromage !', { action: { type: 'carte' } }));
        break;
      }
      case 's_vers_sortie': {
        if (!m.chemin) {
          yield { id: b.id, texte: 'Un pas sur le plus court chemin ? Mais je ne connais pas le chemin : je n\'ai pas regardé la carte ! Il faut d\'abord le bloc <b>🗺️ regarder la carte d\'en haut</b>.', action: null, fin: 'sans-carte' };
          throw new Fin('sans-carte');
        }
        // la case suivante du chemin ; si la souris n'est plus dessus (elle s'est promenée), elle relit la carte
        let k = m.chemin.indexOf(m.c);
        if (k < 0) { m.chemin = etoile(lab, m.c, S.sortie, { film: false }).chemin; k = 0; }
        const v = m.chemin && m.chemin[k + 1];
        if (v === undefined) { yield* emettre(evt(b, 'Je suis au bout du chemin : pas de pas à faire.')); break; }
        const vers = ORDRE.findIndex((d) => lab.voisin(m.c, d) === v);
        let tourne = '';
        if (vers !== m.r) {
          const q = (vers - m.r + 4) % 4;
          tourne = q === 1 ? 'je tourne à droite, ' : q === 3 ? 'je tourne à gauche, ' : 'je fais demi-tour, ';
          m.r = vers; m.virages++;
        }
        const de = m.c;
        m.c = v; m.pas++; m.trace.push(v); m.vues.add(v);
        if (v === S.sortie) {
          yield { id: b.id, texte: `Plus court chemin : ${tourne}j'avance en ${nom(v)}… 🧀 <b>Le fromage !</b> Je suis sortie en <b>${m.pas} pas</b>.`, action: { type: 'pas', de, c: v }, fin: 'sortie' };
          throw new Fin('sortie');
        }
        yield* emettre(evt(b, `Plus court chemin : ${tourne}j'avance en ${nom(v)}. Encore ${m.chemin.length - 2 - k} pas.`, { action: { type: 'pas', de, c: v } }));
        break;
      }
      case 'sortir': yield* emettre(evt(b, 'sortir de la boucle')); throw new Sortir();
      case 'arreter': yield* emettre(evt(b, 'arrêter le programme')); throw new Arret();
      default: yield* emettre(evt(b, `(ce bloc ne sert pas à la souris : ${b.type})`));
    }
  }

  for (const h of chapeaux(json)) {
    yield { id: h.id, texte: `🏁 On lance le programme ! Je suis en ${nom(m.c)} (🏠), je regarde vers ${nomRegard[ORDRE[m.r]]}. Le fromage 🧀 est en ${nom(S.sortie)}.`, action: null };
    try { yield* suite(h.next ? h.next.block : null); } catch (e) {
      if (e instanceof Fin) return;
      if (!(e instanceof Arret) && !(e instanceof Sortir)) throw e;
    }
    if (m.c === S.sortie) return;
  }
}

/** Tout le programme d'un coup, sans écran */
export function lancerSouris(json, S, { max = MAX_ETAPES_SOURIS, regard = REGARD_DEPART } = {}) {
  const m = nouvelleSouris(S, regard);
  const res = (fin, etapes) => ({ fin, etapes, pas: m.pas, virages: m.virages, vues: m.vues.size, souris: m });
  if (!chapeaux(json).length) return res('sans-depart', 0);
  if (S.depart === S.sortie) return res('sortie', 0);
  const gen = executerSouris(json, S, m);
  let etapes = 0;
  for (;;) {
    const r = gen.next();
    if (r.done) return res(m.c === S.sortie ? 'sortie' : 'fini', etapes);
    etapes++;
    if (r.value.fin) return res(r.value.fin, etapes);
    if (etapes > max) return res('trop-long', etapes);
  }
}

/** Le verdict du juge, en mots : { ton, texte } */
export function verdictSouris(r, S) {
  const n = (x, mot) => `${x} ${mot}${x > 1 && !mot.endsWith('s') ? 's' : ''}`;
  const compte = `${n(r.pas, 'pas')}, ${n(r.vues, 'case')} visitée${r.vues > 1 ? 's' : ''} sur ${S.lab.n}, ${n(r.virages, 'virage')}`;
  if (r.fin === 'sortie') return { ton: 'bon', texte: `🧀 <b>Oui, la souris est sortie</b> en ${n(r.pas, 'pas')} ! (${compte})` };
  if (r.fin === 'rond') {
    const tresse = S.sorte === 'tresse';
    return { ton: 'attention', texte: `🔁 <b>La souris tourne en rond.</b> Elle est revenue exactement dans la même situation qu'avant : même case, même regard, même compteur, et le même endroit du programme. Tout va donc recommencer pareil, pour toujours : je l'ai arrêtée gentiment. (${compte})<br>${tresse ? 'Dans un labyrinthe <b>tressé</b>, il y a des boucles : une souris qui suit le mur peut tourner autour d\'une <b>île</b> (un morceau de murs qui ne touche pas le bord) sans jamais en sortir. Essaie le compteur de virages (Pledge) ou la craie (Trémaux) !' : 'Regarde le bloc allumé : est-ce que ta souris refait toujours le même tour ?'}` };
  }
  if (r.fin === 'trop-long') return { ton: 'attention', texte: `🛑 Au bout de ${MAX_ETAPES_SOURIS} étapes, la souris n'était toujours pas sortie : je l'ai arrêtée. (${compte})` };
  if (r.fin === 'sans-carte') return { ton: 'erreur', texte: `🗺️ <b>La souris ne connaît pas le chemin</b> : elle doit d'abord <b>regarder la carte d'en haut</b> avant de faire « un pas sur le plus court chemin ». (${compte})` };
  if (r.fin === 'sans-depart') return { ton: 'attention', texte: 'Il manque le bloc <b>🏁 Quand je lance le programme</b>.' };
  return { ton: 'erreur', texte: `🏁 Le programme est fini, mais <b>la souris n'est pas sortie</b> : elle est en ${nomCase(S.lab, r.souris.c)}, et le fromage en ${nomCase(S.lab, S.sortie)}. (${compte})<br>Il faut sans doute une boucle (« tant que je ne suis pas sur le fromage »).` };
}

export { CONDITIONS_SOURIS, ORDRE };

/** Combien de blocs sous « Quand je lance » (chaque ligne compte 1, un bloc en C aussi, 🏁 non) */
export function compterSouris(json) {
  let n = 0;
  const voir = (b) => { if (!b) return; n++; for (const i of Object.values(b.inputs || {})) voir(i.block); if (b.next) voir(b.next.block); };
  for (const h of chapeaux(json)) voir(h.next && h.next.block);
  return n;
}

/** Un labyrinthe tressé (départ au milieu) où la main droite tourne autour d'une île : la première graine qui marche */
const iles = new Map();
export function sceneIle(taille = 7, mainDroite) {
  const k = taille;
  if (!iles.has(k)) {
    for (let g = 1; g < 400; g++) {
      const S = sceneSouris({ sorte: 'tresse', colonnes: taille, lignes: taille, graine: g, depart: 'milieu' });
      if (lancerSouris(mainDroite, S).fin === 'rond') { iles.set(k, g); break; }
    }
  }
  return { sorte: 'tresse', fabrique: 'backtracker', taille, depart: 'milieu', graine: iles.get(k) || 1 };
}
