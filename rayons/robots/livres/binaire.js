// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Compter en binaire » (planche « Comment pense un ordinateur », vague 2) : compter avec des lampes, sur 4 puis
// 8 fils ; écrire et lire des nombres en binaire ; poser une addition en binaire (avec ses retenues), ce qui prépare
// l'additionneur. Court : les nombres sur des fils sont déjà vus dans « Aiguilleurs et bus ».
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, modele } from '../logique/outils.js';
import { creerPlan } from '../logique/plan.js';
import { hasard } from '../logique/niveaux.js';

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
  titre: 'Compter en binaire',
  sousTitre: 'des nombres écrits avec des lampes allumées et éteintes',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Compter', titre: 'Deux chiffres seulement',
      texte: `<p>Nous comptons avec <b>dix</b> chiffres (de 0 à 9). Un ordinateur n'en a que <b>deux</b> : 0 (fil éteint) et 1 (fil allumé). On dit qu'il compte « en binaire ».</p>
<p>Avec 4 fils, chaque fil a sa <b>valeur</b> : 1, 2, 4 et 8 (chaque fois le double). Le nombre, c'est la somme des valeurs des lampes allumées.</p>
<p>Compte avec <b>➕ 1</b>. Regarde le fil des unités (tout à droite) : il change à <b>chaque fois</b>. Et quand il repasse de 1 à 0, il « retient » sur son voisin, exactement comme 9 → 10 avec nos chiffres : 0111 (7) devient 1000 (8).</p>
<button class="montre" data-action="compter">Montre-moi</button>
<p data-quand="quinze" class="cache">✅ 1111 = 8 + 4 + 2 + 1 = 15 : avec 4 fils, on ne peut pas aller plus haut. Encore + 1, et tout repart à 0000 (comme un compteur de vélo qui fait le tour).</p>`,
      entree(app, livre) { app.compteur = compteur(app, livre, 4, { quand: (ev, d) => { if (ev === 'bascule' && d.v === 15) livre.signaler('quinze'); } }); },
      sortie(app) { if (app.compteur) app.compteur.marche(false); },
      actions: { compter(app) { app.compteur.regler(0); app.compteur.marche(true); } },
    },
    {
      chapitre: 'Compter', titre: 'Un octet : 8 lampes',
      texte: (livre) => `<p>Avec <b>8</b> fils (un ${MOTS.octet}), les valeurs sont 1, 2, 4, 8, 16, 32, 64 et 128. Tout allumé : 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = <b>255</b>.</p>
<p>Chaque fil de plus <b>double</b> la quantité de nombres : 4 fils → 16 nombres (de 0 à 15) ; 8 fils → 256 nombres (de 0 à 255).</p>
<p><b>Défi :</b> écris le nombre demandé en touchant les petits carrés de l'interrupteur (le carré de gauche vaut 128, celui de droite vaut 1).</p>
<p class="q-sci">🎯 Écris <b>${CIBLES[Math.min(livre.lire('cible', 0), CIBLES.length - 1)]}</b>${livre.lire('cible', 0) ? ` (${Math.min(livre.lire('cible', 0), CIBLES.length)} sur ${CIBLES.length} trouvés)` : ''}</p>
<button class="montre" data-action="ecrire">Montre-moi</button>
<p data-quand="bravo" class="cache">✅ Bravo, les ${CIBLES.length} nombres sont écrits ! Astuce des pros : on commence par le plus gros fil qui rentre (pour 100 : 64, reste 36 ; 32, reste 4 ; 4).</p>`,
      entree(app, livre) {
        livre.garder('cible', 0);
        app.compteur = compteur(app, livre, 8, { quand: (ev, d) => {
          if (ev !== 'bascule') return;
          const k = livre.lire('cible', 0);
          if (k < CIBLES.length && d.v === CIBLES[k]) {
            livre.garder('cible', k + 1);
            if (k + 1 >= CIBLES.length) { livre.reussir('binaire-ecrire'); livre.signaler('bravo'); }
            livre.majTexte();
          }
        } });
      },
      sortie(app) { if (app.compteur) app.compteur.marche(false); },
      actions: { ecrire(app, livre) { const k = Math.min(livre.lire('cible', 0), CIBLES.length - 1); app.compteur.regler(CIBLES[k]); } },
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
        const h = hasard(Date.now() % 100000 + 1);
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
          if (v === n) {
            bons++;
            message.innerHTML = `<div class="bulle-logique bon">✅ Oui, ${n} ! (${bons} sur 3)</div>`;
            if (bons >= 3) { livre.reussir('binaire-lire'); livre.signaler('lu'); }
            nouveau();
          } else {
            bons = 0;
            const allumees = [7, 6, 5, 4, 3, 2, 1, 0].filter((r) => (n >> r) & 1).map((r) => 2 ** r);
            message.innerHTML = `<div class="bulle-logique erreur">🤔 Pas tout à fait : ${allumees.join(' + ')} = ${n}. Essaie le suivant !</div>`;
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
<p>Dans l'appli, avance colonne par colonne et regarde les retenues passer vers la gauche.</p>
${modele('Chaque colonne fait le même petit travail : additionner deux ou trois chiffres, écrire un chiffre, passer une retenue. Si des portes savent faire UNE colonne, il suffit de les mettre à la file pour additionner des nombres aussi grands qu\'on veut : c\'est le livre suivant, ' + LIENS.livre('additionneur', 'L\'additionneur') + '.')}
<button class="montre" data-action="poser">Montre-moi</button>
<p data-quand="fini" class="cache">✅ Addition finie. Tu as vu : chaque colonne reçoit la retenue de sa voisine de droite.</p>`,
      entree(app, livre) { additionPosee(app, livre); },
      actions: { poser(app) { app.addition.poser(7, 7); app.addition.toutCalculer(); } },
    },
  ],
};
