// SPDX-License-Identifier: LGPL-3.0-or-later
// Le duel des éléments : un jeu de cartes (comme une bataille où l'on choisit la caractéristique), imprimable.
import { el, melanger } from '../../../commun/outils.js';
import { chargerElements, FAMILLES, degres, joli, adresseFiche } from '../atomes.js';

const ELEMENTS = await chargerElements();

// Les caractéristiques des cartes. sens = +1 : la plus grande gagne ; -1 : la plus petite gagne.
const STATS = [
  { id: 'z', nom: 'Numéro', icone: '#️⃣', sens: 1, valeur: (e) => e.z, texte: (e) => String(e.z) },
  { id: 'fusion', nom: 'Fond à', icone: '🌡️', sens: 1, valeur: (e) => (e.fusionPrevue ? null : e.fusionK), texte: (e) => (e.fusionK === null || e.fusionPrevue ? '?' : degres(e.fusionK)) },
  { id: 'densite', nom: 'Lourdeur', icone: '⚖️', sens: 1, valeur: (e) => (e.densitePrevue ? null : e.densite), texte: (e) => (e.densite === null || e.densitePrevue ? '?' : `${joli(e.densite)} × eau`) },
  { id: 'elec', nom: 'Électricité', icone: '⚡', sens: 1, valeur: (e) => e.conductiviteVsCuivre, texte: (e) => (e.conductiviteVsCuivre === null ? '?' : e.conductiviteVsCuivre < 1e-4 ? '< 0,01 % Cu' : `${joli(e.conductiviteVsCuivre * 100)} % Cu`) },
  { id: 'croute', nom: 'Dans la Terre', icone: '🌍', sens: 1, valeur: (e) => e.croute, texte: (e) => (e.croute === null ? '?' : `${joli(e.croute)} g/t`) },
  { id: 'decouverte', nom: 'Découvert', icone: '📜', sens: -1, valeur: (e) => (e.decouverte === 'Antiquité' ? -1000 : e.decouverte), texte: (e) => (e.decouverte === 'Antiquité' ? 'Antiquité' : e.decouverte ? String(e.decouverte) : '?') },
];

function carte(e, { jouable, choisir } = {}) {
  const c = el('article', { class: 'at-carte', style: { '--fam': FAMILLES[e.famille] || '#ddd' } },
    el('div', { class: 'haut' }, el('b', {}, e.symbole), el('div', {}, el('div', { class: 'n' }, `n° ${e.z}`), el('div', { class: 'nom' }, e.nom))));
  const liste = el('ul');
  for (const s of STATS) {
    const contenu = [el('span', {}, `${s.icone} ${s.nom}`), el('b', {}, s.texte(e))];
    liste.append(el('li', { 'data-stat': s.id }, jouable ? el('button', { type: 'button', onclick: () => choisir(s) }, ...contenu) : contenu));
  }
  c.append(liste, el('div', { class: 'fait' }, `${e.famille}${e.radioactif ? ' · ☢️ radioactif' : ''}`));
  return c;
}
function dos() { return el('article', { class: 'at-carte' }, el('div', { class: 'dos-carte' }, '⚛️')); }

/** Compare deux valeurs : 1 si a gagne, -1 si b gagne, 0 égalité. Une valeur inconnue perd. */
function comparer(s, a, b) {
  const va = s.valeur(a); const vb = s.valeur(b);
  if (va === null && vb === null) return 0;
  if (va === null) return -1;
  if (vb === null) return 1;
  if (va === vb) return 0;
  return (va > vb ? 1 : -1) * s.sens;
}

export default {
  titre: 'Le duel des éléments',
  sousTitre: 'un jeu de cartes à jouer ici ou à imprimer',

  monter(zone, livre) {
    const jeu = el('div', { class: 'at-duel' });
    const planche = el('div', { class: 'at-planche-zone cache' });
    zone.append(jeu, planche);
    const app = {
      joueur: [], ordi: [], enJeu: false, gagnes: livre.lire('parties-gagnees', 0),
      nouvellePartie() {
        const paquet = melanger(ELEMENTS);
        app.joueur = paquet.filter((_, i) => i % 2 === 0);
        app.ordi = paquet.filter((_, i) => i % 2 === 1);
        app.manche = 0;
        app.dessiner();
      },
      dessiner(resultat) {
        const moi = app.joueur[0]; const lui = app.ordi[0];
        const score = el('div', { class: 'at-score' }, `Toi : ${app.joueur.length} cartes · Ordinateur : ${app.ordi.length} cartes`);
        const table = el('div', { class: 'at-table-jeu' });
        if (!moi || !lui) {
          const gagne = !lui;
          if (gagne) { app.gagnes += 1; livre.garder('parties-gagnees', app.gagnes); livre.reussir('duel-gagne'); }
          jeu.replaceChildren(score, el('p', { class: 'at-score' }, gagne ? '🏆 Tu as gagné toutes les cartes !' : 'L\'ordinateur a toutes les cartes…'),
            el('div', { class: 'rangee', style: { justifyContent: 'center' } }, el('button', { class: 'principal', onclick: app.nouvellePartie }, 'Nouvelle partie')));
          return;
        }
        if (!resultat) {
          table.append(el('div', {}, el('div', { class: 'etiquette' }, 'Ta carte : choisis une caractéristique'), carte(moi, { jouable: true, choisir: (s) => app.jouer(s) })),
            el('div', {}, el('div', { class: 'etiquette' }, 'Carte de l\'ordinateur'), dos()));
          jeu.replaceChildren(score, table, el('div', { class: 'rangee at-pas-imprime', style: { justifyContent: 'center' } },
            el('span', { class: 'etiquette' }, `Parties gagnées : ${app.gagnes}`),
            el('button', { class: 'petit', onclick: app.nouvellePartie }, '↻ Recommencer')));
          return;
        }
        const { s, r } = resultat;
        const cm = carte(moi); const cl = carte(lui);
        cm.querySelector(`[data-stat="${s.id}"]`).classList.add(r > 0 ? 'gagne' : r < 0 ? 'perd' : 'egal');
        cl.querySelector(`[data-stat="${s.id}"]`).classList.add(r < 0 ? 'gagne' : r > 0 ? 'perd' : 'egal');
        table.append(el('div', {}, el('div', { class: 'etiquette' }, 'Ta carte'), cm), el('div', {}, el('div', { class: 'etiquette' }, 'Carte de l\'ordinateur'), cl));
        jeu.replaceChildren(score, table, el('div', { class: 'rangee', style: { justifyContent: 'center' } },
          el('a', { class: 'bouton', href: adresseFiche(lui.z) }, `Fiche : ${lui.nom}`),
          el('button', { class: 'principal', onclick: () => app.suite(r) }, 'Carte suivante ▶')));
      },
      jouer(s) {
        const r = comparer(s, app.joueur[0], app.ordi[0]);
        app.dessiner({ s, r });
        const moi = app.joueur[0]; const lui = app.ordi[0];
        const qui = r > 0 ? 'Tu gagnes' : r < 0 ? 'L\'ordinateur gagne' : 'Égalité';
        livre.dire(`${s.icone} ${s.nom} : ${moi.nom} <b>${s.texte(moi)}</b> contre ${lui.nom} <b>${s.texte(lui)}</b>. ${qui} !${s.sens < 0 ? ' (Ici, c\'est le plus ancien qui gagne.)' : ''}${s.id === 'decouverte' ? [moi, lui].filter((e) => e.noteDecouverte).map((e) => ` ${e.noteDecouverte}`).join('') : ''}`, r > 0 ? 'bon' : r < 0 ? 'erreur' : '');
        livre.signaler('manche', { r });
      },
      suite(r) {
        const moi = app.joueur.shift(); const lui = app.ordi.shift();
        if (r > 0) app.joueur.push(moi, lui);
        else if (r < 0) app.ordi.push(lui, moi);
        else { app.joueur.push(moi); app.ordi.push(lui); }
        livre.taire();
        app.dessiner();
      },
      montrerPlanche(oui) {
        jeu.classList.toggle('cache', oui);
        planche.classList.toggle('cache', !oui);
        if (oui && !planche.children.length) {
          const debut = el('input', { type: 'number', min: 1, max: 118, value: 1, style: { width: '5em' } });
          const fin = el('input', { type: 'number', min: 1, max: 118, value: 118, style: { width: '5em' } });
          const grille = el('div', { class: 'at-planche' });
          const remplir = () => {
            const a = Math.max(1, Math.min(118, Number(debut.value) || 1));
            const b = Math.max(a, Math.min(118, Number(fin.value) || 118));
            grille.replaceChildren(...ELEMENTS.slice(a - 1, b).map((e) => carte(e)));
          };
          debut.addEventListener('change', remplir); fin.addEventListener('change', remplir);
          planche.append(el('div', { class: 'rangee at-pas-imprime', style: { marginBottom: '.6em' } },
            el('label', {}, 'Du n° ', debut), el('label', {}, ' au n° ', fin),
            el('button', { class: 'principal', onclick: () => window.print() }, '🖨️ Imprimer')), grille);
          remplir();
        }
      },
    };
    app.nouvellePartie();
    return app;
  },

  pages: [
    {
      chapitre: 'Jouer', titre: 'La règle du duel',
      texte: `<p>Toutes les cartes sont mélangées et partagées entre toi et l'ordinateur.</p>
<p>Regarde ta carte et <b>touche la caractéristique</b> où tu penses être le plus fort : température de fonte, lourdeur, électricité…</p>
<p>Celui qui a la plus grande valeur gagne les deux cartes. Sauf pour la <b>date de découverte</b> : c'est l'élément connu depuis le plus longtemps qui gagne.</p>
<p>Un « ? » veut dire que personne ne l'a mesuré : il perd toujours.</p>
<p>Le but : gagner toutes les cartes !</p>`,
      entree(app) { app.montrerPlanche(false); },
      quand: { manche({ r }, livre) { if (r > 0) livre.reussir('premiere-manche'); } },
    },
    {
      chapitre: 'Jouer', titre: 'Astuces',
      texte: `<p>Le <b>tungstène</b> et le <b>carbone</b> fondent à des températures énormes : pour eux, choisis 🌡️.</p>
<p>L'<b>osmium</b> et l'<b>iridium</b> sont les champions de la lourdeur ⚖️.</p>
<p>L'<b>argent</b> et le <b>cuivre</b> gagnent presque toujours en électricité ⚡.</p>
<p>Les éléments les plus lourds ont été découverts très tard : ils perdent souvent en 📜.</p>`,
      entree(app) { app.montrerPlanche(false); },
    },
    {
      chapitre: 'Imprimer', titre: 'Imprimer les cartes',
      texte: `<p>Tu peux imprimer les cartes pour jouer sans écran, à deux ou plus.</p>
<p>Choisis les numéros (par exemple de 1 à 36 pour commencer), puis touche <b>Imprimer</b>. Découpe-les ensuite.</p>
<p>À plusieurs : chacun retourne sa carte du dessus, celui dont c'est le tour annonce une caractéristique, le plus fort ramasse.</p>`,
      entree(app) { app.montrerPlanche(true); },
      sortie(app) { app.montrerPlanche(false); },
    },
  ],
};
