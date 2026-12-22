// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « L'UAL et l'accumulateur » (planche « Comment pense un ordinateur », vague 2) : choisir un résultat parmi
// plusieurs (aiguilleur d'octets, sélecteur à 4 voies), l'UAL (unité arithmétique et logique : 4 opérations, les
// drapeaux zéro et retenue), et l'accumulateur (l'UAL + un registre qui garde le résultat : l'« ACU »).
// Niveaux mux8, selecteur, ual, acu ; deux pages pour essayer l'UAL et l'accumulateur comme une calculatrice.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, mot, boitesCompletes, planBoite } from '../logique/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_CPU, GALERIE_CPU } from '../logique/telephone-cpu.js';

const OPS = ['+', '−', 'ET', 'OU'];

/** Essayer l'UAL : A, B, OP à gauche, S, Z, Rs à droite */
function essaiUal(app, livre) {
  app.vider(); app.titre('Essaie l\'UAL');
  const boites = boitesCompletes(app.etat);
  const phrase = el('p', { class: 'temps-porte', 'aria-live': 'polite' });
  const dire = (toucher = true) => {
    const v = (id) => (app.plan.schema.pieces.find((p) => p.id === id).v || 0);
    const A = v('e-A'), B = v('e-B'), OP = v('e-OP'), L = (s) => app.plan.sim.lampe(`s-${s}`);
    phrase.textContent = `${A} ${OPS[OP]} ${B} → S = ${L('S')}${L('Z') ? ' · drapeau Z allumé (le résultat vaut 0)' : ''}${L('Rs') ? ' · retenue Rs = 1' : ''}`;
    if (!toucher) return;
    if (L('Z')) livre.signaler('zero');
    if (L('Rs') && OP === 0) { livre.signaler('deborde'); livre.reussir('ual-deborde'); }
  };
  planBoite(app, 'UAL', { boites, quand: (ev) => { if (ev === 'bascule') dire(); } });
  app.corps.append(phrase);
  app.plan.toutVoir();
  dire(false);
  app.essai = { regler(A, B, OP) { app.plan.basculer('e-A', A); app.plan.basculer('e-B', B); app.plan.basculer('e-OP', OP); } };
}

/** La calculatrice : l'accumulateur, avec des boutons qui règlent N, OP, P, E puis font un tic */
function calculatrice(app, livre) {
  app.vider(); app.titre('La calculatrice à accumulateur');
  const boites = boitesCompletes(app.etat);
  const journal = el('p', { class: 'temps-porte', 'aria-live': 'polite' });
  planBoite(app, 'ACU', { boites, horloge: true, hauteur: 'min(42vh, 380px)' });
  const plan = app.plan;
  const v = (id) => (plan.schema.pieces.find((p) => p.id === id).v || 0);
  const acc = () => plan.sim.lampe('s-ACC');
  let histoire = [];
  /** Un pas de calcul : on règle les leviers (horloge en bas), puis un tic (l'horloge monte : le registre prend sa photo) */
  function faire(P, OP) {
    plan.horloge(0);
    plan.basculer('e-P', P); plan.basculer('e-OP', OP); plan.basculer('e-E', 1);
    const avant = acc(), N = v('e-N');
    plan.horloge(1);
    plan.basculer('e-E', 0);
    histoire.push(P ? `on prend ${N}` : `${avant} ${OPS[OP]} ${N} = ${acc()}`);
    histoire = histoire.slice(-4);
    journal.textContent = `ACC : ${histoire.join(' ; ')}${plan.sim.lampe('s-Z') ? ' → Z allumé : ACC vaut 0 !' : ''}`;
    livre.signaler('calcul', { acc: acc() });
    if (plan.sim.lampe('s-Z') && histoire.length > 1) { livre.reussir('calculatrice'); livre.signaler('zero'); }
  }
  const bouton = (txt, P, OP, data) => el('button', { class: P ? 'principal' : 'petit', [`data-${data}`]: '1', onclick: () => faire(P, OP) }, txt);
  app.corps.append(el('div', { class: 'rangee' }, bouton('📥 Prendre N', 1, 0, 'prendre'), bouton('➕ N', 0, 0, 'plus'), bouton('➖ N', 0, 1, 'moins'), bouton('ET N', 0, 2, 'et'), bouton('OU N', 0, 3, 'ou')), journal);
  // à l'allumage, un registre peut contenir n'importe quoi : on le met à 0 sans rien dire
  plan.basculer('e-P', 1); plan.basculer('e-E', 1); plan.horloge(1); plan.horloge(0); plan.basculer('e-E', 0); plan.basculer('e-P', 0);
  plan.toutVoir();
  app.calculatrice = { faire, regler: (n) => plan.basculer('e-N', n), acc };
}

export default {
  titre: 'L\'UAL et l\'accumulateur',
  telephonePanneaux: PANNEAUX_CPU, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux (logique/telephone-cpu.js)
  sousTitre: 'le cœur qui calcule, et sa mémoire',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Choisir', titre: 'L\'aiguilleur d\'octets',
      texte: `<p>Tu sais additionner, soustraire, faire des ET et des OU. Un ordinateur fait souvent <b>tous ces calculs en même temps</b>, puis <b>choisit</b> le résultat qu'on lui a demandé. Pour choisir, il faut des aiguilleurs… pour des ${MOTS.octet}s.</p>
<p>Ton aiguilleur de bus marche sur 4 fils. Prends-en deux, comme pour le registre de 8 bits : les 4 petits fils d'un côté, les 4 grands de l'autre, et le même levier C pour les deux.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte AIGUILLEUR-8 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'mux8', { hauteur: 'min(58vh, 540px)' }); },
    },
    {
      chapitre: 'Choisir', titre: 'Le sélecteur à 4 voies',
      texte: `<p>Un aiguilleur choisit entre <b>2</b>. Il nous faut choisir entre <b>4</b> résultats. L'idée : un <b>tournoi</b>.</p>
<ul><li>premier match : A ou B ? deuxième match : C ou D ? (c'est le fil 1 de OP qui décide) ;</li><li>finale : le gagnant du premier match ou celui du deuxième ? (c'est le fil 2 de OP).</li></ul>
<p>OP est un ${MOTS.bus} de 2 fils : un numéro de 0 à 3. OP = 2 s'écrit 10 : fil 2 allumé, fil 1 éteint → le premier match donne A, le deuxième donne C, et la finale choisit… C !</p>
<p>Il y a 17 milliards de façons de régler les entrées : le juge en essaie 3 000.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte SÉLECTEUR est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'selecteur', { hauteur: 'min(60vh, 560px)' }); },
    },
    {
      chapitre: 'L\'UAL', titre: 'Défi : l\'UAL',
      texte: `<p>Voici le cœur qui calcule : l'${mot('UAL', 'Unité Arithmétique et Logique : la partie du processeur qui calcule. « Arithmétique » : les additions et soustractions. « Logique » : les ET, les OU…')} (unité arithmétique et logique). On lui donne deux nombres A et B, et un numéro d'opération OP :</p>
<table class="table-verite"><tr><th class="entree-table">OP</th><th class="attendu-table">S</th></tr><tr><td>0</td><td>A + B</td></tr><tr><td>1</td><td>A − B</td></tr><tr><td>2</td><td>A ET B</td></tr><tr><td>3</td><td>A OU B</td></tr></table>
<p>Elle a aussi deux ${mot('drapeaux', 'Des fils qui se lèvent (s\'allument) pour signaler quelque chose sur le dernier calcul, comme un drapeau qu\'on lève.')} :</p>
<ul><li><b>Z</b> (zéro) : s'allume quand le résultat vaut 0 ;</li><li><b>Rs</b> (retenue) : la retenue de l'addition (le résultat a débordé de 255) ou celle du soustracteur (A était au moins aussi grand que B). Pour ET et OU, Rs vaut 0.</li></ul>
<p>Ce sont tes boîtes qui font tout le travail. C'est le plus gros montage jusqu'ici : prends ton temps, et utilise « 🔍 Tout voir ».</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte UAL est prête : le cœur de calcul de ton futur processeur.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'ual', { hauteur: 'min(62vh, 580px)' }); },
    },
    {
      chapitre: 'L\'UAL', titre: 'Essaie l\'UAL',
      texte: `<p>Voici une UAL toute branchée (la tienne si tu l'as fabriquée, sinon celle de l'usine 🔒). Touche les chiffres de A, de B et de OP.</p>
<p>Essaie de faire lever les drapeaux :</p>
<div data-hypothese="ual-deborde"></div>
<div data-quand="hypothese-ual-deborde" class="cache"><ul><li>Z : trouve un calcul dont le résultat vaut 0 (par exemple 7 − 7, ou 12 ET 3) ;</li><li>Rs avec OP = 0 : une addition qui dépasse 255 (200 + 100 donne 44, et Rs = 1 : 300 = 256 + 44).</li></ul>
<button class="montre" data-action="deborder">Montre-moi</button></div>
<p data-quand="deborde" class="cache">✅ Le résultat a débordé : Rs s'allume, c'est le « 256 » qui ne tient pas sur 8 fils.</p>
<p data-quand="zero" class="cache">✅ Drapeau Z levé : le résultat vaut 0. Le processeur s'en servira pour décider (« si c'est zéro, saute plus loin »).</p>`,
      entree(app, livre) {
        essaiUal(app, livre);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'ual-deborde', question: 'A = 200, B = 100, OP = 0 (l\'addition). Quel nombre l\'UAL sort-elle sur S (8 fils) ?',
          rappel: ['S n\'a que 8 fils : de 0 à 255.', 'Ce qui dépasse sort par la retenue Rs, qui vaut 256 (comme la retenue du 16 dans l\'additionneur de 4 bits).'],
          nombre: { min: 0, max: 300, pas: 1, depart: 255 }, tolerance: 0,
          pourquoi: [{ v: 'retenue', t: '300 ne tient pas : 256 part dans la retenue', juste: true }, { v: 'bloque', t: 'Elle s\'arrête au plus grand : 255', retour: 'Un additionneur ne s\'arrête pas : comme le compteur qui fait le tour, il repart de 0 et la retenue garde le 256.' }],
          reponse: 44,
          comparer: (pari, vrai, { defaut }) => `${defaut} 200 + 100 = 300 = 256 + <b>44</b> : S montre 44, et la retenue Rs s'allume pour dire « il manque 256 ».`,
          reveler: () => { debloquer(); app.essai.regler(200, 100, 0); },
        });
      },
      actions: { deborder(app) { app.essai.regler(200, 100, 0); } },
    },
    {
      chapitre: 'L\'accumulateur', titre: 'Défi : l\'accumulateur',
      texte: `<p>L'UAL calcule, mais elle ne se souvient de rien. Il lui faut un ${MOTS.octet} de mémoire pour garder le résultat et continuer à calculer avec : un registre qu'on appelle l'<b>accumulateur</b> (ACC). L'UAL et son accumulateur ensemble, on peut l'appeler l'<b>ACU</b>.</p>
<p>C'est comme une calculatrice : l'écran garde le dernier résultat, et chaque touche « + 3 » calcule avec lui.</p>
<ul><li>au tic, si <b>E</b> (Écrire) vaut 1, ACC change : il prend N tel quel si <b>P</b> (Prendre) vaut 1, ou le résultat de « ACC (opération OP) N » sinon ;</li><li>si E vaut 0, ACC garde son nombre ;</li><li><b>Z</b> s'allume quand ACC vaut 0.</li></ul>
<p>Le juge joue une vingtaine de calculs à la file et compare ton ${MOTS.chronogramme} au sien.</p>
${modele('Les vrais processeurs gardent aussi les drapeaux dans un petit registre à eux. Ici, Z regarde directement ACC : c\'est plus simple et ça suffira pour notre processeur.')}
<p data-quand="reussi" class="cache">🎁 Ta boîte ACU est prête : l'étage du calcul est fini !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'acu', { hauteur: 'min(58vh, 540px)' }); },
    },
    {
      chapitre: 'L\'accumulateur', titre: 'La calculatrice',
      texte: `<p>Voici un accumulateur branché comme une calculatrice. Règle N (touche ses chiffres), puis touche un bouton : il règle P, OP et E, et fait un tic d'horloge.</p>
<div data-hypothese="acc-et"></div>
<div data-quand="hypothese-acc-et" class="cache"><p>Essaie : 📥 Prendre 5, puis ➕ 3 (ACC = 8), puis ➖ 8… Le drapeau Z s'allume !</p>
<button class="montre" data-action="calculer">Montre-moi</button></div>
<p data-quand="zero" class="cache">✅ ACC vaut 0 et Z s'allume. Remarque : une suite de boutons comme « Prendre 5, + 3, − 8 », c'est déjà presque un <b>programme</b>. Il manque une mémoire pour ranger la liste, et un chef qui lit les boutons un par un : ce sera l'étage de l'ordinateur (bientôt), dans ${LIENS.atelier}.</p>`,
      entree(app, livre) {
        calculatrice(app, livre);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'acc-et', question: 'On fait 📥 Prendre 12, puis « ET 10 ». Que vaut ACC ?',
          rappel: ['12 = 1100 et 10 = 1010 (fils 8, 4, 2, 1).', 'ET bit à bit : chaque fil du résultat vaut 1 seulement si ce fil vaut 1 dans les deux nombres (le pochoir de « ET, OU et décalage »).'],
          nombre: { min: 0, max: 30, pas: 1, depart: 10 }, tolerance: 0,
          pourquoi: [{ v: 'pochoir', t: 'Je garde seulement les fils allumés dans les deux', juste: true }, { v: 'plus', t: 'ET, c\'est comme plus : 12 + 10', retour: 'En français, « 12 et 10 » fait penser à une addition. Mais la porte ET compare les fils un par un : un fil reste à 1 seulement s\'il est à 1 des deux côtés.' }],
          reponse: 8,
          comparer: (pari, vrai, { defaut }) => `${defaut} 1100 ET 1010 = <b>1000</b> = 8 : seul le fil 8 est allumé des deux côtés.`,
          reveler: () => { debloquer(); const c = app.calculatrice; c.regler(12); c.faire(1, 0); c.regler(10); c.faire(0, 2); },
        });
      },
      actions: {
        calculer(app) {
          const c = app.calculatrice;
          c.regler(5); c.faire(1, 0); c.regler(3); c.faire(0, 0); c.regler(8); c.faire(0, 1);
        },
      },
    },
  ],
};
