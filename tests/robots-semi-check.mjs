// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie la planche « 🔬 Dans la puce : les semi-conducteurs » (rayon Les robots) sans navigateur :
//   1. chaque fait sourcé (citation dans son fichier brut, valeur dans la citation, bonne révision) ;
//   2. les photos (Commons, 640 px au plus, créditées) ;
//   3. la physique du banc d'essai de l'atelier (composant.js) contre des calculs faits à la main :
//      résistance (loi d'Ohm), diode (loi de Shockley, sens passant / bloqué, seuil), transistor (Ic = β·Ib, plafond,
//      base épaisse = rien), réglages du modèle dans les fourchettes sourcées ;
//   4. la logique de l'atelier : ce que l'analyse reconnaît pour chaque empilement, et chaque défi réussi / raté ;
//   5. chaque nombre écrit dans les textes des livres : sourcé (faits.js), calculé, ou expliqué ici.
// usage : node tests/robots-semi-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PL = path.join(RACINE, 'rayons/robots/puce');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, REVISIONS } = await imp('rayons/robots/puce/faits.js');
const K = await imp('rayons/robots/puce/composant.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { n++; if (!(Math.abs(a - b) <= e)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const proche = (nom, a, b, rel = 0.01) => { n++; if (!(Math.abs(a - b) <= rel * Math.abs(b))) erreurs.push(`${nom} : obtenu ${a}, attendu ${b} à ${rel * 100} % près`); };
const norm = (t) => t.replace(/[\s⁠]+/g, ' ').trim();

// ---------- 1. Les faits ----------
const brut = (f) => readFileSync(path.join(PL, 'donnees/brut', f), 'utf8');
const nombresDe = (t) => (t.replace(/(\d),(\d{3})\b/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?/g) || []).map(Number);
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const nb = nombresDe(f.cite);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nb.includes(x));
}
for (const f of readdirSync(path.join(PL, 'donnees/brut'))) {
  const t = brut(f);
  vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(t) && /oldid=\d+/.test(t.split('\n')[1]) && /Licence : CC BY-SA/.test(t));
}
vrai('SOURCES.md cite chaque fichier brut', readdirSync(path.join(PL, 'donnees/brut')).every((f) => readFileSync(path.join(PL, 'donnees/SOURCES.md'), 'utf8').includes(f)));

// ---------- 2. Les photos ----------
const CREDITS = (await imp('rayons/robots/puce/images/credits.js')).default;
const md = readFileSync(path.join(PL, 'images/CREDITS.md'), 'utf8');
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`photo ${id} : fichier présent`, existsSync(path.join(PL, 'images', c.fichier)));
  vrai(`photo ${id} : page Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page));
  vrai(`photo ${id} : licence et auteur connus`, c.licence && c.auteur && c.auteur !== 'inconnu');
  vrai(`photo ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const b = readFileSync(path.join(PL, 'images', c.fichier));
  let i = 2, l = 0, h = 0;
  while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); l = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  vrai(`photo ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}

// ---------- 3. La physique du banc d'essai ----------
const barre = (t) => t.split('');
// réglages dans les fourchettes sourcées
vrai('seuil du silicium dans 0,6–0,7 V', K.MATERIAUX.silicium.seuil >= F.seuilSilicium.v[0] && K.MATERIAUX.silicium.seuil <= F.seuilSilicium.v[1]);
vrai('seuil de la LED rouge (GaAsP) dans 1,63–2,03 V', K.MATERIAUX.rouge.seuil >= F.ledRouge.v[0] && K.MATERIAUX.rouge.seuil <= F.ledRouge.v[1] && F.ledRouge.cite.includes('(GaAsP)'));
vrai('seuil de la LED bleue (InGaN) dans 2,48–3,7 V', K.MATERIAUX.bleu.seuil >= F.ledBleue.v[0] && K.MATERIAUX.bleu.seuil <= F.ledBleue.v[1] && F.ledBleue.cite.includes('(InGaN)'));
vrai('gain β = 100, comme la source', K.BETA === F.beta100.v);
egal('rapport des mobilités = 1 000 / 450 arrondi', K.RAPPORT_MOBILITES, Math.round(F.mobiliteElectrons.v / F.mobiliteTrous.v));
vrai('le silicium ne fait pas de lumière (gap indirect, sourcé), les deux autres oui', !K.MATERIAUX.silicium.lumiere && K.MATERIAUX.rouge.lumiere && K.MATERIAUX.bleu.lumiere && F.siIndirect.cite.includes('silicium'));
// résistance : loi d'Ohm
{
  const A = K.analyser(barre('nnnnnnnnnn'));
  vrai('10 cases N = une résistance', A.sorte === 'resistance' && A.dopage === 'n');
  egal('10 cases N : R = 10 × R_N', A.Rserie, 10 * K.R_N);
  egal('résistance N sous 2 V : I = 2 / 200', K.courant(A, 2), 2 / 200);
  egal('résistance : même courant dans les deux sens', K.courant(A, -2), -K.courant(A, 2));
  const P = K.analyser(barre('pppppppppp'));
  egal('10 cases P : 2 fois plus de résistance', P.Rserie, 2 * A.Rserie);
  vrai('la barre N laisse passer plus que la barre P', K.courant(A, 1) > K.courant(P, 1));
  const V = K.analyser(barre('iiiiiiiiii'));
  vrai('que du pur : presque un isolant (moins d\'un microampère sous 4,5 V)', V.sorte === 'vide' && Math.abs(K.courant(V, 4.5)) < 1e-6);
  const NiN = K.analyser(barre('nnnninnnnn'));
  vrai('une case pure au milieu d\'une barre N : toujours une résistance, mais énorme', NiN.sorte === 'resistance' && NiN.Rserie > 1e5);
}
// diode : Shockley
{
  const A = K.analyser(barre('pppppnnnnn'));
  vrai('P puis N = une diode', A.sorte === 'diode' && A.anodeAGauche);
  const R = 5 * K.R_P + 5 * K.R_N;
  egal('diode : R série = 5 R_P + 5 R_N', A.Rserie, R);
  // vérification à la main : la tension de la jonction vd et I = Is(e^(vd/VT) − 1) avec vd + R·I = V
  for (const V of [0.3, 0.6, 1, 2, 4.5]) {
    const I = K.courant(A, V);
    const vd = V - R * I;
    proche(`diode sous ${V} V : I = Is(e^(vd/VT) − 1)`, I, A.Is * Math.expm1(vd / K.VT), 1e-6);
  }
  proche('diode : 1 mA exactement au seuil, sans résistance', K.courantDiode(K.MATERIAUX.silicium.seuil, A.Is, 0), 1e-3, 1e-9);
  vrai('diode à l\'envers sous 4,5 V : bloquée (moins d\'un milliardième de milliampère)', Math.abs(K.courant(A, -4.5)) < 1e-12);
  vrai('diode dans le bon sens sous 4,5 V : plus de 10 mA', K.courant(A, 4.5) > 0.01);
  vrai('diode sous 0,3 V : presque rien (moins d\'un millième de milliampère)', K.courant(A, 0.3) < 1e-6);
  const B = K.analyser(barre('nnnnnppppp'));
  vrai('N puis P = une diode retournée', B.sorte === 'diode' && !B.anodeAGauche && K.courant(B, -4.5) < -0.01 && Math.abs(K.courant(B, 4.5)) < 1e-12);
  const L = K.analyser(barre('pppppnnnnn'), 'rouge');
  vrai('P puis N en GaAsP = une LED', L.sorte === 'led');
  vrai('LED rouge sous 1,5 V : éteinte (sous son seuil)', !K.brille(L, K.courant(L, 1.5)));
  vrai('LED rouge sous 3 V : allumée', K.brille(L, K.courant(L, 3)));
  vrai('LED rouge à l\'envers sous 4,5 V : éteinte', !K.brille(L, K.courant(L, -4.5)));
  const Lb = K.analyser(barre('pppppnnnnn'), 'bleu');
  vrai('LED bleue sous 3 V : éteinte ou presque (seuil 3 V + résistance)', !K.brille(Lb, K.courant(Lb, 3)));
  vrai('LED bleue sous 4,5 V : allumée', K.brille(Lb, K.courant(Lb, 4.5)));
  vrai('silicium P|N : jamais de lumière', !K.brille(A, K.courant(A, 4.5)));
}
// transistor
{
  const T = K.analyser(barre('nnnnpnnnnn'));
  vrai('N P N avec base d\'une case : transistor NPN', T.sorte === 'npn' && T.beta === K.BETA);
  egal('Ib = 0 : robinet fermé, Ic = 0', K.courantCollecteur(T, 0), 0);
  egal('Ib = 50 µA : Ic = 100 × 50 µA = 5 mA', K.courantCollecteur(T, 50e-6), 5e-3);
  const plafond = (K.PILE_TRANSISTOR - K.V_SAT - K.MATERIAUX.rouge.seuil) / K.R_CHARGE;
  egal('Ib = 1 mA : Ic plafonné par la pile et la LED témoin', K.courantCollecteur(T, 1e-3), plafond);
  vrai('le plafond vaut environ 11 mA', Math.abs(plafond - 0.0114) < 0.0005);
  vrai('N PP N (base de 2 cases) : encore un transistor', K.analyser(barre('nnnppnnnnn')).sorte === 'npn');
  const E = K.analyser(barre('nnnpppnnnn'));
  vrai('N PPP N (base de 3 cases) : base trop épaisse, rien ne passe', E.sorte === 'transistor-rate' && K.courantCollecteur(E, 1e-3) === 0);
  vrai('P N P : transistor PNP', K.analyser(barre('ppppnppppp')).sorte === 'pnp');
  vrai('N P N P : quatre couches, pas calculé', K.analyser(barre('nnnpppnnpp')).sorte === 'quatre');
  vrai('P pur N : diode PIN, pas calculée', K.analyser(barre('ppppinnnnn')).sorte === 'pin');
  vrai('pur aux bouts + P|N : une diode quand même (le pur ajoute sa résistance)', K.analyser(barre('ipppnnnnni')).sorte === 'diode');
}

{
  const Dp = await imp('rayons/robots/livres/dopage.js');
  egal('dopage léger : 5 × 10^22 ÷ 10^8 = 5 × 10^14 atomes par cm³', Dp.DOPANTS_CM3_LEGER, 5e14, 1);
  vrai('le cm³ de silicium : 5×10^22 dans la source', F.atomesCm3.cite.includes('5×1022'));
  proche('électrons ÷ trous ≈ 2,2', Dp.RAPPORT_VITESSES, 2.22, 0.01);
}

{
  const { SEUILS_LED } = await imp('rayons/robots/circuits/pieces.js');
  vrai('LED rouge du labo dans la fourchette sourcée', SEUILS_LED.rouge >= F.ledRouge.v[0] && SEUILS_LED.rouge <= F.ledRouge.v[1]);
  vrai('LED bleue du labo dans la fourchette sourcée', SEUILS_LED.bleue >= F.ledBleue.v[0] && SEUILS_LED.bleue <= F.ledBleue.v[1]);
  const J = await imp('rayons/robots/puce/jonction.js');
  egal('R_JONCTION = 100 Ω (le texte le dit)', J.R_JONCTION, 100);
  vrai('zone vide : plus large à l\'envers, plus mince dans le sens passant', J.largeurZone(-4.5, 0.65) > J.largeurZone(0, 0.65) && J.largeurZone(0.6, 0.65) < J.largeurZone(0, 0.65));
  proche('zone vide : ∝ racine de (V_barrière − V) (à l\'envers sous 2,25 V : 2 fois plus large qu\'à 0 si V_barrière = 0,75)', J.largeurZone(-2.25, 0.65), 2 * J.largeurZone(0, 0.65), 1e-9);
}

{
  const T = await imp('rayons/robots/livres/transistor.js');
  egal('compter 184 milliards à un par seconde : 5 831 ans', T.ANNEES_COMPTER, Math.round(184e9 / (365.25 * 86400)));
  egal('… et c\'est bien 5 831', T.ANNEES_COMPTER, 5831);
  const { F: Fc } = await imp('rayons/robots/circuits/faits.js');
  egal('la pile du transistor = la pile plate sourcée (4,5 V)', K.PILE_TRANSISTOR, Fc.pilePlate.v);
  proche('plafond du transistor du livre ≈ 11 mA (arrondi affiché)', T.PLAFOND * 1000, 11.36, 0.01);
}

egal('l\'atelier a 10 cases', K.CASES, 10); egal('R_N = 20 Ω', K.R_N, 20); egal('R_P = 40 Ω', K.R_P, 40); egal('R_PUR = 1 MΩ', K.R_PUR, 1e6); egal('base fine : 2 cases au plus', K.BASE_MAX, 2);

{
  const Fb = await imp('rayons/robots/livres/fabriquer-puce.js');
  egal('99,9999999 % pur : 1 impureté sur 1 milliard', Fb.IMPURETES_SUR, 1e9);
  egal('… 10 fois moins que le dopage léger', Fb.FOIS_PLUS_PUR, 10);
  vrai('neuf 9 dans 99,9999999', (String(F.purete.v).match(/9/g) || []).length === 9 && F.purete.cite.includes('(9N)'));
  const Li = await imp('rayons/robots/puce/litho.js');
  const jouer = (masque, etapes) => { const e = Li.nouvelle(); for (const x of etapes) Li.appliquer(e, x, masque); return e; };
  const toutes = ['resine', 'lumiere', 'developper', 'doper', 'nettoyer'];
  vrai('litho : deux fenêtres + les 5 étapes = deux zones N dans du P', Li.reussi(jouer('deux', toutes)));
  vrai('litho : une fenêtre au milieu = une seule zone N, raté', !Li.reussi(jouer('milieu', toutes)));
  vrai('litho : tout ouvert = tout N, raté', !Li.reussi(jouer('plein', toutes)));
  vrai('litho : doper sans résine est refusé', !Li.appliquer(Li.nouvelle(), 'doper', 'deux').ok);
  vrai('litho : sans développer, la résine protège tout (rien n\'est dopé)', !jouer('deux', ['resine', 'lumiere', 'doper', 'nettoyer']).dope.includes('n'));
}

// ---------- 4. Les défis de l'atelier ----------
{
  const etat = (cases, materiau, essais = {}, base = {}) => ({ A: K.analyser(barre(cases), materiau), essais, base });
  const D = Object.fromEntries(K.DEFIS.map((d) => [d.id, d.verifier]));
  vrai('défi résistance : N partout, essayée dans les deux sens', D.resistance(etat('nnnnnnnnnn', 'silicium', { plus: 1, moins: 1 })));
  vrai('défi résistance : pas réussi si essayée dans un seul sens', !D.resistance(etat('nnnnnnnnnn', 'silicium', { plus: 1 })));
  vrai('défi résistance : pas réussi avec une diode', !D.resistance(etat('pppppnnnnn', 'silicium', { plus: 1, moins: 1 })));
  vrai('défi meilleure : 10 cases N', D.meilleure(etat('nnnnnnnnnn', 'silicium', { plus: 1 })));
  vrai('défi meilleure : pas 10 cases P', !D.meilleure(etat('pppppppppp', 'silicium', { plus: 1 })));
  vrai('défi meilleure : pas avec une case pure', !D.meilleure(etat('nnnnnnnnni', 'silicium', { plus: 1 })));
  vrai('défi diode : passe et bloque', D.diode(etat('pppppnnnnn', 'silicium', { passe: 1, bloque: 1 })));
  vrai('défi diode : pas avec une résistance', !D.diode(etat('nnnnnnnnnn', 'silicium', { passe: 1, bloque: 1 })));
  vrai('défi LED : GaAsP allumée', D.led(etat('pppppnnnnn', 'rouge', { lumiere: 1 })));
  vrai('défi LED : pas en silicium', !D.led(etat('pppppnnnnn', 'silicium', { lumiere: 1 })));
  vrai('défi LED : pas en bleu', !D.led(etat('pppppnnnnn', 'bleu', { lumiere: 1 })));
  vrai('défi transistor : NPN, robinet fermé puis ouvert', D.transistor(etat('nnnnpnnnnn', 'silicium', {}, { ferme: 1, ouvert: 1 })));
  vrai('défi transistor : pas un PNP', !D.transistor(etat('ppppnppppp', 'silicium', {}, { ferme: 1, ouvert: 1 })));
  vrai('défi transistor : pas une base trop épaisse', !D.transistor(etat('nnnpppnnnn', 'silicium', {}, { ferme: 1, ouvert: 1 })));
}

// ---------- 5. Les nombres des textes ----------
const sourcés = new Set(Object.values(F).flatMap((f) => (f.v === null ? [] : [].concat(f.v))));
// nombres calculés ou expliqués, livre par livre (la raison est à côté)
const EXPLIQUES = {
  'semi-conducteurs': {
    2: 'couche de Bohr (2, 8, 4) calculée par couches() ; « 2e élément » (sourcé : second most abundant)', 8: 'couches (2, 8, 4) ; 4 liaisons × 2 = 8 électrons', 4: '4 électrons dehors (sourcé : four are valence electrons) ; 4 voisins',
    6: 'le carbone a 6 électrons (numéro 6 du tableau)', 32: 'le germanium est le numéro 32 du tableau', 7: 'le livre a 7 pages',
  },
  dopage: {
    1: '« 1 pour 100 millions », « 1 pour 10 000 » (sourcés : one dopant atom… / one per ten thousand)', 10000: '« one per ten thousand » (sourcé, en toutes lettres) ; le carré de 100 × 100 points',
    22: '5 × 10^22 atomes par cm³ (sourcé : 5×1022, l\'exposant a perdu sa mise en forme)', 500000: 'calculé : 5 × 10^22 ÷ 100 millions = 5 × 10^14 = 500 000 milliards (vérifié plus haut)',
    3: 'le bore (colonne 13) a 3 électrons dehors : couches(5) = 2, 3', 13: 'colonne du bore et du gallium (tableau)', 15: 'colonne du phosphore et de l\'arsenic (tableau)', 4: '4 électrons dehors, 4 liaisons ; (3 + 5) ÷ 2 = 4',
    2: 'couches du bore (2, 3) ; « deux fois » ≈ 1 000 ÷ 450', 8: 'couches du phosphore (2, 8, 5)',
  },
  'fabriquer-puce': {
    9: '« neuf 9 » : on compte les 9 de 99,9999999 (sourcé : 9N)', 1e-7: 'calculé : 100 − 99,9999999 = 0,0000001 %', 1: '1 atome sur 1 milliard (calculé) ; 1 sur 100 millions (sourcé, en lettres « one »)',
    10: 'calculé : 1 milliard ÷ 100 millions = 10 fois (vérifié ci-dessous)',
  },
  'atelier-puce': {
    10: 'la barre a 10 cases (CASES)', 1: '« au moins 1 V » (seuil des essais) ; « 1 million d\'ohms » (R_PUR)', 20: 'R_N = 20 Ω, réglage annoncé comme tel', 40: 'R_P = 2 × R_N (rapport des mobilités sourcé)',
    1.8: 'seuil choisi pour GaAsP, dans la fourchette sourcée 1,63–2,03 V (vérifié plus haut)', 2: 'BASE_MAX = 2 cases (réglage)', 0: '« 0 sur 5 » : le compteur des défis',
  },
  transistor: {
    4.5: 'pile plate de 4,5 V (sourcée dans la planche ⚡ : circuits/faits.js pilePlate, vérifié ci-dessous)', 1: '1 électron sur 100 sort par la base (1 / β)', 50: 'un réglage du robinet choisi pour l\'exemple',
    5: 'calculé : 100 × 50 µA = 5 mA (vérifié plus haut)', 11: 'calculé : le plafond (4,5 − 0,2 − 1,8) ÷ 220 ≈ 11 mA (vérifié plus haut)', 220: 'R_CHARGE = 220 Ω, réglage du modèle annoncé comme tel',
    5831: 'calculé : 184 milliards de secondes ÷ (365,25 × 24 × 3 600) ≈ 5 831 ans (vérifié ci-dessous)',
  },
  'jonction-pn': {
    1.8: 'seuil de la LED rouge du labo (circuits/pieces.js), vérifié dans la fourchette sourcée plus haut', 3: 'seuil de la LED bleue du labo (circuits/pieces.js), vérifié dans la fourchette sourcée',
    1: '« le livre 1 »', 100: 'R_JONCTION = 100 Ω, réglage du modèle annoncé comme tel', 0.7: 'seuil de la diode du labo (circuits/pieces.js : 0,7 V), dans la fourchette sourcée 0,6–0,7 V',
  },
};
const LIVRES = Object.keys(EXPLIQUES);
for (const id of LIVRES) {
  const L = (await imp(`rayons/robots/livres/${id}.js`)).default;
  L.pages.forEach((pg, k) => {
    const html = typeof pg.texte === 'function' ? pg.texte({ lire: () => null, reussites: () => ({}) }, {}) : pg.texte;
    const texte = html.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/(\d)[ \u00a0\u202f](?=\d{3}\b)/g, '$1');
    for (const x of nombresDe(texte)) vrai(`${id} p${k + 1} : le nombre ${x} est sourcé, calculé ou expliqué`, sourcés.has(x) || x in EXPLIQUES[id]);
  });
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
