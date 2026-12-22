// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés par les livres de la planche « Raconter une histoire » :
//   - dessinerPerso(options) : un personnage dessiné en SVG à partir de morceaux (espèce, cheveux, habit, accessoire, expression) ;
//   - les fiches personnage gardées sur l'appareil (localStorage, rien n'est envoyé) ;
//   - de petits morceaux d'interface (rangée de gros boutons-choix, note « jamais obligatoire »).
import { el } from '../../../commun/outils.js';
import { ajouterBoutonLire, arreterLecture } from '../lire.js';

// ---------- Le personnage en morceaux ----------
export const MORCEAUX = {
  espece: [['enfant', '🧒 Enfant'], ['chat', '🐱 Chat'], ['robot', '🤖 Robot'], ['dragon', '🐉 Dragon'], ['lapin', '🐰 Lapin']],
  peau: ['#f6d2b0', '#e0a878', '#b9784a', '#7a4a2a', '#9fd3a0', '#b9c7e8'],
  cheveux: [['courts', 'Courts'], ['longs', 'Longs'], ['boucles', 'Bouclés'], ['couettes', 'Couettes'], ['aucun', 'Pas de cheveux']],
  couleurCheveux: ['#3b2414', '#8a4b1c', '#e8c25a', '#d4512b', '#2c2c2c', '#7d4fb3'],
  habit: ['#2f6db5', '#c2477f', '#2e8b57', '#d07a00', '#7d4fb3', '#444'],
  accessoire: [['aucun', 'Rien'], ['chapeau', '🎩 Chapeau'], ['lunettes', '👓 Lunettes'], ['couronne', '👑 Couronne'], ['cape', '🦸 Cape'], ['sac', '🎒 Sac']],
  expression: [['content', '😊 Content'], ['triste', '😢 Triste'], ['fache', '😠 Fâché'], ['peur', '😨 A peur'], ['surpris', '😮 Surpris'], ['neutre', '😐 Calme']],
};
export const PERSO_DEFAUT = { espece: 'enfant', peau: '#f6d2b0', cheveux: 'courts', couleurCheveux: '#8a4b1c', habit: '#2f6db5', accessoire: 'aucun', expression: 'content' };

function visage(expression, cx, cy, s = 1) {
  const y = cy - 4 * s, ys = cy + 14 * s;
  const yeux = {
    content: `<circle cx="${cx - 11 * s}" cy="${y}" r="${3.4 * s}"/><circle cx="${cx + 11 * s}" cy="${y}" r="${3.4 * s}"/>`,
    triste: `<circle cx="${cx - 11 * s}" cy="${y + 2 * s}" r="${3 * s}"/><circle cx="${cx + 11 * s}" cy="${y + 2 * s}" r="${3 * s}"/><path d="M${cx - 17 * s} ${y - 9 * s} l${10 * s} ${4 * s} M${cx + 17 * s} ${y - 9 * s} l${-10 * s} ${4 * s}" stroke="#2b2620" stroke-width="${2.4 * s}" fill="none"/><path d="M${cx + 13 * s} ${y + 7 * s} q${2 * s} ${6 * s} 0 ${8 * s} q${-2 * s} ${-2 * s} 0 ${-8 * s}" fill="#5fb6e8"/>`,
    fache: `<circle cx="${cx - 11 * s}" cy="${y + 1 * s}" r="${3 * s}"/><circle cx="${cx + 11 * s}" cy="${y + 1 * s}" r="${3 * s}"/><path d="M${cx - 18 * s} ${y - 10 * s} l${12 * s} ${6 * s} M${cx + 18 * s} ${y - 10 * s} l${-12 * s} ${6 * s}" stroke="#2b2620" stroke-width="${3 * s}" fill="none"/>`,
    peur: `<circle cx="${cx - 11 * s}" cy="${y}" r="${5 * s}" fill="#fff" stroke="#2b2620" stroke-width="${1.6 * s}"/><circle cx="${cx + 11 * s}" cy="${y}" r="${5 * s}" fill="#fff" stroke="#2b2620" stroke-width="${1.6 * s}"/><circle cx="${cx - 11 * s}" cy="${y}" r="${2 * s}"/><circle cx="${cx + 11 * s}" cy="${y}" r="${2 * s}"/>`,
    surpris: `<circle cx="${cx - 11 * s}" cy="${y}" r="${4.2 * s}"/><circle cx="${cx + 11 * s}" cy="${y}" r="${4.2 * s}"/><path d="M${cx - 16 * s} ${y - 11 * s} q${5 * s} ${-4 * s} ${10 * s} 0 M${cx + 6 * s} ${y - 11 * s} q${5 * s} ${-4 * s} ${10 * s} 0" stroke="#2b2620" stroke-width="${2 * s}" fill="none"/>`,
    neutre: `<circle cx="${cx - 11 * s}" cy="${y}" r="${3.2 * s}"/><circle cx="${cx + 11 * s}" cy="${y}" r="${3.2 * s}"/>`,
  }[expression] || '';
  const bouche = {
    content: `<path d="M${cx - 10 * s} ${ys - 3 * s} q${10 * s} ${11 * s} ${20 * s} 0" stroke="#2b2620" stroke-width="${2.6 * s}" fill="#e8736b" stroke-linejoin="round"/>`,
    triste: `<path d="M${cx - 9 * s} ${ys + 4 * s} q${9 * s} ${-8 * s} ${18 * s} 0" stroke="#2b2620" stroke-width="${2.6 * s}" fill="none"/>`,
    fache: `<path d="M${cx - 10 * s} ${ys + 3 * s} q${10 * s} ${-6 * s} ${20 * s} 0" stroke="#2b2620" stroke-width="${3 * s}" fill="none"/>`,
    peur: `<path d="M${cx - 9 * s} ${ys + 2 * s} l${4.5 * s} ${-3 * s} l${4.5 * s} ${3 * s} l${4.5 * s} ${-3 * s} l${4.5 * s} ${3 * s}" stroke="#2b2620" stroke-width="${2.2 * s}" fill="none"/>`,
    surpris: `<ellipse cx="${cx}" cy="${ys + 1 * s}" rx="${5 * s}" ry="${6.5 * s}" fill="#7a2f2a"/>`,
    neutre: `<path d="M${cx - 8 * s} ${ys} h${16 * s}" stroke="#2b2620" stroke-width="${2.6 * s}"/>`,
  }[expression] || '';
  return `<g fill="#2b2620">${yeux}</g>${bouche}`;
}

/** Un personnage en SVG (viewBox 0 0 200 240). Renvoie une chaîne. */
export function dessinerPerso(o = {}, { titre = '' } = {}) {
  const p = { ...PERSO_DEFAUT, ...o };
  const t = [];
  const corps = p.habit;
  // cape derrière
  if (p.accessoire === 'cape') t.push(`<path d="M62 132 L36 228 L164 228 L138 132 Z" fill="#b8323a" stroke="#2b2620" stroke-width="3"/>`);
  // corps
  if (p.espece === 'robot') t.push(`<rect x="64" y="132" width="72" height="80" rx="10" fill="#aab4c0" stroke="#2b2620" stroke-width="3"/><rect x="80" y="150" width="40" height="26" rx="4" fill="${corps}"/><circle cx="90" cy="194" r="5" fill="#e8c25a"/><circle cx="110" cy="194" r="5" fill="#d4512b"/>`);
  else if (p.espece === 'dragon') t.push(`<path d="M150 190 q40 -6 34 -40 q-10 18 -36 22 Z" fill="${p.peau}" stroke="#2b2620" stroke-width="3"/><path d="M60 150 L30 120 L50 160 Z M140 150 L170 120 L150 160 Z" fill="${p.couleurCheveux}" stroke="#2b2620" stroke-width="3"/><ellipse cx="100" cy="176" rx="44" ry="44" fill="${p.peau}" stroke="#2b2620" stroke-width="3"/><ellipse cx="100" cy="184" rx="26" ry="30" fill="#f7e6a8"/>`);
  else if (p.espece === 'chat' || p.espece === 'lapin') t.push(`<path d="M146 200 q34 -10 30 -50" stroke="${p.peau}" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="180" rx="40" ry="42" fill="${p.peau}" stroke="#2b2620" stroke-width="3"/><path d="M70 160 q30 -16 60 0 l-4 40 q-26 10 -52 0 Z" fill="${corps}" opacity=".9"/>`);
  else t.push(`<path d="M64 140 q36 -16 72 0 l10 76 h-92 Z" fill="${corps}" stroke="#2b2620" stroke-width="3" stroke-linejoin="round"/><rect x="74" y="214" width="20" height="16" rx="4" fill="#3b2f2a"/><rect x="106" y="214" width="20" height="16" rx="4" fill="#3b2f2a"/>`);
  if (p.accessoire === 'sac') t.push(`<rect x="128" y="146" width="28" height="40" rx="8" fill="#d07a00" stroke="#2b2620" stroke-width="3"/>`);
  // tête
  if (p.espece === 'robot') t.push(`<line x1="100" y1="22" x2="100" y2="44" stroke="#2b2620" stroke-width="3"/><circle cx="100" cy="20" r="7" fill="#d4512b" stroke="#2b2620" stroke-width="3"/><rect x="52" y="44" width="96" height="88" rx="16" fill="#c9d1da" stroke="#2b2620" stroke-width="3"/>`);
  else {
    if (p.espece === 'chat') t.push(`<path d="M58 66 L62 20 L94 48 Z M142 66 L138 20 L106 48 Z" fill="${p.peau}" stroke="#2b2620" stroke-width="3" stroke-linejoin="round"/>`);
    if (p.espece === 'lapin') t.push(`<ellipse cx="78" cy="36" rx="12" ry="30" fill="${p.peau}" stroke="#2b2620" stroke-width="3"/><ellipse cx="122" cy="36" rx="12" ry="30" fill="${p.peau}" stroke="#2b2620" stroke-width="3"/><ellipse cx="78" cy="38" rx="5" ry="20" fill="#f4b6c2"/><ellipse cx="122" cy="38" rx="5" ry="20" fill="#f4b6c2"/>`);
    if (p.espece === 'dragon') t.push(`<path d="M66 52 L60 18 L84 44 Z M134 52 L140 18 L116 44 Z" fill="#f7e6a8" stroke="#2b2620" stroke-width="3"/>`);
    if (p.espece === 'enfant' && p.cheveux === 'longs') t.push(`<path d="M52 84 q-4 70 14 76 h68 q18 -6 14 -76 Z" fill="${p.couleurCheveux}" stroke="#2b2620" stroke-width="3"/>`);
    if (p.espece === 'enfant' && p.cheveux === 'couettes') t.push(`<circle cx="46" cy="84" r="16" fill="${p.couleurCheveux}" stroke="#2b2620" stroke-width="3"/><circle cx="154" cy="84" r="16" fill="${p.couleurCheveux}" stroke="#2b2620" stroke-width="3"/>`);
    t.push(`<ellipse cx="100" cy="90" rx="${p.espece === 'dragon' ? 50 : 46}" ry="${p.espece === 'dragon' ? 44 : 48}" fill="${p.peau}" stroke="#2b2620" stroke-width="3"/>`);
    if (p.espece === 'chat') t.push(`<path d="M68 100 h-22 M68 106 h-20 M132 100 h22 M132 106 h20" stroke="#2b2620" stroke-width="2"/><path d="M96 98 l4 4 l4 -4 Z" fill="#e8736b"/>`);
    if (p.espece === 'dragon') t.push(`<circle cx="90" cy="104" r="2.5" fill="#2b2620"/><circle cx="110" cy="104" r="2.5" fill="#2b2620"/>`);
    if (p.espece === 'enfant') {
      const ch = { courts: `<path d="M54 84 q0 -46 46 -46 q46 0 46 46 q-20 -22 -46 -18 q-26 -4 -46 18 Z"`, longs: `<path d="M54 86 q0 -48 46 -48 q46 0 46 48 q-24 -26 -46 -22 q-22 -4 -46 22 Z"`, boucles: `<path d="M52 86 q-8 -20 6 -30 q0 -22 22 -22 q8 -10 20 -6 q12 -4 20 6 q22 0 22 22 q14 10 6 30 q-18 -22 -48 -20 q-30 -2 -48 20 Z"`, couettes: `<path d="M54 84 q0 -46 46 -46 q46 0 46 46 q-20 -22 -46 -18 q-26 -4 -46 18 Z"`, aucun: '' }[p.cheveux];
      if (ch) t.push(`${ch} fill="${p.couleurCheveux}" stroke="#2b2620" stroke-width="3" stroke-linejoin="round"/>`);
    }
  }
  t.push(visage(p.expression, 100, p.espece === 'robot' ? 86 : 92, 1));
  if (p.espece === 'enfant' || p.espece === 'lapin' || p.espece === 'chat') t.push(`<circle cx="74" cy="104" r="6" fill="#f2a0a0" opacity=".55"/><circle cx="126" cy="104" r="6" fill="#f2a0a0" opacity=".55"/>`);
  // accessoires sur la tête
  if (p.accessoire === 'chapeau') t.push(`<rect x="64" y="34" width="72" height="10" rx="3" fill="#2b2620"/><rect x="76" y="4" width="48" height="34" rx="4" fill="#2b2620"/><rect x="76" y="28" width="48" height="6" fill="#c2477f"/>`);
  if (p.accessoire === 'couronne') t.push(`<path d="M70 44 L72 18 L86 32 L100 12 L114 32 L128 18 L130 44 Z" fill="#e8c25a" stroke="#2b2620" stroke-width="3" stroke-linejoin="round"/>`);
  if (p.accessoire === 'lunettes') t.push(`<g fill="none" stroke="#2b2620" stroke-width="3"><circle cx="89" cy="${p.espece === 'robot' ? 82 : 88}" r="10"/><circle cx="111" cy="${p.espece === 'robot' ? 82 : 88}" r="10"/><path d="M99 ${p.espece === 'robot' ? 82 : 88} h2"/></g>`);
  return `<svg class="hs-perso" viewBox="0 0 200 240" role="img" aria-label="${titre || 'personnage'}" xmlns="http://www.w3.org/2000/svg">${titre ? `<title>${titre}</title>` : ''}${t.join('')}</svg>`;
}

// ---------- Les fiches personnage (sur l'appareil) ----------
const CLE_FICHES = 'exploratheque.creer.histoire.fiches';
export const CHAMPS_FICHE = [
  { cle: 'nom', label: 'Son nom', idees: ['Lila', 'Tom', 'Zéphyr', 'Capitaine Moustache', 'Plume', 'Bip-Bop'] },
  { cle: 'aime', label: 'Ce qu\'il ou elle aime', idees: ['les crêpes', 'grimper aux arbres', 'les étoiles', 'inventer des machines', 'la musique', 'ranger ses cailloux'] },
  { cle: 'peur', label: 'Ce qui lui fait peur', idees: ['le noir', 'l\'eau profonde', 'parler devant tout le monde', 'les orages', 'être seul', 'se tromper'] },
  { cle: 'veut', label: 'Ce qu\'il ou elle veut', idees: ['retrouver son chat', 'gagner la course de luges', 'voir la mer', 'réparer la fusée de son grand-père', 'avoir un ami', 'trouver le trésor du grenier'] },
  { cle: 'pourquoi', label: 'Pourquoi il ou elle le veut', idees: ['parce qu\'il l\'a promis', 'pour prouver qu\'elle est capable', 'parce que quelqu\'un en a besoin', 'parce que c\'est son rêve depuis toujours'] },
  { cle: 'qualite', label: 'Une qualité', idees: ['courageux', 'drôle', 'patient', 'curieux', 'généreux', 'malin'] },
  { cle: 'defaut', label: 'Un défaut', idees: ['têtu', 'distrait', 'impatient', 'un peu vantard', 'gourmand', 'trop timide'] },
];
export function lireFiches() {
  try { const t = JSON.parse(localStorage.getItem(CLE_FICHES) || '[]'); return Array.isArray(t) ? t : []; } catch { return []; }
}
export function garderFiches(fiches) { try { localStorage.setItem(CLE_FICHES, JSON.stringify(fiches)); } catch { /* stockage bloqué */ } }
/** « de » + ce que l'enfant a écrit, pour « a peur… » : « du noir », « des orages », « de l'eau profonde », « d'être seul » */
export function deQuoi(quoi) {
  const t = String(quoi || '').trim();
  if (/^le\s/i.test(t)) return `du ${t.replace(/^le\s+/i, '')}`;
  if (/^les\s/i.test(t)) return `des ${t.replace(/^les\s+/i, '')}`;
  return `${/^[aeiouyàâéèêëîïôûh]/i.test(t) ? 'd\'' : 'de '}${t}`;
}
export function nouvelleFiche() { return { id: `f${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`, perso: { ...PERSO_DEFAUT }, nom: '', aime: '', peur: '', veut: '', pourquoi: '', qualite: '', defaut: '' }; }
// Champs ajoutés par la planche « Créer un personnage » (livre perso-fabrique) : même fiche, mêmes clés qu'avant,
// ces champs en plus (absents = vides). Ils suivent la fiche papier A4 « Mon personnage ».
export const SORTES = [['humain', '🧒 un humain'], ['animal', '🐾 un animal'], ['robot', '🤖 un robot'], ['creature', '🐉 une créature'], ['autre', '✨ autre']];
export const CARACTERES = ['courageux', 'timide', 'drôle', 'curieux', 'gentil', 'grognon', 'rêveur', 'malin', 'bavard', 'calme', 'têtu', 'gourmand'];
export const CHAMPS_FICHE_PLUS = [
  { cle: 'age', label: 'Âge', idees: ['8 ans', '10 ans', '100 ans', 'tout neuf', 'personne ne sait'] },
  { cle: 'habite', label: 'Où il ou elle vit', idees: ['dans la forêt', 'au bord de la mer', 'dans un château', 'en ville', 'sur une étoile', 'dans un vieux phare'] },
  { cle: 'sorteAutre', label: 'Autre sorte (si « autre »)', idees: ['un nuage', 'une plante qui parle', 'un fantôme gentil'] },
  { cle: 'taille', label: 'Taille', idees: ['tout petit', 'moyen', 'très grand', 'grand comme un pouce'] },
  { cle: 'yeux', label: 'Yeux', idees: ['verts et rieurs', 'bleus', 'noirs et brillants', 'un rouge, un bleu', 'cachés derrière des lunettes'] },
  { cle: 'cheveuxPoils', label: 'Cheveux, poils', idees: ['roux en bataille', 'longs et noirs', 'poils tout doux', 'plumes bleues', 'pas de cheveux'] },
  { cle: 'vetements', label: 'Vêtements', idees: ['une cape jaune', 'une salopette rapiécée', 'un pull trop grand', 'un tablier plein de farine'] },
  { cle: 'signe', label: 'Signe particulier', idees: ['une tache en forme d\'étoile', 'une dent qui manque', 'une oreille pliée', 'il siffle tout le temps'] },
  { cle: 'objet', label: 'Objet fétiche (porte-bonheur)', idees: ['une boussole', 'un caillou brillant', 'une clé ancienne', 'un carnet de dessins', 'une écharpe tricotée'] },
  { cle: 'caractereAutre', label: 'Autre mot de caractère', idees: ['patient', 'distrait', 'rigolo', 'généreux'] },
  { cle: 'naimePas', label: 'Ce qu\'il ou elle n\'aime pas', idees: ['les brocolis', 'se lever tôt', 'le bruit', 'qu\'on se moque des autres', 'la pluie'] },
  { cle: 'talent', label: 'Son talent (ou pouvoir)', idees: ['parle aux oiseaux', 'court très vite', 'répare tout', 'devient invisible quand il rougit', 'se souvient de tout'] },
  { cle: 'amis', label: 'Ses amis', idees: ['une tortue savante', 'sa grande sœur', 'le facteur', 'une bande de moineaux'] },
  { cle: 'rival', label: 'Son rival', idees: ['le champion du village', 'sa cousine qui gagne toujours', 'un corbeau moqueur'] },
  { cle: 'debut', label: 'Le début de son aventure : un jour…', idees: ['il trouve une carte dans une bouteille', 'une porte apparaît au fond du jardin', 'son ami disparaît sans laisser de mot'] },
];
/** Ajoute à une fiche les champs qui lui manquent (sans rien changer à ceux qui existent) */
export function completerFiche(f) {
  for (const c of [...CHAMPS_FICHE, ...CHAMPS_FICHE_PLUS]) if (typeof f[c.cle] !== 'string') f[c.cle] = '';
  if (!SORTES.some(([v]) => v === f.sorte)) f.sorte = '';
  if (!Array.isArray(f.caractere)) f.caractere = [];
  if (typeof f.dessin !== 'string') f.dessin = '';
  if (!f.perso) f.perso = { ...PERSO_DEFAUT };
  return f;
}
/** La fiche la plus récente (ou null) — pour que les autres livres réutilisent le héros */
export function dernierHeros() { const f = lireFiches(); return f.length ? f[f.length - 1] : null; }

// ---------- Morceaux d'interface ----------
/** Rangée de gros boutons de choix. choix = [[valeur, texte]] ou [couleurs] */
export function rangeeChoix(choix, valeur, surChoix, { couleurs = false, classe = '' } = {}) {
  const r = el('div', { class: `hs-choix ${classe}` });
  for (const c of choix) {
    const [v, txt] = Array.isArray(c) ? c : [c, ''];
    const b = el('button', { type: 'button', class: v === valeur ? 'actif' : '', 'aria-pressed': v === valeur ? 'true' : 'false', 'data-v': v, title: txt || v,
      style: couleurs ? { background: v, width: '48px' } : null,
      onclick: () => { for (const x of r.children) { x.classList.toggle('actif', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); } surChoix(v); } }, couleurs ? '' : txt);
    r.append(b);
  }
  return r;
}

export const JAMAIS_OBLIGE = '<p class="hs-libre">💡 C\'est comme ça que font beaucoup d\'histoires, mais tu peux inventer tout ce que tu veux.</p>';

/** Ajoute « 🔊 Lis-moi » à toutes les pages d'un livre (appelé à chaque entrée de page). */
export function avecLisMoi(def) {
  for (const p of def.pages) {
    const entree = p.entree, sortie = p.sortie;
    p.entree = (app, livre) => { if (entree) entree(app, livre); ajouterBoutonLire(livre); };
    p.sortie = (app, livre) => { arreterLecture(); if (sortie) sortie(app, livre); };
  }
  return def;
}

// ---------- Les décors (où, quand) ----------
export const LIEUX = [['foret', '🌲 Forêt'], ['plage', '🏖️ Plage'], ['ville', '🏙️ Ville'], ['montagne', '⛰️ Montagne'], ['chateau', '🏰 Château'], ['espace', '🚀 Espace']];
export const MOMENTS = [['jour', '☀️ Un matin d\'été'], ['nuit', '🌙 La nuit'], ['neige', '❄️ Un jour d\'hiver']];
/** Un décor en SVG (viewBox 0 0 400 240) */
export function dessinerDecor(lieu = 'foret', moment = 'jour') {
  const nuit = moment === 'nuit', neige = moment === 'neige';
  const ciel = lieu === 'espace' ? '#0d1030' : nuit ? '#1d2550' : neige ? '#cfd9e6' : '#9fd3f2';
  const sol = neige ? '#f4f7fb' : { foret: '#5f9c4a', plage: '#ecd28e', ville: '#9a9a9a', montagne: '#7fae5a', chateau: '#6aa456', espace: '#8b8b9a' }[lieu];
  const t = [`<rect width="400" height="240" fill="${ciel}"/>`];
  if (lieu === 'espace' || nuit) for (let i = 0; i < 40; i++) t.push(`<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 150}" r="${i % 3 ? 1 : 1.8}" fill="#fff"/>`);
  if (lieu === 'espace') t.push('<circle cx="320" cy="60" r="34" fill="#4f8fd8"/><path d="M296 52 q14 -10 30 0 q10 12 22 4" stroke="#5fb46a" stroke-width="9" fill="none"/>');
  else if (nuit) t.push('<circle cx="330" cy="50" r="22" fill="#f6eec0"/><circle cx="340" cy="44" r="20" fill="#1d2550"/>');
  else if (!neige) t.push('<circle cx="330" cy="48" r="24" fill="#ffd34d"/>');
  const horizon = 170;
  if (lieu === 'montagne') t.push(`<path d="M0 ${horizon} L90 60 L170 ${horizon} Z" fill="#8a8fa0"/><path d="M120 ${horizon} L240 40 L360 ${horizon} Z" fill="#9aa0b0"/><path d="M216 70 L240 40 L264 70 L252 64 L240 74 L228 64 Z" fill="#fff"/>`);
  if (lieu === 'plage') t.push(`<rect y="${horizon - 40}" width="400" height="44" fill="${nuit ? '#24407a' : '#3b8fd0'}"/><path d="M0 ${horizon - 6} q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`);
  if (lieu === 'ville') for (let i = 0; i < 7; i++) { const h = 50 + (i * 37) % 70; t.push(`<rect x="${i * 58}" y="${horizon - h}" width="50" height="${h}" fill="${['#c97b5a', '#8e6fa8', '#d0a24a', '#6f8fb0'][i % 4]}"/>`); for (let k = 0; k < 3; k++) t.push(`<rect x="${i * 58 + 8 + k * 13}" y="${horizon - h + 10}" width="8" height="10" fill="${nuit ? '#ffe17a' : '#e8f4ff'}"/>`); }
  if (lieu === 'chateau') t.push(`<rect x="140" y="80" width="120" height="${horizon - 80}" fill="#b8b0a0"/><rect x="120" y="60" width="34" height="${horizon - 60}" fill="#a8a090"/><rect x="246" y="60" width="34" height="${horizon - 60}" fill="#a8a090"/><path d="M116 60 L137 30 L158 60 Z M242 60 L263 30 L284 60 Z" fill="#c2477f"/><path d="M184 ${horizon} v-40 q16 -18 32 0 v40 Z" fill="#5e3a1f"/>`);
  t.push(`<rect y="${horizon}" width="400" height="${240 - horizon}" fill="${sol}"/>`);
  if (lieu === 'espace') t.push('<circle cx="80" cy="200" r="12" fill="#77778a"/><circle cx="260" cy="214" r="8" fill="#77778a"/>');
  if (lieu === 'foret' || lieu === 'chateau' || lieu === 'montagne') for (const x of lieu === 'foret' ? [20, 80, 150, 250, 320, 370] : [30, 360]) t.push(`<rect x="${x - 5}" y="${horizon - 20}" width="10" height="30" fill="#6b4423"/><path d="M${x - 26} ${horizon - 14} L${x} ${horizon - 80} L${x + 26} ${horizon - 14} Z" fill="${neige ? '#dfe9e0' : '#2f7d4a'}"/>`);
  if (lieu === 'plage') t.push(`<rect x="300" y="${horizon - 60}" width="8" height="80" fill="#8a5a33" transform="rotate(8 304 ${horizon})"/><path d="M304 ${horizon - 62} q-30 -6 -44 14 M304 ${horizon - 62} q30 -6 44 14 M304 ${horizon - 62} q-10 -24 -34 -26 M304 ${horizon - 62} q14 -24 38 -22" stroke="#2f7d4a" stroke-width="7" fill="none"/>`);
  if (neige) for (let i = 0; i < 50; i++) t.push(`<circle cx="${(i * 71) % 400}" cy="${(i * 37) % 230}" r="2" fill="#fff"/>`);
  return `<svg class="hs-decor" viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="décor">${t.join('')}</svg>`;
}

/** Une fiche personnage de ces livres → un personnage du format BD (rayons/creer/bd/personnage.js) */
export function ficheVersPersoBD(fiche) {
  const p = { ...PERSO_DEFAUT, ...(fiche && fiche.perso) };
  const expr = { content: 'joyeux', triste: 'triste', fache: 'fache', peur: 'peur', surpris: 'surpris', neutre: 'neutre' }[p.expression] || 'joyeux';
  const bd = {
    nom: (fiche && fiche.nom) || 'Mon héros', tete: p.espece === 'robot' ? 'carre' : 'rond', peau: p.espece === 'robot' ? '#c9d1da' : p.peau,
    yeux: 'ronds', couleurYeux: '#3a2a1a', expression: expr,
    cheveux: p.espece === 'enfant' ? (['courts', 'longs', 'boucles', 'couettes', 'aucun'].includes(p.cheveux) ? p.cheveux : 'courts') : 'aucun',
    couleurCheveux: p.espece === 'enfant' ? p.couleurCheveux : p.peau,
    oreilles: p.espece === 'chat' ? 'chat' : p.espece === 'lapin' ? 'lapin' : p.espece === 'dragon' ? 'ours' : 'aucune',
    corps: p.espece === 'dragon' ? 'rond' : 'moyen', habits: p.accessoire === 'cape' ? 'cape' : 'tshirt', couleurHabits: p.habit, couleurBas: '#3a3a52',
    accessoire: ['chapeau', 'lunettes', 'couronne'].includes(p.accessoire) ? p.accessoire : 'aucun',
  };
  return bd;
}
