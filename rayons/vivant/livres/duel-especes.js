// SPDX-License-Identifier: LGPL-3.0-or-later
// Le duel des espèces : un jeu de cartes (on choisit la caractéristique où l'on se croit le plus fort), imprimable.
import { el, melanger } from '../../../commun/outils.js';
import { chargerEspeces, PLANCHES, adresseFiche, adresseImage, longueur, masse } from '../commun/especes.js';
import { NOEUDS, ancetreCommun } from '../commun/arbre.js';
import { vigRangee } from '../commun/vignettes-especes.js';

const ESPECES = await chargerEspeces();
const HUMAIN = ESPECES.find((e) => e.id === 'humain');
/** Longueur utilisée pour le jeu : la taille, ou pour une colonie (armillaire) le côté du carré de même surface */
const longueurJeu = (e) => e.taille_m ?? (e.surface_km2 ? Math.sqrt(e.surface_km2) * 1000 : null);
const cousin = (e) => (HUMAIN ? NOEUDS.get(ancetreCommun(e.branche, HUMAIN.branche)) : null);

// sens = +1 : la plus grande valeur gagne ; -1 : la plus petite gagne. Une valeur inconnue (null) perd toujours.
export const STATS = [
  { id: 'taille', nom: 'Le plus grand', icone: '📏', sens: 1, valeur: longueurJeu, texte: (e) => (e.taille_m ? longueur(e.taille_m) : e.surface_km2 ? `${String(e.surface_km2).replace('.', ',')} km²` : '?') },
  { id: 'mini', nom: 'Le plus petit', icone: '🔬', sens: -1, valeur: longueurJeu, texte: (e) => (e.taille_m ? longueur(e.taille_m) : e.surface_km2 ? `${String(e.surface_km2).replace('.', ',')} km²` : '?') },
  { id: 'poids', nom: 'Le plus lourd', icone: '⚖️', sens: 1, valeur: (e) => e.poids_kg, texte: (e) => (e.poids_kg ? masse(e.poids_kg) : '?') },
  { id: 'profondeur', nom: 'Le plus profond', icone: '🌊', sens: 1, valeur: (e) => (e.profondeur_m ? e.profondeur_m.max : null), texte: (e) => (e.profondeur_m ? `${e.profondeur_m.max.toLocaleString('fr-FR')} m` : '?') },
  { id: 'cousin', nom: 'Proche de nous', icone: '🧬', sens: 1, valeur: (e) => (cousin(e) ? cousin(e).profondeur : null), texte: (e) => (cousin(e) ? cousin(e).court || cousin(e).nom : '?') },
];

export function carte(e, { jouable, choisir } = {}) {
  const p = PLANCHES[e.planche];
  const c = el('article', { class: 'vv-carte', style: { '--c': p.couleur } },
    el('div', { class: 'haut' }, el('b', {}, `${p.icone} ${e.nomFr}`), el('i', {}, e.nomLatin)),
    e.photo ? el('img', { src: adresseImage(e.photo.fichier), alt: e.nomFr, loading: 'lazy' }) : el('div', { class: 'vv-vide' }, p.icone));
  const liste = el('ul');
  for (const s of STATS) {
    const contenu = [el('span', {}, `${s.icone} ${s.nom}`), el('b', {}, s.texte(e))];
    liste.append(el('li', { 'data-stat': s.id }, jouable ? el('button', { type: 'button', onclick: () => choisir(s) }, ...contenu) : el('span', {}, ...contenu)));
  }
  c.append(liste);
  if (e.photo) c.append(el('div', { class: 'credit' }, `Photo : ${e.photo.auteur}, ${e.photo.licence}, Wikimedia Commons`));
  return c;
}
const dos = () => el('article', { class: 'vv-carte' }, el('div', { class: 'vv-dos' }, '🌳'));

/** 1 si a gagne, -1 si b gagne, 0 égalité. Une valeur inconnue perd. */
export function comparer(s, a, b) {
  const va = s.valeur(a); const vb = s.valeur(b);
  if ((va === null || va === undefined) && (vb === null || vb === undefined)) return 0;
  if (va === null || va === undefined) return -1;
  if (vb === null || vb === undefined) return 1;
  if (va === vb) return 0;
  return (va > vb ? 1 : -1) * s.sens;
}

export default {
  titre: 'Le duel des espèces',
  sousTitre: 'un jeu de cartes à jouer ici ou à imprimer',
  // sur téléphone, si les deux cartes ne tiennent pas côte à côte : une carte à la fois (commun/telephone.js)
  telephonePanneaux: [
    { nom: '🃏 Ta carte', el: '.vv-duel .vv-table-jeu > div:first-child' },
    { nom: '🤖 L\'ordinateur', el: '.vv-duel .vv-table-jeu > div:nth-child(2)' },
  ],
  telephonePanneauxSiBesoin: true,

  monter(zone, livre) {
    const jeu = el('div', { class: 'vv-duel' });
    const planche = el('div', { class: 'cache' });
    zone.append(jeu, planche);
    const app = {
      joueur: [], ordi: [], gagnes: livre.lire('parties-gagnees', 0),
      nouvellePartie(paquet) {
        const p = paquet || melanger(ESPECES);
        app.joueur = p.filter((_, i) => i % 2 === 0);
        app.ordi = p.filter((_, i) => i % 2 === 1);
        livre.taire();
        app.dessiner();
      },
      dessiner(resultat) {
        const moi = app.joueur[0]; const lui = app.ordi[0];
        const score = el('div', { class: 'vv-score' }, `Toi : ${app.joueur.length} carte${app.joueur.length > 1 ? 's' : ''} · Ordinateur : ${app.ordi.length} carte${app.ordi.length > 1 ? 's' : ''}`);
        const table = el('div', { class: 'vv-table-jeu' });
        if (!moi || !lui) {
          const gagne = !lui;
          if (gagne) { app.gagnes += 1; livre.garder('parties-gagnees', app.gagnes); livre.reussir('duel-gagne'); }
          jeu.replaceChildren(score, el('p', { class: 'vv-score' }, gagne ? '🏆 Tu as gagné toutes les cartes !' : 'L\'ordinateur a toutes les cartes…'),
            el('div', { class: 'rangee', style: { justifyContent: 'center' } }, el('button', { class: 'principal', onclick: () => app.nouvellePartie() }, 'Nouvelle partie')));
          return;
        }
        if (!resultat) {
          table.append(el('div', {}, el('div', { class: 'etiquette' }, 'Ta carte : touche une caractéristique'), carte(moi, { jouable: true, choisir: (s) => app.jouer(s) })),
            el('div', {}, el('div', { class: 'etiquette' }, 'Carte de l\'ordinateur'), dos()));
          jeu.replaceChildren(score, table, el('div', { class: 'rangee', style: { justifyContent: 'center', marginTop: '.6em' } },
            el('span', { class: 'etiquette' }, `Parties gagnées : ${app.gagnes}`),
            el('button', { class: 'petit', onclick: () => app.nouvellePartie() }, '↻ Recommencer')));
          return;
        }
        const { s, r } = resultat;
        const cm = carte(moi); const cl = carte(lui);
        cm.querySelector(`[data-stat="${s.id}"]`).classList.add(r > 0 ? 'gagne' : r < 0 ? 'perd' : 'egal');
        cl.querySelector(`[data-stat="${s.id}"]`).classList.add(r < 0 ? 'gagne' : r > 0 ? 'perd' : 'egal');
        table.append(el('div', {}, el('div', { class: 'etiquette' }, 'Ta carte'), cm), el('div', {}, el('div', { class: 'etiquette' }, 'Carte de l\'ordinateur'), cl));
        jeu.replaceChildren(score, table, el('div', { class: 'rangee', style: { justifyContent: 'center', marginTop: '.6em' } },
          el('a', { class: 'bouton', href: adresseFiche(lui.id) }, `Fiche : ${lui.nomFr}`),
          el('button', { class: 'principal', onclick: () => app.suite(r) }, 'Carte suivante ▶')));
      },
      jouer(s) {
        const moi = app.joueur[0]; const lui = app.ordi[0];
        const r = comparer(s, moi, lui);
        app.dessiner({ s, r });
        const qui = r > 0 ? 'Tu gagnes' : r < 0 ? 'L\'ordinateur gagne' : 'Égalité';
        livre.dire(`${s.icone} ${s.nom} : ${moi.nomFr} <b>${s.texte(moi)}</b> contre ${lui.nomFr} <b>${s.texte(lui)}</b>. ${qui} !`, r > 0 ? 'bon' : r < 0 ? 'erreur' : '');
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
          const filtre = el('select', { 'aria-label': 'Quelles cartes imprimer' }, el('option', { value: 'toutes' }, `Toutes (${ESPECES.length})`),
            ...Object.entries(PLANCHES).map(([k, p]) => el('option', { value: k }, `${p.icone} ${p.nom}`)));
          const grille = el('div', { class: 'vv-planche-cartes' });
          const remplir = () => grille.replaceChildren(...ESPECES.filter((e) => filtre.value === 'toutes' || e.planche === filtre.value).map((e) => carte(e)));
          filtre.addEventListener('change', remplir);
          planche.append(el('div', { class: 'rangee vv-pas-imprime', style: { marginBottom: '.6em' } }, filtre,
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
<p>Regarde ta carte et <b>touche la caractéristique</b> où tu te crois le plus fort.</p>
<ul><li>📏 <b>Le plus grand</b> gagne… mais avec 🔬 <b>Le plus petit</b>, c'est le plus petit qui gagne !</li>
<li>⚖️ <b>Le plus lourd</b>, 🌊 <b>Le plus profond</b> : le plus grand chiffre gagne.</li>
<li>🧬 <b>Proche de nous</b> : gagne celui dont l'ancêtre commun avec l'humain est le plus récent (voir <a href="livre.html?l=vivant/arbre-du-vivant">l'arbre du vivant</a>).</li></ul>
<p>Le gagnant ramasse les deux cartes. Un « ? » veut dire que notre source ne donne pas ce chiffre : il perd toujours.</p>`,
      entree(app) { app.montrerPlanche(false); },
      quand: { manche({ r }, livre) { if (r > 0) livre.reussir('premiere-manche'); } },
    },
    {
      chapitre: 'Jouer', titre: 'Astuces',
      texte: `<p>En 📏, le <b>séquoia</b> (un arbre !) bat même la <b>baleine bleue</b>… mais l'<b>armillaire</b>, un champignon dont la colonie couvre des kilomètres carrés, bat tout le monde. Une <b>bactérie</b> gagne presque toujours en 🔬.</p>
<p>Pour 🌊, les champions viennent des abysses : le poisson-limace des Mariannes descend à plus de 8 000 m.</p>
<p>Les champignons perdent souvent en 🧬 face aux animaux… mais ils battent les plantes et les bactéries !</p>
<p>Les insectes n'ont pas de profondeur : en 🌊, ils perdent. Choisis bien.</p>${vigRangee('sequoia', 'baleine-bleue', 'armillaria-ostoyae', 'poisson-limace-des-mariannes')}`,
      entree(app) { app.montrerPlanche(false); },
    },
    {
      chapitre: 'Imprimer', titre: 'Imprimer les cartes',
      texte: `<p>Tu peux imprimer les cartes pour jouer sans écran, à deux ou plus.</p>
<p>Choisis lesquelles (toutes, ou une seule planche), touche <b>Imprimer</b>, puis découpe-les.</p>
<p>À plusieurs : chacun retourne sa carte du dessus, celui dont c'est le tour annonce une caractéristique, le plus fort ramasse.</p>`,
      entree(app) { app.montrerPlanche(true); },
      sortie(app) { app.montrerPlanche(false); },
    },
  ],
};
