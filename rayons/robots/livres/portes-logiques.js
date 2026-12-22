// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les portes logiques » : interrupteurs et lampes sur le plan de travail, les portes NON, ET, OU,
// le jeu « Devine la table de vérité » (boîte mystère), et un premier petit montage (le robot prudent).
import { el, melanger } from '../../../commun/outils.js';
import { appli, MOTS, LIENS } from '../logique/outils.js';
import { creerPlan } from '../logique/plan.js';
import { symbolePorte } from '../logique/dessins.js';
import { monterNiveau, ouvrirBoite } from '../logique/jeu.js';
import { PORTES, definirBoite } from '../logique/moteur.js';
import { hypothese, placerHypothese, noterHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant, compte } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** « Hypothèse d'abord » (19/12) : combien des 4 lignes allument la lampe ? Le plan reste flou jusqu'au verrou */
function combienAllument(app, livre, { id, porte: type, reponse, rappel, pourquoi }) {
  const debloquer = bloquerAvant(app.plan.boite);
  placerHypothese(livre, {
    id, question: 'A et B peuvent valoir 0 ou 1 : 4 lignes dans la table. Dans combien de ces lignes la lampe S s\'allume-t-elle ?',
    rappel, nombre: { min: 0, max: 4, pas: 1, depart: 2, ...compte('lignes') }, tolerance: 0, pourquoi, reponse,
    comparer: (pari, vrai, { defaut }) => `${defaut} Essaie les 4 lignes sur les interrupteurs : la table de la porte ${PORTES[type].nom} apparaît dans le texte.`,
    reveler: () => { debloquer(); },
  });
}

/** Un plan de travail tout prêt ; surveiller(ev, d, livre, app) reçoit les changements */
function plan(app, livre, titre, schema, { reserve = [], surveiller } = {}) {
  app.vider(); app.titre(titre);
  app.plan = creerPlan(app.corps, { schema, reserve, hauteur: 'min(46vh, 420px)', quand: (ev, d) => { if (ev === 'ouvrir') ouvrirBoite(d, {}); if (surveiller) surveiller(ev, d, livre, app); } });
  return app.plan;
}
const A = (y = 40) => ({ id: 'a', type: 'interrupteur', nom: 'A', x: 20, y, fixe: true });
const B = (y = 150) => ({ id: 'b', type: 'interrupteur', nom: 'B', x: 20, y, fixe: true });
const L = (y = 95) => ({ id: 's', type: 'lampe', nom: 'S', x: 460, y, fixe: true });
const porte = (type, y = 80) => ({ id: 'g', type, x: 230, y });
const fils2 = [{ de: ['a', 'S'], vers: ['g', 'A'] }, { de: ['b', 'S'], vers: ['g', 'B'] }, { de: ['g', 'S'], vers: ['s', 'A'] }];
/** Signale « essaye » quand toutes les combinaisons des interrupteurs ont été vues.
 *  `depart` : le réglage affiché à l'ouverture (tout à 0, montage déjà relié) compte comme vu. */
function compteur(noms, { depart = false } = {}) {
  const vues = new Set(depart ? [noms.map(() => 0).join('')] : []);
  return (ev, d, livre, app) => {
    if (ev !== 'valeurs' && ev !== 'bascule') return;
    const s = app.plan ? app.plan.schema : null;
    if (!s) return;
    vues.add(noms.map((nm) => (s.pieces.find((p) => p.nom === nm) || {}).v || 0).join(''));
    if (vues.size === 2 ** noms.length) livre.signaler('tout-essaye');
  };
}

// ---------- le jeu « Devine la table de vérité » ----------
const MYSTERES = ['et', 'ou', 'nonet', 'nonou', 'oux'];
function devine(app, livre) {
  app.vider(); app.titre('Devine la table de vérité');
  let tour = 0, bonnes = 0, faites = 0, liste = melanger(MYSTERES.slice());
  const zone = el('div', { class: 'devine-logique' });
  app.corps.append(zone);
  function partie() {
    zone.replaceChildren();
    if (app.plan) { app.plan.detruire(); app.plan = null; }
    const type = liste[tour % liste.length];
    const sch = { pieces: [{ id: 'a', type: 'interrupteur', nom: 'A', x: 0, y: 0 }, { id: 'b', type: 'interrupteur', nom: 'B', x: 0, y: 1 }, { id: 'g', type: type }, { id: 's', type: 'lampe', nom: 'S', x: 0, y: 2 }], fils: fils2 };
    const boites = { '❓': definirBoite('❓', sch, { scellee: true, icone: '🎁' }) };
    const reponses = [null, null, null, null];
    zone.append(el('div', { class: 'q-sci mystere-logique', html: `<b>Boîte mystère n° ${tour + 1}</b> — essaie les interrupteurs, puis remplis la colonne S (touche une case pour écrire 0 ou 1).` }));
    app.plan = creerPlan(zone, {
      schema: { pieces: [A(20), B(130), { id: 'm', type: 'boite', boite: '❓', x: 200, y: 50 }, { id: 's', type: 'lampe', nom: 'S', x: 420, y: 75 }], fils: [{ de: ['a', 'S'], vers: ['m', 'A'] }, { de: ['b', 'S'], vers: ['m', 'B'] }, { de: ['m', 'S'], vers: ['s', 'A'] }] },
      boites, lectureSeule: true, hauteur: 'min(34vh, 300px)', quand: (ev, d) => { if (ev === 'ouvrir') ouvrirBoite(d, boites); },
    });
    const table = el('table', { class: 'table-verite' });
    const combis = [[0, 0], [0, 1], [1, 0], [1, 1]];
    function dessinerTable(corrige) {
      table.innerHTML = '<tr><th class="entree-table">A</th><th class="entree-table">B</th><th class="attendu-table">S</th></tr>'
        + combis.map((c, k) => `<tr class="${corrige ? (reponses[k] === PORTES[type].f(...c) ? 'bon' : 'faux') : ''}"><td>${c[0]}</td><td>${c[1]}</td><td class="clic${reponses[k] === 1 ? ' un' : ''}" data-ligne="${k}" role="button" tabindex="0">${reponses[k] === null ? '?' : reponses[k]}</td></tr>`).join('');
    }
    table.addEventListener('click', (e) => { const c = e.target.closest('[data-ligne]'); if (!c) return; const k = +c.dataset.ligne; reponses[k] = reponses[k] === 1 ? 0 : 1; dessinerTable(false); });
    dessinerTable(false);
    const verdict = el('div', { 'aria-live': 'polite' });
    const nommer = el('div', { class: 'nommer-porte' });
    // « Hypothèse d'abord » (19/12) : la table est vérifiée UNE fois (on la remplit en essayant, puis 🔒), puis le nom
    // de la porte est une seule hypothèse ; plus de « réessaie » ni de boutons à toucher jusqu'au bon nom.
    let verifiee = false;
    const bVerif = el('button', { class: 'principal', 'data-verifier-table': '1', onclick: () => {
      if (verifiee) return;
      if (reponses.includes(null)) { verdict.innerHTML = 'Il reste des « ? » : essaie toutes les façons de régler A et B, puis écris ce que fait la lampe.'; return; }
      verifiee = true; bVerif.disabled = true;
      dessinerTable(true);
      const vraies = combis.map((c) => PORTES[type].f(...c));
      const fausses = combis.filter((c, k) => reponses[k] !== vraies[k]).length;
      noterHypothese(livre, { id: 'devine-table', question: `Boîte mystère n° ${tour + 1} : sa table de vérité`, pari: reponses.join(' '), reponse: vraies.join(' '), proche: !fausses });
      verdict.innerHTML = fausses
        ? `🤔 ${fausses} ligne${fausses > 1 ? 's ne collent' : ' ne colle'} pas (en rouge) : la boîte donne <b>${vraies.join(' ')}</b> (de haut en bas), tu avais écrit ${reponses.join(' ')}. Rejoue ${fausses > 1 ? 'ces lignes' : 'cette ligne'} sur les interrupteurs pour le voir de tes yeux.`
        : '🎉 Ta table est juste : tes essais étaient bons.';
      table.classList.add('verrouillee');
      const h = hypothese({ livre, id: 'devine-nom', compact: true, memoire: false,
        question: 'Avec cette table, quelle porte se cache dans la boîte ?',
        rappel: `La vraie table de la boîte : S = <b>${vraies.join(', ')}</b> pour (A, B) = (0, 0), (0, 1), (1, 0), (1, 1).`,
        choix: MYSTERES.map((t) => ({ v: t, t: PORTES[t].nom })),
        reponse: type, motResultat: 'C\'était',
        expliquer: () => ({ et: 'ET : 1 seulement quand les deux valent 1.', ou: 'OU : 1 dès qu\'un des deux vaut 1.', nonet: 'NON-ET : le contraire du ET, 0 seulement quand les deux valent 1.', nonou: 'NON-OU : le contraire du OU, 1 seulement quand les deux valent 0.', oux: 'OU exclusif : 1 quand A et B sont différents, « l\'un ou l\'autre, mais pas les deux ». Tu la fabriqueras toi-même plus tard.' })[type],
        apres: (b) => {
          if (b.proche) bonnes++;
          faites++;
          livre.signaler('devine', { bonnes });
          if (faites >= 5) { livre.reussir('devine'); livre.signaler('devine-tout'); }
          nommer.append(el('button', { class: 'principal', 'data-suivante': '1', onclick: () => { tour++; partie(); } }, faites >= 5 ? '🔁 Encore une' : '➡️ Boîte suivante'));
        } });
      nommer.replaceChildren(h.el);
    } }, '🔒 Je vérifie ma table');
    table.addEventListener('click', (e) => { if (verifiee) e.stopImmediatePropagation(); }, true);
    zone.append(table, bVerif, verdict, nommer, el('p', { class: 'petit-texte' }, `Boîtes examinées : ${faites} (5 pour la médaille) · noms trouvés : ${bonnes}.`));
  }
  partie();
}

const ROBOT_PRUDENT = {
  id: 'robot-prudent', titre: 'Le robot prudent', icone: '🤖', apres: [], donne: {},
  entrees: [{ nom: 'M' }, { nom: 'O' }], sorties: [{ nom: 'R' }], verif: { table: (e) => ({ R: e.M & (1 - e.O) }) },
  consigne: 'M = le bouton Marche, O = le capteur d\'Obstacle. Les roues R tournent si on a appuyé sur Marche ET qu\'il n\'y a PAS d\'obstacle.',
  indices: ['Il y a un « ET » et un « PAS » dans la phrase.', 'Le « PAS » ne s\'applique qu\'au capteur d\'obstacle.'],
};

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Les portes logiques',
  sousTitre: 'NON, ET, OU : des règles avec des 0 et des 1',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le plan', titre: 'Un interrupteur, une lampe, un fil',
      texte: `<p>Voici le plan de travail de la logique. Plus de pile ni de résistance à dessiner : un fil est soit à <b>0</b> (gris), soit à <b>1</b> (jaune). C'est tout.</p>
<ul><li>À gauche, un <b>interrupteur</b> A : touche-le pour le passer de 0 à 1.</li>
<li>À droite, une <b>lampe</b> S : elle montre ce qui arrive sur son fil.</li></ul>
<p>Il manque le fil. Pour le tirer, <b>glisse ton doigt</b> du petit rond à droite de A jusqu'au petit rond à gauche de S. (Ou touche un rond, puis l'autre.)</p>
<button class="montre" data-action="relier">Montre-moi</button>
<p data-quand="relie" class="cache">✅ Le fil est posé. Allume A : le fil devient jaune et la lampe s'allume.</p>
<p>Pour te déplacer : glisse le fond. Pour zoomer : deux doigts, ou les boutons ➕ ➖. <b>⊡ Tout voir</b> remet tout à l'écran.</p>`,
      entree(app, livre) { plan(app, livre, 'Relie A à la lampe', { pieces: [A(60), L(60)], fils: [] }, { surveiller: (ev, d, l) => { if (ev === 'relie') l.signaler('relie'); } }); },
      actions: { relier(app) { app.plan.relier('a|S|s', 's|A|e'); app.plan.basculer('a', 1); } },
    },
    {
      chapitre: 'Les portes', titre: 'La porte NON',
      texte: `<p>Une ${MOTS.porte} se pose entre les interrupteurs et la lampe. Ses <b>entrées</b> sont à gauche, sa <b>sortie</b> à droite.</p>
<div class="symboles-logique">${symbolePorte('non', { taille: 130 })}</div>
<p>La porte <b>NON</b> fait le contraire : 0 devient 1, 1 devient 0. (C'est celle que tu as fabriquée avec un transistor dans ${LIENS.livre('porte-transistor', 'Une porte NON avec un transistor')}.)</p>
<p>Relie <b>A → NON → S</b> (deux fils), puis bascule A.</p>
<button class="montre" data-action="relier">Montre-moi</button>
<p data-quand="tout-essaye" class="cache">✅ A = 0 → S = 1 ; A = 1 → S = 0. Le monde à l'envers.</p>`,
      entree(app, livre) { plan(app, livre, 'A → NON → S', { pieces: [A(60), porte('non', 60), L(60)], fils: [] }, { reserve: ['non'], surveiller: compteur(['A']) }); },
      actions: { relier(app) { app.plan.relier('a|S|s', 'g|A|e'); app.plan.relier('g|S|s', 's|A|e'); app.plan.basculer('a', 1); app.plan.basculer('a', 0); } },
    },
    {
      chapitre: 'Les portes', titre: 'La porte ET',
      texte: `<p>Pour sortir jouer dehors en hiver, il faut ton manteau <b>ET</b> tes chaussures. Un seul des deux ne suffit pas.</p>
<div class="symboles-logique">${symbolePorte('et', { taille: 130 })}</div>
<p>La porte <b>ET</b> donne 1 seulement si A <b>et</b> B valent 1 tous les deux.</p>
<div data-hypothese="et-lignes"></div>
<div data-quand="hypothese-et-lignes" class="cache"><p>Essaie les 4 façons de régler A et B.</p>
<table class="table-verite"><tr><th class="entree-table">A</th><th class="entree-table">B</th><th class="attendu-table">A ET B</th></tr><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>0</td></tr><tr><td>1</td><td>0</td><td>0</td></tr><tr><td>1</td><td>1</td><td>1</td></tr></table>
<button class="montre" data-action="deux">Montre-moi</button></div>
<p data-quand="tout-essaye" class="cache">✅ Tu as essayé les 4 lignes : une seule allume la lampe.</p>`,
      entree(app, livre) {
        plan(app, livre, 'La porte ET', { pieces: [A(), B(), porte('et'), L()], fils: fils2 }, { surveiller: compteur(['A', 'B'], { depart: true }) });
        combienAllument(app, livre, { id: 'et-lignes', porte: 'et', reponse: 1,
          rappel: ['La règle du ET : 1 seulement si A <b>et</b> B valent 1 (le manteau ET les chaussures).', 'Les 4 lignes : A = 0 ou 1, et B = 0 ou 1.'],
          pourquoi: [{ v: 'une', t: 'Il faut les deux à 1, et ça n\'arrive qu\'une fois', juste: true }, { v: 'un-suffit', t: 'Dès qu\'un des deux vaut 1', retour: 'Ça, c\'est la règle du OU (page suivante). Le ET est plus exigeant : un seul ne suffit pas.' }] });
      },
      actions: { deux(app) { app.plan.basculer('a', 1); app.plan.basculer('b', 1); } },
    },
    {
      chapitre: 'Les portes', titre: 'La porte OU',
      texte: `<p>Au goûter, tu es content s'il y a un gâteau <b>OU</b> une glace… et encore plus s'il y a les deux !</p>
<div class="symboles-logique">${symbolePorte('ou', { taille: 130 })}</div>
<p>La porte <b>OU</b> donne 1 si A <b>ou</b> B vaut 1 (ou les deux).</p>
<div data-hypothese="ou-lignes"></div>
<div data-quand="hypothese-ou-lignes" class="cache"><p>Elle ne donne 0 que si les deux valent 0.</p>
<table class="table-verite"><tr><th class="entree-table">A</th><th class="entree-table">B</th><th class="attendu-table">A OU B</th></tr><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>1</td></tr><tr><td>1</td><td>1</td><td>1</td></tr></table></div>
<p>Attention : en français, « tu veux du gâteau ou de la glace ? » veut souvent dire « l'un ou l'autre, pas les deux ». Ce OU-là a un autre nom : le <b>OU exclusif</b>. Le OU des ordinateurs, lui, accepte les deux.</p>
<div data-quand="hypothese-ou-lignes" class="cache"><button class="montre" data-action="un">Montre-moi</button></div>
<p data-quand="tout-essaye" class="cache">✅ Trois lignes sur quatre allument la lampe.</p>`,
      entree(app, livre) {
        plan(app, livre, 'La porte OU', { pieces: [A(), B(), porte('ou'), L()], fils: fils2 }, { surveiller: compteur(['A', 'B'], { depart: true }) });
        combienAllument(app, livre, { id: 'ou-lignes', porte: 'ou', reponse: 3,
          rappel: ['La règle du OU des ordinateurs : 1 si A <b>ou</b> B vaut 1, <b>et aussi</b> si les deux valent 1 (le gâteau, la glace, ou les deux).', 'Les 4 lignes : A = 0 ou 1, et B = 0 ou 1. Le ET n\'en allumait qu\'une.'],
          pourquoi: [{ v: 'sauf', t: 'Toutes, sauf quand A et B valent 0', juste: true }, { v: 'exclusif', t: 'L\'un ou l\'autre, mais pas les deux', retour: 'Ça, c\'est le OU de « gâteau ou glace ? » : le OU exclusif. Le OU des ordinateurs accepte aussi les deux.' }] });
      },
      actions: { un(app) { app.plan.basculer('b', 1); } },
    },
    {
      chapitre: 'Jouer', titre: 'Devine la table de vérité',
      texte: `<p>Une <b>boîte mystère</b> cache une porte. Tu ne peux pas regarder dedans (elle est scellée 🔒), mais tu peux jouer avec A et B et regarder la lampe.</p>
<p>Remplis la ${MOTS.table} : touche chaque case « ? » pour y écrire 0 ou 1. Quand tu es sûr de toi, <b>🔒 Je vérifie ma table</b> (une seule fois par boîte). Puis fais ton hypothèse : quelle porte est cachée ?</p>
<p>C'est exactement ce que font les ingénieurs pour tester une puce : ils essaient <b>toutes</b> les entrées, et ils comparent avec la table attendue.</p>
<p data-quand="devine" class="cache">Les portes ont toutes une table différente : la table, c'est leur carte d'identité.</p>
<p data-quand="devine-tout" class="cache">🏅 5 boîtes examinées : la médaille du détective de portes !</p>`,
      entree(app, livre) { devine(app, livre); },
    },
    {
      chapitre: 'Jouer', titre: 'Le robot prudent',
      texte: `<p>Avec des portes, on écrit des <b>règles</b>. Par exemple, pour un petit robot :</p>
<p class="q-sci">« Les roues tournent si on a appuyé sur Marche <b>ET</b> qu'il n'y a <b>PAS</b> d'obstacle. »</p>
<p>À toi : pose les portes qu'il faut (réserve en haut de l'appli), tire les fils, puis touche <b>✅ Vérifier</b>. Le juge essaie toutes les lignes de la table.</p>
<p>Coince ? Le bouton 💡 donne un indice (jamais la réponse).</p>
<p data-quand="reussi" class="cache">🎉 Ton robot est prudent ! Remarque : c'est ça, le « petit cerveau » des robots de ${LIENS.livre('sentir-decider-agir', 'Sentir, décider, agir')}, mais fait avec des portes au lieu d'un programme.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Le robot prudent');
        app.niveau = monterNiveau(app.corps, ROBOT_PRUDENT, { livre, etat: { reussis: {}, boites: {}, montages: {}, libre: true }, hauteur: 'min(44vh, 400px)' });
        app.niveau.plan.reserve(['non', 'et', 'ou']);
      },
    },
    {
      chapitre: 'Et après ?', titre: 'Trois portes, et c\'est tout ?',
      texte: `<p>Avec NON, ET et OU, on peut écrire <b>n'importe quelle</b> règle faite de 0 et de 1. Toutes ! Les calculs, les comparaisons, les choix…</p>
<p>Mieux : il existe une porte qui, à elle toute seule, sait tout faire. Elle s'appelle NON-ET : c'est le livre suivant, ${LIENS.livre('non-et', 'NON-ET, la porte qui sait tout faire')}.</p>
<p>Et dans ${LIENS.atelier}, chaque montage réussi devient une <b>boîte</b> qui sert à fabriquer plus gros, jusqu'à la mémoire et au compteur.</p>`,
      entree(app) {
        app.vider(); app.titre('Les portes de base');
        app.corps.append(el('div', { class: 'symboles-logique', html: ['non', 'et', 'ou', 'nonet', 'nonou'].map((t) => symbolePorte(t, { taille: 130 })).join('') }));
      },
    },
  ],
};
