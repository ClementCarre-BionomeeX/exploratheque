// SPDX-License-Identifier: LGPL-3.0-or-later
// « Ce qu'il veut, ce qui l'en empêche, son défaut » : le désir du personnage, l'obstacle du dehors, l'obstacle du dedans
// (son défaut) et le personnage qui change au fil de l'histoire (l'arc). Exemples doux.
// Appli : exemples en trois colonnes + courbe de l'arc, tri « dehors / dedans », et une machine à arc qui garde
// le résultat dans la fiche personnage partagée (rayons/creer/histoire/commun.js).
import { el, echapper } from '../../../commun/outils.js';
import { JAMAIS_OBLIGE, avecLisMoi, lireFiches, garderFiches, nouvelleFiche, completerFiche } from '../histoire/commun.js';
import { ficheDeTravail } from '../personnage/commun.js';
import { noterHypothese } from '../../../commun/hypothese.js';

// (une idée touchée par erreur ne doit pas effacer ce que l'enfant a écrit lui-même : on demande, 31/12)
const peutRemplacer = (v, idees) => !v.trim() || idees.includes(v) || confirm('Remplacer ce que tu as écrit par cette idée ?');

export const HISTOIRES = {
  noisette: { nom: 'Noisette, l\'écureuil', veut: 'construire la plus belle cabane du concours', empeche: 'un coup de vent éparpille ses planches la veille du concours', defaut: 'elle veut toujours tout faire toute seule',
    debut: 'Noisette refuse l\'aide de ses voisins : « Je n\'ai besoin de personne ! »', milieu: 'Le vent a tout éparpillé. Seule, elle n\'y arrivera jamais à temps.', fin: 'Elle ose demander de l\'aide. La cabane faite à plusieurs est la plus belle… et Noisette s\'est fait des amis.', apprend: 'qu\'on va plus loin à plusieurs' },
  bip: { nom: 'Bip, le robot', veut: 'réussir le gâteau d\'anniversaire de sa voisine', empeche: 'la recette est écrite dans une langue qu\'il ne connaît pas', defaut: 'il a tellement peur de se tromper qu\'il n\'ose pas essayer',
    debut: 'Bip relit la recette cent fois sans toucher à la farine.', milieu: 'La fête approche. S\'il n\'essaie pas, il n\'y aura pas de gâteau du tout !', fin: 'Il se lance. Le gâteau est un peu tordu, mais délicieux. Bip a compris que se tromper fait partie d\'apprendre.', apprend: 'que se tromper fait partie d\'apprendre' },
  lou: { nom: 'Lou, la tortue', veut: 'chanter à la fête du lac', empeche: 'la scène est tout en haut de la colline, et Lou est très lente', defaut: 'elle est si timide qu\'elle chante seulement quand personne n\'écoute',
    debut: 'Lou chante merveilleusement… mais seulement dans sa salle de bain.', milieu: 'Pour monter la colline, elle part à l\'aube. Arrivée en haut, elle a les jambes qui tremblent.', fin: 'Elle chante pour un seul ami, puis pour deux… et finit devant tout le lac.', apprend: 'à oser, petit à petit' },
};
const TRI = [
  ['pluie', 'Il pleut à verse.', 'dehors'], ['timide', 'Elle n\'ose pas parler.', 'dedans'], ['pont', 'Le pont est cassé.', 'dehors'], ['impatient', 'Il veut tout, tout de suite.', 'dedans'],
  ['rival', 'Un autre veut gagner aussi.', 'dehors'], ['tetu', 'Elle n\'écoute jamais les conseils.', 'dedans'], ['nuit', 'La nuit tombe trop tôt.', 'dehors'], ['vantard', 'Il se moque des plus lents.', 'dedans'],
];
const IDEES = {
  veut: ['gagner la course de luges', 'retrouver le chat du voisin', 'apprendre à nager', 'devenir la meilleure pâtissière du quartier', 'voir une aurore boréale'],
  empeche: ['la neige a fondu', 'personne ne la croit', 'la bibliothèque est fermée', 'un rival veut la même chose', 'la carte est déchirée'],
  defaut: ['impatient', 'têtu', 'trop timide', 'un peu vantard', 'distrait', 'veut tout faire seul'],
  apprend: ['à demander de l\'aide', 'à être patient', 'à écouter les autres', 'qu\'on a le droit de se tromper', 'à oser'],
};

function courbe(points) {
  // Une courbe qui monte : début (bas), milieu (creux puis remontée), fin (haut)
  return `<svg class="cp-courbe" viewBox="0 0 300 90" aria-hidden="true"><path d="M20 70 C 80 70, 110 86, 150 66 S 240 20, 280 18" fill="none" stroke="#3f7f8f" stroke-width="5" stroke-linecap="round"/>
    ${points.map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#3f7f8f" stroke-width="4"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800">${t}</text>`).join('')}</svg>`;
}
const POINTS = [[20, 70, '1'], [150, 66, '2'], [280, 18, '3']];

function monter(zone, livre) {
  const app = { mode: null };
  const scene = el('div', { class: 'cp-scene' });
  zone.append(scene);

  app.exemple = (id = 'noisette', { colonne = null, arc = false } = {}) => {
    app.mode = 'exemple'; app.histoire = id;
    const h = HISTOIRES[id];
    const col = (cle, titre, icone) => el('div', { class: `cp-colonne${colonne === cle ? ' actif' : ''}`, 'data-col': cle }, el('div', { class: 'hs-etiquette' }, `${icone} ${titre}`), el('p', {}, h[cle]));
    const onglets = el('div', { class: 'hs-onglets' }, ...Object.entries(HISTOIRES).map(([k, x]) => el('button', { type: 'button', class: k === id ? 'actif' : '', 'data-histoire': k, onclick: () => app.exemple(k, { colonne, arc }) }, x.nom)));
    const contenu = [onglets, el('div', { class: 'cp-trois' }, col('veut', 'Ce qu\'il veut', '🎯'), col('empeche', 'Ce qui l\'en empêche', '🧱'), col('defaut', 'Son défaut', '🌀'))];
    if (arc) contenu.push(el('div', { class: 'cp-arc', html: courbe(POINTS) }), el('ol', { class: 'cp-etapes-arc' }, el('li', {}, el('b', {}, 'Au début : '), h.debut), el('li', {}, el('b', {}, 'Au milieu : '), h.milieu), el('li', {}, el('b', {}, 'À la fin : '), h.fin)),
      el('p', { class: 'hs-phrase' }, `Ce que ${h.nom.split(',')[0]} apprend : `, el('b', {}, h.apprend), '.'));
    scene.replaceChildren(el('div', { class: 'hs-panneau large' }, ...contenu));
    livre.signaler('exemple', id);
  };

  app.tri = () => {
    app.mode = 'tri';
    const reponses = {};
    let verifie = false; // « tout trier puis vérifier » : une seule vérification par manche
    const dit = el('p', { class: 'hs-dit' }, 'Pour chaque obstacle : vient-il du dehors (le monde) ou du dedans (le personnage) ? Trie tout, puis vérifie une seule fois.');
    const lignes = TRI.map(([id, texte]) => {
      const boutons = el('div', { class: 'hs-role-boutons' }, ...[['dehors', '🌧️ Dehors'], ['dedans', '🌀 Dedans']].map(([v, t]) => el('button', { type: 'button', 'data-camp': v, onclick: () => {
        if (verifie) return;
        reponses[id] = v; for (const b of boutons.children) b.classList.toggle('actif', b.dataset.camp === v);
      } }, t)));
      return el('div', { class: 'hs-role', 'data-obstacle': id }, el('span', {}, texte), boutons);
    });
    const verifier = el('button', { type: 'button', class: 'principal', 'data-role': 'verifier', onclick: () => {
      if (verifie) return;
      const manque = TRI.filter(([id]) => reponses[id] === undefined).length;
      if (manque) { dit.textContent = `Trie d'abord tout : encore ${manque} obstacle${manque > 1 ? 's' : ''} sans réponse. Ensuite, une seule vérification.`; return; }
      verifie = true; verifier.disabled = true;
      const faux = TRI.filter(([id, , bon]) => reponses[id] !== bon);
      for (const l of lignes) {
        const [, , bon] = TRI.find(([id]) => id === l.dataset.obstacle);
        const ok = reponses[l.dataset.obstacle] === bon;
        l.classList.toggle('faux', !ok); l.classList.toggle('juste', ok);
        l.append(el('span', { class: 'hs-role-verdict' }, ok ? '👍' : `🤔 plutôt ${bon === 'dehors' ? '🌧️ dehors' : '🌀 dedans'}`));
      }
      noterHypothese(livre, { id: 'tri-obstacles', question: 'Obstacle du dehors ou du dedans ? (8 obstacles)', pari: `${TRI.length - faux.length} sur ${TRI.length} comme le livre`, reponse: `${TRI.length} sur ${TRI.length}`, proche: !faux.length });
      if (!faux.length) { dit.textContent = '👍 Ton tri tient, obstacle par obstacle. Les obstacles du dedans, ce sont les défauts et les peurs du personnage.'; livre.reussir('tri'); livre.signaler('tri-juste'); }
      else dit.textContent = `🤔 ${TRI.length - faux.length} sur ${TRI.length} triés comme le livre. Regarde les 🤔 : le temps, un pont, un rival… c'est le monde (dehors). Oser, attendre, écouter… c'est le personnage (dedans).`;
    } }, '🔒 Je vérifie mon tri');
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, dit, ...lignes, verifier));
  };

  app.machine = () => {
    app.mode = 'machine';
    const brouillon = livre.lire('arc', {});
    app.arc = { nom: '', veut: '', empeche: '', defaut: '', apprend: '', ...brouillon };
    const fiches = lireFiches().filter((f) => !f.exemple);
    const travail = ficheDeTravail(app.arc.fiche);
    if (travail && !brouillon.fiche) { app.arc.fiche = travail.id; for (const k of ['nom', 'veut', 'defaut']) if (travail[k] && !app.arc[k]) app.arc[k] = travail[k]; if (travail.obstacle && !app.arc.empeche) app.arc.empeche = travail.obstacle; }
    const resultat = el('div', { class: 'cp-resultat-arc' });
    const dessiner = () => {
      const a = app.arc, nom = a.nom.trim() || 'Mon personnage';
      const v = (x, d) => (x.trim() ? `<b>${echapper(x.trim())}</b>` : `<i>${d}</i>`);
      resultat.innerHTML = courbe(POINTS) + `<ol class="cp-etapes-arc">
        <li><b>Au début :</b> ${echapper(nom)} veut ${v(a.veut, '___')}. Son défaut : ${v(a.defaut, '___')}.</li>
        <li><b>Au milieu :</b> ${v(a.empeche, 'un obstacle arrive')}, et son défaut rend tout plus difficile.</li>
        <li><b>À la fin :</b> ${echapper(nom)} apprend ${v(a.apprend, '___')}, et c'est grâce à ça qu'il ou elle s'en sort.</li></ol>`;
      livre.garder('arc', app.arc);
    };
    const champ = (cle, label) => {
      const i = el('input', { type: 'text', maxlength: '80', value: app.arc[cle] || '', 'data-cle': cle, placeholder: 'écris ici, ou touche une idée', oninput: () => { app.arc[cle] = i.value; dessiner(); } });
      return el('div', { class: 'hs-champ' }, el('label', {}, label, i), IDEES[cle] ? el('div', { class: 'hs-idees' }, ...IDEES[cle].map((x) => el('button', { type: 'button', class: 'petit', onclick: () => { if (!peutRemplacer(i.value, IDEES[cle])) return; i.value = x; app.arc[cle] = x; dessiner(); } }, x))) : '');
    };
    const choixFiche = el('select', { 'data-role': 'fiche', onchange: () => { app.arc.fiche = choixFiche.value; livre.garder('arc', app.arc); } },
      el('option', { value: '' }, '➕ une nouvelle fiche'), ...fiches.map((f) => el('option', { value: f.id, selected: f.id === app.arc.fiche }, f.nom || 'sans nom')));
    const garder = el('button', { type: 'button', class: 'vert grand', 'data-role': 'garder', onclick: () => app.garderDansFiche() }, '💾 Garder dans ma fiche');
    scene.replaceChildren(el('div', { class: 'cp-atelier moitie' }, el('div', { class: 'cp-gauche' }, champ('nom', 'Son nom'), champ('veut', '🎯 Ce qu\'il ou elle veut'), champ('empeche', '🧱 Ce qui l\'en empêche'), champ('defaut', '🌀 Son défaut'), champ('apprend', '🌱 Ce qu\'il ou elle apprend')),
      el('div', { class: 'cp-gauche' }, resultat, el('label', { class: 'cp-choix-fiche' }, 'Dans quelle fiche ? ', choixFiche), garder)));
    dessiner();
  };
  app.garderDansFiche = () => {
    const a = app.arc;
    const fiches = lireFiches();
    let f = fiches.find((x) => x.id === a.fiche);
    if (!f) { f = nouvelleFiche(); fiches.push(f); a.fiche = f.id; }
    completerFiche(f);
    if (a.nom.trim()) f.nom = a.nom.trim();
    for (const [k, cle] of [['veut', 'veut'], ['defaut', 'defaut'], ['empeche', 'obstacle'], ['apprend', 'apprend']]) if (a[k].trim()) f[cle] = a[k].trim();
    garderFiches(fiches);
    livre.garder('arc', a);
    livre.dire(`💾 C'est gardé dans la fiche de <b>${echapper(f.nom || 'sans nom')}</b>. Tu la retrouveras dans <a href="livre.html?l=creer/perso-fabrique">📝 Fabrique ton personnage</a>.`, 'bon');
    if (a.veut.trim() && a.defaut.trim() && a.apprend.trim()) livre.reussir('arc');
    livre.signaler('garde', f);
    return f;
  };
  app.exemple('noisette', { colonne: 'veut' });
  return app;
}

export default avecLisMoi({
  titre: 'Ce qu\'il veut, ce qui l\'en empêche',
  sousTitre: 'le désir, l\'obstacle, le défaut, et le personnage qui change',
  monter,
  pages: [
    {
      chapitre: 'Vouloir', titre: 'Ce qu\'il veut',
      texte: `<p>Un personnage devient intéressant dès qu'il <b>veut</b> quelque chose : gagner, retrouver, apprendre, réparer, rencontrer…</p>
        <p>Les grands parlent du <span class="mot" data-def="Ce que le personnage cherche à obtenir pendant l'histoire. C'est le moteur : tant qu'il ne l'a pas, l'histoire continue.">désir</span> du personnage. C'est le <b>moteur</b> de l'histoire.</p>
        <p>Noisette l'écureuil veut construire la plus belle cabane du concours. Tu sais déjà ce qu'elle va faire de ses journées !</p>
        <button class="montre" data-action="voir">Montre-moi d'autres personnages</button>`,
      entree(app) { app.exemple('noisette', { colonne: 'veut' }); },
      actions: { voir(app, livre) { const ids = Object.keys(HISTOIRES); app.exemple(ids[(ids.indexOf(app.histoire) + 1) % ids.length], { colonne: 'veut' }); livre.dire('Regarde la colonne 🎯 : chacun veut quelque chose de précis.'); } },
    },
    {
      chapitre: 'Vouloir', titre: 'Ce qui l\'en empêche',
      texte: `<p>Si Noisette construisait sa cabane sans aucun souci… il n'y aurait pas d'histoire !</p>
        <p>Il faut un <b>obstacle</b>. Souvent, il vient du <b>dehors</b> : le temps qu'il fait, un pont cassé, un <span class="mot" data-def="Quelqu'un qui veut la même chose que le héros. Ce n'est pas forcément un méchant.">rival</span>, une porte fermée.</p>
        <p>Plus l'obstacle est sérieux, plus on a envie de savoir comment le personnage va s'en sortir.</p>
        <button class="montre" data-action="voir">Montre-moi l'obstacle</button>`,
      entree(app) { app.exemple('noisette', { colonne: 'empeche' }); }, // le texte parle de Noisette
      actions: { voir(app, livre) { app.exemple(app.histoire || 'noisette', { colonne: 'empeche' }); livre.dire('La colonne 🧱 : ce qui se met en travers du chemin.'); } },
    },
    {
      chapitre: 'Vouloir', titre: 'Son défaut : l\'obstacle du dedans',
      texte: `<p>Il y a un deuxième obstacle, plus discret : celui qui est <b>dans le personnage</b>. Son défaut, sa peur, une mauvaise habitude.</p>
        <p>Noisette veut tout faire toute seule. Le vent est l'obstacle du dehors ; son orgueil est l'obstacle du dedans.</p>
        <p>À toi de trier : chaque obstacle vient-il du <b>dehors</b> ou du <b>dedans</b> ?</p>
        <button class="montre" data-action="tri">Recommencer le tri</button>
        <div data-quand="tri-juste" class="cache encadre retiens">Un bon personnage a souvent les deux : un obstacle dehors, et un défaut dedans.</div>`,
      entree(app) { app.tri(); },
      actions: { tri(app) { app.tri(); } },
    },
    {
      chapitre: 'Changer', titre: 'Un personnage qui change',
      texte: `<p>Dans beaucoup d'histoires, le personnage n'est plus tout à fait le même à la fin.</p>
        <p>Au début, il a son défaut. Au milieu, l'obstacle l'oblige à faire face. À la fin, il a <b>appris</b> quelque chose, et c'est souvent ça qui l'aide à réussir.</p>
        <p>Les grands appellent ce chemin l'<span class="mot" data-def="Le changement d'un personnage entre le début et la fin de l'histoire, comme une courbe qu'on suit (en anglais : character arc).">arc du personnage</span>.</p>
        <button class="montre" data-action="noisette">L'arc de Noisette</button>
        <button class="montre" data-action="bip">L'arc de Bip</button>
        <button class="montre" data-action="lou">L'arc de Lou</button>`,
      entree(app) { app.exemple('noisette', { arc: true }); },
      actions: { noisette(app) { app.exemple('noisette', { arc: true }); }, bip(app) { app.exemple('bip', { arc: true }); }, lou(app) { app.exemple('lou', { arc: true }); } },
    },
    {
      chapitre: 'Changer', titre: 'Pas obligé de changer',
      texte: `<p>Certains personnages <b>ne changent presque pas</b>. Et ça marche aussi !</p>
        <p>Azur le magicien est toujours aussi joyeux et généreux. Ce n'est pas lui qui change : ce sont <b>les autres</b>, autour de lui, qui changent à son contact. Beaucoup de héros de séries sont comme ça : on aime les retrouver pareils d'un épisode à l'autre.</p>
        <p>Ton personnage peut changer beaucoup, un peu, ou pas du tout. C'est toi qui décides.</p>
        ${JAMAIS_OBLIGE}`,
      entree(app) { app.exemple('noisette', { arc: true }); },
    },
    {
      chapitre: 'À toi', titre: 'À toi : la machine à arc',
      texte: `<p>Remplis les cinq cases (ou touche des idées) : son nom, ce qu'il veut, ce qui l'en empêche, son défaut, ce qu'il apprend.</p>
        <p>La machine écrit les trois moments de son arc. Quand ça te plaît, <b>💾 garde-le dans ta fiche</b> : tu le retrouveras dans les autres livres.</p>
        <p>Tout reste <b>sur cet appareil</b>.</p>
        <button class="montre" data-action="exemple">Remplis avec un exemple</button>`,
      entree(app) { app.machine(); },
      actions: { exemple(app, livre) { const n = Object.values(HISTOIRES)[Math.floor(Math.random() * 3)]; app.arc = { ...app.arc, nom: n.nom.split(',')[0], veut: n.veut, empeche: n.empeche, defaut: n.defaut, apprend: n.apprend }; livre.garder('arc', app.arc); app.machine(); } },
    },
  ],
});
