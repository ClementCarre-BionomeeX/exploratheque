// SPDX-License-Identifier: LGPL-3.0-or-later
// « Le problème et le méchant » : ce qui empêche le héros (antagoniste, obstacles de toutes sortes),
// ceux qui aident et ceux qui empêchent (adjuvants, opposants), le méchant qui a ses raisons, et le décor (où, quand).
import { el, echapper } from '../../../commun/outils.js';
import { dessinerPerso, dessinerDecor, LIEUX, MOMENTS, rangeeChoix, JAMAIS_OBLIGE, avecLisMoi, lireFiches, garderFiches, nouvelleFiche } from '../histoire/commun.js';
import { sourceHTML } from '../histoire/faits.js';
import { noterHypothese } from '../../../commun/hypothese.js';

// (une idée touchée par erreur ne doit pas effacer ce que l'enfant a écrit lui-même : on demande, 31/12)
const peutRemplacer = (v, idees) => !v.trim() || idees.includes(v) || confirm('Remplacer ce que tu as écrit par cette idée ?');

const PLUME = { perso: { espece: 'lapin', peau: '#f3ede4', habit: '#2e8b57', accessoire: 'sac', expression: 'content' }, nom: 'Plume', veut: 'voir la mer' };
const GRIGNOT = { espece: 'chat', peau: '#e08a3c', habit: '#5e3a1f', accessoire: 'aucun', expression: 'fache' };

export const OBSTACLES = [
  { id: 'nature', titre: '🌪️ La nature', dit: 'Pas de méchant : c\'est la nature qui barre la route.', ex: ['une tempête se lève', 'la rivière a débordé sur le chemin', 'il neige si fort qu\'on ne voit plus rien'] },
  { id: 'peur', titre: '😨 Une peur', dit: 'L\'obstacle est dans la tête du héros. Pour réussir, il devra changer un peu.', ex: ['elle a peur de l\'eau profonde', 'il n\'ose pas demander de l\'aide', 'elle croit qu\'elle n\'y arrivera jamais'] },
  { id: 'objet', titre: '🔑 Un objet', dit: 'Une chose perdue, cassée ou fermée suffit pour faire une histoire.', ex: ['la clé du phare a disparu', 'la carte est déchirée en deux', 'le vélo a un pneu crevé'] },
  { id: 'ami', titre: '🙅 Quelqu\'un pas d\'accord', dit: 'Ce n\'est pas un méchant : juste quelqu\'un qui veut autre chose. Souvent un ami !', ex: ['son meilleur ami veut aller à la montagne', 'sa grande sœur dit que c\'est trop loin', 'le voisin refuse de prêter sa barque'] },
  { id: 'temps', titre: '⏰ Le temps qui presse', dit: 'Il faut réussir avant un moment précis : chaque minute compte.', ex: ['le dernier train part dans une heure', 'la fête commence ce soir', 'la marée va bientôt recouvrir le chemin de rochers'] },
  { id: 'mechant', titre: '🦹 Un méchant', dit: 'Le méchant classique : quelqu\'un qui veut empêcher le héros… ou qui veut la même chose que lui.', ex: ['le chat Grignot veut lui voler son sac', 'une sorcière a caché la route', 'un pirate veut le même trésor'] },
];

// Le tri « ils aident / ils empêchent » pour l'histoire de Plume
const ROLES = [
  { id: 'mamie', txt: '👵 Sa grand-mère, qui lui donne une vieille carte', camp: 'aide' },
  { id: 'tempete', txt: '🌪️ La tempête', camp: 'empeche' },
  { id: 'peur', txt: '😨 Sa peur de l\'eau profonde', camp: 'empeche' },
  { id: 'mouette', txt: '🐦 Zaza la mouette, qui connaît le chemin', camp: 'aide' },
  { id: 'grignot', txt: '🐱 Le chat Grignot, qui veut son sac', camp: 'empeche' },
  { id: 'courage', txt: '💪 Sa curiosité, plus forte que tout', camp: 'aide' },
  { id: 'pont', txt: '🌉 Le pont cassé', camp: 'empeche' },
  { id: 'parapluie', txt: '☂️ Un parapluie trouvé dans le train', camp: 'aide' },
];

const IDEES_LIEU = {
  foret: 'Dans la forêt, on peut se perdre, entendre des bruits bizarres, trouver une cabane…',
  plage: 'Sur la plage, la marée monte et descend : un chemin de rochers peut disparaître.',
  ville: 'En ville, il y a du monde, du bruit, des rues qui se ressemblent toutes.',
  montagne: 'En montagne, il fait froid en haut, et le chemin est long et raide.',
  chateau: 'Dans un château, il y a des portes fermées, des escaliers secrets, un roi ou une reine…',
  espace: 'Dans l\'espace, on flotte, la Terre est loin, et le vaisseau peut tomber en panne.',
};
const DANS = { foret: 'dans la forêt', plage: 'sur la plage', ville: 'en ville', montagne: 'en montagne', chateau: 'dans un château', espace: 'dans l\'espace' };
const QUAND = { jour: 'un matin d\'été', nuit: 'en pleine nuit', neige: 'un jour d\'hiver' };

function monter(zone, livre) {
  const app = { panneaux: {}, actuel: null };
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);

  const heros = () => { const f = lireFiches(); const h = f.filter((x) => !x.exemple && x.nom).pop(); return h || PLUME; };

  const panneaux = {
    sans() {
      const p = el('div', { class: 'hs-panneau' });
      const carte = (titre, lignes, cls) => el('div', { class: `hs-version ${cls}` }, el('div', { class: 'hs-etiquette' }, titre), ...lignes.map((l) => el('p', { html: l })));
      p.append(el('div', { class: 'hs-perso-petit', html: dessinerPerso(PLUME.perso, { titre: 'Plume' }) }),
        el('div', { class: 'hs-deux' },
          carte('Histoire 1', ['Plume voulait voir la mer.', 'Elle prit le train.', 'Elle vit la mer.', 'Fin.'], 'a'),
          carte('Histoire 2', ['Plume voulait voir la mer.', '<b>Mais le dernier train venait de partir !</b>', 'Elle décida d\'y aller à pied, à travers la forêt…', '… quand un bruit fit trembler les fougères.'], 'b')),
        el('p', { class: 'hs-question' }, 'Laquelle te donne envie de lire la suite ?'),
        el('div', { class: 'hs-choix' },
          el('button', { type: 'button', 'data-r': 'a', onclick: () => livre.dire('Tu as le droit ! Une histoire très calme peut être douce, comme une berceuse. Mais il ne s\'y passe rien : on ne se demande pas « et après ? »') }, 'L\'histoire 1'),
          el('button', { type: 'button', 'data-r': 'b', onclick: () => { livre.dire('Dans l\'histoire 2, il y a un <b>problème</b> : le train est parti. Du coup on se demande : va-t-elle y arriver ? C\'est ça qui donne envie de continuer.', 'bon'); livre.reussir('probleme'); } }, 'L\'histoire 2')));
      return p;
    },
    obstacles() {
      const p = el('div', { class: 'hs-panneau' });
      const h = heros();
      const phrase = el('div', { class: 'hs-phrase grande' }, `${h.nom} veut ${h.veut || 'quelque chose'}… mais quoi l'en empêche ? Touche une carte.`);
      const dit = el('p', { class: 'hs-dit' });
      const vus = {};
      p.append(el('div', { class: 'hs-perso-petit', html: dessinerPerso(h.perso, { titre: h.nom }) }), phrase,
        el('div', { class: 'hs-cartes' }, ...OBSTACLES.map((o) => el('button', { type: 'button', class: 'hs-carte', 'data-obstacle': o.id, onclick: () => {
          vus[o.id] = ((vus[o.id] ?? -1) + 1) % o.ex.length;
          phrase.innerHTML = `${echapper(h.nom)} veut ${echapper(h.veut || 'quelque chose')}, <b>mais ${o.ex[vus[o.id]]}</b>.`;
          dit.textContent = o.dit;
          livre.signaler('obstacle', o.id);
          if (Object.keys(vus).length >= 4) livre.reussir('obstacles');
        } }, o.titre))), dit);
      return p;
    },
    actantiel() {
      const p = el('div', { class: 'hs-panneau' });
      const etat = {};
      let verifie = false; // « tout ranger puis vérifier » : une seule vérification par manche
      const colonnes = { aide: el('div', { class: 'hs-col aide' }, el('div', { class: 'hs-etiquette' }, '🤝 Ils aident : les adjuvants')), empeche: el('div', { class: 'hs-col empeche' }, el('div', { class: 'hs-etiquette' }, '🚧 Ils empêchent : les opposants')) };
      const reserve = el('div', { class: 'hs-reserve' });
      const verdict = el('p', { class: 'hs-dit' });
      const dessiner = () => {
        for (const c of Object.values(colonnes)) while (c.children.length > 1) c.lastChild.remove();
        reserve.replaceChildren();
        for (const r of ROLES) {
          const ou = etat[r.id];
          const carte = el('div', { class: `hs-role${verifie ? (ou === r.camp ? ' juste' : ' faux') : ''}`, 'data-role': r.id }, el('span', {}, r.txt),
            verifie ? el('span', { class: 'hs-role-verdict' }, ou === r.camp ? '👍' : `🤔 plutôt ${r.camp === 'aide' ? '🤝 aide' : '🚧 empêche'}`)
              : el('span', { class: 'hs-role-boutons' },
                ou !== 'aide' ? el('button', { type: 'button', class: 'petit', 'data-camp': 'aide', title: 'Il aide', onclick: () => { etat[r.id] = 'aide'; dessiner(); } }, '🤝') : '',
                ou !== 'empeche' ? el('button', { type: 'button', class: 'petit', 'data-camp': 'empeche', title: 'Il empêche', onclick: () => { etat[r.id] = 'empeche'; dessiner(); } }, '🚧') : ''));
          (ou ? colonnes[ou] : reserve).append(carte);
        }
      };
      p.append(el('div', { class: 'hs-actantiel' },
        el('div', { class: 'hs-perso-petit', html: dessinerPerso(PLUME.perso, { titre: 'Plume' }) }),
        el('div', { class: 'hs-fleche' }, 'Plume ➜ 🎯 voir la mer')),
      reserve, el('div', { class: 'hs-deux' }, colonnes.aide, colonnes.empeche),
      el('div', { class: 'rangee' }, el('button', { type: 'button', class: 'principal', 'data-role': 'verifier', onclick: (ev) => {
        if (verifie) return;
        const places = ROLES.filter((r) => etat[r.id]);
        if (places.length < ROLES.length) { verdict.textContent = `Range d'abord toutes les cartes : encore ${ROLES.length - places.length} à placer. Ensuite, une seule vérification.`; return; }
        const faux = places.filter((r) => etat[r.id] !== r.camp);
        verifie = true; ev.currentTarget.disabled = true;
        dessiner();
        noterHypothese(livre, { id: 'actantiel', question: 'Ranger les 8 cartes de Plume : aident ou empêchent ?', pari: `${ROLES.length - faux.length} sur ${ROLES.length} rangées comme Greimas`, reponse: `${ROLES.length} sur ${ROLES.length}`, proche: !faux.length });
        if (faux.length) verdict.textContent = `🤔 ${ROLES.length - faux.length} sur ${ROLES.length} rangées comme le ferait Greimas. Regarde les cartes marquées 🤔 : ${faux.map((r) => r.txt.replace(/^\S+\s/, '')).join(', ')}. Demande-toi : est-ce que ça rapproche Plume de la mer, ou est-ce que ça l'en éloigne ?`;
        else { verdict.textContent = '👍 Ton rangement tient, carte par carte. Remarque : il n\'y a pas que des personnages. Une tempête, une peur ou un parapluie peuvent aider ou empêcher.'; livre.reussir('actantiel'); }
      } }, '🔒 Je vérifie mon rangement'), el('button', { type: 'button', onclick: () => { for (const k in etat) delete etat[k]; verifie = false; verdict.textContent = ''; p.querySelector('[data-role=verifier]').disabled = false; dessiner(); } }, '↺ Recommencer')), verdict);
      dessiner();
      app.ranger = (id, camp) => { etat[id] = camp; dessiner(); };
      return p;
    },
    mechant() {
      const p = el('div', { class: 'hs-panneau' });
      const texte = el('div', { class: 'hs-phrase grande' });
      const montrer = (avec) => {
        texte.innerHTML = avec
          ? 'Grignot veut le sac de Plume <b>parce qu\'il croit qu\'il est plein de croquettes, et que ses trois petits ont faim</b>.'
          : 'Grignot veut voler le sac de Plume parce qu\'il est méchant.';
        for (const b of choix.children) b.classList.toggle('actif', b.dataset.v === (avec ? 'avec' : 'sans'));
        livre.signaler(avec ? 'raison' : 'sansraison');
      };
      const choix = el('div', { class: 'hs-choix' },
        el('button', { type: 'button', 'data-v': 'sans', onclick: () => montrer(false) }, '😈 Sans raison'),
        el('button', { type: 'button', 'data-v': 'avec', onclick: () => montrer(true) }, '🤔 Avec une raison'));
      p.append(el('div', { class: 'hs-face-a-face' },
        el('div', { html: dessinerPerso(PLUME.perso, { titre: 'Plume' }) }), el('div', { class: 'hs-contre' }, '⚔️'),
        el('div', { html: dessinerPerso(GRIGNOT, { titre: 'Grignot' }) })), choix, texte);
      montrer(false);
      app.raison = montrer;
      return p;
    },
    decor() {
      const p = el('div', { class: 'hs-panneau' });
      const etat = { lieu: 'foret', moment: 'jour' };
      const image = el('div', { class: 'hs-decor-cadre' });
      const phrase = el('p', { class: 'hs-phrase' });
      const dessiner = () => {
        image.innerHTML = dessinerDecor(etat.lieu, etat.moment) + `<div class="hs-decor-perso">${dessinerPerso({ ...PLUME.perso, expression: etat.moment === 'nuit' ? 'peur' : 'content' })}</div>`;
        phrase.innerHTML = `Plume cherche la mer <b>${DANS[etat.lieu]}</b>, <b>${QUAND[etat.moment]}</b>. ${IDEES_LIEU[etat.lieu]}`;
        livre.signaler('decor', { ...etat });
      };
      p.append(image, el('div', { class: 'hs-etiquette' }, 'Où ?'), rangeeChoix(LIEUX, etat.lieu, (v) => { etat.lieu = v; dessiner(); }),
        el('div', { class: 'hs-etiquette' }, 'Quand ?'), rangeeChoix(MOMENTS, etat.moment, (v) => { etat.moment = v; dessiner(); }), phrase);
      dessiner();
      app.decor = (lieu, moment) => { etat.lieu = lieu; etat.moment = moment; p.replaceWith(app.panneaux.decor = panneaux.decor()); };
      return p;
    },
    mon() {
      const p = el('div', { class: 'hs-panneau' });
      const fiches = lireFiches().filter((f) => !f.exemple);
      let f = fiches[fiches.length - 1] || null;
      const brouillon = f ? { ...f } : { nom: '', veut: '', perso: PLUME.perso };
      brouillon.lieu ||= 'foret'; brouillon.moment ||= 'jour';
      const image = el('div', { class: 'hs-decor-cadre' });
      const phrase = el('div', { class: 'hs-phrase grande' });
      const dessiner = () => {
        image.innerHTML = dessinerDecor(brouillon.lieu, brouillon.moment) + `<div class="hs-decor-perso">${dessinerPerso(brouillon.perso || PLUME.perso)}</div>`;
        phrase.innerHTML = `${echapper(brouillon.nom || 'Mon héros')} veut ${echapper(brouillon.veut || '…')}, <b>mais ${echapper(brouillon.obstacle || '…')}</b>. Ça se passe ${DANS[brouillon.lieu]}, ${QUAND[brouillon.moment]}.`;
      };
      const champ = (cle, label, idees) => {
        const i = el('input', { type: 'text', maxlength: '90', value: brouillon[cle] || '', 'data-cle': cle, oninput: () => { brouillon[cle] = i.value; dessiner(); } });
        return el('div', { class: 'hs-champ' }, el('label', {}, label, i),
          idees ? el('div', { class: 'hs-idees' }, ...idees.map((x) => el('button', { type: 'button', class: 'petit', onclick: () => { if (!peutRemplacer(i.value, idees)) return; i.value = x; brouillon[cle] = x; dessiner(); } }, x))) : null);
      };
      p.append(image, phrase,
        f ? '' : el('p', { class: 'hs-dit', html: 'Pas encore de fiche ? Tu peux en créer une dans <a href="livre.html?l=creer/histoire-heros#p6">Le héros et ce qu\'il veut</a>, ou écrire ici.' }),
        f ? '' : champ('nom', 'Le nom du héros'), f ? '' : champ('veut', 'Ce qu\'il ou elle veut'),
        champ('obstacle', 'Mais… (le problème)', OBSTACLES.map((o) => o.ex[0])),
        el('div', { class: 'hs-etiquette' }, 'Où ?'), rangeeChoix(LIEUX, brouillon.lieu, (v) => { brouillon.lieu = v; dessiner(); }),
        el('div', { class: 'hs-etiquette' }, 'Quand ?'), rangeeChoix(MOMENTS, brouillon.moment, (v) => { brouillon.moment = v; dessiner(); }),
        el('div', { class: 'rangee' }, el('button', { type: 'button', class: 'vert', 'data-role': 'garder', onclick: () => {
          const toutes = lireFiches();
          if (!f) { f = { ...nouvelleFiche(), ...brouillon }; toutes.push(f); } else Object.assign(toutes.find((x) => x.id === f.id) || f, brouillon);
          garderFiches(toutes);
          livre.dire('C\'est gardé dans ta fiche personnage, sur cet appareil.', 'bon');
          if (brouillon.obstacle) livre.reussir('mon-probleme');
        } }, '💾 Garder dans ma fiche')));
      dessiner();
      return p;
    },
  };

  app.mode = (nom) => {
    app.actuel = nom;
    app.panneaux[nom] = panneaux[nom]();
    scene.replaceChildren(app.panneaux[nom]);
    return app.panneaux[nom];
  };
  return app;
}

export default avecLisMoi({
  titre: 'Le problème et le méchant',
  sousTitre: 'ce qui empêche le héros, et le décor',
  monter,
  pages: [
    {
      chapitre: 'Le problème', titre: 'Sans problème, pas d\'histoire',
      texte: `<p>Un héros veut quelque chose. S'il l'obtient tout de suite… l'histoire est finie !</p>
        <p>Pour qu'une histoire avance, il faut presque toujours <b>un problème</b> : quelque chose qui empêche le héros d'avoir ce qu'il veut.</p>
        <p>Lis les deux petites histoires à droite. Laquelle donne envie de connaître la suite ?</p>${JAMAIS_OBLIGE}`,
      entree(app) { app.mode('sans'); },
    },
    {
      chapitre: 'Le problème', titre: 'L\'antagoniste',
      texte: `<p>Celui qui s'oppose au héros, les grands l'appellent l'<span class="mot" data-def="Du grec : « face à » + « combat ». L'opposant, l'adversaire, le rival du personnage principal.">antagoniste</span>. En grec, le mot veut dire « celui qui combat en face ».</p>
        <p>Ce n'est <b>pas forcément un méchant</b> ! Ça peut être un groupe de personnages, ou tout simplement un <b>obstacle</b> : une tempête, une porte fermée, une peur.</p>
        <p>Touche les cartes à droite pour voir toutes sortes d'obstacles.</p>
        ${sourceHTML('antagonisteMot', 'antagonisteObstacle', 'antagonisteGroupe')}`,
      entree(app) { app.mode('obstacles'); },
    },
    {
      chapitre: 'Le problème', titre: 'Toutes sortes d\'obstacles',
      texte: `<p>Il y a mille façons d'empêcher un héros :</p>
        <ul><li>la <b>nature</b> (une tempête, la neige) ;</li><li>une <b>peur</b> ou un défaut du héros lui-même ;</li><li>un <b>objet</b> perdu ou cassé ;</li><li>un <b>ami</b> qui n'est pas d'accord ;</li><li>le <b>temps</b> qui presse ;</li><li>et bien sûr… un <b>méchant</b>.</li></ul>
        <p>Les obstacles les plus intéressants sont souvent liés à ce qu'on sait du héros : sa peur, son défaut.</p>
        <p data-quand="obstacle" class="cache encadre">Touche encore la même carte : il y a plusieurs idées par carte.</p>`,
      entree(app) { app.mode('obstacles'); },
    },
    {
      chapitre: 'Aider, empêcher', titre: 'Ceux qui aident, ceux qui empêchent',
      texte: `<p>En 1966, le savant Algirdas Julien Greimas a décrit les rôles dans un récit. Le héros poursuit une <b>quête</b>. Autour de lui :</p>
        <ul><li>les <span class="mot" data-def="Ceux qui aident le héros dans sa quête : personnages, événements ou objets.">adjuvants</span> l'<b>aident</b> ;</li>
        <li>les <span class="mot" data-def="Ceux qui cherchent à empêcher la quête du héros : personnages, événements ou objets.">opposants</span> l'<b>empêchent</b>.</li></ul>
        <p>Range <b>toutes</b> les cartes de l'histoire de Plume avec les boutons 🤝 (aide) et 🚧 (empêche), puis vérifie <b>une seule fois</b>.</p>
        <p>Les grands appellent ce dessin le <b>schéma actantiel</b>. C'est un outil pour comprendre une histoire, pas une règle.</p>
        ${sourceHTML('greimas', 'adjuvants')}`,
      entree(app) { app.mode('actantiel'); },
    },
    {
      chapitre: 'Aider, empêcher', titre: 'Un bon méchant a ses raisons',
      texte: `<p>Un méchant « parce qu'il est méchant », ça marche dans beaucoup de contes. Mais un méchant qui <b>veut quelque chose</b> est souvent plus intéressant.</p>
        <p>Souvent, l'antagoniste veut le <b>contraire</b> du héros, ou <b>la même chose</b> que lui.</p>
        <p>Compare les deux versions de Grignot. Avec une raison, on comprend Grignot… on pourrait même imaginer que Plume et lui deviennent amis à la fin !</p>
        <p data-quand="raison" class="cache encadre">Quand tu inventes un méchant, demande-toi : « Qu'est-ce qu'il veut, lui ? Et pourquoi ? »</p>`,
      entree(app) { app.mode('mechant'); },
    },
    {
      chapitre: 'Le décor', titre: 'Où et quand ?',
      texte: `<p>Le <b>décor</b>, c'est <b>où</b> et <b>quand</b> se passe l'histoire.</p>
        <p>Le même héros avec le même problème, mais dans un autre décor, et c'est une autre histoire ! La nuit, on a plus peur ; dans l'espace, on flotte ; en hiver, il fait froid.</p>
        <p>Le décor peut même créer le problème : la marée qui monte, la neige qui bloque le chemin.</p>
        <p>Change le lieu et le moment à droite.</p>`,
      entree(app) { app.mode('decor'); },
    },
    {
      chapitre: 'À toi', titre: 'À toi : le problème de ton héros',
      texte: `<p>Reprends ton héros (de ta fiche personnage) et trouve-lui :</p>
        <ul><li>un <b>problème</b> (« mais… ») ;</li><li>un <b>décor</b> : où et quand.</li></ul>
        <p>Puis appuie sur <b>💾 Garder dans ma fiche</b>.</p>
        ${JAMAIS_OBLIGE}
        <div class="encadre retiens">Un héros qui <b>veut</b> quelque chose + un <b>obstacle</b> (l'antagoniste, pas forcément un méchant) + un <b>décor</b> : la machine à histoires est prête à démarrer.</div>`,
      entree(app) { app.mode('mon'); },
    },
  ],
});
