// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Écrire avec des contraintes et à plusieurs » : l'Oulipo, le lipogramme (vérificateur en direct),
// une seule voyelle, les styles à la Queneau, le cadavre exquis (on se passe la tablette), le relais et les dés à histoires.
import { el, echapper, hasard } from '../../../commun/outils.js';
import { preparer, mot, source, libre } from '../methodes/commun.js';
import { lireTexte, lectureDisponible } from '../lire.js';
import * as L from '../methodes/lipogramme.js';
import { ranger } from '../methodes/carnet.js';
import { placerHypothese } from '../../../commun/hypothese.js';

// L'échantillon pour estimer la part des e : les petites histoires « à la Queneau » de ce livre (inventées), mises bout à bout
const ECHANTILLON = L.STYLES.map((x) => x.texte).join(' ');
const LETTRES = [...ECHANTILLON].filter((c) => /\p{L}/u.test(c));
const AVEC_E = LETTRES.filter((c) => L.base(c).includes('e')).length;
export const PART_E = Math.round((100 * AVEC_E) / LETTRES.length);

function monter(zone, livre) {
  const app = {
    mode: 'menu', defi: 'e', textes: livre.lire('lipo', {}), style: 'normal', monStyle: livre.lire('style', ''),
    cadavre: null, des: livre.lire('des', null), histoireDes: livre.lire('histoireDes', ''), phrases: livre.lire('cadavres', []),
  };
  const contenu = el('div', { class: 'em-contraintes' });
  zone.append(contenu);

  const lire = (t) => { if (!lectureDisponible() || !lireTexte(t)) livre.dire('Lis-le tout haut : la lecture à voix haute n\'est pas disponible ici.', 'attention'); };

  // ---------- Lipogramme ----------
  const dessinerLipo = () => {
    const d = L.DEFIS.find((x) => x.id === app.defi);
    const zoneT = el('textarea', { class: 'em-champ', rows: 4, placeholder: d.type === 'voyelle' ? 'Les rennes de Pépé effrayent les belettes…' : 'Écris ici…', 'aria-label': d.titre });
    zoneT.value = app.textes[d.id] || '';
    const rendu = el('div', { class: 'em-rendu', 'aria-live': 'polite' });
    const compte = el('div', { class: 'em-compte' });
    const maj = () => {
      const t = zoneT.value;
      const f = d.type === 'voyelle' ? L.fautesVoyelleUnique(t, d.lettre) : L.fautes(t, d.lettre);
      const n = L.mots(t);
      rendu.innerHTML = t ? L.surligner(t, f, echapper) : '<span class="em-petit">Ton texte apparaîtra ici, avec les lettres interdites surlignées.</span>';
      const ok = d.type === 'voyelle' ? L.reussiVoyelle(t, d.lettre, d.min) : L.reussi(t, d.lettre, d.min);
      compte.innerHTML = `<span class="${f.length ? 'em-pasok' : 'em-ok'}">${f.length ? `❌ ${f.length} lettre${f.length > 1 ? 's' : ''} interdite${f.length > 1 ? 's' : ''}` : '✔ aucune lettre interdite'}</span> · <span class="${n >= d.min ? 'em-ok' : ''}">${n} mot${n > 1 ? 's' : ''} (au moins ${d.min})</span>`;
      if (ok) { const deja = livre.reussites()[`lipo-${d.id}`]; livre.reussir(`lipo-${d.id}`); if (!deja) livre.dire(`🏆 Défi « ${d.titre} » réussi ! Bravo, c'est vraiment difficile.`, 'bon'); livre.signaler('lipo', d.id); }
    };
    zoneT.addEventListener('input', () => { app.textes = { ...app.textes, [d.id]: zoneT.value }; livre.garder('lipo', app.textes); maj(); });
    contenu.replaceChildren(el('div', { class: 'em-carte em-lipo' },
      el('div', { class: 'em-onglets' }, ...L.DEFIS.map((x) => el('button', { class: `${x.id === app.defi ? 'actif' : ''} ${livre.reussites()[`lipo-${x.id}`] ? 'fait' : ''}`, onclick: () => { app.defi = x.id; dessinerLipo(); } }, x.titre))),
      el('p', { class: 'em-note' }, d.aide),
      zoneT, compte, rendu));
    maj();
  };

  // ---------- Styles ----------
  const dessinerStyles = () => {
    const s = L.STYLES.find((x) => x.id === app.style);
    const t = el('textarea', { class: 'em-champ', rows: 3, placeholder: 'Ta version : en chanson ? à l\'envers ? racontée par l\'escargot ?', 'aria-label': 'Ma version' });
    t.value = app.monStyle;
    t.addEventListener('input', () => { app.monStyle = t.value; livre.garder('style', t.value); });
    contenu.replaceChildren(el('div', { class: 'em-carte' },
      el('div', { class: 'em-onglets' }, ...L.STYLES.map((x) => el('button', { class: x.id === app.style ? 'actif' : '', onclick: () => { app.style = x.id; dessinerStyles(); livre.signaler('style', x.id); } }, x.titre))),
      el('p', { class: 'em-phrase em-style' }, s.texte),
      el('button', { onclick: () => lire(s.texte) }, '🔊 Écouter cette version'),
      el('label', { class: 'em-etiquette' }, '✏️ À toi : invente une autre façon de raconter la même histoire'), t));
  };

  // ---------- Cadavre exquis et relais ----------
  app.nouveauCadavre = (type) => {
    app.cadavre = { type, morceaux: [], cache: false, fini: false };
    app.mode = 'cadavre'; app.dessiner();
  };
  app.ecrireMorceau = (texte) => {
    const c = app.cadavre;
    const t = String(texte || '').trim();
    if (!t) return false;
    c.morceaux.push(t);
    const total = c.type === 'phrase' ? L.PARTIES_CADAVRE.length : 99;
    if (c.morceaux.length >= total) app.finirCadavre(); else { c.cache = true; app.dessiner(); }
    return true;
  };
  app.finirCadavre = () => {
    const c = app.cadavre;
    if (!c.morceaux.length) return;
    c.fini = true; c.cache = false;
    const phrase = c.type === 'phrase' ? `${c.morceaux.join(' ')}.`.replace(/\s+\./, '.').replace(/^./, (x) => x.toUpperCase()) : c.morceaux.join(' ');
    c.resultat = phrase;
    app.phrases = [phrase, ...app.phrases].slice(0, 30);
    livre.garder('cadavres', app.phrases);
    livre.reussir('cadavre');
    livre.signaler('cadavre', phrase);
    app.dessiner();
  };
  const dessinerCadavre = () => {
    const c = app.cadavre;
    if (!c) {
      contenu.replaceChildren(el('div', { class: 'em-carte' },
        el('p', {}, 'Choisis un jeu, puis passe la tablette à chaque joueur, à tour de rôle.'),
        el('div', { class: 'em-boutons' },
          el('button', { class: 'principal em-gros', onclick: () => app.nouveauCadavre('phrase') }, '💀✨ Cadavre exquis (une phrase)'),
          el('button', { class: 'em-gros', onclick: () => app.nouveauCadavre('relais') }, '🏃 Histoire en relais')),
        app.phrases.length ? el('div', {}, el('div', { class: 'em-etiquette' }, '📜 Nos phrases'), el('ul', { class: 'em-liste-phrases' }, ...app.phrases.map((p) => el('li', {}, p)))) : null));
      return;
    }
    if (c.fini) {
      contenu.replaceChildren(el('div', { class: 'em-carte em-revele' },
        el('div', { class: 'em-etiquette' }, c.type === 'phrase' ? '🎉 Votre cadavre exquis :' : '🎉 Votre histoire en relais :'),
        el('p', { class: 'em-grande-question' }, c.resultat),
        el('div', { class: 'em-boutons' },
          el('button', { class: 'principal', onclick: () => lire(c.resultat) }, '🔊 Lire à voix haute'),
          el('button', { onclick: () => { const ok = ranger('idees', { texte: c.resultat }); livre.dire(ok ? '📓 Rangé dans ton carnet.' : '📓 Déjà dans ton carnet.', 'bon'); } }, '📓 Ranger dans mon carnet'),
          el('button', { onclick: () => app.nouveauCadavre(c.type) }, '🔁 On rejoue'),
          el('button', { onclick: () => { app.cadavre = null; app.dessiner(); } }, '◀ Les jeux'))));
      return;
    }
    if (c.cache) {
      contenu.replaceChildren(el('div', { class: 'em-carte em-plie' },
        el('div', { class: 'em-grand-emoji' }, '📄'),
        el('p', { class: 'em-grande-question' }, '🤫 Feuille pliée ! Passe la tablette au joueur suivant.'),
        el('p', { class: 'em-note' }, c.type === 'phrase' ? 'Il ne doit pas voir ce que tu as écrit.' : 'Il verra seulement la dernière phrase.'),
        el('button', { class: 'principal em-gros', onclick: () => { c.cache = false; app.dessiner(); } }, `Je suis le joueur ${c.morceaux.length + 1}, je suis prêt !`)));
      return;
    }
    const n = c.morceaux.length;
    const champ = el('textarea', { class: 'em-champ', rows: 2, 'aria-label': 'Mon morceau' });
    const valider = () => { if (!app.ecrireMorceau(champ.value)) champ.focus(); };
    if (c.type === 'phrase') {
      const p = L.PARTIES_CADAVRE[n];
      champ.placeholder = p.aide;
      contenu.replaceChildren(el('div', { class: 'em-carte' },
        el('div', { class: 'em-petit' }, `Joueur ${n + 1} · morceau ${n + 1} sur ${L.PARTIES_CADAVRE.length}`),
        el('p', { class: 'em-grande-question' }, p.titre), champ,
        el('div', { class: 'em-boutons' }, el('button', { class: 'principal', onclick: valider }, '✔ Plier et passer'))));
    } else {
      champ.placeholder = n ? 'Écris la phrase suivante…' : 'Écris la première phrase de l\'histoire…';
      contenu.replaceChildren(el('div', { class: 'em-carte' },
        el('div', { class: 'em-petit' }, `Joueur ${n + 1} · phrase ${n + 1}`),
        n ? el('div', {}, el('div', { class: 'em-etiquette' }, 'La phrase d\'avant (la seule que tu vois) :'), el('p', { class: 'em-phrase' }, c.morceaux[n - 1])) : el('p', { class: 'em-grande-question' }, 'Il était une fois…'),
        champ,
        el('div', { class: 'em-boutons' }, el('button', { class: 'principal', onclick: valider }, '✔ Plier et passer'),
          n >= 2 ? el('button', { onclick: () => { if (champ.value.trim()) c.morceaux.push(champ.value.trim()); app.finirCadavre(); } }, '🏁 C\'est la dernière : on déplie !') : null)));
    }
  };

  // ---------- Dés à histoires ----------
  app.lancerDes = () => { app.des = L.DES.map((faces) => faces[hasard(faces.length)]); livre.garder('des', app.des); app.dessiner(); livre.signaler('des', app.des); return app.des; };
  const dessinerDes = () => {
    const t = el('textarea', { class: 'em-champ', rows: 4, placeholder: 'Raconte une histoire qui utilise toutes les images, dans l\'ordre que tu veux.', 'aria-label': 'Mon histoire avec les dés' });
    t.value = app.histoireDes;
    t.addEventListener('input', () => { app.histoireDes = t.value; livre.garder('histoireDes', t.value); });
    contenu.replaceChildren(el('div', { class: 'em-carte' },
      el('div', { class: 'em-des' }, ...(app.des || L.DES.map(() => '🎲')).map((x) => el('span', { class: 'em-face' }, x))),
      el('div', { class: 'em-boutons' }, el('button', { class: 'principal em-gros', onclick: () => app.lancerDes() }, '🎲 Lancer les 9 dés'),
        el('button', { onclick: () => { if (!app.des) return; const ok = ranger('idees', { texte: `Dés à histoires : ${app.des.join(' ')}${app.histoireDes ? ` — ${app.histoireDes}` : ''}` }); livre.dire(ok ? '📓 Rangé dans ton carnet.' : '📓 Déjà dans ton carnet.', 'bon'); } }, '📓 Ranger dans mon carnet')),
      t));
  };

  // ---------- Menu ----------
  const dessinerMenu = () => {
    const carte = (mode, icone, titre, aide) => el('button', { class: 'em-atelier', onclick: () => app.mettre(mode) }, el('span', { class: 'em-grand-emoji' }, icone), el('b', {}, titre), el('small', {}, aide));
    contenu.replaceChildren(el('div', { class: 'em-ateliers' },
      carte('lipo', '🔤', 'Le lipogramme', 'écrire sans une lettre'),
      carte('styles', '🎭', '6 façons de raconter', 'la même histoire, autrement'),
      carte('cadavre', '📄', 'Le cadavre exquis', 'à plusieurs, sans voir'),
      carte('des', '🎲', 'Les dés à histoires', '9 images, une histoire')));
  };

  app.dessiner = () => { zone.dataset.mode = app.mode; ({ menu: dessinerMenu, lipo: dessinerLipo, styles: dessinerStyles, cadavre: dessinerCadavre, des: dessinerDes })[app.mode](); };
  app.mettre = (mode, opts = {}) => { app.mode = mode; Object.assign(app, opts); app.dessiner(); };
  app.dessiner();
  return app;
}

const page = (mode, opts, extra) => ({ entree(app) { app.mettre(mode, opts); }, ...extra });

export default preparer({
  titre: 'Écrire avec des contraintes et à plusieurs',
  sousTitre: 'des règles de jeu qui donnent des idées',
  monter,
  pages: [
    page('menu', {}, {
      chapitre: 'Les contraintes',
      titre: 'Une règle qui donne des idées',
      texte: `
        <p>Une ${mot('contrainte', 'Une règle qu\'on s\'impose exprès, comme dans un jeu : « sans la lettre e », « en 6 mots », « chacun son tour ».')}, c'est une règle qu'on s'impose exprès. Bizarrement, au lieu de bloquer, elle aide à trouver des idées : on est obligé de chercher des chemins nouveaux.</p>
        <p>En 1960, l'écrivain Raymond Queneau et le mathématicien François Le Lionnais fondent un groupe au drôle de nom : l'<b>Oulipo</b>, pour « ${mot('Ouvroir', 'Un vieux mot pour un atelier où l\'on travaille ensemble (à l\'origine, de couture ou de broderie).')} de littérature potentielle ». ${source('oulipo')}</p>
        <p>Leur idée : la contrainte pousse à chercher des solutions originales. ${source('oulipoPrincipe')} Ils inventent donc des règles de jeu pour écrire, et des textes étonnants avec.</p>
        <p>À droite, quatre ateliers. Touche celui qui te tente, ou suis les pages dans l'ordre.</p>
        ${libre('Une contrainte, c\'est un jeu, pas une obligation : si elle ne t\'amuse pas, change-la ou invente la tienne !')}`,
    }),
    page('lipo', { defi: 'w' }, {
      titre: 'Le lipogramme',
      texte: `
        <p>Un <b>lipogramme</b> est un texte où l'on n'a pas le droit d'utiliser certaines lettres. ${source('lipogramme')} Le mot vient du grec : <i>leipein</i>, « enlever, laisser », et <i>gramma</i>, « lettre ». ${source('lipogrammeGrec')}</p>
        <p>Le plus célèbre est un roman de Georges Perec, membre de l'Oulipo : <i>La Disparition</i>, publié en 1969. Sur près de trois cents pages, il n'y a <b>pas une seule fois la lettre e</b>, pourtant la plus utilisée en français ! ${source('disparition')}</p>
        <p>Essaie de dire « Le chat de mes voisins est très gentil » sans e… Impossible ! Il faut tout changer : « Un chat voisin, si doux… ». C'est là que les idées arrivent.</p>
        <div data-hypothese="part-e"></div>
        <div data-quand="hypothese-part-e" class="cache encadre"><p>Les petites histoires de ce livre, avec chaque e surligné :</p><p class="em-echantillon"></p></div>
        <button class="montre" data-action="w">Montre-moi le premier défi (sans w)</button>`,
      entree(app, livre) {
        app.mettre('lipo', { defi: 'w' });
        // Hypothèse d'abord : avant de se lancer, estimer combien de lettres sur 100 sont des e dans un texte français
        placerHypothese(livre, {
          id: 'part-e', question: 'Dans un texte en français, combien de lettres sur 100 sont des <b>e</b> (é, è, ê compris) ?',
          rappel: ['Il y a 26 lettres : si elles étaient toutes aussi fréquentes, chacune ferait à peu près 4 lettres sur 100.', 'Perec dit que le e est la lettre la plus utilisée en français.'],
          nombre: { min: 0, max: 40, pas: 1, depart: 4, unite: 'lettres sur 100' }, tolerance: 3,
          pourquoi: [{ v: 'mots', t: 'Il est dans « le », « de », « est », « une »… presque partout', juste: true }, { v: 'egal', t: 'Toutes les lettres se valent' }],
          reponse: PART_E,
          reveler: () => { const z = livre.zoneTexte && livre.zoneTexte.querySelector('.em-echantillon'); if (z) z.innerHTML = L.surligner(ECHANTILLON, L.fautes(ECHANTILLON, 'e'), echapper); },
          comparer: (pari, vrai, { defaut }) => `${defaut} Compté pour de vrai dans les ${LETTRES.length} lettres des petites histoires de ce livre : ${AVEC_E} e. C'est ${Math.round(vrai / 4)} fois plus qu'une lettre « moyenne » : voilà pourquoi écrire sans e est si difficile !`,
        });
      },
      actions: { w(app) { app.mettre('lipo', { defi: 'w' }); } },
    }),
    page('lipo', { defi: 'e' }, {
      titre: 'Défi : sans la lettre e',
      texte: `
        <p>À toi ! Écris au moins 8 mots <b>sans la lettre e</b>. Le livre surligne en direct chaque lettre interdite, même cachée sous un accent (é, è, ê, ë) ou dans un œ.</p>
        <p>Des astuces :</p>
        <ul>
          <li>« un » et « la » à la place de « le » et « une » ;</li>
          <li>le passé avec « il a… » : « il a couru », « il a ri » ;</li>
          <li>des mots sans e : chat, souris, jardin, lion, hibou, ciel… (oups ! ciel a un e) ;</li>
        </ul>
        <button class="montre" data-action="a">Montre-moi un défi plus facile (sans a)</button>
        <div data-quand="lipo" class="cache encadre">🏆 Bravo ! Imagine Perec qui a fait ça pendant trois cents pages…</div>`,
      actions: { a(app) { app.mettre('lipo', { defi: 'a' }); } },
    }),
    page('lipo', { defi: 've' }, {
      titre: 'Une seule voyelle',
      texte: `
        <p>Perec a aussi fait le contraire ! Dans un autre livre, <i>Les Revenentes</i>, la <b>seule voyelle</b> utilisée est le e. ${source('revenentes')} (Regarde le titre : il a même changé l'orthographe de « revenantes » pour respecter sa règle.)</p>
        <p>À droite, le défi « Seulement la voyelle e » : écris au moins 6 mots où les voyelles a, i, o, u et y sont interdites.</p>
        <p>Des mots pour t'aider : les, elle, belle, perle, renne, Pépé, mener, cerf, sel, terre, verte, enfermer…</p>
        <div data-quand="lipo" class="cache encadre">🏆 Défi réussi ! Relis ta phrase à voix haute : ça sonne comme une drôle de chanson, non ?</div>`,
    }),
    page('styles', {}, {
      titre: 'Une histoire, 99 façons',
      texte: `
        <p>Raymond Queneau, l'un des fondateurs de l'Oulipo, a publié en 1947 un livre étonnant : <i>Exercices de style</i>. Il y raconte <b>99 fois la même histoire</b>, de 99 façons différentes. ${source('queneau')}</p>
        <p>L'histoire est toute petite : dans un bus, le narrateur remarque un jeune homme au long cou… ${source('queneauBus')} Mais chaque version est un nouveau jeu : en vers, en langage de tous les jours, avec des mots savants…</p>
        <p>À droite, une petite histoire inventée pour ce livre, racontée de 6 façons. Touche chaque bouton.</p>
        <div class="encadre defi">Invente une 7ᵉ façon : en chanson, à l'envers, racontée par l'escargot, en 5 mots…</div>
        <p>C'est un excellent exercice de <b>réécriture</b> : la même histoire peut être drôle, mystérieuse ou émouvante, selon la façon de la raconter.</p>`,
    }),
    page('cadavre', { cadavre: null }, {
      chapitre: 'À plusieurs',
      titre: 'Le cadavre exquis',
      texte: `
        <p>Le <b>cadavre exquis</b> est un jeu d'écriture (ou de dessin) collectif inventé vers 1925 par les ${mot('surréalistes', 'Un groupe d\'artistes et de poètes qui aimaient les images étranges, les rêves et les rencontres inattendues de mots.')}, en particulier Jacques Prévert et Yves Tanguy. ${source('cadavre')}</p>
        <p>La règle : chacun écrit à son tour un morceau de phrase (le sujet, puis le verbe, puis le complément), <b>sans savoir ce que le précédent a écrit</b>. ${source('cadavreRegle')} On plie la feuille pour cacher son morceau, et on la passe.</p>
        <p>Pourquoi ce nom bizarre ? C'est la toute première phrase obtenue en jouant : « Le cadavre exquis boira le vin nouveau. » ${source('cadavreNom')} (« Exquis » veut dire délicieux.) Le nom est resté, même si le jeu est tout sauf triste : André Breton raconte qu'ils y cherchaient « avant tout le divertissement ». ${source('cadavreJeu')}</p>
        <p>Un exemple de Breton, en 1937 : « Princesse / ${mot('déglutira', 'Avalera.')} / une petite mirabelle / gaiement ». ${source('cadavreBreton')}</p>
        <button class="montre" data-action="jouer">Montre-moi le jeu (on se passe la tablette)</button>`,
      actions: { jouer(app) { app.nouveauCadavre('phrase'); } },
    }),
    page('cadavre', { cadavre: null }, {
      titre: 'L\'histoire en relais',
      texte: `
        <p>Une variante pour écrire une vraie histoire à plusieurs : le <b>relais</b>. Chaque joueur écrit <b>une phrase</b>, mais ne voit que la phrase d'avant. Personne ne connaît toute l'histoire avant la fin !</p>
        <p>Quand vous voulez finir, le dernier joueur touche « 🏁 On déplie » : l'histoire entière apparaît.</p>
        <button class="montre" data-action="relais">Montre-moi le relais</button>
        <p>C'est un peu comme être tous des <a href="livre.html?l=creer/methode-debut">jardiniers</a> en même temps : personne ne sait où va l'histoire, et c'est ce qui la rend surprenante. Après, vous pouvez la réécrire ensemble pour qu'elle tienne debout.</p>`,
      actions: { relais(app) { app.nouveauCadavre('relais'); } },
    }),
    page('des', {}, {
      titre: 'Les dés à histoires',
      texte: `
        <p>Dernier jeu : lance <b>9 dés à images</b>, et invente une histoire qui utilise les 9 images. Seul ou à plusieurs (chacun raconte un morceau avec un dé).</p>
        <p>Une image peut vouloir dire beaucoup de choses : 🔑 peut être une vraie clé, un secret, la solution d'une énigme… C'est toi qui décides.</p>
        <button class="montre" data-action="lancer">Montre-moi les dés</button>
        ${libre('Toutes ces contraintes sont des jeux. Mélange-les : une histoire en relais sans la lettre a, avec trois dés imposés ? Ou invente ta propre règle !')}`,
      actions: { lancer(app) { app.lancerDes(); } },
    }),
  ],
});
