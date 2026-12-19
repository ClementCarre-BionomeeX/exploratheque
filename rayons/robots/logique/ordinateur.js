// SPDX-License-Identifier: LGPL-3.0-or-later
// Faire tourner le PROCESSEUR construit avec des boîtes (vague 4), et le juger. Module pur (aucun document) : sert au
// juge, à la vue « tic par tic », aux livres, aux tests, et à la vague 5 (programmer son processeur en blocs).
//
// Le processeur est un montage (le schéma de la boîte PROCESSEUR de l'enfant, ou celui de l'usine) : on le compile
// tel quel (ses boîtes rapides et sa RAM-16 en mémoire rapide), et on le pilote par ses broches : R (remettre au
// début), l'horloge, les lampes ÉCRAN, AFF, ARRÊT. Pour la vue, on lit aussi ses pièces (CP, RI, ACU, BUS, UC…)
// reconnues par le nom de leur boîte.
//
// API (pour la vague 5) :
//   creerOrdinateur(schema, boites, { rapide }) → ordi   (rapide: false = tout en portes de base, sauf la RAM)
//     ordi.charger(octets, plan?)   remet au début (R) puis range le programme (16 octets) dans la RAM-16 ; affiches = [] ;
//                            processeur labyrinthe : la souris revient au départ (de ce plan, s'il est donné)
//     ordi.souris            l'état de la souris du périphérique (souris.js), ou null ; ordi.signaux : les signaux de son UC
//     ordi.tic()             un temps : l'horloge monte (les pièces qui écoutent prennent) puis redescend
//     ordi.instruction()     des tics jusqu'au prochain « chercher » (ou l'arrêt)
//     ordi.executer(max)     jusqu'à l'arrêt (au plus max instructions) → ordi.affiches
//     ordi.etat()            { phase (0, 1, 2 ; −1 = arrêté), cp, code, adr, ri, acc, z, bus, adresse, signaux, ecran,
//                              aff, arret, mem (les 16 cases), tics, instructions }
//     ordi.affiches          les nombres affichés, dans l'ordre ; ordi.arrete ; ordi.tics ; ordi.sim ; ordi.roles
//   rolesDe(schema) → { ram, cp, ri, acu, bus, uc, seq, … } : l'id de la pièce de chaque boîte (la première)
//   verifierProcesseur(niveau, schema, boites) → { ok, phrase, essais: [{ programme, attendu, obtenu, ok }] }
import { compiler } from './moteur.js';
import { SIGNAUX, SIGNAUX_SOURIS, executer as executerReference, PROGRAMMES, PROGRAMMES_SOURIS } from './emulateur.js';
import { FIXES } from './labyrinthe5.js';
import { poserPlan, resume as resumeSouris, nomCase } from './souris.js';

// (le processeur labyrinthe : l'UC est une UC-SOURIS, et le périphérique LABYRINTHE est posé sur le plan)
export const ROLES = { ram: 'RAM-16', cp: 'CP', ri: 'RI', acu: 'ACU', bus: 'BUS', uc: ['UC', 'UC-SOURIS'], seq: 'SÉQUENCEUR', lab: 'LABYRINTHE' };
const TOUS_PROGRAMMES = [...PROGRAMMES, ...PROGRAMMES_SOURIS];

export function rolesDe(schema) {
  const r = {};
  for (const [role, nom] of Object.entries(ROLES)) {
    const noms = [].concat(nom);
    const p = schema.pieces.find((x) => x.type === 'boite' && noms.includes(x.boite));
    if (p) { r[role] = p.id; if (role === 'uc' && p.boite === 'UC-SOURIS') r.ucSouris = true; }
  }
  // le registre de l'écran : celui qui nourrit la lampe ÉCRAN
  const f = schema.fils.find((x) => x.vers[0] === 's-ÉCRAN');
  if (f) r.ecran = f.de[0];
  return r;
}

export function creerOrdinateur(schema, boites, { rapide = true } = {}) {
  // sans rapide : tout porte par porte, sauf la RAM (une mémoire rapide, pour pouvoir y ranger le programme)
  const sim = compiler(schema, boites, { rapide, memoires: true });
  const roles = rolesDe(schema);
  const lire = (id, br) => (id ? sim.lire(id, br) : 0);
  let instables = 0;
  const calmer = () => { if (!sim.stabiliser().stable) instables++; };
  const lampe = (nom) => sim.lampe(`s-${nom}`);
  const souris = roles.lab ? sim.peripherique(roles.lab) : null;
  const signaux = roles.ucSouris ? SIGNAUX_SOURIS : SIGNAUX;
  const o = {
    sim, roles, schema, affiches: [], tics: 0, instructions: 0, souris, signaux,
    get arrete() { return lampe('ARRÊT') === 1; },
    get instables() { return instables; },
    /** Le temps en cours : 0, 1, 2 (T0, T1, T2), −1 si arrêté ; sans séquenceur reconnu : compté à la main */
    get phase() {
      if (this.arrete) return -1;
      if (!roles.seq) return o.tics % 3;
      return lire(roles.seq, 'T0') ? 0 : lire(roles.seq, 'T1') ? 1 : lire(roles.seq, 'T2') ? 2 : -1;
    },
    charger(octets, plan = null) {
      if (souris) { poserPlan(souris, plan || souris.plan); sim.aFaire = null; }
      // la RAM vidée AVANT le R : le battement d'horloge du R ne relit pas le programme d'avant (RI comme neuf)
      if (roles.ram) sim.remplirMemoire(roles.ram, new Array(16).fill(0));
      sim.reglerNoms({ R: 1, H: 0 }); calmer();
      sim.horloge(1); calmer(); sim.horloge(0); calmer();
      sim.reglerNoms({ R: 0 }); calmer();
      const m = new Array(16).fill(0);
      (octets || []).slice(0, 16).forEach((x, k) => { m[k] = x & 255; });
      if (roles.ram) sim.remplirMemoire(roles.ram, m);
      calmer();
      // (le R a fait battre l'horloge une fois : la souris n'a pas bougé, R remet tout au calme, mais on la remet quand même)
      if (souris) { poserPlan(souris, souris.plan); sim.aFaire = null; calmer(); }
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
    instruction() {
      let k = 0;
      do { o.tic(); k++; } while (o.phase > 0 && k < 6);
      return o;
    },
    executer(max = 300) {
      for (let k = 0; k < max && !o.arrete; k++) o.instruction();
      return o;
    },
    mem() { const c = roles.ram && sim.memoire(roles.ram); return c ? Array.from(c) : new Array(16).fill(0); },
    etat() {
      const code = lire(roles.ri, 'CODE'), adr = lire(roles.ri, 'ADR');
      const signaux = {};
      for (const s of o.signaux) signaux[s.nom] = lire(roles.uc, s.nom);
      const phase = o.phase;
      return {
        phase, cp: lire(roles.cp, 'CP'), code, adr, ri: (code << 4) | adr, acc: lire(roles.acu, 'ACC'), z: lire(roles.acu, 'Z'),
        bus: lire(roles.bus, 'BUS'), conflit: lire(roles.bus, 'CONFLIT'), adresse: phase === 0 ? lire(roles.cp, 'CP') : adr, signaux,
        ecran: lampe('ÉCRAN'), aff: lampe('AFF'), arret: o.arrete, mem: o.mem(), tics: o.tics, instructions: o.instructions,
        souris: souris ? { ...resumeSouris(souris), dernier: souris.dernier, reponse: lire(roles.lab, 'S'), q: lire(roles.lab, 'Q') } : null,
      };
    },
  };
  sim.stabiliser();
  return o;
}

const DIR = ['le nord', 'l\'est', 'le sud', 'l\'ouest'];
/** Les nombres en mots : « 3, 2, 1, 0 » (ou « rien ») */
const liste = (t) => (t.length ? t.join(', ') : 'rien');

/**
 * Le juge du processeur : chaque programme de référence est rangé dans la RAM-16 du montage, joué depuis le début,
 * et comparé à l'ordinateur de référence (emulateur.js) : ce qui s'affiche, l'arrêt, puis les 16 cases de la mémoire.
 * La phrase dit ce qui ne va pas (un RÉSULTAT), jamais le montage.
 */
export function verifierProcesseur(niveau, schema, boites) {
  const rams = schema.pieces.filter((p) => p.type === 'boite' && p.boite === 'RAM-16');
  if (rams.length !== 1) return { ok: false, phrase: rams.length ? 'Ton processeur a plusieurs RAM-16 : il en faut UNE seule, qui garde le programme ET les nombres (le juge y range ses programmes).' : 'Ton processeur n\'a pas de RAM-16 : il en faut une pour ranger le programme et les nombres (le juge y range ses programmes).' };
  if (!boites['RAM-16'] || !boites['RAM-16'].modele) return { ok: false, phrase: 'Ta RAM-16 n\'est pas encore une mémoire rapide : réussis son niveau dans l\'arbre (ou prends celle de l\'usine).' };
  if (niveau.souris) {
    const labs = schema.pieces.filter((p) => p.type === 'boite' && p.boite === 'LABYRINTHE');
    if (labs.length !== 1) return { ok: false, phrase: labs.length ? 'Ton processeur a plusieurs périphériques LABYRINTHE : une seule souris, s\'il te plaît !' : 'Il manque le périphérique LABYRINTHE (boîte d\'usine 🔒 de la réserve) : sans lui, pas de souris à piloter.' };
    if (!schema.pieces.some((p) => p.type === 'boite' && p.boite === 'UC-SOURIS')) return { ok: false, phrase: 'Ton processeur n\'a pas d\'UC-SOURIS : avec l\'UC d\'avant, les codes 8 à 11 ne font rien (ce sont des codes libres pour elle).' };
  }
  const ordi = creerOrdinateur(schema, boites);
  if (niveau.souris && !ordi.souris) return { ok: false, phrase: 'Ton périphérique LABYRINTHE ne répond pas : prends celui de l\'usine, dans la réserve.' };
  const essais = [];
  for (const id of niveau.verif.programmes) {
    const p = TOUS_PROGRAMMES.find((x) => x.id === id);
    const plan = niveau.souris ? FIXES[p.plan || 'couloir']() : null;
    const ref = executerReference(p.octets, 300, niveau.souris ? { souris: plan } : {});
    ordi.charger(p.octets, plan);
    const maxTics = ref.tics + 9;
    while (!ordi.arrete && ordi.tics < maxTics) ordi.tic();
    const mem = ordi.mem();
    const e = { programme: p, attendu: { affiches: ref.affiches, tics: ref.tics, mem: ref.mem }, obtenu: { affiches: ordi.affiches.slice(), arret: ordi.arrete, tics: ordi.tics, mem } };
    essais.push(e);
    const nom = `Avec le programme « ${p.titre} » (${p.phrase})`;
    if (ordi.instables) return { ok: false, essais, phrase: `${nom}, ton processeur n'arrête pas de changer : il oscille. Une boucle sans bascule quelque part ?` };
    const aff = e.obtenu.affiches.slice(0, ref.affiches.length + 3);
    if (aff.join() !== ref.affiches.join()) return { ok: false, essais, phrase: `${nom}, ton processeur affiche ${liste(aff)}${e.obtenu.affiches.length > aff.length ? '…' : ''} au lieu de ${liste(ref.affiches)}.` };
    if (!ordi.arrete) return { ok: false, essais, phrase: `${nom}, ton processeur affiche bien ${liste(ref.affiches)}, mais il ne s'arrête pas (ARRÊT devrait s'allumer après ${ref.tics} tics).` };
    if (ordi.tics !== ref.tics) return { ok: false, essais, phrase: `${nom}, ton processeur s'arrête après ${ordi.tics} tics au lieu de ${ref.tics} (3 tics par instruction : chercher, décoder, exécuter).` };
    const k = mem.findIndex((x, i) => x !== ref.mem[i]);
    if (k >= 0) return { ok: false, essais, phrase: `${nom}, à la fin, la case ${k} de la mémoire vaut ${mem[k]} au lieu de ${ref.mem[k]}.` };
    if (ref.souris) {
      const a = resumeSouris(ref.souris), b = resumeSouris(ordi.souris);
      e.attendu.souris = a; e.obtenu.souris = b;
      if (a.c !== b.c || a.r !== b.r) return { ok: false, essais, phrase: `${nom}, à la fin, la souris est en ${nomCase(b.c)} et regarde vers ${DIR[b.r]}, au lieu d'être en ${nomCase(a.c)} et de regarder vers ${DIR[a.r]}.` };
      if (a.pas !== b.pas || a.bosses !== b.bosses) return { ok: false, essais, phrase: `${nom}, la souris a fait ${b.pas} pas et s'est cognée ${b.bosses} fois, au lieu de ${a.pas} pas et ${a.bosses} bosses.` };
    }
    e.ok = true;
  }
  return { ok: true, essais, phrase: `Les ${essais.length} programmes d'essai tournent exactement comme sur l'ordinateur de référence : mêmes affichages, même arrêt, même mémoire !` };
}
