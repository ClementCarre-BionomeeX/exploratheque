// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La lumière et les couleurs » : la lumière blanche contient toutes les couleurs (prisme, arc-en-ciel, Newton),
// la règle des longueurs d'onde, le ciel bleu, pourquoi les objets ont une couleur, mélanger des lumières ou des peintures,
// les photons et leur énergie, les couleurs des atomes, les LED, la lumière qui libère des électrons,
// les lumières et les couleurs du vivant.
// Faits sourcés : rayons/atomes/lumiere/faits.js ; calculs : lumiere/calculs.js (vérifiés par tests/atomes-lumiere-check.mjs).
import { el, nombre } from '../../../commun/outils.js';
import { adresseFiche } from '../atomes.js';
import { poserAxe, titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { F, src, BANDES, bandeDe, LEDS, ATOMES_LED, atomesDe, FLAMMES } from '../lumiere/faits.js';
import {
  energieEV, milieu, diffusion, ROUGE_REF, cssDe, LAMPES, OBJETS, sousLampe, ajouterLumieres,
  PEINTURES, melangerPeintures, nomCouleur, cssRGB, libereSilicium,
} from '../lumiere/calculs.js';
import CREDITS from '../lumiere/images/credits.js';
import { hypothese, placerHypothese, noterHypothese } from '../../../commun/hypothese.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const virgule = (x, d = 2) => nombre(x, d);
const fiche = (z, texte) => `<a href="${adresseFiche(z)}">${texte}</a>`;
// les autres livres
const ATOME = 'livre.html?l=atomes/atome';
const ANCIENS_FRISE = 'livre.html?l=atomes/materiaux-anciens#p14';
const BOHR = 'livre.html?l=science/modeles#p12';
const JONCTION_LED = 'livre.html?l=robots/jonction-pn#p5';
const JONCTION_COURANT = 'livre.html?l=robots/jonction-pn#p6';
const ALLUMER_LED = 'livre.html?l=robots/fabriquer-led';
const CAPTEURS_LUMIERE = 'livre.html?l=robots/capteurs#p4';
const SUIVEUR = 'livre.html?l=robots/suiveur-ligne';
const ABYSSES_COULEURS = 'livre.html?l=vivant/couleurs-abysses';
const ABYSSES_LUMIERES = 'livre.html?l=vivant/bioluminescence';
const INSECTES_COULEURS = 'livre.html?l=vivant/couleurs-insectes';

const NM = mot('nanomètres', 'Un nanomètre (nm), c\'est un millionième de millimètre. Il en faut un million, alignés, pour faire 1 mm.');
const LONGUEUR_ONDE = mot('longueur d\'onde', 'La lumière avance comme une vague. La longueur d\'onde, c\'est la distance entre deux bosses de la vague.');
const PRISME = mot('prisme', 'Un morceau de verre taillé en triangle. La lumière qui le traverse est déviée, et chaque couleur un peu plus ou un peu moins.');
const PHOTON = mot('photon', 'Un tout petit grain de lumière. Une lampe en envoie des milliards de milliards chaque seconde.');
const EV = mot('électronvolts', 'Une toute petite unité d\'énergie, faite pour mesurer l\'énergie d\'un grain de lumière ou d\'un électron.');
const SEMI = mot('semi-conducteur', 'Une matière qui conduit l\'électricité « un peu » : moins bien qu\'un métal, mieux qu\'un isolant. Le silicium en est un.');
const PIGMENT = mot('pigment', 'Une matière colorée qui garde pour elle certaines couleurs de la lumière et renvoie les autres. La peinture est faite de pigments.');
const DIFFUSER = mot('renvoyée dans tous les sens', 'Les petites molécules de l\'air (azote et oxygène) font rebondir un peu de lumière dans toutes les directions : on dit qu\'elles la diffusent.');

/** Une image du livre, avec son crédit sous l'image (le zoom le reprend) */
function figure(id, legende) {
  const c = CREDITS[id];
  return el('figure', { class: 'figure-sci lu-figure' },
    el('img', { src: `rayons/atomes/lumiere/images/${c.fichier}`, alt: legende.replace(/<[^>]*>/g, ''), loading: 'lazy' }),
    el('figcaption', { html: `${legende} <small class="credit">Image : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` }));
}

function appli(zone) {
  const titre = el('h3', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-sci lu-corps' });
  zone.append(titre, corps);
  return {
    zone, corps,
    titre(t) { titre.textContent = t; },
    vider() { clearInterval(this.minuteur); clearTimeout(this.attente); cancelAnimationFrame(this.anim); corps.replaceChildren(); },
  };
}

// ====================================================================
//  1. Le prisme
// ====================================================================
function prisme(app, livre) {
  app.vider(); app.titre('Le prisme de Newton');
  const etat = { allume: false, deuxieme: false };
  const boite = el('div', { class: 'lu-noir' });
  const info = el('p', { class: 'q-sci' });
  const ordre = [...BANDES].reverse(); // le rouge est le moins dévié : il sort en haut
  function dessiner() {
    const sortie = [178, 100];
    let rayons = '';
    if (etat.allume) {
      rayons += '<polyline points="20,92 132,92 178,100" stroke="#fff" stroke-width="5" fill="none" opacity=".95"/>';
      ordre.forEach((b, i) => {
        const yFin = etat.deuxieme ? 104 + i * 4 : 118 + i * 11;
        const xFin = etat.deuxieme ? 252 : 352;
        rayons += `<line x1="${sortie[0]}" y1="${sortie[1]}" x2="${xFin}" y2="${yFin}" stroke="${b.css}" stroke-width="3.2"/>`;
      });
      if (etat.deuxieme) rayons += '<polyline points="292,110 352,110" stroke="#fff" stroke-width="5" fill="none"/>';
    }
    const prisme2 = etat.deuxieme ? '<polygon points="236,150 316,150 276,80" transform="rotate(180 276 120)" fill="rgba(200,230,255,.28)" stroke="#cfe6ff" stroke-width="2"/>' : '';
    const ecran = etat.deuxieme ? '' : '<rect x="352" y="60" width="6" height="140" fill="#ddd"/>';
    boite.innerHTML = `<svg viewBox="0 0 370 210" class="lu-svg" role="img" aria-label="Une lampe, un prisme et les couleurs qui en sortent">
      <rect x="2" y="78" width="20" height="28" rx="4" fill="${etat.allume ? '#ffe9a0' : '#666'}" stroke="#aaa"/>
      ${rayons}
      <polygon points="110,150 190,150 150,60" fill="rgba(200,230,255,.28)" stroke="#cfe6ff" stroke-width="2"/>
      ${prisme2}${ecran}
      <text x="150" y="172" text-anchor="middle" font-size="13" fill="#ddd">prisme</text>
      ${etat.deuxieme ? '<text x="276" y="172" text-anchor="middle" font-size="13" fill="#ddd">2e prisme, à l\'envers</text>' : '<text x="358" y="52" text-anchor="end" font-size="13" fill="#ddd">écran</text>'}
    </svg>`;
    info.innerHTML = !etat.allume ? 'Allume la lampe : elle envoie une lumière blanche, comme celle du Soleil.'
      : etat.deuxieme ? '<b>Les couleurs se rassemblent… et redonnent du blanc !</b> La lumière blanche, c\'est toutes les couleurs ensemble.'
        : 'La lumière blanche entre dans le prisme… et ressort <b>en couleurs</b>, du rouge (le moins dévié) au violet (le plus dévié).';
  }
  const bAllumer = el('button', { class: 'principal', onclick: () => { etat.allume = !etat.allume; if (!etat.allume) etat.deuxieme = false; maj(); } });
  const b2 = el('button', { onclick: () => { etat.deuxieme = !etat.deuxieme; if (etat.deuxieme) etat.allume = true; maj(); } });
  function maj() {
    bAllumer.textContent = etat.allume ? '🔦 Éteindre' : '🔦 Allumer la lampe';
    b2.textContent = etat.deuxieme ? '➖ Enlever le 2e prisme' : '➕ Un 2e prisme, à l\'envers';
    dessiner();
    if (etat.allume) livre.signaler('prisme');
    if (etat.deuxieme) { livre.signaler('recompose'); livre.reussir('prisme'); }
  }
  app.regler = (allume, deuxieme) => { etat.allume = allume; etat.deuxieme = deuxieme; maj(); };
  maj();
  app.corps.append(info, boite, el('div', { class: 'rangee' }, bAllumer, b2),
    el('p', { class: 'lu-note' }, 'Dessin simplifié : les vrais angles sont plus petits.'),
    el('div', { class: 'lu-deux-images' }, figure('prisme', 'Un vrai prisme : un rayon de lumière blanche entre à gauche, les couleurs sortent à droite.'),
      figure('opticks', 'La première page d\'<i>Opticks</i>, le livre de Newton sur la lumière (1704).')));
}

// ====================================================================
//  2. L'arc-en-ciel : ranger les couleurs
// ====================================================================
const ARC = ['rouge', 'orange', 'jaune', 'vert', 'cyan', 'bleu', 'violet'].map((id) => BANDES.find((b) => b.id === id));
function arc(app, livre) {
  app.vider(); app.titre('Range les couleurs de l\'arc-en-ciel');
  // On range les sept couleurs, puis on vérifie une seule fois (pas d'essai-erreur couleur par couleur)
  const ordre = []; let verifie = false;
  const svg = el('div');
  const info = el('p', { class: 'q-sci' });
  const melange = [4, 1, 6, 0, 3, 5, 2].map((i) => ARC[i]); // un ordre mélangé, toujours le même
  const nomDe = (b) => (b.id === 'cyan' ? 'bleu-vert' : b.nom);
  const puces = melange.map((b) => el('button', { class: 'lu-puce', 'data-c': b.id, onclick: () => toucher(b) }, el('i', { style: { background: b.css } }), nomDe(b)));
  const btn = el('button', { class: 'principal', onclick: () => verifier() }, '🔒 Je vérifie mon arc');
  function dessiner() {
    const liste = verifie ? ARC : ordre;
    const arcs = liste.map((b, i) => `<path d="M ${30 + i * 12} 170 A ${150 - i * 12} ${150 - i * 12} 0 0 1 ${330 - i * 12} 170" stroke="${b.css}" stroke-width="12" fill="none"/>`).join('');
    svg.innerHTML = `<svg viewBox="0 0 360 180" class="lu-svg" style="background:linear-gradient(#9cc9ef,#dff0ff)" role="img" aria-label="L'arc-en-ciel que tu construis">
      ${arcs}<text x="180" y="168" text-anchor="middle" font-size="13" fill="#335">${verifie ? 'Le vrai arc-en-ciel' : ordre.length === 0 ? 'Touche d\'abord la couleur du dehors de l\'arc' : `${ordre.length} couleur${ordre.length > 1 ? 's' : ''} sur 7`}</text></svg>`;
    puces.forEach((p, i) => { const k = ordre.indexOf(melange[i]); p.classList.toggle('lu-pris', k >= 0); p.dataset.rang = k >= 0 ? k + 1 : ''; p.disabled = verifie; });
    btn.disabled = verifie || ordre.length < 7;
  }
  function toucher(b) {
    if (verifie) return;
    const k = ordre.indexOf(b);
    if (k >= 0) ordre.splice(k, 1); else ordre.push(b);
    dessiner();
  }
  function verifier(montrer = false) {
    const mien = ordre.slice();
    verifie = true;
    const bien = mien.filter((b, k) => b === ARC[k]).length;
    if (montrer) info.innerHTML = 'Le <b>rouge dehors</b>, le <b>violet dedans</b> : chaque goutte de pluie fait comme un petit prisme.';
    else {
      const envers = mien[0] === ARC[6] && mien[6] === ARC[0];
      info.innerHTML = `Ton arc : ${mien.map(nomDe).join(', ')}.<br>${bien === 7 ? '🌈 Exactement l\'ordre des gouttes de pluie !' : `${bien} couleur${bien > 1 ? 's' : ''} sur 7 à la bonne place. ${envers ? 'Tu l\'as fait à l\'envers : c\'est l\'ordre du deuxième arc, le pâle ! Dans l\'arc principal, le rouge est dehors.' : 'La règle qui aide : les couleurs vont dans l\'ordre des longueurs d\'onde, du rouge (dehors) au violet (dedans).'}`}`;
      noterHypothese(livre, { id: 'arc', question: 'L\'ordre des couleurs de l\'arc-en-ciel', pari: mien.map(nomDe).join(', '), reponse: ARC.map(nomDe).join(', '), proche: bien === 7 });
      if (bien === 7) livre.reussir('arc');
    }
    livre.signaler('arc');
    dessiner();
  }
  app.toutRanger = () => { if (verifie) return; ordre.splice(0, 7, ...ARC); verifier(true); };
  dessiner(); info.textContent = 'Touche les couleurs dans l\'ordre, du bord extérieur de l\'arc vers l\'intérieur (touche encore une couleur pour la retirer), puis vérifie.';
  app.corps.append(info, svg, el('div', { class: 'lu-puces' }, puces),
    el('div', { class: 'rangee' }, btn, el('button', { class: 'petit', onclick: () => arc(app, livre) }, 'Recommencer')),
    figure('arc-en-ciel', 'Un double arc-en-ciel en Alaska. Dans le grand arc, le rouge est dehors ; dans le second, plus pâle, l\'ordre est à l\'envers.'));
}

// ====================================================================
//  3. La règle des couleurs (longueurs d'onde)
// ====================================================================
const MIN_R = 300, MAX_R = 800;
const DEFIS_REGLE = [
  { id: 'vert', texte: 'Trouve le vert', ok: (nm) => bandeDe(nm)?.id === 'vert' },
  { id: 'rouge', texte: 'Trouve le rouge', ok: (nm) => bandeDe(nm)?.id === 'rouge' },
  { id: 'uv', texte: 'Trouve une lumière invisible, plus courte que le violet', ok: (nm) => nm < F.visible.v[0] },
];
function regle(app, livre) {
  app.vider(); app.titre('La règle des couleurs');
  const X = (nm) => 20 + ((nm - MIN_R) / (MAX_R - MIN_R)) * 520;
  let bandes = '';
  for (let nm = MIN_R; nm < MAX_R; nm += 5) {
    const c = cssDe(nm + 2.5);
    bandes += `<rect x="${X(nm)}" y="20" width="${X(nm + 5) - X(nm) + 0.5}" height="44" fill="${c || '#8a8a8a'}"/>`;
  }
  let traits = '';
  for (let nm = MIN_R; nm <= MAX_R; nm += 50) traits += `<line x1="${X(nm)}" x2="${X(nm)}" y1="64" y2="72" stroke="#555"/><text x="${X(nm)}" y="86" text-anchor="middle" class="grad">${nm}</text>`;
  const v0 = F.visible.v[0], v1 = F.visible.v[1];
  const fond = `<rect x="${X(MIN_R)}" y="20" width="${X(v0) - X(MIN_R)}" height="44" fill="url(#lu-hachures)"/><rect x="${X(v1)}" y="20" width="${X(MAX_R) - X(v1)}" height="44" fill="url(#lu-hachures)"/>
    <text x="${(X(MIN_R) + X(v0)) / 2}" y="39" text-anchor="middle" class="zone">ultra-</text><text x="${(X(MIN_R) + X(v0)) / 2}" y="53" text-anchor="middle" class="zone">violet</text>
    <text x="${(X(v1) + X(MAX_R)) / 2}" y="39" text-anchor="middle" class="zone">infra-</text><text x="${(X(v1) + X(MAX_R)) / 2}" y="53" text-anchor="middle" class="zone">rouge</text>`;
  const curseur = el('input', { type: 'range', min: MIN_R, max: MAX_R, step: 1, value: 530, class: 'lu-curseur lu-curseur-regle', 'aria-label': 'longueur d\'onde en nanomètres' });
  const dessin = el('div');
  const vague = el('div');
  const mesure = el('div', { class: 'lu-mesure' });
  const faits = new Set(livre.lire('regle', []));
  const defis = el('div', { class: 'lu-defis' });
  // La règle reste fermée tant que l'hypothèse de la page n'est pas faite : ouverte, elle montre la réponse
  let fermee = true;
  const verrou = el('p', { class: 'lu-verrou' }, '🔒 Fais d\'abord ton hypothèse, à gauche : la règle s\'ouvre ensuite.');
  function maj() {
    if (fermee) return;
    const nm = +curseur.value;
    const b = bandeDe(nm);
    const c = cssDe(nm);
    dessin.innerHTML = `<svg viewBox="0 0 560 96" class="lu-svg lu-large lu-regle" role="img" aria-label="Règle des longueurs d'onde, de 300 à 800 nanomètres">
      <defs><pattern id="lu-hachures" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#777"/><rect width="4" height="8" fill="#999"/></pattern></defs>
      ${bandes}${fond}${traits}
      <polygon points="${X(nm) - 8},6 ${X(nm) + 8},6 ${X(nm)},20" fill="var(--encre)"/><line x1="${X(nm)}" x2="${X(nm)}" y1="20" y2="64" stroke="#fff" stroke-width="2"/></svg>`;
    // la vague : une bosse tous les nm/8 pixels (même échelle pour toutes les couleurs)
    const p = nm / 8; let d = 'M 0 30';
    for (let x = 0; x <= 560; x += 2) d += ` L ${x} ${30 - 18 * Math.sin((2 * Math.PI * x) / p)}`;
    vague.innerHTML = `<svg viewBox="0 0 560 60" class="lu-svg lu-large" style="background:#15161c" role="img" aria-label="La vague de cette lumière"><path d="${d}" stroke="${c || '#9a9a9a'}" stroke-width="3" fill="none" ${c ? '' : 'stroke-dasharray="6 5"'}/></svg>`;
    mesure.replaceChildren(el('span', { class: 'lu-pastille', style: { background: c || 'repeating-linear-gradient(45deg,#777 0 4px,#999 4px 8px)' } }),
      el('span', { html: b ? `<b>${nombre(nm)} nanomètres</b> : du <b>${b.nom}</b>.`
        : `<b>${nombre(nm)} nanomètres</b> : <b>invisible</b> pour nos yeux (${nm < v0 ? 'ultraviolet, plus court que le violet' : 'infrarouge, plus long que le rouge'}).` }));
    for (const x of DEFIS_REGLE) if (x.ok(nm) && !faits.has(x.id)) { faits.add(x.id); livre.garder('regle', [...faits]); }
    defis.replaceChildren(...DEFIS_REGLE.map((x) => el('span', { class: faits.has(x.id) ? 'lu-fait' : '', 'data-defi': x.id }, x.texte)));
    if (faits.size === DEFIS_REGLE.length) { livre.reussir('regle'); livre.signaler('regle'); }
  }
  curseur.addEventListener('input', maj);
  app.aller = (nm) => { curseur.value = nm; maj(); };
  app.ouvrirRegle = () => { if (!fermee) return; fermee = false; verrou.remove(); for (const n of contenu) n.classList.remove('cache'); maj(); };
  const contenu = [dessin, curseur, mesure, titreAxe('la vague de cette lumière (dessinée très, très grossie)', 'x'), vague, defis,
    aideLecture([
      'La règle va de 300 à 800 nanomètres, de gauche à droite. Les nombres sont écrits dessous.',
      'Chaque couleur a sa place : le violet vers 400, le vert vers 530, le rouge vers 700.',
      'Les deux bouts rayés de gris sont <b>invisibles</b> pour nos yeux : l\'ultraviolet à gauche, l\'infrarouge à droite.',
      'Fais glisser le curseur : la vague en dessous s\'allonge quand on va vers le rouge.',
    ], { titre: 'Comment lire cette règle' })];
  for (const n of contenu) n.classList.add('cache');
  app.corps.append(verrou, ...contenu);
}

// ====================================================================
//  4. Le ciel bleu
// ====================================================================
function ciel(app, livre) {
  app.vider(); app.titre('Pourquoi le ciel est bleu');
  const valeurs = BANDES.map((b) => ({ b, nm: Math.round(milieu(b)), x: diffusion(milieu(b)) }));
  const max = Math.ceil(Math.max(...valeurs.map((v) => v.x)));
  const phrase = phraseLecture();
  const graphe = el('div', { class: 'lu-barres' });
  const barres = valeurs.map((v) => el('div', { class: 'lu-barre', 'data-c': v.b.id, onclick: () => choisir(v) }, el('i', { style: { height: `${(v.x / max) * 100}%`, background: v.b.css } })));
  graphe.append(...barres);
  poserAxe(graphe, { max, format: (x) => nombre(x), cibles: 4 });
  function choisir(v) {
    for (const b of barres) b.classList.toggle('actif', b.dataset.c === v.b.id);
    phrase.innerHTML = v.b.id === 'rouge' ? `Le <b>rouge</b> (vers ${v.nm} nm) : c'est notre mesure, <b>1 fois</b>.`
      : `Le <b>${v.b.nom}</b> (vers ${v.nm} nm) est renvoyé dans tous les sens <b>${virgule(v.x, 1)} fois</b> plus que le rouge de ${ROUGE_REF} nm.`;
    livre.signaler('barre', v.b.id);
  }
  app.choisir = (id) => choisir(valeurs.find((v) => v.b.id === id));
  // la scène : le Soleil haut ou bas
  const scene = el('div', { class: 'lu-ciel-scene' });
  const hauteur = el('input', { type: 'range', min: 2, max: 80, value: 60, class: 'lu-curseur', 'aria-label': 'hauteur du Soleil' });
  const dire = el('p', { class: 'q-sci' });
  function scene_() {
    const h = +hauteur.value, t = Math.max(0, Math.min(1, (h - 4) / 30)); // 0 = coucher, 1 = Soleil haut
    const mix = (a, b) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
    const haut = mix([40, 50, 110], [60, 130, 230]), bas = mix([255, 120, 40], [170, 210, 250]);
    const sx = 330 - 160 * (h / 90), sy = 175 - 150 * Math.sin((h * Math.PI) / 180);
    const soleil = t < 0.4 ? '#ff7a2a' : '#fff4c0';
    scene.innerHTML = `<svg viewBox="0 0 360 200" class="lu-svg" role="img" aria-label="Le ciel et le Soleil">
      <defs><linearGradient id="lu-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(${haut})"/><stop offset="1" stop-color="rgb(${bas})"/></linearGradient></defs>
      <rect width="360" height="200" fill="url(#lu-ciel)"/>
      <line x1="${sx}" y1="${sy}" x2="40" y2="175" stroke="${soleil}" stroke-width="3" stroke-dasharray="6 4"/>
      <circle cx="${sx}" cy="${sy}" r="16" fill="${soleil}"/>
      <rect y="175" width="360" height="25" fill="#3f6b3a"/><text x="40" y="192" text-anchor="middle" font-size="18">🧍</text>
      <text x="352" y="16" text-anchor="end" font-size="12" fill="#fff">l'air</text></svg>`;
    dire.innerHTML = h > 25 ? '☀️ Le Soleil est haut : sa lumière traverse peu d\'air. Le bleu, renvoyé partout, colore tout le ciel.'
      : '🌅 Le Soleil est bas : sa lumière traverse <b>beaucoup plus d\'air</b> pour arriver jusqu\'à toi. Le bleu et le vert ont été renvoyés ailleurs en chemin : il reste surtout l\'orange et le rouge.';
    if (h <= 8) livre.signaler('coucher');
  }
  hauteur.addEventListener('input', scene_);
  app.soleil = (h) => { hauteur.value = h; scene_(); };
  scene_();
  app.corps.append(
    titreAxe('combien l\'air renvoie cette couleur dans tous les sens (fois plus que le rouge)'), graphe,
    el('div', { class: 'lu-noms' }, valeurs.map((v) => el('span', {}, v.b.id === 'cyan' ? 'bleu-vert' : v.b.nom))), phrase,
    aideLecture([
      'Il y a une barre par couleur, du violet à gauche au rouge à droite.',
      'Plus une barre est haute, plus l\'air renvoie cette couleur dans tous les sens.',
      'Le rouge sert de mesure : sa barre vaut 1. Lis la hauteur des autres sur les nombres à gauche.',
      'Touche une barre pour lire sa phrase.',
    ], { apres: `Comment on calcule : 700 divisé par la longueur d'onde, puis multiplié 4 fois par lui-même ${src('rayleigh4')}.` }),
    scene, titreAxe('hauteur du Soleil : bas à gauche, haut à droite', 'x'), hauteur, dire,
    el('p', { class: 'lu-note' }, 'Dessin pour comprendre : les couleurs du ciel ne sont pas calculées.'));
}

// ====================================================================
//  5. Les objets sous une lampe
// ====================================================================
const DESSINS = {
  fraise: (c) => `<path d="M50 88 C20 70 14 40 30 28 C40 20 50 26 50 26 C50 26 60 20 70 28 C86 40 80 70 50 88 Z" fill="${c}" stroke="#bbb" stroke-width="2"/><path d="M38 24 L50 14 L62 24" stroke="#bbb" stroke-width="3" fill="none"/>`,
  feuille: (c) => `<path d="M14 80 C20 30 60 12 88 14 C86 50 60 86 14 80 Z" fill="${c}" stroke="#bbb" stroke-width="2"/><path d="M14 80 L70 30" stroke="#bbb" stroke-width="2"/>`,
  citron: (c) => `<ellipse cx="50" cy="52" rx="38" ry="28" fill="${c}" stroke="#bbb" stroke-width="2"/><circle cx="88" cy="52" r="4" fill="${c}" stroke="#bbb"/>`,
  ballon: (c) => `<circle cx="50" cy="50" r="36" fill="${c}" stroke="#bbb" stroke-width="2"/><path d="M28 34 Q50 20 72 34" stroke="#bbb" stroke-width="2" fill="none"/>`,
  neige: (c) => `<circle cx="50" cy="66" r="24" fill="${c}" stroke="#bbb" stroke-width="2"/><circle cx="50" cy="30" r="16" fill="${c}" stroke="#bbb" stroke-width="2"/>`,
  charbon: (c) => `<polygon points="18,70 30,36 58,26 84,44 80,76 44,84" fill="${c}" stroke="#bbb" stroke-width="2"/>`,
};
const pastille = (c) => `<i style="background:${cssRGB(c)}"></i>`;
const NOMS_RVB = ['rouge', 'vert', 'bleu'];
function listeCouleurs(c) {
  const l = NOMS_RVB.filter((_, i) => c[i]);
  return l.length ? l.join(' et ') : 'rien';
}
function expliquer(lampeId, objetId) {
  const L = LAMPES[lampeId], O = OBJETS[objetId];
  const vu = sousLampe(L.rgb, O.renvoie);
  const nom = nomCouleur(vu);
  return `${O.icone} <b>${O.nom}</b> renvoie : ${listeCouleurs(O.renvoie)}. La lampe ${L.nom} contient : ${listeCouleurs(L.rgb)}. `
    + `Il revient donc vers ton œil : ${listeCouleurs(vu)} → ${pastille(vu)} <b>${nom}</b>.`;
}
function lampe(app, livre) {
  app.vider(); app.titre('Une lampe, six objets');
  let lampeId = 'blanche', choisi = null;
  const phrase = el('p', { class: 'q-sci lu-pourquoi' }, 'Choisis une lampe, puis touche un objet pour savoir pourquoi il a cette couleur.');
  const boutons = Object.entries(LAMPES).map(([id, L]) => el('button', { class: 'lu-lampe', 'data-lampe': id, onclick: () => allumer(id) }, el('i', { style: { background: cssRGB(L.rgb) } }), `lampe ${L.nom}`));
  const objets = el('div', { class: 'lu-objets' });
  function dessiner() {
    for (const b of boutons) b.classList.toggle('actif', b.dataset.lampe === lampeId);
    objets.replaceChildren(...Object.entries(OBJETS).map(([id, O]) => {
      const vu = sousLampe(LAMPES[lampeId].rgb, O.renvoie);
      return el('button', { class: `lu-objet${choisi === id ? ' actif' : ''}`, 'data-objet': id, 'data-vu': nomCouleur(vu), onclick: () => { choisi = id; dessiner(); phrase.innerHTML = expliquer(lampeId, id); livre.signaler('objet', id); } },
        el('span', { html: `<svg viewBox="0 0 100 96">${DESSINS[id](cssRGB(vu))}</svg>` }), el('span', {}, O.nom.replace(/^(la|le|les) /, '')));
    }));
    objets.style.background = lampeId === 'blanche' ? '#2a2b33' : `rgb(${LAMPES[lampeId].rgb.map((x) => 20 + 30 * x).join(',')})`;
  }
  function allumer(id) { lampeId = id; dessiner(); if (choisi) phrase.innerHTML = expliquer(lampeId, choisi); livre.signaler('lampe', id); }
  app.allumer = allumer;
  app.toucher = (id) => objets.querySelector(`[data-objet=${id}]`).click();
  dessiner();
  app.corps.append(el('div', { class: 'lu-lampes' }, boutons), objets, phrase,
    el('p', { class: 'lu-note' }, 'Dessin simplifié : on ne garde que trois couleurs de lumière, le rouge, le vert et le bleu. Les vrais objets renvoient un peu de tout, en plus ou moins grande quantité.'));
}

// ====================================================================
//  6. Défi : quelle couleur sous la lampe ?
// ====================================================================
const QUESTIONS_LAMPE = [['fraise', 'verte'], ['feuille', 'rouge'], ['citron', 'rouge'], ['citron', 'verte'], ['neige', 'bleue'], ['ballon', 'rouge']];
const CHOIX = [['noir', [0, 0, 0]], ['rouge', [1, 0, 0]], ['vert', [0, 1, 0]], ['bleu', [0, 0, 1]], ['jaune', [1, 1, 0]], ['blanc', [1, 1, 1]]];
function defiLampe(app, livre) {
  app.vider(); app.titre('Défi : quelle couleur sous la lampe ?');
  const bilans = {};
  const score = el('div', { class: 'lu-score' });
  const majScore = () => {
    const n = Object.keys(bilans).length, bons = Object.values(bilans).filter(Boolean).length;
    score.textContent = `${n} prévision${n > 1 ? 's' : ''} sur ${QUESTIONS_LAMPE.length} · ${bons} confirmée${bons > 1 ? 's' : ''}`;
    if (bons === QUESTIONS_LAMPE.length) { livre.reussir('lampe'); livre.signaler('defi-lampe'); }
  };
  // Une prévision par question : toucher une couleur la verrouille, puis on explique avec la règle des 3 étapes
  const hs = [];
  const lignes = QUESTIONS_LAMPE.map(([o, l], i) => {
    const bonne = nomCouleur(sousLampe(LAMPES[l].rgb, OBJETS[o].renvoie));
    const h = hypothese({
      livre, id: `lampe-${i}`, compact: true, question: '',
      choix: CHOIX.map(([nom, c]) => ({ v: nom, t: `${pastille(c)} ${nom}` })),
      reponse: bonne,
      comparer: (pari, vrai) => `${pari === vrai ? '👍 Bien prévu.' : `🤔 Tu prévoyais ${pari}.`} ${expliquer(l, o)}`,
      expliquer: () => expliquer(l, o),
      apres: (b) => { bilans[i] = b.proche; majScore(); },
    });
    hs.push(h);
    return el('div', { class: 'lu-question', 'data-q': i }, el('b', {}, `${OBJETS[o].icone} Sous la lampe ${l}, ${OBJETS[o].nom} paraît…`), h.el);
  });
  app.toutRepondre = () => hs.forEach((h) => h.montrer());
  app.corps.append(score, el('div', { class: 'lu-questions' }, lignes));
  majScore();
}

// ====================================================================
//  7. L'écran : mélanger des lumières
// ====================================================================
const DEFIS_ECRAN = ['jaune', 'cyan (bleu-vert)', 'magenta (rose-violet)', 'blanc'];
function ecran(app, livre) {
  app.vider(); app.titre('Les trois lumières de l\'écran');
  const v = [100, 0, 0];
  const scene = el('div', { class: 'lu-noir' });
  const pas = el('div', { class: 'lu-pastille' });
  const nom = el('div');
  const faits = new Set(livre.lire('ecran', []));
  const defis = el('div', { class: 'lu-defis' });
  const curseurs = ['rouge', 'vert', 'bleu'].map((n, i) => el('input', { type: 'range', min: 0, max: 100, step: 5, value: v[i], 'aria-label': `lumière ${n}`, 'data-c': n, oninput: (e) => { v[i] = +e.target.value; maj(); } }));
  function maj() {
    const c = v.map((x) => x / 100);
    const l = (i) => [0, 1, 2].map((k) => (k === i ? c[i] : 0));
    scene.innerHTML = `<svg viewBox="0 0 300 200" class="lu-svg" role="img" aria-label="Trois lampes rouge, verte et bleue qui se croisent">
      <g style="mix-blend-mode:normal;isolation:isolate">
      <circle cx="115" cy="80" r="62" fill="${cssRGB(l(0))}" style="mix-blend-mode:screen"/>
      <circle cx="185" cy="80" r="62" fill="${cssRGB(l(1))}" style="mix-blend-mode:screen"/>
      <circle cx="150" cy="138" r="62" fill="${cssRGB(l(2))}" style="mix-blend-mode:screen"/></g></svg>`;
    const m = ajouterLumieres(l(0), l(1), l(2));
    pas.style.background = cssRGB(m);
    const n = nomCouleur(m);
    nom.innerHTML = `Les trois lampes ensemble, sur un seul point : <b>${n}</b>`;
    if (DEFIS_ECRAN.includes(n) && v.every((x) => x === 0 || x === 100) && !faits.has(n)) { faits.add(n); livre.garder('ecran', [...faits]); livre.signaler('ecran', n); }
    defis.replaceChildren(el('span', {}, 'Fabrique :'), ...DEFIS_ECRAN.map((d) => el('span', { class: faits.has(d) ? 'lu-fait' : '', 'data-defi': d }, d)));
    if (faits.size === DEFIS_ECRAN.length) livre.reussir('ecran');
  }
  app.regler = (r, g, b) => { [r, g, b].forEach((x, i) => { v[i] = x; curseurs[i].value = x; }); maj(); };
  maj();
  app.corps.append(scene,
    el('div', { class: 'lu-reglages' }, ['🔴 rouge', '🟢 vert', '🔵 bleu'].flatMap((t, i) => [el('b', {}, t), curseurs[i], el('span', {}, '')])),
    el('div', { class: 'lu-melange' }, pas, nom), defis,
    el('p', { class: 'lu-note' }, 'Pousse chaque curseur à fond (100) ou à zéro pour réussir un défi.'),
    figure('pixels', 'Un écran vu de très près : des petits points rouges, verts et bleus.'));
}

// ====================================================================
//  8. Les peintures
// ====================================================================
const DEFIS_PEINTURE = ['vert', 'rouge', 'bleu', 'noir'];
function peinture(app, livre) {
  app.vider(); app.titre('Mélanger des peintures');
  const dans = new Set(['jaune']);
  const pot = el('div', { class: 'lu-pastille' });
  const nom = el('div');
  const garde = el('ul', { class: 'lu-garde' });
  const faits = new Set(livre.lire('peinture', []));
  const defis = el('div', { class: 'lu-defis' });
  const boutons = Object.entries(PEINTURES).map(([id, P]) => el('button', { class: 'lu-pot', 'data-p': id, onclick: () => { if (dans.has(id)) dans.delete(id); else dans.add(id); maj(); } }, el('i', { style: { background: P.css } }), P.nom));
  function maj() {
    for (const b of boutons) b.classList.toggle('actif', dans.has(b.dataset.p));
    const ps = [...dans].map((id) => PEINTURES[id].renvoie);
    const m = ps.length ? melangerPeintures(...ps) : [1, 1, 1];
    pot.style.background = cssRGB(m);
    const n = nomCouleur(m);
    nom.innerHTML = dans.size ? `Dans le pot : <b>${n}</b>` : 'Le pot est vide : on voit le papier blanc.';
    garde.replaceChildren(...[...dans].map((id) => el('li', { html: `le <b>${PEINTURES[id].nom}</b> garde pour lui le ${listeCouleurs(PEINTURES[id].renvoie.map((x) => 1 - x))}` })),
      el('li', { html: `il ne reste plus que : <b>${listeCouleurs(m)}</b> ${pastille(m)}` }));
    if (dans.size >= 2 && DEFIS_PEINTURE.includes(n) && !faits.has(n)) { faits.add(n); livre.garder('peinture', [...faits]); livre.signaler('peinture', n); }
    defis.replaceChildren(el('span', {}, 'Fabrique :'), ...DEFIS_PEINTURE.map((d) => el('span', { class: faits.has(d) ? 'lu-fait' : '', 'data-defi': d }, d)));
    if (faits.size === DEFIS_PEINTURE.length) livre.reussir('peinture');
  }
  app.mettre = (...ids) => { dans.clear(); ids.forEach((i) => dans.add(i)); maj(); };
  maj();
  app.corps.append(el('p', { class: 'q-sci' }, 'Touche les pots pour les verser (ou les retirer) dans le mélange.'),
    el('div', { class: 'lu-pots' }, boutons), el('div', { class: 'lu-melange' }, pot, nom), garde, defis,
    el('p', { class: 'lu-note' }, 'Dessin simplifié : trois couleurs de lumière seulement. De vraies peintures donnent des couleurs moins pures.'));
}

// ====================================================================
//  9. Les photons : l'énergie de chaque couleur
// ====================================================================
const EXTRA = [{ id: 'uv', nom: 'ultra-violet', nm: 300, invisible: true }, { id: 'ir', nom: 'infra-rouge', nm: 1000, invisible: true }];
function photons(app, livre) {
  app.vider(); app.titre('L\'énergie d\'un grain de lumière');
  const valeurs = [EXTRA[0], ...BANDES.map((b) => ({ id: b.id, nom: b.id === 'cyan' ? 'bleu-vert' : b.nom, nm: Math.round(milieu(b)), css: b.css })), EXTRA[1]]
    .map((v) => ({ ...v, e: energieEV(v.nm) }));
  const max = 4.5;
  const phrase = phraseLecture();
  const graphe = el('div', { class: 'lu-barres' });
  const barres = valeurs.map((v) => el('div', { class: `lu-barre${v.invisible ? ' lu-invisible' : ''}`, 'data-c': v.id, onclick: () => choisir(v) }, el('i', { style: { height: `${(v.e / max) * 100}%`, background: v.css } })));
  graphe.append(...barres);
  poserAxe(graphe, { max, format: (x) => virgule(x, 1), cibles: 4, entier: false });
  function choisir(v) {
    for (const b of barres) b.classList.toggle('actif', b.dataset.c === v.id);
    const rouge = valeurs.find((x) => x.id === 'rouge');
    phrase.innerHTML = `Un photon <b>${v.nom}</b> (${nombre(v.nm)} nm) porte <b>${virgule(v.e)} électronvolts</b>`
      + (v.id === 'rouge' ? '.' : ` : ${v.e > rouge.e ? `${virgule(v.e / rouge.e, 1)} fois plus` : `${virgule(rouge.e / v.e, 1)} fois moins`} qu'un photon rouge.`)
      + (v.invisible ? ' <i>(invisible pour nos yeux)</i>' : '');
    livre.signaler('photon', v.id);
  }
  app.choisir = (id) => choisir(valeurs.find((v) => v.id === id));
  app.corps.append(
    titreAxe('énergie d\'un seul photon (en électronvolts)'), graphe,
    el('div', { class: 'lu-noms' }, valeurs.map((v) => el('span', {}, v.nom))), phrase,
    aideLecture([
      'Il y a une barre par sorte de lumière : l\'ultraviolet tout à gauche, puis du violet au rouge, et l\'infrarouge tout à droite.',
      'Les barres rayées de gris sont des lumières invisibles pour nos yeux.',
      'Plus une barre est haute, plus <b>un seul</b> grain de cette lumière porte d\'énergie.',
      'Lis la hauteur sur les nombres à gauche. Touche une barre pour lire sa phrase.',
    ], { apres: 'Comment on calcule : 1 240 divisé par la longueur d\'onde en nanomètres (la formule E = hc/λ de la page « Photon » de Wikipédia).' }));
}

// ====================================================================
//  10. Les flammes : chaque atome a ses couleurs
// ====================================================================
function flammes(app, livre) {
  app.vider(); app.titre('Chaque atome a sa couleur');
  const vus = new Set();
  const dessin = el('div', { class: 'lu-noir' });
  const info = el('div', { class: 'carte-appli lu-carte-info' }, 'Touche un élément : on en met un peu dans la flamme.');
  const boutons = FLAMMES.map((f) => el('button', { 'data-sym': f.sym, onclick: () => bruler(f) }, f.sym));
  function bruler(f) {
    for (const b of boutons) b.classList.toggle('actif', b.dataset.sym === (f && f.sym));
    const c = f ? f.css : '#6aa8ff';
    dessin.innerHTML = `<svg viewBox="0 0 300 170" class="lu-svg" role="img" aria-label="Une flamme de laboratoire">
      <defs><radialGradient id="lu-flamme" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
      <path d="M150 20 C120 70 115 110 150 130 C185 110 180 70 150 20 Z" fill="url(#lu-flamme)"/>
      <rect x="138" y="128" width="24" height="36" fill="#8a8f99"/><rect x="118" y="160" width="64" height="8" fill="#6a6f79"/></svg>`;
    if (!f) return;
    vus.add(f.sym);
    info.innerHTML = `<p><b>${fiche(f.z, f.sym)}</b> : la flamme devient <b>${f.nom}</b>.</p><p>${f.sym === 'Na' ? 'C\'est aussi la lumière jaune des lampadaires au sodium.' : `Touche les ${FLAMMES.length} éléments pour comparer.`}</p>`;
    if (vus.size === FLAMMES.length) { livre.reussir('flammes'); }
    livre.signaler('flamme', f.sym);
  }
  app.bruler = (sym) => bruler(FLAMMES.find((f) => f.sym === sym));
  bruler(null);
  app.corps.append(el('div', { class: 'lu-choix' }, boutons), dessin, info,
    el('p', { class: 'lu-note' }, 'Dessin : les couleurs de la flamme sont celles décrites par Wikipédia, peintes à la main.'),
    figure('flammes', 'De vraies flammes colorées par différents éléments (de gauche à droite : lithium, strontium, calcium, sodium, baryum, bore, cuivre, césium, potassium).'));
}

// ====================================================================
//  11. Les LED
// ====================================================================
// « une LED » : la couleur s'accorde au féminin (les autres noms ne changent pas)
const LED_AU_FEMININ = { vert: 'verte', bleu: 'bleue', violet: 'violette', ultraviolet: 'ultraviolette' };
function leds(app, livre) {
  app.vider(); app.titre('Une LED, une couleur');
  const vues = new Set();
  const dessin = el('div', { class: 'lu-noir' });
  const info = el('div', { class: 'carte-appli lu-carte-info' });
  const boutons = LEDS.map((L) => el('button', { 'data-led': L.id, onclick: () => choisir(L) }, el('i', { style: { display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: L.invisible ? '#888' : L.css, marginRight: '.3em' } }), L.nom));
  const plage = (a, unite) => (a[0] === null ? `moins de ${virgule(a[1])} ${unite}` : a[1] === null ? `plus de ${virgule(a[0])} ${unite}` : `entre ${virgule(a[0])} et ${virgule(a[1])} ${unite}`);
  function choisir(L) {
    for (const b of boutons) b.classList.toggle('actif', b.dataset.led === L.id);
    vues.add(L.id);
    const lueur = L.invisible ? '' : `<circle cx="150" cy="62" r="70" fill="url(#lu-lueur)"/>`;
    dessin.innerHTML = `<svg viewBox="0 0 300 180" class="lu-svg" role="img" aria-label="Une LED allumée">
      <defs><radialGradient id="lu-lueur"><stop offset="0" stop-color="${L.css}" stop-opacity=".9"/><stop offset="1" stop-color="${L.css}" stop-opacity="0"/></radialGradient></defs>
      ${lueur}<path d="M128 100 V60 A22 22 0 0 1 172 60 V100 Z" fill="${L.invisible ? '#e8e8f0' : L.css}" stroke="#ddd" stroke-width="2" opacity=".95"/>
      <rect x="122" y="100" width="56" height="8" fill="#ccc"/><line x1="140" y1="108" x2="140" y2="170" stroke="#bbb" stroke-width="4"/><line x1="160" y1="108" x2="160" y2="160" stroke="#bbb" stroke-width="4"/>
      ${L.invisible ? `<text x="150" y="30" text-anchor="middle" font-size="14" fill="#ddd">allumée… mais invisible pour nos yeux</text>` : ''}</svg>`;
    const atomes = [...new Set(L.materiaux.flatMap(atomesDe))].map((a) => fiche(ATOMES_LED[a][1], ATOMES_LED[a][0])).join(', ');
    info.innerHTML = `<p><b>LED ${LED_AU_FEMININ[L.id] || L.nom.toLowerCase()}</b> : longueur d'onde ${plage(L.nm, 'nm')}.</p>
      <p>Pour l'allumer, il faut ${plage(L.v, 'volts')}.</p>
      <p>Matériaux : ${L.materiaux.join(', ')}. Dedans, il y a ces atomes : ${atomes}.</p>`;
    if (vues.size === LEDS.length) livre.reussir('leds');
    livre.signaler('led', L.id);
  }
  app.choisir = (id) => choisir(LEDS.find((L) => L.id === id));
  choisir(LEDS[1]);
  app.corps.append(el('div', { class: 'lu-choix' }, boutons), dessin, info,
    figure('leds', 'Des LED de plusieurs couleurs. Chaque couleur vient d\'un matériau différent.'));
}

// ====================================================================
//  12. La lumière libère des électrons
// ====================================================================
const LUMIERES_CAPTEUR = [
  { id: 'rouge', nom: 'rouge', nm: 650 }, { id: 'vert', nom: 'verte', nm: 530 }, { id: 'bleu', nom: 'bleue', nm: 460 },
  { id: 'ir', nom: 'infrarouge lointain', nm: 1500 },
];
function capteur(app, livre) {
  app.vider(); app.titre('La lumière libère des électrons');
  const etat = { force: 0, lumiere: LUMIERES_CAPTEUR[1], libres: 0, photons: [] };
  const scene = el('div', { class: 'lu-noir' });
  const compteur = el('div', { class: 'lu-compteur', 'aria-live': 'polite' });
  const resistance = el('p', { class: 'q-sci' });
  const forces = [['éteinte', 0], ['faible', 1], ['forte', 4]].map(([n, f]) => el('button', { 'data-force': f, onclick: () => { etat.force = f; maj(); } }, `💡 ${n}`));
  const couleurs = LUMIERES_CAPTEUR.map((L) => el('button', { 'data-lumiere': L.id, onclick: () => { etat.lumiere = L; maj(); } }, L.nom));
  function maj() {
    for (const b of forces) b.classList.toggle('actif', +b.dataset.force === etat.force);
    for (const b of couleurs) b.classList.toggle('actif', b.dataset.lumiere === etat.lumiere.id);
    const marche = etat.force > 0 && libereSilicium(etat.lumiere.nm, F.silicium.v);
    resistance.innerHTML = etat.force === 0 ? '🌑 Dans le noir, presque aucun électron n\'est libre : le courant passe très mal (la résistance est très grande).'
      : marche ? `☀️ Chaque photon de lumière ${etat.lumiere.nom} qui arrive libère un électron : le courant passe. ${etat.force > 1 ? 'Plus de lumière = plus de photons = plus d\'électrons libres.' : 'Mets la lampe plus forte pour en libérer plus.'}`
        : '🤔 Cette lumière infrarouge lointaine traverse le silicium sans rien faire : ses photons n\'ont <b>pas assez d\'énergie</b> pour libérer un électron.';
  }
  const ELECTRONS = Array.from({ length: 24 }, (_, i) => ({ x: 110 + (i % 8) * 22, y: 96 + Math.floor(i / 8) * 22 }));
  let t0 = performance.now(), cumul = 0;
  function image(t) {
    const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
    cumul += dt * etat.force * 3;
    while (cumul >= 1) { cumul -= 1; etat.photons.push({ x: 40, y: 60 + Math.random() * 80, cible: ELECTRONS[Math.floor(Math.random() * ELECTRONS.length)], vie: 0 }); }
    const passe = libereSilicium(etat.lumiere.nm, F.silicium.v);
    const c = cssDe(etat.lumiere.nm) || '#bbb';
    let points = '';
    etat.photons = etat.photons.filter((p) => {
      p.vie += dt;
      const k = Math.min(1, p.vie / 0.8);
      if (passe) {
        if (k < 1) { const x = p.x + (p.cible.x - p.x) * k, y = p.y + (p.cible.y - p.y) * k; points += `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`; return true; }
        const k2 = (p.vie - 0.8) / 0.7;
        if (k2 < 1) { const x = p.cible.x + (300 - p.cible.x) * k2; points += `<circle cx="${x}" cy="${p.cible.y}" r="5" fill="#7ec8ff" stroke="#fff"/>`; return true; }
        etat.libres++; compteur.textContent = `⚡ Électrons libérés : ${nombre(etat.libres)}`; livre.signaler('courant', etat.libres);
        return false;
      }
      const x = p.x + 340 * (p.vie / 1.4);
      if (x < 360) { points += `<circle cx="${x}" cy="${p.y}" r="4" fill="none" stroke="#c88" stroke-dasharray="2 2"/>`; return true; }
      return false;
    });
    scene.innerHTML = `<svg viewBox="0 0 340 190" class="lu-svg" role="img" aria-label="Une lampe envoie des photons sur un morceau de silicium">
      <rect x="96" y="80" width="184" height="78" rx="8" fill="#3a4048" stroke="#8a929c" stroke-width="2"/>
      <text x="188" y="176" text-anchor="middle" font-size="12" fill="#ccc">silicium (un semi-conducteur)</text>
      ${ELECTRONS.map((e) => `<circle cx="${e.x}" cy="${e.y}" r="5" fill="#2f6db5" opacity=".75"/>`).join('')}
      <rect x="280" y="112" width="60" height="6" fill="#c9a24a"/><text x="312" y="106" text-anchor="middle" font-size="11" fill="#ddd">fil</text>
      <circle cx="26" cy="100" r="18" fill="${etat.force ? c : '#555'}" opacity="${etat.force ? 0.95 : 1}"/><text x="26" y="134" text-anchor="middle" font-size="11" fill="#ddd">lampe</text>
      ${points}</svg>`;
    app.anim = requestAnimationFrame(image);
  }
  app.regler = (force, id) => { etat.force = force; etat.lumiere = LUMIERES_CAPTEUR.find((L) => L.id === id); maj(); };
  compteur.textContent = '⚡ Électrons libérés : 0';
  maj();
  app.anim = requestAnimationFrame(image);
  app.corps.append(el('div', { class: 'lu-choix' }, forces), el('div', { class: 'lu-choix' }, couleurs), scene, compteur, resistance,
    el('p', { class: 'lu-note' }, 'Dessin pour comprendre : une vraie lampe envoie des milliards de milliards de photons par seconde.'),
    figure('photoresistances', 'Trois photorésistances (la règle est en millimètres). Le dessin en zigzag est la matière qui réagit à la lumière.'));
}

// ====================================================================
//  13. Le vivant qui s'allume
// ====================================================================
function vivant(app, livre) {
  app.vider(); app.titre('La lumière vivante');
  const lueur = el('span', { class: 'lu-lueur' }, '✨ lumière');
  const reaction = el('div', { class: 'lu-reaction' }, el('span', {}, 'luciférine'), '+', el('span', {}, 'oxygène'), el('span', { style: { border: 'none', background: 'none' } }, '— luciférase →'), lueur);
  app.allumer = () => { lueur.classList.add('allume'); livre.signaler('lueur'); };
  app.corps.append(el('p', { class: 'q-sci' }, 'La recette de la lumière vivante (touche le bouton pour la lancer) :'), reaction,
    el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: app.allumer }, '🧪 Mélanger'), el('button', { class: 'petit', onclick: () => lueur.classList.remove('allume') }, 'Éteindre')),
    el('div', { class: 'lu-deux-images' }, figure('luciole', 'Une luciole d\'Amérique du Nord : le bout de son ventre brille.'), figure('champignon', 'Des champignons qui brillent dans le noir (<i>Mycena chlorophos</i>).')));
}

// ====================================================================
//  14. Trois façons d'être coloré
// ====================================================================
const FACONS = { pigment: '🎨 un pigment', structure: '🔬 une structure', lumiere: '💡 sa propre lumière' };
const COLORES = [
  { id: 'feuille', nom: 'La feuille verte', emoji: '🍃', ok: 'pigment', pourquoi: `La chlorophylle est un pigment : elle garde le rouge et le bleu, et renvoie le vert ${src('chlorophylleVert')}.` },
  { id: 'morpho', nom: 'Le papillon morpho', image: 'morpho', ok: 'structure', pourquoi: `Son bleu ne vient pas d'un pigment : de minuscules couches sur ses écailles renvoient le bleu ${src('morphoPasPigment')}.` },
  { id: 'charancon', nom: 'Le charançon brillant', image: 'charancon', ok: 'structure', pourquoi: `Les élytres de beaucoup de scarabées ont des couleurs de structure ${src('structureOu')}. Sur la photo, prise sous deux angles, la couleur change un peu.` },
  { id: 'paon', nom: 'La plume de paon', emoji: '🦚', ok: 'structure', pourquoi: `La plume a un pigment brun, mais son bleu et son vert viennent de sa structure ${src('paon')}.` },
  { id: 'luciole', nom: 'La luciole', image: 'luciole', ok: 'lumiere', pourquoi: `Elle fabrique sa lumière, avec la luciférine ${src('luciferine')}.` },
  { id: 'champignon', nom: 'Le champignon qui brille', image: 'champignon', ok: 'lumiere', pourquoi: `Certains champignons fabriquent leur lumière ${src('bioOu')}.` },
];
function troisFacons(app, livre) {
  app.vider(); app.titre('Pigment, structure ou lumière ?');
  const bilans = {};
  const score = el('div', { class: 'lu-score' });
  const majScore = () => {
    const bons = Object.values(bilans).filter(Boolean).length;
    score.textContent = `${Object.keys(bilans).length} hypothèse${Object.keys(bilans).length > 1 ? 's' : ''} sur ${COLORES.length} · ${bons} confirmée${bons > 1 ? 's' : ''}`;
    if (bons === COLORES.length) { livre.reussir('trois-facons'); livre.signaler('trois-facons'); }
  };
  const hs = [];
  const cartes = COLORES.map((c) => {
    const h = hypothese({
      livre, id: `facon-${c.id}`, compact: true, question: '',
      choix: Object.entries(FACONS).map(([f, t]) => ({ v: f, t })),
      reponse: c.ok,
      comparer: (pari, vrai) => `${pari === vrai ? '👍 Ton hypothèse tient :' : '🤔 Surprise :'} ${FACONS[c.ok]} ! ${c.pourquoi}`,
      expliquer: () => `${FACONS[c.ok]} ! ${c.pourquoi}`,
      apres: (b) => { bilans[c.id] = b.proche; majScore(); },
    });
    hs.push(h);
    return el('div', { class: 'lu-question', 'data-id': c.id },
      c.image ? figure(c.image, `<b>${c.nom}</b>`) : [el('div', { class: 'lu-emoji' }, c.emoji), el('b', {}, c.nom)], h.el);
  });
  app.toutRepondre = () => hs.forEach((h) => h.montrer());
  app.corps.append(score, el('div', { class: 'lu-trois' }, cartes));
  majScore();
}

// ====================================================================
//  15. Le résumé
// ====================================================================
const RESUME = [
  { icone: '🔺', titre: 'Le blanc, c\'est toutes les couleurs', page: 1, cle: 'prisme' },
  { icone: '🌈', titre: 'L\'arc-en-ciel', page: 2, cle: 'arc' },
  { icone: '📏', titre: 'Une règle en nanomètres', page: 3, cle: 'regle' },
  { icone: '🍓', titre: 'Les objets gardent et renvoient', page: 6, cle: 'lampe' },
  { icone: '🖥️', titre: 'Lumières : on ajoute', page: 7, cle: 'ecran' },
  { icone: '🎨', titre: 'Peintures : on enlève', page: 8, cle: 'peinture' },
  { icone: '⚡', titre: 'Le bleu porte plus d\'énergie', page: 9, cle: null },
  { icone: '🔥', titre: 'Chaque atome sa couleur', page: 10, cle: 'flammes' },
  { icone: '💡', titre: 'Chaque LED son matériau', page: 11, cle: 'leds' },
  { icone: '🦋', titre: 'Pigment, structure ou lumière', page: 14, cle: 'trois-facons' },
];
function resume(app, livre) {
  app.vider(); app.titre('Ce que tu sais maintenant');
  const r = livre.reussites();
  app.corps.append(el('div', { class: 'lu-cartes' }, RESUME.map((x) => el('button', { class: `lu-carte${x.cle && x.cle in r ? ' lu-fait' : ''}`, onclick: () => livre.allerA(x.page - 1) },
    el('span', { class: 'lu-gros' }, x.icone), el('b', {}, x.titre), el('small', {}, `page ${x.page}${x.cle && x.cle in r ? ' ✔' : ''}`)))));
}

// ====================================================================
//  Le livre
// ====================================================================
export default {
  titre: 'La lumière et les couleurs',
  // Sur téléphone (commun/telephone.js) : l'expérience, l'image, les questions, chacune dans son panneau ; les listes feuilletées
  telephonePanneaux: [
    { nom: '💡 Expérience', el: '.lu-corps > :not(.lu-figure, .lu-deux-images, .lu-questions, .lu-trois, .lu-score, .axe-titre, .lu-barres, .lu-noms, .lecture-phrase, details.aide-lire)' },
    { nom: '📈 Graphique', el: '.lu-corps > :is(.axe-titre, .lu-barres, .lu-noms, .lecture-phrase, details.aide-lire)' },
    { nom: '🖼️ Image', el: '.lu-corps > :is(.lu-figure, .lu-deux-images)' },
    { nom: '❓ Questions', el: '.lu-corps > :is(.lu-questions, .lu-trois)' },
  ],
  telephoneGalerie: { el: '.lu-corps > :is(.lu-deux-images, .lu-questions, .lu-trois)' },
  sousTitre: 'du prisme de Newton aux LED et aux papillons',
  monter(zone) { return appli(zone); },

  pages: [
    {
      chapitre: 'La lumière blanche', titre: 'Une lumière pleine de couleurs',
      texte: `<p>La lumière du Soleil a l'air blanche. Pourtant, elle cache <b>toutes les couleurs</b>.</p>
        <p>Il y a plus de 300 ans, Isaac Newton a fait passer un rayon de soleil dans un ${PRISME} : la lumière blanche s'est séparée en couleurs ${src('prismeBlanc')}.</p>
        <p>Puis il a fait l'inverse : avec un 2e prisme à l'envers, les couleurs se sont <b>rassemblées</b>… et ont redonné du blanc ${src('newtonPrisme')}. Il a raconté tout ça dans un livre, <i>Opticks</i>, en ${F.opticks1704.v} ${src('opticks1704')}.</p>
        <button class="montre" data-action="lampe">Montre-moi le prisme</button> <button class="montre" data-action="deux">Et avec 2 prismes</button>
        <p data-quand="recompose" class="cache">✨ Toutes les couleurs ensemble = du blanc. Le blanc n'est pas « une » couleur : c'est un mélange de toutes.</p>`,
      entree(app, livre) { prisme(app, livre); },
      actions: { lampe(app) { app.regler(true, false); }, deux(app) { app.regler(true, true); } },
    },
    {
      chapitre: 'La lumière blanche', titre: 'L\'arc-en-ciel',
      texte: `<p>Un arc-en-ciel, c'est le même tour que le prisme, fait par des <b>milliards de gouttes de pluie</b> : la lumière du Soleil entre dans chaque goutte, rebondit au fond, et ressort séparée en couleurs ${src('arcGouttes')}.</p>
        <p>Dans l'arc principal, le <b>rouge est dehors</b> et le <b>violet dedans</b> ${src('arcOrdre')}.</p>
        <p>Combien de couleurs ? Newton en a d'abord compté ${F.newtonSix.v} ${src('newtonSix')}, puis il a ajouté l'indigo pour en avoir 7, parce qu'il pensait que 7 était un nombre parfait ${src('newtonIndigo')} ! Aujourd'hui, on dit souvent : rouge, orange, jaune, vert, bleu-vert (cyan), bleu et violet ${src('arcSeptCouleurs')}. En vrai, les couleurs glissent de l'une à l'autre sans frontière.</p>
        <p>À droite : range les sept couleurs du dehors vers le dedans, puis vérifie ton arc en une fois.</p>
        <button class="montre" data-action="ranger">Montre-moi l'ordre</button>
        <p data-quand="arc" class="cache">🌈 Et au-delà du rouge et du violet, il y a encore des bandes… que nos yeux ne voient pas ${src('arcInvisible')}. Page suivante !</p>`,
      entree(app, livre) { arc(app, livre); },
      actions: { ranger(app) { app.toutRanger(); } },
    },
    {
      chapitre: 'La lumière blanche', titre: 'La règle des couleurs',
      texte: `<p>La lumière avance comme une vague. La distance entre deux bosses s'appelle la ${LONGUEUR_ONDE}. Elle est minuscule : on la mesure en ${NM}.</p>
        <p>Chaque couleur a sa longueur d'onde : nos yeux voient à peu près de <b>${F.visible.v[0]}</b> nm (violet) à <b>${F.visible.v[1]}</b> nm (rouge) ${src('visible')}. Les couleurs de la règle viennent d'un tableau de Wikipédia ${src('bandes', 'tableau')}.</p>
        <p>Plus court que le violet : l'<b>ultraviolet</b>. Plus long que le rouge : l'<b>infrarouge</b> ${src('infraUltra')}. Ils sont invisibles pour nous. L'infrarouge a été découvert en ${F.herschel.v} par William Herschel ${src('herschel')}.</p>
        <div data-hypothese="vert-nm"></div>
        <div data-quand="hypothese-vert-nm" class="cache"><button class="montre" data-action="vert">Montre-moi le vert</button> <button class="montre" data-action="uv">Et l'ultraviolet</button></div>
        <p data-quand="regle" class="cache">📏 Les trois défis sont réussis ! Les robots aussi « voient » de l'infrarouge : <a href="${CAPTEURS_LUMIERE}">Les sens des robots</a>.</p>`,
      entree(app, livre) {
        regle(app, livre);
        const vert = BANDES.find((b) => b.id === 'vert');
        placerHypothese(livre, {
          id: 'vert-nm', question: 'Avant de chercher sur la règle : le <b>vert</b>, c\'est vers combien de nanomètres ?',
          rappel: [`Le violet : vers ${F.visible.v[0]} nm. Le rouge : vers ${F.visible.v[1]} nm.`, 'Dans l\'arc-en-ciel, l\'ordre est : rouge, orange, jaune, vert, bleu-vert, bleu, violet.'],
          nombre: { min: 300, max: 800, pas: 5, depart: 600, unite: 'nm' },
          tolerance: 35,
          pourquoi: [
            { v: 'milieu', t: 'Le vert est au milieu de l\'arc, donc au milieu entre violet et rouge', juste: true },
            { v: 'proche-rouge', t: 'Le vert est à côté du jaune et du rouge' },
            { v: 'hasard', t: 'Je n\'ai pas d\'idée, je tente' },
          ],
          reponse: Math.round((vert.nm[0] + vert.nm[1]) / 2),
          comparer: (pari, vrai, { defaut }) => `${defaut} Le vert va de ${vert.nm[0]} à ${vert.nm[1]} nm.${pari >= vert.nm[0] && pari < vert.nm[1] ? ' Ton nombre tombe dans le vert !' : ''}`,
          reveler: () => { app.ouvrirRegle(); app.aller(Math.round((vert.nm[0] + vert.nm[1]) / 2)); },
        });
      },
      actions: { vert(app) { app.aller(530); }, uv(app) { app.aller(340); } },
    },
    {
      chapitre: 'La lumière blanche', titre: 'Pourquoi le ciel est bleu',
      texte: `<p>Quand la lumière du Soleil traverse l'air, un peu de lumière est ${DIFFUSER} par les molécules de l'air.</p>
        <p>Mais pas toutes les couleurs pareil : le <b>bleu</b>, plus court, est renvoyé <b>beaucoup plus</b> que le rouge ${src('rayleigh4')}. Ce bleu arrive vers nous de partout : <b>le ciel est bleu</b> ${src('cielBleu')}. Lord Rayleigh l'a expliqué en ${F.rayleigh1871.v} ${src('rayleigh1871')}.</p>
        <p>Et le violet, encore plus renvoyé ? Le Soleil en envoie moins, et nos yeux y sont moins sensibles ${src('rayleighAir')}.</p>
        <p>Au coucher du Soleil, sa lumière traverse beaucoup plus d'air : le bleu et le vert sont renvoyés ailleurs en chemin ${src('coucherChemin')}, et le Soleil paraît orange et rouge ${src('coucherRouge')}.</p>
        <button class="montre" data-action="bleu">Montre-moi le bleu</button> <button class="montre" data-action="coucher">Un coucher de soleil</button>
        <p data-quand="coucher" class="cache">🌅 Plus de chemin dans l'air = moins de bleu à l'arrivée.</p>`,
      entree(app, livre) { ciel(app, livre); },
      actions: { bleu(app) { app.choisir('bleu'); }, coucher(app) { app.soleil(4); } },
    },
    {
      chapitre: 'La couleur des choses', titre: 'Garder et renvoyer',
      texte: `<p>Une fraise n'a pas de lumière à elle. Elle reçoit la lumière blanche (toutes les couleurs), en <b>garde</b> certaines… et <b>renvoie</b> les autres vers nos yeux.</p>
        <p>La couleur qu'on voit, c'est celle qui n'a pas été gardée ${src('objetCouleur')}. La lumière gardée devient souvent un peu de chaleur ${src('absorbeChaleur')}.</p>
        <p>Une feuille est verte parce que sa chlorophylle garde surtout le rouge et le bleu ${src('chlorophylleAbsorbe')} et renvoie le vert ${src('chlorophylleVert')}.</p>
        <p>Alors, que se passe-t-il sous une lampe rouge ? Une peinture rouge éclairée en bleu paraît <b>noire</b> ${src('rougeSousBleu')} : il n'y a plus rien à renvoyer !</p>
        <button class="montre" data-action="rouge">Montre-moi la lampe rouge</button>
        <p data-quand="lampe" class="cache">🔦 Newton le disait déjà : la couleur n'est pas « dans » l'objet, c'est ce que notre cerveau fait de la lumière qui arrive ${src('couleurDansLaTete')}.</p>`,
      entree(app, livre) { lampe(app, livre); },
      actions: { rouge(app) { app.allumer('rouge'); app.toucher('feuille'); } },
    },
    {
      chapitre: 'La couleur des choses', titre: 'Défi : sous la lampe',
      texte: `<p>À toi de prévoir ! Pour chaque question, pense :</p>
        <p>1️⃣ qu'est-ce que l'objet renvoie ?<br>2️⃣ qu'est-ce que la lampe contient ?<br>3️⃣ ce qui reste, c'est ce qui est <b>dans les deux</b>.</p>
        <button class="montre" data-action="tout">Montre-moi les réponses</button>
        <p data-quand="defi-lampe" class="cache">🎉 Six sur six ! C'est pour ça qu'un poisson rouge devient presque invisible tout au fond de la mer, où il ne reste que de la lumière bleue : <a href="${ABYSSES_COULEURS}">Rouge dans le noir</a>.</p>`,
      entree(app, livre) { defiLampe(app, livre); },
      actions: { tout(app) { app.toutRepondre(); } },
    },
    {
      chapitre: 'La couleur des choses', titre: 'Les lumières de l\'écran',
      texte: `<p>Regarde un écran avec une très forte loupe : chaque point est fait de trois petites lampes, <b>rouge, verte et bleue</b> ${src('ecranPixels')}.</p>
        <p>Avec seulement ces trois lumières, l'écran fabrique toutes les couleurs. Quand on <b>ajoute</b> des lumières : rouge + vert = <b>jaune</b> ${src('rgbSecondaires')}, et les trois à fond = <b>blanc</b> ${src('rgbBlanc')}.</p>
        <p>Le savant James Clerk Maxwell est un peu le père de ce mélange de lumières ${src('maxwell')}.</p>
        <div data-hypothese="cyan"></div>
        <div data-quand="hypothese-cyan" class="cache"><p>À toi de fabriquer les autres couleurs avec les curseurs, maintenant que tu connais la règle.</p>
        <button class="montre" data-action="jaune">Montre-moi le jaune</button> <button class="montre" data-action="blanc">Et le blanc</button></div>
        <p data-quand="ecran" class="cache">🖥️ Surprenant : il n'y a aucune lampe jaune dans l'écran. Le jaune, c'est ton œil qui reçoit du rouge et du vert en même temps !</p>`,
      entree(app, livre) {
        ecran(app, livre);
        placerHypothese(livre, {
          id: 'cyan', question: 'Et le <b>bleu-vert</b> (cyan) : quelles lampes de l\'écran faut-il allumer ?',
          rappel: ['Rouge + vert = jaune. Les trois ensemble = blanc.', 'Dans l\'arc-en-ciel, le bleu-vert est entre le vert et le bleu.'],
          choix: [{ v: 'rv', t: '🔴 + 🟢' }, { v: 'vb', t: '🟢 + 🔵' }, { v: 'rb', t: '🔴 + 🔵' }, { v: 'tout', t: '🔴 + 🟢 + 🔵' }],
          pourquoi: [
            { v: 'entre', t: 'Le bleu-vert est entre le vert et le bleu', juste: true },
            { v: 'peinture', t: 'Comme en peinture : du bleu et du jaune', retour: 'En peinture, oui ! Mais avec des lumières, on <b>ajoute</b> : et il n\'y a pas de lampe jaune dans l\'écran.' },
          ],
          reponse: 'vb',
          reveler: () => app.regler(0, 100, 100),
        });
      },
      actions: { jaune(app) { app.regler(100, 100, 0); }, blanc(app) { app.regler(100, 100, 100); } },
    },
    {
      chapitre: 'La couleur des choses', titre: 'Les peintures : l\'inverse',
      texte: `<p>Avec des peintures, ça ne marche pas comme avec les lumières ${src('additifPasPeinture')} !</p>
        <p>Une peinture est faite de ${PIGMENT}s : chacun <b>garde</b> des couleurs pour lui ${src('soustractif')}. Mélanger deux peintures, c'est garder encore plus : on <b>enlève</b> des couleurs.</p>
        <p>Les imprimantes utilisent trois encres : cyan, magenta et jaune ${src('cmy')}. Cyan + jaune donne du vert (comme le bleu et le jaune des peintures ${src('bleuJauneVert')}), et les trois ensemble… du <b>noir</b> ${src('cmyNoir')}.</p>
        <button class="montre" data-action="vert">Montre-moi le vert</button> <button class="montre" data-action="noir">Et le noir</button>
        <p data-quand="peinture" class="cache">🎨 Lumières : on ajoute, ça devient plus clair. Peintures : on enlève, ça devient plus sombre.</p>`,
      entree(app, livre) { peinture(app, livre); },
      actions: { vert(app) { app.mettre('cyan', 'jaune'); }, noir(app) { app.mettre('cyan', 'magenta', 'jaune'); } },
    },
    {
      chapitre: 'L\'énergie', titre: 'Des grains de lumière : les photons',
      texte: `<p>La lumière est une vague… mais elle arrive aussi en <b>tout petits grains</b> : les ${PHOTON}s ${src('photon')}.</p>
        <p>Chaque photon porte un peu d'énergie, et cette énergie dépend de sa <b>couleur</b> ${src('photonEnergie')} : plus la longueur d'onde est courte, plus il en porte. Un photon bleu porte plus d'énergie qu'un photon rouge. On la mesure en ${EV}.</p>
        <p>Ce qui compte pour un atome, c'est la couleur de la lumière, pas sa force ${src('photonCouleur')}. Les photons d'ultraviolet très puissant ont même assez d'énergie pour arracher des électrons aux atomes ${src('ionisant')}. Et la lumière rouge en a juste assez pour faire pousser les plantes et nous faire voir ${src('rougeEnergie')}.</p>
        <p>Les électrons et les atomes, c'est dans le livre <a href="${ATOME}">C'est quoi, un atome ?</a></p>
        <button class="montre" data-action="violet">Montre-moi le violet</button> <button class="montre" data-action="rouge">Et le rouge</button>`,
      entree(app, livre) { photons(app, livre); },
      actions: { violet(app) { app.choisir('violet'); }, rouge(app) { app.choisir('rouge'); } },
    },
    {
      chapitre: 'L\'énergie', titre: 'Chaque atome a sa couleur',
      texte: `<p>Chauffe un atome dans une flamme : ses électrons sautent sur une marche plus haute, puis retombent… et envoient un photon d'une couleur bien précise. Chaque élément a ses propres marches, donc ses propres couleurs ${src('flammes')}.</p>
        <p>Le sodium donne du jaune, le strontium du rouge, le cuivre du bleu-vert ${src('flammes', 'tableau')}…</p>
        <p>Robert Bunsen a inventé son brûleur en ${F.bunsen1855.v} ${src('bunsen1855')}. Avec un prisme, il a fabriqué le <b>spectroscope</b> ${src('spectroscope')}, qui a permis de découvrir de nouveaux éléments, et même l'${fiche(2, 'hélium')} dans la lumière du Soleil ${src('heliumSoleil')} ! Voir la <a href="${ANCIENS_FRISE}">frise des découvertes</a> (les ronds 🌈).</p>
        <p>Les marches de l'électron, ce sont les « barreaux » du <a href="${BOHR}">modèle de Bohr</a>.</p>
        <button class="montre" data-action="sodium">Montre-moi le sodium</button>`,
      entree(app, livre) { flammes(app, livre); },
      actions: { sodium(app) { app.bruler('Na'); } },
    },
    {
      chapitre: 'L\'énergie', titre: 'Une LED, une couleur',
      texte: `<p>Dans une LED, des électrons « tombent » d'une marche dans un ${SEMI} et envoient chacun un photon (voir <a href="${JONCTION_LED}">la jonction PN</a>).</p>
        <p>La hauteur de la marche dépend du <b>matériau</b>, et c'est elle qui choisit la couleur ${src('ledCouleur')}. Pour une LED bleue, la marche est plus haute : il faut une plus grande tension pour l'allumer ${src('ledTension')}.</p>
        <p>Les LED bleues brillantes ont été mises au point au début des années 1990 : leurs inventeurs ont reçu le prix Nobel de physique en ${F.ledBleue.v} ${src('ledBleue')}. Une LED blanche, c'est souvent une LED bleue recouverte d'une poudre qui ajoute d'autres couleurs ${src('ledBlanche')}.</p>
        <p>Les valeurs viennent du tableau de Wikipédia ${src('ledTableau', 'tableau')}. Pour en allumer une vraie : <a href="${ALLUMER_LED}">Allumer une LED</a>.</p>
        <button class="montre" data-action="bleu">Montre-moi la LED bleue</button> <button class="montre" data-action="ir">Et l'infrarouge</button>`,
      entree(app, livre) { leds(app, livre); },
      actions: { bleu(app) { app.choisir('bleu'); }, ir(app) { app.choisir('infrarouge'); } },
    },
    {
      chapitre: 'L\'énergie', titre: 'La lumière libère des électrons',
      texte: `<p>Une LED change l'électricité en lumière. Le contraire existe aussi !</p>
        <p>Dans une <b>photodiode</b>, un photon qui a assez d'énergie libère un électron ${src('photodiode')} : la lumière fabrique un courant ${src('photodiodeCourant')} (voir <a href="${JONCTION_COURANT}">La lumière fait du courant</a>).</p>
        <p>Une <b>photorésistance</b> marche pareil : les photons donnent aux électrons assez d'énergie pour se libérer ${src('photoresistance')}, et ces électrons libres laissent passer le courant ${src('photoresistanceLibres')}. Dans le noir, elle résiste énormément ; à la lumière, beaucoup moins ${src('photoresistanceValeurs')}.</p>
        <p>Le silicium réagit à la lumière de ${F.silicium.v[0]} à ${nombre(F.silicium.v[1])} nm ${src('silicium')} : toute la lumière visible, mais pas l'infrarouge lointain. C'est l'œil des robots : <a href="${CAPTEURS_LUMIERE}">Sentir la lumière</a>, <a href="${SUIVEUR}">Voir une ligne noire</a>.</p>
        <button class="montre" data-action="fort">Montre-moi avec beaucoup de lumière</button> <button class="montre" data-action="ir">Avec de l'infrarouge lointain</button>
        <p data-quand="courant" class="cache">⚡ Plus il y a de photons, plus il y a d'électrons libres, plus le courant passe.</p>`,
      entree(app, livre) { capteur(app, livre); },
      sortie(app) { cancelAnimationFrame(app.anim); },
      actions: { fort(app) { app.regler(4, 'vert'); }, ir(app) { app.regler(4, 'ir'); } },
    },
    {
      chapitre: 'Le vivant', titre: 'Des vivants qui s\'allument',
      texte: `<p>Des lucioles, des champignons, des bactéries, beaucoup d'animaux de la mer fabriquent leur propre lumière ${src('bioOu')}.</p>
        <p>Toujours la même recette : une matière appelée <b>luciférine</b> réagit avec l'oxygène, aidée par une <b>luciférase</b>, et ça fait de la lumière ${src('luciferine')}.</p>
        <p>Dans la mer, presque toutes ces lumières sont <b>bleues ou vertes</b> ${src('bioBleuVert')}. Quelques poissons-dragons des grands fonds font même une lumière rouge ${src('bioRouge')}… que les autres animaux ne voient pas !</p>
        <p>Pour aller plus loin : <a href="${ABYSSES_LUMIERES}">Les lumières des abysses</a> et <a href="${ABYSSES_COULEURS}">Rouge dans le noir</a>.</p>
        <button class="montre" data-action="allumer">Montre-moi la recette</button>`,
      entree(app, livre) { vivant(app, livre); },
      actions: { allumer(app) { app.allumer(); } },
    },
    {
      chapitre: 'Le vivant', titre: 'Des couleurs sans peinture',
      texte: `<p>Être coloré, ça peut se faire de <b>trois façons</b> :</p>
        <p>🎨 avec un <b>pigment</b>, qui garde certaines couleurs (la feuille) ;<br>💡 en fabriquant sa <b>propre lumière</b> (la luciole) ;<br>🔬 avec une <b>structure</b> : des couches si fines qu'elles renvoient une seule couleur, sans aucun pigment ${src('structure')}.</p>
        <p>Le bleu du papillon morpho est une couleur de structure, et il change selon l'angle d'où on le regarde ${src('morphoAngle')}. Newton avait déjà réfléchi aux plumes du paon dans <i>Opticks</i> en ${F.newtonPaon.v} ${src('newtonPaon')} !</p>
        <p>Les insectes en détail : <a href="${INSECTES_COULEURS}">Des couleurs sans peinture</a> (la bulle de savon, la cétoine).</p>
        <p>À droite : pour chacun, une seule hypothèse. Indice : une couleur qui change selon l'angle, c'est une structure ; une couleur qui brille dans le noir, c'est de la lumière.</p>
        <button class="montre" data-action="tout">Montre-moi les réponses</button>`,
      entree(app, livre) { troisFacons(app, livre); },
      actions: { tout(app) { app.toutRepondre(); } },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'il faut retenir',
      texte: `<p>☀️ La lumière blanche contient <b>toutes les couleurs</b> : un prisme ou une goutte de pluie les sépare.</p>
        <p>📏 Chaque couleur a sa <b>longueur d'onde</b>, de 380 nm (violet) à 750 nm (rouge). Au-delà : ultraviolet et infrarouge, invisibles.</p>
        <p>🍓 Un objet <b>garde</b> certaines couleurs et <b>renvoie</b> les autres : c'est celles-là qu'on voit.</p>
        <p>🖥️ Les lumières <b>s'ajoutent</b> (rouge + vert = jaune) ; 🎨 les peintures <b>s'enlèvent</b> (cyan + jaune = vert).</p>
        <p>⚡ La lumière arrive en grains, les <b>photons</b> : un photon bleu porte plus d'énergie qu'un rouge.</p>
        <p>💡 Un atome, une LED, une luciole : chacun fait la lumière à sa façon, de sa couleur.</p>`,
      entree(app, livre) { resume(app, livre); },
    },
  ],
};
