// SPDX-License-Identifier: LGPL-3.0-or-later
// Fabrique ton animal des abysses : l'enfant choisit couleur, yeux, lumières, bouche, corps et taille ;
// le juge applique les règles écrites dans abysses/donnees/regles-fabrique.json (chacune expliquée et sourcée)
// et dit à quels étages l'animal survivrait, et pourquoi. Puis on compare avec de vrais animaux.
import { el, echapper } from '../../../commun/outils.js';
import { nb } from '../abysses/abysses-calculs.js';
import { TRAITS, evaluer, meilleursEtages, ressemblants, chevauche } from '../abysses/fabrique-calculs.js';
import { REGLES, FAITS } from '../abysses/donnees.js';
import { choix, photoEspece, texteProfondeur, vig } from '../abysses/abysses-ui.js';

export const DEPART = { couleur: 'vif', yeux: 'petits', lumieres: 'aucune', bouche: 'filtre', corps: 'muscle', taille: 'moyenne' };

/** Schéma de l'animal (pas un vrai animal !) */
export function dessin(a) {
  const coul = REGLES.traits[0].options.find((o) => o.v === a.couleur).couleur;
  const gel = a.corps === 'gelatineux';
  const echelle = { petite: 0.85, moyenne: 1.1, grande: 1.35 }[a.taille];
  const corps = gel
    ? 'M-120 0 C -110 -70, 60 -80, 110 -20 C 120 0, 120 10, 110 20 C 60 80, -110 70, -120 0 Z'
    : 'M-120 0 C -80 -55, 60 -55, 110 -12 L 110 12 C 60 55, -80 55, -120 0 Z';
  let s = `<svg viewBox="-300 -170 600 340" role="img" aria-label="Schéma de ton animal">
    <rect x="-300" y="-170" width="600" height="340" fill="#04101e"/>
    <g transform="scale(${echelle})">`;
  // lumières derrière
  if (a.lumieres === 'flashs') for (const [x, y] of [[-60, -30], [20, -40], [60, 20], [-30, 35]]) s += `<circle cx="${x}" cy="${y}" r="38" fill="#4fb8ff" opacity=".28"/>`;
  s += `<path d="${corps}" fill="${coul}" stroke="${a.couleur === 'transparent' ? '#bfe8ff' : '#ffffff33'}" stroke-width="${a.couleur === 'transparent' ? 3 : 1.5}" ${gel ? 'opacity=".9"' : ''}/>`;
  // queue
  s += `<path d="M-115 0 L -175 -45 L -165 0 L -175 45 Z" fill="${coul}" stroke="#ffffff33"/>`;
  if (a.couleur === 'argente') s += `<path d="M-90 -20 C -20 -35, 40 -30, 90 -8" stroke="#fff" stroke-width="5" opacity=".6" fill="none"/>`;
  // bouche
  if (a.bouche === 'machoires') {
    s += `<path d="M60 -5 L 135 -45 L 135 50 L 60 10 Z" fill="#000"/>`;
    for (let k = 0; k < 6; k++) s += `<path d="M${75 + k * 10} ${-12 - k * 5} l 4 14 l 4 -14" fill="#fff"/><path d="M${75 + k * 10} ${16 + k * 5} l 4 -14 l 4 14" fill="#fff"/>`;
  } else s += `<circle cx="112" cy="2" r="5" fill="#000"/>`;
  // yeux
  const r = { enormes: 22, petits: 5, aucun: 0 }[a.yeux];
  if (r) s += `<circle cx="55" cy="-22" r="${r}" fill="#fff"/><circle cx="${55 + r * 0.25}" cy="-22" r="${r * 0.55}" fill="#000"/>`;
  // leurre, ventre
  if (a.lumieres === 'leurre') s += `<path d="M30 -45 Q 90 -150 160 -90" stroke="#888" stroke-width="4" fill="none"/><circle cx="160" cy="-90" r="30" fill="#7fe7ff" opacity=".35"/><circle cx="160" cy="-90" r="9" fill="#dffaff"/>`;
  if (a.lumieres === 'ventre') for (let k = 0; k < 9; k++) s += `<circle cx="${-90 + k * 22}" cy="${gel ? 40 + Math.sin(k) * 4 : 30}" r="5" fill="#bff6ff"/><circle cx="${-90 + k * 22}" cy="${gel ? 46 : 36}" r="12" fill="#7fe7ff" opacity=".25"/>`;
  s += `</g><text x="-290" y="160" fill="#fff8" font-size="14">schéma de ton animal — taille ${a.taille}</text></svg>`;
  return s;
}

function monter(zone, livre) {
  const animal = { ...DEPART, ...livre.lire('animal', {}) };
  let nom = livre.lire('nom', '');
  const boites = {};
  const champsTraits = TRAITS.map((t) => {
    boites[t.id] = choix(t.options.map((o) => ({ v: o.v, texte: o.texte, couleur: o.couleur })), animal[t.id], (v) => { animal[t.id] = v; maj(); });
    return el('div', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, t.nom), boites[t.id]);
  });
  const champNom = el('input', { type: 'text', value: nom, placeholder: 'Donne-lui un nom…', maxlength: 40, oninput: () => { nom = champNom.value; livre.garder('nom', nom); maj(); } });
  const vue = el('div', { class: 'aby-dessin' });
  const verdicts = el('div', { class: 'aby-verdicts' });
  const pareils = el('div', {});
  const ouvert = { zone: null };
  zone.append(el('div', { class: 'titre-appli' }, '🛠️ La fabrique'),
    el('div', { class: 'aby-fabrique' },
      el('div', {}, champNom, ...champsTraits),
      el('div', {}, vue, el('h4', {}, 'Où survivrait-il ? (touche un étage pour savoir pourquoi)'), verdicts, pareils)));

  function maj() {
    for (const t of TRAITS) boites[t.id].poser(animal[t.id]);
    livre.garder('animal', animal);
    vue.innerHTML = dessin(animal) + (nom ? `<div class="etiquette" style="text-align:center">${echapper(nom)}</div>` : '');
    const ev = evaluer(animal);
    verdicts.replaceChildren(...ev.map((e) => el('div', { class: `aby-verdict ${e.verdict.id}`, onclick: () => { ouvert.zone = ouvert.zone === e.zone.id ? null : e.zone.id; maj(); } },
      el('div', {}, el('b', {}, e.zone.surnom), el('div', { class: 'etiquette' }, `${nb(e.zone.min)} à ${nb(e.zone.max)} m`)),
      el('div', {}, el('b', {}, e.verdict.texte), ` (${e.points > 0 ? '+' : ''}${e.points} point${Math.abs(e.points) > 1 ? 's' : ''})`,
        ouvert.zone === e.zone.id ? el('ul', {}, ...e.raisons.map((r) => el('li', {}, el('b', {}, `${r.points > 0 ? '+' : ''}${r.points} `), r.texte))) : null))));
    const sem = ressemblants(animal);
    const meilleurs = meilleursEtages(animal);
    pareils.replaceChildren(el('h4', {}, 'Les vrais animaux qui lui ressemblent'),
      ...sem.map((a) => el('div', { class: 'aby-carte' }, photoEspece(a.id, { classe: 'petite' }),
        el('div', { class: 'aby-carte-texte' }, el('b', {}, a.espece.nomFr), ` — ${a.pareils.length} point${a.pareils.length > 1 ? 's' : ''} commun${a.pareils.length > 1 ? 's' : ''} sur ${Object.keys(a.traits).length} connus`,
          el('div', { class: 'etiquette' }, '↕ ', texteProfondeur(a.espece), meilleurs.some((z) => chevauche(z, a.espece.profondeur_m)) ? ' ✔ comme ton meilleur étage' : ''),
          el('div', { class: 'aby-fait' }, a.preuves),
          el('a', { class: 'aby-lien-fiche', href: `livre.html?l=vivant/espece&id=${a.id}&cle=vivant/espece-${a.id}` }, '📇 Sa fiche')))));
    livre.signaler('animal', { animal: { ...animal }, ev: ev.map((e) => ({ zone: e.zone.id, points: e.points, verdict: e.verdict.id })) });
  }
  const app = {
    animal,
    regler(o) { Object.assign(animal, o); maj(); },
    ouvrir(z) { ouvert.zone = z; maj(); },
    // referme l'explication d'étage ouverte (l'animal, lui, est gardé : c'est le travail de l'enfant)
    fermer() { if (ouvert.zone) { ouvert.zone = null; maj(); } },
  };
  maj();
  return app;
}

/** Les règles, écrites pour la page de gauche (tirées du fichier de règles) */
function listeRegles(trait) {
  return REGLES.regles.filter((r) => r.trait === trait).map((r) => {
    const opt = REGLES.traits.find((t) => t.id === trait).options.find((o) => o.v === r.valeur);
    const pts = Object.entries(r.points).map(([z, p]) => `${{ epi: 'soleil', meso: 'crépuscule', bathy: 'minuit', abysso: 'abysses', hadal: 'fosses' }[z]} ${p > 0 ? '+' : ''}${p}`).join(', ');
    return `<li><b>${opt.texte}</b> : ${pts}. <span class="aby-note">${r.pourquoi.meso}</span></li>`;
  }).join('');
}
const sourcesRegles = (trait) => [...new Set(REGLES.regles.filter((r) => r.trait === trait).flatMap((r) => r.faits))].map((f) => FAITS[f].source.split(', https')[0]).filter((v, i, t) => t.indexOf(v) === i).join(' ; ');

const livreFabrique = {
  titre: 'Fabrique ton animal des abysses',
  sousTitre: 'et découvre où il pourrait vivre',
  monter,
  actions: {
    regler(app, livre, d) { app.regler(JSON.parse(d.animal)); if (d.zone) app.ouvrir(d.zone); },
  },
  pages: [
    {
      chapitre: 'Fabriquer', titre: 'À toi d\'inventer',
      texte: `<p>Tu vas <b>fabriquer un animal</b> : choisis sa couleur, ses yeux, ses lumières, sa bouche, son corps et sa taille. Donne-lui un nom !</p>
        <p>Un <b>juge</b> regarde ton animal et dit, pour chacun des cinq étages de l'océan, s'il y survivrait. Il ne décide pas au hasard : il suit des <b>règles</b>, toutes tirées de ce que les biologistes ont observé (et des autres livres de cette étagère).</p>
        <p>Touche un étage pour lire les raisons. Chaque choix donne des points : <b>+2</b> très utile, <b>+1</b> utile, <b>0</b> sans effet, <b>−1</b> gênant, <b>−2</b> très gênant.</p>
        <div class="encadre">5 points ou plus : parfait. 2 à 4 : ça va. 0 ou 1 : difficile. Moins de 0 : il ne survit pas.</div>`,
    },
    {
      chapitre: 'Les règles', titre: 'La couleur',
      texte: () => `<p>Rappelle-toi <a href="livre.html?l=vivant/couleurs-abysses">« Rouge dans le noir »</a> : l'eau avale le rouge en premier, et sous ${nb(1000)} m il n'y a plus de lumière du tout.</p>
        <ul>${listeRegles('couleur')}</ul>
        <button class="montre" data-action="regler" data-animal='{"couleur":"rouge"}' data-zone="meso">Montre-moi un animal rouge</button>
        <p class="aby-note">Sources : ${sourcesRegles('couleur')}.</p>`,
    },
    {
      chapitre: 'Les règles', titre: 'Les yeux',
      texte: () => `<p>Les biologistes ont comparé les poissons des étages : dans le crépuscule, de <b>grands yeux très sensibles</b> ; dans la zone de minuit, de <b>petits yeux</b> qui ne marchent parfois même pas ; beaucoup d'animaux du fond sont <b>aveugles</b>.</p>
        <ul>${listeRegles('yeux')}</ul>
        <button class="montre" data-action="regler" data-animal='{"yeux":"enormes"}' data-zone="meso">Montre-moi de grands yeux</button>
        <p class="aby-note">Sources : ${sourcesRegles('yeux')}.</p>`,
    },
    {
      chapitre: 'Les règles', titre: 'Les lumières',
      texte: () => `<p>Souviens-toi des <a href="livre.html?l=vivant/bioluminescence">jeux dans le noir</a> : le leurre attire, le ventre lumineux efface l'ombre (mais seulement là où il y a de la lumière d'en haut !), le flash éblouit.</p>
        <ul>${listeRegles('lumieres')}</ul>
        <button class="montre" data-action="regler" data-animal='{"lumieres":"ventre"}' data-zone="bathy">Montre-moi un ventre lumineux dans la zone de minuit</button>
        <p class="aby-note">Sources : ${sourcesRegles('lumieres')}.</p>`,
    },
    {
      chapitre: 'Les règles', titre: 'Bouche, corps et taille',
      texte: () => `<p>Tout dépend de la <b>nourriture</b> : rappelle-toi <a href="livre.html?l=vivant/neige-marine">la neige marine</a>, de plus en plus rare en descendant.</p>
        <ul>${listeRegles('bouche')}${listeRegles('corps')}${listeRegles('taille')}</ul>
        <button class="montre" data-action="regler" data-animal='{"corps":"gelatineux","bouche":"machoires"}' data-zone="bathy">Montre-moi un corps mou à grande bouche</button>
        <p class="aby-note">Sources : ${sourcesRegles('corps')} ; ${sourcesRegles('bouche')}.</p>`,
    },
    {
      chapitre: 'Défis', titre: 'Défi : le roi du crépuscule',
      texte: `<div class="encadre defi">Fabrique un animal <b>parfait</b> (5 points ou plus) dans la <b>zone du crépuscule</b> (200 à 1 000 m).</div>
        <div data-quand="parfaitMeso" class="cache"><p>✔ Bravo ! Regarde en bas : quels vrais animaux lui ressemblent ? Les poissons-lanternes, peut-être, avec leurs grands yeux et leur ventre lumineux…</p></div>`,
      quand: { animal(d, livre) { if (d.ev.find((e) => e.zone === 'meso').verdict === 'parfait') { livre.signaler('parfaitMeso'); livre.reussir('meso'); } } },
    },
    {
      chapitre: 'Défis', titre: 'Défi : le monstre de minuit',
      texte: `<div class="encadre defi">Fabrique maintenant un animal <b>parfait</b> dans la <b>zone de minuit</b> (1 000 à 4 000 m).</div>
        <div data-quand="parfaitBathy" class="cache"><p>✔ Bravo ! Ton animal ressemble sans doute à une baudroie ou à la méduse Atolla : mou, petit, avec une grande bouche ou des flashs…</p></div>
        <div class="encadre defi">Défi bonus : un animal qui est « parfait » à la fois dans le crépuscule <b>et</b> dans la zone de minuit. Est-ce possible ?</div>
        <div data-quand="deuxEtages" class="cache"><p>✔ Incroyable, tu as trouvé ! Les animaux qui voyagent entre les deux étages sont rares.</p></div>`,
      quand: { animal(d, livre) {
        const v = (z) => d.ev.find((e) => e.zone === z).verdict;
        if (v('bathy') === 'parfait') { livre.signaler('parfaitBathy'); livre.reussir('bathy'); }
        if (v('bathy') === 'parfait' && v('meso') === 'parfait') { livre.signaler('deuxEtages'); livre.reussir('deux'); }
      } },
    },
    {
      chapitre: 'Défis', titre: 'Les vrais animaux',
      texte: `<p>Le juge a été vérifié avec de <b>vrais animaux</b> : pour chacun, avec seulement ce qu'on sait de lui, le meilleur étage selon les règles tombe bien là où on le trouve vraiment.</p>
        <button class="montre" data-action="regler" data-animal='{"couleur":"noir","yeux":"enormes","lumieres":"aucune","bouche":"filtre","corps":"gelatineux","taille":"moyenne"}'>Montre-moi un animal comme le calmar vampire</button>
        <button class="montre" data-action="regler" data-animal='{"couleur":"noir","yeux":"petits","lumieres":"leurre","bouche":"machoires","corps":"gelatineux","taille":"petite"}'>Montre-moi un animal comme la baudroie</button>
        <p>Mais attention : nos règles sont <b>simplifiées</b>. Les vrais animaux ont mille autres astuces (l'odorat, les migrations, la lampe rouge du poisson-dragon…). Le juge te dit « pourquoi », pas « c'est sûr ».</p>${vig('calmar-vampire', 'baudroie-abyssale', 'dragon-a-machoire-libre')}`,
    },
  ],
};

// En changeant de page, l'explication d'étage ouverte par un « Montre-moi » se referme ; l'animal fabriqué reste.
for (const page of livreFabrique.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.fermer) app.fermer(); if (entreePage) entreePage(app, livre); };
}

export default livreFabrique;
