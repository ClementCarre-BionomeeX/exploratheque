// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 5 : combien de façons de ranger des cartes ? Jusqu'à 52 ! (avec des BigInt).
import { el, melanger, nombre } from '../../../commun/outils.js';
import { PAQUET, MOTS, mot, brute, simple, calcul, factorielle, grandEntier } from '../jeu.js';
import { pari, simulateur, panneau, vues, carteMini, questionCompacte, predireSimulation, PANNEAUX_CARTES } from '../widgets.js';

const COEURS = PAQUET.filter((c) => c.f === 0);
const AS = PAQUET.filter((c) => c.as);
const RANG = new Map(PAQUET.map((c, i) => [c, i]));
const FACT = mot('factorielle', 'n ! (on lit « factorielle n ») = 1 × 2 × 3 × … × n. C\'est le nombre de façons de ranger n objets différents en ligne.');

// Repères pour la machine : à partir de combien de cartes on dépasse ces nombres.
// (Les nombres de la nature sont des estimations de savants : on les dit « environ ».)
export const REPERES = [
  { nom: 'les jours d\'une vie de 80 ans (environ 29 000)', valeur: 29220n },
  { nom: 'les humains sur Terre (environ 8 milliards)', valeur: 8000000000n },
  { nom: 'les secondes écoulées depuis le début de l\'Univers (environ 435 millions de milliards)', valeur: 435000000000000000n },
  { nom: 'les grains de sable de toutes les plages de la Terre (environ 7 milliards de milliards)', valeur: 7500000000000000000n },
  { nom: 'les atomes qui forment la Terre entière (environ 1 suivi de 50 zéros)', valeur: 133n * 10n ** 48n },
];

function permutations(t) {
  if (t.length <= 1) return [t];
  return t.flatMap((x, i) => permutations([...t.slice(0, i), ...t.slice(i + 1)]).map((p) => [x, ...p]));
}

export default {
  titre: 'Combien de façons ?',
  telephonePanneaux: PANNEAUX_CARTES, telephonePanneauxSiBesoin: true, // (téléphone : une vue par onglet, s'il le faut)
  sousTitre: 'ranger des cartes… jusqu\'à 52 !',

  monter(zone, livre) {
    const app = { n: 3, timer: null };
    // --- ranger quelques cartes ---
    app.cases = el('div', { class: 'emplacements' });
    app.ordres = el('div', { class: 'liste-ordres' });
    app.compte = el('div', { class: 'consigne', style: { textAlign: 'center' } });
    app.choixN = el('div', { class: 'choix-conditions' }, el('span', { class: 'etiquette' }, 'Cartes :'),
      ...[3, 4].map((n) => el('button', { 'data-n': n, 'data-essai': '', onclick: () => { app.n = n; app.lister(); } }, `${n} cartes`)));
    // --- la machine ---
    app.curseur = el('input', { type: 'range', min: 1, max: 52, value: 5, 'aria-label': 'nombre de cartes', oninput: () => app.majMachine() });
    app.sortieMachine = el('div');
    app.paires = el('div', { class: 'liste-ordres' });
    app.pari = pari({ question: '', choix: [], livre, quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On mélange, et on regarde si l\'ordre de départ revient' });
    app.vue = vues(zone, {
      ranger: panneau('Ranger des cartes en ligne', app.choixN, app.cases, app.compte, app.ordres),
      machine: panneau('La machine à factorielles', el('div', { class: 'consigne' }, 'Nombre de cartes à ranger :'), app.curseur, app.sortieMachine),
      paires: panneau('Les paires d\'as', app.paires),
      pari: panneau('Parie d\'abord', app.pari.element),
      sim: panneau(null, app.sim.element),
    });

    app.arreter = () => { if (app.timer) clearInterval(app.timer); app.timer = null; if (app.finListe) { const f = app.finListe; app.finListe = null; f(); } };
    /** Liste toutes les façons (animé) ; la promesse se tient quand la liste est finie (pour « Mon hypothèse ») */
    app.listerPuis = (n) => new Promise((ok) => { app.n = n; app.lister(); app.finListe = ok; });
    /** Dessine les cases vides, ou remplies jusqu'à k */
    app.dessinerCases = (k = 0) => {
      const n = app.n;
      app.cases.replaceChildren(...Array.from({ length: n }, (_, i) => el('div', { class: 'emplacement' },
        el('div', { class: 'case' }, i < k ? carteMini(COEURS[i]) : `${i + 1}`),
        el('div', { class: 'nb-choix' }, i < k ? `${n - i} choix` : ''))));
      const facteurs = Array.from({ length: k }, (_, i) => n - i);
      app.compte.innerHTML = k === 0 ? '' : k < n ? `${facteurs.join(' × ')} × …` : `${facteurs.join(' × ')} = <b>${nombre(Number(factorielle(n)))}</b> façons`;
    };
    app.remplir = () => {
      app.arreter(); let k = 0; app.dessinerCases(0); app.ordres.replaceChildren();
      app.timer = setInterval(() => { k++; app.dessinerCases(k); if (k >= app.n) app.arreter(); }, 700);
    };
    app.lister = (anime = true) => {
      app.arreter();
      for (const b of app.choixN.querySelectorAll('button')) b.classList.toggle('actif', Number(b.dataset.n) === app.n);
      app.dessinerCases(app.n);
      const toutes = permutations(COEURS.slice(0, app.n));
      app.ordres.replaceChildren();
      let i = 0;
      const ajouter = () => {
        app.ordres.append(el('span', { class: 'ordre' }, ...toutes[i].map((c) => carteMini(c))));
        i++;
        if (i >= toutes.length) { app.arreter(); livre.signaler('liste', app.n); }
      };
      if (!anime) { while (i < toutes.length) ajouter(); return; }
      app.timer = setInterval(ajouter, app.n === 3 ? 350 : 110);
    };
    app.majMachine = () => {
      const n = Number(app.curseur.value);
      const f = factorielle(n);
      const chiffres = f.toString().length;
      const produit = n <= 8 ? Array.from({ length: n }, (_, i) => i + 1).join(' × ') : `1 × 2 × 3 × … × ${n - 1} × ${n}`;
      const depasses = REPERES.map((r) => `<li class="${f > r.valeur ? 'plus' : ''}">${f > r.valeur ? '✔ plus que' : '… pas encore'} ${r.nom}</li>`).join('');
      app.sortieMachine.innerHTML = `<p class="grand-nombre" style="text-align:center">${n} ! = ${n <= 20 ? grandEntier(f) : `un nombre de ${chiffres} chiffres`}</p>`
        + `<p style="text-align:center">${produit}</p>`
        + (n > 20 ? `<p class="nombre-geant">${grandEntier(f, ' ')}</p>` : '')
        + `<p>Avec ${n} carte${n > 1 ? 's' : ''}, il y a ${chiffres > 1 ? `un nombre de <b>${chiffres} chiffres</b>` : `<b>${f}</b>`} de façons de les ranger. C'est :</p><ul>${depasses}</ul>`;
      livre.signaler('machine', n);
    };
    app.montrerPaires = () => {
      const paires = [];
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) paires.push([AS[i], AS[j]]);
      app.paires.replaceChildren(...paires.map((p) => el('span', { class: 'ordre' }, ...p.map((c) => carteMini(c)))));
    };
    app.remettre = () => { app.arreter(); app.n = 3; app.curseur.disabled = false; app.vue.montrer('ranger'); app.dessinerCases(0); app.ordres.replaceChildren(); app.compte.innerHTML = ''; for (const b of app.choixN.querySelectorAll('button')) b.classList.toggle('actif', Number(b.dataset.n) === 3); };
    app.remettre();
    app.majMachine();
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre', titre: 'Ranger trois cartes',
      texte: `<p>Prends trois cartes : l'as, le 2 et le 3 de cœur. Tu les poses en ligne sur la table.</p>
<p>De combien de façons différentes peux-tu les ranger ? « A 2 3 » en est une. « 3 2 A » en est une autre…</p>
<p>Réfléchis un peu (tu peux essayer dans ta tête ou sur un papier), puis donne ton nombre :</p>
<div data-hypothese="trois-cartes"></div>
<div data-quand="hypothese-trois-cartes" class="cache"><p>Il y en a <b>6</b>. Pas une de plus : essaie d'en trouver une septième, tu verras qu'elle est déjà dans la liste !</p>
<button class="montre" data-action="lister">Montre-moi encore la liste</button></div>`,
      entree(app, livre) {
        app.remettre();
        questionCompacte(livre, {
          id: 'trois-cartes', question: 'De combien de façons peut-on ranger 3 cartes en ligne ?',
          nombre: { min: 1, max: 20, pas: 1, depart: 4, unite: 'façons' }, tolerance: 1, reponse: 6,
          reveler: () => app.listerPuis(3),
          expliquer: () => 'Chaque carte peut être en premier (3 choix), puis il reste 2 choix, puis 1.',
        });
      },
      actions: { lister(app) { app.n = 3; app.lister(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Comprendre', titre: 'Le truc des cases',
      texte: `<p>Pour compter sans faire la liste, on remplit des <b>cases</b>, une par une.</p>
<ul><li><b>Case 1</b> : on a 3 cartes au choix. <b>3 choix</b>.</li>
<li><b>Case 2</b> : une carte est déjà posée, il en reste 2. <b>2 choix</b>.</li>
<li><b>Case 3</b> : il n'en reste qu'une. <b>1 choix</b>.</li></ul>
<button class="montre" data-action="remplir">Montre-moi les cases</button>
<p>Pour chacun des 3 premiers choix, il y a 2 suites possibles, et pour chacune 1 fin. On <b>multiplie</b> :</p>
<p style="text-align:center" class="grand-nombre">3 × 2 × 1 = 6</p>
<p>C'est la même idée que l'arbre du livre précédent : chaque case fait pousser des branches.</p>`,
      entree(app) { app.remettre(); },
      actions: { remplir(app) { app.n = 3; app.remplir(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Comprendre', titre: 'Une carte de plus',
      texte: `<p>Et avec <b>4 cartes</b> ? Avec 3 cartes, on a trouvé 6 façons. Une carte de plus : combien de façons ?</p>
<div data-hypothese="quatre-cartes"></div>
<div data-quand="hypothese-quatre-cartes" class="cache"><p>4 choix pour la 1re case, puis 3, puis 2, puis 1 :</p>
<p style="text-align:center" class="grand-nombre">4 × 3 × 2 × 1 = 24</p>
<button class="montre" data-action="quatre">Montre-moi encore les 24 façons</button>
<p>Avec <b>5 cartes</b> : 5 × 4 × 3 × 2 × 1 = <b>120</b>.</p>
<p>Avec <b>6 cartes</b> : 6 × 120 = <b>720</b>.</p>
<p>Tu as vu ? À chaque carte ajoutée, on <b>multiplie</b> par un nombre de plus en plus grand. Ça grandit à une vitesse folle…</p></div>`,
      entree(app, livre) {
        app.remettre(); app.n = 4; app.dessinerCases(0);
        questionCompacte(livre, {
          id: 'quatre-cartes', question: 'De combien de façons peut-on ranger 4 cartes en ligne ?',
          nombre: { min: 1, max: 60, pas: 1, depart: 8, unite: 'façons' }, tolerance: 2, reponse: 24,
          pourquoi: [
            { v: 'cases', t: '4 choix, puis 3, puis 2, puis 1 : on multiplie', juste: true },
            { v: 'ajout', t: 'Une carte de plus, donc quelques façons de plus', retour: 'Une carte de plus ne fait pas qu\'ajouter : chacune des 6 façons d\'avant peut accueillir la nouvelle carte à 4 places. 6 × 4 = 24.' },
          ],
          reveler: () => app.listerPuis(4),
        });
      },
      actions: { quatre(app) { app.n = 4; app.lister(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Comprendre', titre: 'Le point d\'exclamation',
      texte: `<p>Écrire « 6 × 5 × 4 × 3 × 2 × 1 », c'est long. Les mathématiciens ont inventé un raccourci : <b>6 !</b></p>
<p>On lit « ${FACT} 6 ». Le point d'exclamation veut dire : « multiplie tous les nombres de 1 jusqu'à celui-là ».</p>
<ul><li>3 ! = 6</li><li>4 ! = 24</li><li>5 ! = 120</li><li>10 ! = 3 628 800 (plus de 3 millions !)</li><li>13 ! = 6 227 020 800 (plus de 6 milliards)</li></ul>
<p>Rappel : n ! compte les façons de ranger n cartes en ligne.</p>
<button class="montre" data-action="dix">Montre-moi 10 !</button>`,
      entree(app) { app.remettre(); app.vue.montrer('machine'); app.curseur.value = 6; app.majMachine(); },
      actions: { dix(app) { app.curseur.value = 10; app.majMachine(); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Et pour une paire de cartes ?',
      texte: `<p>Revenons aux deux cartes du livre précédent. Combien de façons de tirer <b>deux cartes</b> ?</p>
<ul><li><b>Dans l'ordre</b> (1re, puis 2e) : 52 × 51 = <b>2 652</b> façons.</li>
<li><b>Sans s'occuper de l'ordre</b> (juste la paire dans la main) : « as de cœur + roi de pique » et « roi de pique + as de cœur » sont la même paire. Chaque paire a été comptée 2 fois : 2 652 ÷ 2 = <b>1 326</b> paires.</li></ul>
<p>Combien de paires sont faites de deux as (il y a 4 as) ?</p>
<div data-hypothese="paires-as"></div>
<div data-quand="hypothese-paires-as" class="cache"><button class="montre" data-action="paires">Montre-moi encore les paires d'as</button>
<p>Il y en a <b>6</b>. Donc la chance d'avoir deux as :</p>
<p style="text-align:center">${calcul(6, 1326, 2)}</p>
<p>On retrouve <b>1 chance sur 221</b>, comme avec l'arbre ! Deux façons de compter, la même réponse : c'est bon signe.</p></div>`,
      entree(app, livre) {
        app.remettre(); app.vue.montrer('paires'); app.paires.replaceChildren();
        questionCompacte(livre, {
          id: 'paires-as', question: 'Avec les 4 as, combien de paires différentes (sans s\'occuper de l\'ordre) ?',
          nombre: { min: 1, max: 24, pas: 1, depart: 4, unite: 'paires' }, tolerance: 1, reponse: 6,
          pourquoi: [
            { v: 'moitie', t: 'Dans l\'ordre 4 × 3 = 12, puis ÷ 2 car chaque paire est comptée deux fois', juste: true },
            { v: 'quatre', t: '4 as, donc 4 paires', retour: 'Chaque as peut aller avec les 3 autres : ça fait plus de paires que d\'as.' },
          ],
          reveler: () => app.montrerPaires(),
          expliquer: () => '♥♦, ♥♣, ♥♠, ♦♣, ♦♠, ♣♠.',
        });
      },
      actions: { paires(app) { app.montrerPaires(); } },
    },
    {
      chapitre: 'Essayer', titre: 'La machine à factorielles',
      texte: `<p>Fais glisser le curseur à droite : il choisit combien de cartes on range.</p>
<p>La machine calcule le nombre de façons (en entier, sans arrondi !) et le compare à des nombres géants de la nature.</p>
<div class="encadre defi"><ol>
<li>À partir de combien de cartes y a-t-il plus de façons que d'<b>humains sur Terre</b> ?</li>
<li>À partir de combien de cartes dépasse-t-on les <b>grains de sable</b> de toutes les plages ?</li>
<li>Et les <b>atomes</b> de la Terre entière ?</li></ol></div>
<p>Avant de faire glisser le curseur, <b>estime</b> chaque réponse (le curseur s'ouvre ensuite). Aide : 10 ! dépasse 3 millions, 13 ! dépasse 6 milliards.</p>
<div data-hypothese="machine-humains"></div><div data-hypothese="machine-sable"></div><div data-hypothese="machine-atomes"></div>
<p data-quand="humains" class="cache">✔ Dès <b>14 cartes</b> : 14 ! = 87 178 291 200, plus de 87 milliards.</p>
<p data-quand="sable" class="cache">✔ Dès <b>21 cartes</b>.</p>
<p data-quand="atomes" class="cache">✔ Dès <b>42 cartes</b> ! Et notre paquet en a 52…</p>
<p class="etiquette">Ces nombres de la nature sont des estimations de savants : on retient l'ordre de grandeur.</p>`,
      entree(app, livre) {
        app.remettre(); app.vue.montrer('machine'); app.curseur.value = 5; app.majMachine();
        const hs = [];
        const ouvrir = () => { app.curseur.disabled = !(hs.length === 3 && hs.every((h) => h.etat === 'revele')); };
        for (const [id, quoi, rep] of [['machine-humains', 'les <b>humains sur Terre</b> (8 milliards)', 14], ['machine-sable', 'les <b>grains de sable</b> des plages (7 milliards de milliards)', 21], ['machine-atomes', 'les <b>atomes</b> de la Terre (1 suivi de 50 zéros)', 42]]) {
          hs.push(questionCompacte(livre, {
            id, question: `À partir de combien de cartes dépasse-t-on ${quoi} ?`,
            nombre: { min: 1, max: 52, pas: 1, depart: 10, unite: 'cartes' }, tolerance: 2, reponse: rep,
            reveler: () => { app.curseur.value = rep; app.majMachine(); },
            apres: () => setTimeout(ouvrir),
          }));
        }
        ouvrir();
      },
      sortie(app) { app.curseur.disabled = false; },
      quand: {
        machine(n, livre) {
          if (n >= 14) livre.signaler('humains');
          if (n >= 21) livre.signaler('sable');
          if (n >= 42) { livre.signaler('atomes'); livre.reussir('machine'); }
        },
      },
    },
    {
      chapitre: 'Essayer', titre: '52 ! en entier',
      texte: `<p>Le nombre de façons de ranger un paquet de 52 cartes, c'est 52 !. La machine montre 20 ! : il a déjà 19 chiffres. Combien de chiffres pour 52 ! ?</p>
<div data-hypothese="chiffres-52"></div>
<div data-quand="hypothese-chiffres-52" class="cache">
<button class="montre" data-action="cinquante2">Montre-moi encore 52 !</button>
<p>C'est un nombre de <b>68 chiffres</b>. Il commence par 8 suivi de 67 autres chiffres : environ 8 suivi de 67 zéros.</p>
<p>Les atomes de toute la Terre ? Environ 1 suivi de 50 zéros. 52 ! est environ <b>600 millions de milliards de fois</b> plus grand !</p>
<p>Imagine : pour chaque atome de la Terre, il y aurait des centaines de millions de milliards de façons de ranger le paquet.</p>
<p>Ce nombre a été calculé <b>exactement</b>, chiffre par chiffre : l'ordinateur sait faire des multiplications sur des nombres aussi longs qu'on veut.</p></div>`,
      entree(app, livre) {
        app.remettre(); app.vue.montrer('machine'); app.curseur.value = 20; app.majMachine();
        app.curseur.disabled = true;
        questionCompacte(livre, {
          id: 'chiffres-52', question: 'Combien de chiffres a le nombre 52 ! ?',
          nombre: { min: 1, max: 200, pas: 1, depart: 25, unite: 'chiffres' }, tolerance: 10, reponse: 68,
          pourquoi: [
            { v: 'chiffres', t: 'De 21 à 52, chaque carte multiplie par 21 à 52 : 1 ou 2 chiffres de plus à chaque fois', juste: true },
            { v: 'double', t: '52, c\'est un peu plus de 2 × 20, donc environ 2 × 19 chiffres', retour: 'Doubler le nombre de cartes fait bien plus que doubler les chiffres : chaque nouvelle carte multiplie par un nombre de plus en plus grand.' },
          ],
          reveler: () => { app.curseur.disabled = false; app.curseur.value = 52; app.majMachine(); app.sortieMachine.querySelector('.nombre-geant')?.classList.add('clignote'); },
          expliquer: () => '52 ! ≈ 8 suivi de 67 zéros : 68 chiffres.',
        });
      },
      sortie(app) { app.curseur.disabled = false; },
      actions: { cinquante2(app) { app.curseur.value = 52; app.majMachine(); app.sortieMachine.querySelector('.nombre-geant')?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Parier', titre: 'Parie : ton mélange est-il unique ?',
      texte: `<p>Tu mélanges très bien un paquet de cartes. Puis tu regardes l'ordre des 52 cartes.</p>
<p>Question : est-ce que quelqu'un, quelque part dans l'histoire, a déjà eu <b>exactement</b> le même ordre ?</p>
<p>Il y a eu beaucoup de joueurs de cartes, depuis des siècles… Parie, et dis sur quoi tu t'appuies !</p>
<div data-quand="hypothese-melange" class="cache"><p>Faisons un calcul exagéré, pour être sûrs :</p>
<ul><li>imaginons que <b>8 milliards</b> de personnes mélangent un paquet <b>chaque seconde</b> ;</li>
<li>et qu'elles le fassent depuis le <b>début de l'Univers</b>, il y a environ 13,8 milliards d'années (environ 435 millions de milliards de secondes).</li></ul>
<p>Ça ferait environ 3 suivi de 27 zéros mélanges. Énorme ? Pas à côté de 52 ! (8 suivi de 67 zéros). Il en faudrait encore <b>des milliards de milliards de milliards de milliards de fois plus</b> pour espérer retomber une seule fois sur ton ordre.</p></div>`,
      entree(app, livre) {
        app.remettre();
        app.vue.montrer('pari');
        app.pari.definir('Ton mélange a-t-il déjà existé ?', [
          { id: 'oui', texte: 'Oui, sûrement' }, { id: 'peut', texte: 'Peut-être, une chance sur deux' }, { id: 'non', texte: 'Presque sûrement jamais' }], {
          id: 'melange', reponse: 'non', motResultat: 'Le calcul dit',
          rappel: '52 ! ≈ 8 suivi de 67 zéros : c\'est le nombre d\'ordres possibles pour un paquet.',
          pourquoi: [
            { v: 'geant', t: '52 ! est bien plus grand que tous les mélanges jamais faits', juste: true },
            { v: 'joueurs', t: 'Il y a eu des milliards de parties depuis des siècles', retour: 'Même en comptant 8 milliards de personnes qui mélangent chaque seconde depuis le début de l\'Univers, on n\'arrive qu\'à 3 suivi de 27 zéros mélanges : une poussière à côté de 52 !.' },
          ],
          expliquer: () => 'Chaque fois que tu mélanges bien un paquet, tu crées très probablement un ordre que personne n\'a jamais vu.',
          apres: () => livre.reussir('unique'),
        });
      },
    },
    {
      chapitre: 'Simuler', titre: 'Retrouver l\'ordre de départ',
      texte: `<p>On part d'un paquet bien rangé. On le mélange au hasard. Quelle chance de retomber pile sur l'ordre de départ ?</p>
<ul><li>avec <b>3 cartes</b> : 1 rangement sur 3 ! = 6, donc ${simple(1, 6)} ;</li>
<li>avec <b>4 cartes</b> : ${simple(1, 24)} ;</li>
<li>avec <b>52 cartes</b> : 1 sur 52 ! … presque zéro.</li></ul>
<p class="rappel-jauge">Rappel : chaque ligne a une <b>jauge</b> de 0 % (à gauche) à 100 % (à droite). Le <b style="color:var(--violet)">violet</b> = la part de nos essais réussis, le <b style="color:var(--bon)">trait vert</b> = le calcul. Touche une jauge pour lire ses nombres.</p>
<p>Pour 52 cartes, le trait vert est collé tout à gauche, à 0 % : la chance n'est pas tout à fait zéro, mais elle est si petite qu'aucune règle ne pourrait la montrer.</p>
<div data-hypothese="sim-ordre"></div>
<p>Lance la simulation. Avec 3 ou 4 cartes, l'ordre de départ revient régulièrement. Avec 52 cartes… jamais. Même en appuyant cent fois sur × 10 000 !</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const essai = (n) => () => {
          const t = melanger(COEURS.slice(0, Math.min(n, 13)).concat(n > 13 ? PAQUET.slice(13, n) : []));
          return { r: t.every((c, i) => i === 0 || RANG.get(t[i - 1]) < RANG.get(c)), dessin: n <= 4 ? t : t.slice(0, 6) };
        };
        app.sim.definir([
          { nom: '3 cartes', exact: 1 / 6, exactHTML: `${simple(1, 6)} ≈ 16,67 %`, essai: essai(3) },
          { nom: '4 cartes', exact: 1 / 24, exactHTML: `${simple(1, 24)} ≈ 4,17 %`, essai: essai(4) },
          { nom: '52 cartes', exact: 1 / Number(factorielle(52)), exactHTML: '1 sur 52 ! ≈ 0 %', essai: essai(52) },
        ]);
        predireSimulation(livre, app.sim, {
          id: 'sim-ordre', mesure: (s) => s.series[1].ok,
          question: 'On mélange <b>1 000</b> fois 4 cartes. Combien de fois retombera-t-on sur l\'ordre de départ ?',
          rappel: '4 cartes : 4 ! = 24 rangements possibles, et un seul est l\'ordre de départ.',
          nombre: { min: 0, max: 300, pas: 1, depart: 100, unite: 'fois' }, tolerance: 15,
          pourquoi: [
            { v: 'divise', t: '1 fois sur 24 : 1 000 ÷ 24', juste: true },
            { v: 'quart', t: '4 cartes, donc 1 fois sur 4', retour: 'Il y a 4 cartes, mais 24 rangements : l\'ordre de départ n\'est qu\'un rangement sur 24.' },
          ],
          expliquer: () => 'Le calcul prévoyait environ <b>42</b> (1 000 ÷ 24). Et pour 52 cartes : 0, même avec des milliards de mélanges.',
        });
      },
    },
    {
      chapitre: 'À retenir', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li>Pour compter les rangements, on remplit des <b>cases</b> et on <b>multiplie</b> les choix : 3 × 2 × 1 = 6.</li>
<li>n ! (${FACT}) = 1 × 2 × … × n : les façons de ranger n cartes.</li>
<li>Ça grandit à une vitesse folle : 10 ! dépasse 3 millions, 14 ! dépasse le nombre d'humains.</li>
<li>52 ! a 68 chiffres : bien plus que le nombre d'atomes de la Terre.</li>
<li>Dans l'ordre, 2 652 façons de tirer deux cartes ; sans l'ordre, 1 326 paires. 6 paires d'as : ${simple(6, 1326)}.</li>
<li>Un paquet bien mélangé est, presque à coup sûr, dans un ordre jamais vu.</li></ul></div>
<p>Livre suivant : un forain te propose un jeu. Est-il honnête ?</p>
<p>🔥 Pour aller plus loin : <a href="livre.html?l=energie/entropie">l'entropie</a>. Les physiciens comptent les façons de ranger les atomes, comme toi les cartes : c\'est ce qui explique pourquoi un mélange ne se démélange jamais.</p>`,
      entree(app, livre) { app.remettre(); app.vue.montrer('machine'); app.curseur.value = 52; app.majMachine(); livre.reussir('lu'); },
    },
  ],
};
