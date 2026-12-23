// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 7 : les pièges du hasard — trois cartes recto-verso, le gros lot (Monty Hall), les anniversaires.
import { el, hasard } from '../../../commun/outils.js';
import { MOTS, mot, brute, simple, chanceAnniversaire, pourcent } from '../jeu.js';
import { pari, simulateur, panneau, vues, carteMini, questionCompacte, predireSimulation, PANNEAUX_CARTES } from '../widgets.js';

const RECTO_VERSO = [
  { nom: 'rouge-rouge', faces: ['r', 'r'] },
  { nom: 'rouge-blanc', faces: ['r', 'b'] },
  { nom: 'blanc-blanc', faces: ['b', 'b'] },
];
const MOIS = [['janv.', 31], ['févr.', 28], ['mars', 31], ['avril', 30], ['mai', 31], ['juin', 30], ['juil.', 31], ['août', 31], ['sept.', 30], ['oct.', 31], ['nov.', 30], ['déc.', 31]];
const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function dateDuJour(j) {
  let m = 0;
  while (j >= MOIS[m][1]) { j -= MOIS[m][1]; m++; }
  return `${j + 1 === 1 ? '1er' : j + 1} ${MOIS_LONGS[m]}`;
}
const MONTY = mot('Monty Hall', 'Le présentateur d\'un jeu télévisé américain des années 1960-1970. Ce casse-tête porte son nom : même de grands mathématiciens se sont trompés dessus !');

/** Un tirage dans le sac des trois cartes : quelle carte, quelle face en dessus */
function tirageRV() { const i = hasard(3), f = hasard(2); return { i, f, dessus: RECTO_VERSO[i].faces[f], dessous: RECTO_VERSO[i].faces[1 - f] }; }
/** Une partie du gros lot avec n cartes : renvoie vrai si on gagne en gardant / en changeant */
function partieGrosLot(n, changer) {
  const lot = hasard(n), choix = hasard(n);
  // le présentateur retourne toutes les autres cartes perdantes sauf une ; si on change, on prend celle qui reste
  return changer ? choix !== lot : choix === lot;
}
// Les trois paris (« 🔬 Mon hypothèse ») : question, choix, et ce qu'on sait / les raisons / la comparaison.
// Le pari est gardé (memoire) : la page suivante, qui explique, le remontre verrouillé.
const PARIS = {
  rv: ['On voit du rouge. L\'autre côté est rouge avec une chance de…', [
    { id: '1/3', texte: '1 sur 3' }, { id: '1/2', texte: '1 sur 2' }, { id: '2/3', texte: '2 sur 3' }], {
    id: 'rv', reponse: '2/3', motResultat: 'En comptant les faces',
    rappel: 'Trois cartes : rouge-rouge, rouge-blanc, blanc-blanc. Sur la table, on voit un côté rouge.',
    pourquoi: [
      { v: 'cartes', t: 'C\'est la rouge-rouge ou la rouge-blanc : 1 carte sur 2', retour: 'C\'est le piège : on compte les cartes, alors que ce sont les <b>faces</b> qui ont toutes la même chance d\'être dessus.' },
      { v: 'faces', t: 'Je compte les faces rouges qui peuvent être dessus', juste: true },
    ],
    expliquer: () => '3 faces rouges peuvent être dessus, et 2 d\'entre elles (les deux faces de la rouge-rouge) ont du rouge dessous.',
  }],
  gl: ['Pour gagner le gros lot, il vaut mieux…', [
    { id: 'garder', texte: 'garder sa carte' }, { id: 'changer', texte: 'changer de carte' }, { id: 'pareil', texte: 'c\'est pareil' }], {
    id: 'gl', reponse: 'changer', motResultat: 'En comptant les cas',
    rappel: 'Le présentateur <b>sait</b> où est le gros lot : il retourne toujours une carte perdante.',
    pourquoi: [
      { v: 'deux', t: 'Il reste 2 cartes : 1 chance sur 2 chacune', retour: 'C\'est ce que pensent presque tous les gens… mais le présentateur ne choisit pas au hasard : il évite toujours le gros lot.' },
      { v: 'tiers', t: 'Ma carte avait 1 chance sur 3, et le présentateur ne change rien pour elle', juste: true },
    ],
    expliquer: () => 'Garder gagne 1 fois sur 3, changer gagne 2 fois sur 3. La page « Compte les cas » montre pourquoi.',
  }],
  an: ['23 personnes : au moins un anniversaire en commun ?', [
    { id: 'petit', texte: 'Peu probable (environ 6 %)' }, { id: 'moitie', texte: 'Une chance sur deux environ' }, { id: 'sur', texte: 'Presque sûr (plus de 90 %)' }], {
    id: 'an', reponse: 'moitie', motResultat: 'Le calcul',
    rappel: '23 personnes, 365 jours dans l\'année. Il suffit que <b>deux</b> personnes, n\'importe lesquelles, soient nées le même jour.',
    pourquoi: [
      { v: 'moi', t: '23 personnes sur 365 jours : environ 6 %', retour: 'Ce calcul répond à « quelqu\'un est-il né le même jour que <b>moi</b> ? ». Mais la question parle de n\'importe quelles deux personnes : il y a 253 paires !' },
      { v: 'paires', t: 'Il y a beaucoup de paires de personnes possibles', juste: true },
    ],
    expliquer: () => 'Environ 50,7 %. La page « Compte les paires » explique pourquoi.',
  }],
};
function anniversaires(n) { return Array.from({ length: n }, () => hasard(365)); }

export default {
  titre: 'Les pièges du hasard',
  telephonePanneaux: PANNEAUX_CARTES, telephonePanneauxSiBesoin: true, // (téléphone : une vue par onglet, s'il le faut)
  sousTitre: 'là où l\'intuition se trompe',

  monter(zone, livre) {
    const app = { timer: null };

    // ---------- 1. Les trois cartes recto-verso ----------
    app.rvCartes = el('div', { class: 'recto-verso' }, ...RECTO_VERSO.map((c, i) => el('div', { class: 'rv' },
      el('div', { class: 'faces' }, ...c.faces.map((f, j) => el('span', { class: `face ${f}`, 'data-rv': `${i}-${j}` }, f === 'r' ? 'rouge' : 'blanc'))),
      el('small', {}, `carte ${c.nom}`))));
    app.rvTable = el('div', { class: 'rangee', style: { justifyContent: 'center' } });
    app.rvMessage = el('div', { class: 'consigne' });
    app.rvCompte = { vus: 0, rougeDessous: 0 };
    app.rvTirer = () => {
      const t = tirageRV();
      app.rvDernier = t;
      app.rvTable.replaceChildren(el('div', { class: 'rv' }, el('small', {}, 'sur la table'), el('span', { class: `face grande ${t.dessus}` }, t.dessus === 'r' ? 'rouge' : 'blanc')),
        el('button', { 'data-essai': '', onclick: () => app.rvRetourner() }, 'Retourner la carte'));
      app.rvMessage.innerHTML = t.dessus === 'r' ? 'On voit du <b>rouge</b>. Et de l\'autre côté ?' : 'On voit du <b>blanc</b> : ce tirage ne nous intéresse pas (on veut voir du rouge). Tire encore.';
    };
    app.rvRetourner = () => {
      const t = app.rvDernier; if (!t) return;
      app.rvTable.replaceChildren(el('div', { class: 'rv' }, el('small', {}, 'dessus / dessous'),
        el('div', { class: 'faces' }, el('span', { class: `face grande ${t.dessus}` }, t.dessus === 'r' ? 'rouge' : 'blanc'), el('span', { class: `face grande ${t.dessous}` }, t.dessous === 'r' ? 'rouge' : 'blanc'))),
      el('button', { class: 'principal', 'data-essai': '', onclick: () => app.rvTirer() }, 'Tirer une carte'));
      if (t.dessus === 'r') {
        app.rvCompte.vus++; if (t.dessous === 'r') app.rvCompte.rougeDessous++;
        app.rvMessage.innerHTML = `C'était la carte ${RECTO_VERSO[t.i].nom}. Jusqu'ici, sur <b>${app.rvCompte.vus}</b> fois où on a vu du rouge, l'autre côté était rouge <b>${app.rvCompte.rougeDessous}</b> fois.`;
      } else app.rvMessage.innerHTML = `C'était la carte ${RECTO_VERSO[t.i].nom}.`;
      app.rvDernier = null;
    };
    app.rvEclairer = (quoi) => {
      for (const f of app.rvCartes.querySelectorAll('.face')) {
        const [i, j] = f.dataset.rv.split('-').map(Number);
        const dessus = RECTO_VERSO[i].faces[j], dessous = RECTO_VERSO[i].faces[1 - j];
        f.classList.toggle('eclaire', quoi !== null && dessus === 'r');
        f.classList.toggle('gagne', quoi === 'gagne' && dessus === 'r' && dessous === 'r');
      }
    };
    app.rvRemettre = () => {
      app.rvAttendre(false);
      app.rvEclairer(null); app.rvCompte = { vus: 0, rougeDessous: 0 };
      app.rvTable.replaceChildren(el('button', { class: 'principal', 'data-essai': '', onclick: () => app.rvTirer() }, 'Tirer une carte'));
      app.rvMessage.innerHTML = 'Les trois cartes sont dans un sac. On en tire une, posée à plat : on ne voit qu\'un côté.';
    };

    // ---------- 2. Le gros lot ----------
    app.glN = 3;
    app.glScore = { garder: [0, 0], changer: [0, 0] };
    app.glTable = el('div', { class: 'rangee', style: { justifyContent: 'center', gap: '.3em' } });
    app.glMessage = el('div', { class: 'consigne' });
    app.glBoutons = el('div', { class: 'rangee', style: { justifyContent: 'center' } });
    app.glScores = el('div', { class: 'bilan' });
    app.glChoixN = el('div', { class: 'choix-conditions' }, el('span', { class: 'etiquette' }, 'Cartes :'),
      ...[3, 10].map((n) => el('button', { 'data-n': n, onclick: () => app.glPartie(n) }, `${n} cartes`)));
    app.glPartie = (n = app.glN) => {
      app.glN = n;
      app.gl = { lot: hasard(n), choix: null, ouvertes: new Set(), fini: false };
      for (const b of app.glChoixN.querySelectorAll('button')) b.classList.toggle('actif', Number(b.dataset.n) === n);
      app.glMessage.innerHTML = `Une seule carte cache le gros lot (l'as de cœur). Touche la carte que tu choisis.`;
      app.glBoutons.replaceChildren();
      app.glDessiner();
    };
    app.glDessiner = () => {
      const g = app.gl;
      app.glTable.replaceChildren(...Array.from({ length: app.glN }, (_, i) => {
        const visible = g.fini || g.ouvertes.has(i);
        const carte = visible ? (i === g.lot ? { court: 'A', famille: { sym: '♥' }, rouge: true, nom: 'as de cœur' } : { court: '2', famille: { sym: '♠' }, rouge: false, nom: '2 de pique' }) : null;
        return el('button', { class: `grosse${g.choix === i ? ' gros-lot' : ''}`, 'data-essai': '', disabled: g.choix !== null && !g.fini ? true : g.fini, onclick: () => app.glChoisir(i), 'aria-label': `carte ${i + 1}` },
          carteMini(carte, { dos: !visible }));
      }));
    };
    app.glChoisir = (i) => {
      const g = app.gl; if (g.choix !== null) return;
      g.choix = i;
      // le présentateur garde fermée la carte du lot (ou une carte au hasard si on a choisi le lot)
      let fermee = g.lot;
      if (fermee === i) { do { fermee = hasard(app.glN); } while (fermee === i); }
      g.autre = fermee;
      for (let k = 0; k < app.glN; k++) if (k !== i && k !== fermee) g.ouvertes.add(k);
      app.glMessage.innerHTML = `Le présentateur, qui <b>sait</b> où est le gros lot, retourne ${app.glN - 2 > 1 ? `${app.glN - 2} cartes perdantes` : 'une carte perdante'}. Il reste ta carte et une autre. Tu gardes ou tu changes ?`;
      app.glBoutons.replaceChildren(
        el('button', { class: 'principal', 'data-essai': '', onclick: () => app.glFinir(false) }, 'Je garde ma carte'),
        el('button', { class: 'vert', onclick: () => app.glFinir(true) }, 'Je change'));
      app.glDessiner();
    };
    app.glFinir = (change) => {
      const g = app.gl;
      const final = change ? g.autre : g.choix;
      g.choix = final; g.fini = true;
      const gagne = final === g.lot;
      const s = app.glScore[change ? 'changer' : 'garder'];
      s[1]++; if (gagne) s[0]++;
      app.glMessage.innerHTML = gagne ? `🎉 Gagné, en ${change ? 'changeant' : 'gardant'} !` : `Perdu, en ${change ? 'changeant' : 'gardant'}…`;
      app.glBoutons.replaceChildren(el('button', { class: 'principal', onclick: () => app.glPartie() }, 'Rejouer'));
      app.glScores.innerHTML = `Tes parties : en gardant, gagné <b>${app.glScore.garder[0]}</b> fois sur ${app.glScore.garder[1]} &nbsp;•&nbsp; en changeant, gagné <b>${app.glScore.changer[0]}</b> fois sur ${app.glScore.changer[1]}`;
      app.glDessiner();
      livre.signaler('grosLot', { change, gagne });
    };

    // ---------- 3. Les anniversaires ----------
    app.anN = 23;
    app.anCurseur = el('input', { type: 'range', min: 2, max: 70, value: 23, 'aria-label': 'nombre de personnes', oninput: () => { app.anN = Number(app.anCurseur.value); app.anMaj(); livre.signaler('personnes', app.anN); } });
    app.anTexte = el('div', { class: 'consigne' });
    app.anCourbe = el('div', { class: 'courbe' });
    app.anCalendrier = el('div', { class: 'calendrier' });
    app.anMessage = el('div', { class: 'consigne' });
    const jours = [];
    MOIS.forEach(([nom, nb]) => {
      const m = el('div', { class: 'mois' }, el('b', {}, nom));
      for (let j = 0; j < nb; j++) { const d = el('span', { class: 'jour' }); jours.push(d); m.append(d); }
      app.anCalendrier.append(m);
    });
    app.anTirer = () => {
      const t = anniversaires(app.anN);
      const nb = new Array(365).fill(0);
      for (const j of t) nb[j]++;
      jours.forEach((d, j) => { d.className = `jour${nb[j] === 1 ? ' n1' : nb[j] > 1 ? ' n2' : ''}`; });
      const communs = nb.map((k, j) => [k, j]).filter(([k]) => k > 1);
      app.anMessage.innerHTML = communs.length
        ? `✔ Anniversaire en commun : ${communs.slice(0, 3).map(([k, j]) => `${k} personnes nées le <b>${dateDuJour(j)}</b>`).join(', ')}${communs.length > 3 ? '…' : ''}`
        : '✘ Cette fois, personne n\'a le même anniversaire.';
      livre.signaler('tirageAnniv', communs.length > 0);
    };
    app.anMaj = () => {
      const n = app.anN, p = chanceAnniversaire(n);
      app.anTexte.innerHTML = `Avec <b>${n}</b> personnes : chance qu'au moins deux aient le même anniversaire ≈ <b>${pourcent(p)}</b>`;
      // la courbe de 1 à 70 personnes : axes nommés, graduations, le point du curseur avec sa valeur ; toucher la courbe choisit un nombre
      const L = 360, H = 190, G = 40, B = 34, x = (k) => G + (k - 1) * (L - G - 12) / 69, y = (q) => H - B - q * (H - B - 22);
      const pts = Array.from({ length: 70 }, (_, i) => `${x(i + 1).toFixed(1)},${y(chanceAnniversaire(i + 1)).toFixed(1)}`).join(' ');
      const gy = [0, 0.25, 0.5, 0.75, 1].map((q) => `<line class="${q === 0.5 ? 'moitie' : 'grad'}" x1="${G}" y1="${y(q)}" x2="${L - 12}" y2="${y(q)}"/><text x="${G - 4}" y="${y(q) + 4}" text-anchor="end">${q * 100} %</text>`).join('');
      const gx = [1, 10, 20, 30, 40, 50, 60, 70].map((k) => `<line class="axe" x1="${x(k)}" y1="${y(0)}" x2="${x(k)}" y2="${y(0) + 4}"/><text x="${x(k)}" y="${y(0) + 15}" text-anchor="middle">${k}</text>`).join('');
      const bulle = `${n} personnes : ${pourcent(p)}`;
      const bx = Math.min(Math.max(x(n), G + 60), L - 70);
      app.anCourbe.innerHTML = `<svg viewBox="0 0 ${L} ${H}" role="img" aria-label="chance selon le nombre de personnes">
<text x="4" y="12" class="titre-axe">↑ chance qu'au moins deux personnes aient le même anniversaire</text>
${gy}<line class="axe" x1="${G}" y1="${y(0)}" x2="${L - 12}" y2="${y(0)}"/><line class="axe" x1="${G}" y1="${y(0)}" x2="${G}" y2="${y(1)}"/>${gx}
<text x="${(G + L) / 2}" y="${H - 3}" text-anchor="middle" class="titre-axe">nombre de personnes dans la classe →</text>
<line class="repere-n" x1="${x(n)}" y1="${y(0)}" x2="${x(n)}" y2="${y(p)}"/><line class="repere-n" x1="${G}" y1="${y(p)}" x2="${x(n)}" y2="${y(p)}"/>
<polyline class="ligne" points="${pts}"/><circle class="point" cx="${x(n)}" cy="${y(p)}" r="5"/>
<text x="${bx}" y="${Math.max(y(p) - 10, 30)}" text-anchor="middle" class="bulle-point">${bulle}</text></svg>`;
      app.anCourbe.onclick = (e) => {
        const r = app.anCourbe.querySelector('svg').getBoundingClientRect();
        const vx = ((e.clientX - r.left) / r.width) * L;
        const k = Math.max(2, Math.min(70, Math.round(1 + ((vx - G) * 69) / (L - G - 12))));
        app.anCurseur.value = k; app.anN = k; app.anMaj(); livre.signaler('personnes', k);
      };
      jours.forEach((d) => { d.className = 'jour'; });
      app.anMessage.innerHTML = '';
    };

    app.pari = pari({ question: '', choix: [], livre, quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'La simulation', jetes: 'tirages jetés' });
    app.vue = vues(zone, {
      pari: panneau('Parie d\'abord', app.pari.element),
      rv: panneau('Trois cartes recto-verso', app.rvCartes, app.rvTable, app.rvMessage),
      gl: panneau('Le gros lot', app.glChoixN, app.glTable, app.glMessage, app.glBoutons, app.glScores),
      an: panneau('Les anniversaires', el('div', { class: 'consigne' }, 'Nombre de personnes :'), app.anCurseur, app.anTexte, app.anCourbe,
        el('div', { class: 'rangee' }, el('button', { class: 'principal', 'data-essai': '', onclick: () => app.anTirer() }, 'Tire des anniversaires au hasard')), app.anMessage, app.anCalendrier,
        el('div', { class: 'legende-calendrier', html: 'Le calendrier : une colonne par mois, une petite case par jour. <i></i> personne une petite case par jour. <i class="n1"></i>nbsp; <i class="n1"></i> un anniversaire ce jour-là &nbsp; <i class="n2"></i> deux personnes ou plus nées le même jour' })),
      sim: panneau(null, app.sim.element),
    });
    /** Pose le pari d'un piège (« Mon hypothèse ») ; un pari déjà verrouillé est remontré tel quel. `apres` : ce qui s'ouvre au verrou */
    app.assurerPari = (cle, { reveler, apres } = {}) => {
      const [q, choix, hyp] = PARIS[cle];
      app.pariCourant = cle;
      app.pari.definir(q, choix, { ...hyp, reveler, apres });
    };
    /** Le tirage du sac (trois cartes) ne s'ouvre qu'après le pari : sinon on compte avant d'avoir réfléchi */
    app.rvAttendre = (oui) => app.rvTable.classList.toggle('attend-hypothese', oui);
    app.anMaj();
    app.rvRemettre();
    app.glPartie(3);
    return app;
  },

  pages: [
    // ---------------- Piège 1 : les trois cartes ----------------
    {
      chapitre: 'Trois cartes', titre: 'Piège n° 1 : parie !',
      texte: `<p>Dans ce dernier livre, trois pièges célèbres. À chaque fois : tu paries, on compte, la simulation tranche. Prépare-toi à être surpris !</p>
<p>On fabrique <b>trois cartes</b> spéciales :</p>
<ul><li>une carte <b>rouge des deux côtés</b> ;</li><li>une carte <b>rouge d'un côté, blanche de l'autre</b> ;</li><li>une carte <b>blanche des deux côtés</b>.</li></ul>
<p>On les met dans un sac, on en tire une ${MOTS.hasard} et on la pose à plat. Le côté du dessus est <b>rouge</b>.</p>
<p>Quelle est la chance que l'autre côté soit rouge aussi ?</p>
<p>Ton ${MOTS.intuition} dit sûrement : « c'est la rouge-rouge ou la rouge-blanc, donc une chance sur deux ». Parie quand même, et dis sur quoi tu t'appuies !</p>
<p data-quand="hypothese-rv" class="cache">Tu peux maintenant tirer des cartes toi-même, à droite. La page suivante explique le piège.</p>`,
      entree(app) {
        app.vue.montrer('pari', 'rv');
        app.rvRemettre();
        app.rvAttendre(true);
        app.assurerPari('rv', { reveler: () => app.rvEclairer('gagne'), apres: () => app.rvAttendre(false) });
      },
    },
    {
      chapitre: 'Trois cartes', titre: 'Compte les faces',
      texte: `<p>Si tu n'as pas encore parié, fais-le d'abord à droite.</p>
<div data-quand="hypothese-rv" class="cache">
<p>Le piège : on compte les <b>cartes</b>, alors qu'il faut compter les <b>faces</b>.</p>
<p>Les 3 cartes ont 6 faces en tout, et chaque face a la même chance de se retrouver au-dessus.</p>
<button class="montre" data-action="rouges">Montre-moi les faces rouges</button>
<p>On voit du rouge : c'est donc une des <b>3 faces rouges</b> qui est au-dessus. Toutes les trois sont aussi probables.</p>
<button class="montre" data-action="gagne">Montre-moi celles qui ont du rouge dessous</button>
<p>Parmi ces 3 faces rouges, <b>2</b> ont du rouge de l'autre côté (les deux faces de la carte rouge-rouge !). Une seule a du blanc dessous.</p>
<p style="text-align:center" class="grand-nombre">${brute(2, 3)} ≈ 66,7 %</p>
<p>La carte rouge-rouge a <b>deux façons</b> de montrer du rouge, la rouge-blanc une seule. C'est pour ça qu'elle est deux fois plus probable.</p>
<p>Tu peux aussi tirer des cartes toi-même avec le bouton à droite.</p></div>`,
      entree(app) {
        app.vue.montrer('pari', 'rv'); app.rvRemettre(); app.rvAttendre(true);
        app.assurerPari('rv', { apres: () => { app.rvAttendre(false); app.rvEclairer(null); } });
      },
      actions: {
        rouges(app) { app.rvEclairer('rouge'); },
        gagne(app) { app.rvEclairer('gagne'); },
      },
    },
    {
      chapitre: 'Trois cartes', titre: 'La simulation tranche',
      texte: `<p>La simulation tire une carte au hasard, puis un côté au hasard.</p>
<ul><li>Si le côté du dessus est <b>blanc</b>, on <b>jette</b> le tirage (on ne s'intéresse qu'aux fois où on voit du rouge).</li>
<li>Sinon, on regarde si l'autre côté est rouge.</li></ul>
<p>Deux lignes, deux calculs : le bon (${brute(2, 3)}) et celui de l'intuition (${brute(1, 2)}). D'abord, prédis :</p>
<div data-hypothese="sim-rv"></div>
<p>Puis lance <b>× 10 000</b> et regarde lequel colle.</p><p class="rappel-jauge">Rappel : chaque ligne a une <b>jauge</b> de 0 % (à gauche) à 100 % (à droite). Le <b style="color:var(--violet)">violet</b> = la part de nos essais réussis, le <b style="color:var(--bon)">trait vert</b> = le calcul. Touche une jauge pour lire ses nombres.</p>
<p data-quand="beaucoup" class="cache">Verdict : la simulation colle à ${brute(2, 3)}. L'intuition « une chance sur deux » est démasquée !</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const essai = () => { const t = tirageRV(); return t.dessus === 'r' ? t.dessous === 'r' : null; };
        app.sim.definir([
          { nom: 'Le bon calcul : 2 faces sur 3', exact: 2 / 3, exactHTML: `${simple(2, 3)} ≈ 66,67 %`, essai },
          { nom: 'L\'intuition : 1 carte sur 2', exact: 1 / 2, exactHTML: `${simple(1, 2)} = 50 %`, essai },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 5000) { livre.signaler('beaucoup'); livre.reussir('troisCartes'); } };
        predireSimulation(livre, app.sim, {
          id: 'sim-rv', question: 'Sur <b>1 000</b> tirages où l\'on voit du rouge, combien de fois l\'autre côté sera-t-il rouge ?',
          rappel: `Le bon calcul : 2 faces sur 3. L'intuition : 1 carte sur 2.`,
          nombre: { min: 0, max: 1000, pas: 1, depart: 500, unite: 'fois' }, tolerance: 40,
          expliquer: () => 'Le bon calcul prévoyait environ <b>667</b> (1 000 × 2 ÷ 3) ; l\'intuition, 500.',
        });
      },
      sortie(app) { app.sim.quandLot = null; },
    },
    // ---------------- Piège 2 : le gros lot ----------------
    {
      chapitre: 'Le gros lot', titre: 'Piège n° 2 : garder ou changer ?',
      texte: `<p>Un jeu télévisé. Trois cartes face cachée : l'une est l'<b>as de cœur</b> (le gros lot), les deux autres sont perdantes.</p>
<ol><li>Tu choisis une carte (sans la retourner).</li>
<li>Le présentateur, qui <b>sait</b> où est le gros lot, retourne une des deux autres cartes : toujours une <b>perdante</b>.</li>
<li>Il te propose : « Tu <b>gardes</b> ta carte, ou tu <b>changes</b> pour l'autre carte fermée ? »</li></ol>
<p>Joue quelques parties à droite. Puis parie : vaut-il mieux garder, changer, ou c'est pareil ?</p>
<p>C'est le célèbre casse-tête de ${MONTY}.</p>`,
      entree(app) {
        app.vue.montrer('pari', 'gl');
        app.glPartie(3);
        app.assurerPari('gl');
      },
    },
    {
      chapitre: 'Le gros lot', titre: 'Compte les cas',
      texte: `<p>Si tu n'as pas encore parié, fais-le d'abord à droite.</p>
<div data-quand="hypothese-gl" class="cache">
<p>Au début, tu choisis une carte parmi 3 : elle a <b>${brute(1, 3)}</b> de chance d'être le gros lot. Et les deux autres, ensemble, ont <b>${brute(2, 3)}</b>.</p>
<p>Le présentateur ne retourne jamais le gros lot : il ne fait que te montrer une perdante parmi les deux autres. Ça ne change pas ta première chance.</p>
<p>Regarde les 3 cas possibles (tu as choisi la carte 1) :</p>
<ul><li>le lot est sous la carte 1 : garder <b>gagne</b>, changer perd ;</li>
<li>le lot est sous la carte 2 : il retourne la 3, changer <b>gagne</b> ;</li>
<li>le lot est sous la carte 3 : il retourne la 2, changer <b>gagne</b>.</li></ul>
<p>Garder gagne dans 1 cas sur 3 : ${brute(1, 3)}. Changer gagne dans 2 cas sur 3 : ${brute(2, 3)}. <b>Il faut changer !</b></p>
<p>Encore un doute ? Essaie avec <b>10 cartes</b> : tu en choisis une, le présentateur retourne 8 perdantes. Garderais-tu ta carte, qui avait 1 chance sur 10 ?</p>
<button class="montre" data-action="dix">Montre-moi avec 10 cartes</button></div>`,
      entree(app) { app.vue.montrer('pari', 'gl'); app.glPartie(3); app.assurerPari('gl'); },
      actions: {
        dix(app, livre) { app.glPartie(10); livre.dire(`Avec 10 cartes : garder gagne ${brute(1, 10)} du temps, changer gagne ${brute(9, 10)} !`, 'bon'); },
      },
    },
    {
      chapitre: 'Le gros lot', titre: 'La simulation tranche',
      texte: `<p>La simulation joue des milliers de parties : une ligne où l'on garde toujours, une où l'on change toujours.</p>
<p>Le calcul dit : garder ${brute(1, 3)} ≈ 33,3 %, changer ${brute(2, 3)} ≈ 66,7 %. D'abord, prédis :</p>
<div data-hypothese="sim-gl"></div>
<p data-quand="beaucoup" class="cache">Changer gagne deux fois plus souvent que garder. Ce casse-tête a trompé des milliers de personnes, y compris des professeurs de mathématiques… mais pas la simulation !</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        app.sim.definir([
          { nom: 'Toujours garder', exact: 1 / 3, exactHTML: `${simple(1, 3)} ≈ 33,33 %`, essai: () => partieGrosLot(3, false) },
          { nom: 'Toujours changer', exact: 2 / 3, exactHTML: `${simple(2, 3)} ≈ 66,67 %`, essai: () => partieGrosLot(3, true) },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 5000) { livre.signaler('beaucoup'); livre.reussir('grosLot'); } };
        predireSimulation(livre, app.sim, {
          id: 'sim-gl', mesure: (s) => s.series[1].ok,
          question: 'Sur <b>1 000</b> parties où l\'on change toujours, combien de parties gagnées ?',
          rappel: 'Changer gagne 2 fois sur 3 ; garder, 1 fois sur 3.',
          nombre: { min: 0, max: 1000, pas: 1, depart: 500, unite: 'parties' }, tolerance: 40,
          expliquer: () => 'Le calcul prévoyait environ <b>667</b> (1 000 × 2 ÷ 3).',
        });
      },
      sortie(app) { app.sim.quandLot = null; },
    },
    // ---------------- Piège 3 : les anniversaires ----------------
    {
      chapitre: 'Anniversaires', titre: 'Piège n° 3 : parie !',
      texte: `<p>Dans une classe de <b>23 personnes</b>, quelle est la chance qu'au moins deux d'entre elles aient le <b>même jour d'anniversaire</b> ?</p>
<p>Une année a 365 jours, et 23, c'est bien moins que 365… Parie à droite.</p>
<p>(Pour simplifier, on oublie le 29 février et on suppose que chaque jour de l'année a la même chance d'être un jour de naissance.)</p>`,
      entree(app) {
        app.vue.montrer('pari');
        app.assurerPari('an');
      },
    },
    {
      chapitre: 'Anniversaires', titre: 'Compte les paires',
      texte: `<p>Si tu n'as pas encore parié, fais-le d'abord à droite.</p>
<div data-quand="hypothese-an" class="cache">
<p>Le piège : on pense à <b>soi</b> (« quelqu'un est-il né le même jour que moi ? »). Mais la question parle de <b>n'importe quelles</b> deux personnes !</p>
<p>Combien de <b>paires</b> de personnes y a-t-il dans la classe ? Chacune des 23 peut faire une paire avec les 22 autres : 23 × 22 = 506, mais chaque paire est comptée deux fois. Donc <b>253 paires</b>.</p>
<p>253 paires, et chacune a 1 chance sur 365 d'être « jumelle d'anniversaire » : ça fait beaucoup d'occasions !</p>
<p><b>Le vrai calcul</b> utilise l'astuce du contraire (le « SAUF » du livre 2). On calcule la chance que <b>tout le monde soit différent</b>, en ajoutant les personnes une par une :</p>
<p style="text-align:center">${brute(365, 365)} × ${brute(364, 365)} × ${brute(363, 365)} × … × ${brute(343, 365)} ≈ 49,3 %</p>
<p>(La 2e personne doit éviter 1 jour, la 3e doit éviter 2 jours, et ainsi de suite.)</p>
<p>Donc au moins deux anniversaires en commun : 100 % − 49,3 % ≈ <b>50,7 %</b>. Plus d'une chance sur deux !</p>
<p>La fraction exacte a des nombres de plus de 50 chiffres : ici, le pourcentage est bien plus parlant.</p></div>`,
      entree(app) {
        app.vue.montrer('pari'); app.anCurseur.value = 23; app.anN = 23; app.anMaj();
        app.assurerPari('an', { apres: () => app.vue.montrer('pari', 'an') }); // la courbe montre la réponse : seulement après le pari
      },
    },
    {
      chapitre: 'Anniversaires', titre: 'Essaie et simule',
      texte: `<p>Avec 23 personnes, on dépasse 50 %. Et pour être <b>presque sûr</b> (99 %) ? Estime d'abord, la courbe s'ouvre ensuite :</p>
<div data-hypothese="an-99"></div>
<p>Fais glisser le curseur pour changer le nombre de personnes : la courbe montre la chance d'avoir au moins un anniversaire en commun.</p>
<p><b>Comment lire la courbe</b> : de gauche à droite, le <b>nombre de personnes</b> (écrit en bas, de 1 à 70). La <b>hauteur</b> de la courbe, c'est la chance, lue à gauche : 0 % en bas (jamais), 100 % en haut (à coup sûr). Le trait orange pointillé marque 50 % (une fois sur deux). Le point rouge est ton nombre de personnes ; tu peux aussi <b>toucher la courbe</b> pour le choisir.</p>
<p>Touche « Tire des anniversaires » : chaque point du calendrier est un anniversaire. Les jours où deux personnes (ou plus) sont nées sont en rouge.</p>
<div class="encadre defi"><ol><li>À partir de combien de personnes dépasse-t-on 50 % ?</li><li>Et 99 % ?</li></ol></div>
<p data-quand="cinquante" class="cache">✔ 50 % : dès <b>23 personnes</b>.</p>
<p data-quand="nonantneuf" class="cache">✔ 99 % : dès <b>57 personnes</b>. Bien moins que 365 !</p>
<p>En bas, la simulation fait la même chose des milliers de fois, pour le nombre de personnes choisi.</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        app.anCurseur.value = 23; app.anN = 23;
        app.anMaj();
        const definir = () => {
          const n = app.anN;
          app.sim.definir([{ nom: `${n} personnes : au moins un anniversaire en commun`, exact: chanceAnniversaire(n), exactHTML: `≈ ${pourcent(chanceAnniversaire(n), 2)}`,
            essai: () => { const vu = new Set(); for (let i = 0; i < n; i++) { const j = hasard(365); if (vu.has(j)) return true; vu.add(j); } return false; } }]);
        };
        app.redefinirSim = definir;
        definir();
        questionCompacte(livre, {
          id: 'an-99', question: 'À partir de combien de personnes la chance dépasse-t-elle 99 % ?',
          nombre: { min: 23, max: 365, pas: 1, depart: 100, unite: 'personnes' }, tolerance: 8, reponse: 57,
          pourquoi: [
            { v: 'paires', t: 'Les paires augmentent très vite : il en faut bien moins que 365', juste: true },
            { v: 'jours', t: 'Presque autant que de jours dans l\'année', retour: 'Avec 57 personnes, il y a déjà 1 596 paires : bien assez pour que deux anniversaires tombent ensemble.' },
          ],
          reveler: () => { app.vue.montrer('an', 'sim'); app.anCurseur.value = 57; app.anN = 57; app.anMaj(); livre.signaler('personnes', 57); },
          expliquer: () => 'Dès 57 personnes : plus de 99 %. Bien moins que 365 !',
        });
      },
      quand: {
        personnes(n, livre, app) {
          app.redefinirSim();
          if (n >= 23) livre.signaler('cinquante');
          if (n >= 57) { livre.signaler('nonantneuf'); livre.reussir('anniversaires'); }
        },
      },
    },
    // ---------------- À retenir ----------------
    {
      chapitre: 'À retenir', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li><b>Trois cartes</b> : on compte les <b>faces</b>, pas les cartes. Rouge dessous : ${brute(2, 3)}, pas ${brute(1, 2)}.</li>
<li><b>Le gros lot</b> : le présentateur sait où est le lot. Changer gagne ${brute(2, 3)} du temps, garder ${brute(1, 3)}.</li>
<li><b>Anniversaires</b> : avec 23 personnes, il y a 253 paires ; un anniversaire en commun arrive environ 50,7 % du temps.</li>
<li>Notre ${MOTS.intuition} se trompe souvent avec le hasard. La méthode qui marche : <b>parier</b>, puis <b>compter</b> soigneusement, puis <b>simuler</b>.</li></ul></div>
<p>Bravo, tu as fini le rayon des cartes ! Tu sais maintenant compter les chances, éviter le double compte, utiliser un indice, faire pousser un arbre, compter les rangements, juger un jeu… et te méfier des pièges.</p>`,
      entree(app, livre) { app.vue.montrer('gl'); livre.reussir('lu'); },
    },
  ],
};

