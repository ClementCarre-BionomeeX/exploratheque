// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Compter en binaire » (planche « Comment pense un ordinateur », vague 2) : compter avec des lampes, sur 4 puis
// 8 fils ; écrire et lire des nombres en binaire ; poser une addition en binaire (avec ses retenues), ce qui prépare
// l'additionneur. Court : les nombres sur des fils sont déjà vus dans « Aiguilleurs et bus ».
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, modele } from '../logique/outils.js';
import { creerPlan } from '../logique/plan.js';
import { hasard } from '../logique/niveaux.js';
import { placerHypothese, noterHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant, compte } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Les nombres à écrire dans le défi « Un octet » */
const CIBLES = [13, 100, 255];

/** Un compteur à lampes : un bus d'interrupteurs (qu'on touche) branché sur un bus de lampes, + 1, − 1, compter tout seul */
function compteur(app, livre, largeur, { quand } = {}) {
  app.vider(); app.titre(`Compter sur ${largeur} fils`);
  const max = 2 ** largeur;
  app.plan = creerPlan(app.corps, {
    schema: { pieces: [{ id: 'n', type: 'interrupteur', nom: 'N', largeur, x: 20, y: 40, fixe: true }, { id: 'l', type: 'lampe', nom: 'L', largeur, x: largeur === 8 ? 300 : 220, y: 40, fixe: true }], fils: [{ de: ['n', 'S'], vers: ['l', 'A'] }] },
    lectureSeule: true, hauteur: 'min(26vh, 220px)', quand,
  });
  const valeur = () => app.plan.schema.pieces[0].v || 0;
  const regler = (v) => app.plan.basculer('n', ((v % max) + max) % max);
  let minuteur = null;
  const bMarche = el('button', { class: 'petit', 'data-compter': '1', onclick: () => marche(!minuteur) }, '▶ Compter tout seul');
  function marche(oui) {
    clearInterval(minuteur); minuteur = null;
    if (oui) minuteur = setInterval(() => regler(valeur() + 1), largeur === 8 ? 150 : 600);
    bMarche.textContent = minuteur ? '⏸ Arrêter' : '▶ Compter tout seul';
  }
  app.corps.append(el('div', { class: 'rangee' },
    el('button', { class: 'petit', 'data-moins': '1', onclick: () => regler(valeur() - 1) }, '➖ 1'),
    el('button', { class: 'principal', 'data-plus': '1', onclick: () => regler(valeur() + 1) }, '➕ 1'),
    bMarche,
    el('button', { class: 'petit', onclick: () => { marche(false); regler(0); } }, '0️⃣ Remettre à 0')));
  const detruire = app.plan.detruire.bind(app.plan);
  app.plan.detruire = () => { marche(false); detruire(); };
  return { regler, valeur, marche };
}

/** L'addition posée en binaire, colonne par colonne (de droite à gauche), avec les retenues */
function additionPosee(app, livre) {
  app.vider(); app.titre('L\'addition posée en binaire');
  const L = 4;
  const etat = { A: 11, B: 6, k: 0 }; // k : nombre de colonnes déjà calculées (depuis la droite)
  const zone = el('div', { class: 'addition-binaire', 'aria-live': 'polite' });
  const explication = el('div', { class: 'bulle-logique' });
  const bits = (n) => Array.from({ length: L }, (_, i) => (n >> (L - 1 - i)) & 1); // de gauche (grand) à droite (petit)
  function dessiner() {
    const a = bits(etat.A), b = bits(etat.B);
    const ret = [0], som = [];
    for (let i = 0; i < L; i++) { const c = ((etat.A >> i) & 1) + ((etat.B >> i) & 1) + ret[i]; som[i] = c & 1; ret[i + 1] = c >> 1; }
    const col = (i) => L - 1 - i; // colonne affichée i (de gauche) → rang du fil
    const vu = (rang) => rang < etat.k;
    const cases = (f) => Array.from({ length: L }, (_, i) => f(col(i), i)).join('');
    zone.innerHTML = `<table class="table-addition">
<tr class="retenues"><td>retenues</td><td>${ret[L] && vu(L - 1) ? '1' : ''}</td>${cases((r) => `<td>${r > 0 && vu(r - 1) && ret[r] ? '1' : ''}</td>`)}</tr>
<tr><td>A = ${etat.A}</td><td></td>${a.map((x, i) => `<td><button class="bit-addition" data-bit-a="${col(i)}">${x}</button></td>`).join('')}</tr>
<tr><td>+ B = ${etat.B}</td><td>+</td>${b.map((x, i) => `<td><button class="bit-addition" data-bit-b="${col(i)}">${x}</button></td>`).join('')}</tr>
<tr class="trait"><td>= ${etat.k >= L ? etat.A + etat.B : '?'}</td><td>${etat.k >= L ? ret[L] : ''}</td>${cases((r) => `<td class="${r === etat.k - 1 ? 'colonne-active' : ''}">${vu(r) ? som[r] : ''}</td>`)}</tr>
<tr class="valeurs"><td>valeur des colonnes</td><td>16</td>${cases((r) => `<td>${2 ** r}</td>`)}</tr></table>`;
    if (etat.k === 0) explication.innerHTML = 'Touche les chiffres de A et de B pour les changer, puis « ➡️ Colonne suivante » : on commence par la droite, comme à l\'école.';
    else {
      const r = etat.k - 1, x = (etat.A >> r) & 1, y = (etat.B >> r) & 1, c = ret[r], t = x + y + c;
      const mots = ['0', '1', '10 (on écrit 0, on retient 1)', '11 (on écrit 1, on retient 1)'];
      explication.innerHTML = `Colonne des ${2 ** r} : ${x} + ${y}${c ? ' + 1 (la retenue)' : ''} = ${mots[t]}.${etat.k >= L ? ` Fini : ${etat.A} + ${etat.B} = ${etat.A + etat.B}${ret[L] ? ` (la dernière retenue vaut 16 : ${etat.A + etat.B} = 16 + ${(etat.A + etat.B) & 15})` : ''}.` : ''}`;
    }
    if (etat.k >= L) { livre.reussir('addition-binaire'); livre.signaler('fini', { A: etat.A, B: etat.B }); }
  }
  zone.addEventListener('click', (e) => {
    const x = e.target.closest('[data-bit-a],[data-bit-b]');
    if (!x) return;
    if (x.dataset.bitA !== undefined) etat.A ^= 1 << +x.dataset.bitA; else etat.B ^= 1 << +x.dataset.bitB;
    etat.k = 0; dessiner();
  });
  const bSuivante = el('button', { class: 'principal', 'data-colonne': '1', onclick: () => { etat.k = etat.k >= L ? 0 : etat.k + 1; dessiner(); } }, '➡️ Colonne suivante');
  app.corps.append(zone, el('div', { class: 'rangee' }, bSuivante), explication);
  dessiner();
  app.addition = { poser(A, B) { etat.A = A; etat.B = B; etat.k = 0; dessiner(); }, toutCalculer() { etat.k = L; dessiner(); }, etat };
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Compter en binaire',
  sousTitre: 'des nombres écrits avec des lampes allumées et éteintes',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Compter', titre: 'Deux chiffres seulement',
      texte: `<p>Nous comptons avec <b>dix</b> chiffres (de 0 à 9). Un ordinateur n'en a que <b>deux</b> : 0 (fil éteint) et 1 (fil allumé). On dit qu'il compte « en binaire ».</p>
<p>Avec 4 fils, chaque fil a sa <b>valeur</b> : 1, 2, 4 et 8 (chaque fois le double). Le nombre, c'est la somme des valeurs des lampes allumées.</p>
<p>Avec nos chiffres, 9 + 1 ne tient plus dans une colonne : on écrit 0 et on <b>retient</b> 1 sur la colonne d'à côté (10). 99 + 1 : deux retenues à la file (100).</p>
<div data-hypothese="sept-plus-un"></div>
<div data-quand="hypothese-sept-plus-un" class="cache"><p>Compte avec <b>➕ 1</b>. Regarde le fil des unités (tout à droite) : il change à <b>chaque fois</b>. Et quand il repasse de 1 à 0, il « retient » sur son voisin, exactement comme 9 → 10 avec nos chiffres : 0111 (7) devient 1000 (8).</p>
<button class="montre" data-action="compter">Montre-moi</button></div>
<p data-quand="quinze" class="cache">✅ 1111 = 8 + 4 + 2 + 1 = 15 : avec 4 fils, on ne peut pas aller plus haut. Encore + 1, et tout repart à 0000 (comme un compteur de vélo qui fait le tour).</p>`,
      entree(app, livre) {
        app.compteur = compteur(app, livre, 4, { quand: (ev, d) => { if (ev === 'bascule' && d.v === 15) livre.signaler('quinze'); } });
        const debloquer = bloquerAvant(...app.corps.children);
        app.compteur.regler(7);
        placerHypothese(livre, {
          id: 'sept-plus-un', question: 'Les lampes montrent 0111 (= 4 + 2 + 1 = 7). On fait ➕ 1. Combien de lampes seront <b>allumées</b> ?',
          rappel: ['En binaire, il n\'y a que deux chiffres : 1 + 1 ne tient plus dans une colonne, on écrit 0 et on retient 1.', 'Les valeurs des 4 fils : 8, 4, 2, 1.'],
          nombre: { min: 0, max: 4, pas: 1, depart: 4, ...compte('lampes') }, tolerance: 0,
          pourquoi: [{ v: 'retenues', t: 'Les retenues éteignent les trois 1 et allument le fil 8', juste: true }, { v: 'plus', t: 'On ajoute 1, donc une lampe de plus', retour: 'Avec nos chiffres aussi, 999 + 1 donne 1000 : moins de chiffres « pleins » ! Les retenues voyagent et remettent les colonnes à 0.' }],
          reponse: 1,
          comparer: (pari, vrai, { defaut }) => `${defaut} 0111 + 1 = <b>1000</b> = 8 : trois retenues à la file, comme 999 + 1 = 1000.`,
          reveler: () => { debloquer(); app.compteur.regler(8); },
        });
      },
      sortie(app) { if (app.compteur) app.compteur.marche(false); },
      actions: { compter(app) { app.compteur.regler(0); app.compteur.marche(true); } },
    },
    {
      chapitre: 'Compter', titre: 'Un octet : 8 lampes',
      texte: (livre) => `<p>Avec <b>8</b> fils (un ${MOTS.octet}), les valeurs sont 1, 2, 4, 8, 16, 32, 64 et 128. Tout allumé : 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = <b>255</b>.</p>
<p>Chaque fil de plus <b>double</b> la quantité de nombres : 4 fils → 16 nombres (de 0 à 15) ; 8 fils → 256 nombres (de 0 à 255).</p>
<p><b>Défi :</b> écris le nombre demandé en touchant les petits carrés de l'interrupteur (le carré de gauche vaut 128, celui de droite vaut 1). Calcule d'abord, puis allume tes fils, puis <b>🔒 Je vérifie</b> (une seule fois par nombre).</p>
<p class="q-sci">🎯 ${livre.lire('cible', 0) >= CIBLES.length ? `Les ${CIBLES.length} nombres sont faits` : `Écris <b>${CIBLES[livre.lire('cible', 0)]}</b>`}${livre.lire('cible', 0) ? ` (${Math.min(livre.lire('cible', 0), CIBLES.length)} sur ${CIBLES.length} faits)` : ''}</p>
<p data-quand="bravo" class="cache">✅ Les ${CIBLES.length} nombres sont faits ! Astuce des pros : on commence par le plus gros fil qui rentre (pour 100 : 64, reste 36 ; 32, reste 4 ; 4).</p>`,
      entree(app, livre) {
        // « Hypothèse d'abord » (19/12) : plus de réussite qui tombe toute seule en tâtonnant ; l'enfant écrit son
        // nombre, puis le vérifie UNE fois ; l'écart est expliqué fil par fil, et on passe au nombre suivant.
        livre.garder('cible', 0);
        app.compteur = compteur(app, livre, 8);
        let justes = 0;
        const bilan = el('div', { 'aria-live': 'polite' });
        const somme = (n) => [7, 6, 5, 4, 3, 2, 1, 0].filter((r) => (n >> r) & 1).map((r) => 2 ** r).join(' + ') || '0';
        const bVerif = el('button', { class: 'principal', 'data-verifier-octet': '1', onclick: () => {
          const k = livre.lire('cible', 0);
          if (k >= CIBLES.length) return;
          const v = app.compteur.valeur(), c = CIBLES[k];
          if (v === c) justes++;
          noterHypothese(livre, { id: 'binaire-ecrire', question: `Écrire ${c} en binaire`, pari: `${v.toString(2).padStart(8, '0')} (= ${v})`, reponse: c.toString(2).padStart(8, '0'), proche: v === c });
          bilan.innerHTML = v === c ? `<div class="bulle-logique bon">✅ ${c.toString(2).padStart(8, '0')} = ${somme(c)} = ${c}.</div>`
            : `<div class="bulle-logique">Tu as écrit ${v.toString(2).padStart(8, '0')} = ${somme(v)} = <b>${v}</b> (${Math.abs(v - c)} ${v > c ? 'de trop' : 'de moins'}). ${c} s'écrit <b>${c.toString(2).padStart(8, '0')}</b> = ${somme(c)}.</div>`;
          livre.garder('cible', k + 1);
          if (k + 1 >= CIBLES.length) { bVerif.disabled = true; livre.reussir('binaire-ecrire'); livre.signaler('bravo', { justes }); }
          else app.compteur.regler(0);
          livre.majTexte();
        } }, '🔒 Je vérifie');
        app.corps.append(el('div', { class: 'rangee' }, bVerif), bilan);
      },
      sortie(app) { if (app.compteur) app.compteur.marche(false); },
    },
    {
      chapitre: 'Compter', titre: 'Lire un nombre binaire',
      texte: `<p>Dans l'autre sens maintenant : des lampes sont allumées, quel nombre est-ce ?</p>
<p>La méthode : on additionne les valeurs des lampes allumées. Par exemple 00101001 : les lampes 32, 8 et 1 sont allumées → 32 + 8 + 1 = <b>41</b>.</p>
<p><b>Défi :</b> lis 3 nombres d'affilée.</p>
<button class="montre" data-action="lire">Montre-moi</button>
<p data-quand="lu" class="cache">✅ 3 nombres lus ! Tu lis le binaire comme un ordinateur… enfin, un peu moins vite.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Quel est ce nombre ?');
        // le tirage avance à chaque réponse (gardé) : la page s'ouvre toujours sur le même nombre (tests/etat-pages.cjs)
        const h = hasard(1 + livre.lire('tirage-lire', 0));
        let n = 0, bons = 0;
        const zone = el('div');
        const saisie = el('input', { type: 'number', min: 0, max: 255, inputmode: 'numeric', class: 'nom-boite', 'aria-label': 'ta réponse' });
        const message = el('div', { 'aria-live': 'polite' });
        const nouveau = () => {
          n = 1 + Math.floor(h() * 254);
          zone.innerHTML = `<div class="lampes-octet">${Array.from({ length: 8 }, (_, i) => { const r = 7 - i; const b = (n >> r) & 1; return `<div><span class="lampe-octet${b ? ' allumee' : ''}">${b}</span><small>${2 ** r}</small></div>`; }).join('')}</div>`;
          saisie.value = '';
        };
        const repondre = () => {
          const v = Number(saisie.value);
          if (saisie.value === '' || Number.isNaN(v)) return;
          livre.garder('tirage-lire', livre.lire('tirage-lire', 0) + 1);
          if (v === n) {
            bons++;
            message.innerHTML = `<div class="bulle-logique bon">✅ Oui, ${n} ! (${bons} sur 3)</div>`;
            if (bons >= 3) { livre.reussir('binaire-lire'); livre.signaler('lu'); }
            nouveau();
          } else {
            bons = 0;
            const allumees = [7, 6, 5, 4, 3, 2, 1, 0].filter((r) => (n >> r) & 1).map((r) => 2 ** r);
            message.innerHTML = `<div class="bulle-logique">Tu as lu ${v} ; les lampes allumées valent ${allumees.join(' + ')} = <b>${n}</b> (${Math.abs(v - n)} d'écart). Voici un autre nombre.</div>`;
            nouveau();
          }
        };
        saisie.addEventListener('keydown', (e) => { if (e.key === 'Enter') repondre(); });
        app.corps.append(zone, el('div', { class: 'rangee' }, saisie, el('button', { class: 'principal', 'data-repondre': '1', onclick: repondre }, '✔️ Répondre')), message);
        nouveau();
        app.lecture = { get n() { return n; }, repondre(v) { saisie.value = String(v); repondre(); } };
      },
      actions: { lire(app) { app.lecture.repondre(app.lecture.n); } },
    },
    {
      chapitre: 'Additionner', titre: 'L\'addition posée en binaire',
      texte: `<p>On additionne en binaire comme à l'école : colonne par colonne, en commençant par la droite, avec des <b>retenues</b>. C'est même plus facile, il n'y a que quatre cas :</p>
<ul><li>0 + 0 = 0 ;</li><li>0 + 1 = 1 + 0 = 1 ;</li><li>1 + 1 = <b>10</b> : « deux » s'écrit 10 en binaire, donc on écrit 0 et on <b>retient 1</b> ;</li><li>1 + 1 + 1 (avec une retenue) = <b>11</b> : on écrit 1 et on retient 1.</li></ul>
<div data-hypothese="retenues-11-6"></div>
<p>Dans l'appli, avance colonne par colonne et regarde les retenues passer vers la gauche.</p>
${modele('Chaque colonne fait le même petit travail : additionner deux ou trois chiffres, écrire un chiffre, passer une retenue. Si des portes savent faire UNE colonne, il suffit de les mettre à la file pour additionner des nombres aussi grands qu\'on veut : c\'est le livre suivant, ' + LIENS.livre('additionneur', 'L\'additionneur') + '.')}
<button class="montre" data-action="poser">Montre-moi</button>
<p data-quand="fini" class="cache">✅ Addition finie. Tu as vu : chaque colonne reçoit la retenue de sa voisine de droite.</p>`,
      entree(app, livre) {
        additionPosee(app, livre);
        const debloquer = bloquerAvant(app.corps.querySelector('[data-colonne]'), app.corps.querySelector('.bulle-logique'));
        placerHypothese(livre, {
          id: 'retenues-11-6', question: 'Dans l\'appli : 1011 (11) + 0110 (6). En posant l\'addition, combien de <b>retenues</b> vas-tu écrire (en comptant celle qui sort tout à gauche) ?',
          rappel: ['1 + 1 = 10 : on écrit 0, on retient 1.', '1 + 1 + 1 (avec une retenue) = 11 : on écrit 1, on retient 1.', 'On commence par la colonne de droite.'],
          nombre: { min: 0, max: 5, pas: 1, depart: 1, ...compte('retenues') }, tolerance: 0,
          pourquoi: [{ v: 'colonnes', t: 'J\'ai posé l\'addition colonne par colonne', juste: true }, { v: 'deux', t: 'Il y a deux colonnes où les deux chiffres valent 1', retour: 'Bonne idée, mais une retenue peut en entraîner une autre : 0 + 1 + 1 (la retenue) fait aussi 10.' }],
          reponse: 3,
          comparer: (pari, vrai, { defaut }) => `${defaut} 11 + 6 = 17 = <b>10001</b> : une fois la première retenue lancée, elle passe de colonne en colonne jusqu'au 16.`,
          reveler: () => { debloquer(); app.addition.poser(11, 6); app.addition.toutCalculer(); },
        });
      },
      actions: { poser(app) { app.addition.poser(7, 7); app.addition.toutCalculer(); } },
    },
  ],
};
