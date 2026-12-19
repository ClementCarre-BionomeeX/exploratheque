// SPDX-License-Identifier: LGPL-3.0-or-later
// Le tableau des 118 éléments : comprendre sa forme, puis le colorier propriété par propriété.
import { el } from '../../../commun/outils.js';
import { chargerElements, tableauPeriodique, PROPRIETES, legende, texteValeur, adresseFiche } from '../atomes.js';

const ELEMENTS = await chargerElements();
const parZ = (z) => ELEMENTS[z - 1];
const prop = (id) => PROPRIETES.find((p) => p.id === id);
const colonneLarge = (e) => (e.ligne >= 9 ? e.z - (e.ligne === 9 ? 57 : 89) + 3 : e.colonne <= 2 ? e.colonne : e.colonne === 3 ? 17 : e.colonne + 14);

const livreTableau = {
  titre: 'Le tableau des 118 éléments',
  sousTitre: 'toutes les briques de l\'Univers, bien rangées',

  monter(zone, livre) {
    const app = { propriete: prop(livre.lire('propriete', 'famille')) || PROPRIETES[0], choisi: null, large: false, tour: 0 };
    const selecteur = el('div', { class: 'at-proprietes' });
    for (const p of PROPRIETES) {
      selecteur.append(el('button', { class: 'petit', 'data-prop': p.id, onclick: () => app.colorier(p) }, p.nom));
    }
    const AIDE = 'Touche un élément pour voir sa valeur, touche-le encore pour ouvrir sa fiche.';
    const info = el('div', { class: 'at-info' }, AIDE);
    // Enlève tout ce qui est surligné (lignes, colonnes, familles, élément choisi) — retour de Clément, 19/12
    const btnEffacer = el('button', { class: 'at-effacer', disabled: true, title: 'Enlever les cases surlignées', onclick: () => app.effacer() }, '✖ Effacer la sélection');
    const zoneLegende = el('div');
    const t = tableauPeriodique(ELEMENTS, {
      choix(e) {
        if (app.choisi === e.z) { location.href = adresseFiche(e.z); return; }
        app.choisir(e.z);
        livre.signaler('choix', e);
      },
    });
    zone.append(el('div', { class: 'at-appli-tableau' },
      el('div', { class: 'titre-appli' }, 'Colorier le tableau selon…'), selecteur,
      el('div', { class: 'at-info-ligne' }, info, btnEffacer), t.racine, zoneLegende));
    const majEffacer = () => { btnEffacer.disabled = !t.racine.querySelector('.at-case.marque, .at-case.choisi'); };

    Object.assign(app, {
      t,
      colorier(p) {
        app.propriete = p;
        livre.garder('propriete', p.id);
        t.colorier(p);
        zoneLegende.replaceChildren(legende(p, ELEMENTS));
        for (const b of selecteur.children) b.classList.toggle('actif', b.dataset.prop === p.id);
        if (app.choisi) app.choisir(app.choisi);
        livre.signaler('propriete', p);
      },
      choisir(z) {
        app.choisi = z;
        const e = parZ(z);
        t.marquer([z], 'choisi');
        majEffacer();
        info.replaceChildren(
          el('b', {}, `${e.z} · ${e.symbole} · ${e.nom}`), ' — ', app.propriete.nom.toLowerCase(), ' : ',
          el('span', { html: texteValeur(app.propriete, e) }), ' ',
          el('a', { class: 'bouton', href: adresseFiche(z) }, 'Ouvrir la fiche ▶'));
      },
      // garderAnimation : appelé par une animation en cours (sinon, marquer arrête l'animation en cours)
      marquer(zs, garderAnimation = false) { if (!garderAnimation) app.tour++; t.marquer(zs); majEffacer(); },
      effacer() {
        app.tour++;
        app.choisi = null;
        t.marquer([]);
        t.marquer([], 'choisi');
        info.replaceChildren(AIDE);
        majEffacer();
      },
      elargir(oui) {
        app.large = oui;
        t.racine.classList.toggle('large', oui);
        for (const e of ELEMENTS) {
          const c = t.cases.get(e.z);
          c.style.gridColumn = String(oui ? colonneLarge(e) : e.colonne);
          c.style.gridRow = String(oui && e.ligne >= 9 ? e.ligne - 3 : e.ligne);
        }
      },
    });
    app.colorier(app.propriete);
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre', titre: 'Les briques de tout',
      texte: `<p>Tout ce qui existe est fait d'<span class="mot" data-def="Des grains de matière minuscules : il en faudrait des millions côte à côte pour faire l'épaisseur d'un cheveu.">atomes</span> : ton corps, l'air, les étoiles, ce livre.</p>
<p>Il n'existe que <b>118 sortes</b> d'atomes. Chaque sorte s'appelle un <b>élément</b>.</p>
<p>Ce tableau les range tous, du plus léger au plus lourd.</p>
<button class="montre" data-action="tout">Montre-moi les 118</button>`,
      actions: {
        tout(app) {
          const tour = ++app.tour;
          app.marquer(ELEMENTS.map((e) => e.z), true);
          setTimeout(() => { if (app.tour === tour) app.marquer([], true); }, 1500);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Le numéro de chaque case',
      texte: `<p>Chaque case porte un <b>numéro</b>. C'est le nombre de <span class="mot" data-def="De toutes petites billes, au centre de l'atome, qui ont une charge électrique positive.">protons</span> au cœur de l'atome.</p>
<p>Un proton : l'<b>hydrogène</b> (1). Deux : l'<b>hélium</b> (2). Six : le <b>carbone</b> (6). Et ainsi de suite jusqu'à 118.</p>
<p>On lit le tableau comme un livre : de gauche à droite, puis on passe à la ligne.</p>
<p>Protons, neutrons, électrons : tout est expliqué dans <a href="livre.html?l=atomes/atome">« C'est quoi, un atome ? »</a>.</p>
<button class="montre" data-action="lire">Montre-moi l'ordre de lecture</button>`,
      actions: {
        async lire(app) {
          const tour = ++app.tour; // un autre bouton ou un changement de page arrête l'animation
          for (let z = 1; z <= 20; z++) {
            if (app.tour !== tour) return;
            app.marquer([z], true);
            await new Promise((r) => setTimeout(r, 220));
          }
          if (app.tour === tour) app.marquer([], true);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Les lignes',
      texte: `<p>Une ligne s'appelle une <b>période</b>. Il y en a 7.</p>
<p>À chaque nouvelle ligne, les atomes ont une couche de plus d'<span class="mot" data-def="Des particules encore plus petites qui tournent autour du cœur de l'atome.">électrons</span> autour d'eux : ils sont plus gros.</p>
<p>La 1<sup>re</sup> ligne n'a que 2 cases : la toute première couche est petite, elle n'a de place que pour 2 électrons.</p>
<button class="montre" data-action="ligne" data-n="1">Ligne 1</button> <button class="montre" data-action="ligne" data-n="4">Ligne 4</button>`,
      actions: { ligne(app, livre, d) { app.marquer(ELEMENTS.filter((e) => e.periode === Number(d.n)).map((e) => e.z)); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Les colonnes : des familles',
      texte: `<p>Une colonne s'appelle un <b>groupe</b>. Les éléments d'une même colonne se ressemblent : ils réagissent de la même façon, comme des frères et sœurs.</p>
<p>Tout à droite, les <b>gaz nobles</b> : ils ne se mélangent presque avec personne.</p>
<p>Tout à gauche (sauf l'hydrogène), les <b>métaux alcalins</b> : mous, et ils réagissent très fort avec l'eau.</p>
<button class="montre" data-action="colonne" data-n="18">Les gaz nobles</button> <button class="montre" data-action="colonne" data-n="1">La colonne 1</button>`,
      actions: {
        colonne(app, livre, d) {
          app.colorier(prop('famille'));
          app.marquer(ELEMENTS.filter((e) => e.groupe === Number(d.n)).map((e) => e.z));
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Pourquoi cette drôle de forme ?',
      texte: `<p>Les lignes ne sont pas toutes aussi longues : plus on descend, plus il y a de place pour des électrons, donc plus il y a d'éléments par ligne.</p>
<p>Les lignes 6 et 7 sont si longues que le tableau deviendrait très large. Alors on <b>découpe</b> deux morceaux de 15 cases et on les range en dessous.</p>
<button class="montre" data-action="large">Montre-moi le tableau sans découpage</button>
<button class="montre" data-action="normal">Remets-le comme avant</button>`,
      actions: { large(app) { app.elargir(true); }, normal(app) { app.elargir(false); } },
      sortie(app) { app.elargir(false); },
    },
    {
      chapitre: 'Explorer', titre: 'Colorier le tableau',
      texte: `<p>Choisis une propriété au-dessus du tableau : chaque case prend une couleur selon sa valeur.</p>
<p><b>Comment lire les couleurs</b> : sous le tableau, la <b>légende</b> dit ce que veut dire chaque couleur. Pour une température ou un poids, les couleurs vont du <b>clair</b> (petite valeur) au <b>foncé</b> (grande valeur). Les cases <b>hachurées</b> : personne ne connaît la valeur. Une case avec un <b>?</b> : la valeur est seulement prévue par le calcul. Touche une case pour lire sa valeur exacte.</p>
<p>Pour l'électricité, la chaleur et la quantité dans la croûte terrestre, la légende est <b>étirée</b> : chaque couleur vaut beaucoup de fois plus que la précédente. La légende le dit.</p>
<p>Essaie <b>Solide, liquide ou gaz à 20 °C</b> : combien de liquides trouves-tu ?</p>
<button class="montre" data-action="etat">Montre-moi</button>
<div data-quand="liquides" class="cache encadre retiens">Seulement deux liquides à 20 °C : le <b>brome</b> et le <b>mercure</b>.</div>`,
      actions: {
        etat(app, livre) {
          app.colorier(prop('etat'));
          const liquides = ELEMENTS.filter((e) => e.etat === 'liquide').map((e) => e.z);
          app.marquer(liquides);
          livre.signaler('liquides');
        },
      },
    },
    {
      chapitre: 'Explorer', titre: 'Chaud, froid, lourd, léger',
      texte: `<p>Colorie par <b>température de fonte</b> : le tout foncé, au milieu, fond à plus de 3 000 °C !</p>
<p>Colorie par <b>lourdeur</b> : les éléments les plus lourds sont regroupés au milieu, en bas.</p>
<p>Les cases hachurées : personne n'a encore pu mesurer.</p>
<button class="montre" data-action="voir" data-p="fusion">La fonte</button> <button class="montre" data-action="voir" data-p="densite">La lourdeur</button>`,
      actions: { voir(app, livre, d) { app.colorier(prop(d.p)); app.marquer([]); } },
    },
    {
      chapitre: 'Explorer', titre: 'D\'où viennent les atomes ?',
      texte: `<p>Les atomes de ton corps n'ont pas été fabriqués sur Terre. La plupart sont nés dans des <b>étoiles</b>, bien avant le Soleil.</p>
<p>Colorie par <b>Où ses atomes sont nés</b> pour voir lesquels viennent du Big Bang, des étoiles qui explosent, ou des laboratoires.</p>
<button class="montre" data-action="voir" data-p="origine">Montre-moi</button>
<p>Et par <b>Date de découverte</b> : les plus clairs sont connus depuis l'Antiquité, les plus foncés ont été fabriqués il y a peu.</p>
<button class="montre" data-action="voir" data-p="decouverte">Montre-moi les dates</button>`,
      actions: { voir(app, livre, d) { app.colorier(prop(d.p)); app.marquer([]); } },
    },
    {
      chapitre: 'Explorer', titre: 'À toi !',
      texte: `<p>Touche un élément : sa valeur s'affiche. Touche-le une deuxième fois : sa <b>fiche</b> s'ouvre.</p>
<p>Chaque fiche raconte son histoire : son nom, s'il fond facilement, s'il flotte, où il est né…</p>
<div data-quand="choix" class="cache encadre">Bon choix ! Touche-le encore pour ouvrir sa fiche.</div>`,
    },
  ],
};

// En changeant de page, on efface les cases surlignées par les boutons « Montre-moi » de la page d'avant
// (sinon une ligne ou une colonne restait surlignée sans moyen de l'enlever — retour de Clément, 19/12).
// Le bouton « ✖ Effacer la sélection » de l'appli fait la même chose à la demande.
for (const page of livreTableau.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.effacer) app.effacer(); if (entreePage) entreePage(app, livre); };
}

export default livreTableau;
