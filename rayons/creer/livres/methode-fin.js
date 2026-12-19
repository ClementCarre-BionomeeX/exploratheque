// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Partir de la fin » : choisir la fin, remonter le fil (« qu'est-ce qui doit s'être passé juste avant ? »),
// vérifier ce qui manque, puis relire dans l'ordre. Indices, fusil de Tchekhov, coup de théâtre.
import { el, auHasard } from '../../../commun/outils.js';
import { preparer, mot, source, libre } from '../methodes/commun.js';
import { lireTexte, arreterLecture, lectureDisponible } from '../lire.js';
import * as C from '../methodes/chaine.js';
import { ranger } from '../methodes/carnet.js';

function monter(zone, livre) {
  const app = { fil: C.normaliserFil(livre.lire('fil', null)), question: C.QUESTIONS_AVANT[0], lecture: -1, montrerManques: false };
  const haut = el('div', { class: 'em-fil-haut' });
  const corps = el('div', { class: 'em-fil' });
  const bas = el('div', { class: 'em-boutons em-fil-actions' });
  const verdict = el('div', { class: 'em-verdict', 'aria-live': 'polite' });
  zone.append(haut, bas, verdict, corps);

  const garder = () => livre.garder('fil', app.fil);

  app.choisirFin = (fin, elements = []) => { app.fil = C.nouveauFil(fin, elements); app.montrerManques = false; verdict.textContent = ''; garder(); app.dessiner(); livre.signaler('fin', fin); };
  app.exemple = (id) => { app.fil = C.depuisExemple(C.EXEMPLES.find((e) => e.id === id)); app.montrerManques = false; verdict.textContent = ''; garder(); app.dessiner(); livre.signaler('exemple', id); };
  app.effacer = () => { app.fil = null; verdict.textContent = ''; garder(); app.dessiner(); };
  app.ajouter = (texte, avantId) => { const e = C.ajouterAvant(app.fil, texte, { avantId }); if (!e) return null; app.question = C.QUESTIONS_AVANT[0]; garder(); app.dessiner(); livre.signaler('etape', app.fil.etapes.length - 1); if (app.montrerManques) app.verifier(); return e; };
  app.ajouterElement = (t) => { t = String(t || '').trim(); if (!t || app.fil.elements.includes(t)) return; app.fil.elements.push(t); garder(); app.dessiner(); };

  /** Arrivée sur une page (methodes/commun.js) : on range la vérification (✔ et verdict) et la lecture en cours ;
   *  le fil lui-même, c'est le travail de l'enfant : il reste. */
  app.jeton = 0;
  app.nouvellePage = () => {
    if (app.lecture >= 0) arreterLecture();
    app.jeton++; app.lecture = -1; app.montrerManques = false;
    verdict.textContent = ''; verdict.className = 'em-verdict';
    if (app.fil) app.dessiner();
  };

  app.verifier = () => {
    app.montrerManques = true;
    const m = C.manquants(app.fil);
    app.dessiner();
    if (!app.fil.elements.length) verdict.innerHTML = '🤔 Écris d\'abord les <b>éléments importants</b> de ta fin (un objet, un personnage, un lieu…), sous la fin.';
    else if (m.length) verdict.innerHTML = `🧵 Il manque quelque chose : ${m.map((x) => `<b>${x}</b>`).join(', ')} apparaît à la fin, mais jamais avant. Le lecteur va se demander d'où ça sort ! Ajoute une étape où on le découvre.`;
    else verdict.innerHTML = '✔ Tout ce qui compte à la fin a été préparé plus tôt. Ton fil tient bon !';
    verdict.className = `em-verdict ${app.fil.elements.length && !m.length ? 'bon' : 'attention'}`;
    livre.signaler('verifie', m);
    if (app.fil.elements.length && !m.length && app.fil.etapes.length >= 4) livre.reussir('fil');
    return m;
  };

  app.lireDansLOrdre = async () => {
    const etapes = C.dansLOrdre(app.fil);
    const jeton = app.jeton;
    if (lectureDisponible()) lireTexte(etapes.map((e) => e.texte).join(' Ensuite… '));
    for (let i = 0; i < etapes.length; i++) {
      app.lecture = i; app.dessiner(); await new Promise((r) => setTimeout(r, 900));
      if (app.jeton !== jeton) return; // on a changé de page : la lecture s'arrête
    }
    app.lecture = -1; app.dessiner();
    livre.signaler('lu', etapes.length);
  };

  app.dessinerChoix = () => {
    const perso = el('textarea', { class: 'em-champ', rows: 2, placeholder: 'Ou écris ta propre fin ici…', 'aria-label': 'Ma fin' });
    haut.replaceChildren(el('h3', { class: 'em-titre-app' }, '🏁 Choisis une fin'),
      el('div', { class: 'em-choix-fins' }, ...C.FINS.map((f) => el('button', { class: 'em-gros em-fin-choix', onclick: () => app.choisirFin(f.fin, f.elements) }, f.fin))),
      perso, el('div', { class: 'em-boutons' },
        el('button', { class: 'principal', onclick: () => { if (perso.value.trim()) app.choisirFin(perso.value.trim()); else perso.focus(); } }, 'Partir de cette fin'),
        el('button', { onclick: () => app.exemple('dragon') }, '👀 Voir un exemple')));
    corps.replaceChildren(); bas.replaceChildren();
  };

  app.dessiner = () => {
    if (!app.fil) return app.dessinerChoix();
    const manque = app.montrerManques ? new Set(C.manquants(app.fil)) : new Set();
    const champ = el('textarea', { class: 'em-champ', rows: 2, placeholder: 'Écris ce qui s\'est passé juste avant…', 'aria-label': 'Étape d\'avant' });
    const ajouter = () => { if (!app.ajouter(champ.value)) champ.focus(); };
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ajouter(); } });
    haut.replaceChildren(el('div', { class: 'em-question' },
      el('div', { class: 'em-question-texte' }, '⬆ ', app.question),
      champ,
      el('div', { class: 'em-boutons' },
        el('button', { class: 'principal', onclick: ajouter }, '⬆ Ajouter avant'),
        el('button', { onclick: () => { app.question = auHasard(C.QUESTIONS_AVANT.filter((q) => q !== app.question)); app.dessiner(); } }, '💡 Une autre question'))));
    const cartes = [];
    const etapes = C.dansLOrdre(app.fil);
    etapes.forEach((e, i) => {
      const t = el('textarea', { class: 'em-etape-texte', rows: 2, 'aria-label': e.fin ? 'La fin' : `Étape ${i + 1}` });
      t.value = e.texte;
      t.addEventListener('change', () => { C.modifier(app.fil, e.id, t.value); garder(); if (app.montrerManques) app.verifier(); });
      const badges = [e.indice ? el('span', { class: 'em-badge indice' }, '🔎 indice') : null, e.fausse ? el('span', { class: 'em-badge fausse' }, '🐟 fausse piste') : null];
      cartes.push(el('div', { class: `em-etape ${e.fin ? 'fin' : ''} ${app.lecture === i ? 'lue' : ''}`, 'data-id': e.id },
        el('div', { class: 'em-etape-tete' }, el('b', {}, e.fin ? '🏁 La fin' : `${i + 1}.`), ...badges),
        t,
        e.fin ? el('span') : el('div', { class: 'em-etape-actions' },
          el('button', { class: `petit ${e.indice ? 'actif' : ''}`, title: e.indice ? 'Ce n\'est plus un indice' : 'Marquer comme indice', 'aria-label': 'Indice', onclick: () => { C.basculerIndice(app.fil, e.id); garder(); app.dessiner(); } }, '🔎'),
          el('button', { class: 'petit', title: 'Enlever cette étape', 'aria-label': 'Enlever cette étape', onclick: () => { C.retirer(app.fil, e.id); garder(); app.dessiner(); } }, '✖'))));
      if (!e.fin) cartes.push(el('div', { class: 'em-fleche' }, '⬇'));
    });
    // les éléments importants de la fin
    const nouvelEl = el('input', { type: 'text', class: 'em-champ', placeholder: 'ex. la clé dorée', 'aria-label': 'Élément important de la fin' });
    nouvelEl.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') app.ajouterElement(nouvelEl.value); });
    cartes.push(el('div', { class: 'em-elements' },
      el('div', { class: 'em-etiquette' }, '⭐ Ce qui compte dans ma fin :'),
      el('div', { class: 'em-puces' }, ...app.fil.elements.map((x) => el('span', { class: `em-puce ${manque.has(x) ? 'manque' : app.montrerManques ? 'ok' : ''}` }, manque.has(x) ? '❓ ' : app.montrerManques ? '✔ ' : '', x,
        el('button', { class: 'petit', 'aria-label': `Enlever ${x}`, onclick: () => { app.fil.elements = app.fil.elements.filter((y) => y !== x); garder(); app.dessiner(); } }, '✖')))),
      el('div', { class: 'em-ligne' }, nouvelEl, el('button', { onclick: () => app.ajouterElement(nouvelEl.value) }, '+ Ajouter'))));
    corps.replaceChildren(...cartes);
    bas.replaceChildren(
      el('button', { class: 'principal', onclick: () => app.lireDansLOrdre() }, '▶ Lire dans l\'ordre'),
      el('button', { onclick: () => app.verifier() }, '🔍 Vérifier le fil'),
      el('button', { onclick: () => { const ok = ranger('plan', { partie: 'fin', texte: app.fil.fin }); const p = C.enPlan(app.fil); for (const part of ['debut', 'milieu']) for (const t of p[part]) ranger('plan', { partie: part, texte: t }); livre.dire(ok ? '📓 Ton fil est rangé dans le plan de <a href="livre.html?l=creer/methode-melanger">ton carnet d\'écrivain</a>.' : '📓 Ce fil est déjà dans ton carnet.', 'bon'); } }, '📓 Ranger dans mon carnet'),
      el('button', { onclick: () => { arreterLecture(); app.effacer(); } }, '🔁 Une autre fin'));
  };

  app.dessiner();
  return app;
}

export default preparer({
  titre: 'Partir de la fin',
  sousTitre: 'choisir l\'arrivée, puis remonter le chemin',
  monter,
  pages: [
    {
      chapitre: 'L\'idée',
      titre: 'Commencer… par la fin ?',
      texte: `
        <p>Ça a l'air bizarre : comment écrire la fin avant le début ? Pourtant, beaucoup d'écrivains ${mot('architectes', 'Ceux qui préparent un plan avant d\'écrire (voir le livre « Jardinier ou architecte ? »).')} font exactement ça.</p>
        <p>Le plus célèbre à l'avoir expliqué est l'écrivain américain <b>Edgar Allan Poe</b>. En 1846, il publie un texte, « La philosophie de la composition », où il raconte comment il a écrit son poème « Le Corbeau ». ${source('poeAnnee')}</p>
        <p>Pour lui, il faut savoir <b>comment l'histoire finit</b> avant d'écrire. ${source('poeFin')} Il dit même que son poème a commencé « par la fin, là où toute œuvre d'art devrait commencer » : la première strophe qu'il a écrite, c'est celle du moment le plus fort, tout près de la fin. ${source('poeCorbeau')}</p>
        <button class="montre" data-action="exemple">Montre-moi un fil construit depuis la fin</button>
        <p class="em-petit">Un petit secret : personne ne sait si Poe a vraiment travaillé comme ça, ou s'il a un peu arrangé son histoire après coup. ${source('poeDoute')}</p>`,
      actions: { exemple(app) { app.exemple('dragon'); } },
    },
    {
      titre: 'Pourquoi partir de la fin ?',
      texte: `
        <p>Imagine une course d'orientation. Si tu sais où est l'arrivée, chaque pas peut te rapprocher d'elle. Sinon, tu risques de tourner en rond.</p>
        <p>Pour Poe, c'est pareil : en gardant toujours la fin en tête, on donne à l'histoire un « air de ${mot('conséquence', 'Quand une chose arrive À CAUSE de la précédente : chaque moment est la suite logique de celui d\'avant.')} » : chaque moment semble mener au suivant. ${source('poeConsequence')}</p>
        <p>Il raconte aussi une anecdote : l'écrivain Charles Dickens lui aurait écrit que William Godwin avait écrit son roman <i>Caleb Williams</i> « à l'envers » : d'abord les ennuis du héros, puis le début qui les explique. ${source('godwin')}</p>
        ${libre('Ce n\'est qu\'une façon de faire. Les jardiniers, eux, découvrent leur fin en route, et ça marche aussi !')}`,
      actions: {},
    },
    {
      chapitre: 'L\'atelier',
      titre: 'Choisis ta fin',
      texte: `
        <p>À toi ! À droite, choisis une fin parmi celles proposées, ou écris la tienne.</p>
        <p>Une bonne fin à remonter est une fin <b>précise</b> : « Le dragon devient gardien de la bibliothèque » donne plus d'idées que « Tout se finit bien ».</p>
        <p>Ensuite, sous ta fin, note les <b>éléments importants</b> : un objet, un personnage, un lieu dont la fin a besoin. Le livre vérifiera plus tard qu'ils ont bien été préparés.</p>
        <button class="montre" data-action="nouvelle">Montre-moi le choix des fins</button>
        <div data-quand="fin" class="cache encadre">Bien ! Ta fin est en bas du fil. Passe à la page suivante pour remonter le chemin.</div>`,
      actions: { nouvelle(app) { app.effacer(); } },
    },
    {
      titre: '« Qu\'est-ce qui doit s\'être passé juste avant ? »',
      texte: `
        <p>Voici la grande question de cette méthode. Regarde ta fin et demande-toi : <b>qu'est-ce qui doit s'être passé juste avant</b> pour qu'on en arrive là ?</p>
        <p>Écris-le en haut, puis touche « ⬆ Ajouter avant ». Ta nouvelle étape se place <b>au-dessus</b>. Et tu recommences avec elle : qu'est-ce qui s'est passé juste avant <i>ça</i> ?</p>
        <p>Tu remontes ainsi le fil, comme on remonte une ficelle pour trouver la pelote. Quand tu arrives à un moment calme, où rien n'a encore commencé, tu as trouvé ton <b>début</b> !</p>
        <div class="encadre defi">Remonte au moins 4 étapes. Bloqué ? Touche « 💡 Une autre question ».</div>
        <div data-quand="etape" class="cache"><p>✔ Une étape de plus ! Tu peux aussi corriger une étape : touche son texte et change-le.</p></div>`,
      entree(app) { if (!app.fil) app.exemple('dragon'); },
    },
    {
      titre: 'Relire dans l\'ordre',
      texte: `
        <p>Tu as construit ton histoire à l'envers. Maintenant, lis-la <b>à l'endroit</b>, du début jusqu'à la fin.</p>
        <button class="montre" data-action="lire">Montre-moi l'histoire dans l'ordre</button>
        <p>Pose-toi deux questions :</p>
        <ul>
          <li>Est-ce que chaque étape mène bien à la suivante ?</li>
          <li>Est-ce qu'un lecteur qui ne connaît pas la fin la trouvera <b>surprenante</b>, mais <b>logique</b> une fois arrivé ?</li>
        </ul>
        <p>Si une marche est trop haute entre deux étapes, ajoute une étape au milieu, ou change un texte.</p>
        <div data-quand="lu" class="cache encadre">C'est ça, la force de cette méthode : à la lecture, tout semble mener naturellement à la fin.</div>`,
      entree(app) { if (!app.fil) app.exemple('dragon'); },
      actions: { lire(app) { app.lireDansLOrdre(); } },
    },
    {
      chapitre: 'Les indices',
      titre: 'Préparer la fin avec des indices',
      texte: `
        <p>Si, à la fin, ton héros ouvre un coffre avec une clé dorée, le lecteur doit avoir <b>vu la clé avant</b>. Sinon il se dit : « D'où elle sort, celle-là ? C'est trop facile ! »</p>
        <p>L'auteur russe Anton Tchekhov donnait un conseil célèbre aux jeunes auteurs de théâtre : ${source('tchekhovConseil')} s'il y a un fusil accroché au mur au début de la pièce, il doit servir avant la fin ; sinon, il n'a rien à faire là. On appelle ça le <b>fusil de Tchekhov</b>, ou « ${mot('loi de conservation des détails', 'Conserver veut dire garder : on ne garde que les détails qui serviront.')} » : chaque détail qu'on remarque doit être utile à l'histoire. ${source('tchekhov')}</p>
        <p>Tchekhov le disait aussi ainsi : « C'est mal de faire des promesses qu'on n'a pas l'intention de tenir. » ${source('tchekhovPromesse')} Un détail montré, c'est une promesse faite au lecteur.</p>
        <button class="montre" data-action="verifier">Montre-moi la vérification du fil</button>
        <p>Le bouton « 🔍 Vérifier le fil » fait le chemin dans l'autre sens : il cherche si chaque élément important de ta fin apparaît plus tôt.</p>`,
      entree(app) { if (!app.fil) app.exemple('dragon'); },
      actions: { verifier(app) { app.verifier(); } },
    },
    {
      titre: 'Le coup de théâtre',
      texte: `
        <p>Un ${mot('coup de théâtre', 'Un changement soudain et inattendu dans l\'histoire.')} change soudain la direction de l'histoire. ${source('twist')} Quand il arrive tout à la fin, on parle de <b>fin surprise</b>. ${source('twistFin')}</p>
        <p>Un bon coup de théâtre est surprenant <b>et</b> juste : en relisant, on retrouve les indices qui étaient là depuis le début. Partir de la fin aide beaucoup, puisqu'on sait déjà ce qu'il faut cacher.</p>
        <p>Parfois, l'auteur ajoute exprès une <b>fausse piste</b> pour tromper le lecteur. On l'appelle un « ${mot('hareng rouge', 'Le nom anglais de la fausse piste (red herring) : un détail placé exprès pour faire croire une mauvaise chose.')} ». ${source('harengRouge')}</p>
        <button class="montre" data-action="tarte">Montre-moi une enquête avec indices et fausse piste</button>
        <div data-quand="exemple" class="cache encadre">Dans cette enquête, les 🔎 indices montrent le vrai coupable, et la 🐟 fausse piste accuse Max. Lis dans l'ordre : est-ce que tu aurais deviné ?</div>
        <p>Une ${mot('énigme', 'Une histoire où il faut trouver la réponse à un mystère : qui ? comment ? pourquoi ?')} se construit très bien ainsi : on choisit d'abord la solution (qui a fait quoi, comment), puis on remonte pour placer les indices.</p>`,
      entree(app) { if (!app.fil) app.exemple('tarte'); },
      actions: { tarte(app) { app.exemple('tarte'); } },
    },
    {
      chapitre: 'Et si ça change ?',
      titre: 'On a le droit de changer de fin',
      texte: `
        <p>Partir de la fin ne veut pas dire que la fin est gravée dans la pierre. En écrivant, tu peux trouver une <b>meilleure</b> fin. Alors change-la, et remonte à nouveau le fil pour voir ce qu'il faut réparer.</p>
        <p>L'écrivain américain Ernest Hemingway a beaucoup hésité sur la fin d'un de ses romans : il dit en avoir écrit <b>39 versions</b> avant d'être content ! ${source('hemingway')} Une édition de son livre parue en 2012 en montre même 47. ${source('hemingway47')}</p>
        ${libre('Ce sont des façons de faire, chaque écrivain a la sienne. Tu peux partir de la fin pour une histoire, du début pour une autre, ou mélanger : choisir une fin floue, et la préciser en route.')}
        <p>👉 Pour le contraire de cette méthode, ouvre <a href="livre.html?l=creer/methode-debut">Partir du début et déambuler</a>. Pour garder ton fil, touche « 📓 Ranger dans mon carnet ».</p>`,
      entree(app) { if (!app.fil) app.exemple('dragon'); },
    },
  ],
});
