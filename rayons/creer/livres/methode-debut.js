// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Partir du début et déambuler » : un point de départ (Et si… ?, un personnage, un lieu, une image),
// une première scène, puis « Et ensuite ? » avec le dé des surprises. Pièges, brouillon et réécriture.
import { el, auHasard, hasard } from '../../../commun/outils.js';
import { preparer, mot, source, libre } from '../methodes/commun.js';
import { lireTexte, arreterLecture, lectureDisponible } from '../lire.js';
import { ET_SI, PERSONNAGES, IMAGES, SURPRISES, ASTUCES, REECRITURE } from '../methodes/depart.js';
import { ranger } from '../methodes/carnet.js';

function monter(zone, livre) {
  const lu = livre.lire('histoire', null);
  const app = {
    mode: 'histoire',
    histoire: lu && Array.isArray(lu.scenes) ? lu : { depart: '', scenes: [] },
    etsi: auHasard(ET_SI),
    perso: { qui: '', veut: '', mais: '' },
    face: null, roule: false, astuce: -1,
    reecrit: [],
  };
  const depart = el('div', { class: 'em-depart' });
  const histoire = el('div', { class: 'em-histoire' });
  zone.append(depart, histoire);
  const garder = () => livre.garder('histoire', app.histoire);

  app.choisirDepart = (texte) => {
    app.histoire.depart = texte; garder(); app.dessiner();
    livre.signaler('depart', texte);
    const ok = ranger('idees', { texte });
    livre.dire(`Ton point de départ : « ${texte} »${ok ? ' (rangé aussi dans ton carnet 📓)' : ''}. Maintenant, écris ta première scène !`, 'bon');
  };
  app.ajouterScene = (surprise) => { app.histoire.scenes.push({ texte: '', surprise: surprise ? surprise.emoji : '' }); garder(); app.dessiner(); const z = histoire.querySelectorAll('textarea'); if (z.length) z[z.length - 1].focus({ preventScroll: true }); };
  app.lancerDe = async () => {
    if (app.roule) return null;
    app.roule = true;
    const jeton = app.jeton;
    for (let i = 0; i < 8; i++) { app.face = SURPRISES[hasard(SURPRISES.length)]; app.dessinerDe(); await new Promise((r) => setTimeout(r, 70)); }
    app.roule = false;
    if (app.jeton !== jeton) { app.face = null; app.dessinerDe(); return null; } // on a changé de page pendant que le dé roulait
    app.face = SURPRISES[hasard(SURPRISES.length)];
    app.ajouterScene(app.face);
    livre.signaler('de', app.face);
    return app.face;
  };
  app.toutLire = () => {
    const t = [app.histoire.depart, ...app.histoire.scenes.map((s) => s.texte)].filter(Boolean).join(' ');
    if (!t) { livre.dire('Écris d\'abord quelques phrases : il n\'y a encore rien à lire.', 'attention'); return; }
    if (!lectureDisponible() || !lireTexte(t)) livre.dire('Ce navigateur ne sait pas lire à voix haute (ou la lecture est coupée). Lis-le toi-même, tout haut !', 'attention');
    livre.signaler('lu');
  };

  /** Arrivée sur une page (methodes/commun.js) : le dé redevient 🎲 (sa dernière face ne déborde pas) */
  app.jeton = 0;
  app.nouvellePage = () => { app.jeton++; app.face = null; };

  app.dessinerDe = () => {
    const d = histoire.querySelector('.em-de');
    if (d) d.replaceChildren(el('span', { class: `em-face ${app.roule ? 'roule' : ''}` }, app.face ? app.face.emoji : '🎲'));
  };

  const dessinerDepart = () => {
    if (app.mode === 'etsi') {
      depart.replaceChildren(el('div', { class: 'em-carte em-etsi' },
        el('div', { class: 'em-etiquette' }, '❓ Et si… ?'),
        el('p', { class: 'em-grande-question' }, app.etsi),
        el('div', { class: 'em-boutons' },
          el('button', { onclick: () => { app.etsi = auHasard(ET_SI.filter((q) => q !== app.etsi)); dessinerDepart(); } }, '🔀 Une autre'),
          el('button', { class: 'principal', onclick: () => app.choisirDepart(app.etsi) }, '✔ Je prends celle-là')),
        (() => { const c = el('input', { type: 'text', class: 'em-champ', placeholder: 'Et si… (invente la tienne)', 'aria-label': 'Mon Et si' }); const b = el('button', { onclick: () => { if (c.value.trim()) app.choisirDepart(c.value.trim()); else c.focus(); } }, '✔ La mienne'); return el('div', { class: 'em-ligne' }, c, b); })()));
    } else if (app.mode === 'perso') {
      const champ = (cle, etiquette, aide) => {
        const c = el('input', { type: 'text', class: 'em-champ', value: app.perso[cle], placeholder: aide, 'aria-label': etiquette, 'data-cle': cle });
        c.addEventListener('input', () => { app.perso[cle] = c.value; });
        return el('label', {}, el('span', { class: 'em-etiquette' }, etiquette), el('div', { class: 'em-ligne' }, c,
          el('button', { class: 'petit', title: 'Une idée au hasard', 'aria-label': `Idée pour ${etiquette}`, onclick: () => { app.perso[cle] = auHasard(PERSONNAGES[cle]); dessinerDepart(); } }, '🎲')));
      };
      depart.replaceChildren(el('div', { class: 'em-carte' },
        champ('qui', '🧑 Qui ?', 'ex. un hérisson timide'), champ('veut', '❤️ Veut…', 'ex. voir la neige'), champ('mais', '🚧 Mais…', 'ex. il a peur du noir'),
        el('div', { class: 'em-boutons' }, el('button', { class: 'principal', onclick: () => {
          const { qui, veut, mais } = app.perso;
          if (!qui.trim() || !veut.trim()) { livre.dire('Il faut au moins <b>qui</b> et <b>ce qu\'il veut</b>.', 'attention'); return; }
          app.choisirDepart(`${qui.trim()[0].toUpperCase()}${qui.trim().slice(1)} veut ${veut.trim()}${mais.trim() ? `, mais ${mais.trim()}` : ''}.`);
          ranger('personnages', { nom: qui.trim(), veut: veut.trim(), obstacle: mais.trim() });
        } }, '✔ C\'est mon départ'))));
    } else if (app.mode === 'image') {
      depart.replaceChildren(el('div', { class: 'em-images' }, ...IMAGES.map((im) => el('button', { class: 'em-image', onclick: () => app.choisirDepart(`Une image : ${im.titre.toLowerCase()}.`), 'aria-label': im.titre, html: `${im.svg}<span>${im.titre}</span>` }))));
    } else if (app.mode === 'reecrire') {
      const fait = new Set(app.reecrit);
      const dernier = REECRITURE.outils.filter((o) => fait.has(o.id)).at(-1);
      depart.replaceChildren(el('div', { class: 'em-carte em-reecrire' },
        el('div', { class: 'em-etiquette' }, '📝 Premier jet'), el('p', { class: 'em-phrase' }, REECRITURE.depart),
        el('div', { class: 'em-etiquette' }, dernier ? `✨ Après « ${dernier.titre.replace(/^\S+ /, '')} »` : '✨ Réécrit : touche un outil'),
        el('p', { class: 'em-phrase reecrite' }, dernier ? dernier.texte : '…'),
        el('div', { class: 'em-outils' }, ...REECRITURE.outils.map((o) => el('button', { class: `em-outil ${fait.has(o.id) ? 'actif' : ''}`, onclick: () => app.reecrire(o.id) }, el('b', {}, o.titre), el('small', {}, o.aide)))),
        el('button', { class: 'petit', onclick: () => { app.reecrit = []; app.dessiner(); } }, '↺ Revenir au premier jet')));
    } else depart.replaceChildren();
  };
  app.reecrire = (id) => {
    const ordre = REECRITURE.outils.map((o) => o.id);
    const i = ordre.indexOf(id);
    app.reecrit = ordre.slice(0, i + 1); // chaque outil s'ajoute aux précédents
    app.dessiner();
    if (i === ordre.length - 1) { livre.reussir('reecriture'); livre.signaler('reecrit'); }
  };

  const dessinerHistoire = () => {
    if (app.mode === 'reecrire') { histoire.replaceChildren(); return; }
    const h = app.histoire;
    const scenes = h.scenes.map((s, i) => {
      const t = el('textarea', { class: 'em-champ', rows: 3, placeholder: i === 0 ? 'Où sommes-nous ? Qui est là ? Que se passe-t-il ?' : (SURPRISES.find((x) => x.emoji === s.surprise) || {}).aide || 'Et ensuite ?', 'aria-label': `Scène ${i + 1}` });
      t.value = s.texte;
      t.addEventListener('input', () => { s.texte = t.value; garder(); });
      const sur = SURPRISES.find((x) => x.emoji === s.surprise);
      return el('div', { class: 'em-scene-carte' },
        el('div', { class: 'em-etape-tete em-ligne' }, el('b', {}, `Scène ${i + 1}`), sur ? el('span', { class: 'em-badge indice' }, `${sur.emoji} ${sur.titre}`) : null,
          el('button', { class: 'petit', 'aria-label': `Enlever la scène ${i + 1}`, style: { marginLeft: 'auto' }, onclick: () => { h.scenes.splice(i, 1); garder(); app.dessiner(); } }, '✖')),
        t);
    });
    histoire.replaceChildren(
      el('div', { class: 'em-depart-choisi' }, h.depart ? el('span', {}, '🌱 Départ : ', el('b', {}, h.depart)) : el('span', { class: 'em-petit' }, '🌱 Pas encore de point de départ : choisis-en un (pages 2 à 4), ou commence directement.')),
      ...scenes,
      el('div', { class: 'em-boutons' },
        el('button', { class: 'principal', onclick: () => app.ajouterScene(null) }, h.scenes.length ? '✏️ Et ensuite ?' : '✏️ Écrire la première scène'),
        el('div', { class: 'em-de', 'aria-live': 'polite' }),
        el('button', { onclick: () => app.lancerDe() }, '🎲 Dé des surprises'),
        el('button', { onclick: () => { app.astuce = (app.astuce + 1) % ASTUCES.length; livre.dire(`💡 ${ASTUCES[app.astuce]}`); livre.signaler('astuce'); } }, '😵 Je suis bloqué'),
        el('button', { onclick: () => app.toutLire() }, '🔊 Lis mon histoire'),
        el('button', { onclick: () => { arreterLecture(); if (!h.depart && !h.scenes.length) return; app.histoire = { depart: '', scenes: [] }; garder(); app.dessiner(); } }, '🗑 Tout effacer')));
    app.dessinerDe();
  };

  app.dessiner = () => { zone.dataset.mode = app.mode; dessinerDepart(); dessinerHistoire(); };
  app.mettre = (mode) => { app.mode = mode; app.dessiner(); };
  app.dessiner();
  return app;
}

const page = (mode, extra) => ({ entree(app) { app.mettre(mode); }, ...extra });

export default preparer({
  titre: 'Partir du début et déambuler',
  sousTitre: 'écrire pour découvrir son histoire',
  monter,
  pages: [
    page('histoire', {
      chapitre: 'Commencer',
      titre: 'Écrire pour découvrir',
      texte: `
        <p>${mot('Déambuler', 'Se promener sans but précis, au gré de ses envies.')}, c'est se promener sans savoir exactement où l'on va. Certains écrivains écrivent comme ça : ils partent d'une petite idée et découvrent l'histoire <b>en l'écrivant</b>. Ce sont les « jardiniers » du livre <a href="livre.html?l=creer/methode-jardinier">Jardinier ou architecte ?</a></p>
        <p>Un professeur d'écriture américain, Donald Murray, voyait l'écriture comme un <b>voyage</b> : en écrivant et en réécrivant, on découvre des idées qu'on n'avait pas au départ. ${source('decouverte')}</p>
        <p>Dans ce livre, tu vas :</p>
        <ol><li>choisir un point de départ ;</li><li>écrire une première scène ;</li><li>demander « Et ensuite ? », encore et encore ;</li><li>relire, puis réécrire.</li></ol>
        ${libre('Ce sont des façons de faire, pas des règles. Chaque écrivain a la sienne : mélange-les ou invente la tienne.')}`,
    }),
    page('etsi', {
      chapitre: 'Le départ',
      titre: 'Une question « Et si… ? »',
      texte: `
        <p>Beaucoup d'histoires commencent par une question qui commence par <b>« Et si… ? »</b>. On prend le monde normal, et on change <b>une seule chose</b>.</p>
        <p>« Et si un dragon avait peur du noir ? » Tout de suite, des questions arrivent : comment fait-il la nuit ? Qui l'aide ? Que pensent les autres dragons ? Chaque réponse est un morceau d'histoire.</p>
        <button class="montre" data-action="autre">Montre-moi une autre question</button>
        <p>Choisis une question à droite, ou invente la tienne.</p>
        <div data-quand="depart" class="cache encadre">Ton point de départ est choisi. Il est écrit en haut de ton histoire, et rangé dans ton carnet.</div>`,
      actions: { autre(app) { app.etsi = auHasard(ET_SI.filter((q) => q !== app.etsi)); app.dessiner(); } },
    }),
    page('perso', {
      titre: 'Un personnage et ce qu\'il veut',
      texte: `
        <p>On peut aussi partir d'un <b>personnage</b>. Mais un personnage seul ne fait pas une histoire : il lui faut un <b>désir</b> (ce qu'il veut) et un <b>obstacle</b> (ce qui l'en empêche).</p>
        <p>« Un hérisson timide » : joli, mais il ne se passe rien. « Un hérisson timide <b>veut</b> chanter au grand concours, <b>mais</b> il a peur qu'on le regarde » : là, on a envie de savoir la suite !</p>
        <button class="montre" data-action="hasard">Montre-moi un personnage au hasard</button>
        <p>Pour aller plus loin, le livre <a href="livre.html?l=creer/histoire-heros">Le héros et ce qu'il veut</a> explique tout ça en détail.</p>`,
      actions: { hasard(app) { app.perso = { qui: auHasard(PERSONNAGES.qui), veut: auHasard(PERSONNAGES.veut), mais: auHasard(PERSONNAGES.mais) }; app.dessiner(); } },
    }),
    page('image', {
      titre: 'Un lieu ou une image',
      texte: `
        <p>Parfois, une histoire naît d'une <b>image</b> : un endroit étrange, un objet bizarre, une scène vue en passant. On se demande : qui habite là ? que s'est-il passé ? que va-t-il arriver ?</p>
        <p>Regarde les trois images à droite. Choisis celle qui te donne le plus de questions.</p>
        <div class="encadre defi">Avant d'écrire, dis tout haut (ou dans ta tête) trois questions que l'image te pose.</div>
        <p>Une image ou un lieu de ta vraie vie marche aussi : le grenier, un vieux pont, la cour de l'école…</p>`,
    }),
    page('histoire', {
      chapitre: 'Écrire',
      titre: 'La première scène',
      texte: `
        <p>Une ${mot('scène', 'Un moment de l\'histoire qui se passe à un endroit, à un moment, avec certains personnages. Comme une scène de film.')} est un moment de l'histoire. Pour la première, trois petites questions suffisent :</p>
        <ul><li>📍 <b>Où</b> sommes-nous ?</li><li>🧑 <b>Qui</b> est là ?</li><li>⚡ <b>Que se passe-t-il</b> ?</li></ul>
        <p>Touche « ✏️ Écrire la première scène » et écris. Ne cherche pas à faire parfait : c'est un <b>premier jet</b>. Tu as le droit de te tromper, de changer d'avis, d'écrire n'importe comment. On arrangera après.</p>
        <button class="montre" data-action="scene">Montre-moi où écrire</button>`,
      actions: { scene(app) { if (!app.histoire.scenes.length) app.ajouterScene(null); else app.dessiner(); } },
    }),
    page('histoire', {
      titre: '« Et ensuite ? » et le dé des surprises',
      texte: `
        <p>Voici tout le secret du jardinier : à la fin de chaque scène, se demander <b>« Et ensuite ? »</b>, et écrire la réponse.</p>
        <p>Si rien ne vient, lance le <b>dé des surprises</b> 🎲. Il choisit ce qui va arriver : un problème, quelqu'un qui arrive, un objet trouvé, un secret, un changement de lieu, un héros qui change d'avis. À toi d'inventer <b>comment</b>.</p>
        <button class="montre" data-action="de">Montre-moi le dé</button>
        <div data-quand="de" class="cache encadre">Le dé a parlé ! Une nouvelle scène t'attend en bas, avec une petite aide. Tu peux obéir au dé… ou pas : c'est toi l'écrivain.</div>
        <p>Les surprises, c'est la grande force du jardinier : si toi-même tu ne sais pas ce qui va arriver, ton lecteur non plus !</p>`,
      actions: { de(app) { app.lancerDe(); } },
    }),
    page('histoire', {
      titre: 'Les pièges du jardinier',
      texte: `
        <p>Partir sans plan a aussi ses <b>pièges</b>. Ce n'est pas grave : tous les jardiniers les connaissent.</p>
        <ul>
          <li>🌀 <b>L'histoire s'enlise</b> : il se passe des choses, mais elle n'avance plus vers rien.</li>
          <li>🏁 <b>On ne trouve pas la fin</b> : l'histoire pourrait continuer pour toujours.</li>
          <li>🧩 <b>Des morceaux ne vont pas ensemble</b> : un objet du début ne sert jamais, un personnage disparaît.</li>
        </ul>
        <p>Les astuces : touche « 😵 Je suis bloqué » pour en recevoir une. Et pour la fin, tu peux emprunter un outil d'architecte : choisis une fin, puis <a href="livre.html?l=creer/methode-fin">remonte le fil</a> pour la préparer.</p>
        <button class="montre" data-action="astuce">Montre-moi une astuce</button>`,
      actions: { astuce(app, livre) { app.astuce = (app.astuce + 1) % ASTUCES.length; livre.dire(`💡 ${ASTUCES[app.astuce]}`); } },
    }),
    page('histoire', {
      chapitre: 'Améliorer',
      titre: 'Le brouillon a le droit d\'être raté',
      texte: `
        <p>Un <b>brouillon</b>, c'est le ${mot('premier jet', 'La toute première version, écrite d\'un coup, sans s\'arrêter pour corriger.')} d'un travail, qu'on va ensuite annoter et améliorer. ${source('brouillon')}</p>
        <p>Les écrivains ne réussissent presque jamais leur texte du premier coup. Ernest Hemingway dit avoir écrit <b>39 versions</b> de la fin d'un de ses romans ! ${source('hemingway')}</p>
        <p>Un truc de grand écrivain : Gustave Flaubert lisait ses phrases <b>à voix haute</b>, très fort, dans ce qu'il appelait son « gueuloir ». Une phrase n'était bonne pour lui qu'après être passée par là. ${source('flaubert')}</p>
        <button class="montre" data-action="lire">Montre-moi : lis mon histoire à voix haute</button>
        <p>En écoutant, on entend ce qui accroche : une phrase trop longue, un mot répété, un passage ennuyeux.</p>`,
      actions: { lire(app) { app.toutLire(); } },
    }),
    page('reecrire', {
      titre: 'Réécrire',
      texte: `
        <p>Réécrire, ce n'est pas recopier au propre : c'est <b>améliorer</b>. À droite, une phrase de premier jet. Touche les outils dans l'ordre pour voir comment elle se transforme.</p>
        <ul>
          <li>👃 Les <b>sens</b> font entrer le lecteur dans la scène.</li>
          <li>🎯 Un verbe <b>précis</b> montre comment on fait les choses.</li>
          <li>🎬 <b>Montrer</b> plutôt que dire : le lecteur devine tout seul que le chat est content.</li>
          <li>✂️ <b>Couper</b> : parfois, une phrase plus courte va plus vite et plus fort.</li>
        </ul>
        <button class="montre" data-action="tout">Montre-moi toutes les étapes</button>
        <div data-quand="reecrit" class="cache encadre">Compare le premier jet et la dernière version. Même histoire, même chat, mais on y est vraiment ! Essaie maintenant ces outils sur ta propre histoire.</div>
        ${libre('Ces outils sont des idées, pas des obligations : parfois « il était content » est exactement ce qu\'il faut. Pour aller plus loin, le livre <a href="livre.html?l=creer/histoire-ameliorer">Rendre une histoire meilleure</a>.')}`,
      actions: { async tout(app) { for (const o of REECRITURE.outils) { app.reecrire(o.id); await new Promise((r) => setTimeout(r, 700)); } } },
    }),
  ],
});
