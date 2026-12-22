// SPDX-License-Identifier: LGPL-3.0-or-later
// Le tableau des 118 éléments : comprendre sa forme, puis le colorier propriété par propriété.
import { el } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { chargerElements, tableauPeriodique, PROPRIETES, legende, texteValeur, adresseFiche } from '../atomes.js';

const ELEMENTS = await chargerElements();
const parZ = (z) => ELEMENTS[z - 1];
const prop = (id) => PROPRIETES.find((p) => p.id === id);
const colonneLarge = (e) => (e.ligne >= 9 ? e.z - (e.ligne === 9 ? 57 : 89) + 3 : e.colonne <= 2 ? e.colonne : e.colonne === 3 ? 17 : e.colonne + 14);

const livreTableau = {
  titre: 'Le tableau des 118 éléments',
  // Sur téléphone (commun/telephone.js) : les propriétés à colorier d'un côté, le tableau (en trois tranches) et sa fiche de l'autre
  telephonePanneaux: [
    { nom: '🧪 Tableau', el: '.at-appli-tableau > :is(.at-info-ligne, .at-tableau)' },
    { nom: '🎨 Propriétés', el: '.at-appli-tableau > :is(.titre-appli, .at-proprietes), .at-appli-tableau > div:has(> .at-legende)' },
  ],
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
          el('b', {}, `${e.z} · ${e.symbole} · ${e.nom}`), ' — ', app.propriete.nom.replace(/^./, (c) => c.toLowerCase()), ' : ',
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
<p>Et pourquoi ces longueurs-là ? Les électrons se rangent sur des « étagères » de 2, 6, 10 et 14 places : ce sont les morceaux du tableau. Lis <a href="livre.html?l=atomes/atome#p15">« Et après ? »</a> dans le livre « C'est quoi, un atome ? ».</p>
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
<p>Une question avant de colorier : <b>combien d'éléments sont liquides à 20 °C</b> ?</p>
<div data-hypothese="liquides"></div>
<div data-quand="hypothese-liquides" class="cache"><button class="montre" data-action="etat">Montre-moi les liquides</button>
<div class="encadre retiens">Seulement deux liquides à 20 °C : le <b>brome</b> et le <b>mercure</b>.</div></div>`,
      entree(app, livre) {
        if (app.propriete.id === 'etat') app.colorier(prop('famille'));
        const liquides = ELEMENTS.filter((e) => e.etat === 'liquide');
        placerHypothese(livre, {
          id: 'liquides', question: 'Combien des 118 éléments sont liquides à 20 °C ?',
          rappel: ['Un élément est liquide quand la température est <b>entre</b> sa fonte et son ébullition.', 'L\'eau, elle, est liquide de 0 °C à 100 °C.', 'Plus de 90 éléments sont des métaux. Un morceau de fer fond vers 1 500 °C.'],
          nombre: { min: 0, max: 40, pas: 1, depart: 10, unite: 'liquides', reperes: [{ v: 2, t: '2' }, { v: 10, t: '10' }, { v: 30, t: '30' }] },
          tolerance: 1,
          pourquoi: [
            { v: 'metaux', t: 'Presque tous les métaux fondent bien plus chaud que 20 °C', juste: true },
            { v: 'beaucoup', t: 'Il y a beaucoup d\'éléments, donc beaucoup de liquides' },
            { v: 'gaz', t: 'Il y a à peu près autant de liquides que de gaz' },
          ],
          reponse: liquides.length,
          comparer: (pari, vrai, { defaut }) => `${defaut} Les deux : le brome et le mercure. Tous les autres fondent au-dessus de 20 °C (solides) ou bouillent en dessous (gaz, ${ELEMENTS.filter((e) => e.etat === 'gaz').length} en tout).`,
          reveler: () => { app.colorier(prop('etat')); app.marquer(liquides.map((e) => e.z)); livre.signaler('liquides'); },
        });
      },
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
      texte: `<p>Avant de colorier par <b>température de fonte</b>, une hypothèse : <b>où sont les éléments qui fondent le plus chaud</b> ?</p>
<div data-hypothese="fonte"></div>
<div data-quand="hypothese-fonte" class="cache"><p>Le tout foncé, au milieu, fond à plus de 3 000 °C ! Les cases hachurées : personne n'a encore pu mesurer.</p>
<button class="montre" data-action="voir" data-p="fusion">La fonte</button>
<p>Et maintenant la <b>lourdeur</b> (le poids d'un litre) : où sont les plus lourds ?</p>
<div data-hypothese="lourd"></div>
<div data-quand="hypothese-lourd" class="cache"><p>Les éléments les plus lourds sont regroupés au milieu, en bas.</p>
<button class="montre" data-action="voir" data-p="densite">La lourdeur</button></div></div>`,
      entree(app, livre) {
        if (['fusion', 'densite'].includes(app.propriete.id)) app.colorier(prop('famille'));
        const zones = [{ v: 'gauche', t: 'À gauche (colonnes 1 et 2)', icone: '⬅️' }, { v: 'milieu', t: 'Au milieu', icone: '⏺️' }, { v: 'droite', t: 'À droite (les gaz et leurs voisins)', icone: '➡️' }];
        placerHypothese(livre, {
          id: 'fonte', question: 'Les éléments qui fondent le plus chaud sont plutôt…',
          rappel: ['À droite, il y a les gaz : ils fondent très froid.', 'À gauche, le sodium et le potassium sont des métaux si mous qu\'on les coupe au couteau.', 'Au milieu, le fer, le titane, le tungstène (le fil des vieilles ampoules).'],
          choix: zones,
          pourquoi: [
            { v: 'durs', t: 'Les métaux du milieu sont durs et solides', juste: true },
            { v: 'gaz', t: 'À droite ce sont des gaz : ils fondent froid' },
            { v: 'mous', t: 'Les métaux de gauche sont mous' },
          ],
          reponse: 'milieu',
          comparer: (pari, vrai, { defaut }) => `${defaut} Le tungstène fond à plus de 3 400 °C. Une exception : le carbone, un peu à droite du milieu, tient aussi des températures énormes.`,
          reveler: () => { app.colorier(prop('fusion')); app.marquer([]); },
        });
        {
          placerHypothese(livre, {
            id: 'lourd', question: 'Les éléments les plus lourds (pour un litre) sont plutôt…',
            rappel: 'Le numéro d\'un élément grandit quand on descend dans le tableau : en bas, les atomes sont plus lourds.',
            choix: [{ v: 'haut', t: 'En haut', icone: '⬆️' }, { v: 'bas-milieu', t: 'En bas, au milieu', icone: '⬇️' }, { v: 'droite', t: 'À droite', icone: '➡️' }],
            pourquoi: [
              { v: 'numero', t: 'En bas, les atomes sont plus lourds', juste: true },
              { v: 'metal', t: 'Les métaux du milieu sont serrés et lourds' },
              { v: 'gaz', t: 'À droite, ce sont des gaz' },
            ],
            reponse: 'bas-milieu',
            comparer: (pari, vrai, { defaut }) => `${defaut} L'osmium et l'iridium sont les champions : un litre pèse plus de 22 kg ! Il faut des atomes lourds (en bas) et bien serrés (au milieu).`,
            reveler: () => { app.colorier(prop('densite')); app.marquer([]); },
          });
        }
      },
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
