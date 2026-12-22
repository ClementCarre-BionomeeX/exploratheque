// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « L'additionneur » (planche « Comment pense un ordinateur », vague 2) : une colonne de l'addition posée avec
// des portes (demi-additionneur, additionneur complet), puis 4 colonnes à la file (additionneur de 4 bits), la
// retenue qui voyage de colonne en colonne (au ralenti), et l'additionneur de 8 bits.
// Niveaux demi-add, add-complet, add4, add8.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, boitesCompletes, mot } from '../logique/outils.js';
import { creerPlan } from '../logique/plan.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant, compte } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Une table de vérité écrite (pour le texte) */
const table = (tete, lignes) => `<table class="table-verite"><tr>${tete.map((t, k) => `<th class="${k < tete.length - 2 ? 'entree-table' : 'attendu-table'}">${t}</th>`).join('')}</tr>${lignes.map((l) => `<tr>${l.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;

/** 4 additionneurs complets à la file, au ralenti : on voit la retenue passer d'une colonne à l'autre */
function retenueQuiVoyage(app, livre) {
  app.vider(); app.titre('La retenue qui voyage');
  const pieces = [], fils = [];
  const H = 160;
  for (let k = 0; k < 4; k++) {
    const v = 2 ** k, y = 20 + k * H;
    pieces.push({ id: `a${k}`, type: 'interrupteur', nom: `A${v}`, x: 20, y, fixe: true }, { id: `b${k}`, type: 'interrupteur', nom: `B${v}`, x: 20, y: y + 64, fixe: true },
      { id: `p${k}`, type: 'boite', boite: 'ADD-1', x: 200, y, fixe: true }, { id: `s${k}`, type: 'lampe', nom: `S${v}`, x: 420, y: y + 30, fixe: true });
    fils.push({ de: [`a${k}`, 'S'], vers: [`p${k}`, 'A'] }, { de: [`b${k}`, 'S'], vers: [`p${k}`, 'B'] }, { de: [`p${k}`, 'S'], vers: [`s${k}`, 'A'] });
    if (k) fils.push({ de: [`p${k - 1}`, 'Rs'], vers: [`p${k}`, 'Re'] });
  }
  pieces.push({ id: 'r', type: 'lampe', nom: 'R16', x: 420, y: 20 + 3 * H + 100, fixe: true });
  fils.push({ de: ['p3', 'Rs'], vers: ['r', 'A'] });
  const compteur = el('p', { class: 'temps-porte', 'aria-live': 'polite' }, '⏱️ Touche un interrupteur : le calcul se fera au ralenti.');
  const plan = creerPlan(app.corps, {
    schema: { pieces, fils }, boites: boitesCompletes(app.etat), lectureSeule: true, hauteur: 'min(56vh, 520px)', ralenti: 450,
    quand: (ev, d) => {
      if (ev === 'pas') compteur.textContent = `⏱️ Temps de porte n° ${d.k}…`;
      if (ev === 'calme') {
        if (app.attenteCalme) { const f = app.attenteCalme; app.attenteCalme = null; f(d.pas); }
        const lire = (p) => plan.sim.lampe(p);
        const somme = [0, 1, 2, 3].reduce((s, k) => s + (lire(`s${k}`) << k), 0) + 16 * lire('r');
        compteur.textContent = `✅ Calme après ${d.pas} temps de porte. Résultat : ${somme}.`;
        if (d.pas >= 4) { livre.reussir('retenue-voyage'); livre.signaler('voyage', d); }
      }
    },
  });
  app.plan = plan;
  app.corps.append(compteur);
  plan.toutVoir();
}

/** 7 + 1 au ralenti : A = 0111, B = 0000 réglés sans bruit, puis B1 s'allume */
function septPlusUn(plan) {
  for (const [id, v] of [['a0', 1], ['a1', 1], ['a2', 1], ['a3', 0], ['b1', 0], ['b2', 0], ['b3', 0], ['b0', 0]]) { const p = plan.schema.pieces.find((x) => x.id === id); p.v = v; plan.sim.regler(id, v); }
  plan.sim.stabiliser();
  plan.basculer('b0', 1);
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'L\'additionneur',
  sousTitre: 'des portes qui savent faire une addition posée',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Une colonne', titre: 'Le demi-additionneur',
      texte: `<p>Dans ${LIENS.livre('binaire', 'Compter en binaire')}, on a posé des additions. Commençons par la colonne la plus simple : additionner <b>deux</b> chiffres A et B.</p>
${table(['A', 'B', 'S', 'Rs'], [[0, 0, 0, 0], [0, 1, 1, 0], [1, 0, 1, 0], [1, 1, 0, 1]])}
<p><b>S</b> est le chiffre qu'on écrit, <b>Rs</b> la retenue qui sort (1 + 1 = 10 : on écrit 0, on retient 1).</p>
<p>Regarde bien chaque colonne de la table toute seule : tu connais déjà ces deux portes !</p>
<p>On l'appelle « demi » parce qu'il ne sait pas recevoir de retenue : il lui manque une entrée.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte DEMI-ADD est prête. Un OU exclusif pour le chiffre, un ET pour la retenue : additionner, c'est de la logique !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'demi-add'); },
    },
    {
      chapitre: 'Une colonne', titre: 'L\'additionneur complet',
      texte: `<p>Dans une vraie addition posée, chaque colonne (sauf la première) reçoit aussi la <b>retenue</b> de sa voisine de droite. Il faut additionner <b>trois</b> chiffres : A, B et <b>Re</b> (la retenue qui entre).</p>
${table(['A', 'B', 'Re', 'S', 'Rs'], [[0, 0, 0, 0, 0], [0, 0, 1, 1, 0], [0, 1, 0, 1, 0], [0, 1, 1, 0, 1], [1, 0, 0, 1, 0], [1, 0, 1, 0, 1], [1, 1, 0, 0, 1], [1, 1, 1, 1, 1]])}
<p>Le résultat va de 0 (rien d'allumé) à 3 (tout allumé), donc il tient sur deux chiffres : Rs (qui vaut 2) et S (qui vaut 1). Par exemple 1 + 1 + 1 = 3 = <b>11</b> en binaire.</p>
<p>Tu as deux demi-additionneurs dans ta réserve. Comment additionner trois chiffres avec des additionneurs de deux chiffres ?</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte ADD-1 est prête : une colonne complète de l'addition posée.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'add-complet'); },
    },
    {
      chapitre: 'Des nombres', titre: 'L\'additionneur de 4 bits',
      texte: `<p>Une colonne, c'est un ADD-1. Pour additionner deux nombres de 4 ${MOTS.bit}s, on met <b>4 colonnes à la file</b>, comme dans l'addition posée :</p>
<ul><li>la colonne des 1 reçoit la retenue Re de la boîte (souvent 0) ;</li><li>chaque colonne passe sa retenue à la colonne d'à côté ;</li><li>la dernière retenue sort en <b>Rs</b> : elle vaut 16.</li></ul>
<p>A, B et S sont des ${MOTS.bus}s de 4 fils : les pièces « séparer » et « regrouper » ouvrent et ferment les bus.</p>
<p>Le juge essaie les <b>512</b> additions possibles (16 × 16 × 2, avec et sans retenue qui entre).</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte ADD-4 est prête. Page suivante : on regarde la retenue voyager, au ralenti.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'add4', { hauteur: 'min(56vh, 520px)' }); },
    },
    {
      chapitre: 'Des nombres', titre: 'La retenue qui voyage',
      texte: `<p>Voici un additionneur de 4 bits fait de 4 ADD-1 (les tiens si tu les as fabriqués, sinon ceux de l'usine 🔒), rangés de haut en bas : la colonne des 1 en haut, celle des 8 en bas. On le fait marcher <b>au ralenti</b> : un ${mot('temps de porte', 'Le petit moment qu\'il faut à une porte pour voir que ses entrées ont changé et changer sa sortie. Dans une vraie puce, c\'est très, très court.')} toutes les demi-secondes.</p>
<p>Exemple : 7 + 1. A vaut 7 (A1, A2, A4 allumés : 7 = 4 + 2 + 1), puis on allume B1.</p>
<div data-hypothese="temps-7-plus-1"></div>
<div data-quand="hypothese-temps-7-plus-1" class="cache"><p>La colonne des 1 fait 1 + 1 = 10 : elle retient… la colonne des 2 aussi… la retenue <b>descend</b> de colonne en colonne, et il faut attendre qu'elle arrive au bout pour lire le résultat (8).</p>
<p>Plus le nombre a de fils, plus la retenue met de temps à traverser. On dit que la retenue <b>se propage</b> (en anglais : <i>ripple carry</i>, la retenue « en vaguelette »).</p></div>
${modele('Ici, chaque ADD-1 répond en un seul temps de porte (c\'est une « boîte rapide », sa table est calculée une fois). Dedans, il y a plusieurs portes, donc dans une vraie puce la retenue est encore plus lente. Les vrais processeurs utilisent une ruse, la « retenue anticipée » : des portes en plus devinent les retenues à l\'avance, sans attendre.')}
<div data-quand="hypothese-temps-7-plus-1" class="cache"><button class="montre" data-action="septPlusUn">Montre-moi</button></div>
<p data-quand="voyage" class="cache">✅ Tu as vu la retenue voyager : il a fallu plusieurs temps de porte avant que tout soit calme.</p>`,
      entree(app, livre) {
        retenueQuiVoyage(app, livre);
        const debloquer = bloquerAvant(app.plan.boite);
        placerHypothese(livre, {
          id: 'temps-7-plus-1', question: 'A vaut 7, B vaut 0 ; on allume B1 (7 + 1). Combien de <b>temps de porte</b> avant que tout soit calme ?',
          rappel: ['Chaque ADD-1 répond en <b>un</b> temps de porte quand une de ses entrées change.', 'La retenue d\'une colonne entre dans la colonne d\'en dessous (des 1 vers les 8).', '7 + 1 : 0111 + 0001.'],
          nombre: { min: 1, max: 10, pas: 1, depart: 1, ...compte('temps de porte') }, tolerance: 0,
          pourquoi: [{ v: 'chaine', t: 'Chaque colonne attend la retenue de celle d\'avant', juste: true }, { v: 'ensemble', t: 'Les 4 colonnes calculent en même temps : 1 seul', retour: 'Elles calculent en même temps… mais la colonne des 2 ne connaît sa retenue qu\'après la colonne des 1, et ainsi de suite.' }],
          reponse: (pari, pas) => pas,
          comparer: (pari, vrai, { defaut }) => `${defaut} La retenue a traversé les colonnes une par une : chaque colonne attend la précédente.`,
          reveler: () => { debloquer(); return new Promise((ok) => { app.attenteCalme = ok; septPlusUn(app.plan); setTimeout(() => { if (app.attenteCalme) { app.attenteCalme = null; ok(null); } }, 8000); }); },
        });
      },
      actions: {
        septPlusUn(app) { septPlusUn(app.plan); },
      },
    },
    {
      chapitre: 'Des nombres', titre: 'L\'additionneur de 8 bits',
      texte: `<p>Un ordinateur aime les ${MOTS.octet}s. Pour additionner deux nombres de 0 à 255, pas besoin de 8 ADD-1 : prends tes <b>deux</b> ADD-4, l'un pour les 4 petits fils (1, 2, 4, 8), l'autre pour les 4 grands (16, 32, 64, 128).</p>
<p>Le piège : la retenue des petits fils doit passer chez les grands fils. Exemple : 15 + 1 = 16, les petits fils font 1111 + 0001 = 1 0000, et cette retenue devient le fil 16.</p>
<p>Le juge a 131 072 additions possibles. Ici il en essaie 3 000, dont les plus piégeuses (255 + 1, 128 + 128…). Le test du site, lui, les essaie <b>toutes</b>.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte ADD-8 est prête : elle additionne deux octets. Prochain livre : ${LIENS.livre('soustraction', 'Soustraire et comparer')}.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'add8', { hauteur: 'min(58vh, 540px)' }); },
    },
  ],
};
