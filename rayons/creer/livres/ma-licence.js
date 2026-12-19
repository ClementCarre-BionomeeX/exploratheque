// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « Choisis la licence de ton œuvre » : quelques questions simples → la bonne licence Creative Commons
// (ou CC0, ou « tous droits réservés »), le badge dessiné avec son nom et l'année, la phrase en mots simples,
// la mention à écrire sous l'œuvre, une planche d'autocollants à imprimer, et le badge pour l'atelier BD (badge.js).
import { el, appli, avecLecture, encadreLoi, source, imprimer } from '../droits/droits.js';
import { LICENCES, QUESTIONS, ELEMENTS, questionsAPoser, choisirLicence, mention } from '../droits/licences.js';
import { badgeSVG, elementBadge, phraseBadge, garderBadge, pictoSVG, COULEURS } from '../droits/badge.js';

const ANNEE = new Date().getFullYear();
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;

// ---------- L'état : réponses, nom, titre (gardés sur l'appareil) ----------
function etat(livre) {
  return { reponses: livre.lire('reponses', {}), nom: livre.lire('nom', ''), titre: livre.lire('titre', '') };
}
function garder(livre, e) { livre.garder('reponses', e.reponses); livre.garder('nom', e.nom); livre.garder('titre', e.titre); }
/** La question suivante à poser, ou null si tout est répondu */
function prochaine(r) { return questionsAPoser(r).find((q) => r[q] === undefined) || null; }
function licenceDe(r) { return prochaine(r) ? null : choisirLicence(r); }
function badgeDe(e) { const c = licenceDe(e.reponses); return c ? elementBadge({ licence: c, auteur: e.nom, annee: ANNEE, titre: e.titre }) : null; }

// ---------- Les scènes ----------
function sceneAvant(app, livre) {
  app.vider('avant'); app.titre('Avant de choisir');
  app.corps.append(el('div', { class: 'grille-droits large' },
    ...[['🙂', 'Rien n\'est obligatoire', 'Sans licence, ton œuvre est déjà protégée : on doit te demander pour tout.'],
      ['🤝', 'Une licence est une promesse', 'Une fois partagée avec une licence Creative Commons, tu ne peux plus la reprendre.'],
      ['✍️', 'Ton nom reste à toi', 'En France, ton droit au nom ne s\'abandonne jamais.'],
      ['👨‍👩‍👧', 'Parles-en à un adulte', 'Avant de mettre ton œuvre sur Internet, demande à tes parents.']].map(([i, t, d]) => el('div', { class: 'carte-moral retournee' }, el('span', { class: 'icone' }, i), el('b', {}, t), el('span', { class: 'dos-carte' }, d)))),
  encadreLoi('ccReflechir', 'ccPasRevocable', 'moralPerpetuel'));
  livre.signaler('avant');
}

function sceneQuestions(app, livre) {
  app.vider('questions'); app.titre('Réponds aux questions');
  const e = etat(livre);
  const nom = el('input', { type: 'text', class: 'champ-droits', placeholder: 'Ton nom ou ton surnom d\'artiste', maxlength: 40, value: e.nom, 'aria-label': 'Ton nom', oninput: () => { e.nom = nom.value.trim(); garder(livre, e); dessiner(); } });
  const titre = el('input', { type: 'text', class: 'champ-droits', placeholder: 'Le titre de ton œuvre (si tu veux)', maxlength: 60, value: e.titre, 'aria-label': 'Titre de l\'œuvre', oninput: () => { e.titre = titre.value.trim(); garder(livre, e); dessiner(); } });
  const boite = el('div', { class: 'questionnaire-licence' });
  const repondre = (q, v) => {
    e.reponses = { ...e.reponses, [q]: v };
    // on efface les réponses des questions qui ne se posent plus
    const utiles = questionsAPoser(e.reponses);
    for (const k of Object.keys(e.reponses)) if (!utiles.includes(k)) delete e.reponses[k];
    garder(livre, e); dessiner();
  };
  const dessiner = () => {
    const r = e.reponses;
    const q = prochaine(r);
    const deja = questionsAPoser(r).filter((k) => r[k] !== undefined);
    boite.dataset.question = q || '';
    boite.dataset.licence = q ? '' : choisirLicence(r);
    const historique = el('ol', { class: 'historique-reponses' }, ...deja.map((k) => el('li', {},
      el('span', {}, QUESTIONS[k].texte), ' ', el('b', {}, r[k] ? QUESTIONS[k].oui : QUESTIONS[k].non), ' ',
      el('button', { class: 'petit-changer', 'aria-label': `Changer la réponse : ${QUESTIONS[k].texte}`, onclick: () => {
        const garde = {}; for (const x of questionsAPoser(r)) { if (x === k) break; if (r[x] !== undefined) garde[x] = r[x]; }
        e.reponses = garde; garder(livre, e); dessiner();
      } }, '✏️ changer'))));
    if (q) {
      const Q = QUESTIONS[q];
      boite.replaceChildren(historique, el('div', { class: 'question-licence' },
        el('p', { class: 'numero-question' }, `Question ${deja.length + 1}`),
        el('h3', {}, Q.texte), el('p', { class: 'aide-question' }, Q.aide),
        el('div', { class: 'reponses-droits' },
          el('button', { class: 'reponse grande', 'data-reponse': 'oui', onclick: () => repondre(q, true) }, `👍 ${Q.oui}`),
          el('button', { class: 'reponse grande', 'data-reponse': 'non', onclick: () => repondre(q, false) }, `✋ ${Q.non}`))));
      app.info('');
    } else {
      const c = choisirLicence(r);
      const b = badgeDe(e);
      boite.replaceChildren(historique, el('div', { class: 'resultat-licence', style: { '--c': COULEURS[c] } },
        el('p', { class: 'numero-question' }, 'Ta licence'),
        el('h3', {}, c === 'tous-droits' ? 'Pas de licence : tous droits réservés' : `${LICENCES[c].code}`),
        el('div', { class: 'badge-moyen', html: badgeSVG(b) }),
        el('p', { class: 'phrase-licence' }, `« ${phraseBadge(b)} »`),
        c === 'cc0' ? el('p', { class: 'petit-texte' }, 'En France, ton nom reste attaché à ton œuvre même avec CC0 : la loi dit que ce droit ne s\'abandonne pas.') : null));
      livre.signaler('licence', c); livre.reussir(`licence-${c}`);
      app.info(e.nom ? 'Ton badge est prêt ! Page suivante : la phrase à écrire sous ton œuvre.' : 'Écris ton nom en haut pour qu\'il apparaisse sur ton badge.', e.nom ? 'bon' : 'attention');
    }
  };
  app.corps.append(el('div', { class: 'rangee champs-signer' }, nom, titre), boite,
    el('div', { class: 'rangee' }, el('button', { 'data-role': 'recommencer', onclick: () => { e.reponses = {}; garder(livre, e); dessiner(); } }, '↺ Recommencer les questions')));
  dessiner();
  app.repondre = repondre;
  app.recommencer = () => { e.reponses = {}; garder(livre, e); dessiner(); };
}

function pasEncore(app, livre) {
  app.corps.append(el('div', { class: 'carte-appli' }, el('p', {}, 'Réponds d\'abord aux questions pour obtenir ta licence.'), el('button', { class: 'principal gros-bouton', onclick: () => livre.allerA(1) }, '◀ Aller aux questions')));
}

function sceneBadge(app, livre) {
  app.vider('badge'); app.titre('Ton badge et ta mention');
  const e = etat(livre); const b = badgeDe(e);
  if (!b) return pasEncore(app, livre);
  const c = b.cle; const L = LICENCES[c];
  const texte = mention({ titre: e.titre, auteur: e.nom, annee: ANNEE, licence: c });
  const zoneTexte = el('p', { class: 'mention-licence' }, texte);
  const pourquoi = c === 'tous-droits' || c === 'cc0' ? [] : L.elements;
  app.corps.append(
    el('div', { class: 'apercu-badge', html: badgeSVG(b) }),
    el('p', { class: 'phrase-licence' }, `« ${phraseBadge(b)} »`),
    pourquoi.length ? el('div', { class: 'pourquoi-briques' }, ...pourquoi.map((k) => el('span', { class: 'brique-mini' }, el('span', { html: pictoSVG(k, { taille: 22 }) }), ` ${ELEMENTS[k].code} : ${ELEMENTS[k].simple}`))) : null,
    el('div', { class: 'carte-appli' }, el('p', { class: 'etiquette' }, 'À écrire sous ton œuvre (ou à côté, sur Internet) :'), zoneTexte,
      el('div', { class: 'rangee' }, el('button', { 'data-role': 'copier', onclick: async () => {
        try { await navigator.clipboard.writeText(texte); app.info('Copié ! Tu peux le coller où tu veux.', 'bon'); } catch { app.info('Sélectionne le texte et copie-le à la main.', 'attention'); }
      } }, '📋 Copier le texte'),
      L.url ? el('a', { class: 'bouton', href: L.url, target: '_blank', rel: 'noopener', style: { minHeight: '48px' } }, 'Le résumé officiel ↗') : null)),
    encadreLoi(c === 'cc0' ? 'cc0' : c === 'tous-droits' ? 'sansConsentement' : 'ccBY'));
  livre.signaler('badge');
}

function sceneAutocollants(app, livre) {
  app.vider('autocollants'); app.titre('Ta planche d\'autocollants');
  const e = etat(livre); const b = badgeDe(e);
  if (!b) return pasEncore(app, livre);
  const planche = el('div', { class: 'planche-autocollants' },
    el('p', { class: 'titre-planche' }, `Les autocollants de ${e.nom || 'l\'artiste'} — ${ANNEE}`),
    el('div', { class: 'grille-autocollants' }, ...Array.from({ length: 12 }, () => el('div', { class: 'autocollant', html: badgeSVG(b) }))),
    el('p', { class: 'pied-planche' }, `${phraseBadge(b)}${LICENCES[b.cle].url ? ` — ${LICENCES[b.cle].url}` : ''}`));
  app.corps.append(el('p', {}, 'Imprime cette feuille (sur du papier autocollant si tu en as), découpe, et colle un badge sur chacune de tes œuvres.'),
    el('button', { class: 'principal gros-bouton', 'data-role': 'imprimer-autocollants', onclick: () => { imprimer(planche); livre.signaler('imprime'); } }, '🖨️ Imprimer la planche'),
    planche);
  app.planche = planche;
}

function sceneBD(app, livre) {
  app.vider('bd'); app.titre('Ton badge dans ta bande dessinée');
  const e = etat(livre); const b = badgeDe(e);
  if (!b) return pasEncore(app, livre);
  const json = el('pre', { class: 'json-badge' }, JSON.stringify(b, null, 1));
  const telecharger = el('a', { class: 'bouton', download: 'mon-badge.svg', href: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(badgeSVG(b))}`, style: { minHeight: '48px' } }, '💾 Enregistrer le badge (image SVG)');
  app.corps.append(
    el('div', { class: 'apercu-badge', html: badgeSVG(b) }),
    el('div', { class: 'rangee' }, el('button', { class: 'principal gros-bouton', 'data-role': 'pour-bd', onclick: () => {
      garderBadge(b); livre.signaler('bd'); livre.reussir('badge-bd');
      app.info('C\'est prêt : l\'atelier de bande dessinée pourra retrouver ton badge sur cet appareil.', 'bon');
    } }, '🎨 Garder mon badge pour l\'atelier BD'), telecharger),
    el('details', { class: 'loi-repli' }, el('summary', {}, '🔧 Pour les curieux : le badge en données'), el('p', { class: 'petit-texte' }, 'L\'atelier BD lit ces informations pour redessiner le badge sur ta planche. Elles restent sur cet appareil.'), json));
}

export default avecLecture({
  titre: 'Choisis la licence de ton œuvre',
  sousTitre: 'ton badge, ta mention, tes autocollants',
  monter(zone) { return appli(zone, 'appli-ma-licence'); },
  pages: [
    {
      chapitre: 'Choisir', titre: 'Avant de choisir',
      texte: `<p>Tu as créé une œuvre : un dessin, une histoire, une BD… Elle est déjà protégée.</p>
        <p>Si tu veux que d'autres puissent s'en servir <b>sans te demander</b>, tu peux choisir une ${mot('licence', 'Une permission donnée à l\'avance, à tout le monde, avec tes conditions.')}. Ce livre t'aide à trouver la bonne, en quelques questions.</p>
        <p>Prends ton temps : une licence ne se reprend pas. Et avant de publier sur Internet, parles-en à un adulte.</p>
        <button class="montre" data-action="avant">Montre-moi ce qu'il faut savoir</button>
        <button class="montre" data-page="2">Aller aux questions ▶</button>
        ${source('ccReflechir')}`,
      entree(app, livre) { sceneAvant(app, livre); },
      actions: { avant(app) { for (const c of app.corps.querySelectorAll('.carte-moral')) c.classList.add('clignote'); } },
    },
    {
      chapitre: 'Choisir', titre: 'Les questions',
      texte: `<p>Écris ton nom (ou ton surnom d'artiste), puis réponds aux questions à droite.</p>
        <p>Il n'y a pas de mauvaise réponse : c'est <b>ton</b> œuvre, c'est toi qui décides.</p>
        <p>Remarque : on ne te demande pas si on doit dire ton nom. Dans toutes les licences Creative Commons, c'est <b>toujours oui</b> !</p>
        <p>Tu peux changer une réponse avec ✏️.</p>
        <button class="montre" data-action="exemple">Montre-moi un exemple</button>
        <div class="cache encadre retiens" data-quand="licence">Ta licence est trouvée ! Va voir ton badge page suivante.</div>`,
      entree(app, livre) { sceneQuestions(app, livre); },
      actions: { exemple(app) { app.recommencer(); for (const [q, v] of [['permission', true], ['toutDonner', false], ['modifier', true], ['pareil', true], ['vendre', false]]) app.repondre(q, v); } },
    },
    {
      chapitre: 'Ton badge', titre: 'Ton badge et ta mention',
      texte: `<p>Voici ton <b>badge</b>, avec ton nom et l'année.</p>
        <p>Pour qu'une licence compte, il faut l'<b>écrire à côté de l'œuvre</b> : le titre, ton nom, l'année, le nom de la licence et son adresse. Copie la phrase à droite.</p>
        <p>Les petits dessins du badge sont faits pour ce site. Le nom de la licence, lui, est le vrai nom, et l'adresse mène au résumé officiel de Creative Commons.</p>
        <button class="montre" data-action="copier">Montre-moi</button>
        ${source('ccBY')}`,
      entree(app, livre) { sceneBadge(app, livre); },
      actions: { copier(app) { app.corps.querySelector('.mention-licence')?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Ton badge', titre: 'Tes autocollants',
      texte: `<p>Imprime une planche de 12 badges à ton nom, avec l'année.</p>
        <p>Colle-les au dos de tes dessins, sur la couverture de tes cahiers d'histoires, sur tes BD.</p>
        <p>Comme ça, tout le monde saura qui les a créés et ce qu'on a le droit d'en faire.</p>
        <button class="montre" data-action="voir">Montre-moi la planche</button>`,
      entree(app, livre) { sceneAutocollants(app, livre); },
      actions: { voir(app) { app.planche?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Ton badge', titre: 'Dans ta bande dessinée',
      texte: `<p>Tu fais des BD dans l'atelier de bande dessinée ? Garde ton badge : tu pourras le coller sur ta planche, comme un autocollant.</p>
        <p>Tu peux aussi enregistrer le badge en image pour le mettre ailleurs.</p>
        <p>Tout reste sur cet appareil : rien n'est envoyé sur Internet.</p>
        <button class="montre" data-action="garder">Montre-moi</button>
        <div class="cache encadre retiens" data-quand="bd">Ton badge est gardé pour l'atelier BD. Bravo, tu sais protéger et partager tes œuvres !</div>`,
      entree(app, livre) { sceneBD(app, livre); },
      actions: { garder(app) { app.corps.querySelector('[data-role="pour-bd"]')?.click(); } },
    },
  ],
});
