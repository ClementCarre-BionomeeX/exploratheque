// SPDX-License-Identifier: LGPL-3.0-or-later
// « Toutes les histoires sont permises » : des histoires qui cassent les habitudes exprès (pas de méchant, à l'envers,
// un héros qui change d'avis, une fin ouverte, un narrateur qui parle au lecteur), puis le « plan d'histoire » :
// une phrase par étape → un squelette de BD ouvert dans l'atelier (#bd=…).
import { el, echapper } from '../../../commun/outils.js';
import { dessinerPlanche, adresseDocument } from '../bd/format.js';
import { planDeBD } from '../histoire/exemples-source.js';
import { ETAPES } from '../histoire/frise.js';
import { JAMAIS_OBLIGE, avecLisMoi, lireFiches, ficheVersPersoBD, dessinerPerso, deQuoi } from '../histoire/commun.js';

export const LIBRES = [
  { id: 'sansmechant', titre: '🌱 Pas de méchant', casse: 'Pas d\'antagoniste : juste un défi, et des amis.',
    texte: ['Une petite graine voulait voir le soleil.', 'Le ver de terre lui creusa un chemin.', 'La pluie lui donna à boire.', 'Le jardinier lui planta un tuteur.', 'Un matin, une fleur jaune ouvrit les yeux… et tout le jardin vint lui dire bonjour.'] },
  { id: 'envers', titre: '🔁 À l\'envers', casse: 'L\'histoire commence par la fin et remonte le temps.',
    texte: ['Tom serrait un cerf-volant tout neuf, et il riait.', 'Une heure avant, il pleurait au pied du phare.', 'Le matin même, le vent lui avait arraché son vieux cerf-volant.', 'La veille au soir, il avait dit : « Demain, je le ferai voler plus haut que jamais. »'] },
  { id: 'changeavis', titre: '🔄 Le héros change d\'avis', casse: 'Ce que le héros veut change en route : c\'est ça, l\'histoire.',
    texte: ['Lila voulait gagner la course de luges. Plus que tout.', 'Elle était en tête quand elle vit Tom, tombé dans la neige, sa luge cassée.', 'Gagner… ou aider ?', 'Elle s\'arrêta. Ils finirent la course à deux sur la même luge. Derniers. Et écroulés de rire.'] },
  { id: 'ouverte', titre: '❓ Une fin ouverte', casse: 'Pas de situation finale : c\'est le lecteur qui imagine la suite.',
    texte: ['Au fond du grenier, Plume trouva une porte minuscule.', 'Derrière, on entendait de la musique.', 'Elle tourna la poignée…', '… et toi, qu\'est-ce que tu crois qu\'elle a vu ?'] },
  { id: 'lecteur', titre: '👉 Le narrateur parle au lecteur', casse: 'Le narrateur sort de l\'histoire et s\'adresse à toi.',
    texte: ['Attention, toi qui lis cette histoire.', 'Je dois te prévenir : à la page suivante, il y a un dragon.', 'Oui, un vrai. Avec des dents.', 'Bon… il est végétarien. Mais quand même, tourne la page doucement.'] },
  { id: 'mechantraconte', titre: '🐱 Le méchant raconte', casse: 'L\'histoire racontée par celui qu\'on prenait pour le méchant.',
    texte: ['Moi, Grignot, on me traite de voleur.', 'Mais ce sac, je croyais qu\'il était plein de croquettes, et mes trois petits avaient faim.', 'Quand Plume l\'a ouvert, il n\'y avait que des cailloux brillants.', 'Elle m\'a donné son goûter. Depuis, on est amis. Voilà la vraie histoire.'] },
];

const CLE_PLAN = 'exploratheque.creer.histoire.plan';
const IDEES = {
  si: ['Il était une fois une lapine qui collectionnait les cailloux brillants.', 'Il était une fois un robot qui rêvait de danser.', 'Dans une ville au milieu des nuages vivait une petite inventrice.'],
  ep: ['Un jour, le plus beau caillou disparut.', 'Un jour, une tempête emporta le toit de la maison.', 'Soudain, toutes les couleurs de la ville s\'effacèrent.'],
  pe: ['Alors elle suivit des traces jusqu\'à la forêt, mais le pont était cassé.', 'Alors il demanda de l\'aide à tout le monde, mais personne ne le croyait.', 'Alors elle construisit une machine, qui tomba en panne au pire moment.'],
  pe2: ['Il fallut aussi traverser le marais, en pleine nuit.', 'Puis un orage éclata, et la carte fut trempée.', 'Ensuite, un géant leur barra la route… mais il avait surtout peur d\'eux.'],
  er: ['Heureusement, elle eut une idée : utiliser sa peur comme une force.', 'Grâce à ce que sa grand-mère lui avait appris, il trouva la solution.', 'Enfin, tous ses amis arrivèrent pour l\'aider.'],
  sf: ['Finalement, tout le monde fit la fête jusqu\'au matin.', 'Finalement, elle rentra chez elle, un peu différente qu\'au départ.', 'Depuis ce jour, il danse chaque soir sur la place.'],
};

function lirePlan() { try { return JSON.parse(localStorage.getItem(CLE_PLAN) || 'null') || {}; } catch { return {}; } }
function garderPlan(p) { try { localStorage.setItem(CLE_PLAN, JSON.stringify(p)); } catch { /* rien */ } }

/** Les étapes du plan (5, ou 6 avec une deuxième péripétie) */
export function etapesDuPlan(plan) {
  const ids = plan.deuxPeripeties ? ['si', 'ep', 'pe', 'pe2', 'er', 'sf'] : ['si', 'ep', 'pe', 'er', 'sf'];
  return ids.map((id) => {
    const et = ETAPES.find((e) => e.id === (id === 'pe2' ? 'pe' : id));
    return { id, nom: id === 'pe2' ? 'Péripéties (suite)' : et.nom, couleur: et.couleur, texte: (plan.textes && plan.textes[id]) || '' };
  });
}

/** Le squelette de BD du plan (document BD) */
export function bdDuPlan(plan, fiche) {
  const etapes = etapesDuPlan(plan).map((e) => ({ nom: e.nom, texte: e.texte.trim() || `${e.nom}…` }));
  return planDeBD(etapes, { titre: plan.titre || 'Mon histoire', heros: fiche ? ficheVersPersoBD(fiche) : null, decor: plan.decor || 'foret' });
}

function monter(zone, livre) {
  const app = { plan: lirePlan() };
  app.plan.textes ||= {};
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);
  const fiches = () => lireFiches().filter((f) => f.nom);
  const ficheChoisie = () => fiches().find((f) => f.id === app.plan.heros) || null;
  const sauver = () => { garderPlan(app.plan); livre.signaler('plan', app.plan); };

  app.galerie = (id) => {
    const histoire = el('div', { class: 'hs-mini-histoire' });
    let envers = false;
    const montrer = (k) => {
      const h = LIBRES.find((x) => x.id === k);
      app.libre = k;
      const lignes = k === 'envers' && envers ? h.texte.slice().reverse() : h.texte;
      histoire.replaceChildren(el('div', { class: 'hs-etiquette' }, `Elle casse une habitude : ${h.casse}`),
        ...lignes.map((t) => el('p', {}, t)),
        k === 'envers' ? el('button', { type: 'button', 'data-role': 'retourner', onclick: () => { envers = !envers; montrer(k); livre.signaler('retourne', envers); } }, envers ? '🔁 Relire à l\'envers' : '🔁 Remettre à l\'endroit') : '');
      for (const b of choix.children) b.classList.toggle('actif', b.dataset.libre === k);
      livre.signaler('libre', k);
    };
    const choix = el('div', { class: 'hs-cartes' }, ...LIBRES.map((h) => el('button', { type: 'button', class: 'hs-carte', 'data-libre': h.id, onclick: () => montrer(h.id) }, h.titre)));
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, choix, histoire));
    montrer(id || 'sansmechant');
  };

  app.planifier = () => {
    const p = app.plan;
    const liste = el('div', { class: 'hs-plan' });
    const titre = el('input', { type: 'text', maxlength: '80', value: p.titre || '', placeholder: 'Mon histoire', 'data-cle': 'titre', oninput: () => { p.titre = titre.value; sauver(); } });
    const dessinerEtapes = () => {
      liste.replaceChildren(...etapesDuPlan(p).map((e) => {
        const zoneTexte = el('textarea', { rows: '2', maxlength: '220', 'data-etape': e.id, placeholder: `${ETAPES.find((x) => x.nom === e.nom || (e.id === 'pe2' && x.id === 'pe')).debut}`, oninput: () => { p.textes[e.id] = zoneTexte.value; sauver(); } });
        zoneTexte.value = e.texte;
        let k = -1, dejaProposee = null;
        const bulleIdee = el('p', { class: 'hs-dit hs-idee-proposee', hidden: true });
        return el('div', { class: 'hs-plan-etape', style: { '--c': e.couleur } }, el('label', { class: 'hs-case-nom' }, e.nom, zoneTexte),
          el('button', { type: 'button', class: 'petit', 'data-idee': e.id, onclick: () => {
            k = (k + 1) % IDEES[e.id].length;
            const proposee = idee(e.id, k);
            // (ce que l'enfant a écrit n'est JAMAIS remplacé : un appui par erreur faisait tout perdre, 31/12. Champ vide, ou
            //  qui ne contient qu'une idée déjà proposée : l'idée y va ; sinon, elle s'affiche à côté, à recopier si on veut)
            if (!zoneTexte.value.trim() || zoneTexte.value === dejaProposee) {
              zoneTexte.value = proposee; dejaProposee = proposee; p.textes[e.id] = zoneTexte.value; sauver(); bulleIdee.hidden = true;
            } else { bulleIdee.textContent = `🃏 Une idée, si tu veux : ${proposee}`; bulleIdee.hidden = false; }
          } }, '🃏 Une idée'), bulleIdee);
      }));
    };
    const idee = (etape, k) => {
      const f = ficheChoisie();
      if (f && k === 0) {
        if (etape === 'si') return `Il était une fois ${f.nom}${f.aime ? `, qui aimait ${f.aime}` : ''}.`;
        if (etape === 'ep' && f.obstacle) return `Un jour, ${f.obstacle}.`;
        if (etape === 'pe' && f.veut) return `Alors ${f.nom} décida de tout faire pour ${f.veut}${f.peur ? `, malgré sa peur ${deQuoi(f.peur)}` : ''}.`;
      }
      try {
        const d = JSON.parse(localStorage.getItem('exploratheque.creer.histoire.des') || 'null');
        if (d && k === 1 && etape === 'si') return `Il était une fois ${d.heros}, qui vivait ${d.lieu}.`;
        if (d && k === 1 && etape === 'ep') return `Un jour, ${d.probleme}.`;
        if (d && k === 1 && etape === 'er') return `Heureusement, grâce à ${d.objet}…`;
      } catch { /* rien */ }
      return IDEES[etape][k];
    };
    const choixHeros = el('div', { class: 'hs-choix' },
      el('button', { type: 'button', class: p.heros ? '' : 'actif', 'data-heros': '', onclick: () => { p.heros = null; sauver(); app.planifier(); } }, 'Personne'),
      ...fiches().map((f) => el('button', { type: 'button', class: p.heros === f.id ? 'actif' : '', 'data-heros': f.id, onclick: () => { p.heros = f.id; sauver(); app.planifier(); } },
        el('span', { class: 'hs-mini-perso', html: dessinerPerso(f.perso) }), f.nom)));
    scene.replaceChildren(el('div', { class: 'hs-panneau' },
      el('label', { class: 'hs-champ' }, el('b', {}, 'Le titre'), titre),
      el('div', { class: 'hs-etiquette' }, 'Le héros (de tes fiches personnage)'), choixHeros,
      fiches().length ? '' : el('p', { class: 'hs-dit', html: 'Pas encore de fiche ? Crée ton héros dans <a href="livre.html?l=creer/histoire-heros#p6">Le héros et ce qu\'il veut</a>.' }),
      liste,
      el('div', { class: 'rangee' },
        el('button', { type: 'button', 'data-role': 'peripetie', onclick: () => { p.deuxPeripeties = !p.deuxPeripeties; sauver(); dessinerEtapes(); } }, '➕/➖ une péripétie de plus'),
        el('button', { type: 'button', class: 'petit', 'data-role': 'vider', onclick: () => { if (confirm('Effacer toutes les phrases du plan ?')) { p.textes = {}; sauver(); dessinerEtapes(); } } }, '🧽 Tout effacer'))));
    dessinerEtapes();
  };

  app.apercu = () => {
    const doc = bdDuPlan(app.plan, ficheChoisie());
    const cadre = el('div', { class: 'hs-apercu-bd' });
    const remplies = etapesDuPlan(app.plan).filter((e) => e.texte.trim()).length;
    scene.replaceChildren(el('div', { class: 'hs-panneau' },
      el('p', { class: 'hs-question' }, `${remplies} étape(s) écrite(s) sur ${etapesDuPlan(app.plan).length}`),
      el('div', { class: 'rangee' },
        el('button', { type: 'button', class: 'vert grand', 'data-role': 'creer-bd', onclick: () => app.ouvrirAtelier() }, '🎨 Créer ma BD dans l\'atelier'),
        el('button', { type: 'button', onclick: () => livre.allerA(4) }, '✏️ Modifier le plan')),
      cadre));
    dessinerPlanche(cadre, doc);
    app.doc = doc;
  };
  app.adresse = async () => adresseDocument(bdDuPlan(app.plan, ficheChoisie()));
  app.ouvrirAtelier = async () => { livre.reussir('plan-bd'); location.href = await app.adresse(); };
  return app;
}

export default avecLisMoi({
  titre: 'Toutes les histoires sont permises',
  sousTitre: 'casser les habitudes, puis faire son plan',
  // 💾 Mes projets (commun/projets.js) : un projet = un plan d'histoire
  projets: { atelier: 'creer-plan', titre: '🗺️ Mon plan d\'histoire', icone: '🗺️', brutes: [CLE_PLAN] },
  monter,
  pages: [
    {
      chapitre: 'Casser les règles', titre: 'Toutes les histoires sont permises',
      texte: `<p>Dans les autres livres, tu as vu comment font <b>beaucoup</b> d'histoires : un héros, un problème, cinq étapes.</p>
        <p>Mais ce ne sont que des <b>outils</b>. Beaucoup d'auteurs les cassent exprès, pour surprendre !</p>
        <p>Touche les cartes à droite : chaque petite histoire casse une habitude.</p>
        ${JAMAIS_OBLIGE}`,
      entree(app) { app.galerie(); },
    },
    {
      chapitre: 'Casser les règles', titre: 'Une histoire sans méchant',
      texte: `<p>Pas besoin d'un méchant pour raconter une belle histoire. La petite graine n'a pas d'ennemi : elle a un <b>défi</b> (pousser jusqu'au soleil), et tout le monde l'aide.</p>
        <p>Ici, il n'y a que des <b>adjuvants</b>. L'obstacle, c'est juste le temps et la terre à traverser.</p>
        <p>Les histoires douces, pour s'endormir, sont souvent comme ça.</p>`,
      entree(app) { app.galerie('sansmechant'); },
    },
    {
      chapitre: 'Casser les règles', titre: 'Une histoire à l\'envers',
      texte: `<p>Celle-ci commence par la fin et remonte le temps. Lis-la, puis appuie sur <b>🔁</b> pour la remettre à l'endroit.</p>
        <p>À l'envers, on se demande sans arrêt « mais pourquoi ? ». À l'endroit, on se demande « et après ? ». Ce n'est pas la même envie de lire !</p>
        <p data-quand="retourne" class="cache encadre">Tu vois ? Les mêmes phrases, dans un autre ordre, et ce n'est plus la même histoire.</p>`,
      entree(app) { app.galerie('envers'); },
    },
    {
      chapitre: 'Casser les règles', titre: 'Le héros change d\'avis',
      texte: `<p>Lila voulait gagner. À la fin, elle a perdu la course… et c'est une belle fin ! Parce qu'en route, elle a <b>changé</b> : ce qu'elle voulait vraiment, c'était autre chose.</p>
        <p>Regarde aussi la <b>fin ouverte</b>, le <b>narrateur qui te parle</b>, et le <b>méchant qui raconte</b> sa version : un autre point de vue, une autre histoire.</p>
        <p>Et toi, quelle habitude as-tu envie de casser ?</p>`,
      entree(app) { app.galerie('changeavis'); },
    },
    {
      chapitre: 'Mon plan', titre: 'Mon plan d\'histoire',
      texte: `<p>À toi ! Écris <b>une phrase par étape</b>, ou appuie sur <b>🃏 Une idée</b> si tu bloques.</p>
        <p>Choisis un héros parmi tes fiches personnage : il apparaîtra dans ta BD.</p>
        <p>Ton plan reste sur cet appareil. Tu peux suivre les cinq étapes… ou pas du tout !</p>
        ${JAMAIS_OBLIGE}`,
      entree(app) { app.planifier(); },
      quand: { plan(p, livre) { if (!livre.reussites().plan && Object.values(p.textes || {}).filter((t) => t.trim()).length >= 5) livre.reussir('plan'); } },
    },
    {
      chapitre: 'Mon plan', titre: 'De mon plan à ma BD',
      texte: `<p>Voici le <b>squelette</b> de ta BD : une case par étape, avec ta phrase dans un encadré de narrateur (les grands disent un <span class="mot" data-def="L'encadré où le narrateur raconte, en haut ou en bas d'une case de BD.">récitatif</span>).</p>
        <p>Appuie sur <b>🎨 Créer ma BD</b> : elle s'ouvre dans l'atelier, où tu pourras dessiner, ajouter des bulles, des décors… et tout changer.</p>
        <div class="encadre retiens">Un plan aide à ne pas se perdre. Mais en dessinant, tu auras peut-être de meilleures idées : <b>suis-les !</b></div>`,
      entree(app) { app.apercu(); },
    },
  ],
});
