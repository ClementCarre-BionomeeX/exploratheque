// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « Le labo de logique » : l'atelier qui grandit. L'arbre des niveaux (du transistor, en bas, au processeur,
// en haut), le plan libre avec toutes les pièces et boîtes débloquées (« 🎁 Mettre en boîte »), la bibliothèque des
// boîtes (on les ouvre jusqu'aux transistors), et le mode libre qui débloque tout.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, planAvecChrono } from '../logique/outils.js';
import { ETAGES, NIVEAUX, niveau } from '../logique/niveaux.js';
import { charger, sauver, ouvert, reussi, portes, toutDebloquerDans, ajouterBoiteLibre, etatVide, CLE } from '../logique/bibliotheque.js';
import { monterNiveau, ouvrirBoite } from '../logique/jeu.js';
import { compterPortes } from '../logique/moteur.js';

/** L'arbre : un étage par ligne, du bas (portes) vers le haut (ordinateur) */
function arbre(app, livre) {
  app.vider(); app.titre('L\'arbre de l\'atelier');
  app.etat = charger();
  const etat = app.etat;
  const zoneArbre = el('div', { class: 'arbre-logique' });
  const zoneJeu = el('div', { class: 'corps-logique' });
  const n = NIVEAUX.filter((x) => !x.bientot).length, r = NIVEAUX.filter((x) => !x.bientot && reussi(etat, x.id)).length;
  app.corps.append(el('div', { class: 'q-sci', html: `🌳 ${r} niveau${r > 1 ? 'x' : ''} réussi${r > 1 ? 's' : ''} sur ${n}${etat.libre ? ' · 🔓 mode libre : tout est ouvert' : ''}. On monte de bas en haut : chaque niveau réussi ouvre ceux qui en ont besoin.` }), zoneArbre, zoneJeu);
  function noeud(nv) {
    const ok = reussi(etat, nv.id), ouv = ouvert(etat, nv);
    const etatN = nv.bientot ? 'ferme' : ok ? 'reussi' : ouv ? 'ouvert' : 'ferme';
    const sous = nv.bientot ? 'bientôt' : ok ? (nv.donne && nv.donne.boite ? `🎁 ${nv.donne.boite}` : '✔️ réussi') : ouv ? 'à toi !' : `🔒 après : ${nv.apres.map((id) => niveau(id).titre).join(', ')}`;
    return el('button', { class: `noeud-logique ${etatN}`, 'data-niveau': nv.id, onclick: () => jouer(nv) }, `${nv.icone} ${nv.titre}`, el('small', {}, sous));
  }
  for (const et of ETAGES) {
    const liste = NIVEAUX.filter((x) => x.etage === et.id);
    zoneArbre.append(el('div', { class: `etage-logique${et.bientot ? ' bientot' : ''}` }, el('h4', {}, `${et.icone} ${et.titre}${et.bientot ? ' (bientôt)' : ''}`), el('div', { class: 'noeuds-logique' }, ...liste.map(noeud))));
  }
  function jouer(nv) {
    zoneJeu.replaceChildren();
    if (app.niveau) { app.niveau.detruire(); app.niveau = null; }
    if (nv.bientot) { zoneJeu.append(el('div', { class: 'bulle-logique', html: `${nv.icone} <b>${nv.titre}</b> : cet étage arrive bientôt dans l'atelier.` })); return; }
    if (nv.transistors) { zoneJeu.append(el('div', { class: 'bulle-logique', html: `${nv.icone} <b>${nv.titre}</b> se joue avec de vrais transistors dans ${LIENS.livre('porte-transistor', 'Une porte NON avec un transistor')}.${reussi(etat, nv.id) ? ' ✔️ Déjà réussi.' : ''}` })); zoneJeu.scrollIntoView({ block: 'nearest' }); return; }
    if (!ouvert(etat, nv)) { zoneJeu.append(el('div', { class: 'bulle-logique erreur', html: `🔒 <b>${nv.titre}</b> s'ouvre quand tu auras réussi : ${nv.apres.filter((id) => !reussi(etat, id)).map((id) => `${niveau(id).icone} ${niveau(id).titre}`).join(', ')}.` })); return; }
    zoneArbre.classList.add('cache');
    const retour = el('button', { class: 'petit', 'data-retour': '1', onclick: () => arbre(app, livre) }, '⬅️ Retour à l\'arbre');
    zoneJeu.append(retour, el('p', { class: 'petit-texte', html: `L'explication est dans ${LIENS.livre(nv.livre, nv.titre)}.` }));
    app.niveau = monterNiveau(zoneJeu, nv, { livre, etat, apres: () => livre.signaler('reussi', { id: nv.id }) });
  }
  app.arbre = { jouer: (id) => jouer(niveau(id)) };
  // l'arbre se lit de bas en haut : on montre d'abord le bas (les portes)
  requestAnimationFrame(() => { if (zoneArbre.firstElementChild && zoneArbre.isConnected) zoneArbre.firstElementChild.scrollIntoView({ block: 'nearest' }); });
}

/** Le plan libre : toutes les pièces et boîtes débloquées */
function libre(app, livre) {
  app.vider(); app.titre('Le plan libre');
  app.etat = charger();
  const etat = app.etat;
  const larg = (w) => Object.values(etat.boites).some((d) => Object.values(d.largeurs || {}).includes(w)); // l'OP de l'UAL (2), l'adresse de la RAM-64 (6)
  const bus = (w) => (larg(w) ? [`interrupteur${w}`, `lampe${w}`, `separer${w}`, `regrouper${w}`] : []);
  const reserve = [...portes(etat), ...(reussi(etat, 'oux') || etat.libre ? ['oux'] : []), 'interrupteur', 'lampe', 'horloge', ...bus(2), 'interrupteur4', 'lampe4', 'separer4', 'regrouper4', ...bus(6), 'interrupteur8', 'lampe8', 'separer8', 'regrouper8', ...Object.keys(etat.boites).map((nm) => `boite:${nm}`)];
  const nom = el('input', { type: 'text', maxlength: 16, placeholder: 'NOM DE LA BOÎTE', 'aria-label': 'nom de la nouvelle boîte', class: 'nom-boite' });
  const message = el('div', { 'aria-live': 'polite' });
  const bBoite = el('button', { class: 'principal', 'data-mettre-en-boite': '1', onclick: () => {
    const r = ajouterBoiteLibre(etat, nom.value, app.plan.schema);
    if (!r.ok) { message.innerHTML = `<div class="bulle-logique erreur">🤔 ${r.phrase}</div>`; return; }
    sauver(etat);
    message.innerHTML = `<div class="bulle-logique bon">🎁 Ta boîte <b>${r.nom}</b> est rangée : ses interrupteurs sont devenus ses entrées, ses lampes ses sorties. Elle est dans la réserve (en revenant sur cette page) et dans « Mes boîtes ».</div>`;
    livre.signaler('boite', r);
  } }, '🎁 Mettre en boîte');
  if (!portes(etat).length) app.corps.append(el('div', { class: 'bulle-logique erreur', html: `Pas encore de porte dans ta réserve : elles se débloquent avec les transistors de ${LIENS.livre('porte-transistor', 'Une porte NON avec un transistor')} (ou avec le mode libre, page 4).` }));
  app.corps.append(el('div', { class: 'q-sci', html: 'Construis ce que tu veux. Les interrupteurs et les lampes reçoivent une lettre : ce seront les broches de ta boîte si tu la fabriques (les interrupteurs deviennent ses entrées, de haut en bas ; les lampes, ses sorties).' }),
    el('div', { class: 'rangee' }, nom, bBoite), message);
  const depart = etat.montages && etat.montages.libre ? etat.montages.libre : { pieces: [], fils: [] };
  const signaux = () => (app.plan ? app.plan.schema.pieces.filter((p) => ['interrupteur', 'horloge', 'lampe'].includes(p.type)).map((p) => ({ nom: p.type === 'horloge' ? 'H' : p.nom, largeur: p.largeur })) : []);
  planAvecChrono(app, depart, { reserve, boites: etat.boites, hauteur: 'min(58vh, 560px)', signaux, quand: (ev, d) => {
    if (ev === 'change') { etat.montages = etat.montages || {}; etat.montages.libre = d.schema; sauver(etat); }
    if (ev === 'ouvrir') ouvrirBoite(d, etat.boites);
  } });
}

function bibliotheque(app) {
  app.vider(); app.titre('Mes boîtes');
  app.etat = charger();
  const etat = app.etat;
  const noms = Object.keys(etat.boites);
  if (!noms.length) { app.corps.append(el('div', { class: 'q-sci', html: 'Pas encore de boîte : réussis un niveau de l\'arbre (le OU exclusif est la première), ou fabrique une boîte libre.' })); return; }
  const grille = el('div', { class: 'mes-boites' });
  for (const nm of noms) {
    const d = etat.boites[nm];
    let n = 0;
    try { n = compterPortes(d, etat.boites); } catch { n = 0; }
    grille.append(el('div', {}, el('b', {}, `${d.icone || '📦'} ${nm}`), el('br'),
      el('small', {}, `${d.entrees.length} entrée${d.entrees.length > 1 ? 's' : ''}, ${d.sorties.length} sortie${d.sorties.length > 1 ? 's' : ''} · ${n} porte${n > 1 ? 's' : ''} de base${d.scellee ? ' · 🔒 usine' : d.libre ? ' · libre' : ''}`), el('br'),
      el('button', { class: 'petit', 'data-ouvrir-boite': nm, onclick: () => ouvrirBoite({ type: 'boite', boite: nm }, etat.boites) }, '🔍 Ouvrir')));
  }
  app.corps.append(el('div', { class: 'q-sci', html: 'Chaque boîte est faite de portes, ou d\'autres boîtes. Ouvre-les (🔍), puis ouvre les boîtes qu\'elles contiennent : on descend jusqu\'aux portes, et une porte s\'ouvre sur ses transistors.' }), grille);
}

export default {
  titre: 'Le labo de logique',
  sousTitre: 'l\'atelier qui grandit, du transistor au processeur',
  appliLarge: true,
  // Sur téléphone (commun/telephone.js) : le plan de travail seul à l'écran (la réserve dans le tiroir « 🧰 Pièces »),
  // la consigne et « Mettre en boîte » dans un autre panneau
  telephonePanneaux: [
    { nom: '🔧 Plan', el: '.boite-logique', remplir: '.plan-logique' },
    { nom: '🎁 Consigne', el: '.corps-sci > :not(:has(.boite-logique)):not(.boite-logique)' },
  ],
  // 💾 Mes projets (commun/projets.js) : un projet = les plans (le plan libre et les montages en cours des niveaux) ;
  // la bibliothèque des boîtes et les niveaux réussis restent au joueur, partagés par tous ses projets
  projets: {
    atelier: 'robots-logique', titre: '🔀 Le labo de logique', icone: '🔀',
    brutes: [{ cle: CLE, champs: ['montages'] }],
    utile: (a) => { try { return Object.keys(JSON.parse(a.brut[CLE]).montages || {}).length > 0; } catch { return false; } },
  },
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'L\'arbre', titre: 'L\'atelier qui grandit',
      texte: `<p>Voici ton atelier. On y construit un ordinateur <b>en partant d'en bas</b> :</p>
<ol><li>des transistors font des <b>portes</b> ;</li><li>des portes font des <b>aiguillages</b> et des <b>mémoires</b> ;</li><li>des portes et des boîtes font de quoi <b>calculer</b> : additionner, soustraire, comparer, jusqu'à l'UAL et son accumulateur ;</li><li>puis un <b>bus</b> où l'on parle chacun son tour, la <b>mémoire vive</b> (de 4 à 256 cases), et de quoi <b>suivre un programme</b> ;</li><li>tout en haut, un vrai petit <b>ordinateur</b> : le séquenceur, l'unité de contrôle, et le processeur qui fait tourner des programmes.</li><li>et par-dessus : tes <b>programmes</b>, écrits en blocs dans ${LIENS.livre('programmer-processeur', 'Programmer mon processeur')}, qui tournent sur TON processeur.</li><li>🐭 tout en haut : le <b>processeur labyrinthe</b>, qui pilote une souris (${LIENS.livre('souris-processeur', 'Le processeur labyrinthe')}).</li><li>🧭 et enfin le <b>processeur labyrinthe v2</b> : 256 cases, un registre X, une pile, un dé, un labyrinthe qu'on casse (${LIENS.livre('processeur-v2', 'Le processeur labyrinthe v2')}).</li></ol>
<p>Chaque niveau réussi devient une <b>boîte</b> 🎁 qui sert aux niveaux du dessus. Touche un niveau de l'arbre pour le jouer (en bleu : ouvert ; en vert : réussi ; 🔒 : il faut d'abord réussir ceux d'en dessous).</p>
<p>Chaque niveau a son livre qui l'explique : ${LIENS.livre('porte-transistor', 'le transistor')}, ${LIENS.livre('portes-logiques', 'les portes')}, ${LIENS.livre('non-et', 'NON-ET')}, ${LIENS.livre('aiguillages', 'les aiguilleurs')}, ${LIENS.livre('horloge', 'l\'horloge')}, ${LIENS.livre('memoire', 'la mémoire')}, ${LIENS.livre('registres', 'les registres')}, ${LIENS.livre('additionneur', 'l\'additionneur')}, ${LIENS.livre('soustraction', 'la soustraction')}, ${LIENS.livre('operations', 'ET, OU et décalage')}, ${LIENS.livre('ual', 'l\'UAL')}, ${LIENS.livre('bus', 'le bus')}, ${LIENS.livre('memoire-vive', 'la mémoire vive')}, ${LIENS.livre('suivre-programme', 'suivre un programme')}, ${LIENS.livre('unite-controle', 'le chef d\'orchestre')}, ${LIENS.livre('processeur', 'le processeur')}.</p>
<p data-quand="reussi" class="cache">🎉 Niveau réussi ! Touche ⬅️ Retour à l'arbre pour voir ce qui s'est ouvert.</p>`,
      entree(app, livre) { arbre(app, livre); },
      quand: { reussi(d, livre) { livre.majTexte(); } },
    },
    {
      chapitre: 'Plan libre', titre: 'Le plan libre',
      texte: `<p>Ici, pas de consigne : toutes les pièces et toutes tes boîtes sont dans la réserve. Construis ce que tu veux !</p>
<ul><li>Les interrupteurs et les lampes peuvent être des ${MOTS.bus}s de 4 ou 8 fils (pour les nombres).</li>
<li>L'horloge ⏱️ fait battre le temps ; le chronogramme se dessine sous le plan.</li>
<li><b>🎁 Mettre en boîte</b> : donne un nom, et ton montage devient une boîte réutilisable (ses interrupteurs deviennent ses entrées, ses lampes ses sorties).</li></ul>
<p>Ton montage est gardé : tu le retrouves en revenant.</p>
<p data-quand="boite" class="cache">🎁 Boîte rangée !</p>`,
      entree(app, livre) { libre(app, livre); },
    },
    {
      chapitre: 'Mes boîtes', titre: 'Ta bibliothèque',
      texte: `<p>Toutes tes boîtes, avec le nombre de <b>portes de base</b> qu'il y a dedans quand on ouvre tout.</p>
<p>Remarque comme ça grimpe vite : une bascule D, c'est une dizaine de portes ; un registre de 8 bits, plus d'une centaine ; ton UAL, près de 300, ton accumulateur plus de 400, et ta RAM de 256 cases plus de 30 000 ! Un vrai processeur, c'est des milliards de transistors. C'est pour ça qu'on range tout dans des boîtes.</p>
<p>Ta bibliothèque est gardée sur cet appareil, pour toi seul (chaque joueur a la sienne).</p>`,
      entree(app) { bibliotheque(app); },
    },
    {
      chapitre: 'Mode libre', titre: 'Tout débloquer',
      texte: (livre, app) => {
        const e = app && app.etat ? app.etat : charger();
        return `<p>Tu veux essayer les étages du haut sans tout construire ? Le <b>mode libre</b> ouvre tout l'arbre et te donne les boîtes qui te manquent, <b>fabriquées à l'usine</b>.</p>
<p>Les boîtes d'usine sont <b>scellées 🔒</b> : elles marchent, mais on ne peut pas les ouvrir (sinon ce serait donner la solution). Celles que tu as fabriquées toi-même restent les tiennes, et s'ouvrent toujours.</p>
<p>${e.libre ? '🔓 Le mode libre est <b>activé</b>.' : 'Le mode libre n\'est pas activé.'}</p>`;
      },
      entree(app, livre) {
        app.vider(); app.titre('Le mode libre');
        app.etat = charger();
        const message = el('div', { 'aria-live': 'polite' });
        const bLibre = el('button', { class: 'principal', 'data-libre': '1', onclick: () => { toutDebloquerDans(app.etat); sauver(app.etat); message.innerHTML = '<div class="bulle-logique bon">🔓 Tout est ouvert. Les boîtes qui te manquaient sont arrivées de l\'usine (scellées).</div>'; livre.majTexte(); } }, '🔓 Tout débloquer');
        let confirmer = false;
        const bOublier = el('button', { class: 'petit', onclick: () => {
          if (!confirmer) { confirmer = true; bOublier.textContent = '⚠️ Sûr ? Touche encore pour tout oublier'; return; }
          sauver(etatVide()); app.etat = charger(); confirmer = false; bOublier.textContent = '🗑️ Tout oublier (recommencer l\'atelier)';
          message.innerHTML = '<div class="bulle-logique">L\'atelier est remis à zéro.</div>'; livre.majTexte();
        } }, '🗑️ Tout oublier (recommencer l\'atelier)');
        app.corps.append(el('div', { class: 'rangee' }, bLibre, bOublier), message);
      },
    },
  ],
};
