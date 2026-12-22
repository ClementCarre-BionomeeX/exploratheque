// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les licences : donner la permission » : une licence = une permission donnée d'avance ; les quatre briques
// Creative Commons (BY, SA, NC, ND), les six licences, CC0, « partage dans les mêmes conditions », mélanger deux
// œuvres (compatibilité), une licence ne se reprend pas, les logiciels libres (GPL, LGPL), exemples réels.
import { el, appli, avecLecture, encadreLoi, source } from '../droits/droits.js';
import { LICENCES, SIX, ELEMENTS, PHRASES, licencesPourRemix } from '../droits/licences.js';
import { pictoSVG, badgeSVG, elementBadge, COULEURS } from '../droits/badge.js';
import { placerHypothese } from '../../../commun/hypothese.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const nomLic = (c) => LICENCES[c].court;

function sceneSpectre(app, livre) {
  app.vider('spectre'); app.titre('De « tout est interdit » à « tout est permis »');
  const crans = [
    ['tous-droits', 'Tous droits réservés', 'Sans licence : il faut demander pour tout. C\'est ce que dit la loi par défaut.'],
    ['by-nc-nd', 'Quelques droits donnés', 'On peut copier et partager, en citant le nom, sans changer et sans vendre.'],
    ['by-sa', 'Beaucoup de droits donnés', 'On peut copier, changer, vendre… en citant le nom et en partageant pareil.'],
    ['by', 'Presque tout', 'On peut tout faire, à condition de citer le nom.'],
    ['cc0', 'Tout est donné', 'Aucune condition : l\'œuvre est offerte à tout le monde.'],
  ];
  const det = el('div', { class: 'carte-appli detail-spectre' }, 'Touche un cran.');
  app.corps.append(el('div', { class: 'spectre-droits' }, ...crans.map(([c, t, d]) => el('button', { class: 'cran-spectre', 'data-cran': c, style: { '--c': COULEURS[c] }, onclick: (e) => {
    app.corps.querySelectorAll('.cran-spectre').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    det.innerHTML = `<div class="badge-mini">${badgeSVG(elementBadge({ licence: c, auteur: 'Sacha', annee: 2026 }))}</div><p><b>${t}</b> — ${d}</p>`;
    livre.signaler('cran', c);
  } }, el('span', { html: pictoSVG(c === 'tous-droits' || c === 'cc0' ? c : 'by', { taille: 30 }) }), el('small', {}, t)))), det, encadreLoi('ccAvance'));
}

function sceneBriques(app, livre) {
  app.vider('briques'); app.titre('Les quatre briques : touche-les');
  const deeds = { by: 'ccBY', sa: 'ccSA', nc: 'ccNC', nd: 'ccND' };
  const vus = new Set();
  app.corps.append(el('div', { class: 'grille-droits large' }, ...Object.entries(ELEMENTS).map(([k, x]) => el('button', { class: 'carte-moral brique-cc', 'data-brique': k, onclick: (e) => {
    e.currentTarget.classList.add('retournee'); vus.add(k);
    if (vus.size === 4) livre.signaler('briques');
  } }, el('span', { class: 'picto', html: pictoSVG(k, { taille: 44, couleur: COULEURS[k === 'by' ? 'by' : k === 'sa' ? 'by-sa' : k === 'nc' ? 'by-nc' : 'by-nd'] }) }), el('b', {}, `${x.code} : ${x.simple}`), el('small', {}, x.nom), el('span', { class: 'dos-carte' }, x.detail)))),
  encadreLoi(...Object.values(deeds)));
}

const COLONNES = [['copier', 'Copier, partager'], ['modifier', 'Changer'], ['vendre', 'Gagner de l\'argent'], ['nom', 'Dire le nom'], ['pareil', 'Partager pareil']];
function permisCase(c, col) {
  const L = LICENCES[c];
  if (col === 'nom') return L.permet.nomObligatoire ? 'obligatoire' : 'non';
  if (col === 'pareil') return L.elements.includes('sa') ? 'obligatoire' : 'non';
  return L.permet[col] ? 'oui' : 'non';
}
const SYMBOLES = { oui: '✅', non: '—', obligatoire: '☑️' };
function sceneTableau(app, livre) {
  app.vider('tableau'); app.titre('Les six licences Creative Commons');
  const det = el('div', { class: 'carte-appli detail-licence' }, 'Touche une ligne pour la lire en mots simples.');
  const table = el('table', { class: 'tableau-licences' },
    el('thead', {}, el('tr', {}, el('th', {}, 'Licence'), ...COLONNES.map(([, t]) => el('th', {}, t)))),
    el('tbody', {}, ...SIX.map((c) => el('tr', { 'data-licence-ligne': c, tabindex: '0', onclick: (e) => {
      table.querySelectorAll('tr').forEach((r) => r.classList.toggle('choisie', r === e.currentTarget));
      det.innerHTML = `<div class="badge-mini">${badgeSVG(elementBadge({ licence: c, auteur: 'Sacha', annee: 2026 }))}</div><p><b>${LICENCES[c].code}</b> (${LICENCES[c].nom}) : ${PHRASES[c]}</p><p><a href="${LICENCES[c].url}" target="_blank" rel="noopener">Lire le résumé officiel ↗</a></p>`;
      livre.signaler('ligne', c);
    } }, el('th', { scope: 'row' }, el('span', { class: 'pictos-ligne', html: LICENCES[c].elements.map((k) => pictoSVG(k, { taille: 20 })).join('') }), ' ', nomLic(c)),
    ...COLONNES.map(([col]) => { const v = permisCase(c, col); return el('td', { 'data-colonne': col, 'data-permis': v, title: v }, SYMBOLES[v]); })))));
  app.corps.append(el('div', { class: 'defile-tableau' }, table), el('p', { class: 'petit-texte' }, '✅ permis   ☑️ obligatoire   — non'), det, encadreLoi('ccSix', 'ccPartager', 'ccAdapter'));
}

function sceneCC0(app, livre) {
  app.vider('cc0'); app.titre('CC0 et domaine public : deux façons d\'être libre');
  app.corps.append(el('div', { class: 'deux-colonnes' },
    el('div', { class: 'carte-appli' }, el('div', { class: 'badge-mini', html: badgeSVG(elementBadge({ licence: 'cc0', auteur: 'Sacha', annee: 2026 })) }), el('b', {}, 'CC0 : « je donne tout »'), el('p', {}, 'C\'est l\'auteur qui le décide, quand il veut. Tout le monde peut copier, changer, vendre, sans demander.')),
    el('div', { class: 'carte-appli' }, el('div', { class: 'icone-geante' }, '📚⏳'), el('b', {}, 'Le domaine public'), el('p', {}, 'Ça arrive tout seul, 70 ans après la vie de l\'auteur. Personne n\'a rien à décider.'))),
  el('div', { class: 'encadre attention' }, el('b', {}, 'En France, une nuance : '), 'CC0 renonce aux droits « dans la mesure permise par la loi ». Or le droit au nom ne peut jamais être abandonné. Alors, même avec CC0, ce serait gentil, et juste, de citer l\'auteur.'),
  encadreLoi('cc0', 'cc0Usage', 'moralPerpetuel'));
  livre.signaler('cc0');
}

const AUTEURS_CHAINE = ['Sacha', 'Nour', 'Lou', 'Max', 'Inès', 'Yanis'];
const OEUVRES_CHAINE = ['dessine un dragon', 'lui ajoute un chevalier', 'en fait une BD', 'la met en couleurs', 'écrit la suite', 'en fait un petit film'];
function sceneChaine(app, livre, licence = 'by-sa') {
  app.vider('chaine'); app.titre('La chaîne du partage');
  const chaine = el('div', { class: 'chaine-droits' });
  let n = 0;
  const ajouter = (choix) => {
    if (n >= AUTEURS_CHAINE.length) return;
    const lic = n === 0 ? licence : choix;
    // « tous droits réservés » n'est pas une licence CC : un remix de BY peut l'être, pas un remix de BY-SA
    const permis = n === 0 || (lic === 'tous-droits' ? !LICENCES[licence].elements.includes('sa') : licencesPourRemix([licence]).includes(lic));
    if (!permis) { app.info(`${AUTEURS_CHAINE[n]} ne peut pas choisir ${nomLic(lic)} : l'œuvre de départ est sous ${nomLic(licence)}${LICENCES[licence].elements.includes('sa') ? ', et SA oblige à garder la même licence' : ''}.`, 'attention'); livre.signaler('refus'); return; }
    chaine.append(el('div', { class: 'maillon', 'data-maillon': n, style: { '--c': COULEURS[lic] } }, el('b', {}, AUTEURS_CHAINE[n]), el('span', {}, OEUVRES_CHAINE[n]), el('small', {}, nomLic(lic))));
    n++;
    app.info(n === 1 ? `${AUTEURS_CHAINE[0]} partage son dragon sous ${nomLic(licence)}.` : `${AUTEURS_CHAINE[n - 1]} a le droit, et partage sous ${nomLic(lic)}.`, 'bon');
    if (n >= 3) livre.signaler('chaine', n);
  };
  ajouter();
  app.corps.append(
    el('div', { class: 'rangee' }, el('span', { class: 'etiquette' }, 'Licence de départ :'), ...['by-sa', 'by'].map((c) => el('button', { 'aria-pressed': String(c === licence), 'data-depart': c, onclick: () => sceneChaine(app, livre, c) }, nomLic(c)))),
    chaine,
    el('p', { class: 'etiquette' }, 'Le suivant transforme l\'œuvre et choisit sa licence :'),
    el('div', { class: 'rangee' }, ...['by-sa', 'by', 'by-nc', 'tous-droits'].map((c) => el('button', { 'data-suivant': c, disabled: !app.chaineLibre, title: app.chaineLibre ? null : 'Fais d\'abord ton hypothèse, à gauche', onclick: () => ajouter(c) }, c === 'tous-droits' ? '© tous droits réservés' : nomLic(c)))),
    encadreLoi('ccSA'));
  app.ajouterMaillon = ajouter;
}

function sceneRemix(app, livre) {
  app.vider('remix'); app.titre('Mélanger deux œuvres : est-ce possible ?');
  const options = ['cc0', ...SIX];
  const choix = (k, defaut) => el('select', { class: 'choix-remix', 'data-remix': k, disabled: !app.remixLibre, 'aria-label': `Licence de l'œuvre ${k.toUpperCase()}`, onchange: () => maj() }, ...options.map((c) => el('option', { value: c, selected: c === defaut }, nomLic(c))));
  const a = choix('a', 'by'), b = choix('b', 'by-sa');
  const res = el('div', { class: 'carte-appli resultat-remix' });
  const raison = (x, y) => {
    for (const s of [x, y]) if (LICENCES[s].elements.includes('nd')) return `${nomLic(s)} contient ND : on n'a pas le droit de diffuser une version transformée.`;
    if (LICENCES[x].elements.includes('sa') && LICENCES[y].elements.includes('sa') && x !== y) return `Les deux contiennent SA, mais pas la même licence : chacune exige que le remix garde SA licence. Impossible de faire les deux.`;
    const sa = [x, y].find((s) => LICENCES[s].elements.includes('sa'));
    const nc = [x, y].find((s) => LICENCES[s].elements.includes('nc'));
    if (sa && nc && !LICENCES[sa].elements.includes('nc')) return `${nomLic(sa)} oblige à partager pareil (donc à permettre la vente), mais ${nomLic(nc)} interdit la vente. Les deux règles se contredisent.`;
    return '';
  };
  const maj = (force = false) => {
    if (!app.remixLibre && !force) { res.className = 'carte-appli resultat-remix'; res.textContent = '🔒 Fais d\'abord ton hypothèse, à gauche : le mélangeur s\'ouvre ensuite.'; return; }
    const ok = licencesPourRemix([a.value, b.value]);
    res.innerHTML = ok.length
      ? `✅ C'est possible. Le remix peut être partagé sous : <b>${ok.map(nomLic).join(', ')}</b>. Et il faut citer ${a.value === 'cc0' && b.value === 'cc0' ? '(par gentillesse) ' : ''}les deux auteurs.`
      : `❌ Ce mélange n'est pas possible sans demander aux auteurs. ${raison(a.value, b.value)}`;
    res.className = `carte-appli resultat-remix ${ok.length ? 'bon' : 'attention'}`;
    livre.signaler(ok.length ? 'remix-ok' : 'remix-non');
  };
  app.corps.append(el('div', { class: 'rangee remix-choix' }, el('label', {}, 'Le dessin de Sacha : ', a), el('span', { class: 'plus' }, '+'), el('label', {}, 'L\'histoire de Nour : ', b)), res,
    el('p', { class: 'petit-texte' }, 'Pour les grands : une œuvre transformée à partir de CC BY-SA 4.0 peut aussi être partagée sous la licence de logiciel GPL version 3, mais pas l\'inverse.'),
    encadreLoi('ccSA', 'ccNC', 'ccND', 'ccGPLdeclare', 'ccGPL'));
  maj();
  app.remix = (x, y, force = false) => { a.value = x; b.value = y; maj(force); };
  app.ouvrirRemix = () => { app.remixLibre = true; a.disabled = false; b.disabled = false; maj(); };
}

function sceneToujours(app, livre) {
  app.vider('toujours'); app.titre('Une licence, ça ne se reprend pas');
  const etapes = [
    ['📤', 'Lundi', 'Sacha met son dragon sur Internet, sous CC BY.'],
    ['📥', 'Mardi', 'Nour le télécharge et l\'imprime pour son club de dessin.'],
    ['🤔', 'Mercredi', 'Sacha regrette et enlève son dessin d\'Internet.'],
    ['✅', 'Jeudi', 'Nour a toujours le droit d\'utiliser sa copie, en suivant la licence CC BY.'],
  ];
  app.corps.append(el('ol', { class: 'frise-jours' }, ...etapes.map(([i, j, t], k) => el('li', { 'data-jour': k }, el('span', { class: 'icone' }, i), el('b', {}, j), el('span', {}, t)))),
    el('div', { class: 'encadre attention' }, 'Avant de choisir une licence, réfléchis bien : c\'est une promesse.'), encadreLoi('ccIrrevocable', 'ccPasRevocable', 'ccReflechir'));
  livre.signaler('toujours');
}

function sceneLogiciel(app, livre) {
  app.vider('logiciel'); app.titre('Les logiciels libres');
  app.corps.append(
    el('div', { class: 'carte-appli code-entete' }, el('p', { class: 'etiquette' }, 'La toute première ligne de ce livre, dans son code :'), el('pre', {}, '// SPDX-License-Identifier: LGPL-3.0-or-later')),
    el('div', { class: 'grille-droits large' }, ...[['▶️', 'Utiliser'], ['🔍', 'Étudier'], ['🛠️', 'Modifier'], ['📤', 'Partager']].map(([i, t]) => el('div', { class: 'carte-moral retournee' }, el('span', { class: 'icone' }, i), el('b', {}, t)))),
    el('p', {}, 'Le ', el('a', { href: 'LICENSE', target: '_blank' }, 'texte de la LGPL'), ' et celui de la ', el('a', { href: 'COPYING', target: '_blank' }, 'GPL'), ' sont à la racine du site (en anglais).'),
    encadreLoi('gplLiberte', 'gplCopyleft', 'lgpl'));
  livre.signaler('logiciel');
}

function sceneExemples(app, livre) {
  app.vider('exemples'); app.titre('Des licences pour de vrai');
  const carte = (cle, titre, texte, lien, libelle) => el('div', { class: 'carte-appli exemple-licence', 'data-exemple': cle }, el('b', {}, titre), el('p', {}, texte), el('a', { class: 'bouton', href: lien, target: '_blank', rel: 'noopener' }, libelle));
  app.corps.append(
    carte('code', '💻 Le code de L\'Exploratheque', 'Sous licence LGPL 3.0 : un logiciel libre. Chacun peut l\'étudier, le changer et le partager.', 'credits.html', 'Voir les crédits du site'),
    carte('textes', '📝 Les textes et les dessins de ce site', 'Sous licence CC BY-SA 4.0 : tu peux les réutiliser en citant « L\'Exploratheque » et en partageant pareil. Les dragons de ces livres aussi !', 'LICENSE-CONTENU', 'Lire la licence'),
    carte('photos', '📷 Les photos de ce site', 'Elles viennent de Wikimedia Commons et gardent la licence choisie par leur photographe. Son nom et la licence sont écrits sous chaque photo.', 'credits.html', 'La liste des photos'),
    carte('wikipedia', '🌍 Wikipédia', 'Tous ses textes sont sous CC BY-SA 4.0. Les images ont chacune leur licence, écrite sur leur page.', 'https://fr.wikipedia.org/wiki/Wikip%C3%A9dia:Citation_et_r%C3%A9utilisation_du_contenu_de_Wikip%C3%A9dia', 'Comment réutiliser Wikipédia ↗'),
    encadreLoi('wikipediaBYSA', 'wikipediaImages'));
  livre.signaler('exemples');
}

export default avecLecture({
  titre: 'Les licences : donner la permission',
  // sur téléphone : les six licences se feuillettent ◀ ▶ si l'écran est trop bas, l'en-tête reste (commun/telephone.js)
  telephoneGalerie: { el: '.tableau-licences > tbody' },
  sousTitre: 'Creative Commons, CC0, logiciels libres',
  monter(zone) { return appli(zone, 'appli-licences'); },
  pages: [
    {
      chapitre: 'Une licence', titre: 'Une permission donnée d\'avance',
      texte: `<p>Normalement, pour se servir de ton œuvre, chacun doit te demander. Mais si tu veux que tout le monde puisse la partager, répondre à chacun, c'est long !</p>
        <p>Une <b>licence</b>, c'est une permission que tu donnes <b>à l'avance</b>, à tout le monde, avec tes conditions. Tu l'écris à côté de ton œuvre.</p>
        <p>Les licences les plus connues s'appellent <b>Creative Commons</b> (« CC »). Il y en a des très ouvertes et des plus fermées.</p>
        <button class="montre" data-action="cran" data-cran="by-sa">Montre-moi une licence</button>
        ${source('ccAvance')}`,
      entree(app, livre) { sceneSpectre(app, livre); },
      actions: { cran(app, livre, d) { app.corps.querySelector(`[data-cran="${d.cran}"]`)?.click(); } },
    },
    {
      chapitre: 'Une licence', titre: 'Les quatre briques',
      texte: `<p>Les licences Creative Commons sont construites avec quatre briques :</p>
        <ul><li><b>BY</b> : dis mon nom (${mot('attribution', 'Écrire qui est l\'auteur.')}). Elle est dans toutes les licences CC.</li>
        <li><b>SA</b> : si tu transformes, partage pareil.</li>
        <li><b>NC</b> : pas pour gagner de l'argent (non ${mot('commercial', 'Pour vendre ou gagner de l\'argent.')}).</li>
        <li><b>ND</b> : ne change rien (pas de modification).</li></ul>
        <p>Les lettres viennent de l'anglais : <i>BY</i> (« par »), <i>Share Alike</i>, <i>Non Commercial</i>, <i>No Derivatives</i>.</p>
        <button class="montre" data-action="tout">Montre-moi les quatre</button>
        ${source('ccBY')}`,
      entree(app, livre) { sceneBriques(app, livre); },
      actions: { tout(app) { app.corps.querySelectorAll('[data-brique]').forEach((b) => b.click()); } },
    },
    {
      chapitre: 'Une licence', titre: 'Les six licences',
      texte: `<p>En assemblant les briques, on obtient <b>six licences</b>, de la plus ouverte à la plus fermée :</p>
        <p>CC BY, CC BY-SA, CC BY-ND, CC BY-NC, CC BY-NC-SA, CC BY-NC-ND.</p>
        <p>Dans toutes, il faut dire le nom de l'auteur. Ensuite, chacune dit si on peut <b>changer</b> l'œuvre, la <b>vendre</b>, et s'il faut <b>partager pareil</b>.</p>
        <button class="montre" data-action="ligne" data-licence="by-nc-nd">Montre-moi la plus fermée</button>
        <button class="montre" data-action="ligne" data-licence="by">Montre-moi la plus ouverte</button>
        ${source('ccSix')}`,
      entree(app, livre) { sceneTableau(app, livre); },
      actions: { ligne(app, livre, d) { app.corps.querySelector(`[data-licence-ligne="${d.licence}"]`)?.click(); } },
    },
    {
      chapitre: 'Une licence', titre: 'CC0 : je donne tout',
      texte: `<p>Il existe aussi <b>CC0</b> (« CC zéro ») : l'auteur renonce à tous ses droits. L'œuvre devient libre comme si elle était dans le ${mot('domaine public', 'Les œuvres libres : tout le monde peut s\'en servir.')}.</p>
        <p>Le vrai domaine public, lui, arrive tout seul, 70 ans après la vie de l'auteur.</p>
        <p>En France, le droit au nom ne peut jamais être abandonné : avec CC0, on cite donc quand même l'auteur, c'est plus juste.</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        ${source('cc0')}`,
      entree(app, livre) { sceneCC0(app, livre); },
      actions: { voir(app) { app.corps.querySelector('.encadre.attention')?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Partager', titre: 'Partager dans les mêmes conditions',
      texte: `<p>La brique <b>SA</b> veut dire : « si tu transformes mon œuvre, tu dois partager <b>ta</b> version avec <b>la même licence</b> ».</p>
        <p>Comme ça, ce qui a été donné reste donné : personne ne peut prendre une œuvre libre, l'améliorer, puis interdire aux autres de s'en servir.</p>
        <div data-hypothese="chaine-nc"></div>
        <p>Ensuite, ajoute des maillons à la chaîne, et essaie de changer de licence en route.</p>
        <button class="montre" data-action="chaine">Montre-moi une chaîne</button>
        <button class="montre" data-action="refus">Montre-moi ce qui est refusé</button>
        ${source('ccSA')}`,
      entree(app, livre) {
        app.chaineLibre = false;
        sceneChaine(app, livre);
        // Hypothèse d'abord : Nour peut-elle passer en BY-NC ? Les boutons de la chaîne attendent le verrou
        app.hChaine = placerHypothese(livre, {
          id: 'chaine-nc', question: 'Sacha partage son dragon sous <b>CC BY-SA</b>. Nour le transforme et veut partager sa version sous <b>CC BY-NC</b>. A-t-elle le droit ?',
          rappel: ['SA : si tu transformes, tu partages <b>avec la même licence</b>.'],
          choix: [{ v: 'oui', t: 'Oui, NC est encore plus prudent', icone: '✅' }, { v: 'non', t: 'Non, ce n\'est pas la même licence', icone: '✋' }],
          pourquoi: [{ v: 'sa', t: 'SA oblige à garder CC BY-SA', juste: true }, { v: 'nom', t: 'Elle cite Sacha, donc tout va bien' }],
          reponse: 'non', motResultat: 'La règle SA dit',
          reveler: () => { app.chaineLibre = true; sceneChaine(app, livre); app.ajouterMaillon('by-nc'); },
          expliquer: () => 'Même une licence « plus prudente » est refusée : SA oblige le remix à garder <b>exactement</b> CC BY-SA. Ce qui a été donné reste donné.',
          apres: () => { if (!app.chaineLibre) { app.chaineLibre = true; sceneChaine(app, livre); } },
        });
      },
      actions: {
        chaine(app) { app.ajouterMaillon('by-sa'); app.ajouterMaillon('by-sa'); },
        refus(app, livre) { if (app.hChaine && app.hChaine.etat === 'question') { app.hChaine.montrer(); app.chaineLibre = true; sceneChaine(app, livre); } app.ajouterMaillon('by-nc'); },
      },
    },
    {
      chapitre: 'Partager', titre: 'Mélanger deux œuvres',
      texte: `<p>Tu veux faire une BD avec le dessin de Sacha et l'histoire de Nour. Leurs licences sont-elles ${mot('compatibles', 'Qui peuvent aller ensemble, sans que les règles se contredisent.')} ?</p>
        <ul><li>Avec <b>ND</b>, impossible : on ne peut pas transformer.</li>
        <li>Avec <b>SA</b>, le mélange doit garder cette licence.</li>
        <li>Avec <b>NC</b>, le mélange doit rester non commercial.</li></ul>
        <p>Parfois, deux règles se contredisent : alors il faut demander aux auteurs.</p>
        <div data-hypothese="remix"></div>
        <button class="montre" data-action="remix" data-a="by-sa" data-b="by-nc">Montre-moi un mélange impossible</button>
        <button class="montre" data-action="remix" data-a="by-nc" data-b="by-nc-sa">Montre-moi un mélange possible</button>`,
      entree(app, livre) {
        app.remixLibre = false;
        sceneRemix(app, livre);
        app.hRemix = placerHypothese(livre, {
          id: 'remix', question: 'Le dessin de Sacha est sous <b>CC BY-SA</b>, l\'histoire de Nour sous <b>CC BY-NC</b>. Peut-on les mélanger dans une BD sans leur demander ?',
          choix: [{ v: 'possible', t: 'Oui, c\'est possible', icone: '✅' }, { v: 'impossible', t: 'Non, il faut demander', icone: '❌' }],
          pourquoi: [{ v: 'contradiction', t: 'SA oblige à permettre la vente, NC l\'interdit', juste: true }, { v: 'nom', t: 'Les deux demandent seulement de citer le nom' }, { v: 'cc', t: 'Deux licences CC vont toujours ensemble' }],
          reponse: 'impossible', motResultat: 'Le mélangeur dit',
          reveler: () => { app.ouvrirRemix(); app.remix('by-sa', 'by-nc'); },
          apres: () => { if (!app.remixLibre) app.ouvrirRemix(); },
        });
      },
      // « Montre-moi » : le mélange impossible est la réponse de l'hypothèse (montrée, rien n'est noté) ; l'autre exemple
      // s'affiche sans ouvrir le mélangeur avant le verrou
      actions: { remix(app, livre, d) {
        const pari = d.a === 'by-sa' && d.b === 'by-nc';
        if (pari && app.hRemix && app.hRemix.etat === 'question') app.hRemix.montrer();
        if (pari || app.remixLibre) { app.ouvrirRemix(); app.remix(d.a, d.b); } else app.remix(d.a, d.b, true);
      } },
    },
    {
      chapitre: 'Partager', titre: 'Une licence, c\'est pour toujours',
      texte: `<p>Attention : une licence Creative Commons ne se <b>reprend</b> pas.</p>
        <p>Tu peux arrêter de partager ton œuvre. Mais ceux qui en ont déjà une copie gardent le droit de s'en servir, en suivant la licence.</p>
        <p>C'est pour ça qu'on dit : avant de choisir une licence, il faut bien réfléchir.</p>
        <button class="montre" data-action="voir">Montre-moi l'histoire</button>
        ${source('ccPasRevocable')}`,
      entree(app, livre) { sceneToujours(app, livre); },
      actions: { voir(app) { app.corps.querySelector('[data-jour="3"]')?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Pour de vrai', titre: 'Les logiciels libres',
      texte: `<p>Un programme aussi est une œuvre. Certains auteurs le partagent avec une licence de ${mot('logiciel libre', 'Un programme que tout le monde peut utiliser, étudier, modifier et partager.')}, comme la <b>GPL</b>.</p>
        <p>La GPL ressemble à SA : celui qui partage une version modifiée doit la partager sous GPL, avec son ${mot('code source', 'Le texte du programme, écrit par les programmeurs, qu\'on peut lire et modifier.')}.</p>
        <p>La <b>LGPL</b> est sa petite sœur, un peu moins stricte. C'est la licence du code de ce site !</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        ${source('gplCopyleft')}`,
      entree(app, livre) { sceneLogiciel(app, livre); },
      actions: { voir(app) { app.corps.querySelector('.code-entete')?.classList.add('clignote'); } },
    },
    {
      chapitre: 'Pour de vrai', titre: 'Des licences pour de vrai',
      texte: `<p>Ce site lui-même utilise des licences :</p>
        <ul><li>le <b>code</b> : LGPL ;</li><li>les <b>textes et dessins</b> : CC BY-SA 4.0 ;</li><li>les <b>photos</b> : chacune sa licence, avec le nom du photographe.</li></ul>
        <p>Et <b>Wikipédia</b> : tous ses textes sont sous CC BY-SA. C'est grâce à ces licences qu'on peut réutiliser ses phrases et ses images… en citant les auteurs.</p>
        <p>Dans le livre suivant, c'est toi qui choisis la licence de ton œuvre !</p>
        <button class="montre" data-action="voir">Montre-moi les crédits</button>
        ${source('wikipediaBYSA')}`,
      entree(app, livre) { sceneExemples(app, livre); },
      actions: { voir(app) { app.corps.querySelectorAll('.exemple-licence').forEach((c) => c.classList.add('clignote')); } },
    },
  ],
});
