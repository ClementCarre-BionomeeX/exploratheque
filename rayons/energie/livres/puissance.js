// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Énergie et puissance » : le watt (joules par seconde), lampe contre bouilloire, ton corps de 100 W,
// chauffer l'eau des pâtes, le kilowattheure de la facture, les calories, et watts = volts × ampères.
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, grands, nb, joules, barres, commentLire } from '../commun.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

const PUISSANCE = mot('puissance', 'La vitesse à laquelle on utilise (ou on fournit) de l\'énergie : combien de joules par seconde.');
const BOUILLOIRE = 2000; // W : une bouilloire du bas de la fourchette sourcée (2 à 3 kW)
const APPAREILS = [
  { id: 'led', icone: '💡', t: 'lampe LED', w: F.pLed.v, cle: 'pLed' },
  { id: 'cerveau', icone: '🧠', t: 'ton cerveau', w: Math.sqrt(F.pCerveau.v[0] * F.pCerveau.v[1]), cle: 'pCerveau', texte: `${F.pCerveau.v[0]} à ${F.pCerveau.v[1]} W` },
  { id: 'ampoule', icone: '🔆', t: 'ampoule à filament', w: F.pAmpoule.v, cle: 'pAmpoule' },
  { id: 'corps', icone: '🧍', t: 'un adulte au repos', w: F.pRepos.v, cle: 'pRepos' },
  { id: 'velo', icone: '🚴', t: 'pédaler (vélo d\'appartement)', w: F.pVelo.v, cle: 'pVelo' },
  { id: 'microondes', icone: '📦', t: 'four à micro-ondes', w: F.pMicroondes.v, cle: 'pMicroondes' },
  { id: 'bouilloire', icone: '🫖', t: 'bouilloire', w: BOUILLOIRE, cle: 'bouilloireKw', texte: '2 000 à 3 000 W' },
];
const app_ = (id) => APPAREILS.find((a) => a.id === id);

// ---------- Page 1 : le compteur de joules ----------
function pageCompteur(app, livre) {
  app.vider(); app.titre('Le compteur de joules');
  let choisi = 'led', t = 0, marche = false, dernier = 0, duree = null;
  const sortie = el('div');
  const boutons = APPAREILS.filter((a) => ['led', 'ampoule', 'bouilloire'].includes(a.id)).map((a) => el('button', { 'data-app': a.id, 'aria-pressed': String(a.id === choisi), onclick: () => { choisi = a.id; t = 0; marche = false; boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.app === choisi))); maj(); } }, `${a.icone} ${a.t} (${nb(a.w)} W)`));
  function maj() { const a = app_(choisi); sortie.replaceChildren(grands([['appareil', `${a.icone} ${a.t}`], ['puissance', `${nb(a.w)} W`], ['temps', `${nb(t, 1)} s`], ['énergie reçue', `${nb(a.w * t, 0)} J`]])); }
  const boucle = (now) => {
    const dt = Math.min(0.1, (now - dernier) / 1000); dernier = now;
    if (marche) { t += dt; if (duree !== null && t >= duree) { t = duree; marche = false; livre.signaler('dix'); } maj(); }
    app.anim = requestAnimationFrame(boucle);
  };
  const allumer = el('button', { class: 'principal', onclick: () => { t = 0; duree = null; marche = true; } }, '▶ Allumer');
  const dix = el('button', { onclick: () => { t = 0; duree = 10; marche = true; } }, '⏱ Allumer 10 secondes');
  app.corps.append(el('div', { class: 'rangee-en' }, ...boutons), sortie, el('div', { class: 'rangee-en' }, allumer, dix, el('button', { onclick: () => { marche = false; } }, '⏸ Éteindre')),
    el('p', { class: 'note-en' }, 'Chaque seconde, l\'appareil reçoit autant de joules que son nombre de watts.'));
  maj();
  dernier = performance.now(); app.anim = requestAnimationFrame(boucle);
  app.compteur = { dix: () => { choisi = 'led'; boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.app === 'led'))); t = 0; duree = 10; marche = true; }, boutons: [allumer, dix, ...boutons] };
}

// ---------- Page 2 : les puissances côte à côte ----------
function pageBarres(app, { flou = false } = {}) {
  app.vider(); app.titre('Qui consomme le plus vite ?');
  const g = barres(APPAREILS.map((a) => ({ t: `${a.icone} ${a.t}`, v: a.w, phrase: `${a.icone} ${a.t} : ${a.texte || `${nb(a.w)} W`}, soit ${a.texte ? 'environ ' : ''}${nb(a.w)} joules chaque seconde.` })), { log: true, min: 3, max: 4000, format: (v) => `${nb(v)} W`, titreAxe: 'puissance en watts (échelle ×10 à chaque grand pas)' });
  const zone = el('div', {}, commentLire('barres-watts', 'ces barres', ['Chaque barre est un appareil ; plus elle est longue, plus il utilise d\'énergie <b>chaque seconde</b>.', 'Attention, l\'échelle grandit par « fois 10 » : une barre deux fois plus longue, ce n\'est pas deux fois plus, c\'est beaucoup plus.', 'Touche une barre pour lire sa valeur en phrase.']), g);
  if (flou) zone.classList.add('flou-hyp-en');
  app.corps.append(zone, el('p', { class: 'note-en', html: `Sources : ${APPAREILS.map((a) => `${a.icone} ${src(a.cle)}`).join(' ')}. La bouilloire : on prend 2 000 W, le bas de la fourchette.` }));
  app.barres = { zone };
}

// ---------- Page 4 : les pâtes ----------
function pagePates(app, livre) {
  app.vider(); app.titre('Chauffer l\'eau des pâtes');
  const etat = { litres: 1, w: BOUILLOIRE };
  const sortie = el('div');
  function maj() {
    const e = C.chaufferEau(etat.litres, 80);
    const t = e / etat.w;
    sortie.replaceChildren(grands([['eau', `${nb(etat.litres, 1)} L`], ['de 20 °C à 100 °C', `${nb(etat.litres, 1)} × ${nb(C.EAU)} × 80 = ${joules(e)}`], ['bouilloire', `${nb(etat.w)} W`], ['temps (sans pertes)', `${nb(Math.floor(t / 60))} min ${nb(Math.round(t % 60))} s`]]));
  }
  const cur = el('input', { type: 'range', min: 0.5, max: 2, step: 0.5, value: 1, 'aria-label': 'Litres d\'eau' });
  cur.addEventListener('input', () => { etat.litres = Number(cur.value); maj(); livre.signaler('litres'); });
  const resultat = el('div', { class: 'cache' }, sortie, el('label', { class: 'curseur-en' }, '💧 Litres : ', cur));
  app.corps.append(el('div', { class: 'grands-en' }, el('div', {}, '1 litre d\'eau à 20 °C', el('b', {}, '🫖 2 000 W'))), resultat,
    el('p', { class: 'note-en' }, 'Un litre d\'eau pèse 1 kg. En vrai, un peu de chaleur s\'échappe dans l\'air : il faut un peu plus longtemps.'));
  maj();
  app.pates = { montrer() { resultat.classList.remove('cache'); } };
}

// ---------- Page 5 : le kilowattheure ----------
function pageKwh(app, livre) {
  app.vider(); app.titre('La facture d\'électricité');
  const etat = { id: 'led', heures: 4 };
  const sortie = el('div');
  const choix = APPAREILS.filter((a) => ['led', 'ampoule', 'microondes', 'bouilloire'].includes(a.id)).map((a) => el('button', { 'data-app': a.id, onclick: () => { etat.id = a.id; maj(); } }, `${a.icone} ${a.t}`));
  const cur = el('input', { type: 'range', min: 0.5, max: 12, step: 0.5, value: etat.heures, 'aria-label': 'Heures par jour' });
  cur.addEventListener('input', () => { etat.heures = Number(cur.value); maj(); });
  function maj() {
    const a = app_(etat.id);
    choix.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.app === etat.id)));
    const j = C.energie(a.w, etat.heures * 3600 * 365);
    sortie.replaceChildren(grands([['appareil', `${a.icone} ${nb(a.w)} W`], ['par jour', `${nb(etat.heures, 1)} h`], ['en un an', `${nb(C.versKwh(j), 1)} kWh`], ['en joules', joules(j)]]));
  }
  const zone = el('div', { class: 'cache' }, el('div', { class: 'rangee-en' }, ...choix), el('label', { class: 'curseur-en' }, '⏰ Heures par jour : ', cur), sortie);
  app.corps.append(zone);
  maj();
  app.kwh = { montrer() { zone.classList.remove('cache'); }, regler(id, h) { etat.id = id; etat.heures = h; cur.value = h; maj(); } };
}

// ---------- Page 6 : 2 000 kcal en watts ----------
function pageCalories(app) {
  app.vider(); app.titre('Ta nourriture, en watts');
  const j = 2000 * C.KCAL, w = j / 86400;
  const res = el('div', { class: 'cache' }, grands([['par jour', '2 000 kcal'], ['en joules', `${joules(j)}`], ['secondes dans un jour', nb(86400)], ['en watts', `≈ ${nb(w, 0)} W`]]),
    el('p', { class: 'note-en', html: `Presque exactement la puissance d'un adulte au repos : environ ${nb(F.pRepos.v)} W ${src('pRepos')}. Tout ce que tu manges finit par ressortir, surtout en chaleur : tu chauffes la pièce comme une ampoule à filament allumée jour et nuit !` }));
  app.corps.append(res);
  app.calories = { montrer() { res.classList.remove('cache'); } };
}

export default {
  titre: 'Énergie et puissance',
  sousTitre: 'les watts, les kilowattheures et les calories',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le watt',
      titre: 'Des joules chaque seconde',
      texte: `<p>Une bouilloire et une petite lampe peuvent utiliser la même énergie… mais pas à la même <b>vitesse</b>. Cette vitesse s'appelle la ${PUISSANCE}.</p>
        <p>Elle se mesure en <b>watts</b> (W). Un watt, c'est <b>un joule par seconde</b> ${src('watt')}. Le nom vient de James Watt, qui améliora la machine à vapeur en ${F.wattNom.v} ${src('wattNom')}.</p>
        <div data-hypothese="dix"></div>
        <div data-quand="hypothese-dix" class="cache"><p>7 joules chaque seconde, pendant 10 secondes : 7 × 10 = <b>70 joules</b>. La règle : <b>énergie = puissance × temps</b>.</p></div>`,
      entree(app, livre) {
        pageCompteur(app, livre);
        avantDeVoir(livre, {
          id: 'dix', question: `Une lampe LED de ${F.pLed.v} W reste allumée <b>10 secondes</b>. Combien de joules reçoit-elle ?`,
          rappel: '1 watt = 1 joule chaque seconde.',
          nombre: { min: 0, max: 200, pas: 1, unite: 'joules', depart: 100 }, tolerance: 5,
          pourquoi: [{ v: 'fois', t: '7 joules par seconde, 10 fois', juste: true }, { v: 'ajoute', t: '7 + 10', retour: 'Les secondes ne s\'ajoutent pas aux watts : chaque seconde apporte 7 joules de plus. On multiplie.' }],
          reponse: C.energie(F.pLed.v, 10), reveler: () => app.compteur.dix(),
        }, { bloques: app.compteur.boutons });
      },
    },
    {
      titre: 'Lampe ou bouilloire ?',
      texte: `<p>Voici quelques puissances typiques. Elles sont floutées pour l'instant : réfléchis d'abord.</p>
        <p>Une lampe LED : ${F.pLed.v} W ${src('pLed')}. Une bouilloire : 2 000 à 3 000 W ${src('bouilloireKw')}.</p>
        <div data-hypothese="leds"></div>
        <div data-quand="hypothese-leds" class="cache"><p>2 000 ÷ ${F.pLed.v} ≈ <b>${nb(BOUILLOIRE / F.pLed.v, 0)}</b>. Une bouilloire, c'est près de 300 lampes LED allumées en même temps ! Tout ce qui <b>chauffe</b> (bouilloire, four, radiateur, sèche-cheveux) demande beaucoup de puissance.</p></div>`,
      entree(app, livre) {
        pageBarres(app);
        avantDeVoir(livre, {
          id: 'leds', question: `Combien de lampes LED de ${F.pLed.v} W faut-il allumer pour consommer aussi vite qu'une bouilloire de 2 000 W ?`,
          nombre: { min: 1, max: 1e5, echelle: 'log', unite: 'lampes', depart: 30, reperes: [{ v: 3, t: '3' }, { v: 30, t: '30' }, { v: 300, t: '300' }, { v: 3000, t: '3 000' }] },
          pourquoi: [{ v: 'diviser', t: '2 000 ÷ 7', juste: true }, { v: 'peu', t: 'Une lampe, ça éclaire beaucoup', retour: 'Éclairer demande peu d\'énergie, chauffer de l\'eau beaucoup.' }],
          reponse: BOUILLOIRE / F.pLed.v,
        }, { flous: [app.barres.zone] });
      },
    },
    {
      titre: 'Ton corps, une lampe de 100 W',
      texte: `<p>Toi aussi, tu as une puissance ! Même assis sans bouger, ton corps utilise de l'énergie pour respirer, faire battre ton cœur, rester à 37 °C… Un adulte au repos : environ ${F.pRepos.v} W ${src('pRepos')}.</p>
        <div data-hypothese="cerveau"></div>
        <div data-quand="hypothese-cerveau" class="cache"><p>Ton cerveau consomme de ${F.pCerveau.v[0]} à ${F.pCerveau.v[1]} W ${src('pCerveau')} : <b>plusieurs lampes LED</b> à lui tout seul, jour et nuit, même quand tu dors. Et quand tu pédales fort, tu montes vers ${F.pVelo.v} W ${src('pVelo')}.</p></div>`,
      entree(app, livre) {
        pageBarres(app, { flou: true });
        avantDeVoir(livre, {
          id: 'cerveau', question: `Ton cerveau, comparé à une lampe LED de ${F.pLed.v} W, consomme…`,
          choix: [{ v: 'moins', t: 'beaucoup moins', icone: '🔅' }, { v: 'pareil', t: 'à peu près pareil', icone: '🟰' }, { v: 'plus', t: 'plusieurs fois plus', icone: '🔆' }],
          pourquoi: [{ v: 'travail', t: 'Il travaille tout le temps, même la nuit', juste: true }, { v: 'muscle', t: 'Il ne bouge pas, ce n\'est pas un muscle', retour: 'Penser ne fait pas bouger, mais les milliards de neurones envoient sans arrêt de petits signaux électriques : ça coûte de l\'énergie.' }],
          reponse: 'plus', reveler: () => app.barres.zone.classList.remove('flou-hyp-en'),
        });
      },
    },
    {
      chapitre: 'Calculer',
      titre: 'Chauffer l\'eau des pâtes',
      texte: `<p>Pour chauffer 1 kg d'eau (un litre) de 1 °C, il faut ${nb(C.EAU)} joules ${src('eau')}.</p>
        <p>On veut faire bouillir 1 litre d'eau à 20 °C avec une bouilloire de 2 000 W.</p>
        <div data-hypothese="pates"></div>
        <div data-quand="hypothese-pates" class="cache"><p>Énergie : 1 × ${nb(C.EAU)} × 80 = ${nb(C.chaufferEau(1, 80))} J. À 2 000 J par seconde : ${nb(C.chaufferEau(1, 80))} ÷ 2 000 ≈ <b>${nb(C.chaufferEau(1, 80) / BOUILLOIRE, 0)} secondes</b>, moins de 3 minutes. Essaie avec 2 litres : deux fois plus long.</p></div>`,
      entree(app, livre) {
        pagePates(app, livre);
        avantDeVoir(livre, {
          id: 'pates', question: 'Combien de <b>secondes</b> pour faire passer 1 litre d\'eau de 20 °C à 100 °C ?',
          rappel: ['Énergie = masse × 4 184 × degrés gagnés.', 'Temps = énergie ÷ puissance.'],
          nombre: { min: 1, max: 1e5, echelle: 'log', unite: 'secondes', depart: 30, reperes: [{ v: 60, t: '1 min' }, { v: 600, t: '10 min' }, { v: 3600, t: '1 heure' }] },
          pourquoi: [{ v: 'calcul', t: 'environ 330 000 J ÷ 2 000 W', juste: true }, { v: 'souvenir', t: 'Je me souviens du temps que met la bouilloire', retour: 'Bonne idée : une vraie mesure ! Elle met un peu plus longtemps que le calcul, car un peu de chaleur s\'échappe.' }],
          reponse: C.chaufferEau(1, 80) / BOUILLOIRE, reveler: () => app.pates.montrer(),
        });
      },
    },
    {
      titre: 'Le kilowattheure de la facture',
      texte: `<p>Sur la facture d'électricité, l'énergie est comptée en <b>kilowattheures</b> (kWh) : 1 000 watts pendant une heure. Un kWh vaut ${nb(C.KWH / 1e6, 1)} millions de joules ${src('kwh')}.</p>
        <div data-hypothese="kwh"></div>
        <div data-quand="hypothese-kwh" class="cache"><p>${F.pLed.v} W × 4 h × 365 jours = ${nb(F.pLed.v * 4 * 365)} Wh, soit environ <b>${nb(C.versKwh(C.energie(F.pLed.v, 4 * 3600 * 365)), 1)} kWh</b>. Avec une ampoule à filament de ${F.pAmpoule.v} W, pour la même lumière : ${nb(C.versKwh(C.energie(F.pAmpoule.v, 4 * 3600 * 365)), 1)} kWh. Pourquoi une telle différence ? C'est le livre suivant.</p></div>`,
      entree(app, livre) {
        pageKwh(app, livre);
        avantDeVoir(livre, {
          id: 'kwh', question: `Une lampe LED de ${F.pLed.v} W allumée 4 heures par jour pendant un an : combien de kWh ?`,
          rappel: '1 kWh = 1 000 W pendant 1 heure. Une année : 365 jours.',
          nombre: { min: 0.01, max: 10000, echelle: 'log', unite: 'kWh', depart: 1 },
          pourquoi: [{ v: 'calcul', t: '7 × 4 × 365 ÷ 1 000', juste: true }, { v: 'heure', t: 'J\'oublie les jours', retour: 'Il faut compter les 365 jours : chaque jour ajoute 28 Wh.' }],
          reponse: C.versKwh(C.energie(F.pLed.v, 4 * 3600 * 365)), reveler: () => { app.kwh.regler('led', 4); app.kwh.montrer(); },
        });
      },
    },
    {
      titre: 'Les calories, en watts',
      texte: `<p>Un adulte moyennement actif mange environ 2 000 kilocalories par jour ${src('jour')}.</p>
        <div data-hypothese="watts"></div>
        <div data-quand="hypothese-watts" class="cache"><p>2 000 × ${nb(C.KCAL)} ≈ 8,4 millions de joules, répartis sur ${nb(86400)} secondes : environ <b>${nb((2000 * C.KCAL) / 86400, 0)} W</b>. Une bonne ampoule à filament ! Et presque exactement la puissance du corps au repos : ce qu'on mange, on le dépense.</p></div>`,
      entree(app, livre) {
        pageCalories(app);
        avantDeVoir(livre, {
          id: 'watts', question: '2 000 kcal par jour, ça fait une puissance de combien de watts ?',
          rappel: [`1 kcal = ${nb(C.KCAL)} J.`, 'Un jour = 24 × 60 × 60 = 86 400 secondes.'],
          nombre: { min: 1, max: 1e5, echelle: 'log', unite: 'watts', depart: 1000 },
          pourquoi: [{ v: 'diviser', t: '8 millions de joules ÷ 86 400 secondes', juste: true }, { v: 'grand', t: '8 millions, c\'est énorme', retour: 'Énorme en joules, mais étalé sur toute une journée : ça fait une petite puissance.' }],
          reponse: (2000 * C.KCAL) / 86400, reveler: () => app.calories.montrer(),
        });
      },
    },
    {
      chapitre: 'Électricité',
      titre: 'Watts = volts × ampères',
      texte: `<p>Tu te souviens de la tension (les volts, la poussée) et du courant (les ampères, le débit) dans le livre <a href="livre.html?l=robots/tension-courant">Pousser et couler</a> ?</p>
        <p>Multiplie-les : tu obtiens la puissance ! Un courant d'un ampère poussé par un volt, c'est un watt ${src('wattVoltAmpere')}.</p>
        <p>Une pile de 1,5 V qui donne 0,1 A : 1,5 × 0,1 = 0,15 W. Avec ses ${nb(F.pileAA.v)} J ${src('pileAA')}, elle tiendrait ${nb(F.pileAA.v / 0.15 / 3600, 0)} heures.</p>
        <button class="montre" data-action="led">Montre-moi le compteur d'une LED</button>`,
      entree(app, livre) { pageCompteur(app, livre); },
      actions: { led: (app) => app.compteur.dix() },
    },
  ],
};
