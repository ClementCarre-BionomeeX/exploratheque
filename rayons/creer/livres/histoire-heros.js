// SPDX-License-Identifier: LGPL-3.0-or-later
// « Le héros et ce qu'il veut » : le personnage principal (protagoniste), son but, ses raisons, ses peurs,
// et une fiche personnage à remplir, gardée sur l'appareil et imprimable.
import { el, echapper } from '../../../commun/outils.js';
import { dessinerPerso, MORCEAUX, CHAMPS_FICHE, lireFiches, garderFiches, nouvelleFiche, deQuoi, rangeeChoix, JAMAIS_OBLIGE, avecLisMoi } from '../histoire/commun.js';
import { sourceHTML } from '../histoire/faits.js';

// (une idée touchée par erreur ne doit pas effacer ce que l'enfant a écrit lui-même : on demande, 31/12)
const peutRemplacer = (v, idees) => !v.trim() || idees.includes(v) || confirm('Remplacer ce que tu as écrit par cette idée ?');

const EXEMPLE = {
  perso: { espece: 'lapin', peau: '#f3ede4', cheveux: 'aucun', couleurCheveux: '#8a4b1c', habit: '#2e8b57', accessoire: 'sac', expression: 'content' },
  nom: 'Plume', aime: 'les cailloux brillants', peur: 'l\'eau profonde', veut: 'voir la mer', pourquoi: 'parce que sa grand-mère lui en parle tous les soirs',
  qualite: 'curieuse', defaut: 'impatiente',
};
const VEUT_EXEMPLES = ['voir la mer', 'gagner la course de luges', 'retrouver son doudou', 'construire une cabane dans le grand chêne', 'apprendre à jongler', 'rendre le sourire au boulanger'];

function monter(zone, livre) {
  const app = { fiches: lireFiches(), courante: null };
  const barre = el('div', { class: 'hs-barre' });
  const carte = el('div', { class: 'hs-carte-fiche' });
  const editeur = el('div', { class: 'hs-editeur' });
  zone.append(el('div', { class: 'hs-fiche-app' }, barre, el('div', { class: 'hs-fiche-corps' }, carte, editeur)));

  const fiche = () => app.fiches.find((f) => f.id === app.courante) || null;
  const sauver = () => { garderFiches(app.fiches); };

  function dessinerCarte() {
    const f = fiche();
    if (!f) { carte.innerHTML = '<p class="hs-vide">Pas encore de fiche. Appuie sur <b>➕ Nouvelle fiche</b>.</p>'; return; }
    const ligne = (c) => `<div class="hs-ligne"><span>${c.label}</span><b>${f[c.cle] ? echapper(f[c.cle]) : '<i>…</i>'}</b></div>`;
    carte.innerHTML = `<div class="hs-carte-titre">Fiche personnage</div>
      <div class="hs-carte-haut">${dessinerPerso(f.perso, { titre: f.nom || 'mon héros' })}<div class="hs-nom">${f.nom ? echapper(f.nom) : '<i>sans nom</i>'}</div></div>
      ${CHAMPS_FICHE.filter((c) => c.cle !== 'nom').map(ligne).join('')}
      ${f.veut ? `<p class="hs-phrase">${echapper(f.nom || 'Mon héros')} veut <b>${echapper(f.veut)}</b>${f.pourquoi ? ` ${echapper(f.pourquoi)}` : ''}${f.peur ? `, mais a peur <b>${echapper(deQuoi(f.peur))}</b>` : ''}.</p>` : ''}`;
  }

  function dessinerBarre() {
    barre.replaceChildren(
      ...app.fiches.map((f) => el('button', { type: 'button', class: f.id === app.courante ? 'actif' : '', 'data-fiche': f.id, onclick: () => choisir(f.id) }, f.nom || 'sans nom')),
      el('button', { type: 'button', class: 'vert', 'data-role': 'nouvelle', onclick: () => app.nouvelle() }, '➕ Nouvelle fiche'),
      fiche() ? el('button', { type: 'button', 'data-role': 'imprimer', onclick: () => app.imprimer() }, '🖨️ Imprimer') : '',
      fiche() ? el('button', { type: 'button', class: 'petit', 'data-role': 'effacer', onclick: () => app.effacer() }, '🗑️ Effacer') : '');
  }

  function dessinerEditeur() {
    const f = fiche();
    editeur.replaceChildren();
    if (!f) return;
    const maj = () => { sauver(); dessinerCarte(); dessinerBarre(); livre.signaler('fiche', f); };
    const morceau = (titre, cle, choix, couleurs) => el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, titre),
      rangeeChoix(choix, f.perso[cle], (v) => { f.perso[cle] = v; maj(); }, { couleurs }));
    editeur.append(el('details', { class: 'hs-apparence', open: true }, el('summary', {}, '🎨 À quoi il ou elle ressemble'),
      morceau('Espèce', 'espece', MORCEAUX.espece), morceau('Couleur de peau ou de poil', 'peau', MORCEAUX.peau, true),
      f.perso.espece === 'enfant' ? morceau('Cheveux', 'cheveux', MORCEAUX.cheveux) : null,
      f.perso.espece === 'enfant' || f.perso.espece === 'dragon' ? morceau(f.perso.espece === 'dragon' ? 'Couleur des ailes' : 'Couleur des cheveux', 'couleurCheveux', MORCEAUX.couleurCheveux, true) : null,
      morceau('Habit', 'habit', MORCEAUX.habit, true), morceau('Accessoire', 'accessoire', MORCEAUX.accessoire), morceau('Expression', 'expression', MORCEAUX.expression)));
    for (const c of CHAMPS_FICHE) {
      const champ = el('input', { type: 'text', maxlength: '80', value: f[c.cle] || '', 'data-cle': c.cle, placeholder: 'écris ici, ou touche une idée',
        oninput: () => { f[c.cle] = champ.value; maj(); } });
      editeur.append(el('div', { class: 'hs-champ' }, el('label', {}, c.label, champ),
        el('div', { class: 'hs-idees' }, ...c.idees.map((i) => el('button', { type: 'button', class: 'petit', onclick: () => { if (!peutRemplacer(champ.value, c.idees)) return; champ.value = i; f[c.cle] = i; maj(); } }, i)))));
    }
  }

  function choisir(id) { app.courante = id; dessinerBarre(); dessinerCarte(); dessinerEditeur(); }
  Object.assign(app, {
    fiche,
    nouvelle(modele) {
      const f = nouvelleFiche();
      if (modele) Object.assign(f, JSON.parse(JSON.stringify(modele)));
      app.fiches.push(f); sauver(); choisir(f.id); livre.signaler('nouvelle', f); return f;
    },
    exemple() { const f = app.fiches.find((x) => x.exemple); if (f) choisir(f.id); else app.nouvelle({ ...EXEMPLE, exemple: true }); return fiche(); },
    changer(cle, v) { const f = fiche() || app.exemple(); if (cle in f.perso) f.perso[cle] = v; else f[cle] = v; sauver(); choisir(f.id); },
    effacer() {
      const f = fiche(); if (!f) return;
      if (!confirm(`Effacer la fiche « ${f.nom || 'sans nom'} » ?`)) return;
      app.fiches = app.fiches.filter((x) => x !== f); sauver(); choisir(app.fiches.length ? app.fiches[app.fiches.length - 1].id : null);
    },
    imprimer() { document.body.classList.add('hs-imprime'); window.print(); },
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('hs-imprime'));
  window.addEventListener('beforeprint', () => document.body.classList.add('hs-imprime'));
  choisir(app.fiches.length ? app.fiches[app.fiches.length - 1].id : null);
  return app;
}

export default avecLisMoi({
  titre: 'Le héros et ce qu\'il veut',
  sousTitre: 'le personnage principal, son but, ses peurs',
  monter,
  pages: [
    {
      chapitre: 'Le héros', titre: 'Qui est le héros ?',
      texte: `<p>Presque chaque histoire suit <b>un personnage principal</b>. C'est lui qu'on accompagne du début à la fin.</p>
        <p>Les grands l'appellent le <span class="mot" data-def="Du grec ancien : « acteur principal », au théâtre de la Grèce antique.">protagoniste</span>.
        Le mot vient du grec et veut dire « acteur principal ».</p>
        <p>L'histoire tourne autour de lui, et le lecteur se met à sa place : il a peur quand le héros a peur, il est content quand il réussit.</p>
        <button class="montre" data-action="exemple">Montre-moi un héros</button>
        ${sourceHTML('protagonisteMot', 'protagonisteEmpathie')}`,
      actions: { exemple(app, livre) { app.exemple(); livre.dire('Voici <b>Plume</b>, une petite lapine. C\'est l\'héroïne d\'une histoire inventée pour ce livre.', 'bon'); } },
    },
    {
      chapitre: 'Le héros', titre: 'Un héros n\'est pas parfait',
      texte: `<p>Un héros parfait, qui sait tout faire, c'est souvent… ennuyeux ! On sait d'avance qu'il va gagner.</p>
        <p>Beaucoup d'auteurs donnent à leur héros <b>une qualité</b> et <b>un défaut</b>. Plume est curieuse, mais impatiente : son impatience peut lui attirer des ennuis… et rendre l'histoire plus intéressante.</p>
        <p>Il existe même des <span class="mot" data-def="Un personnage principal à qui il manque les qualités habituelles d'un héros (courage, gentillesse…).">antihéros</span> : des personnages principaux qui ne sont pas courageux, ou pas très gentils.</p>
        <button class="montre" data-action="defaut">Change le défaut de Plume</button>
        ${sourceHTML('antihero')}`,
      actions: { defaut(app, livre) { const d = ['têtue', 'distraite', 'un peu vantarde', 'gourmande', 'trop timide']; const f = app.fiche() && app.fiche().exemple ? app.fiche() : app.exemple(); const v = d[(d.indexOf(f.defaut) + 1) % d.length]; app.changer('defaut', v); livre.dire(`Plume est maintenant <b>${v}</b>. Imagine ce que ça change à son voyage vers la mer !`); } },
    },
    {
      chapitre: 'Ce qu\'il veut', titre: 'Le but du héros',
      texte: `<p>La question la plus importante : <b>qu'est-ce que le héros veut ?</b></p>
        <p>Retrouver quelque chose, gagner, voir un endroit, aider quelqu'un… C'est son <b>but</b>. Tant qu'il ne l'a pas, l'histoire continue.</p>
        <p>En 1966, un savant, <span class="mot" data-def="Algirdas Julien Greimas (1917-1992), linguiste. Il a inventé le « schéma actantiel » pour décrire les rôles dans un récit.">Algirdas Julien Greimas</span>, a résumé beaucoup de récits ainsi : un héros poursuit la <b>quête</b> d'un objet. « L'objet », c'est ce qu'il veut, même si ce n'est pas une chose : un ami, une victoire, un rêve.</p>
        <button class="montre" data-action="but">Montre-moi d'autres buts</button>
        ${JAMAIS_OBLIGE}${sourceHTML('greimas', 'quete')}`,
      actions: { but(app, livre) { const f = app.fiche() && app.fiche().exemple ? app.fiche() : app.exemple(); const v = VEUT_EXEMPLES[(VEUT_EXEMPLES.indexOf(f.veut) + 1) % VEUT_EXEMPLES.length]; app.changer('veut', v); livre.dire(`Plume veut <b>${v}</b>. Chaque but donne une histoire différente !`); } },
    },
    {
      chapitre: 'Ce qu\'il veut', titre: 'Pourquoi il le veut',
      texte: `<p>Un but, c'est bien. <b>Une raison</b>, c'est encore mieux.</p>
        <p>« Plume veut voir la mer. » D'accord… « Plume veut voir la mer <b>parce que sa grand-mère lui en parle tous les soirs</b>. » Là, on comprend ce qu'elle ressent, et on a envie qu'elle réussisse.</p>
        <p>Quand on connaît la raison, on tient au héros. C'est ce qui donne envie de tourner la page.</p>
        <div class="encadre">Essaie avec ton héros : « ___ veut ___ <b>parce que</b> ___. »</div>`,
      entree(app) { if (!app.fiche()) app.exemple(); },
    },
    {
      chapitre: 'Ce qu\'il veut', titre: 'Ce qui lui fait peur',
      texte: `<p>Ce que le héros aime et ce qui lui fait peur, ce sont des <b>graines d'histoire</b>.</p>
        <p>Plume a peur de l'eau profonde… et elle veut voir la mer ! Tu sens déjà le problème qui arrive ?</p>
        <p>Une peur, un défaut, un souvenir : tout ce que tu sais de ton héros peut devenir un obstacle sur son chemin, ou une force pour le dépasser.</p>
        <p>Le prochain livre parle justement des <a href="livre.html?l=creer/histoire-obstacle">problèmes et des méchants</a>.</p>`,
      entree(app) { if (!app.fiche()) app.exemple(); },
    },
    {
      chapitre: 'Ta fiche', titre: 'À toi : ta fiche personnage',
      texte: `<p>Appuie sur <b>➕ Nouvelle fiche</b> et invente ton personnage : choisis son allure, puis écris (ou touche une idée).</p>
        <p>Ta fiche reste <b>sur cet appareil</b> : rien n'est envoyé sur Internet. Tu peux en faire plusieurs, et les <b>imprimer</b>.</p>
        <p>Tes fiches serviront dans les autres livres de cette planche, pour construire ton histoire.</p>
        <button class="montre" data-action="nouvelle">➕ Nouvelle fiche</button>
        ${JAMAIS_OBLIGE}
        <div class="encadre retiens">Un personnage principal (protagoniste), ce qu'il <b>veut</b>, <b>pourquoi</b>, et ce qui lui fait <b>peur</b> : avec ça, une histoire peut commencer.</div>`,
      actions: { nouvelle(app, livre) { app.nouvelle(); livre.dire('Une fiche toute neuve ! Commence par son nom.', 'bon'); } },
      quand: { fiche(f, livre) { if (f.nom && f.veut && !f.exemple) livre.reussir('fiche'); } },
    },
  ],
});
