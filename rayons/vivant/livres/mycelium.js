// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le réseau sous la forêt » : le champignon visible n'est que le fruit ; le mycélium ; les mycorhizes
// (sucre contre eau et minéraux) ; le débat du « Wood Wide Web » ; l'activité « fabriquer » : construire au doigt
// un réseau de filaments qui relie arbres et feuilles, jugé avec les vraies règles (tout relié, le plus court possible).
import { el, nombre } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, vig, vigRangee } from '../champignons/champignons.js';
import { creerReseau } from '../champignons/reseau.js';
import { placerHypothese, noterHypothese } from '../../../commun/hypothese.js';

const DEFI = {
  depart: { x: 24, y: 15 },
  arbres: [{ x: 7, y: 6 }, { x: 41, y: 6 }, { x: 37, y: 25 }],
  feuilles: [{ x: 10, y: 24 }, { x: 25, y: 4 }],
};

/** Verdict du réseau construit par l'enfant (règles : tout est relié ; longueur comparée au meilleur réseau de lignes droites).
 *  `avecReference: false` : avant la vérification, la longueur de référence reste cachée (hypothèse d'abord, 19/12). */
function verdict(a, { avecReference = true } = {}) {
  const morceaux = [];
  morceaux.push(`<span class="pastille ${a.tout ? 'bon' : 'attention'}">${a.relies} / ${a.total} reliés</span>`);
  morceaux.push(`<span class="pastille">longueur : ${a.longueur} cases = ${nombre(a.longueur / 10, 1)} m</span>`);
  if (a.horsReseau > 0) morceaux.push(`<span class="pastille attention">${a.horsReseau} case(s) de filament détachée(s)</span>`);
  if (a.tout && !avecReference) morceaux.push('<span class="pastille bon">tout est relié : quand ton réseau te semble le plus court possible, touche « 🔒 Je vérifie mon réseau »</span>');
  if (a.tout && avecReference) {
    const r = a.longueur / a.reference;
    if (r <= 1) morceaux.push(`<span class="pastille bon">aussi court ou plus court que le meilleur réseau de lignes droites (${a.reference} cases) !</span>`);
    else if (r <= 1.12) morceaux.push(`<span class="pastille bon">presque aussi court que le meilleur réseau de lignes droites (${a.reference} cases)</span>`);
    else morceaux.push(`<span class="pastille attention">tout est relié, mais le meilleur réseau de lignes droites fait ${a.reference} cases : tu peux raccourcir</span>`);
  }
  return morceaux.join(' ');
}

/** La comparaison, sans juger, entre le réseau de l'enfant et le meilleur réseau de lignes droites */
function comparaisonReseau(a) {
  const r = a.longueur / a.reference;
  const ecart = a.longueur - a.reference;
  const debut = `Ton réseau : <b>${a.longueur} cases</b> de filament. Le meilleur réseau de lignes droites : <b>${a.reference} cases</b>.`;
  if (r <= 1) return `${debut} Aussi court, ou plus court : tes filaments partagent bien leurs chemins (en diagonale, une case compte comme un pas).`;
  if (r <= 1.12) return `${debut} Seulement ${ecart} case${ecart > 1 ? 's' : ''} de plus : tu étais tout près du plus court.`;
  return `${debut} ${ecart} cases de plus. Ce qui raccourcit : aller tout droit vers chaque cible, et faire partir les filaments d'un tronc commun plutôt que de la spore à chaque fois.`;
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
        <div data-hypothese="filaments"></div>
        <div data-quand="hypothese-filaments" class="cache"><p>Il y en a énormément : <b>10 cm³</b> de bonne terre (un dé à coudre bien rempli) peuvent contenir jusqu'à <b>1 km</b> de filaments !</p></div>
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
        placerHypothese(livre, {
          id: 'filaments', question: 'Dans un dé à coudre rempli de bonne terre (10 cm³), combien de mètres de filaments peut-il y avoir, au plus ?',
          rappel: ['Un filament de champignon fait 5 à 10 μm d\'épaisseur : environ 10 fois plus fin qu\'un cheveu.', 'Il se ramifie et se replie partout entre les grains de terre.'],
          nombre: { min: 0.01, max: 1e5, echelle: 'log', depart: 1, unite: 'mètres', reperes: [{ v: 0.1, t: '10 cm' }, { v: 10, t: '10 m' }, { v: 1000, t: '1 km' }] },
          tolerance: 3, reponse: 1000,
          pourquoi: [
            { v: 'fin', t: 'Les filaments sont si fins qu\'il en tient énormément', juste: true },
            { v: 'petit', t: 'Un dé à coudre, c\'est petit : quelques centimètres de filament', retour: 'Le dé est petit… mais un filament est si fin que des milliers de mètres tiennent dedans, repliés entre les grains de terre.' },
          ],
          expliquer: () => '1 000 mètres, c\'est 1 km : la longueur d\'une grande promenade, rangée dans un dé à coudre.',
        });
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
        <p>Réfléchis avant de tracer : quels chemins peuvent être <b>partagés</b> ? Quand ton réseau relie tout et te semble le plus court, touche <b>« 🔒 Je vérifie mon réseau »</b> : une seule vérification, puis on compare avec le meilleur réseau.</p>
        <div data-quand="verifie" class="cache"><div class="encadre retiens">Touche « 💧 Faire circuler » pour voir l'échange. Pour aller plus loin : les livres des villes t'apprennent à trouver <a href="livre.html?l=villes/moins-de-fil">le moins de fil possible</a> et les <a href="livre.html?l=villes/carrefour">carrefours qui raccourcissent</a>.</div></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.vider(); app.titre('Défi : relie 3 arbres et 2 tas de feuilles');
        const garde = livre.lire('defi', null);
        app.R.installer({ ...DEFI, cases: garde || [] });
        app.verifie = livre.lire('defiVerifie', null);
        app.R.outils({ modes: ['filament', 'gomme'], circuler: true, recommencer: () => { livre.garder('defi', null); livre.garder('defiVerifie', null); app.verifie = null; app.R.installer({ ...DEFI }); app.R.apres(); } });
        // Une seule vérification par réseau : la longueur du meilleur réseau reste cachée jusque-là
        app.boutonVerifier = el('button', { class: 'principal', disabled: true, onclick: () => {
          const a = app.R.analyser();
          if (!a.tout || app.verifie) return;
          app.verifie = { longueur: a.longueur, reference: a.reference };
          livre.garder('defiVerifie', app.verifie);
          noterHypothese(livre, { id: 'defi-reseau', question: 'Relier 3 arbres et 2 tas de feuilles avec le moins de filament', pari: `${a.longueur} cases`, reponse: `meilleur réseau : ${a.reference} cases`, proche: a.longueur <= a.reference * 1.12 });
          if (a.longueur <= a.reference * 1.12) livre.reussir('defi');
          app.R.apres();
          livre.signaler('verifie', { ...app.verifie });
        } }, '🔒 Je vérifie mon réseau');
        app.outils.append(app.boutonVerifier);
        app.R.apres();
      },
      quand: {
        reseau(a, livre, app) {
          const v = app.verifie;
          app.info(v ? `${verdict(a)}<div class="ch-carte ch-comparaison">⚖️ ${comparaisonReseau({ ...a, longueur: v.longueur })}${a.longueur !== v.longueur ? ` <small>(réseau vérifié : ${v.longueur} cases ; ton réseau actuel : ${a.longueur} cases)</small>` : ''}</div>` : verdict(a, { avecReference: false }));
          if (app.boutonVerifier) { app.boutonVerifier.disabled = !a.tout || !!v; app.boutonVerifier.textContent = v ? '🔒 Réseau vérifié' : '🔒 Je vérifie mon réseau'; }
          livre.garder('defi', [...app.R.cases].map((c) => { const [x, y] = c.split(',').map(Number); return { x, y }; }));
          if (a.tout) livre.signaler('toutRelie');
          if (v) livre.signaler('verifie', v);
        },
      },
    },
    {
      chapitre: 'Fabriquer', titre: 'Ta forêt à toi',
      texte: `${vig('taupe')}<p>Maintenant, invente ta forêt : choisis 🌳 <b>Arbre</b> ou 🍂 <b>Feuilles</b> et touche le sol pour les poser. Puis construis le réseau avec ✏️ <b>Filament</b>.</p>
        <p>Ensuite, un champignon « automatique » va pousser tout seul, au hasard, en sentant la nourriture quand elle est assez près. Lui ne connaît pas la carte ! Avant de le lancer, fais ton hypothèse :</p>
        <div data-hypothese="automatique"></div>
        <div data-quand="hypothese-automatique" class="cache"><p>Le vrai champignon explore partout : son réseau est en général bien plus long que le tien… mais il trouve aussi la nourriture qu'il ne connaissait pas. Tu peux relancer <b>▶ Laisser pousser</b> autant que tu veux.</p></div>
        <div data-quand="finPousse" class="cache"><p>Le champignon automatique a soudé ses filaments à plusieurs endroits : un <b>filet</b> avec des boucles, c'est plus long, mais si un filament est coupé (par une taupe, une bêche…), la nourriture passe encore par un autre chemin. Compare avec le livre <a href="livre.html?l=villes/panne">la panne</a> des villes !</p></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.vider(); app.titre('Ta forêt');
        app.R.installer({ depart: { x: 24, y: 15 }, arbres: [{ x: 10, y: 8 }], feuilles: [{ x: 36, y: 22 }] });
        app.R.outils({ modes: ['arbre', 'feuilles', 'filament', 'gomme'], pousser: true, circuler: true, recommencer: () => { app.R.installer({ depart: { x: 24, y: 15 } }); app.R.apres(); } });
        app.R.boutonPousser.disabled = true; // le champignon automatique pousse APRÈS l'hypothèse
        app.R.apres();
        const h = placerHypothese(livre, {
          id: 'automatique', memoire: false, rejouer: '↺ Une autre hypothèse',
          question: 'Le champignon automatique pousse au hasard. Pour trouver la même nourriture, il fabriquera…',
          rappel: ['Ton réseau, toi, va tout droit : tu vois la carte.', 'Le champignon automatique ne voit rien : il pousse dans toutes les directions et ne sent la nourriture que de près.'],
          choix: [{ v: 'moins', t: 'Moins de filament que mon réseau', icone: '➖' }, { v: 'pareil', t: 'À peu près autant', icone: '🟰' }, { v: 'plus', t: 'Beaucoup plus (au moins 2 fois)', icone: '➕' }],
          pourquoi: [
            { v: 'hasard', t: 'Au hasard, on explore beaucoup de chemins inutiles', juste: true },
            { v: 'malin', t: 'Un vrai champignon est plus malin qu\'un enfant', retour: 'Il est très efficace pour trouver de la nourriture qu\'il ne connaît pas… mais sans carte, il explore partout : ça coûte beaucoup de filament.' },
          ],
          pret: () => (app.R.analyser().tout ? true : 'Relie d\'abord ta forêt avec ✏️ Filament : il faut ton réseau pour comparer.'),
          reveler: (pari, { restaure }) => {
            const moi = app.R.analyser().longueur;
            if (restaure) return null;
            return new Promise((ok) => { app.finAttendu = (d) => ok({ auto: d.cases, moi }); app.R.pousser({ graine: 1 + Math.floor(Math.random() * 1000) }); });
          },
          reponse: (pari, r) => { if (!r) return 'plus'; const k = r.auto / Math.max(1, r.moi); return k < 0.8 ? 'moins' : k < 2 ? 'pareil' : 'plus'; },
          comparer: (pari, rep, { defaut }) => `${defaut}${app.dernierPousse ? ` Le champignon automatique : <b>${app.dernierPousse.auto} cases</b> de filament ; ton réseau : <b>${app.dernierPousse.moi} cases</b>.` : ''}`,
          apres: () => { app.R.boutonPousser.disabled = false; },
          recommencer: () => { app.R.boutonPousser.disabled = true; },
        });
        app.hypAuto = h;
      },
      quand: {
        reseau(a, livre, app) { app.info(verdict(a)); },
        finPousse(d, livre, app) {
          app.info(`<span class="pastille">champignon automatique : ${d.cases} cases de filament</span><span class="pastille">${d.atteintes} / ${d.total} trouvés</span><span class="pastille bon">${d.soudures} soudures</span>`);
          if (app.finAttendu) { const f = app.finAttendu; app.finAttendu = null; app.dernierPousse = { auto: d.cases, moi: app.R.analyser().longueur }; f(d); }
        },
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
