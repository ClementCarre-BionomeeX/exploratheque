// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Programmer en octets » (planche « Comment pense un ordinateur », vague 4) : écrire un programme case par
// case dans la mémoire du processeur (en binaire ou en décimal, avec l'aide « mnémonique » : choisir CHARGER et la
// case 14 écrit 0001 1110), le faire tourner, et deux défis jugés avec plusieurs nombres de départ (emulateur.js,
// DEFIS). La programmation en blocs : « Programmer mon processeur » (vague 5).
import { el } from '../../../commun/outils.js';
import { appli, LIENS, modele, boitesCompletes } from '../logique/outils.js';
import { programme, DEFIS, jugerProgramme, compterProgramme } from '../logique/emulateur.js';
import { predictionJuge } from '../logique/prediction.js';
import { creerVueCPU } from '../logique/vue-cpu.js';
import { PANNEAUX_CPU, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** L'atelier : la mémoire à écrire et le processeur qui la joue. octets : le départ (sinon le programme gardé) */
function atelier(app, livre, { cle, depart, defi = null }) {
  app.vider(); app.titre(defi ? `Défi : ${DEFIS[defi].titre.toLowerCase()}` : 'Ton programme');
  const boites = boitesCompletes(app.etat);
  const garde = livre.lire(cle, null);
  const octets = Array.isArray(garde) && garde.length === 16 ? garde : depart;
  const resultat = el('div', { 'aria-live': 'polite' });
  if (defi) {
    const d = DEFIS[defi];
    // « Hypothèse d'abord » (19/12) : ✅ Vérifier ouvre la prédiction ; le juge passe quand elle est verrouillée
    const zonePrediction = el('div');
    app.corps.append(el('div', { class: 'q-sci consigne-logique', html: `<b>🎯 ${d.titre}</b> — ${d.consigne} <small>(le juge essaie d'autres nombres dans ${d.cases.map((k) => `la case ${k}`).join(' et ')})</small>` }),
      el('div', { class: 'rangee' }, el('button', { class: 'principal', 'data-juger': '1', onclick: () => app.prediction.ouvrir() }, '✅ Vérifier mon programme'),
        el('button', { class: 'petit', 'data-effacer': '1', onclick: () => { app.cpu.charger(depart); livre.garder(cle, depart); resultat.replaceChildren(); } }, '🧽 Tout effacer')), zonePrediction, resultat);
    app.prediction = predictionJuge({
      livre, id: `juge-octets-${defi}`, zone: zonePrediction, quoi: 'programme',
      mesure: () => ({ total: d.essais.length, unite: 'essais',
        question: `Avant le juge : il fait tourner ton programme avec <b>${d.essais.length}</b> jeux de nombres de départ. Avec combien va-t-il afficher ce qu'il faut, puis s'arrêter ?`,
        rappel: [`Les nombres du juge : ${d.essais.map((e) => Object.entries(e).map(([k, v]) => `case ${k} = ${v}`).join(', ')).join(' ; ')}.`, 'Suis tes octets case par case avec ces nombres : que vaut ACC après chaque instruction ? qu\'est-ce qui s\'affiche ?'] }),
      juger: () => ({ ...compterProgramme(defi, app.cpu.octets), ok: juger().ok }),
    });
  }
  app.cpu = creerVueCPU(app.corps, { boites, octets, chrono: false, memoireDabord: true, quand: (ev, e) => {
    if (ev === 'case') livre.garder(cle, app.cpu.octets);
    if (ev === 'arret') livre.signaler('arret', e);
  } });
  function juger() {
    const r = jugerProgramme(defi, app.cpu.octets);
    resultat.innerHTML = `<div class="bulle-logique ${r.ok ? 'bon' : 'erreur'}">${r.ok ? '🎉 ' : '🤔 '}${r.phrase}${r.ok ? ' Touche ⏯ Jouer pour le voir tourner sur le processeur.' : ''}</div>`;
    if (r.ok) { livre.reussir(`defi-${defi}`); livre.signaler('reussi', { defi }); }
    return r;
  }
  app.programme = { juger, parier: (v, r) => app.prediction.parier(v, r), charger(o) { app.cpu.charger(o); livre.garder(cle, app.cpu.octets); } };
}

const vide = (nombres = {}) => { const m = new Array(16).fill(0); for (const [k, v] of Object.entries(nombres)) m[+k] = v; return m; };

export default {
  titre: 'Programmer en octets',
  telephonePanneaux: PANNEAUX_CPU, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux (logique/telephone-cpu.js)
  sousTitre: 'écrire un programme case par case',
  appliLarge: true,
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Écrire', titre: 'Écrire dans la mémoire',
      texte: `<p>Programmer notre processeur, c'est <b>écrire des octets dans sa mémoire</b>. Touche une case du tableau : une petite fenêtre s'ouvre.</p>
<ul><li>choisis l'<b>instruction</b> (CHARGER…) et la <b>case</b> dont elle parle : l'octet s'écrit tout seul (c'est la « mnémonique » : un nom facile à retenir à la place de 0001 1110) ;</li><li>ou bien écris un <b>nombre</b> (de 0 à 255), pour les cases de nombres ;</li><li>ou touche les 8 fils un par un, comme un vrai programmeur des années 1950 !</li></ul>
<p>« 🔟 Voir en décimal » montre les octets comme des nombres ordinaires. Puis « ⏯ Jouer » fait tourner ton programme.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
${modele('Les premiers ordinateurs se programmaient vraiment comme ça : des interrupteurs à basculer, un octet après l\'autre. Les mnémoniques (le « langage d\'assemblage ») sont venues ensuite pour aller plus vite.')}
<p data-quand="arret" class="cache">⏹️ Ton programme est allé jusqu'à un STOP.</p>`,
      entree(app, livre) { atelier(app, livre, { cle: 'programme-libre', depart: programme('addition').octets }); },
      actions: { montrer(app) { app.programme.charger(programme('addition').octets); app.cpu.memoire.choisir(0); } },
    },
    {
      chapitre: 'Défis', titre: 'Défi : la somme',
      texte: `<p>Les cases 14 et 15 contiennent deux nombres. Écris un programme qui <b>affiche leur somme</b>, puis s'arrête.</p>
<p>Il te faut 4 instructions : prendre le premier nombre, ajouter le second, afficher, arrêter.</p>
<p>Le juge change les nombres des cases 14 et 15 (même 200 + 55 : ça dépasse 255, et alors ?) : ton programme doit marcher avec tous.</p>
<p data-quand="reussi" class="cache">🎉 Bravo : un vrai programme, écrit en octets !</p>`,
      entree(app, livre) { atelier(app, livre, { cle: 'defi-somme', depart: vide(DEFIS.somme.depart), defi: 'somme' }); },
    },
    {
      chapitre: 'Défis', titre: 'Défi : le compte à rebours',
      texte: `<p>Écris un programme qui affiche le nombre de la case 15, puis compte <b>à rebours jusqu'à 0</b> (5, 4, 3, 2, 1, 0), puis s'arrête.</p>
<ul><li>il te faudra une <b>boucle</b> (SAUTER revient en arrière) ;</li><li>et une façon d'en <b>sortir</b> : SAUTER SI ZÉRO ;</li><li>pour enlever 1, il faut un 1 rangé quelque part dans la mémoire (une case de nombres à toi).</li></ul>
<p>Le juge essaie 5, 3, 1, 0 et 9 dans la case 15. Avec 0, ton programme doit afficher juste 0.</p>
<p data-quand="reussi" class="cache">🎉 Une boucle qui sait s'arrêter : le cœur de tous les programmes.</p>`,
      entree(app, livre) { atelier(app, livre, { cle: 'defi-rebours', depart: vide(DEFIS.rebours.depart), defi: 'rebours' }); },
    },
    {
      chapitre: 'Et après ?', titre: 'Et maintenant : des blocs',
      texte: `<p>Écrire en octets, c'est long et on se trompe vite. C'est pour ça qu'on a inventé des <b>langages</b> plus faciles, qu'un programme (l'« assembleur », puis le « compilateur ») traduit en octets.</p>
<p>Suite de l'aventure : ${LIENS.livre('programmer-processeur', 'Programmer mon processeur')}, pour programmer ton processeur avec des <b>blocs</b> traduits en octets sous tes yeux, avec des défis (compter, additionner une liste, multiplier…), des LED, un afficheur et un petit écran. Puis ${LIENS.livre('du-bloc-au-binaire', 'Du bloc au binaire')} explique la traduction.</p>
<p>Et toujours : ${LIENS.livre('processeur', 'Le processeur')} pour le revoir tourner tic par tic, et ${LIENS.atelier}.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Tes défis');
        app.corps.append(el('div', { class: 'mes-boites', html: ['somme', 'rebours'].map((id) => [id, DEFIS[id]]).map(([id, d]) => `<div>${`defi-${id}` in livre.reussites() ? '✔️' : '🎯'} <b>${d.titre}</b><br><small>${d.consigne}</small></div>`).join('') }));
      },
    },
  ],
};
