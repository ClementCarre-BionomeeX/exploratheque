// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Programmer avec des blocs » (rayon Les robots) : vérifie les faits, les blocs et les défis, sans navigateur.
//   - chaque fait de blocs/faits.js : la citation est dans son fichier brut, la valeur dans la citation, l'adresse est
//     la révision du fichier ; SOURCES.md cite chaque fichier ; credits.html renvoie à SOURCES.md ;
//   - les couleurs du bac à sable sont celles des ateliers ; chaque bloc de « le même si dans chaque atelier » a ses
//     mots, ses menus et sa couleur dans les fichiers de son atelier ;
//   - chaque solution réussit son défi (et toutes les grilles d'essai) ; les programmes « naïfs » échouent :
//     une suite apprise par cœur, un ramasser sans si, une boucle sans fin, un programme trop long, une boîte oubliée ;
//   - les grilles au hasard sont justes (couloir qui ne tourne qu'à droite et ne se touche pas, au moins une étoile).
// usage : node tests/robots-programmer-blocs-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAITS, REVISIONS } from '../rayons/robots/blocs/faits.js';
import { COULEURS, BLOCS, CONDITIONS } from '../rayons/robots/blocs/blocs.js';
import { grille, etat, executer, toutDeSuite, compter, condition, PAS_MAX } from '../rayons/robots/blocs/bac.js';
import { DEFIS, defi, verdict, prog, b, semees, tournant, couloir, LONGUEUR_SEMEES } from '../rayons/robots/blocs/defis.js';
import { NOTIONS, ATELIERS, DES, MACHINES, morceaux, tousLesBlocs } from '../rayons/robots/blocs/comparer.js';
import { COULEURS as LABY } from '../rayons/labyrinthes/blocs/definitions.js';
import { COULEURS_SOURIS } from '../rayons/labyrinthes/blocs/definitions-souris.js';
import { COULEURS as ROBOT } from '../rayons/robots/cerveau/blocs.js';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (f) => fs.readFileSync(path.join(RACINE, f), 'utf8');
const BRUT = 'rayons/robots/blocs/donnees/brut';
let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(nom); };
const egal = (nom, a, b2) => { n++; if (a !== b2) erreurs.push(`${nom} : obtenu ${a}, attendu ${b2}`); };
const normaliser = (t) => String(t).replace(/[  ]/g, ' ').replace(/[’‘]/g, "'").replace(/\\'/g, "'").replace(/\s+/g, ' ');

// ---------- 1. Les faits ----------
for (const [cle, f] of Object.entries(FAITS)) {
  const brut = lire(`${BRUT}/${f.src}`);
  vrai(`fait ${cle} : citation absente de ${f.src}`, normaliser(brut).includes(normaliser(f.cite)));
  for (const v of [].concat(f.v ?? [])) vrai(`fait ${cle} : ${v} absent de la citation`, normaliser(f.cite).includes(String(v)));
  const url = brut.split('\n')[1].trim();
  egal(`fait ${cle} : adresse de la révision`, REVISIONS[f.src], url);
}
const sources = lire('rayons/robots/blocs/donnees/SOURCES.md');
for (const fich of fs.readdirSync(path.join(RACINE, BRUT))) {
  vrai(`SOURCES.md ne cite pas ${fich}`, sources.includes(fich));
  vrai(`SOURCES.md : mauvaise révision pour ${fich}`, sources.includes(lire(`${BRUT}/${fich}`).split('\n')[1].trim()));
}
vrai('credits.html ne renvoie pas à rayons/robots/blocs/donnees/SOURCES.md', lire('credits.html').includes('rayons/robots/blocs/donnees/SOURCES.md'));
const livre = lire('rayons/robots/livres/programmer-blocs.js');
for (const m of livre.matchAll(/S\('(\w+)'\)/g)) vrai(`le livre cite un fait inconnu : ${m[1]}`, m[1] in FAITS);
vrai('catalogue : programmer-blocs absent de la planche du cerveau du robot', /Le cerveau du robot', livres: \[\s*\{ id: 'programmer-blocs'/.test(lire('rayons/robots/catalogue.js')));

// ---------- 2. Les mêmes couleurs et les mêmes mots que les ateliers ----------
egal('couleur contrôle = labyrinthes', COULEURS.controle, LABY.controle);
egal('couleur contrôle = robot', COULEURS.controle, ROBOT.controle);
egal('couleur contrôle = souris', COULEURS.controle, COULEURS_SOURIS.controle);
egal('couleur bouger = pion des labyrinthes', COULEURS.bouger, LABY.pion);
egal('couleur bouger = souris', COULEURS.bouger, COULEURS_SOURIS.souris);
egal('couleur bouger = moteurs du robot', COULEURS.bouger, ROBOT.moteurs);
egal('couleur boîte = compteur de la souris', COULEURS.boite, COULEURS_SOURIS.compteur);
const DEF_LABY = lire('rayons/labyrinthes/blocs/definitions.js') + lire('rayons/labyrinthes/blocs/definitions-souris.js');
for (const t of ['b_quand_lancer', 'b_repeter', 'b_si', 'b_si_sinon', 'b_tant_que']) {
  const m = BLOCS.find((x) => x.type === t).message0;
  vrai(`le bloc ${t} (« ${m} ») n'a pas les mots des labyrinthes`, DEF_LABY.includes(`message0: '${m}'`));
}
vrai('« avancer d\'une case » : les mots de la souris', DEF_LABY.includes('avancer d\\\'une case'));
for (const [k, c] of Object.entries(CONDITIONS)) for (const [t] of c.options) vrai(`condition ${k} « ${t} » vide`, t.length > 2);
// les couleurs recopiées (fichiers qui ne les exportent pas)
const srcDes = lire('rayons/probabilites/moteur/atelier-blockly.js');
for (const [k, v] of Object.entries(DES)) vrai(`dés : couleur ${k} ${v} absente`, srcDes.includes(`${k}: '${v}'`));
const srcMach = lire('rayons/science/methode/blocs-machines.js');
for (const [k, v] of Object.entries(MACHINES)) vrai(`machines : couleur ${k} ${v} absente`, srcMach.includes(`${k}: '${v}'`));
// chaque bloc dessiné : sa couleur, ses mots et ses menus se retrouvent dans les fichiers de l'atelier
for (const no of NOTIONS) {
  for (const [k, at] of Object.entries(ATELIERS)) {
    const c = no.blocs[k];
    vrai(`${no.id} / ${k} : rien (ni bloc, ni phrase)`, !!(c && (c.b || c.note)));
    if (!c || !c.b) continue;
    const src = normaliser(at.sources.map(lire).join('\n'));
    for (const x of tousLesBlocs(c.b)) {
      vrai(`${no.id} / ${k} : couleur ${x.c} absente des fichiers de l'atelier`, k === 'bac' || src.toLowerCase().includes(x.c.toLowerCase()) || Object.values({ ...LABY, ...COULEURS_SOURIS, ...ROBOT }).includes(x.c));
      for (const ligne of [x.t, x.fin2, x.sinonMot, x.fin, x.avant].filter(Boolean)) {
        const { menus, textes } = morceaux(ligne);
        for (const t of textes) vrai(`${no.id} / ${k} : « ${t} » absent des fichiers de l'atelier`, src.includes(normaliser(t)));
        for (const m of menus) if (!/^\d+$/.test(m)) vrai(`${no.id} / ${k} : menu « ${m} » absent des fichiers de l'atelier`, src.includes(normaliser(m)));
      }
    }
  }
}

// ---------- 3. Le bac à sable ----------
const g0 = grille(['>.*#']);
const e0 = etat(g0);
vrai('devant : passage', condition(e0, 'devant', 'passage'));
vrai('à droite : mur (bord)', condition(e0, 'droite', 'mur'));
vrai('ici : pas d\'étoile', condition(e0, 'ici', 'pas-etoile'));
vrai('la boîte vaut 0', condition(e0, 'boite', 'zero'));
let e = toutDeSuite(prog(b('b_avancer'), b('b_avancer'), b('b_avancer')), g0);
egal('se cogner : erreur', e.erreur && e.erreur.type, 'cogne');
egal('se cogner : 2 cases avancées', e.avances, 2);
e = toutDeSuite(prog(b('b_ramasser')), g0);
egal('ramasser du vide : erreur', e.erreur && e.erreur.type, 'vide');
e = toutDeSuite(prog(b('b_tant_que', { SUJET: 'devant', COND: 'passage' }, { FAIRE: [] })), g0);
egal('tant que vide : en rond', e.erreur && e.erreur.type, 'rond');
vrai('tant que vide : arrêté à PAS_MAX', e.pas === PAS_MAX + 1);
e = toutDeSuite(prog(b('b_ajouter', { N: '1' }), b('b_ajouter', { N: '1' }), b('b_ajouter', { N: '-1' })), g0);
egal('boîte : +1 +1 −1', e.boite, 1);
e = toutDeSuite(prog(b('b_tourner', { SENS: 'droite' }), b('b_tourner', { SENS: 'droite' }), b('b_tourner', { SENS: 'demi-tour' })), g0);
egal('tourner : droite, droite, demi-tour', e.sens, 'est');
egal('compter : répéter + 2 blocs dedans = 3', compter(prog(b('b_repeter', { N: '4' }, { FAIRE: [b('b_avancer'), b('b_avancer')] }))), 3);
// un pas à la fois : chaque next() donne un bloc
const it = executer(prog(b('b_repeter', { N: '2' }, { FAIRE: [b('b_avancer')] })), etat(grille(['>...'])));
egal('pas à pas : 4 pas (répéter, avancer, répéter, avancer)', [...it].map((p) => p.quoi).join(','), 'repeter,avancer,repeter,avancer');

// ---------- 4. Les défis ----------
const reussit = (d, p, g = d.grille(7)) => verdict(d, toutDeSuite(p, g), p).ok;
for (const d of DEFIS) {
  vrai(`défi ${d.id} : la solution ne réussit pas`, reussit(d, d.solution()));
  if (d.essais) for (const [k, g] of d.essais().entries()) vrai(`défi ${d.id} : la solution rate la grille d'essai ${k}`, d.juger(toutDeSuite(d.solution(), g)).ok);
  if (!d.libre) vrai(`défi ${d.id} : un programme vide réussit`, !reussit(d, prog()));
}
// une suite apprise par cœur ne suffit pas
const s7 = (g) => prog(...g.lignes[0].slice(1).split('').flatMap((c) => (c === '*' ? [b('b_avancer'), b('b_ramasser')] : [b('b_avancer')])));
vrai('défi si : une suite apprise par cœur réussit', !reussit(defi('si'), s7(semees(7)), semees(7)));
vrai('défi si : répéter sans si réussit', !reussit(defi('si'), prog(b('b_repeter', { N: '7' }, { FAIRE: [b('b_avancer'), b('b_ramasser')] }))));
vrai('défi tant que : « répéter 5 fois » réussit', !reussit(defi('tantQue'), prog(b('b_repeter', { N: '5' }, { FAIRE: [b('b_avancer')] }), b('b_ramasser')), couloir(5)));
vrai('défi tant que : la suite exacte réussit sur sa grille', defi('tantQue').juger(toutDeSuite(prog(...Array.from({ length: 5 }, () => b('b_avancer')), b('b_ramasser')), couloir(5))).ok);
vrai('défi répéter : 20 blocs réussissent', !reussit(defi('repeter'), prog(...Array.from({ length: 4 }, () => [b('b_avancer'), b('b_avancer'), b('b_avancer'), b('b_ramasser'), b('b_tourner', { SENS: 'droite' })]).flat())));
vrai('défi répéter : 20 blocs marchent sur la grille', defi('repeter').juger(toutDeSuite(prog(...Array.from({ length: 4 }, () => [b('b_avancer'), b('b_avancer'), b('b_avancer'), b('b_ramasser'), b('b_tourner', { SENS: 'droite' })]).flat()), defi('repeter').grille())).ok);
vrai('défi si… sinon : tourner à gauche réussit', !reussit(defi('siSinon'), prog(b('b_tant_que', { SUJET: 'ici', COND: 'pas-etoile' }, { FAIRE: [b('b_si_sinon', { SUJET: 'devant', COND: 'passage' }, { ALORS: [b('b_avancer')], SINON: [b('b_tourner', { SENS: 'gauche' })] })] }), b('b_ramasser'))));
vrai('défi boîte : oublier la boîte réussit', !reussit(defi('boite'), prog(b('b_tant_que', { SUJET: 'devant', COND: 'passage' }, { FAIRE: [b('b_avancer')] }))));
vrai('défi boîte : +1 en trop réussit', !reussit(defi('boite'), prog(b('b_ajouter', { N: '1' }), b('b_tant_que', { SUJET: 'devant', COND: 'passage' }, { FAIRE: [b('b_avancer'), b('b_ajouter', { N: '1' })] }))));
egal('défi répéter : la solution a 5 blocs', compter(defi('repeter').solution()), 5);
egal('défi 1 : la solution a 10 blocs (comme le dit le bravo)', compter(defi('sequence').solution()), 10);
vrai('le livre dit « 10 blocs » au défi 1', livre.includes('Ton programme a 10 blocs'));
vrai('le livre dit « 20 blocs » sans répéter', livre.includes('il aurait fallu 20 blocs'));
vrai('le livre dit « 40 autres couloirs »', livre.includes('40 autres couloirs') && defi('si').essais().length === 40);
vrai('le livre dit « 400 pas »', livre.includes('400 pas') && PAS_MAX === 400);
// les grilles au hasard
for (let k = 1; k <= 300; k++) {
  const g = semees(k);
  vrai(`semées ${k} : longueur`, g.w === LONGUEUR_SEMEES + 1);
  vrai(`semées ${k} : au moins une étoile`, g.etoiles.size >= 1);
  const t = tournant(k);
  vrai(`tournant ${k} : une étoile`, t.etoiles.size === 1);
  vrai(`tournant ${k} : la solution y arrive`, defi('siSinon').juger(toutDeSuite(defi('siSinon').solution(), t)).ok);
  // aucune case du couloir n'a plus de deux voisines du couloir (le couloir ne se touche pas)
  let bon = true;
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
    if (t.murs.has(`${x},${y}`)) continue;
    const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < t.w && y + dy < t.h && !t.murs.has(`${x + dx},${y + dy}`)).length;
    if (v > 2) bon = false;
  }
  vrai(`tournant ${k} : le couloir se touche`, bon);
}

console.log(erreurs.length ? `${erreurs.join('\n')}\n${erreurs.length} erreur(s) sur ${n} vérifications` : `${n} vérifications, aucune erreur`);
process.exit(erreurs.length ? 1 : 0);
