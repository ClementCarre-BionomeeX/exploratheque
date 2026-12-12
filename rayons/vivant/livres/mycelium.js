// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le réseau sous la forêt » : le champignon visible n'est que le fruit ; le mycélium ; les mycorhizes
// (sucre contre eau et minéraux) ; le débat du « Wood Wide Web » ; l'activité « fabriquer » : construire au doigt
// un réseau de filaments qui relie arbres et feuilles, jugé avec les vraies règles (tout relié, le plus court possible).
import { el, nombre } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, vig, vigRangee } from '../champignons/champignons.js';
import { creerReseau } from '../champignons/reseau.js';

const DEFI = {
  depart: { x: 24, y: 15 },
  arbres: [{ x: 7, y: 6 }, { x: 41, y: 6 }, { x: 37, y: 25 }],
  feuilles: [{ x: 10, y: 24 }, { x: 25, y: 4 }],
};

/** Verdict du réseau construit par l'enfant (règles : tout est relié ; longueur comparée au meilleur réseau de lignes droites) */
function verdict(a) {
  const morceaux = [];
  morceaux.push(`<span class="pastille ${a.tout ? 'bon' : 'attention'}">${a.relies} / ${a.total} reliés</span>`);
  morceaux.push(`<span class="pastille">longueur : ${a.longueur} cases = ${nombre(a.longueur / 10, 1)} m</span>`);
  if (a.horsReseau > 0) morceaux.push(`<span class="pastille attention">${a.horsReseau} case(s) de filament détachée(s)</span>`);
  if (a.tout) {
    const r = a.longueur / a.reference;
    if (r <= 1) morceaux.push(`<span class="pastille bon">aussi court ou plus court que le meilleur réseau de lignes droites (${a.reference} cases) !</span>`);
    else if (r <= 1.12) morceaux.push(`<span class="pastille bon">presque aussi court que le meilleur réseau de lignes droites (${a.reference} cases)</span>`);
    else morceaux.push(`<span class="pastille attention">tout est relié, mais le meilleur réseau de lignes droites fait ${a.reference} cases : tu peux raccourcir</span>`);
  }
  return morceaux.join(' ');
}

export default {
  titre: 'Le réseau sous la forêt',
  sousTitre: 'le mycélium, et ce qu\'il échange avec les arbres',
  async monter(zone, livre) {
    const app = await preparer(zone);
    app.R = creerReseau(app, livre);
    return app;
  },
  pages: [
    {
      chapitre: 'Le fruit', titre: 'Le champignon n\'est que le fruit',
      texte: `<p>Quand tu vois un champignon dans la forêt, tu ne vois qu'une <b>petite partie</b> de lui. Ce qu'on appelle « champignon » n'est que l'organe qui fabrique les <span class="mot" data-def="Des grains minuscules, plus petits qu'un grain de poussière, qui servent à faire naître de nouveaux champignons, un peu comme des graines.">spores</span> : un peu comme une <b>pomme</b> est le fruit d'un pommier.</p>
        <p>Le vrai champignon vit <b>sous la terre</b> (ou dans le bois) : c'est un immense filet de filaments blancs, le <span class="mot" data-def="L'ensemble des filaments d'un champignon. Mot savant, du grec « mukês », champignon.">mycélium</span>.</p>
        <button class="montre" data-action="terre">Montre-moi ce qu'il y a sous la terre</button>
        <div data-quand="terre" class="cache"><p>Le champignon visible vit le plus souvent <b>quelques jours</b>. Le mycélium, lui, vit bien plus longtemps.</p></div>
        ${RAPPEL}`,
      entree(app) {
        app.vider(); app.titre('Une forêt vue de dessus');
        app.R.installer({ ...DEFI, terre: true });
        app.R.pousser({ avecCibles: true, graine: 4, vitesse: 400, branchement: 0.1, maxPointes: 140 });
        app.R.outils({ modes: [], terre: true });
      },
      actions: { terre(app, livre) { app.R.installer({ ...DEFI, terre: false }); app.R.pousser({ graine: 4, vitesse: 400, branchement: 0.1, maxPointes: 140 }); app.R.outils({ modes: [], terre: true }); livre.signaler('terre'); } },
    },
    {
      chapitre: 'Le fruit', titre: 'Des filaments très fins',
      texte: `<p>Le mycélium est fait de filaments appelés <span class="mot" data-def="Un filament de champignon, un tube très fin. Au pluriel : des hyphes.">hyphes</span>. Un filament mesure de <b>5 à 10 μm</b> d'épaisseur (un <span class="mot" data-def="Un millième de millimètre. On l'écrit μm.">micromètre</span> = un millième de millimètre) : bien plus fin qu'un cheveu.</p>
        <p>Il y en a énormément : <b>10 cm³</b> de bonne terre (un dé à coudre bien rempli) peuvent contenir jusqu'à <b>1 km</b> de filaments !</p>
        <p>Comment ils poussent :</p>
        <ol><li>un filament pousse par sa <b>pointe</b> ;</li><li>il se <b>ramifie</b> (une pointe se dédouble) ;</li><li>quand deux filaments se touchent, ils se <b>soudent</b> : c'est une <span class="mot" data-def="Mot savant : la soudure de deux filaments qui se touchent. Le réseau devient un filet.">anastomose</span>.</li></ol>
        <button class="montre" data-action="pousser">Montre-moi une spore qui germe</button>
        <div data-quand="finPousse" class="cache"><p>Tu as vu ? Les pointes partent dans toutes les directions et le réseau devient un <b>filet</b>. Dans la vraie vie, un mycélium peut pousser de plusieurs centimètres par jour.</p></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.vider(); app.titre('Une spore germe');
        app.R.installer({ depart: { x: 24, y: 15 } });
        app.R.outils({ modes: [] });
        app.info('Touche « Montre-moi » pour faire germer la spore.');
      },
      actions: { pousser(app) { app.R.installer({ depart: { x: 24, y: 15 } }); app.R.pousser({ avecCibles: false, graine: 2 + Math.floor(Math.random() * 99), vitesse: 1 }); } },
      quand: {
        pousse(d, livre, app) { app.info(`<span class="pastille">temps : ${d.temps}</span><span class="pastille">${d.cases} cases de filament</span><span class="pastille bon">${d.soudures} soudure(s)</span>`); },
      },
    },
    {
      chapitre: 'Le marché', titre: 'Le marché sous la forêt',
      texte: `<p>Beaucoup de champignons vivent <b>en équipe</b> avec les racines des arbres. Cette équipe s'appelle une <span class="mot" data-def="Du grec « mukês » (champignon) et « rhiza » (racine) : l'association d'un champignon et des racines d'une plante.">mycorhize</span>. C'est un échange, comme au marché :</p>
        <ul><li>l'arbre fabrique du <b style="color:#a07800">sucre</b> avec la lumière du soleil (la <span class="mot" data-def="Ce que font les plantes vertes : fabriquer du sucre avec la lumière, l'eau et le gaz carbonique de l'air.">photosynthèse</span>) et en donne au champignon ;</li>
        <li>le champignon, avec ses filaments partout dans le sol, apporte à l'arbre de l'<b style="color:#1d63a8">eau</b> et des <b style="color:#1d63a8">minéraux</b> (du phosphore, de l'azote…).</li></ul>
        <p>Plus de <b>90 %</b> des plantes dépendent d'une mycorhize. Dans un type de mycorhize, le champignon consomme <b>20 %</b> des sucres fabriqués par la plante. Et un seul arbre peut avoir <b>15</b> champignons partenaires différents, ou plus.</p>
        <button class="montre" data-action="circuler">Montre-moi l'échange</button>
        ${RAPPEL}`,
      entree(app) {
        app.vider(); app.titre('Sucre contre eau et minéraux');
        app.R.installer({ depart: { x: 24, y: 15 }, arbres: [{ x: 8, y: 8 }, { x: 40, y: 9 }], feuilles: [{ x: 24, y: 25 }] });
        app.R.tracer([{ x: 8, y: 8 }, { x: 16, y: 12 }, { x: 24, y: 15 }, { x: 32, y: 12 }, { x: 40, y: 9 }]);
        app.R.tracer([{ x: 24, y: 15 }, { x: 24, y: 25 }]);
        app.R.outils({ modes: [], circuler: true });
      },
      actions: { circuler(app) { app.R.circuler(); } },
      quand: { circule(d, livre, app) { app.info('<span class="pastille" style="background:#fbefc0">● sucre : de l\'arbre vers le champignon</span><span class="pastille" style="background:#d9eafa">● eau et minéraux : du sol vers les arbres</span>'); } },
    },
    {
      chapitre: 'Le marché', titre: 'Les arbres se parlent-ils ?',
      texte: `<p>Tu entendras peut-être parler du « <b>Wood Wide Web</b> » (l'« Internet des bois ») : l'idée que les arbres d'une forêt seraient tous reliés par les champignons, qu'ils se <b>partageraient</b> du sucre et s'enverraient des <b>messages d'alerte</b>.</p>
        <p>Attention : c'est un sujet <b>discuté</b> par les scientifiques.</p>
        <ul><li>L'échange <b>entre un arbre et son champignon</b> (la mycorhize), lui, est bien connu.</li>
        <li>Mais beaucoup d'affirmations sur le Wood Wide Web (le partage entre arbres, les messages d'alerte) sont <b>critiquées</b> : les preuves sont faibles.</li>
        <li>Par exemple, on a mesuré du carbone qui passe d'un jeune bouleau à un jeune douglas voisin… mais on n'a pas prouvé que c'était par le réseau de champignons.</li></ul>
        <div class="encadre">Un bon scientifique dit aussi « on ne sait pas encore ». Dans les jeux de ce livre, le sucre va des arbres vers le champignon, et l'eau va du sol vers les arbres : c'est la partie qu'on connaît bien.</div>
        ${vig('bouleau', 'douglas')}${RAPPEL}`,
      entree(app) {
        app.vider(); app.titre('Ce qu\'on sait, ce qu\'on discute');
        app.scene.append(photo('mycelium', 'Du mycélium blanc sous un champignon.'),
          el('div', { class: 'ch-carte', html: '<b>Bien connu</b> : arbre ⇄ champignon (sucre contre eau et minéraux).<br><b>Discuté</b> : arbre → champignon → autre arbre (partage, messages).' }));
      },
    },
    {
      chapitre: 'Fabriquer', titre: 'À toi : construis le réseau',
      texte: `<p>À toi de jouer au champignon ! Ta spore 🍄 a germé au milieu de la forêt. Tu dois faire pousser tes filaments pour atteindre :</p>
        <ul><li>les <b>3 arbres</b> 🌳 (pour recevoir leur sucre),</li><li>les <b>2 tas de feuilles mortes</b> 🍂 (ta nourriture et tes minéraux).</li></ul>
        <p><b>Règle du vrai champignon :</b> un filament pousse par sa <b>pointe</b>. Pose le doigt sur un filament qui existe (ou sur la spore) et glisse. Fabriquer du filament coûte de l'énergie : essaie d'utiliser <b>le moins de filament possible</b>.</p>
        <div data-quand="toutRelie" class="cache"><div class="encadre retiens">Tout est relié ! Touche « 💧 Faire circuler » pour voir l'échange. Puis essaie de faire plus court : les livres des villes t'apprennent à trouver <a href="livre.html?l=villes/moins-de-fil">le moins de fil possible</a> et les <a href="livre.html?l=villes/carrefour">carrefours qui raccourcissent</a>.</div></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.vider(); app.titre('Défi : relie 3 arbres et 2 tas de feuilles');
        const garde = livre.lire('defi', null);
        app.R.installer({ ...DEFI, cases: garde || [] });
        app.R.outils({ modes: ['filament', 'gomme'], circuler: true, recommencer: () => { livre.garder('defi', null); app.R.installer({ ...DEFI }); app.R.apres(); } });
        app.R.apres();
      },
      quand: {
        reseau(a, livre, app) {
          app.info(verdict(a));
          livre.garder('defi', [...app.R.cases].map((c) => { const [x, y] = c.split(',').map(Number); return { x, y }; }));
          if (a.tout) {
            livre.signaler('toutRelie');
            if (a.longueur <= a.reference * 1.12) { livre.reussir('defi'); livre.dire('Bravo, champignon économe ! Ton réseau relie tout et il est presque aussi court que possible.', 'bon'); }
          }
        },
      },
    },
    {
      chapitre: 'Fabriquer', titre: 'Ta forêt à toi',
      texte: `${vig('taupe')}<p>Maintenant, invente ta forêt : choisis 🌳 <b>Arbre</b> ou 🍂 <b>Feuilles</b> et touche le sol pour les poser. Puis construis le réseau avec ✏️ <b>Filament</b>.</p>
        <p>Ensuite, touche <b>▶ Laisser pousser</b> : un champignon « automatique » pousse tout seul, au hasard, en sentant la nourriture quand elle est assez près. Compare : le vrai champignon ne connaît pas la carte ! Il explore partout, et son réseau est bien plus long que le tien… mais il trouve aussi la nourriture qu'il ne connaissait pas.</p>
        <div data-quand="finPousse" class="cache"><p>Le champignon automatique a soudé ses filaments à plusieurs endroits : un <b>filet</b> avec des boucles, c'est plus long, mais si un filament est coupé (par une taupe, une bêche…), la nourriture passe encore par un autre chemin. Compare avec le livre <a href="livre.html?l=villes/panne">la panne</a> des villes !</p></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.vider(); app.titre('Ta forêt');
        app.R.installer({ depart: { x: 24, y: 15 }, arbres: [{ x: 10, y: 8 }], feuilles: [{ x: 36, y: 22 }] });
        app.R.outils({ modes: ['arbre', 'feuilles', 'filament', 'gomme'], pousser: true, circuler: true, recommencer: () => { app.R.installer({ depart: { x: 24, y: 15 } }); app.R.apres(); } });
        app.R.apres();
      },
      quand: {
        reseau(a, livre, app) { app.info(verdict(a)); },
        finPousse(d, livre, app) { app.info(`<span class="pastille">champignon automatique : ${d.cases} cases de filament</span><span class="pastille">${d.atteintes} / ${d.total} trouvés</span><span class="pastille bon">${d.soudures} soudures</span>`); },
      },
    },
    {
      chapitre: 'Record', titre: 'Le plus grand être vivant ?',
      texte: `<p>Certains mycéliums deviennent gigantesques. Dans l'<b>Oregon</b> (aux États-Unis), dans la forêt nationale de Malheur, une seule <b>armillaire</b> (<i>Armillaria ostoyae</i>) :</p>
        <ul><li>couvre <b>9,1 km²</b> : à peu près un carré de 3 km de côté !</li>
        <li>aurait environ <b>8 000 ans</b> ;</li>
        <li>pourrait peser jusqu'à <b>35 000 tonnes</b>.</li></ul>
        <p>C'est l'un des plus grands êtres vivants connus. En surface, on ne voit que ses petits champignons couleur miel, en automne. L'armillaire est un <b>parasite</b> : elle attaque les racines des arbres et peut les tuer.</p>
        <p>📇 Sa fiche : <a href="livre.html?l=vivant/espece&id=armillaria-ostoyae&cle=vivant/espece-armillaria-ostoyae">Armillaria ostoyae</a>.</p>
        ${RAPPEL}`,
      entree(app) {
        app.vider(); app.titre('L\'armillaire de l\'Oregon');
        app.scene.append(photo('armillaire', 'Des champignons d\'armillaire (Armillaria ostoyae) : le petit bout visible d\'un énorme mycélium.'));
      },
    },
  ],
};
