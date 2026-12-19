// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « On ne goûte jamais » : pourquoi personne ne peut reconnaître d'un coup d'œil un champignon mortel,
// l'amanite phalloïde, les fausses astuces, les bons gestes et les numéros d'urgence.
import { el } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, bouton, svg, vig, vigRangee } from '../champignons/champignons.js';
import { hypothese } from '../../../commun/hypothese.js';

const MYTHES = [
  { idee: 'Un champignon vénéneux fait noircir une cuillère en argent.', pourquoi: 'Aucun poison de champignon connu ne réagit avec l\'argent. On a essayé aussi l\'oignon et le persil : ça ne marche pas non plus.' },
  { idee: 'Si un escargot, une souris ou des insectes en mangent, c\'est qu\'il est bon.', pourquoi: 'Leur corps n\'est pas le nôtre. L\'amanite phalloïde, la plus mortelle, est souvent mangée par des larves d\'insectes !' },
  { idee: 'Les champignons dangereux ont des couleurs vives.', pourquoi: 'Faux : la couleur ne dit rien. L\'amanite phalloïde peut être verte, jaune, bronze… ou toute blanche.' },
  { idee: 'Un champignon qui bleuit quand on le coupe est toxique.', pourquoi: 'Faux dans les deux sens : la plupart des champignons mortels ne changent pas de couleur.' },
  { idee: 'Bien cuit, un champignon n\'est plus dangereux.', pourquoi: 'Le poison de l\'amanite phalloïde résiste à la cuisson, à la congélation et au séchage.' },
  { idee: 'Un champignon vénéneux a mauvais goût.', pourquoi: 'Des personnes qui ont mangé une amanite mortelle et survécu ont dit qu\'elle avait bon goût.' },
  { idee: 'S\'il fait rougir le riz à la cuisson, il est toxique.', pourquoi: 'Faux : le riz ne réagit pas aux poisons des champignons. Cette croyance a déjà causé de graves intoxications.' },
  { idee: 'Un chapeau pointu = poison, un chapeau rond = bon.', pourquoi: 'La forme du chapeau ne dit rien du poison. L\'amanite phalloïde adulte a un chapeau rond.' },
  { idee: 'Une application sur téléphone peut me dire s\'il se mange.', pourquoi: 'Les autorités de santé disent de ne pas manger un champignon reconnu par une application : elle peut se tromper.' },
];

const SITUATIONS = [
  { texte: 'En promenade, tu trouves un beau champignon blanc. Ton ami dit : « Goûte juste un petit bout, pour voir. »',
    choix: [['Je goûte un tout petit bout, ce n\'est pas grave.', false, 'Non : un tout petit bout peut suffire. Environ 30 grammes d\'amanite phalloïde, la moitié d\'un chapeau, peuvent tuer un adulte.'],
      ['Je ne le mets jamais à la bouche, et je le montre à un adulte.', true, 'Oui ! On ne goûte jamais. Montrer à un adulte, c\'est le bon réflexe.']] },
  { texte: 'Ton petit frère joue dans le jardin. Tu le vois mettre un champignon de la pelouse dans sa bouche.',
    choix: [['Je préviens tout de suite un adulte, qui appelle le centre antipoison ou le 15.', true, 'Oui ! La plupart des intoxications arrivent à de petits enfants qui mettent à la bouche un champignon de la pelouse. On appelle tout de suite, même s\'il n\'a mal nulle part : les signes arrivent souvent quelques heures après.'],
      ['J\'attends de voir s\'il a mal au ventre.', false, 'Non : avec l\'amanite phalloïde, les premiers signes arrivent en général 6 à 12 heures après… et pendant ce temps le poison agit. On appelle tout de suite.']] },
  { texte: 'Tu as touché des champignons en forêt pour les regarder.',
    choix: [['Je me lave soigneusement les mains.', true, 'Oui ! Et on ne met pas les doigts à la bouche avant.'],
      ['Je mange mon goûter tout de suite.', false, 'Pas avant de t\'être lavé soigneusement les mains !']] },
  { texte: 'Un grand dit : « Celui-là, je le reconnais, il fait noircir l\'argent, donc on peut manger les autres. »',
    choix: [['Il a raison, c\'est une vieille astuce.', false, 'Non : c\'est une fausse astuce. Aucune astuce ne marche. Il n\'existe aucun signe général qui montre qu\'un champignon est vénéneux.'],
      ['Aucune astuce ne marche : on ne mange rien sans un vrai spécialiste, et moi, je ne goûte jamais.', true, 'Exactement. Même la sporée (la couleur des spores) ne suffit pas à reconnaître un champignon.']] },
];

/** Schéma (pas une photo) d'un chapeau d'amanite : sert à montrer que la couleur change */
function schemaChapeaux() {
  const couleurs = [['#c9d9a0', 'vert pâle'], ['#d8d27a', 'jaune-vert'], ['#9aa05a', 'vert olive'], ['#a88a4a', 'bronze'], ['#f2f0e8', 'blanc']];
  const s = svg('svg', { viewBox: '0 0 500 150', class: 'ch-toile', role: 'img', 'aria-label': 'Schéma : la même espèce avec cinq couleurs de chapeau' });
  couleurs.forEach(([c, nom], i) => {
    const x = 50 + i * 100;
    s.append(svg('rect', { x: x - 6, y: 55, width: 12, height: 55, fill: '#f6f3ea', stroke: '#9b9480' }),
      svg('path', { d: `M${x - 40} 62 Q${x} 10 ${x + 40} 62 Z`, fill: c, stroke: '#6b6052', 'stroke-width': 2 }),
      svg('ellipse', { cx: x, cy: 112, rx: 16, ry: 9, fill: '#f6f3ea', stroke: '#9b9480' }),
      svg('text', { x, y: 138, 'text-anchor': 'middle', 'font-size': 15, fill: '#2b2620' }, nom));
  });
  s.append(svg('text', { x: 6, y: 16, 'font-size': 13, fill: '#6b6052' }, 'schéma — une seule et même espèce'));
  return s;
}

export default {
  titre: 'On ne goûte jamais',
  sousTitre: 'les champignons mortels ne se reconnaissent pas d\'un coup d\'œil',
  async monter(zone, livre) {
    const app = await preparer(zone);
    app.mythesVus = new Set();
    app.montrer = (quoi) => {
      app.vider();
      ({
        accueil() {
          app.titre('La règle d\'or');
          app.scene.append(el('div', { class: 'ch-carte' },
            el('p', { html: '<b>Regarder</b> un champignon : oui. <b>Le photographier</b> : oui. <b>Le dessiner</b> : oui.' }),
            el('p', { html: '<b>Le goûter</b>, le lécher, le mettre à la bouche : <b>jamais</b>.' })),
          photo('amanite-phalloide', 'L\'amanite phalloïde : le champignon le plus mortel. Elle ressemble à des champignons comestibles.'));
        },
        phalloide() {
          app.titre('L\'amanite phalloïde');
          app.scene.append(el('div', { class: 'ch-carte', html: '<b>Fiche danger</b><ul><li>Elle cause la <b>majorité</b> des empoisonnements mortels par les champignons dans le monde.</li><li>En Europe du Nord : <b>90 à 95 %</b> des morts dues aux champignons.</li><li>Environ <b>30 grammes</b>, la moitié d\'un chapeau, peuvent tuer un adulte.</li><li>La cuisson ne détruit pas son poison.</li></ul>' }),
            photo('amanite-phalloide', 'Amanite phalloïde (Amanita phalloides). Regarde la base du pied : le « sac » blanc s\'appelle la volve.'),
            el('p', { html: '<a href="livre.html?l=vivant/espece&id=amanite-phalloide&cle=vivant/espece-amanite-phalloide">📇 Sa fiche dans « Les fiches des espèces »</a>' }));
        },
        couleurs() {
          app.titre('Une seule espèce, plusieurs couleurs');
          app.scene.append(schemaChapeaux(), el('p', { html: 'Chapeau <b>vert pâle, jaune-vert, vert olive, bronze</b>… ou <b>blanc</b>. La couleur n\'est <b>pas</b> un repère fiable.' }),
            el('div', { class: 'ch-carte', html: '<b>Ses sosies comestibles</b> (d\'après les sources) : l\'oronge (amanite des Césars), la volvaire, des agarics jeunes (pour la forme blanche), une vesse-de-loup (quand elle est jeune). Et sa volve peut être cachée sous les feuilles mortes.' }));
        },
        mythes() {
          app.titre('Vraie ou fausse astuce ? Donne ton avis, puis découvre');
          // Hypothèse d'abord (19/12) : pour chaque astuce, l'enfant dit d'abord s'il pense qu'elle marche (une seule
          // réponse), en s'appuyant sur la règle de la page 1 ; puis on lui dit pourquoi elle ne marche pas.
          const grille = el('div', { class: 'ch-grille-cartes ch-grille-mythes' });
          app.hypMythes = MYTHES.map((m, i) => {
            const h = hypothese({
              livre, id: `mythe-${i + 1}`, compact: true,
              question: `« ${m.idee} »`,
              choix: [{ v: 'marche', t: 'Ça marche', icone: '✔' }, { v: 'faux', t: 'Ça ne marche pas', icone: '✘' }],
              reponse: 'faux',
              comparer: (pari) => {
                const pourquoi = m.pourquoi.replace(/^Faux\s*:\s*/, '').replace(/^\w/, (c) => c.toUpperCase());
                return pari === 'faux' ? `<b>Ça ne marche pas</b>, comme tu le pensais. ${pourquoi}`
                  : `Beaucoup de gens le croient aussi, c'est pour cela que l'astuce circule encore. Mais <b>ça ne marche pas</b>. ${pourquoi}`;
              },
              apres: () => { app.mythesVus.add(i); majCompte(); },
            });
            if (h.etat !== 'question') app.mythesVus.add(i);
            grille.append(el('div', { class: 'ch-mythe-carte' }, h.el));
            return h;
          });
          function majCompte() {
            app.info(`<span class="pastille">${app.mythesVus.size} / ${MYTHES.length} découvertes</span>`);
            livre.signaler('mythe', { vus: app.mythesVus.size });
            if (app.mythesVus.size === MYTHES.length) { livre.signaler('tousMythes'); livre.reussir('mythes'); }
          }
          app.scene.append(el('div', { class: 'hyp-rappel ch-carte', html: '📚 <b>Ce qu\'on sait</b> : il n\'existe <b>aucun signe général</b> qui montre qu\'un champignon est vénéneux (page 1). Même les spécialistes l\'examinent en entier, et hésitent parfois.' }), grille);
          // « Montre-moi » : montre toutes les réponses, sans rien noter
          app.outils.append(bouton('Montre-moi toutes les réponses', () => { app.hypMythes.forEach((h, i) => { if (h.etat === 'question') { h.montrer(); app.mythesVus.add(i); } }); majCompte(); }));
          app.info(`<span class="pastille">${app.mythesVus.size} / ${MYTHES.length} découvertes</span>`);
        },
        gestes() {
          app.titre('Les bons gestes');
          const g = [['🚫👄', 'Jamais à la bouche', 'On ne goûte jamais un champignon cueilli, même un tout petit bout.'],
            ['🧼', 'Se laver les mains', 'Après avoir touché des champignons, on se lave soigneusement les mains.'],
            ['🧑‍🤝‍🧑', 'Montrer à un adulte', 'Tu as trouvé un champignon ? Tu le montres à un adulte, sans le manger.'],
            ['👶', 'Protéger les petits', 'On ne donne jamais de champignons cueillis à de jeunes enfants, et on surveille ceux qui jouent sur la pelouse.'],
            ['📷', 'Une photo', 'Une photo des champignons aide les médecins à choisir le traitement.'],
            ['🧺', 'Séparer', 'Ceux qui cueillent séparent les espèces, et ne mettent jamais une amanite douteuse avec les autres.']];
          app.scene.append(el('div', { class: 'ch-gestes' }, ...g.map(([i, t, d]) => el('div', { class: 'ch-geste' }, el('b', {}, `${i} ${t}`), d))));
        },
        urgence() {
          app.titre('Quelqu\'un a mangé un champignon cueilli ?');
          app.scene.append(el('div', { class: 'ch-numeros' },
            el('div', { class: 'ch-numero' }, el('span', { class: 'ch-gros' }, '☎'), el('b', {}, 'Centre antipoison'), el('div', {}, '8 centres en France, 24 heures sur 24')),
            el('div', { class: 'ch-numero' }, el('span', { class: 'ch-gros' }, '15'), el('b', {}, 'SAMU'), el('div', {}, 'gratuit, en France')),
            el('div', { class: 'ch-numero' }, el('span', { class: 'ch-gros' }, '112'), el('b', {}, 'Urgence'), el('div', {}, 'dans toute l\'Union européenne'))),
            el('div', { class: 'ch-carte', html: '<b>Tout de suite</b>, même si personne n\'a mal : les signes arrivent souvent quelques heures après.<br>On dit qu\'il s\'agit de <b>champignons</b>. On garde les restes ou une photo, et on note l\'heure du repas.' }));
        },
        situations() {
          app.titre('Et toi, que fais-tu ?');
          // Une seule réponse par situation (hypothèse compacte), puis l'explication — plus de reclic jusqu'au vert.
          const repondues = new Set();
          app.hypSituations = SITUATIONS.map((s, i) => {
            const choix = s.choix.map(([t], k) => ({ v: k, t }));
            const bonne = s.choix.findIndex((c) => c[1]);
            const h = hypothese({
              livre, id: `situation-${i + 1}`, compact: true,
              question: `<b>Situation ${i + 1}</b> — ${s.texte}`,
              choix, reponse: bonne,
              comparer: (pari) => (pari === bonne
                ? `✔ ${s.choix[bonne][2]}`
                : `Tu as choisi : <b>${s.choix[pari][0]}</b> ${s.choix[pari][2]} Le bon réflexe : <b>${s.choix[bonne][0]}</b>`),
              apres: () => { repondues.add(i); bilan(); },
            });
            if (h.etat !== 'question') repondues.add(i);
            app.scene.append(el('div', { class: 'ch-carte ch-situation' }, h.el));
            return h;
          });
          function bilan() {
            if (repondues.size < SITUATIONS.length) return;
            livre.signaler('toutesRepondues');
            const bonnes = app.hypSituations.filter((h) => h.bilan && h.bilan.proche).length;
            livre.signaler('situation', { bonnes });
            if (bonnes === SITUATIONS.length) livre.reussir('situations');
          }
        },
      })[quoi]();
    };
    return app;
  },
  pages: [
    {
      chapitre: 'Pourquoi', titre: 'La règle d\'or',
      texte: `<p>Les champignons sont fascinants : on va les observer, les mesurer, les faire pousser dans des simulations… mais il y a <b>une règle</b> qui ne change jamais :</p>
        ${RAPPEL}
        <p>Pourquoi si sévère ? Parce que certains champignons sont <b>mortels</b>, et qu'on ne peut <b>pas</b> les reconnaître d'un coup d'œil. Même les <span class="mot" data-def="Une personne qui étudie les champignons : on dit aussi un mycologue.">spécialistes</span> prennent le champignon en main, regardent le pied, la base, les <span class="mot" data-def="Les fines lames sous le chapeau, où se fabriquent les spores.">lamelles</span>… et parfois ils hésitent encore.</p>
        <div class="encadre retiens">Il n'existe <b>aucun signe général</b> qui montre qu'un champignon est vénéneux. Aucune astuce, aucune couleur, aucune odeur.</div>`,
      entree(app) { app.montrer('accueil'); },
    },
    {
      chapitre: 'Pourquoi', titre: 'L\'amanite phalloïde',
      texte: `<p>Le champignon le plus dangereux d'Europe s'appelle l'<b>amanite phalloïde</b> (en latin <i>Amanita phalloides</i>).</p>
        <ul><li>Elle cause la <b>majorité</b> des empoisonnements mortels par les champignons dans le monde.</li>
        <li>En Europe du Nord, elle est responsable de <b>90 à 95 %</b> des morts dues aux champignons.</li>
        <li>Environ <b>30 grammes</b>, la moitié d'un chapeau, peuvent tuer un adulte.</li>
        <li>Ni la cuisson, ni la congélation, ni le séchage ne détruisent son poison.</li>
        <li>Les premiers signes arrivent en général <b>6 à 12 heures</b> après le repas : pendant ce temps, le poison abîme déjà le <span class="mot" data-def="Un organe du ventre qui nettoie le sang. Le poison de l'amanite phalloïde l'attaque.">foie</span>.</li></ul>
        <button class="montre" data-action="voir">Montre-moi sa fiche danger</button>
        ${RAPPEL}`,
      entree(app) { app.montrer('phalloide'); },
      actions: { voir(app) { app.montrer('phalloide'); } },
    },
    {
      chapitre: 'Pourquoi', titre: 'Pourquoi on ne la reconnaît pas d\'un coup d\'œil',
      texte: `<p>On pourrait croire qu'il suffit de connaître « la tête » de l'amanite phalloïde. Mais :</p>
        <ul><li>son chapeau peut être <b>vert pâle, jaune-vert, vert olive, bronze</b>, et il existe une forme <b>toute blanche</b> ;</li>
        <li>elle ressemble à des champignons <b>comestibles</b> : l'oronge, la volvaire, des agarics jeunes, et même une vesse-de-loup quand elle est jeune ;</li>
        <li>le meilleur indice, la <span class="mot" data-def="Le « sac » blanc à la base du pied des amanites, reste de l'enveloppe qui entourait le jeune champignon.">volve</span>, peut être cachée sous les feuilles mortes.</li></ul>
        <button class="montre" data-action="couleurs">Montre-moi les couleurs possibles</button>
        <p>C'est pour cela qu'il n'y a pas de jeu « devine s'il est mortel » dans ce livre : ce serait faire croire qu'on peut le deviner.</p>
        <p class="ch-note">Quelques champignons que l'on peut confondre avec elle (photos pour comprendre le danger, <b>pas pour reconnaître</b>) :</p>${vigRangee({ id: 'oronge', note: "sosie possible de l'amanite phalloïde" }, { id: 'volvaire', note: "sosie possible de l'amanite phalloïde" }, { id: 'agaric', note: "jeune, sosie possible de la forme blanche" }, { id: 'vesse-de-loup', note: "une amanite jeune peut lui ressembler" })}${RAPPEL}`,
      entree(app) { app.montrer('couleurs'); },
      actions: { couleurs(app) { app.montrer('couleurs'); } },
    },
    {
      chapitre: 'Les fausses astuces', titre: 'Les fausses astuces',
      texte: `<p>Depuis très longtemps, les gens inventent des « astuces » pour reconnaître les champignons dangereux. Elles sont <b>toutes fausses</b>, et certaines ont rendu des gens très malades.</p>
        <p>Pour chaque astuce de l'appli, donne d'abord <b>ton avis</b> : marche-t-elle, oui ou non ? Appuie-toi sur la règle de la page 1. Ensuite seulement, tu découvres pourquoi.</p>
        <div data-quand="tousMythes" class="cache"><div class="encadre retiens">Aucune astuce ne marche. La seule règle sûre pour toi : <b>on ne goûte jamais</b>.</div></div>
        ${RAPPEL}`,
      entree(app) { app.montrer('mythes'); },
    },
    {
      chapitre: 'Que faire', titre: 'Les bons gestes',
      texte: `<p>Tu peux observer les champignons sans aucun danger si tu suis ces gestes :</p>
        <ol><li><b>Jamais à la bouche</b>, même un tout petit bout.</li>
        <li><b>Se laver soigneusement les mains</b> après les avoir touchés.</li>
        <li><b>Montrer à un adulte</b> ce que tu as trouvé.</li>
        <li><b>Protéger les petits</b> : la plupart des intoxications arrivent à de petits enfants qui mettent à la bouche un champignon trouvé sur la pelouse.</li></ol>
        ${RAPPEL}`,
      entree(app) { app.montrer('gestes'); },
    },
    {
      chapitre: 'Que faire', titre: 'S\'il y a un problème',
      texte: `<p>Si quelqu'un a mangé un champignon cueilli (ou si tu as un doute), il faut <b>prévenir tout de suite un adulte</b>, qui appelle :</p>
        <ul><li>un <b>centre antipoison</b> : il y en a 8 en France, qui répondent 24 heures sur 24 ;</li>
        <li>ou le <b>15</b>, le numéro du <span class="mot" data-def="Service d'aide médicale urgente : les médecins qui répondent au téléphone et envoient de l'aide.">SAMU</span>, gratuit ;</li>
        <li>le <b>112</b> marche aussi, dans toute l'Union européenne.</li></ul>
        <p>On appelle <b>même si personne n'a mal</b> : les signes arrivent le plus souvent quelques heures après le repas.</p>
        <button class="montre" data-action="urgence">Montre-moi les numéros</button>
        ${RAPPEL}`,
      entree(app) { app.montrer('urgence'); },
      actions: { urgence(app) { app.montrer('urgence'); } },
    },
    {
      chapitre: 'Que faire', titre: 'Et toi, que fais-tu ?',
      texte: `<p>Voici quelques situations. Pour chacune, choisis ce que tu ferais dans l'appli : <b>une seule réponse</b>, réfléchis avant de toucher ! Ensuite, l'appli t'explique.</p>
        <div data-quand="toutesRepondues" class="cache"><div class="encadre retiens">Voilà les bons réflexes. Tu peux maintenant explorer les autres livres de la planche des champignons en toute sécurité.</div></div>
        ${RAPPEL}`,
      entree(app) { app.montrer('situations'); },
    },
  ],
};
