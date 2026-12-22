// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La jonction PN : la diode » (planche 🔬 Dans la puce) : la zone vide, le sens passant et le sens bloqué,
// le seuil (et pourquoi la LED du labo en a un), la LED (électrons qui tombent dans des trous), la photodiode.
import { el } from '../../../commun/outils.js';
import { appli, modele, phrase, pari, hypothesePage, apresHypothese, MOTS, LIENS, reglette, photo } from '../puce/dessins.js';
import { F, src } from '../puce/faits.js';
import { creerJonction, texteCourant, R_JONCTION } from '../puce/jonction.js';
import { courbeIV } from '../puce/courbe.js';
import { MATERIAUX, courantSaturation, courantDiode } from '../puce/composant.js';
import { SEUILS_LED } from '../circuits/pieces.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const v = (x) => String(x).replace('.', ',');
/** Le courant de la jonction du livre (matériau, résistance en série R_JONCTION), en ampères */
export const courantJonction = (m) => (V) => courantDiode(V, courantSaturation(MATERIAUX[m].seuil), R_JONCTION, 1);

/** La jonction, sa réglette de pile, et (si demandé) les boutons de matériau et la courbe */
function banc(app, livre, titre, { Vmin = 0, Vmax = 3, V = 0, materiaux = null, courbe = false, lumiere = false } = {}) {
  app.vider(); app.titre(titre);
  let m = materiaux ? materiaux[0] : 'silicium';
  const info = phrase('');
  app.jonction = creerJonction(app.corps, { materiau: m, quand: (ev, d) => {
    if (ev !== 'calcul') return;
    info.innerHTML = `Courant : <b>${texteCourant(d.affiche)}</b>. ${d.brille ? `💡 La jonction brille : lumière ${MATERIAUX[m].lumiere} !` : ''}`;
    if (d.V > 0 && d.I > 0.001) livre.signaler('passe', d);
    if (d.V < -1) livre.signaler('bloque', d);
    if (d.brille) livre.signaler('lumiere', { m });
    if (app.courbe) app.courbe.point(d.V);
  } });
  if (materiaux) {
    const boutons = materiaux.map((k) => el('button', { 'data-materiau': k, 'aria-pressed': String(k === m), onclick: () => {
      m = k; for (const b of boutons) b.setAttribute('aria-pressed', String(b.dataset.materiau === k));
      app.jonction.materiau(k); if (app.courbe) { app.courbe.retracer(courantJonction(k)); app.courbe.point(app.jonction.etat.V); }
      livre.signaler('materiau', { m: k });
    } }, `${MATERIAUX[k].symbole} : ${MATERIAUX[k].nom}`));
    app.corps.prepend(el('div', { class: 'outils-puce' }, ...boutons));
  }
  app.pile = reglette('🔋 Pile :', { min: Vmin, max: Vmax, pas: 0.1, valeur: V, format: (x) => `${v(x.toFixed(1))} V`, change: (x) => app.jonction.tension(x) });
  app.corps.append(app.pile.boite, info);
  if (lumiere) {
    const b = el('button', { 'data-lumiere': '1', 'aria-pressed': 'false', onclick: () => { const oui = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(oui)); app.jonction.eclairer(oui); if (oui) livre.signaler('eclaire'); } }, '☀️ Allumer la lumière');
    app.corps.append(el('div', { class: 'outils-puce' }, b));
  }
  if (courbe) {
    app.courbe = courbeIV({ Vmin, Vmax, Imax: 25, courant: courantJonction(m), aide: [
      'Ce graphique raconte une expérience : on règle la pile, et on mesure le courant.',
      'En bas, de gauche à droite : la tension de la pile, en volts. À gauche de 0, la pile est retournée (le + du côté N).',
      'En hauteur : le courant qui passe, en milliampères. Tout en bas = rien ne passe.',
      'La ligne bleue donne la réponse pour chaque réglage. Le point rouge, c\'est ton réglage de maintenant.',
      'À gauche et jusqu\'à un peu plus de 0,5 V, la ligne reste collée en bas : rien ne passe. Puis elle se redresse d\'un coup : c\'est le « genou » de la diode, son seuil.',
      'Touche le graphique : une phrase te dit ce qui se passe à cet endroit.',
    ] });
    app.corps.append(app.courbe.boite);
  }
  app.jonction.tension(V);
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'La jonction PN : la diode',
  sousTitre: 'quand une zone N touche une zone P',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'La jonction', titre: 'P contre N',
      texte: `<p>Dans un même cristal, on dope la moitié gauche au <b>bore</b> (zone P, pleine de trous) et la moitié droite au <b>phosphore</b> (zone N, pleine d'électrons libres). L'endroit où elles se touchent s'appelle la ${MOTS.jonction}.</p>
<p>Que se passe-t-il à la frontière ? Les électrons libres de N, tout près, tombent dans les trous de P. Pouf : électron et trou disparaissent ensemble.</p>
<p>Il se forme une mince ${MOTS.zoneVide} : il n'y reste que les atomes ajoutés, chargés et immobiles (des − côté P, des + côté N) ${src('zoneIons')}. Rien pour porter le courant ${src('zoneVide')}.</p>
<button class="montre" data-action="former">Montre-moi la zone vide se former</button>
<p class="cache" data-quand="forme">Les + et les − de la zone vide forment une petite barrière : les électrons de N sont repoussés par les − du côté P. La zone arrête de grandir.</p>`,
      entree(app, livre) { banc(app, livre, 'Une jonction, sans pile'); app.pile.boite.style.display = 'none'; },
      actions: { former(app, livre) { app.jonction.former(); setTimeout(() => livre.signaler('forme'), 2000); } },
    },
    {
      chapitre: 'La jonction', titre: 'La pile dans le bon sens',
      texte: `<p>Branchons la pile : le <b>+</b> du côté P, le <b>−</b> du côté N. C'est le <b>sens passant</b> ${src('directe')}.</p>
<p>Monte la tension doucement avec la réglette, et regarde la zone vide.</p>
<button class="montre" data-action="monter">Montre-moi</button>
<div class="cache" data-quand="passe"><p>La pile pousse les électrons de N et les trous de P vers la jonction : la zone vide <b>rétrécit</b>. Quand elle est assez mince, les électrons la traversent ${src('directeTraverse')} et rencontrent les trous de l'autre côté. Le courant passe !</p></div>`,
      entree(app, livre) {
        banc(app, livre, 'Sens passant : + du côté P', { Vmin: 0, Vmax: 3 });
        app.corps.prepend(pari(app, livre, 'Avec seulement 0,3 V, le courant passe-t-il ?', [{ v: 'oui', t: 'Oui' }, { v: 'non', t: 'Non, presque pas' }], () => { app.pile.mettre(0.3); },
          { id: 'seuil-03', reponse: 'non',
            rappel: 'Entre P et N, la zone vide fait une petite barrière : ses + et ses − repoussent les électrons.',
            pourquoi: [
              { v: 'barriere', t: '0,3 V, c\'est trop faible pour écraser la zone vide', juste: true },
              { v: 'sens', t: 'La pile est dans le bon sens, donc ça passe', retour: 'Le bon sens est nécessaire… mais pas suffisant : il faut aussi pousser assez fort pour amincir la barrière.' },
            ],
            comparer: (v, vrai, { defaut }) => `${defaut} Monte maintenant la réglette doucement : à partir de quand le courant passe-t-il ?` }, [app.pile.entree]));
      },
      actions: { monter(app, livre) { apresHypothese(app, livre, () => app.pile.mettre(2)); } },
    },
    {
      chapitre: 'La jonction', titre: 'Et à l\'envers ?',
      texte: `<p>Retournons la pile : le <b>+</b> du côté N, le <b>−</b> du côté P.</p>
<div data-hypothese="envers"></div>
<p>Puis descends la réglette sous zéro.</p>
<div class="cache" data-quand="bloque"><p>La pile tire les électrons de N vers la droite et les trous de P vers la gauche, loin de la jonction : la zone vide <b>s'élargit</b>. Presque rien ne passe ${src('inverse')}.</p>
<p>Les électrons passent facilement de N vers P, mais pas de P vers N ${src('jonctionSens')} : la jonction est un <b>clapet</b>. C'est exactement la <b>diode</b> de ${LIENS.livre('composants', 'La boîte des composants')} !</p></div>
<button class="montre" data-action="envers">Montre-moi</button>
<p>Si on poussait <b>beaucoup</b> plus fort à l'envers, la diode finirait par laisser passer d'un coup ${src('claquage')} : on ne fait pas ça avec une diode ordinaire.</p>`,
      entree(app, livre) {
        banc(app, livre, 'À l\'envers : + du côté N', { Vmin: -4.5, Vmax: 3 });
        hypothesePage(app, livre, {
          id: 'envers', question: 'La pile à l\'envers (+ du côté N), qu\'est-ce qui passe ?',
          rappel: 'Dans le bon sens, la pile pousse les électrons de N et les trous de P vers la jonction : la zone vide rétrécit et le courant passe.',
          choix: [{ v: 'pareil', t: 'Le courant passe pareil', icone: '➡️' }, { v: 'moins', t: 'Il passe un peu moins', icone: '↘️' }, { v: 'rien', t: 'Presque rien ne passe', icone: '⛔' }],
          pourquoi: [
            { v: 'eloigne', t: 'À l\'envers, la pile les éloigne : la zone vide grandit', juste: true },
            { v: 'fil', t: 'Le courant passe dans les deux sens, comme dans un fil', retour: 'Dans un fil, oui. Mais une jonction n\'est pas un fil : elle a une zone vide au milieu, et le sens de la pile compte.' },
          ],
          reponse: 'rien',
          reveler: (v, { restaure }) => { if (!restaure) app.pile.mettre(-4.5); },
        }, [app.pile.entree]);
      },
      actions: { envers(app, livre) { apresHypothese(app, livre, () => app.pile.mettre(-4.5)); } },
    },
    {
      chapitre: 'Le seuil', titre: 'La courbe et le seuil',
      texte: `<p>Mesurons le courant pour chaque réglage de pile et dessinons le tout : c'est la <b>courbe</b> de la diode. Bouge la réglette : le point rouge suit.</p>
<p>Sous un certain « seuil », presque rien ne passe. Au-dessus, le courant monte très vite. Pour une diode en silicium, ce seuil est entre <b>${v(F.seuilSilicium.v[0])} et ${v(F.seuilSilicium.v[1])} V</b> ${src('seuilSilicium')}.</p>
<p>🔌 <b>Voilà pourquoi</b> la diode du ${LIENS.livre('labo-circuits', 'Labo des circuits')} a un seuil de 0,7 V : c'est la barrière de sa zone vide qu'il faut d'abord vaincre.</p>
<p>En vrai, il n'y a pas de seuil tout net : la courbe se redresse doucement, comme un genou ${src('diodeDouce')}. Le « seuil » est une façon simple de résumer ce genou.</p>
<button class="montre" data-action="genou">Montre-moi le genou</button>`,
      entree(app, livre) { banc(app, livre, 'La courbe de la diode en silicium', { Vmin: -1.5, Vmax: 2.5, V: 0.5, courbe: true }); },
      actions: { genou(app) { app.pile.mettre(0.7); } },
    },
    {
      chapitre: 'La LED', titre: 'La LED : des électrons qui tombent',
      texte: `<p>Quand le courant passe, les électrons « tombent » dans les trous. En tombant, ils lâchent un peu d'énergie. Dans certains matériaux, cette énergie sort en <b>lumière</b> : un ${MOTS.photon} ${src('ledRecombine')}. C'est une <b>LED</b> !</p>
<p>La couleur dépend de la hauteur de la chute, donc du <b>matériau</b> ${src('ledCouleur')} :</p>
<ul><li>le <b>silicium</b> ne fait (presque) pas de lumière ${src('siIndirect')} ;</li>
<li>l'<b>arséniure-phosphure de gallium</b> (GaAsP) fait du <b>rouge</b>, avec un seuil entre ${v(F.ledRouge.v[0])} et ${v(F.ledRouge.v[1])} V ${src('ledRouge')} ;</li>
<li>le <b>nitrure de gallium-indium</b> (InGaN) fait du <b>bleu</b>, avec un seuil entre ${v(F.ledBleue.v[0])} et ${v(F.ledBleue.v[1])} V ${src('ledBleue')}.</li></ul>
<p>💡 <b>Voilà pourquoi la LED a un seuil</b>, et pourquoi il change avec la couleur : plus la chute est haute, plus la lumière va vers le bleu, et plus il faut pousser fort ${src('seuilLED')}. Dans le labo, la LED rouge a un seuil de ${v(SEUILS_LED.rouge)} V et la bleue de ${v(SEUILS_LED.bleue)} V.</p>
<button class="montre" data-action="rouge">Montre-moi la LED rouge</button>`,
      entree(app, livre) { banc(app, livre, 'Trois matériaux, une jonction', { Vmin: 0, Vmax: 4.5, materiaux: ['silicium', 'rouge', 'bleu'], courbe: true }); },
      actions: { rouge(app) { app.corps.querySelector('[data-materiau="rouge"]').click(); app.pile.mettre(3); } },
    },
    {
      chapitre: 'La LED', titre: 'La lumière fait du courant',
      texte: `<p>Ça marche aussi dans l'autre sens ! Si de la lumière tombe sur la zone vide, un ${MOTS.photon} peut arracher un électron et créer une paire électron + trou ${src('photodiode')}.</p>
<p>Les + et les − de la zone vide poussent aussitôt l'électron vers N et le trou vers P : un petit courant naît, sans pile ${src('photodiodeCourant')}. C'est une <b>photodiode</b> : un œil électronique.</p>
<p>En très grand, c'est un <b>panneau solaire</b> ${src('solaire')} !</p>
<p>La <b>photorésistance</b> de ${LIENS.livre('composants', 'La boîte des composants')} marche presque pareil : la lumière y libère des électrons ${src('photoresistance')}, alors elle freine beaucoup moins au soleil que dans le noir ${src('photoresistanceValeurs')}. Tu l'avais vu dans le livre 1 : la lumière, comme la chaleur, libère des électrons.</p>
<button class="montre" data-action="eclairer">Montre-moi</button>`,
      entree(app, livre) { banc(app, livre, 'Une photodiode', { Vmin: 0, Vmax: 0, lumiere: true }); app.pile.boite.style.display = 'none'; },
      actions: { eclairer(app) { const b = app.corps.querySelector('[data-lumiere]'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); } },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on a appris',
      texte: `<ul><li>Là où N touche P, une <b>zone vide</b> se forme : une petite barrière.</li>
<li>Pile dans le bon sens (+ du côté P) : la barrière s'amincit, le courant passe, au-dessus d'un <b>seuil</b>.</li>
<li>À l'envers : la barrière grandit, rien ne passe. C'est une <b>diode</b>.</li>
<li>Dans certains matériaux, les électrons qui tombent dans les trous font de la <b>lumière</b> : une <b>LED</b>. Et la lumière peut faire du courant : une <b>photodiode</b>.</li></ul>
${modele(`Notre zone vide est dessinée simplement, et le courant est calculé avec la vraie loi des diodes, mais avec des réglages choisis (une résistance de ${R_JONCTION} Ω en série, le seuil de chaque matériau pris dans sa fourchette sourcée). Les grands utilisent un modèle plus précis ; celui-ci est utile. ${LIENS.vraiUtile}`)}
<p>Et si on mettait <b>deux</b> jonctions dos à dos, N-P-N ? ${LIENS.livre('transistor', 'Le transistor, un robinet à électrons')}.</p>`,
      entree(app) { app.vider(); app.titre('Des diodes et des LED pour de vrai'); app.corps.append(photo('transistors', 'Des transistors : comme les diodes et les LED, ils sont faits de zones N et P. On les découvre dans le livre suivant.')); },
    },
  ],
};
