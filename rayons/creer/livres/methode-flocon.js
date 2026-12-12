// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La méthode du flocon » : un document qui grandit (une phrase → un paragraphe → les personnages →
// tout développer → les cartes de scènes), gardé sur l'appareil, imprimable, et envoyable dans l'atelier de BD.
import { el } from '../../../commun/outils.js';
import { preparer, mot, source, libre, imprimer } from '../methodes/commun.js';
import { floconSVG } from '../methodes/dessins.js';
import * as F from '../methodes/flocon.js';
import { ranger } from '../methodes/carnet.js';

const NOMS_PARTIES = { debut: 'Début', milieu: 'Milieu', fin: 'Fin' };

function monter(zone, livre) {
  const app = { d: F.normaliserFlocon(livre.lire('flocon', null)), etape: 'phrase' };
  const tete = el('div', { class: 'em-flocon-tete' });
  const onglets = el('div', { class: 'em-onglets' });
  const form = el('div', { class: 'em-formulaire' });
  const actions = el('div', { class: 'em-boutons' });
  zone.append(tete, onglets, form, actions);

  let avant = F.etapesFaites(app.d);
  const garder = () => {
    livre.garder('flocon', app.d);
    const n = F.etapesFaites(app.d);
    if (n !== avant) { avant = n; dessinerTete(); dessinerOnglets(); livre.signaler('grandit', n); if (n === F.ETAPES.length) livre.reussir('flocon'); }
  };
  const champ = (valeur, ecrire, attrs = {}) => {
    const t = el(attrs.ligne ? 'input' : 'textarea', { class: 'em-champ', ...(attrs.ligne ? { type: 'text' } : { rows: attrs.rows || 3 }), placeholder: attrs.placeholder || '', 'aria-label': attrs.label || attrs.placeholder || 'texte', 'data-champ': attrs.cle || '' });
    t.value = valeur;
    t.addEventListener('input', () => { ecrire(t.value); garder(); if (attrs.apres) attrs.apres(t.value); });
    return t;
  };

  const dessinerTete = () => {
    const n = F.etapesFaites(app.d);
    tete.replaceChildren(el('div', { html: floconSVG(Math.min(4, n === 0 ? 0 : n - 1)) }),
      el('div', {}, el('h3', { class: 'em-titre-app' }, '❄️ Mon flocon'),
        el('p', { class: 'em-note' }, n === 0 ? 'Le flocon commence par un simple triangle. Écris ta phrase pour le faire grandir.' : n < F.ETAPES.length ? `${n} étape${n > 1 ? 's' : ''} sur ${F.ETAPES.length} : le flocon grandit à chaque étape finie.` : 'Les 5 étapes sont finies : ton plan est prêt ! Tu peux l\'imprimer ou en faire une BD.')));
  };
  const dessinerOnglets = () => {
    onglets.replaceChildren(...F.ETAPES.map((e) => el('button', { class: `${app.etape === e.id ? 'actif' : ''} ${F.etapeFaite(app.d, e.id) ? 'fait' : ''}`, onclick: () => app.aller(e.id) }, `${e.icone} ${e.titre}`)));
  };

  const formulaires = {
    phrase() {
      const conseils = el('ul', { class: 'em-conseils' });
      const maj = (t) => conseils.replaceChildren(...F.conseilsPhrase(t).map((c) => el('li', { class: c.ok ? 'ok' : '' }, c.texte)));
      maj(app.d.phrase);
      return [el('label', { class: 'em-etiquette' }, 'Mon histoire en une phrase'), champ(app.d.phrase, (v) => { app.d.phrase = v; }, { rows: 2, placeholder: 'ex. Un hérisson timide veut chanter au grand concours.', cle: 'phrase', apres: maj }), conseils];
    },
    paragraphe() {
      return F.PHRASES_PARAGRAPHE.map((p, i) => el('label', {}, el('span', { class: 'em-etiquette' }, `${i + 1}. ${p.titre}`),
        champ(app.d.paragraphe[i], (v) => { app.d.paragraphe[i] = v; }, { rows: 2, placeholder: p.aide, cle: `paragraphe-${i}` })));
    },
    personnages() {
      const cartes = app.d.personnages.map((p, i) => el('div', { class: 'em-perso' },
        el('div', { class: 'em-perso-tete' }, el('b', {}, `Personnage ${i + 1}`), el('button', { class: 'petit', 'aria-label': `Enlever le personnage ${i + 1}`, onclick: () => { app.d.personnages.splice(i, 1); garder(); app.dessiner(); } }, '✖')),
        ...[['nom', '🧑 Qui est-ce ?', 'ex. un hérisson timide'], ['veut', '❤️ Que veut-il ?', 'ex. chanter devant tout le monde'], ['obstacle', '🚧 Qu\'est-ce qui le gêne ?', 'ex. il a peur qu\'on se moque'], ['change', '🦋 Comment change-t-il à la fin ?', 'ex. il ose']].map(([cle, etiq, aide]) =>
          el('label', {}, el('span', { class: 'em-etiquette' }, etiq), champ(p[cle], (v) => { p[cle] = v; }, { ligne: true, placeholder: aide, cle: `perso-${i}-${cle}` })))));
      return [...cartes, el('div', { class: 'em-boutons' },
        el('button', { class: 'principal', onclick: () => { app.d.personnages.push({ nom: '', veut: '', obstacle: '', change: '' }); garder(); app.dessiner(); } }, '+ Un personnage'),
        app.d.personnages.length ? el('button', { onclick: () => { let n = 0; for (const p of app.d.personnages) if (p.nom.trim() && ranger('personnages', { nom: p.nom, veut: p.veut, obstacle: p.obstacle })) n++; livre.dire(n ? `📓 ${n} personnage${n > 1 ? 's' : ''} rangé${n > 1 ? 's' : ''} dans ton carnet.` : '📓 Déjà dans ton carnet.', 'bon'); } }, '📓 Ranger dans mon carnet') : null)];
    },
    developpe() {
      return F.PHRASES_PARAGRAPHE.map((p, i) => el('div', { class: 'em-carte' },
        el('div', { class: 'em-etiquette' }, `${i + 1}. ${p.titre}`),
        el('p', { class: 'em-note' }, app.d.paragraphe[i] ? `Ta phrase : « ${app.d.paragraphe[i]} »` : '(écris d\'abord cette phrase à l\'étape 2)'),
        champ(app.d.developpe[i], (v) => { app.d.developpe[i] = v; }, { rows: 4, placeholder: 'Raconte ce morceau en plusieurs phrases : que se passe-t-il, dans quel ordre ?', cle: `developpe-${i}` })));
    },
    scenes() {
      const nouvelle = el('input', { type: 'text', class: 'em-champ', placeholder: 'Une nouvelle scène…', 'aria-label': 'Nouvelle scène' });
      const ajouter = () => { if (!nouvelle.value.trim()) { nouvelle.focus(); return; } F.ajouterScene(app.d, nouvelle.value.trim(), 'milieu'); garder(); app.dessiner(); };
      nouvelle.addEventListener('keydown', (e) => { if (e.key === 'Enter') ajouter(); });
      const colonne = (partie) => el('div', { class: 'em-colonne', 'data-partie': partie }, el('h4', {}, NOMS_PARTIES[partie]),
        ...app.d.scenes.filter((s) => s.partie === partie).map((s) => {
          const i = F.PARTIES.indexOf(partie);
          return el('div', { class: 'em-carte-scene' },
            champ(s.texte, (v) => { s.texte = v; }, { rows: 3, label: 'Scène' }),
            el('div', { class: 'em-fleches' },
              i > 0 ? el('button', { class: 'petit', title: `Vers ${NOMS_PARTIES[F.PARTIES[i - 1]]}`, 'aria-label': `Vers ${NOMS_PARTIES[F.PARTIES[i - 1]]}`, onclick: () => { F.deplacerScene(app.d, s.id, F.PARTIES[i - 1]); garder(); app.dessiner(); } }, '⬅') : null,
              el('button', { class: 'petit', title: 'Monter', 'aria-label': 'Monter', onclick: () => { F.bougerScene(app.d, s.id, -1); garder(); app.dessiner(); } }, '⬆'),
              el('button', { class: 'petit', title: 'Descendre', 'aria-label': 'Descendre', onclick: () => { F.bougerScene(app.d, s.id, 1); garder(); app.dessiner(); } }, '⬇'),
              i < 2 ? el('button', { class: 'petit', title: `Vers ${NOMS_PARTIES[F.PARTIES[i + 1]]}`, 'aria-label': `Vers ${NOMS_PARTIES[F.PARTIES[i + 1]]}`, onclick: () => { F.deplacerScene(app.d, s.id, F.PARTIES[i + 1]); garder(); app.dessiner(); } }, '➡') : null,
              el('button', { class: 'petit', title: 'Enlever', 'aria-label': 'Enlever la scène', onclick: () => { F.retirerScene(app.d, s.id); garder(); app.dessiner(); } }, '✖')));
        }));
      return [el('div', { class: 'em-ligne' }, nouvelle, el('button', { class: 'principal', onclick: ajouter }, '+ Ajouter')),
        el('div', { class: 'em-boutons' }, el('button', { onclick: () => { const n = F.scenesDepuisParagraphe(app.d); garder(); app.dessiner(); livre.dire(n ? `${n} cartes créées à partir de ton paragraphe. Coupe-les, change-les, ajoutes-en !` : 'Écris d\'abord ton paragraphe (étape 2), ou ces cartes existent déjà.', n ? 'bon' : 'attention'); } }, '✨ Des cartes depuis mon paragraphe')),
        el('div', { class: 'em-colonnes' }, ...F.PARTIES.map(colonne))];
    },
  };

  app.dessiner = () => { dessinerTete(); dessinerOnglets(); form.replaceChildren(...formulaires[app.etape]()); };
  app.aller = (etape) => { app.etape = etape; app.dessiner(); };
  app.exemple = () => { app.d = F.floconExemple(); avant = -1; garder(); app.dessiner(); };
  app.envoyerBD = async () => {
    try {
      const B = await import('../methodes/bd-squelette.js');
      const doc = B.squeletteBD(app.d, F.scenesTriees);
      if (!F.scenesTriees(app.d).length) { livre.dire('Ajoute d\'abord des cartes de scènes (étape 5) : chacune deviendra une case.', 'attention'); return null; }
      const adresse = await B.adresseAtelier(doc);
      app.derniereAdresse = adresse;
      if (!app.pasDeNavigation) location.href = adresse;
      return adresse;
    } catch (e) {
      livre.dire('L\'atelier de BD n\'est pas encore disponible ici.', 'attention');
      return null;
    }
  };
  actions.append(
    el('button', { onclick: () => imprimer('Mon flocon', F.enTexte(app.d)) }, '🖨️ Imprimer'),
    el('button', { onclick: () => app.envoyerBD() }, '🎨 En faire une BD (Atelier BD)'),
    el('button', { onclick: () => app.exemple() }, '👀 Voir un exemple'),
    el('button', { onclick: () => { app.d = F.nouveauFlocon(); avant = -1; garder(); app.dessiner(); } }, '🗑 Tout effacer'));
  app.dessiner();
  return app;
}

const etape = (id, extra) => ({ entree(app) { app.aller(id); }, ...extra });

export default preparer({
  titre: 'La méthode du flocon',
  sousTitre: 'une phrase qui grandit jusqu\'à devenir un plan',
  monter,
  pages: [
    etape('phrase', {
      chapitre: 'L\'idée',
      titre: 'Un flocon qui grandit',
      texte: `
        <p>Randy Ingermanson est un écrivain américain qui a d'abord été ${mot('architecte de logiciels', 'Quelqu\'un qui prépare le plan d\'un gros programme d\'ordinateur avant qu\'on l\'écrive.')} : il préparait le plan de gros programmes d'ordinateur. ${source('floconArchitecte')} Il a eu l'idée d'écrire ses romans de la même façon, et il appelle ça la <b>méthode du flocon</b>.</p>
        <p>Pourquoi un flocon ? À cause d'une figure de mathématiques, le ${mot('flocon de Koch', 'Une figure qu\'on obtient en partant d\'un triangle, puis en ajoutant une petite pointe au milieu de chaque côté, encore et encore.')}. ${source('floconFractale')} On part d'un simple triangle. Sur chaque côté, on ajoute une pointe. Puis sur chaque nouveau côté, une pointe plus petite… Et le triangle devient un flocon plein de détails.</p>
        <button class="montre" data-action="grandir">Montre-moi le flocon qui grandit</button>
        <p>Pour une histoire, c'est pareil : on part d'une idée toute simple, et à chaque étape on ajoute des détails.</p>`,
      actions: { async grandir(app, livre) { const z = app.tete || document.querySelector('.em-flocon-tete > div'); for (let i = 0; i <= 4; i++) { if (z) z.innerHTML = floconSVG(i); await new Promise((r) => setTimeout(r, 500)); } livre.dire('Un triangle, puis 4 niveaux de pointes : de la même façon, ton histoire va grandir en 5 étapes.'); setTimeout(() => app.dessiner(), 1200); } },
    }),
    etape('phrase', {
      titre: 'Les 5 étapes (en version simple)',
      texte: `
        <p>La vraie méthode d'Ingermanson a 10 étapes, pensées pour de gros romans. Voici une version simplifiée, en 5 étapes :</p>
        <ol>
          <li>1️⃣ toute l'histoire en <b>une phrase</b> ;</li>
          <li>2️⃣ cette phrase devient <b>un paragraphe</b> de 5 phrases ;</li>
          <li>3️⃣ les <b>personnages</b> : ce qu'ils veulent, ce qui les gêne ;</li>
          <li>4️⃣ chaque phrase du paragraphe devient <b>un paragraphe</b> ;</li>
          <li>5️⃣ la liste des <b>scènes</b>, rangées en début, milieu et fin.</li>
        </ol>
        <p>Tout ce que tu écris est gardé sur cet appareil. Tu peux t'arrêter et revenir plus tard.</p>
        <button class="montre" data-action="exemple">Montre-moi un flocon déjà rempli</button>
        <p class="em-petit">L'exemple remplace ton flocon. Touche « 🗑 Tout effacer » pour repartir de zéro.</p>`,
      actions: { exemple(app) { app.exemple(); } },
    }),
    etape('phrase', {
      chapitre: 'Les étapes',
      titre: '1️⃣ Une phrase',
      texte: `
        <p>Résume toute ton histoire en <b>une seule phrase</b>. C'est le triangle de départ.</p>
        <p>Les conseils d'Ingermanson : plus c'est court, mieux c'est, essaie de faire <b>moins de 15 mots</b>, et <b>pas de prénom</b> ! ${source('floconPhrase')} Au lieu de « Lou veut… », écris « une petite inventrice veut… » : on comprend tout de suite qui c'est.</p>
        <p>Une bonne phrase dit <b>qui</b>, ce qu'il <b>veut</b>, et souvent ce qui est <b>difficile</b>.</p>
        <div class="encadre defi">Écris ta phrase à droite : les deux conseils se cochent tout seuls.</div>
        <div data-quand="grandit" class="cache"><p>❄️ Ton flocon a grandi !</p></div>`,
    }),
    etape('paragraphe', {
      titre: '2️⃣ Un paragraphe',
      texte: `
        <p>Maintenant, fais grandir ta phrase en un <b>paragraphe</b> qui raconte la situation de départ, les grands problèmes et la fin. ${source('floconParagraphe')}</p>
        <p>Ingermanson aime construire ses histoires avec « trois catastrophes et une fin ». ${source('floconTrois')} Ça donne 5 phrases : le début, trois problèmes de plus en plus graves, et la fin.</p>
        <p>Mais il ajoute : « Je ne sais pas si c'est la structure idéale, c'est juste mon goût personnel. » ${source('floconGout')} Tu peux donc faire 2 problèmes, ou 4 : c'est ton histoire.</p>`,
    }),
    etape('personnages', {
      titre: '3️⃣ Les personnages',
      texte: `
        <p>Le paragraphe donne une vue d'ensemble de l'histoire. Ingermanson fait ensuite la même chose pour <b>chaque personnage</b>. ${source('floconPersonnages')}</p>
        <p>Pour chacun, quatre questions :</p>
        <ul><li>🧑 Qui est-ce ?</li><li>❤️ Que veut-il ?</li><li>🚧 Qu'est-ce qui l'en empêche ?</li><li>🦋 Comment change-t-il à la fin ?</li></ul>
        <p>Pense aussi au personnage qui s'oppose au héros : il veut quelque chose, lui aussi ! Le livre <a href="livre.html?l=creer/histoire-obstacle">Le problème et le méchant</a> en parle.</p>`,
    }),
    etape('developpe', {
      titre: '4️⃣ Tout développer',
      texte: `
        <p>Reprends chaque phrase de ton paragraphe, et fais-en <b>un paragraphe entier</b>. C'est le flocon qui se couvre de petites pointes.</p>
        <p>Pour chaque morceau, demande-toi : que se passe-t-il exactement ? Dans quel ordre ? Qui est là ? Comment se sent le héros ?</p>
        <p>À droite, ta phrase de l'étape 2 est rappelée au-dessus de chaque case.</p>`,
    }),
    etape('scenes', {
      titre: '5️⃣ Les cartes de scènes',
      texte: `
        <p>Dernière étape : faire la liste de toutes les <b>scènes</b> dont l'histoire aura besoin. ${source('floconScenes')}</p>
        <p>Chaque scène est une carte. Range-les en trois colonnes : <b>début</b>, <b>milieu</b>, <b>fin</b>. Les flèches ⬅ ➡ changent de colonne, ⬆ ⬇ changent l'ordre.</p>
        <button class="montre" data-action="cartes">Montre-moi des cartes faites depuis mon paragraphe</button>
        <p>Comme des cartes à jouer, on peut les déplacer, en ajouter, en retirer, jusqu'à ce que l'ordre te plaise.</p>
        <div data-quand="grandit" class="cache encadre">❄️ Ton flocon est complet !</div>`,
      actions: { cartes(app, livre) { const n = F.scenesDepuisParagraphe(app.d); livre.garder('flocon', app.d); app.dessiner(); if (!n && !app.d.scenes.length) livre.dire('Écris d\'abord ton paragraphe (étape 2).', 'attention'); } },
    }),
    etape('scenes', {
      chapitre: 'Et après ?',
      titre: 'Écrire pour de vrai',
      texte: `
        <p>Ton plan est prêt. Ingermanson dit qu'alors, il n'y a plus qu'à s'asseoir et écrire le premier jet du roman. ${source('floconEcrire')}</p>
        <p>Avec ton flocon, tu peux :</p>
        <ul>
          <li>🖨️ l'<b>imprimer</b>, pour l'avoir à côté de toi en écrivant ;</li>
          <li>🎨 en faire une <b>BD</b> : chaque carte de scène devient une case dans l'atelier, avec un petit texte pour te rappeler ce qu'il faut dessiner ;</li>
          <li>📓 ranger tes personnages dans <a href="livre.html?l=creer/methode-melanger">ton carnet d'écrivain</a>.</li>
        </ul>
        ${libre('Un plan n\'est pas une prison ! Si en écrivant tu as une meilleure idée, suis-la, et change ton flocon. C\'est la méthode d\'un écrivain : prends ce qui t\'aide, laisse le reste.')}`,
    }),
  ],
});
