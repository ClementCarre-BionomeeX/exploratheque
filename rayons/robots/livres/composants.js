// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La boîte des composants » : les fiches des pièces, le code des couleurs des résistances (jeu),
// la LED et sa résistance, la diode, les capteurs simples, et un quiz.
import { el, melanger, hasard } from '../../../commun/outils.js';
import { appli, securite, modele, phrase, MOTS, LIENS, SECURITE_BASE } from '../circuits/outils-livres.js';
import { F, src } from '../circuits/faits.js';
import { svgSymbole, NOMS, TEINTES_ANNEAUX, TEINTE_OR, dessin } from '../circuits/symboles.js';
import { creerBac } from '../circuits/bac.js';
import { PLANS, chemin, TOUR } from '../circuits/plans.js';
import { PILES, SEUILS_LED, LED, VALEURS_R, ohms } from '../circuits/pieces.js';
import CREDITS from '../circuits/images/credits.js';

/** Une photo de la planche, avec son crédit (Wikimedia Commons) */
export function photo(id, legende) {
  const c = CREDITS[id];
  if (!c) return null;
  return el('figure', { class: 'figure-sci' },
    el('img', { src: `rayons/robots/circuits/images/${c.fichier}`, alt: legende.replace(/<[^>]*>/g, ''), loading: 'lazy' }),
    el('figcaption', { html: `${legende} <small class="credit">Photo : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` }));
}

// ---------- le code des couleurs (sourcé : F.codeCouleurs) ----------
export const NOMS_COULEURS = ['noir', 'marron', 'rouge', 'orange', 'jaune', 'vert', 'bleu', 'violet', 'gris', 'blanc'];
/** Les anneaux d'une résistance : [1er chiffre, 2e chiffre, nombre de zéros] */
export function anneaux(R) {
  const e = Math.floor(Math.log10(R)) - 1;
  const d = Math.round(R / 10 ** e);
  return [Math.floor(d / 10), d % 10, e];
}
export const valeurAnneaux = ([a, b, z]) => (10 * a + b) * 10 ** z;
/** La résistance de protection d'une LED : (tension de la pile − seuil de la LED) ÷ courant, et la valeur de la boîte juste au-dessus */
export function resistanceLED(E, seuil, I) {
  const R = (E - seuil) / I;
  return { R, boite: VALEURS_R.find((v) => v >= R) ?? VALEURS_R[VALEURS_R.length - 1] };
}
export const EXEMPLE_LED = resistanceLED(PILES.neuf.E, SEUILS_LED.rouge, LED.Inormal); // 9 V, LED rouge, 20 mA → 360 Ω → 470 Ω

function grosseResistance(R) {
  const [a, b, z] = anneaux(R);
  const coul = [a, b, z].map((k) => TEINTES_ANNEAUX[k]);
  return `<svg viewBox="0 0 420 120" role="img" aria-label="une résistance avec ses anneaux de couleur">
<line x1="0" y1="60" x2="420" y2="60" stroke="#9a9a9a" stroke-width="6"/>
<rect x="90" y="25" width="240" height="70" rx="30" fill="#e8d3a8" stroke="#a88a5a" stroke-width="3"/>
${coul.map((c, i) => `<rect x="${130 + i * 40}" y="25" width="22" height="70" fill="${c}" stroke="#5559" />`).join('')}
<rect x="285" y="25" width="16" height="70" fill="${TEINTE_OR}"/>
<text x="141" y="115" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2620">1</text><text x="181" y="115" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2620">2</text><text x="221" y="115" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2620">zéros</text><text x="293" y="115" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2620">or</text></svg>`;
}

// ---------- les fiches ----------
const FICHES = [
  { id: 'pile', role: 'Elle pousse le courant : c\'est la source d\'énergie. Le côté + et le côté − ne sont pas pareils.', robot: 'Le « réservoir » du robot : des piles ou une batterie.', photo: 'pile-9v' },
  { id: 'fil', role: 'Il relie les pièces. Du cuivre (conducteur) dans du plastique (isolant).', robot: 'Partout ! Des dizaines de fils relient le cerveau aux moteurs et aux capteurs.' },
  { id: 'interrupteur', role: 'Il ouvre ou ferme la boucle. Il reste dans la position où on le laisse.', robot: 'Le bouton marche / arrêt.' },
  { id: 'poussoir', role: 'Un interrupteur qui ne reste fermé que tant qu\'on appuie.', robot: 'Un pare-chocs : quand le robot cogne un mur, le poussoir se ferme.' },
  { id: 'lampe', role: 'Un fil très fin chauffe tellement qu\'il brille.', robot: 'Rarement : les LED la remplacent.' },
  { id: 'led', role: 'Une petite lumière qui ne laisse passer le courant que dans un sens. Il lui faut une résistance.', robot: 'Les yeux qui s\'allument, les voyants, les capteurs de ligne.', photo: 'led' },
  { id: 'resistance', role: 'Elle freine le courant, juste ce qu\'il faut. Sa valeur est écrite en anneaux de couleur.', robot: 'Protéger les LED, régler les capteurs.', photo: 'resistances' },
  { id: 'diode', role: 'Un clapet : le courant passe dans un sens, pas dans l\'autre.', robot: 'Protéger le cerveau si on branche la pile à l\'envers.' },
  { id: 'moteur', role: 'Le courant le fait tourner. Dans l\'autre sens, il tourne à l\'envers.', robot: 'Les roues, les bras, les pinces.' },
  { id: 'buzzer', role: 'Il fait un son quand le courant passe.', robot: 'Le bip du robot qui recule ou qui a fini.', photo: 'buzzer' },
  { id: 'potentiometre', role: 'Une résistance qu\'on règle en tournant un bouton.', robot: 'Le bouton de vitesse, ou un capteur d\'angle dans un bras.', photo: 'potentiometre' },
  { id: 'photoresistance', role: 'Une résistance qui change avec la lumière : elle freine moins au soleil, plus dans le noir.', robot: 'Un œil très simple : sentir s\'il fait clair ou sombre.', photo: 'photoresistance' },
  { id: 'condensateur', role: 'Un petit réservoir qui se remplit et se vide très vite. En courant continu, une fois rempli, il ne laisse plus passer.', robot: 'Calmer les à-coups des moteurs.', photo: 'condensateurs' },
];

function boite(app, livre) {
  app.vider(); app.titre('La boîte des composants');
  const vus = new Set(livre.lire('fiches', []));
  const zoneFiche = el('div');
  const cartes = el('div', { class: 'cartes-elec' }, ...FICHES.map((f) => el('button', { class: 'carte-elec', 'data-fiche': f.id, onclick: () => ouvrir(f.id) }, el('span', { html: svgSymbole(f.id, { vue: 'dessin', allume: 1, ferme: true, hauteur: 80 }) }), el('b', {}, NOMS[f.id]))));
  function ouvrir(id) {
    const f = FICHES.find((x) => x.id === id);
    for (const c of cartes.children) c.setAttribute('aria-pressed', String(c.dataset.fiche === id));
    vus.add(id); livre.garder('fiches', [...vus]);
    zoneFiche.replaceChildren(el('div', { class: 'fiche-elec' }, el('h4', {}, NOMS[f.id]),
      el('div', { class: 'deux-vues' }, el('div', { html: `${svgSymbole(f.id, { vue: 'dessin', allume: 1, ferme: true, hauteur: 80, largeur: 120 })}<br>à quoi ça ressemble (dessin)` }), el('div', { html: `${svgSymbole(f.id, { allume: 1, ferme: true, hauteur: 80, largeur: 120 })}<br>son symbole` })),
      el('p', {}, el('b', {}, 'À quoi ça sert : '), f.role), el('p', {}, el('b', {}, 'Dans un robot : '), f.robot), f.photo ? photo(f.photo, `Pour de vrai : ${NOMS[f.id]}.`) : null));
    livre.signaler('fiche', { n: vus.size });
    if (vus.size === FICHES.length) livre.reussir('fiches');
  }
  app.corps.append(cartes, zoneFiche);
  app.boite = { ouvrir };
}

// ---------- le jeu des anneaux ----------
function jeuAnneaux(app, livre) {
  app.vider(); app.titre('Le jeu des anneaux');
  const etat = { score: livre.lire('anneaux', 0), R: 0, fini: false };
  const dessinR = el('div', { class: 'anneaux-jeu' });
  const choix = el('div', { class: 'choix-elec' });
  const info = phrase('');
  const score = el('div', { class: 'score-elec' });
  const legende = el('details', { class: 'aide-lire' }, el('summary', {}, '🎨 Le tableau des couleurs'),
    el('p', { html: NOMS_COULEURS.map((n, k) => `<span class="couleur-anneau" style="background:${TEINTES_ANNEAUX[k]}"></span> ${n} = ${k}`).join(' · ') }));
  function nouvelle() {
    const valeurs = [10, 22, 33, 47, 68, 100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 4700, 10000, 47000];
    etat.R = valeurs[hasard(valeurs.length)];
    const [a, b, z] = anneaux(etat.R);
    dessinR.innerHTML = grosseResistance(etat.R);
    const pieges = new Set([etat.R, (10 * b + a) * 10 ** z, (10 * a + b) * 10 ** (z + 1), (10 * a + b) * 10 ** Math.max(0, z - 1), (10 * a + b + 1) * 10 ** z]);
    const options = melanger([...pieges].filter((v) => v !== etat.R)).slice(0, 3).concat(etat.R);
    choix.replaceChildren(...melanger(options).map((v) => el('button', { 'data-valeur': v, onclick: (e) => repondre(v, e.currentTarget) }, ohms(v))));
    info.textContent = 'Quelle est la valeur de cette résistance ?';
  }
  function repondre(v, b) {
    for (const x of choix.children) x.disabled = true;
    const [a, c, z] = anneaux(etat.R);
    const lecture = `${NOMS_COULEURS[a]} = ${a}, ${NOMS_COULEURS[c]} = ${c}, puis ${NOMS_COULEURS[z]} = ${z} zéro${z > 1 ? 's' : ''} : ${10 * a + c}${'0'.repeat(z)} Ω = ${ohms(etat.R)}.`;
    if (v === etat.R) { b.classList.add('bon'); etat.score++; info.innerHTML = `🎉 Juste ! ${lecture}`; } else { b.classList.add('faux'); choix.querySelector(`[data-valeur="${etat.R}"]`).classList.add('bon'); info.innerHTML = `Pas celle-là. ${lecture}`; }
    livre.garder('anneaux', etat.score); majScore();
    if (etat.score >= 5) { livre.reussir('anneaux'); livre.signaler('cinq'); }
  }
  const majScore = () => { score.textContent = `Bonnes réponses : ${etat.score}${etat.score >= 5 ? ' — tu sais lire les résistances ! 🏅' : ' (5 pour la médaille)'}`; };
  app.corps.append(dessinR, info, choix, el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: nouvelle }, '🎲 Une autre résistance'), score), legende);
  app.anneaux = { etat, nouvelle, bonne: () => choix.querySelector(`[data-valeur="${etat.R}"]`).click() };
  nouvelle(); majScore();
}

// ---------- la calculatrice de la LED ----------
function calculLED(app, livre) {
  app.vider(); app.titre('Quelle résistance pour ma LED ?');
  const etat = { pile: 'neuf', couleur: 'rouge', I: 20 };
  const sortie = el('div', { class: 'grands-sci' });
  const detail = phrase('');
  const choix = (titre, valeurs, cle, fmt) => el('label', { class: 'rangee' }, titre, el('select', { 'aria-label': titre, onchange: (e) => { etat[cle] = cle === 'I' ? +e.target.value : e.target.value; maj(); } }, ...valeurs.map((v) => el('option', { value: v, selected: v === etat[cle] }, fmt(v)))));
  function maj() {
    const E = PILES[etat.pile].E, s = SEUILS_LED[etat.couleur], I = etat.I / 1000;
    if (E <= s) { sortie.innerHTML = '<div>résultat<b>impossible</b></div>'; detail.innerHTML = `La pile (${String(E).replace('.', ',')} V) pousse moins fort que le seuil de la LED ${etat.couleur} (${String(s).replace('.', ',')} V dans notre modèle) : elle ne s'allumera pas, avec ou sans résistance.`; return; }
    const r = resistanceLED(E, s, I);
    sortie.innerHTML = `<div>calcul<b>${ohms(r.R)}</b></div><div>dans la boîte, prends<b>${ohms(r.boite)}</b></div>`;
    detail.innerHTML = `(${String(E).replace('.', ',')} V − ${String(s).replace('.', ',')} V) ÷ ${String(I).replace('.', ',')} A = ${ohms(r.R)}. On prend la valeur de la boîte <b>juste au-dessus</b> : un peu moins de courant, la LED brille un peu moins mais ne risque rien.`;
    livre.signaler('calcul', r);
  }
  app.corps.append(choix('Pile :', Object.keys(PILES), 'pile', (k) => PILES[k].nom), choix('LED :', Object.keys(SEUILS_LED), 'couleur', (k) => k), choix('Courant voulu :', [2, 10, 20], 'I', (v) => `${v} mA`), sortie, detail);
  maj();
}

// ---------- quiz ----------
export const QUIZ = [
  { q: 'Quelle pièce freine le courant ?', r: ['la résistance', 'la pile', 'le fil'], e: 'La résistance freine : c\'est même son nom.' },
  { q: 'Une LED branchée à l\'envers…', r: ['reste éteinte', 'brille plus fort', 'brille pareil'], e: 'Une LED ne laisse passer le courant que dans un sens.' },
  { q: 'Pourquoi met-on une résistance avec une LED ?', r: ['pour qu\'elle ne grille pas', 'pour changer sa couleur', 'pour qu\'elle clignote'], e: 'Sans résistance, trop de courant passe dans la LED.' },
  { q: 'Rouge, rouge, marron : combien d\'ohms ?', r: ['220 Ω', '22 Ω', '2 200 Ω'], e: 'Rouge = 2, rouge = 2, marron = 1 zéro : 220 Ω.' },
  { q: 'Quelle pièce est un clapet qui ne laisse passer que dans un sens ?', r: ['la diode', 'le condensateur', 'le potentiomètre'], e: 'La diode, comme un clapet anti-retour.' },
  { q: 'Quel capteur change avec la lumière ?', r: ['la photorésistance', 'le buzzer', 'l\'interrupteur'], e: 'La photorésistance freine moins quand il y a de la lumière.' },
  { q: 'Quelle patte d\'une LED va vers le + ?', r: ['la plus longue', 'la plus courte', 'n\'importe laquelle'], e: 'La patte longue va vers le +.' },
  { q: 'Le pare-chocs d\'un robot, c\'est souvent…', r: ['un bouton-poussoir', 'une lampe', 'une pile'], e: 'Quand le robot cogne, le poussoir se ferme : le cerveau le sent.' },
];
function quiz(app, livre) {
  app.vider(); app.titre('Le quiz de la boîte');
  let k = 0, bons = 0;
  const zone = el('div');
  function poser() {
    if (k >= QUIZ.length) {
      zone.replaceChildren(phrase(`🏁 Fini : <b>${bons} sur ${QUIZ.length}</b>. ${bons >= 6 ? 'Bravo, tu connais ta boîte !' : 'Relis les fiches et réessaie !'}`), el('button', { class: 'principal', onclick: () => { k = 0; bons = 0; poser(); } }, 'Recommencer le quiz'));
      if (bons >= 6) livre.reussir('quiz');
      livre.signaler('fini', { bons });
      return;
    }
    const Q = QUIZ[k];
    const info = phrase('');
    const boutons = melanger(Q.r).map((r) => el('button', { 'data-rep': r, onclick: (e) => {
      for (const b of boutons) b.disabled = true;
      const ok = r === Q.r[0];
      if (ok) bons++;
      e.currentTarget.classList.add(ok ? 'bon' : 'faux');
      boutons.find((b) => b.dataset.rep === Q.r[0]).classList.add('bon');
      info.innerHTML = `${ok ? '✅' : '❌'} ${Q.e}`;
      zone.append(el('button', { class: 'principal', onclick: () => { k++; poser(); } }, 'Question suivante ▶'));
    } }, r));
    zone.replaceChildren(el('p', {}, el('b', {}, `Question ${k + 1} sur ${QUIZ.length} : `), Q.q), el('div', { class: 'choix-elec' }, ...boutons), info);
  }
  app.corps.append(zone);
  app.quiz = { repondreJuste() { zone.querySelector(`[data-rep="${QUIZ[k].r[0]}"]`)?.click(); zone.querySelector('button.principal')?.click(); } };
  poser();
}

function bacPage(app, livre, titre, circuit, options = {}, surveiller) {
  app.vider(); app.titre(titre);
  app.bac = creerBac(app.corps, { colonnes: 5, lignes: 3, circuit, ...options, quand: (ev, d) => { if (ev === 'grille') { livre.signaler('grille'); livre.dire('💥 La LED a grillé : beaucoup trop de courant ! Touche-la avec ✋ pour en mettre une neuve.', 'erreur'); } if (surveiller) surveiller(ev, d, livre); } });
}

export default {
  titre: 'La boîte des composants',
  sousTitre: 'les pièces des robots, une par une',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'La boîte', titre: 'Ouvre la boîte',
      texte: `<p>Voici les pièces qu'on trouve dans une boîte d'électronique (on les appelle des <b>composants</b>). Chacune a :</p>
<ul><li>une <b>forme</b> pour de vrai (le dessin, parfois une photo) ;</li><li>un <b>symbole</b> pour les schémas ;</li><li>un <b>rôle</b> dans le circuit.</li></ul>
<p>Touche chaque carte pour lire sa fiche. Il y en a ${FICHES.length}.</p>
<button class="montre" data-action="led">Montre-moi la LED</button>
<p data-quand="fiche" class="cache">Les symboles servent à dessiner des schémas : ils sont expliqués dans ${LIENS.livre('lire-schema', 'Lire un schéma')}.</p>
${SECURITE_BASE}`,
      entree(app, livre) { boite(app, livre); },
      actions: { led(app) { app.boite.ouvrir('led'); } },
    },
    {
      chapitre: 'Résistances', titre: 'La résistance et ses anneaux',
      texte: `<p>Une ${MOTS.resistance} est un petit cylindre avec deux pattes. Elle freine le courant, d'un nombre d'<b>ohms</b> choisi.</p>
<p>Son symbole, en Europe, est un petit rectangle. Il vient du temps où une résistance était un long fil enroulé ${src('schemaResistanceFil')}.</p>
<p>La valeur est trop longue à écrire sur un si petit objet : on la peint en <b>anneaux de couleur</b>. Chaque couleur est un chiffre ${src('codeCouleurs')} :</p>
<p>noir 0, marron 1, rouge 2, orange 3, jaune 4, vert 5, bleu 6, violet 7, gris 8, blanc 9.</p>
<p>On lit : <b>1er anneau</b> = 1er chiffre, <b>2e anneau</b> = 2e chiffre, <b>3e anneau</b> = combien de zéros on ajoute. Un anneau <b>doré</b> à part dit que la valeur est juste à 5 % près ${src('codeOr')}.</p>
<p>Exemple : jaune, violet, rouge → 4, 7, et 2 zéros → 4 700 Ω.</p>
<p>De rouge à violet, c'est l'ordre de l'arc-en-ciel ! ${src('codeCouleurs', 'source')}</p>`,
      entree(app) {
        app.vider(); app.titre('Jaune, violet, rouge : 4 700 Ω');
        app.corps.append(el('div', { class: 'anneaux-jeu', html: grosseResistance(4700) }), phrase('Dessin : une résistance agrandie. Les vraies font à peine la longueur d\'un grain de riz.', 'etiquette'), photo('resistances', 'Des résistances pour de vrai, collées sur un ruban.') || '');
      },
    },
    {
      chapitre: 'Résistances', titre: 'Le jeu des anneaux',
      texte: `<p>À toi de lire ! Une résistance apparaît : trouve sa valeur parmi les propositions.</p>
<p>Méthode : écris les deux premiers chiffres, puis ajoute autant de zéros que le chiffre du 3e anneau.</p>
<p>Attention aux pièges : les deux chiffres inversés, un zéro de trop…</p>
<p>Le tableau des couleurs est caché sous la résistance si tu en as besoin. Les électroniciens anglais ont même une phrase pour s'en souvenir ${src('codeMoyen')} ; à toi d'inventer la tienne en français !</p>
<p data-quand="cinq" class="cache">🏅 Cinq bonnes réponses : tu lis les résistances comme un électronicien !</p>`,
      entree(app, livre) { jeuAnneaux(app, livre); },
    },
    {
      chapitre: 'La LED', titre: 'La LED : une lumière à sens unique',
      texte: `<p>Une ${MOTS.led} a deux pattes : la <b>longue</b> va vers le <b>+</b>, la courte vers le <b>−</b>. À l'envers, elle reste éteinte.</p>
<p>Sur le plan de travail : une pile de 9 V et une LED rouge, <b>sans résistance</b>.</p>
<p>🤔 <b>Parie :</b> que va-t-il se passer ?</p>
<button class="montre" data-action="brancher">Montre-moi</button>
<div data-quand="grille" class="cache"><p>💥 Elle grille ! Une LED, une fois allumée, ne freine presque plus le courant. Sans rien pour le limiter, il devient beaucoup trop fort.</p>
<p>C'est pour ça qu'on met <b>toujours</b> une résistance avec une LED ${src('ledResistanceSerie')}.</p></div>`,
      entree(app, livre) { bacPage(app, livre, 'Une LED sans résistance', chemin(TOUR, { 3: { type: 'led', couleur: 'rouge' }, 7: null, 11: { type: 'pile', pile: 'neuf', inverse: true } }), { outils: ['fil', 'resistance'] }); },
      actions: { brancher(app) { app.bac.poser({ type: 'fil', de: [4, 2], vers: [3, 2] }); } },
    },
    {
      chapitre: 'La LED', titre: 'Avec sa résistance',
      texte: `<p>Même LED, même pile… mais avec une résistance de 470 Ω.</p>
<p>Mesure le courant dans la LED (🌊 Courant, puis touche la LED). Une petite LED est faite pour quelques milliampères : 2, 10 ou 20 mA sont courants ${src('ledCourants')}.</p>
<p>Essaie de <b>retourner</b> la LED (🔄) : elle s'éteint. Retourne-la encore : elle se rallume.</p>
<button class="montre" data-action="mesurer">Montre-moi</button>
${modele(`Dans notre labo, la LED suit un ${MOTS.modele} « à seuil » : en dessous d'une certaine tension (environ 1,8 V pour la rouge) elle ne laisse rien passer, au-dessus elle s'allume. Une vraie LED commence à briller doucement un peu avant. Et notre LED grille au-delà de 50 mA : c'est une règle du jeu, une vraie LED supporte plus ou moins selon son modèle.`)}`,
      entree(app, livre) { bacPage(app, livre, 'Une LED et sa résistance', PLANS.led, { outils: ['fil', 'resistance', 'led'] }); app.bac.outil('mesureA'); },
      actions: { mesurer(app) { app.bac.mesurerI(app.bac.trouver('led')[0].id); } },
    },
    {
      chapitre: 'La LED', titre: 'Calculer la résistance',
      texte: `<p>Comment savoir quelle résistance choisir ? Les électroniciens font ce calcul ${src('ledCalcul')} :</p>
<p style="text-align:center"><b>résistance = (tension de la pile − seuil de la LED) ÷ courant voulu</b></p>
<p>Le seuil dépend de la couleur. Pour une LED rouge, c'est entre 1,63 et 2,03 V ${src('ledRouge')} ; pour une bleue, entre 2,48 et 3,7 V ${src('ledBleue')}. Plus la lumière va vers le bleu, plus le seuil est haut ${src('ledCouleurVf')}.</p>
<p>Exemple : pile de 9 V, LED rouge (1,8 V dans notre modèle), 20 mA = 0,02 A :<br>(9 − 1,8) ÷ 0,02 = 360 Ω. La boîte n'a pas 360 Ω : on prend la valeur juste au-dessus, 470 Ω.</p>
<p>Essaie d'autres piles et d'autres couleurs dans l'appli. Que se passe-t-il avec une pile ronde et une LED bleue ?</p>`,
      entree(app, livre) { calculLED(app, livre); },
    },
    {
      chapitre: 'Les autres', titre: 'La diode, un clapet',
      texte: `<p>La LED est une sorte de <b>diode</b> (le D de LED). Une diode simple ne fait pas de lumière : elle laisse passer le courant dans <b>un seul sens</b> ${src('diodeSens')}.</p>
<p>Avec le modèle de l'eau, c'est un <b>clapet anti-retour</b> ${src('diodeClapet')} : une petite porte qui s'ouvre quand l'eau pousse dans le bon sens, et se ferme dans l'autre.</p>
<p>Retourne la diode (🔄) et regarde la lampe.</p>
<button class="montre" data-action="retourner">Montre-moi</button>
<p>À quoi ça sert dans un robot ? Si quelqu'un met les piles à l'envers, une diode bloque le courant et protège le petit cerveau électronique.</p>`,
      entree(app, livre) { bacPage(app, livre, 'Une diode et une lampe', chemin(TOUR, { 2: { type: 'diode' }, 3: { type: 'lampe' }, 11: { type: 'pile', pile: 'plate', inverse: true } }), { outils: ['fil'] }); app.bac.outil('retourner'); },
      actions: { retourner(app) { app.bac.retourner(app.bac.trouver('diode')[0].id); } },
    },
    {
      chapitre: 'Les autres', titre: 'Un œil très simple',
      texte: `<p>Une <b>photorésistance</b> est une résistance qui change avec la lumière : au soleil elle freine peu, dans le noir elle freine beaucoup.</p>
<p>Ici, elle est en série avec une LED. Touche-la (✋) pour faire « jour » ou « nuit ».</p>
<button class="montre" data-action="nuit">Montre-moi</button>
<p data-quand="nuit" class="cache">Dans le noir, la LED s'éteint presque : la photorésistance freine tant que le courant devient minuscule. Le robot qui « voit » la lumière utilise ce genre de capteur (voir la planche 👁️ Sentir).</p>
${modele('Notre photorésistance va de 1 kΩ (plein jour) à 100 kΩ (noir) : ce sont des réglages du modèle, chaque vraie photorésistance a ses propres valeurs.')}`,
      entree(app, livre) {
        bacPage(app, livre, 'Photorésistance et LED', chemin(TOUR, { 2: { type: 'photoresistance', lumiere: 1 }, 3: { type: 'led', couleur: 'verte' }, 11: { type: 'pile', pile: 'neuf', inverse: true } }), { outils: ['fil'] }, (ev, d, l) => { if (ev === 'touche' && d.type === 'photoresistance' && d.lumiere < 0.5) l.signaler('nuit'); });
        app.bac.outil('toucher');
      },
      actions: { nuit(app) { app.bac.toucherPiece(app.bac.trouver('photoresistance')[0].id); } },
    },
    {
      chapitre: 'Quiz', titre: 'Le quiz de la boîte',
      texte: `<p>Huit questions pour vérifier que tu connais ta boîte. Tu peux revenir aux pages précédentes à tout moment.</p>
<p>Après le quiz : ${LIENS.livre('lire-schema', 'Lire un schéma')}, puis le grand ${LIENS.livre('labo-circuits', 'Labo des circuits')}.</p>
${securite('Pour de vrai : une LED de 5 mm, une pile, une résistance, avec un adulte. Jamais de LED directement sur une pile de 9 V !')}`,
      entree(app, livre) { quiz(app, livre); },
    },
  ],
};
