// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le bus : chacun son tour » (planche « Comment pense un ordinateur », vague 3) : un seul chemin de fils
// partagé par toutes les pièces, où l'on parle à tour de rôle. Le bus animé (un seul parle → son nombre voyage ;
// deux à la fois → « conflit ! »), le robinet d'octet (« je parle / je me tais ») et le bus partagé.
// Niveaux robinet, bus. Choix C-L28 (un bus fait de robinets et de OU, au lieu des sorties « à trois états »).
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, mot, boitesCompletes, planBoite } from '../logique/outils.js';
import { compiler } from '../logique/moteur.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const NS = 'http://www.w3.org/2000/svg';
const NOMS = ['A', 'B', 'C'];
const QUI = { A: 'le registre A', B: 'le registre B', C: 'la mémoire C' };

/**
 * Le bus animé : trois pièces (A, B, C) au-dessus d'un bus, un écran dessous qui lit le bus. Le calcul est fait par
 * la boîte BUS (celle de l'enfant, ou celle de l'usine 🔒) : BUS = ce que disent ceux qui parlent, CONFLIT = 2 ou plus.
 */
function busAnime(app, livre) {
  app.vider(); app.titre('Le bus, chacun son tour');
  const boites = boitesCompletes(app.etat);
  const sch = { pieces: [...NOMS.flatMap((n) => [{ id: `e-${n}`, type: 'interrupteur', nom: n, largeur: 8 }, { id: `e-P${n}`, type: 'interrupteur', nom: `P${n}` }]),
    { id: 'b', type: 'boite', boite: 'BUS' }, { id: 's', type: 'lampe', nom: 'BUS', largeur: 8 }, { id: 'c', type: 'lampe', nom: 'CONFLIT' }],
  fils: [...NOMS.flatMap((n) => [{ de: [`e-${n}`, 'S'], vers: ['b', n] }, { de: [`e-P${n}`, 'S'], vers: ['b', `P${n}`] }]), { de: ['b', 'BUS'], vers: ['s', 'A'] }, { de: ['b', 'CONFLIT'], vers: ['c', 'A'] }] };
  const sim = compiler(sch, boites, { rapide: true });
  const etat = { A: 12, B: 200, C: 7, PA: 0, PB: 0, PC: 0 };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 600 330'); svg.setAttribute('class', 'bus-anime'); svg.setAttribute('role', 'img');
  const phrase = phraseLecture();
  const boutons = el('div', { class: 'rangee' });
  app.corps.append(svg, boutons, phrase, aideLecture([
    'En haut, trois pièces qui gardent chacune un nombre : A, B et C.',
    'Le gros trait bleu au milieu, c\'est le <b>bus</b> : 8 fils rangés ensemble, partagés par tout le monde. Le nombre écrit dessus est ce qu\'il porte.',
    'Le petit robinet sous chaque pièce : <b>ouvert</b> (vert) = elle parle sur le bus ; <b>fermé</b> (gris) = elle se tait.',
    'Les petits traits qui avancent montrent le nombre qui voyage, de celui qui parle jusqu\'à l\'écran en bas.',
    'Si deux pièces parlent en même temps, le bus devient <b>rouge</b> : c\'est un <b>conflit</b>, l\'écran lit un mélange.',
  ], { titre: 'Comment lire ce dessin' }));

  function calculer() {
    for (const [k, v] of Object.entries(etat)) sim.regler(`e-${k}`, v);
    sim.stabiliser();
    return { bus: sim.lampe('s'), conflit: sim.lampe('c') };
  }
  function dessiner() {
    const { bus, conflit } = calculer();
    const parlent = NOMS.filter((n) => etat[`P${n}`]);
    const xs = { A: 100, B: 300, C: 500 };
    let s = `<rect x="20" y="148" width="560" height="22" rx="11" class="trait-bus${conflit ? ' conflit' : ''}"/>`;
    if (parlent.length === 1 && !conflit) {
      const x = xs[parlent[0]];
      s += `<path d="M${x},118 V159 H300 V250" class="flux-bus"/>`;
    }
    for (const n of NOMS) {
      const x = xs[n], parle = !!etat[`P${n}`];
      s += `<g class="piece-bus${parle ? ' parle' : ''}" data-parole="${n}" role="button" aria-label="${n} ${parle ? 'parle' : 'se tait'}">`
        + `<rect x="${x - 70}" y="14" width="140" height="70" rx="12"/>`
        + `<text x="${x}" y="40" text-anchor="middle" class="nom-bus">${QUI[n].replace(/^(le|la) /, '')}</text>`
        + `<text x="${x}" y="70" text-anchor="middle" class="nombre-bus">${etat[n]}</text>`
        + `<line x1="${x}" y1="84" x2="${x}" y2="148" class="patte-bus"/>`
        + `<circle cx="${x}" cy="116" r="14" class="robinet-bus"/>`
        + `<text x="${x + 22}" y="121" class="parole-bus">${parle ? '🗣️ parle' : '🤐 se tait'}</text></g>`;
    }
    s += `<text x="150" y="200" text-anchor="middle" class="valeur-bus-anime">sur le bus : ${bus}</text>`;
    if (conflit) s += `<text x="450" y="200" text-anchor="middle" class="conflit-bus-anime">⚡ conflit !</text>`;
    s += `<line x1="300" y1="170" x2="300" y2="250" class="patte-bus"/><rect x="220" y="250" width="160" height="62" rx="10" class="ecran-bus"/>`
      + `<text x="300" y="272" text-anchor="middle" class="nom-ecran-bus">écran (lit le bus)</text><text x="300" y="301" text-anchor="middle" class="nombre-ecran-bus">${bus}</text>`;
    svg.innerHTML = s;
    if (conflit) {
      phrase.innerHTML = `⚡ <b>Conflit !</b> ${parlent.map((n) => QUI[n]).join(' et ')} parlent en même temps. Sur le bus, les fils allumés des uns et des autres se mélangent : l'écran lit ${bus}, un nombre que personne n'a dit (${parlent.map((n) => etat[n]).join(' OU ')} = ${bus}).`;
      livre.signaler('conflit'); livre.reussir('bus-conflit');
    } else if (parlent.length === 1) {
      phrase.innerHTML = `${QUI[parlent[0]]} parle : son nombre ${bus} voyage sur le bus jusqu'à l'écran. Les autres se taisent.`;
      livre.signaler('parle', { qui: parlent[0] });
    } else phrase.innerHTML = 'Personne ne parle : tous les fils du bus sont éteints, il vaut 0.';
    boutons.querySelectorAll('[data-donner]').forEach((b) => b.setAttribute('aria-pressed', String(!!etat[`P${b.getAttribute('data-donner')}`])));
  }
  const basculer = (n) => { etat[`P${n}`] ^= 1; dessiner(); };
  svg.addEventListener('click', (e) => { const g = e.target.closest('[data-parole]'); if (g) basculer(g.getAttribute('data-parole')); });
  for (const n of NOMS) boutons.append(el('button', { class: 'petit', 'data-donner': n, onclick: () => basculer(n) }, `🗣️ ${n}`));
  boutons.append(el('button', { class: 'petit', 'data-hasard': '1', onclick: () => { for (const n of NOMS) etat[n] = Math.floor(Math.random() * 256); dessiner(); } }, '🎲 Autres nombres'));
  dessiner();
  app.bus = {
    regler(p) { Object.assign(etat, p); dessiner(); },
    get etat() { return { ...etat, ...calculer() }; },
  };
}

/** Essayer sa boîte BUS (ou celle de l'usine) branchée à des interrupteurs */
function essaiBus(app) {
  app.vider(); app.titre('Essaie la boîte BUS');
  planBoite(app, 'BUS', { boites: boitesCompletes(app.etat), hauteur: 'min(52vh, 480px)' });
  app.plan.toutVoir();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Le bus : chacun son tour',
  sousTitre: 'un seul chemin de fils pour tout le monde',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le bus', titre: 'Un seul chemin pour tous',
      texte: `<p>Dans un ordinateur, beaucoup de pièces s'échangent des nombres : les registres, la mémoire, l'unité de calcul… Relier chaque pièce à chaque autre par ses propres 8 fils ? Avec 10 pièces, il faudrait 45 paquets de fils !</p>
<p>À la place, on pose <b>un seul paquet de 8 fils</b> que tout le monde partage : un ${MOTS.bus}. C'est comme en classe : tout le monde entend, mais <b>un seul parle à la fois</b>. Celui qui a la parole met son nombre sur le bus ; les autres se taisent et écoutent.</p>
<p>Sur le bus, un fil est allumé dès qu'<b>une</b> pièce qui parle allume ce fil (comme une porte OU). Et si deux parlent en même temps ?</p>
<div data-hypothese="bus-deux"></div>
<div data-quand="hypothese-bus-deux" class="cache"><p>Touche A, B ou C (ou les boutons 🗣️) pour leur donner la parole.</p>
<button class="montre" data-action="montrer">Montre-moi</button></div>
<p data-quand="parle" class="cache">✅ Un seul parle : son nombre arrive tel quel à l'écran.</p>
<p data-quand="conflit" class="cache">⚡ Deux à la fois : un <b>conflit</b> ! Le nombre lu ne veut plus rien dire. Dans un ordinateur, un chef (l'unité de contrôle, au prochain étage) donne la parole à un seul à chaque instant.</p>`,
      entree(app, livre) {
        busAnime(app, livre);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'bus-deux', question: 'A garde 12 et C garde 7. Ils parlent <b>en même temps</b>. Quel nombre l\'écran lit-il sur le bus ?',
          rappel: ['12 = 00001100 et 7 = 00000111.', 'Sur le bus, un fil est allumé si au moins une pièce qui parle allume ce fil.'],
          nombre: { min: 0, max: 30, pas: 1, depart: 12 }, tolerance: 0,
          pourquoi: [{ v: 'ou', t: 'Les fils allumés des deux se mélangent (un OU fil par fil)', juste: true }, { v: 'somme', t: 'Les deux nombres s\'additionnent : 19', retour: 'Le bus n\'additionne pas : il n\'a pas de retenues. Un fil allumé par les deux reste juste allumé.' }, { v: 'premier', t: 'Le premier qui parle gagne : 12', retour: 'Le bus ne sait pas qui a parlé en premier : tous les fils se mélangent.' }],
          reponse: 15,
          comparer: (pari, vrai, { defaut }) => `${defaut} 00001100 OU 00000111 = <b>00001111</b> = 15 : ni 12, ni 7, ni 12 + 7. Un mélange qui ne veut rien dire : c'est un <b>conflit</b>.`,
          reveler: () => { debloquer(); app.bus.regler({ A: 12, C: 7, PA: 1, PB: 0, PC: 1 }); },
        });
      },
      actions: {
        montrer(app) {
          app.bus.regler({ PA: 1, PB: 0, PC: 0 });
          clearTimeout(app.attente);
          app.attente = setTimeout(() => { app.bus.regler({ PA: 0, PB: 1 }); app.attente = setTimeout(() => app.bus.regler({ PA: 1, PB: 1 }), 1400); }, 1400);
        },
      },
    },
    {
      chapitre: 'Le bus', titre: 'Défi : je parle, je me tais',
      texte: `<p>Pour se taire, une pièce doit pouvoir « débrancher » sa sortie du bus. Fabriquons un <b>robinet à octet</b> :</p>
<ul><li>P (Parler) = 1 : le nombre D passe, S = D ;</li><li>P = 0 : rien ne passe, S = 0 (tous les fils éteints).</li></ul>
<p>Une porte ET est déjà un petit robinet pour UN fil : le signal passe seulement si l'autre entrée vaut 1. Il en faut 8… et ton ET-8 les a !</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte ROBINET-8 est prête : une pièce qui sait se taire.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'robinet', { hauteur: 'min(50vh, 460px)' }); },
    },
    {
      chapitre: 'Le bus', titre: 'Défi : le bus partagé',
      texte: `<p>Trois nombres A, B, C, chacun avec son levier de parole PA, PB, PC. Le bus doit porter le nombre de celui qui parle.</p>
<p>L'astuce : un robinet fermé donne 0. Et « n'importe quoi OU 0 » ne change rien. Donc on peut réunir les sorties des trois robinets avec des OU-8 : si un seul parle, on lit exactement son nombre.</p>
<p>Si deux parlent, leurs fils allumés se mélangent : c'est le <b>conflit</b>. Ton bus doit l'allumer sur la lampe CONFLIT, pour qu'on le voie.</p>
<p>Il y a 134 millions de façons de régler les entrées : le juge en essaie 3 000, dont les plus piégeuses.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte BUS est prête !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'bus', { hauteur: 'min(60vh, 560px)' }); },
    },
    {
      chapitre: 'Les vraies puces', titre: 'Je parle, je me tais… ou je me débranche',
      texte: `<p>Dans les vraies puces, une pièce qui se tait ne donne pas 0 : elle se <b>débranche</b> du bus. Sa sortie a ${mot('trois états', 'Une sortie qui peut dire 1 (allumé), 0 (éteint), ou « rien » : elle est comme débranchée, elle ne pousse ni ne tire sur le fil.')} : 1, 0, ou « rien ».</p>
<table class="table-verite"><tr><th class="entree-table">P (parler)</th><th class="entree-table">D</th><th class="attendu-table">sur le bus</th></tr><tr><td>1</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>0</td></tr><tr><td>0</td><td>0 ou 1</td><td>rien (débranché)</td></tr></table>
<p>Si deux pièces parlent à la fois et que l'une dit 1 pendant que l'autre dit 0, elles « tirent » sur le même fil en sens contraire : le courant passe de l'une à l'autre, ça chauffe. C'est pour ça qu'un vrai conflit est interdit.</p>
${modele('Dans l\'atelier, une pièce qui se tait donne 0, et le bus réunit tout le monde avec des OU : ça marche pareil quand un seul parle, et le conflit se voit (le mélange et la lampe CONFLIT) sans rien abîmer.')}
<p>Voici ta boîte BUS (ou celle de l'usine 🔒) : touche les leviers PA, PB, PC et les chiffres des nombres pour l'essayer.</p>
<p>La suite : la mémoire, faite de cases qui parlent sur un bus chacune à son tour, dans ${LIENS.livre('memoire-vive', 'La mémoire vive')}.</p>`,
      entree(app) { essaiBus(app); },
    },
  ],
};
