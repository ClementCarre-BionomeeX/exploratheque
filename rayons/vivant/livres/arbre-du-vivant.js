// SPDX-License-Identifier: LGPL-3.0-or-later
// L'arbre du vivant (gros livre, activité « fabriquer »).
// 1. Explorer l'arbre : toucher deux espèces → leur ancêtre commun le plus proche.
// 2. « Qui est le plus proche cousin de qui ? » (surprises : champignons plus proches des animaux que des plantes ; baudroie plus proche de nous que du requin).
// 3. Fabriquer : à partir d'un tableau de caractères partagés, l'enfant regroupe les espèces ; l'appli compare avec l'arbre des scientifiques et explique chaque différence.
import { el, echapper, auHasard, melanger } from '../../../commun/outils.js';
import { chargerEspeces, adresseFiche, PLANCHES, le, du } from '../commun/especes.js';
import { ARBRE, NOEUDS, ancetreCommun } from '../commun/arbre.js';
import { vigRangee } from '../commun/vignettes-especes.js';
import { commentLire } from '../../../commun/lire-graphique.js';
import { dessinerArbre } from '../commun/dessin-arbre.js';
import { ATELIER, REFERENCE, CARACTERES, GROUPES_REF, juger, especesDe } from '../commun/caracteres.js';

const ESPECES = await chargerEspeces();
const PAR_ID = new Map(ESPECES.map((e) => [e.id, e]));
const nomDe = (id) => PAR_ID.get(id)?.nomFr || id;
const leDe = (id) => (PAR_ID.get(id) ? le(PAR_ID.get(id)) : id);
const duDe = (id) => (PAR_ID.get(id) ? du(PAR_ID.get(id)) : `de ${id}`);
const WP = (langue, titre) => `https://${langue}.wikipedia.org/wiki/${encodeURIComponent(titre.replace(/ /g, '_'))}`;
const lien = (texte, langue, titre) => `<a href="${WP(langue, titre)}" target="_blank" rel="noopener">${texte}</a>`;

// ---------- L'arbre complet : nœuds de ARBRE + une feuille par espèce ----------
function arbreComplet() {
  const parBranche = new Map();
  for (const e of ESPECES) { if (!parBranche.has(e.branche)) parBranche.set(e.branche, []); parBranche.get(e.branche).push(e); }
  const copier = (n) => {
    if (n.enfants) return { ...n, enfants: n.enfants.map(copier) };
    const liste = parBranche.get(n.id) || [];
    if (!liste.length) return { id: `vide-${n.id}`, nom: `${n.nom} (pas de fiche)`, gris: true };
    return { ...n, enfants: liste.map((e) => ({ id: e.id, nom: `${PLANCHES[e.planche].icone} ${e.nomFr}`, titre: `${e.nomFr} (${e.nomLatin})`, espece: e })) };
  };
  return copier(ARBRE);
}
/** Ancêtre commun de deux espèces (id d'un nœud de ARBRE) ; si même branche, c'est la branche elle-même */
const ancetre = (a, b) => ancetreCommun(PAR_ID.get(a).branche, PAR_ID.get(b).branche);
const profondeur = (id) => NOEUDS.get(id).profondeur;

// ---------- Questions de cousinage ----------
const QUESTIONS = {
  amanite: { cible: 'amanite-tue-mouches', a: 'chene', b: 'goliath' },
  baudroie: { cible: 'baudroie-abyssale', a: 'requin-lutin', b: 'humain' },
  calmar: { cible: 'calmar-geant', a: 'baudroie-abyssale', b: 'goliath' },
  isopode: { cible: 'isopode-geant', a: 'calmar-geant', b: 'scarabee-hercule' },
};
function questionAuHasard() {
  for (let essai = 0; essai < 200; essai++) {
    const [c, a, b] = melanger(ESPECES).slice(0, 3);
    const pa = profondeur(ancetre(c.id, a.id)); const pb = profondeur(ancetre(c.id, b.id));
    if (pa !== pb && c.branche !== a.branche && c.branche !== b.branche) return { cible: c.id, a: a.id, b: b.id };
  }
  return QUESTIONS.amanite;
}

const jugerGroupe = (g) => juger(g, nomDe);
const enSet = (n) => especesDe(n);
const nomGroupe = (id) => NOEUDS.get(id)?.nom || id;

function construire(zone, livre) {
  // ----- Vue « arbre » -----
  const vue = el('div', { class: 'vv-vue-arbre' });
  const question = el('div', { class: 'carte-appli vv-question cache' });
  const AIDE = 'Touche <b>deux espèces</b> dans l\'arbre pour trouver leur ancêtre commun le plus proche.';
  const info = el('div', { class: 'carte-appli', html: AIDE });
  const conteneur = el('div', { class: 'vv-arbre-zone', style: { maxHeight: '62vh' } });
  let choisies = [];
  const arbre = dessinerArbre(arbreComplet(), { clicFeuille: (n) => app.toucher(n.id), largeur: Math.max(560, (zone.clientWidth || 700) - 40), largeurFeuille: 215, marge: 64 });
  conteneur.append(arbre.racine);
  vue.append(commentLire('arbre-du-vivant', 'l\'arbre', [
    'On lit l\'arbre de <b>gauche à droite</b> : à gauche le tronc (« Le vivant », l\'ancêtre de tous), à droite les feuilles : les espèces d\'aujourd\'hui.',
    'Chaque <b>fourche</b> (un rond où une branche se sépare en deux ou plus) est un <b>ancêtre commun</b> : toutes les espèces au bout de ces branches descendent de lui.',
    'La longueur des traits ne mesure pas le temps : seul compte <b>où les branches se rejoignent</b>.',
    'Deux espèces dont les branches se rejoignent près des feuilles (à droite) sont de proches cousines ; si elles ne se rejoignent qu\'au tronc (à gauche), elles sont cousines très éloignées.',
    'Les branches grises en italique (« pas de fiche ») sont des groupes pour lesquels nous n\'avons pas encore de fiche.']), question, info, conteneur);

  // ----- Atelier -----
  const atelier = el('div', { class: 'vv-atelier cache' });
  const matrice = el('div', { class: 'vv-matrice-zone' });
  const etabli = el('div', { class: 'vv-etabli' });
  const commandes = el('div', { class: 'rangee' });
  const dessinEnfant = el('div', { class: 'vv-arbre-zone' });
  const verdict = el('div', { class: 'carte-appli cache' });
  atelier.append(
    el('div', { class: 'carte-appli' }, el('h3', { class: 'titre-appli' }, '🧪 Le tableau des caractères'), matrice,
      el('p', { class: 'vv-petit', html: '🧬 en violet : connu grâce à l\'ADN ou à l\'embryon. 🌊 en orange : un <b>piège</b> (un mode de vie).' })),
    el('div', { class: 'carte-appli' }, el('h3', { class: 'titre-appli' }, '🛠️ Ton arbre'),
      el('p', { class: 'vv-petit' }, 'Touche au moins deux morceaux, puis « Regrouper ». Regroupe d\'abord les plus proches cousins, puis continue jusqu\'à n\'avoir qu\'un seul arbre.'),
      etabli, commandes, dessinEnfant),
    verdict);
  zone.append(vue, atelier);

  // tableau
  const t = el('table', { class: 'vv-matrice' });
  t.append(el('tr', {}, el('th', {}, ''), ...CARACTERES.map((c) => el('th', { class: `car${c.piege ? ' piege' : ''}${c.adn ? ' adn' : ''}`, title: c.nom }, `${c.icone} ${c.nom}`))));
  for (const id of ATELIER) t.append(el('tr', {}, el('td', { class: 'nom' }, nomDe(id)), ...CARACTERES.map((c) => (c.especes.includes(id) ? el('td', { class: 'oui' }, '✔') : el('td', {}, '')))));
  matrice.append(t);

  // l'établi : la forêt de l'enfant
  let foret = ATELIER.map((id) => ({ id }));
  let selection = new Set(); let compteur = 0;
  const resume = (n) => (n.enfants ? [...enSet(n)].map(nomDe).join(' + ') : nomDe(n.id));
  const btnRegrouper = el('button', { class: 'principal', onclick: () => app.regrouper() }, '🔗 Regrouper');
  const btnDefaire = el('button', { onclick: () => app.defaire() }, '✂️ Séparer');
  const btnVerifier = el('button', { class: 'vert', onclick: () => app.verifier() }, '✔ Vérifier mon arbre');
  const btnSolution = el('button', { class: 'petit', onclick: () => app.solution() }, '👀 Arbre des scientifiques');
  const btnZero = el('button', { class: 'petit', onclick: () => app.recommencer() }, '↺ Recommencer');
  commandes.append(btnRegrouper, btnDefaire, btnVerifier, btnSolution, btnZero);

  const versAffichage = (n) => (n.enfants ? { id: n.id, nom: '', enfants: n.enfants.map(versAffichage) } : { id: n.id, nom: nomDe(n.id) });
  const refAffichage = (n) => (n.enfants ? { id: n.id, nom: nomGroupe(n.id), court: NOEUDS.get(n.id)?.court, explication: NOEUDS.get(n.id)?.explication, enfants: n.enfants.map(refAffichage) } : { id: n.id, nom: nomDe(n.id) });

  const app = {
    arbre, conteneur,
    mode(m) {
      vue.classList.toggle('cache', m === 'atelier');
      atelier.classList.toggle('cache', m !== 'atelier');
      if (m !== 'cousins') question.classList.add('cache');
      verdict.classList.add('cache'); // la vérification d'une page ne reste pas ouverte sur la suivante
    },
    /** l'arbre sans espèce choisie ni question (état d'un chargement neuf) */
    effacer() { app.q = null; app.montrerPaire([]); },
    // ----- explorer -----
    toucher(id) {
      if (app.q && !app.q.repondu) { app.repondre(id); return; }
      choisies = choisies.includes(id) ? choisies.filter((x) => x !== id) : [...choisies, id].slice(-2);
      app.montrerPaire(choisies);
    },
    montrerPaire(ids) {
      choisies = ids;
      arbre.choisir(ids);
      if (ids.length < 2) { arbre.surligner(ids, null); info.innerHTML = ids.length ? `<b>${echapper(nomDe(ids[0]))}</b> choisi. Touche une deuxième espèce.` : AIDE; return; }
      const a = ancetre(ids[0], ids[1]);
      const n = NOEUDS.get(a);
      arbre.surligner(ids, PAR_ID.get(ids[0]).branche === PAR_ID.get(ids[1]).branche ? `${a}` : a);
      info.innerHTML = `<b>${echapper(nomDe(ids[0]))}</b> et <b>${echapper(nomDe(ids[1]))}</b> : leur ancêtre commun le plus proche est à l'embranchement <b>« ${echapper(n.nom)} »</b> (${echapper(n.explication)}). Suis les traits rouges : ils remontent jusqu'au point jaune. <a href="${adresseFiche(ids[0])}">fiche 1</a> · <a href="${adresseFiche(ids[1])}">fiche 2</a>`;
      arbre.voir(ids[1], conteneur);
      livre.signaler('paire', { ids, ancetre: a });
    },
    // ----- cousins -----
    poser(q) {
      app.q = { ...q, repondu: false };
      const c = PAR_ID.get(q.cible);
      // les deux réponses dans l'ordre alphabétique : rien à voir avec la bonne réponse, et toujours le même ordre
      const [x, y] = [q.a, q.b].sort((u, v) => nomDe(u).localeCompare(nomDe(v), 'fr'));
      question.classList.remove('cache');
      question.replaceChildren(
        el('div', { html: `Qui est le plus proche cousin <b>${echapper(duDe(q.cible))}</b> ${PLANCHES[c.planche].icone} ?` }),
        el('div', { class: 'vv-choix' }, ...[x, y].map((id) => el('button', { onclick: () => app.repondre(id) }, nomDe(id)))),
        el('div', { class: 'vv-petit' }, 'Tu peux aussi toucher ta réponse dans l\'arbre.'));
      arbre.choisir([q.cible]); arbre.surligner([], null);
      info.innerHTML = 'Réfléchis : qu\'ont-ils en commun ? Puis choisis.';
      arbre.voir(q.cible, conteneur);
    },
    repondre(id) {
      const q = app.q; if (!q || q.repondu) return;
      if (id !== q.a && id !== q.b) { info.innerHTML = `Choisis entre <b>${echapper(nomDe(q.a))}</b> et <b>${echapper(nomDe(q.b))}</b>.`; return; }
      q.repondu = true;
      const da = profondeur(ancetre(q.cible, q.a)); const db = profondeur(ancetre(q.cible, q.b));
      const bon = da > db ? q.a : q.b; const autre = bon === q.a ? q.b : q.a;
      const proche = NOEUDS.get(ancetre(q.cible, bon)); const loin = NOEUDS.get(ancetre(q.cible, autre));
      arbre.choisir([q.cible, bon]); arbre.surligner([q.cible, bon], proche.id);
      const juste = id === bon;
      info.innerHTML = `${juste ? '✅ Oui !' : '❌ Non…'} <b>${echapper(nomDe(bon))}</b> est le plus proche : avec ${echapper(leDe(q.cible))}, ils se rejoignent dès « <b>${echapper(proche.nom)}</b> » (${echapper(proche.explication)}). Pour rejoindre ${echapper(leDe(autre))}, il faut remonter bien plus loin, jusqu'à « ${echapper(loin.nom)} ».`;
      livre.dire(juste ? 'Bien vu !' : 'Pas grave : c\'est justement surprenant !', juste ? 'bon' : 'attention');
      app.score = (app.score || 0) + (juste ? 1 : 0);
      if (juste) livre.reussir(`cousin-${q.cible}`);
      question.append(el('div', { class: 'vv-choix' }, el('button', { class: 'principal', onclick: () => app.poser(questionAuHasard()) }, 'Autre question ▶')));
      livre.signaler('reponse', { juste, cible: q.cible });
    },
    // ----- atelier -----
    dessinerEtabli() {
      etabli.replaceChildren(...foret.map((n, i) => el('button', { class: `vv-groupe-btn${selection.has(i) ? ' choisi' : ''}`, onclick: () => app.selectionner(i) },
        n.enfants ? `🌿 groupe de ${enSet(n).size}` : nomDe(n.id), n.enfants ? el('small', {}, resume(n)) : null)));
      btnRegrouper.disabled = selection.size < 2;
      btnDefaire.disabled = !(selection.size === 1 && foret[[...selection][0]].enfants);
      const racine = { id: 'foret', invisible: true, enfants: foret.map(versAffichage) };
      dessinEnfant.replaceChildren(dessinerArbre(racine, { dx: 34, largeurFeuille: 170 }).racine);
      livre.garder('foret', foret);
    },
    selectionner(i) { if (selection.has(i)) selection.delete(i); else selection.add(i); app.dessinerEtabli(); },
    regrouper(indices) {
      const ids = indices || [...selection];
      if (ids.length < 2) return;
      compteur += 1;
      const g = { id: `g${Date.now().toString(36)}${compteur}`, enfants: ids.map((i) => foret[i]) };
      foret = [...foret.filter((_, i) => !ids.includes(i)), g];
      selection = new Set(); verdict.classList.add('cache');
      app.dessinerEtabli();
      livre.signaler('groupe', { n: foret.length });
    },
    /** regroupe par ids d'espèces (pour « Montre-moi ») */
    regrouperEspeces(ids) {
      const idx = ids.map((id) => foret.findIndex((n) => enSet(n).has(id))).filter((i, k, t) => i >= 0 && t.indexOf(i) === k);
      app.regrouper(idx);
    },
    defaire() {
      const i = [...selection][0]; const n = foret[i];
      if (!n || !n.enfants) return;
      foret = [...foret.filter((_, k) => k !== i), ...n.enfants];
      selection = new Set(); app.dessinerEtabli();
    },
    recommencer() { foret = ATELIER.map((id) => ({ id })); selection = new Set(); verdict.classList.add('cache'); app.dessinerEtabli(); },
    verifier() {
      const groupes = [];
      (function parcourir(n) { if (n.enfants) { groupes.push(n); n.enfants.forEach(parcourir); } }({ enfants: foret }));
      groupes.shift();
      const jugements = groupes.map(jugerGroupe);
      const bons = jugements.filter((j) => j.bon).length;
      const items = jugements.map((j) => `<li class="${j.bon ? 'bon' : 'faux'}">${j.texte}</li>`);
      const reste = foret.length > 1 ? `<p>Il reste <b>${foret.length} morceaux</b> : continue à regrouper jusqu'à n'avoir qu'un seul arbre.</p>` : '';
      const parfait = foret.length === 1 && bons === groupes.length && jugements.every((j) => j.precis) && groupes.length === GROUPES_REF.length;
      verdict.classList.remove('cache');
      verdict.innerHTML = `<h3 class="titre-appli">${parfait ? '🏆 Ton arbre est celui des scientifiques !' : `Vérification : ${bons} groupe${bons > 1 ? 's' : ''} juste${bons > 1 ? 's' : ''} sur ${groupes.length}`}</h3>${groupes.length ? `<ul class="vv-verdict">${items.join('')}</ul>` : '<p>Tu n\'as encore fait aucun groupe.</p>'}${reste}`;
      if (parfait) livre.reussir('arbre-juste');
      livre.dire(parfait ? 'Bravo : ton arbre est exactement celui des scientifiques !' : 'Lis les explications sous ton arbre, corrige, puis vérifie encore.', parfait ? 'bon' : '');
      livre.signaler(parfait ? 'parfait' : 'verifie', { bons, total: groupes.length });
      verdict.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
    solution() {
      verdict.classList.remove('cache');
      verdict.replaceChildren(el('h3', { class: 'titre-appli' }, '👀 L\'arbre des scientifiques'),
        el('div', { class: 'vv-arbre-zone' }, dessinerArbre(refAffichage(REFERENCE), { dx: 80, largeurFeuille: 170 }).racine),
        el('p', { class: 'vv-petit' }, 'Chaque point est un ancêtre commun. Ce n\'est pas grave de regarder : essaie ensuite de le refaire toi-même !'));
      livre.signaler('solution');
    },
  };
  const gardee = livre.lire('foret', null);
  if (Array.isArray(gardee) && gardee.length && new Set(gardee.flatMap((n) => [...enSet(n)])).size === ATELIER.length) foret = gardee;
  app.dessinerEtabli();
  return app;
}

const LIENS_SOURCES = `<p class="vv-petit">Sources : ${lien('Wikipédia, « Opisthokont »', 'en', 'Opisthokont')}, ${lien('« Osteichthyes »', 'en', 'Osteichthyes')}, ${lien('« Protostome »', 'en', 'Protostome')}, ${lien('« Phylogenetic tree »', 'en', 'Phylogenetic tree')}, ${lien('« Three-domain system »', 'en', 'Three-domain system')}.</p>`;

export default {
  titre: 'L\'arbre du vivant',
  sousTitre: 'qui est cousin de qui ? fabrique ton arbre',
  monter: construire,
  actions: {
    paire(app, livre, d) { app.mode('arbre'); app.q = null; app.montrerPaire(d.ids.split(',')); },
    question(app, livre, d) { app.mode('cousins'); app.poser(QUESTIONS[d.q]); },
    auHasard(app) { app.mode('cousins'); app.poser(questionAuHasard()); },
    regrouper(app, livre, d) { app.mode('atelier'); app.regrouperEspeces(d.ids.split(',')); },
    verifier(app) { app.mode('atelier'); app.verifier(); },
    solution(app) { app.mode('atelier'); app.solution(); },
    recommencer(app) { app.mode('atelier'); app.recommencer(); },
  },
  pages: [
    {
      chapitre: 'L\'arbre', titre: 'Tous cousins',
      texte: `<p>Le goliath, la baudroie, l'amanite, le chêne, une bactérie… et toi : <b>tous les êtres vivants sont cousins</b>.</p>
<p>Ils descendent tous d'ancêtres communs, très très anciens. Les scientifiques dessinent ces cousinages comme un <b>arbre</b> : chaque fourche est un <span class="mot" data-def="Un être vivant disparu depuis longtemps, dont descendent plusieurs groupes d'aujourd'hui.">ancêtre commun</span>, et les branches qui en partent sont ses descendants.</p>
<p>À droite, l'arbre de toutes nos fiches. Les branches grises n'ont pas encore de fiche.</p>
<div class="encadre retiens">Plus deux êtres se rejoignent <b>près des feuilles</b>, plus ils sont proches cousins. S'ils se rejoignent près du tronc, ils sont cousins très éloignés.</div>${vigRangee('goliath', 'baudroie-abyssale', 'amanite-tue-mouches', 'chene', 'bacterie-coli')}`,
      entree(app) { app.mode('arbre'); app.effacer(); },
    },
    {
      chapitre: 'L\'arbre', titre: 'Toucher deux espèces',
      texte: `<p>Touche deux espèces dans l'arbre : les traits rouges remontent jusqu'à leur <b>ancêtre commun le plus proche</b> (le point jaune).</p>
<p>Essaie : <button class="montre" data-action="paire" data-ids="goliath,scarabee-hercule">le goliath et le scarabée hercule</button></p>
<p>Puis : <button class="montre" data-action="paire" data-ids="goliath,baudroie-abyssale">le goliath et la baudroie</button></p>
<p data-quand="paire" class="cache">Tu vois ? Les deux scarabées se rejoignent tout près des feuilles. Le goliath et la baudroie, eux, doivent remonter jusqu'aux <b>animaux</b>.</p>${vigRangee('goliath', 'scarabee-hercule', 'baudroie-abyssale')}`,
      entree(app) { app.mode('arbre'); app.effacer(); },
    },
    {
      chapitre: 'L\'arbre', titre: 'Les trois grandes branches',
      texte: `<p>Tout en bas du tronc, l'arbre se sépare en trois grandes branches :</p>
<ul><li>les <b>bactéries</b> : une seule cellule, sans <span class="mot" data-def="Une petite boîte dans la cellule qui garde l'ADN, le « mode d'emploi » de l'être vivant.">noyau</span> ;</li>
<li>les <b>archées</b> : sans noyau elles aussi, mais d'une autre famille (on l'a découvert grâce à l'ADN) ;</li>
<li>les <b>eucaryotes</b> : des cellules <b>avec un noyau</b>. Les plantes, les champignons, les animaux… et toi !</li></ul>
<p><button class="montre" data-action="paire" data-ids="bacterie-coli,humain">Une bactérie et l'humain</button></p>
${lien('Source : « Three-domain system »', 'en', 'Three-domain system')}${vigRangee('bacterie-coli', 'archee', 'humain')}`,
      entree(app) { app.mode('arbre'); app.effacer(); },
    },
    {
      chapitre: 'Cousins', titre: 'Surprise n° 1 : le champignon',
      texte: `<p>Un champignon ne bouge pas, il pousse dans la terre… On pourrait croire que c'est une sorte de plante.</p>
<p><b>Qui est le plus proche cousin de l'amanite : le chêne ou le goliath ?</b> Réponds à droite !</p>
<button class="montre" data-action="question" data-q="amanite">Poser la question</button>
<div data-quand="reponse" class="cache"><div class="encadre retiens">Les champignons sont <b>plus proches des animaux que des plantes</b>. Les deux forment un groupe, les <span class="mot" data-def="Opisthocontes : « queue à l'arrière ». Leurs cellules qui nagent (comme les spermatozoïdes des animaux ou les spores nageuses de certains champignons) ont une seule queue, à l'arrière.">opisthocontes</span>, montré surtout en comparant leur ADN.</div>
<p>Comme nous, les champignons ne fabriquent pas leur nourriture avec la lumière : ils doivent la trouver autour d'eux. Leur paroi contient de la <b>chitine</b>, la même matière que la carapace des insectes.</p>
${lien('Source : « Opisthokont »', 'en', 'Opisthokont')} · ${lien('« Fungus »', 'en', 'Fungus')}</div>${vigRangee('amanite-tue-mouches', 'chene', 'goliath')}`,
      entree(app) { app.mode('cousins'); app.poser(QUESTIONS.amanite); },
    },
    {
      chapitre: 'Cousins', titre: 'Surprise n° 2 : la baudroie',
      texte: `<p>La baudroie abyssale et le requin lutin vivent tous les deux dans la mer, au fond. Ils ont des nageoires…</p>
<p><b>Qui est le plus proche cousin de la baudroie : le requin lutin ou toi (l'humain) ?</b></p>
<button class="montre" data-action="question" data-q="baudroie">Poser la question</button>
<div data-quand="reponse" class="cache"><div class="encadre retiens">La baudroie est plus proche de <b>toi</b> que du requin ! La baudroie et toi avez un squelette en <b>vrai os</b>. Le squelette du requin est en <span class="mot" data-def="La matière souple de ton nez et de tes oreilles.">cartilage</span>. Les scientifiques appellent ce groupe les <span class="mot" data-def="Ostéichthyens : « poissons à os ». Ce groupe contient les poissons osseux… et tous les animaux à quatre pattes, nous compris, qui en descendent.">ostéichthyens</span>.</div>
${lien('Source : « Osteichthyes »', 'en', 'Osteichthyes')}</div>${vigRangee('baudroie-abyssale', 'requin-lutin', 'humain')}`,
      entree(app) { app.mode('cousins'); app.poser(QUESTIONS.baudroie); },
    },
    {
      chapitre: 'Cousins', titre: 'Surprise n° 3 : le calmar',
      texte: `<p>Le calmar géant nage dans la mer comme la baudroie. Le goliath vit dans les arbres d'Afrique.</p>
<p><b>Qui est le plus proche cousin du calmar : la baudroie ou le goliath ?</b></p>
<button class="montre" data-action="question" data-q="calmar">Poser la question</button>
<div data-quand="reponse" class="cache"><p>Le calmar est plus proche du <b>goliath</b> : ils font partie des <span class="mot" data-def="Protostomiens : « bouche d'abord ».">protostomiens</span>. On les a d'abord réunis parce que chez beaucoup d'entre eux, le premier trou qui se creuse dans l'<span class="mot" data-def="Le tout petit être qui se forme dans l'œuf, au tout début.">embryon</span> devient la <b>bouche</b>. Chez la baudroie et chez toi, ce premier trou devient l'autre bout (l'anus) ! On sait aujourd'hui que ce n'est pas vrai chez tous les protostomiens : c'est surtout l'ADN qui confirme ce groupe.</p>
${lien('Source : « Protostome »', 'en', 'Protostome')}</div>${vigRangee('calmar-geant', 'baudroie-abyssale', 'goliath')}`,
      entree(app) { app.mode('cousins'); app.poser(QUESTIONS.calmar); },
    },
    {
      chapitre: 'Cousins', titre: 'À toi de deviner',
      texte: `<p>L'appli pose des questions au hasard parmi toutes nos fiches.</p>
<p>Astuce : cherche où chaque espèce se trouve dans l'arbre, puis remonte les branches jusqu'à la fourche commune.</p>
<button class="montre" data-action="auHasard">Une question au hasard</button>`,
      entree(app) { app.mode('cousins'); app.poser(questionAuHasard()); },
    },
    {
      chapitre: 'Fabriquer', titre: 'Comment on fabrique un arbre ?',
      texte: `<p>Personne n'a vu les ancêtres vivre. Alors comment les scientifiques savent-ils qui est cousin de qui ?</p>
<p><b>1. Les caractères partagés.</b> Un <span class="mot" data-def="Un trait qu'on peut observer : avoir des os, six pattes, des poils, faire des spores…">caractère</span> que plusieurs espèces ont <b>reçu en héritage</b> d'un même ancêtre les rassemble. Toutes les espèces avec une colonne vertébrale descendent du premier animal qui en avait une.</p>
<p><b>2. L'ADN.</b> Chaque cellule porte un long message écrit avec 4 lettres (A, C, G, T). Plus deux espèces ont de lettres pareilles, plus leur ancêtre commun est récent. C'est l'ADN qui a montré que les champignons sont cousins des animaux.</p>
<div class="encadre attention"><b>Le piège :</b> deux espèces peuvent se ressembler parce qu'elles vivent au même endroit (la mer, le noir…), sans être proches cousines. Vivre dans la mer, c'est un mode de vie, pas un héritage.</div>
${LIENS_SOURCES}`,
      entree(app) { app.mode('atelier'); },
    },
    {
      chapitre: 'Fabriquer', titre: 'Lire le tableau',
      texte: `<p>À droite, un tableau : une ligne par espèce, une colonne par caractère. Un ✔ veut dire « il l'a ».</p>
<p>Cherche les colonnes qui rassemblent <b>peu</b> d'espèces : ce sont les cousins les plus proches. Par exemple « 🦀 squelette dehors et pattes articulées » : seuls le goliath et l'isopode l'ont.</p>
<p><button class="montre" data-action="regrouper" data-ids="goliath,isopode-geant">Regrouper le goliath et l'isopode</button></p>
<p>Ensuite, cherche la colonne qui ajoute <b>une</b> espèce à ce groupe… et ainsi de suite, des feuilles vers le tronc.</p>${vigRangee('goliath', 'isopode-geant')}`,
      entree(app) { app.mode('atelier'); },
    },
    {
      chapitre: 'Fabriquer', titre: 'À toi de construire !',
      texte: `<p>Construis ton arbre avec les 9 espèces :</p>
<ol><li>touche deux morceaux (ou plus) de l'établi ;</li><li>touche « 🔗 Regrouper » ;</li><li>recommence avec les groupes, jusqu'à n'avoir qu'un seul arbre.</li></ol>
<p>Tu t'es trompé ? Touche un groupe puis « ✂️ Séparer ».</p>
<p>Quand tu veux, touche « ✔ Vérifier mon arbre » : l'appli le compare avec celui des scientifiques et <b>explique chaque différence</b>.</p>
<button class="montre" data-action="verifier">Vérifier mon arbre</button>
<p data-quand="parfait" class="cache">🏆 Parfait ! Tu as retrouvé l'arbre des scientifiques.</p>`,
      entree(app) { app.mode('atelier'); },
    },
    {
      chapitre: 'Fabriquer', titre: 'Et si on se trompe ?',
      texte: `<p>Essaie de tomber dans le piège : <button class="montre" data-action="regrouper" data-ids="requin-lutin,calmar-geant">Regrouper le requin et le calmar</button> (ils vivent tous les deux dans la mer), puis <button class="montre" data-action="verifier">Vérifier</button>.</p>
<p>L'appli explique : le requin est plus proche de la baudroie et de toi (colonne vertébrale), et le calmar plus proche du goliath et de l'isopode (des protostomiens, d'après l'ADN).</p>
<p>Les scientifiques aussi se sont trompés, puis ont corrigé leurs arbres avec de nouveaux caractères et avec l'ADN. Un arbre, c'est une <b>hypothèse</b> qu'on vérifie !</p>
<p><button class="montre" data-action="solution">Voir l'arbre des scientifiques</button> <button class="montre" data-action="recommencer">Recommencer mon arbre</button></p>`,
      entree(app) { app.mode('atelier'); },
    },
  ],
};
