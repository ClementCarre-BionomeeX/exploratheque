// SPDX-License-Identifier: LGPL-3.0-or-later
// Faire tourner le PROCESSEUR V2 construit avec des boîtes (étape B du processeur labyrinthe), et le juger. Module pur
// (aucun document) : sert au juge, à la vue « tic par tic » (vue-cpu2.js), aux livres et aux tests.
//
// Le processeur est un montage (la boîte PROCESSEUR-2 de l'enfant, ou celle de l'usine) : on le compile tel quel (boîtes
// rapides, RAM-256 en mémoire rapide, DÉ et LABYRINTHE-2 en périphériques), et on le pilote par ses broches (R,
// l'horloge, les lampes ÉCRAN, AFF, ARRÊT). Pour la vue, on lit ses pièces : reconnues par le nom de leur boîte, et les
// quatre REGISTRE-8 par le signal de l'UC-2 branché sur leur C (RI ← EI, RA ← EV, X ← EX, l'écran ← EE).
//
//   creerOrdinateur2(schema, boites, { rapide }) → ordi
//     ordi.charger(octets, { plan, graine })   remet au début (R), range les 256 octets dans la RAM-256, pose le labyrinthe
//                                              (tout fermé par défaut) et la graine du dé ; affiches = []
//     ordi.tic() / ordi.instruction() / ordi.executer(max) ; ordi.lab / ordi.de (les états des périphériques)
//     ordi.etat() → { phase, cp, ri, ra, x, acc, z, rs, sp, libre, adresse, bus, conflit, signaux, ecran, aff, arret, mem, tics,
//                     instructions }
//   rolesDe2(schema) ; verifierProcesseur2(niveau, schema, boites) → { ok, phrase, essais }
import { compiler } from './moteur.js';
import { SIGNAUX2, PROGRAMMES2, executer2, optionsDe2 } from './emulateur2.js';
import { poserPlan2, graineDe } from './peripheriques2.js';
import { planVide, nomCase } from './souris.js';

export const ROLES2 = { ram: 'RAM-256', cp: 'CP-8', acu: 'ACU-2', bus: 'BUS-8', uc: 'UC-2', seq: 'SÉQUENCEUR', pile: 'PILE', adr: 'ADRESSE', de: 'DÉ', lab: 'LABYRINTHE-2' };
/** Les registres reconnus par le signal de l'UC-2 qui les fait écouter */
const REGISTRES = { ri: 'EI', ra: 'EV', x: 'EX', ecran: 'EE' };

export function rolesDe2(schema) {
  const r = {};
  for (const [role, nom] of Object.entries(ROLES2)) {
    const p = schema.pieces.find((x) => x.type === 'boite' && x.boite === nom);
    if (p) r[role] = p.id;
  }
  if (r.uc) {
    for (const [role, sig] of Object.entries(REGISTRES)) {
      const f = schema.fils.find((x) => x.de[0] === r.uc && x.de[1] === sig && x.vers[1] === 'C' && (schema.pieces.find((p) => p.id === x.vers[0]) || {}).boite === 'REGISTRE-8');
      if (f) r[role] = f.vers[0];
    }
  }
  return r;
}

export function creerOrdinateur2(schema, boites, { rapide = true } = {}) {
  const sim = compiler(schema, boites, { rapide, memoires: true });
  const roles = rolesDe2(schema);
  const lire = (id, br) => (id ? sim.lire(id, br) : 0);
  let instables = 0;
  const calmer = () => { if (!sim.stabiliser().stable) instables++; };
  const lampe = (nom) => sim.lampe(`s-${nom}`);
  const lab = roles.lab ? sim.peripherique(roles.lab) : null;
  const de = roles.de ? sim.peripherique(roles.de) : null;
  const o = {
    sim, roles, schema, affiches: [], tics: 0, instructions: 0, lab, de, signaux: SIGNAUX2,
    get arrete() { return lampe('ARRÊT') === 1; },
    get instables() { return instables; },
    get phase() {
      if (this.arrete) return -1;
      if (!roles.seq) return o.tics % 3;
      return lire(roles.seq, 'T0') ? 0 : lire(roles.seq, 'T1') ? 1 : lire(roles.seq, 'T2') ? 2 : -1;
    },
    charger(octets, { plan = null, graine = 1 } = {}) {
      const poser = () => { if (lab) poserPlan2(lab, plan || planVide('tout fermé')); if (de) graineDe(de, graine); sim.aFaire = null; };
      poser();
      // la RAM vidée AVANT le R : le battement d'horloge du R ne relit pas le programme d'avant (RI comme neuf)
      if (roles.ram) sim.remplirMemoire(roles.ram, new Array(256).fill(0));
      sim.reglerNoms({ R: 1, H: 0 }); calmer();
      sim.horloge(1); calmer(); sim.horloge(0); calmer();
      sim.reglerNoms({ R: 0 }); calmer();
      const m = new Array(256).fill(0);
      (octets || []).slice(0, 256).forEach((x, k) => { m[k] = x & 255; });
      if (roles.ram) sim.remplirMemoire(roles.ram, m);
      // (le R a fait battre l'horloge une fois : on remet le labyrinthe et le dé comme neufs)
      poser(); calmer();
      o.affiches = []; o.tics = 0; o.instructions = 0;
      return o;
    },
    tic() {
      const aff = lampe('AFF');
      const debut = o.phase === 0;
      sim.horloge(1); calmer();
      if (aff) o.affiches.push(lampe('ÉCRAN'));
      sim.horloge(0); calmer();
      o.tics++;
      if (debut) o.instructions++;
      return o;
    },
    instruction() { let k = 0; do { o.tic(); k++; } while (o.phase > 0 && k < 6); return o; },
    executer(max = 5000) { for (let k = 0; k < max && !o.arrete; k++) o.instruction(); return o; },
    mem() { const c = roles.ram && sim.memoire(roles.ram); return c ? Array.from(c) : new Array(256).fill(0); },
    etat() {
      const signaux = {};
      for (const s of SIGNAUX2) signaux[s.nom] = lire(roles.uc, s.nom);
      const phase = o.phase;
      return {
        phase, cp: lire(roles.cp, 'CP'), ri: lire(roles.ri, 'Q'), ra: lire(roles.ra, 'Q'), x: lire(roles.x, 'Q'), acc: lire(roles.acu, 'ACC'), z: lire(roles.acu, 'Z'),
        rs: lire(roles.acu, 'Rs'), sp: lire(roles.pile, 'HAUT'), libre: lire(roles.pile, 'LIBRE'), adresse: lire(roles.adr, 'AD'), bus: lire(roles.bus, 'BUS'),
        conflit: lire(roles.bus, 'CONFLIT'), signaux, ecran: lampe('ÉCRAN'), aff: lampe('AFF'), arret: o.arrete, mem: o.mem(), tics: o.tics, instructions: o.instructions,
        reponseLab: lire(roles.lab, 'S'), de: lire(roles.de, 'S'),
      };
    },
  };
  sim.stabiliser();
  return o;
}

const liste = (t) => (t.length ? t.slice(0, 12).join(', ') + (t.length > 12 ? '…' : '') : 'rien');
/** Un résumé du labyrinthe (pour comparer) : les murs cassés et les marques */
const etatLab = (l) => ({ ouverts: l.plan.ouverts.join(), marques: Array.from(l.marques).join() });

/**
 * Le juge du processeur v2 : chaque programme de PROGRAMMES2 est rangé dans la RAM-256 du montage, joué, et comparé à
 * l'ordinateur de référence (emulateur2.js) : affichages, arrêt, nombre de tics, les 256 cases, le labyrinthe. La phrase
 * dit un RÉSULTAT, jamais le montage.
 */
export function verifierProcesseur2(niveau, schema, boites) {
  const compte = (nom) => schema.pieces.filter((p) => p.type === 'boite' && p.boite === nom).length;
  if (compte('RAM-256') !== 1) return { ok: false, phrase: compte('RAM-256') ? 'Ton processeur a plusieurs RAM-256 : il en faut UNE seule, pour le programme, les nombres et la pile.' : 'Ton processeur n\'a pas de RAM-256 : il en faut une (256 cases) pour ranger le programme, les nombres et la pile.' };
  if (!boites['RAM-256'] || !boites['RAM-256'].modele) return { ok: false, phrase: 'Ta RAM-256 n\'est pas encore une mémoire rapide : réussis son niveau dans l\'arbre (ou prends celle de l\'usine).' };
  if (compte('UC-2') !== 1) return { ok: false, phrase: 'Il faut une UC-2 (une seule) : l\'UC d\'avant ne connaît pas les instructions de deux octets.' };
  for (const [nom, quoi] of [['DÉ', 'le dé'], ['LABYRINTHE-2', 'le labyrinthe']]) {
    if (compte(nom) !== 1) return { ok: false, phrase: compte(nom) ? `Ton processeur a plusieurs ${nom} : un seul, s'il te plaît !` : `Il manque ${quoi} (boîte d'usine 🔒 ${nom}, dans la réserve).` };
  }
  const ordi = creerOrdinateur2(schema, boites);
  const essais = [];
  for (const id of niveau.verif.programmes2) {
    const p = PROGRAMMES2.find((x) => x.id === id);
    const opt = optionsDe2(p);
    const ref = executer2(p.octets, 3000, opt);
    ordi.charger(p.octets, optionsDe2(p));
    const maxTics = ref.tics + 9;
    while (!ordi.arrete && ordi.tics < maxTics) ordi.tic();
    const mem = ordi.mem();
    const e = { programme: p, attendu: { affiches: ref.affiches, tics: ref.tics }, obtenu: { affiches: ordi.affiches.slice(), arret: ordi.arrete, tics: ordi.tics } };
    essais.push(e);
    const nom = `Avec le programme « ${p.titre} » (${p.phrase})`;
    if (ordi.instables) return { ok: false, essais, phrase: `${nom}, ton processeur n'arrête pas de changer : il oscille. Une boucle sans bascule quelque part ?` };
    const aff = e.obtenu.affiches.slice(0, ref.affiches.length + 3);
    if (aff.join() !== ref.affiches.join()) return { ok: false, essais, phrase: `${nom}, ton processeur affiche ${liste(aff)} au lieu de ${liste(ref.affiches)}.` };
    if (!ordi.arrete) return { ok: false, essais, phrase: `${nom}, ton processeur affiche bien ${liste(ref.affiches)}, mais il ne s'arrête pas (ARRÊT devrait s'allumer après ${ref.tics} tics).` };
    if (ordi.tics !== ref.tics) return { ok: false, essais, phrase: `${nom}, ton processeur s'arrête après ${ordi.tics} tics au lieu de ${ref.tics} (3 tics par instruction).` };
    const k = mem.findIndex((x, i) => x !== ref.mem[i]);
    if (k >= 0) return { ok: false, essais, phrase: `${nom}, à la fin, la case ${k} de la mémoire vaut ${mem[k]} au lieu de ${ref.mem[k]}.` };
    if (ordi.lab) {
      const a = etatLab(ref.lab), b = etatLab(ordi.lab);
      if (a.ouverts !== b.ouverts) return { ok: false, essais, phrase: `${nom}, à la fin, les murs du labyrinthe ne sont pas ceux qu'on attendait (${ordi.lab.casses} mur${ordi.lab.casses > 1 ? 's' : ''} cassé${ordi.lab.casses > 1 ? 's' : ''} au lieu de ${ref.lab.casses}).` };
      if (a.marques !== b.marques) { const c = ref.lab.marques.findIndex((x, i) => x !== ordi.lab.marques[i]); return { ok: false, essais, phrase: `${nom}, à la fin, la marque de la case ${nomCase(c)} vaut ${ordi.lab.marques[c]} au lieu de ${ref.lab.marques[c]}.` }; }
    }
    e.ok = true;
  }
  return { ok: true, essais, phrase: `Les ${essais.length} programmes d'essai tournent exactement comme sur l'ordinateur de référence : mêmes affichages, même arrêt, même mémoire, même labyrinthe !` };
}
