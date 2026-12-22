// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre-pont « Une porte NON avec un transistor » : le transistor comme interrupteur commandé, la porte NON,
// sa table de vérité, la « mise en boîte » ; puis deux transistors à la file (NON-ET) et côte à côte (NON-OU).
// Chaque montage essayé jusqu'au bout débloque la porte dans l'atelier (niveaux t-non, t-et, t-ou).
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, modele, mot } from '../logique/outils.js';
import { creerTransistors } from '../logique/transistor.js';
import { symbolePorte } from '../logique/dessins.js';
import { niveau } from '../logique/niveaux.js';
import { reussirDans, sauver, reussi } from '../logique/bibliotheque.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant, compte } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Une table qui se remplit toute seule quand on essaie les combinaisons */
function tableQuiSeRemplit(noms, sortie) {
  const vues = new Map();
  const t = el('table', { class: 'table-verite' });
  const combis = noms.length === 1 ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  function dessiner() {
    t.innerHTML = `<tr>${noms.map((x) => `<th class="entree-table">${x}</th>`).join('')}<th class="attendu-table">${sortie}</th></tr>`
      + combis.map((c) => { const k = c.join(''); return `<tr class="${vues.has(k) ? 'bon' : ''}">${c.map((x) => `<td>${x}</td>`).join('')}<td>${vues.has(k) ? vues.get(k) : '?'}</td></tr>`; }).join('');
  }
  dessiner();
  return { t, noter(vals, s) { vues.set(noms.map((x) => vals[x]).join(''), s); dessiner(); return vues.size === combis.length; }, get complet() { return vues.size === combis.length; } };
}

/** Monte un circuit à transistors + sa table ; quand la table est pleine, le niveau est réussi (la porte est débloquée) */
function essai(app, livre, { titre, montage, noms, sortie, idNiveau, signal, hyp }) {
  app.vider(); app.titre(titre);
  const tab = tableQuiSeRemplit(noms, sortie);
  app.transistors = creerTransistors(app.corps, { montage, quand: (ev, d) => {
    const complet = tab.noter(d, d.S);
    livre.signaler('bascule', d);
    if (complet && idNiveau) {
      const n = niveau(idNiveau);
      const nouveau = !reussi(app.etat, idNiveau);
      reussirDans(app.etat, n); sauver(app.etat); livre.reussir(idNiveau);
      if (nouveau) livre.dire(`🎁 Table complète ! La porte <b>${n.titre.split(' avec')[0]}</b> est débloquée dans ${LIENS.atelier}.`, 'bon');
      livre.signaler(signal || 'complet');
    }
  } });
  const consigne = el('div', { class: 'q-sci' }, 'Touche les interrupteurs A', noms.length > 1 ? ' et B' : '', ' : la table se remplit toute seule.');
  app.corps.append(consigne, tab.t);
  tab.noter(app.transistors.valeurs, app.transistors.sortie);
  // « Hypothèse d'abord » (19/12) : le circuit et sa table restent flous tant que l'hypothèse n'est pas verrouillée
  if (hyp) {
    const debloquer = bloquerAvant(app.transistors.boite, consigne, tab.t);
    placerHypothese(livre, { ...hyp, reveler: (v, x) => { debloquer(); if (hyp.reveler) return hyp.reveler(v, x); return undefined; } });
  }
  return tab;
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Une porte NON avec un transistor',
  sousTitre: 'l\'interrupteur que l\'électricité commande',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le transistor', titre: 'D\'abord, le transistor tout seul',
      texte: `<p>Dans ${LIENS.circuits}, c'est <b>ton doigt</b> qui ferme les interrupteurs. Un ordinateur, lui, n'a pas de doigts : il lui faut des interrupteurs que <b>l'électricité elle-même</b> ouvre et ferme.</p>
<p>C'est le ${MOTS.transistor}. Il a trois pattes :</p>
<ul><li>deux pattes où le courant <b>peut</b> passer (en haut et en bas) ;</li>
<li>une patte de <b>commande</b> (à gauche) : quand un petit courant y arrive, le passage s'ouvre.</li></ul>
<p>Dans l'appli, la LED est à la file avec le transistor. Ce n'est <b>pas encore une porte NON</b> : d'abord, on regarde le transistor tout seul. Touche l'interrupteur <b>A</b> : c'est lui qui envoie (ou pas) le petit courant de commande.</p>
<p>Sur le chemin de commande, il y a une petite ${mot('résistance', 'Une pièce qui freine le courant.')} : elle protège le transistor (sans elle, trop de courant entrerait par sa patte de commande).</p>
<button class="montre" data-action="allumer">Montre-moi</button>
<p data-quand="bascule" class="cache">Quand A vaut <b>1</b>, deux chemins jaunes font le tour, chacun du <b>+</b> de la pile jusqu'à son <b>−</b> : le petit courant de commande (en pointillés : interrupteur, résistance, transistor) et le gros courant (résistance, LED, transistor). La LED s'allume. Quand A vaut <b>0</b>, le transistor bloque : plus rien ne passe. Un interrupteur commandé, sans aucune pièce qui bouge !</p>
<p>Pourquoi il fait ça (le silicium, les « trous » et les électrons) est raconté dans ${LIENS.semi}. Ici, on s'en sert comme d'un interrupteur.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Le transistor commande la LED');
        app.transistors = creerTransistors(app.corps, { montage: 'oui', quand: (ev, d) => livre.signaler('bascule', d) });
        app.corps.append(el('div', { class: 'q-sci', html: 'Les traits <b>jaunes</b> montrent par où passe le courant : toujours une boucle, du + de la pile à son −. Les pointillés : le petit courant de commande.' }));
      },
      actions: { allumer(app) { app.transistors.basculer('A'); } },
    },
    {
      chapitre: 'Le transistor', titre: '0 et 1',
      texte: `<p>Dans un ordinateur, on ne parle plus de « courant » ou de « pas de courant », on dit <b>1</b> et <b>0</b> :</p>
<ul><li><b>1</b> = le fil est « allumé » (il pousse fort, comme le + de la pile) ;</li>
<li><b>0</b> = le fil est « éteint » (il ne pousse pas, comme le −).</li></ul>
<p>Un 0 ou un 1, c'est un ${MOTS.bit}. Tout ce que fait un ordinateur (les jeux, les vidéos, les calculs) est fait avec des milliards de bits qui passent de 0 à 1.</p>
<p>Le transistor de la page d'avant fait une chose très simple : <b>la LED recopie A</b>. A = 0 → LED à 0. A = 1 → LED à 1. Pas très utile… Mais on peut le brancher autrement, et là ça devient malin.</p>
${modele(`Ici, le transistor est un interrupteur <b>parfait</b> : tout ouvert ou tout fermé. Un vrai transistor peut aussi laisser passer « un peu » (c'est ce qui sert dans les amplificateurs). Les ordinateurs l'utilisent seulement en tout-ou-rien, comme ici.`)}`,
      entree(app, livre) {
        app.vider(); app.titre('A = 1 : la LED s\'allume');
        app.transistors = creerTransistors(app.corps, { montage: 'oui', quand: (ev, d) => livre.signaler('bascule', d) });
        app.transistors.regler(1);
      },
    },
    {
      chapitre: 'La porte NON', titre: 'Le monde à l\'envers',
      texte: `<p>Nouveau branchement : la LED n'est plus à la file avec le transistor, elle est <b>à côté</b>. Le courant arrive par la résistance en haut jusqu'au point <b>S</b>, puis il a deux chemins vers le − : la LED, ou le transistor.</p>
<div data-hypothese="non-led"></div>
<div data-quand="hypothese-non-led" class="cache"><button class="montre" data-action="essayer">Montre-moi</button></div>
<div data-quand="bascule" class="cache"><p>Quand le transistor laisse passer, le courant prend ce <b>raccourci</b> facile vers le − : il ne reste plus rien pour la LED, elle s'éteint. Quand le transistor bloque, le courant n'a plus que la LED : elle s'allume.</p>
<p>La LED fait <b>toujours le contraire</b> de A. On vient de fabriquer une ${MOTS.porte} : la porte <b>NON</b>.</p></div>
<p>Remplis toute la table (les deux façons de régler A) : la porte NON sera débloquée dans l'atelier.</p>`,
      entree(app, livre) {
        essai(app, livre, { titre: 'La porte NON, avec un seul transistor', montage: 'non', noms: ['A'], sortie: 'S', idNiveau: 't-non', hyp: {
          id: 'non-led', question: 'Quand A vaut 1 (le transistor laisse passer), la LED s\'allume-t-elle ?',
          rappel: ['Le courant arrive en S par la résistance du haut, puis il a <b>deux chemins</b> vers le − : la LED, ou le transistor.', 'Le courant prend toujours le chemin le plus facile : un transistor qui laisse passer, c\'est un fil.'],
          choix: [{ v: 'allumee', t: 'Elle s\'allume', icone: '💡' }, { v: 'eteinte', t: 'Elle s\'éteint', icone: '⚫' }],
          pourquoi: [
            { v: 'raccourci', t: 'Le transistor fait un raccourci : le courant ne passe plus par la LED', juste: true },
            { v: 'commande', t: 'A envoie du courant, donc la LED reçoit du courant', retour: 'A commande le transistor, pas la LED : le courant de A ne fait qu\'ouvrir le passage du transistor. Et ce passage est un raccourci qui évite la LED.' },
          ],
          reponse: 'eteinte', motResultat: 'Ce qui se passe',
          reveler: () => { if (!app.transistors.valeurs.A) app.transistors.basculer('A'); },
        } });
      },
      actions: { essayer(app) { app.transistors.basculer('A'); } },
    },
    {
      chapitre: 'La porte NON', titre: 'La table de vérité',
      texte: `<p>Une ${MOTS.table} donne la sortie pour <b>toutes</b> les façons de régler les entrées. Pour NON, il n'y a que deux lignes :</p>
<table class="table-verite"><tr><th class="entree-table">A</th><th class="attendu-table">S = NON A</th></tr><tr><td>0</td><td>1</td></tr><tr><td>1</td><td>0</td></tr></table>
<p>Comment la lire : <b>une ligne = un essai</b>. À gauche, comment on a réglé l'entrée ; à droite, ce que fait la sortie. Première ligne : « si A vaut 0, alors S vaut 1 ».</p>
<p>Une porte, c'est une règle qui ne change jamais : la même entrée donne <b>toujours</b> la même sortie. C'est pour ça qu'un ordinateur ne se trompe pas dans ses calculs.</p>`,
      entree(app, livre) { essai(app, livre, { titre: 'Remplis la table de NON', montage: 'non', noms: ['A'], sortie: 'S', idNiveau: 't-non' }); },
    },
    {
      chapitre: 'Mise en boîte', titre: 'On ferme la boîte',
      texte: `<p>Dessiner la pile, la résistance et le transistor à chaque fois, ce serait long. Alors on <b>ferme la boîte</b> : on cache l'intérieur, et on ne garde que ce qui compte, <b>une entrée A, une sortie S, et la règle</b> (S fait le contraire de A).</p>
<p>La boîte a son petit dessin : un triangle avec un rond au bout. Le rond veut dire « et on retourne tout ».</p>
<div class="symboles-logique">${symbolePorte('non', { taille: 150 })}</div>
<p>C'est l'idée la plus importante de tout l'ordinateur : <b>on fabrique une pièce, on vérifie qu'elle marche, on ferme la boîte, et on s'en sert pour fabriquer plus gros</b>, sans plus penser à ce qu'il y a dedans. Dans l'atelier, on peut toujours rouvrir une boîte (🔍) pour regarder dedans… jusqu'aux transistors.</p>
<button class="montre" data-action="ouvrir">Montre-moi</button>`,
      entree(app, livre) {
        app.vider(); app.titre('La boîte NON, et ce qu\'il y a dedans');
        app.corps.append(el('div', { class: 'symboles-logique', html: symbolePorte('non', { taille: 220 }) }));
        app.corps.append(el('div', { class: 'q-sci', html: 'Dedans (touche A pour essayer) :' }));
        app.transistors = creerTransistors(app.corps, { montage: 'non', quand: (ev, d) => livre.signaler('bascule', d) });
      },
      actions: { ouvrir(app) { app.transistors.basculer('A'); } },
    },
    {
      chapitre: 'Deux transistors', titre: 'À la file : NON-ET',
      texte: `<p>Mettons <b>deux</b> transistors l'un au-dessous de l'autre, à la file. Comme pour la porte NON, la LED est à côté : quand le courant trouve un raccourci vers le −, elle s'éteint.</p>
<div data-hypothese="nonet-file"></div>
<div data-quand="hypothese-nonet-file" class="cache">
<p>Le raccourci vers le − ne marche que si le courant traverse les <b>deux</b> : il faut A = 1 <b>et</b> B = 1. Alors la LED s'éteint seulement quand A <b>et</b> B valent 1 ; le reste du temps (3 réglages sur 4), elle est allumée. C'est la porte <b>NON-ET</b> (« ET, puis on retourne tout »).</p>
<p>Regarde quand <b>seul A</b> vaut 1 : T1 est prêt à laisser passer, mais T2 bloque juste en dessous. Aucun chemin vers le − : rien ne passe dans T1, pas même le petit courant de A.</p>
<button class="montre" data-action="deux">Montre-moi</button>
<div class="symboles-logique">${symbolePorte('nonet', { taille: 140 })}${symbolePorte('et', { taille: 140 })}</div>
</div>
<p>Et la porte <b>ET</b> (S = 1 seulement si A <b>et</b> B valent 1) ? C'est un NON-ET suivi d'un NON qui re-retourne tout : trois transistors.</p>
<p data-quand="complet-et" class="cache">🎁 Les portes NON-ET et ET sont débloquées dans l'atelier.</p>`,
      entree(app, livre) {
        essai(app, livre, { titre: 'Deux transistors à la file', montage: 'nonet', noms: ['A', 'B'], sortie: 'S', idNiveau: 't-et', signal: 'complet-et', hyp: {
          id: 'nonet-file', question: 'A et B peuvent valoir 0 ou 1 : 4 réglages en tout. Dans combien de ces réglages la LED reste-t-elle <b>allumée</b> ?',
          rappel: ['Un transistor laisse passer quand sa commande vaut 1.', 'À la file, le courant doit traverser T1 <b>puis</b> T2 pour atteindre le −.', 'Un raccourci vers le − éteint la LED (comme dans la porte NON).'],
          nombre: { min: 0, max: 4, pas: 1, depart: 2, ...compte('réglages') }, tolerance: 0,
          pourquoi: [
            { v: 'deux', t: 'Il faut les deux transistors ouverts pour faire le raccourci', juste: true },
            { v: 'un', t: 'Un seul transistor ouvert suffit pour le raccourci', retour: 'Côte à côte, oui (c\'est la page suivante). À la file, un transistor fermé bloque le chemin, même si l\'autre est ouvert.' },
          ],
          reponse: 3,
          comparer: (pari, vrai, { defaut }) => `${defaut} La LED ne s'éteint que dans un seul réglage : A = 1 <b>et</b> B = 1.`,
          reveler: () => { app.transistors.regler(1, 1); },
        } });
      },
      actions: { deux(app) { app.transistors.regler(1, 1); } },
    },
    {
      chapitre: 'Deux transistors', titre: 'Côte à côte : NON-OU',
      texte: `<p>Maintenant les deux transistors sont <b>côte à côte</b> : deux raccourcis possibles vers le −.</p>
<div data-hypothese="nonou-cote"></div>
<div data-quand="hypothese-nonou-cote" class="cache">
<p>Il suffit que <b>l'un ou l'autre</b> laisse passer pour éteindre la LED. Elle ne s'allume que si A <b>et</b> B valent 0 tous les deux. C'est la porte <b>NON-OU</b> (« OU, puis on retourne tout »). Suivie d'un NON, elle donne la porte <b>OU</b> : S = 1 si A <b>ou</b> B (ou les deux) valent 1.</p>
<button class="montre" data-action="un">Montre-moi</button>
<div class="symboles-logique">${symbolePorte('nonou', { taille: 140 })}${symbolePorte('ou', { taille: 140 })}</div>
</div>
<p data-quand="complet-ou" class="cache">🎁 Les portes NON-OU et OU sont débloquées dans l'atelier.</p>`,
      entree(app, livre) {
        essai(app, livre, { titre: 'Deux transistors côte à côte', montage: 'nonou', noms: ['A', 'B'], sortie: 'S', idNiveau: 't-ou', signal: 'complet-ou', hyp: {
          id: 'nonou-cote', question: 'Sur les 4 réglages de A et B, dans combien la LED reste-t-elle <b>allumée</b> ?',
          rappel: ['Un transistor laisse passer quand sa commande vaut 1.', 'Côte à côte, chaque transistor est un raccourci vers le − à lui tout seul.', 'Un raccourci vers le − éteint la LED. À la file (page d\'avant), elle restait allumée dans 3 réglages sur 4.'],
          nombre: { min: 0, max: 4, pas: 1, depart: 2, ...compte('réglages') }, tolerance: 0,
          pourquoi: [
            { v: 'un', t: 'Un seul transistor ouvert suffit pour faire le raccourci', juste: true },
            { v: 'pareil', t: 'Comme à la file : il faut les deux', retour: 'À la file, le courant devait traverser les deux. Côte à côte, il a deux chemins : un seul ouvert suffit.' },
          ],
          reponse: 1,
          comparer: (pari, vrai, { defaut }) => `${defaut} La LED ne reste allumée que quand A = 0 <b>et</b> B = 0 : aucun raccourci.`,
          reveler: () => { app.transistors.regler(1, 0); },
        } });
      },
      actions: { un(app) { app.transistors.regler(1, 0); } },
    },
    {
      chapitre: 'Et après ?', titre: 'Des milliards de petites portes',
      texte: `<p>Tu as vu les trois idées qui fabriquent un ordinateur :</p>
<ol><li>le ${MOTS.transistor}, un interrupteur commandé par l'électricité ;</li>
<li>quelques transistors font une <b>porte</b> qui obéit à une règle (NON, NON-ET, NON-OU…) ;</li>
<li>on <b>ferme la boîte</b>, et on s'en sert pour construire plus gros.</li></ol>
<p>Une puce de téléphone contient des <b>milliards</b> de transistors, tous rangés en portes, rangées en boîtes, rangées en boîtes plus grosses…</p>
<p>La suite : ${LIENS.livre('portes-logiques', 'Les portes logiques')}, puis l'atelier qui grandit, ${LIENS.atelier}, où chaque montage réussi devient une boîte pour le suivant.</p>`,
      entree(app) {
        app.vider(); app.titre('Du transistor à la boîte');
        app.corps.append(el('div', { class: 'symboles-logique', html: ['non', 'nonet', 'nonou', 'et', 'ou'].map((t) => symbolePorte(t, { taille: 130 })).join('') }));
        app.corps.append(el('p', { class: 'q-sci', html: `Ce que tu as débloqué : ${['t-non', 't-et', 't-ou'].map((id) => `${reussi(app.etat, id) ? '✔️' : '⬜'} ${niveau(id).titre}`).join(' · ')}` }));
        void mot;
      },
    },
  ],
};
