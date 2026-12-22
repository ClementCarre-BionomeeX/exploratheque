// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le processeur labyrinthe » (étape A de la suite « processeur labyrinthe », demande de Clément du 15/12) :
// un périphérique, le labyrinthe 5 × 5 (comme l'afficheur 7 segments, mais avec des murs et une souris), quatre
// instructions de plus dans les codes libres (AVANCER, TOURNER À GAUCHE, TOURNER À DROITE, REGARDER), les trois niveaux
// de l'arbre (décodeur de la souris, UC-SOURIS, processeur labyrinthe), la souris tic par tic, et ce qui ne tient pas
// dans 16 cases (Trémaux, A*…). La programmation en blocs est dans « Ma souris a un processeur » (souris-programmer).
import { el } from '../../../commun/outils.js';
import { appli, LIENS, niveauDansLivre, modele, planBoite, boitesCompletes } from '../logique/outils.js';
import { programmeSouris, PROGRAMMES_SOURIS, promenade } from '../logique/emulateur.js';
import { binaire, INSTRUCTIONS_SOURIS } from '../logique/instructions.js';
import { creerVueCPU } from '../logique/vue-cpu.js';
import { creerVueLabyrinthe } from '../logique/vue-labyrinthe.js';
import { FIXES, parfait5 } from '../logique/labyrinthe5.js';
import { poserPlan, reponse } from '../logique/souris.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant, compte } from '../logique/prediction.js';
import { PANNEAUX_CPU, GALERIE_CPU } from '../logique/telephone-cpu.js';

const LAB = (id, titre) => `<a href="livre.html?l=labyrinthes/${id}">« ${titre} »</a>`;
const octetHTML = (x) => `<span class="code-instr">${binaire(x >> 4, 4)}</span> <span class="adr-instr">${binaire(x & 15, 4)}</span>`;

/** Essayer le périphérique tout seul : ses broches à la main, l'horloge, et le labyrinthe dessiné */
function essaiPeripherique(app, livre) {
  app.vider(); app.titre('Le périphérique labyrinthe');
  const boites = boitesCompletes(app.etat);
  const zoneLab = el('div', { class: 'sorties-cpu' });
  const reponseTxt = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  const bAutre = el('button', { class: 'petit', 'data-autre-plan': '1', onclick: () => { poserPlan(souris(), parfait5(Math.floor(Math.random() * 9999) + 1)); app.plan.rafraichir(); majLab(); } }, '🎲 Un autre labyrinthe');
  let vueLab = null;
  const souris = () => app.plan && app.plan.sim.peripherique('b');
  function majLab() {
    const s = souris();
    if (!s || !vueLab) return;
    vueLab.montrer(s);
    const q = app.plan.sim.lire('e-Q', 'S');
    reponseTxt.innerHTML = q > 3 ? `Q = ${q} : question inconnue, S = 0.` : `Q = ${q} : « ${['un mur devant ?', 'un mur à droite ?', 'un mur à gauche ?', 'pas encore sur le fromage ?'][q]} » → S = <b>${reponse(s, q)}</b> (${q === 3 ? (reponse(s, q) ? 'pas encore' : 'oui, j\'y suis') : reponse(s, q) ? 'oui, un mur' : 'non, un passage'}).`;
  }
  planBoite(app, 'LABYRINTHE', { boites, horloge: true, hauteur: 'min(42vh, 400px)', quand: (ev) => {
    if (ev === 'tic' || ev === 'bascule' || ev === 'valeurs') { majLab(); if (ev === 'tic') livre.signaler('tic', {}); }
  } });
  app.corps.append(el('div', { class: 'rangee' }, bAutre), zoneLab, reponseTxt);
  poserPlan(souris(), FIXES.virage());
  vueLab = creerVueLabyrinthe(zoneLab);
  majLab();
  app.essai = {
    /** Allumer un ordre, faire un tic (monte puis descend), l'éteindre */
    ordre(nom) { app.plan.basculer(`e-${nom}`, 1); app.plan.tic(); app.plan.tic(); app.plan.basculer(`e-${nom}`, 0); majLab(); },
    question(q) { app.plan.basculer('e-Q', q); majLab(); },
  };
}

/** Le processeur labyrinthe tic par tic, avec un programme de souris */
function ticParTic(app, livre, id) {
  app.vider(); app.titre(`Tic par tic : ${programmeSouris(id).titre.toLowerCase()}`);
  const p = programmeSouris(id);
  let bosses = 0;   // on compte les bosses : en jouant vite, plusieurs tics passent entre deux dessins et le choc n'est plus « le dernier »
  app.cpu = creerVueCPU(app.corps, { boites: boitesCompletes(app.etat), octets: p.octets, souris: true, plan: FIXES[p.plan](), quand: (ev, e) => {
    if (ev === 'tic' && e.souris) { if (e.souris.bosses > bosses) livre.signaler('bonk', e); bosses = e.souris.bosses; }
    if (ev === 'arret') livre.signaler('arret', e);
  } });
  return app.cpu;
}

/** Les quatre instructions, en tableau */
function tableInstructions() {
  const lignes = INSTRUCTIONS_SOURIS.flatMap((i) => (i.code === 11 ? [0, 1, 2, 3] : [0]).map((a) => {
    const x = (i.code << 4) | a;
    return `<tr><td>${octetHTML(x)}</td><td><b>${i.nom}${i.code === 11 ? ` ${a}` : ''}</b></td><td>${i.phrase(a)}</td></tr>`;
  })).join('');
  return `<div class="defile-table"><table class="table-verite table-souris"><tr><th class="entree-table">octet</th><th class="attendu-table">instruction</th><th>ce qu'elle fait</th></tr>${lignes}</table></div>`;
}

export default {
  titre: 'Le processeur labyrinthe',
  telephonePanneaux: PANNEAUX_CPU, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux (logique/telephone-cpu.js)
  sousTitre: 'une souris pilotée par TON processeur',
  appliLarge: true,
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le périphérique', titre: 'Un labyrinthe à brancher',
      texte: `<p>Ton processeur sait afficher des nombres sur des LED ou un afficheur 7 segments. Et s'il pilotait… <b>une souris dans un labyrinthe</b> ? On pourrait y faire tourner les algorithmes du rayon Labyrinthes, comme ${LAB('main-sur-le-mur', 'La main sur le mur')}, sur NOTRE petit processeur !</p>
<p>Voici le <b>périphérique</b> : une boîte d'usine 🔒 (on l'achète toute faite, comme un écran) avec une grille de 5 × 5 cases, des murs, une souris et un fromage 🧀. Ses broches :</p>
<ul><li><b>AV</b>, <b>TG</b>, <b>TD</b> : avancer, tourner à gauche, tourner à droite. L'ordre est exécuté <b>au tic</b> de l'horloge. Contre un mur, AV ne fait rien : <b>bonk</b> 💥, la souris reste où elle est.</li>
<li><b>Q</b> (4 fils) : la question posée au capteur : 0 = devant, 1 = à droite, 2 = à gauche, 3 = le fromage.</li>
<li><b>S</b> (8 fils) : la réponse, tout de suite : <b>1 = un mur</b>, <b>0 = un passage</b>. Pour le fromage : 0 = « j'y suis ». Toujours « <b>0 = vas-y</b> ».</li></ul>
<p>Essaie : règle Q, regarde S ; allume AV et fais battre l'horloge.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="tic" class="cache">⏱️ Les ordres ne comptent qu'au moment où l'horloge MONTE (le tic), comme pour les registres et la mémoire.</p>`,
      entree(app, livre) { essaiPeripherique(app, livre); },
      actions: {
        montrer(app, livre) {
          app.essai.question(0);
          app.essai.ordre('AV'); app.essai.ordre('AV');
          livre.dire('Q = 0 (devant) : S vaut 0, un passage. Deux tics avec AV allumé : la souris a fait deux pas vers l\'est.', '');
        },
      },
    },
    {
      chapitre: 'Les instructions', titre: 'Quatre codes libres prennent du service',
      texte: `<p>Notre format d'instruction a 16 codes, et seulement 8 servaient (0 à 7). On en prend <b>quatre</b> pour la souris, toujours sur <b>un octet</b> :</p>
${tableInstructions()}
<p>Pourquoi « 0 = vas-y » ? Parce que notre processeur sait déjà décider avec <b>SAUTER SI ZÉRO</b> ! « S'il y a un passage à droite, aller à… » s'écrit en deux instructions : <b>REGARDER 1</b>, puis <b>SAUTER SI ZÉRO</b>.</p>
<p>Les codes 12 à 15 restent libres. Sur ton processeur d'avant (avec l'UC d'avant), les codes 8 à 11 ne font toujours rien : il faut une nouvelle unité de contrôle.</p>
${modele('Les vrais processeurs pilotent leurs périphériques (écran, clavier, moteurs d\'un robot) de la même façon : des instructions ou des adresses spéciales, des fils de commande, et des capteurs qu\'on lit comme des nombres.')}`,
      entree(app) {
        app.vider(); app.titre('Les instructions de la souris');
        app.corps.append(el('div', { html: tableInstructions() }), aideLecture(['Colonne « octet » : le CODE (violet, les 4 grands fils) puis l\'ADRESSE (bleu, les 4 petits fils).', 'Pour REGARDER, l\'adresse ne désigne pas une case de la mémoire : c\'est la question posée au capteur (de quel côté regarder).'], { titre: 'Comment lire ce tableau' }));
      },
    },
    {
      chapitre: 'Construire', titre: 'Défi : le décodeur de la souris',
      texte: `<p>Première pièce : un <b>décodeur</b> qui allume une ligne pour chacun des quatre nouveaux codes (8 à 11), et aucune pour les autres.</p>
<p>Regarde les codes en binaire : 8 = 10<b>00</b>, 9 = 10<b>01</b>, 10 = 10<b>10</b>, 11 = 10<b>11</b>. Ils commencent tous par « 10 »…</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte DÉCODEUR-SOURIS est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'decodeur-souris'); },
    },
    {
      chapitre: 'Construire', titre: 'Défi : l\'unité de contrôle de la souris',
      texte: `<p>Ton unité de contrôle reçoit <b>quatre signaux de plus</b> :</p>
<ul><li><b>MAV</b>, <b>MTG</b>, <b>MTD</b> : les ordres de la souris, pendant T2 ;</li><li><b>PL</b> : le labyrinthe parle sur le bus (pour REGARDER) ;</li><li>et pour REGARDER, ACC doit écouter (<b>EA</b>) et prendre le nombre tel quel (<b>P</b>), comme pour CHARGER.</li></ul>
<p>Tu n'as pas à tout refaire : ta boîte UC est dans la réserve !</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte UC-SOURIS est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'uc-souris'); },
    },
    {
      chapitre: 'Construire', titre: 'Défi : le processeur labyrinthe',
      texte: `<p>Reprends ton processeur, remplace l'UC par l'<b>UC-SOURIS</b>, et branche le <b>LABYRINTHE</b> :</p>
<ul><li>sa réponse S passe par le <b>bus</b> pour arriver dans ACC (le bus a une 3e place libre !) ;</li><li>sa question Q, c'est l'adresse écrite dans l'instruction ;</li><li>ses ordres viennent de l'UC.</li></ul>
<p>Le juge joue les 6 programmes d'avant ET 3 programmes de souris, et regarde aussi où finit la souris.</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte PROCESSEUR-SOURIS est prête : ta souris a un processeur, construit de tes mains !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'processeur-souris', { hauteur: 'min(62vh, 600px)' }); },
    },
    {
      chapitre: 'Tic par tic', titre: 'La souris au bout du couloir',
      texte: `<p>Le processeur labyrinthe au travail (le tien si tu l'as fabriqué, sinon celui de l'usine 🔒) avec un petit programme :</p>
<ul><li>case 0 : <b>REGARDER 3</b> (le fromage ?) ; case 1 : <b>SAUTER SI ZÉRO 4</b> : si oui, on sort ;</li><li>case 2 : <b>AVANCER</b> ; case 3 : <b>SAUTER 0</b> : on recommence.</li></ul>
<p>En bas à gauche du dessin, la boîte 🐭 LABYRINTHE : la question Q, la réponse S, et ses ordres. Regarde la réponse <b>couler sur le bus</b> jusqu'à ACC.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="arret" class="cache">🧀 Le fromage ! Le dernier AFFICHER montre 0 : « j'y suis ».</p>`,
      entree(app, livre) { ticParTic(app, livre, 'souris-couloir'); },
      actions: { montrer(app) { app.cpu.recommencer(); app.cpu.vitesse(2); app.cpu.jouer(true); } },
    },
    {
      chapitre: 'Tic par tic', titre: 'Bonk !',
      texte: `<p>Que se passe-t-il si la souris avance contre un mur ? Rien de grave : le périphérique ne bouge pas la souris, compte une <b>bosse</b> 💥, et le programme continue. Pas de panne !</p>
<p>Ce programme tourne à gauche (vers le nord, où il y a un mur), avance (bonk), se retourne vers l'est et avance deux fois.</p>
<div data-hypothese="bonk-pas"></div>
<div data-quand="hypothese-bonk-pas" class="cache"><button class="montre" data-action="montrer">Montre-moi</button></div>
<p data-quand="bonk" class="cache">💥 Bonk ! Lis la phrase jaune pendant T2 : le processeur sait qu'il y a un mur… mais il obéit quand même. C'est au programme de regarder avant d'avancer.</p>`,
      entree(app, livre) {
        ticParTic(app, livre, 'souris-bonk');
        const debloquer = bloquerAvant(...app.corps.children);
        const p = PROGRAMMES_SOURIS.find((x) => x.id === 'souris-bonk');
        const r = promenade(p.octets, FIXES[p.plan]());
        placerHypothese(livre, {
          id: 'bonk-pas', question: 'Le programme a <b>trois</b> AVANCER. À la fin, de combien de cases la souris aura-t-elle avancé ?',
          rappel: ['Contre un mur, AVANCER ne bouge pas la souris : bonk 💥, une bosse de plus, et le programme continue.', 'Au départ, la souris regarde vers l\'est, dans un couloir ; au nord, il y a un mur.'],
          nombre: { min: 0, max: 5, pas: 1, depart: 3, ...compte('cases') }, tolerance: 0,
          pourquoi: [{ v: 'bonk', t: 'Le premier AVANCER se cogne au mur du nord', juste: true }, { v: 'trois', t: 'Trois AVANCER, trois cases', retour: 'Le processeur obéit, mais le périphérique ne traverse pas les murs : le premier AVANCER fait juste « bonk ».' }],
          reponse: r.souris.pas,
          comparer: (pari, vrai, { defaut }) => `${defaut} ${vrai} pas et ${r.souris.bosses} bosse : le processeur ne « voit » rien tout seul, c'est au programme de regarder avant d'avancer.`,
          reveler: () => { debloquer(); },
        });
      },
      actions: { montrer(app) { app.cpu.recommencer(); app.cpu.vitesse(1); app.cpu.jouer(true); } },
    },
    {
      chapitre: 'Les limites', titre: 'Ce qui ne tient pas dans 16 cases',
      texte: `<p>Notre processeur n'a que <b>16 cases</b> pour le programme ET ses nombres. Qu'est-ce qui y tient ?</p>
<ul><li>✅ sortir d'un couloir : <b>5 cases</b> ;</li><li>✅ <b>la main droite sur le mur</b>, qui sort de N'IMPORTE QUEL labyrinthe parfait : <b>12 cases</b> !</li>
<li>✅ un virage + compter ses pas : 13 instructions + 2 nombres = <b>15 cases</b>, tout juste ;</li>
<li>❌ la main droite + compter ses pas : <b>19 cases</b>. Trois de trop !</li>
<li>❌ ${LAB('tremaux', 'La craie de Trémaux')} : il faut une marque de craie par couloir (24 couloirs dans un labyrinthe parfait 5 × 5), et surtout savoir lire « la marque du couloir devant moi ». Or notre processeur ne sait lire que la case écrite DANS l'instruction : il faudrait une instruction différente pour chaque couloir… bien plus que 16 cases ;</li>
<li>❌ ${LAB('a-etoile', 'A*')} ou ${LAB('profondeur-largeur', 'l\'onde')} : il faut une liste de cases à visiter et une distance par case (25 nombres), donc plus de cases que toute notre mémoire, et la même façon de lire « la case numéro X ».</li></ul>
<p>C'est une vraie leçon d'informaticien : un algorithme a besoin de <b>temps</b> (des instructions) et de <b>mémoire</b> (des cases). La main sur le mur est géniale justement parce qu'elle n'a besoin de <b>presque aucune mémoire</b> : elle ne retient rien, elle regarde juste à droite !</p>
${modele('Pour aller plus loin, il faudrait un processeur plus grand : 256 cases (des instructions de 2 octets), un registre qui « pointe » une case, une pile… C\'est la prochaine étape du chantier : un processeur capable de FABRIQUER des labyrinthes.')}
<p>À toi de programmer la souris : ${LIENS.livre('souris-programmer', 'Ma souris a un processeur')}.</p>`,
      entree(app) {
        app.vider(); app.titre('Ce qui tient, ce qui ne tient pas');
        const lignes = [['Sortir d\'un couloir', 5, 0], ['Le virage', 8, 0], ['La main droite sur le mur', 12, 0], ['Virage + compter ses pas', 13, 2], ['Main droite + compter ses pas', 17, 2]];
        app.corps.append(el('div', { class: 'defile-table', html: `<table class="table-verite table-souris"><tr><th class="entree-table">programme</th><th>instructions</th><th>nombres</th><th class="attendu-table">cases (sur 16)</th></tr>${lignes.map(([n, i, d]) => `<tr class="${i + d <= 16 ? 'bon' : 'faux'}"><td>${n}</td><td>${i}</td><td>${d}</td><td>${i + d} ${i + d <= 16 ? '✔️' : '✘'}</td></tr>`).join('')}</table>` }));
      },
    },
  ],
};
