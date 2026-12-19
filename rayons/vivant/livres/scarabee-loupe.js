// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le scarabée à la loupe » : un schéma interactif d'un scarabée (vue de dessus), ses parties, ses ailes repliées.
import { el } from '../../../commun/outils.js';
import { F, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { masquer, attend } from '../insectes/hypotheses-ins.js';

// Les parties du schéma : nom, mot savant, explication (avec sa source)
const PARTIES = {
  tete: { nom: 'La tête', savant: 'caput', texte: () => `Elle porte les yeux, les antennes et la bouche. Chez le scarabée, elle est petite et rentre un peu sous le pronotum.` },
  yeux: { nom: 'Les yeux composés', savant: 'yeux composés', texte: () => `Chaque œil est fait de centaines de petits yeux collés, comme une mosaïque. Tous les insectes en ont ${src('yeuxComposes')}.` },
  antennes: { nom: 'Les antennes à lamelles', savant: 'antennes lamellées', texte: () => `Les antennes servent surtout à <b>sentir</b> : odeurs, mouvements, produits chimiques ${src('antennesOdeur')}. Chez les scarabéidés, le bout est fait de petites plaques, les <b>lamelles</b>, serrées en boule ; pour suivre une odeur, le scarabée les ouvre en éventail ${src('lamellesOdeur')}. Le hanneton mâle en a ${F.lamellesHanneton.v[0]}, la femelle seulement ${F.lamellesHanneton.v[1]} ${src('lamellesHanneton')}. Une antenne de coléoptère a en général ${n('antennesSegments', 0)} morceaux ou moins ${src('antennesSegments')}.` },
  mandibules: { nom: 'Les mandibules', savant: 'mandibulae', texte: () => `Les deux « pinces » de la bouche, pour couper et broyer. Presque tous les coléoptères ont des mandibules qui s'ouvrent et se ferment <b>de côté</b>, pas de haut en bas comme notre mâchoire ${src('mandibulesHorizontales')}. Chez le lucane mâle, elles sont énormes.` },
  pronotum: { nom: 'Le pronotum', savant: 'pronotum', texte: () => `La grande plaque dure derrière la tête. Attention, piège ! Vu de dessus, le scarabée semble fait de 3 morceaux, mais le pronotum n'est que l'<b>avant du thorax</b> : l'arrière du thorax est caché sous les ailes ${src('pronotum')}.` },
  ecusson: { nom: 'L\'écusson', savant: 'scutellum', texte: () => `Le petit triangle entre le haut des deux élytres ${src('ecusson')}. Sa forme aide à reconnaître certaines espèces.` },
  elytres: { nom: 'Les élytres', savant: 'elytra (au singulier : elytron)', texte: () => `Les deux ailes de devant, devenues des étuis durs ${src('elytres')}. Elles se rejoignent en ligne droite au milieu du dos. Elles ne servent pas à battre l'air : elles protègent les vraies ailes, repliées dessous. Le nom « coléoptère » veut dire « ailes en étui ».` },
  ailes: { nom: 'Les ailes membraneuses', savant: 'ailes postérieures', texte: () => `Les vraies ailes pour voler, fines comme du papier, avec des <b>nervures</b> (des petits tubes qui les rigidifient). Elles sont plus longues que les élytres : au repos, elles sont <b>pliées</b> le long des nervures et rangées dessous ${src('ailesPliees')}. Le scarabée les déplie juste avant de s'envoler ${src('elytresVol')}.` },
  abdomen: { nom: 'L\'abdomen', savant: 'abdomen', texte: () => `L'arrière du corps, fait d'anneaux. Chaque anneau a un petit trou pour respirer, un <b>stigmate</b> ${src('stigmates')} : l'air entre par là dans des tubes, les trachées (le livre « Pourquoi pas de scarabée géant ? » en parle).` },
  pattes: { nom: 'Les pattes', savant: 'fémur, tibia, tarse', texte: () => `Six pattes, accrochées au thorax. Chacune a une cuisse (le <b>fémur</b>), une jambe (le <b>tibia</b>), souvent dentée chez les scarabées qui creusent, et un pied en petits morceaux, le <b>tarse</b>.` },
  tarses: { nom: 'Les tarses et les griffes', savant: 'tarsi, ongles', texte: () => `Le bout de la patte est fait de ${n('tarses', 0)} petits morceaux, les tarses ${src('tarses')}, avec en général une paire de <b>griffes</b> au bout ${src('griffes')}. Les spécialistes comptent ces morceaux pour reconnaître les familles ${src('identification')}.` },
};

/** Dessine le schéma. Renvoie {svg, ouvrir(bool), eventail(bool), choisir(nom)} */
function schema(surClic) {
  const S = svg('svg', { class: 'schema-scarabee', viewBox: '0 0 400 540', role: 'img', 'aria-label': 'schéma d\'un scarabée vu de dessus' });
  const brun = '#6b4318', fonce = '#3b240c', elytre = '#8a5a22';
  const partie = (nom, ...enfants) => svg('g', { class: 'partie', 'data-partie': nom, onclick: () => surClic(nom) }, ...enfants);
  // pattes (une moitié, puis la symétrie)
  const patte = (x0, y0, pts, cote) => {
    const g = svg('g', { transform: cote < 0 ? 'translate(400,0) scale(-1,1)' : '' });
    const [a, b, c] = pts;
    g.append(svg('path', { d: `M${x0},${y0} L${a[0]},${a[1]} L${b[0]},${b[1]}`, stroke: fonce, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }));
    // tarses : 5 petits segments + griffes
    const dx = (c[0] - b[0]) / 5, dy = (c[1] - b[1]) / 5;
    const t = svg('g', { class: 'partie', 'data-partie': 'tarses', onclick: (e) => { e.stopPropagation(); surClic('tarses'); } });
    for (let i = 0; i < 5; i++) t.append(svg('ellipse', { cx: b[0] + dx * (i + 0.5), cy: b[1] + dy * (i + 0.5), rx: 4.2, ry: 3.2, fill: fonce }));
    t.append(svg('path', { d: `M${c[0]},${c[1]} l${dx * 0.6 + 4},${dy * 0.6 - 4} M${c[0]},${c[1]} l${dx * 0.6 - 4},${dy * 0.6 + 4}`, stroke: fonce, 'stroke-width': 2, fill: 'none' }));
    g.append(t);
    return g;
  };
  const gPattes = partie('pattes');
  for (const cote of [1, -1]) {
    gPattes.append(patte(150, 165, [[95, 150], [70, 110], [60, 70]], cote));
    gPattes.append(patte(150, 230, [[90, 245], [60, 290], [40, 325]], cote));
    gPattes.append(patte(160, 290, [[100, 335], [80, 400], [70, 450]], cote));
  }
  // ailes membraneuses (cachées au repos)
  const aile = (cote) => svg('g', { class: 'aile', transform: cote < 0 ? 'translate(400,0) scale(-1,1)' : '' },
    svg('path', { d: 'M185,205 C120,160 30,170 4,215 C10,300 90,350 178,300 Z', fill: 'rgba(190,215,240,.9)', stroke: '#4a6a90', 'stroke-width': 2 }),
    svg('path', { d: 'M185,208 L12,212 M182,222 L30,290 M180,245 L110,330', stroke: '#5a4a30', 'stroke-width': 2.5, fill: 'none' }));
  const gAiles = partie('ailes', aile(1), aile(-1));
  gAiles.style.transformOrigin = '200px 205px'; gAiles.style.transition = 'transform .9s ease, opacity .9s';
  // abdomen (visible quand les élytres s'ouvrent)
  const gAbdo = partie('abdomen', svg('ellipse', { cx: 200, cy: 330, rx: 62, ry: 110, fill: '#a8783a', stroke: fonce, 'stroke-width': 2 }),
    ...[260, 295, 330, 365, 400].map((y) => svg('path', { d: `M${200 - 58 + Math.abs(330 - y) / 4},${y} Q200,${y + 10} ${200 + 58 - Math.abs(330 - y) / 4},${y}`, stroke: fonce, 'stroke-width': 1.5, fill: 'none' })),
    ...[260, 295, 330, 365].map((y) => svg('circle', { cx: 146 + Math.abs(330 - y) / 5, cy: y + 15, r: 3, fill: fonce })));
  // élytres
  const elytreG = (cote) => {
    const g = svg('g', { class: 'elytre' },
      svg('path', { d: 'M199,198 L140,196 C118,215 120,330 135,390 C150,430 180,445 199,440 Z', fill: elytre, stroke: fonce, 'stroke-width': 2.5 }),
      svg('path', { d: 'M180,215 L178,420 M160,215 L158,395', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 2, fill: 'none' }));
    const h = svg('g', { transform: cote < 0 ? 'translate(400,0) scale(-1,1)' : '' }, g);
    g.style.transformOrigin = '145px 200px'; g.style.transition = 'transform .9s ease';
    return h;
  };
  const gElytres = partie('elytres', elytreG(1), elytreG(-1));
  const gEcusson = partie('ecusson', svg('path', { d: 'M184,196 L216,196 L200,226 Z', fill: '#7a4a18', stroke: fonce, 'stroke-width': 2 }));
  const gPronotum = partie('pronotum', svg('path', { d: 'M150,132 C175,124 225,124 250,132 C268,150 268,185 255,198 L145,198 C132,185 132,150 150,132 Z', fill: brun, stroke: fonce, 'stroke-width': 2.5 }));
  const gTete = partie('tete', svg('path', { d: 'M168,134 C160,110 172,88 200,86 C228,88 240,110 232,134 Z', fill: '#5a3812', stroke: fonce, 'stroke-width': 2.5 }));
  const gYeux = partie('yeux', svg('ellipse', { cx: 170, cy: 116, rx: 8, ry: 10, fill: '#1a1208' }), svg('ellipse', { cx: 230, cy: 116, rx: 8, ry: 10, fill: '#1a1208' }));
  const gMandibules = partie('mandibules',
    svg('path', { d: 'M188,90 C180,74 186,62 196,58 C192,68 194,78 199,88 Z', fill: fonce }),
    svg('path', { d: 'M212,90 C220,74 214,62 204,58 C208,68 206,78 201,88 Z', fill: fonce }));
  // antennes : tige + lamelles (fermées en boule ou ouvertes en éventail)
  const lamelles = [];
  const antenne = (cote) => {
    const g = svg('g', { transform: cote < 0 ? 'translate(400,0) scale(-1,1)' : '' },
      svg('path', { d: 'M176,98 C160,88 150,78 140,66', stroke: fonce, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }));
    for (let i = 0; i < 7; i++) {
      const l = svg('ellipse', { cx: 132, cy: 52, rx: 4, ry: 15, fill: '#4a2e0e', stroke: '#2a1806', 'stroke-width': 1 });
      l.dataset.i = i; l.style.transformOrigin = '138px 64px'; l.style.transition = 'transform .6s ease';
      lamelles.push(l); g.append(l);
    }
    return g;
  };
  const gAntennes = partie('antennes', antenne(1), antenne(-1));
  // étiquettes
  const gEtiq = svg('g', { class: 'etiquettes' });
  const etiq = (x, y, tx, ty, t, ancre = 'start') => gEtiq.append(svg('line', { class: 'trait-etiq', x1: x, y1: y, x2: tx, y2: ty }), svg('text', { class: 'etiq', x: tx + (ancre === 'end' ? -3 : 3), y: ty + 4, 'text-anchor': ancre, texte: t }));
  etiq(132, 45, 60, 22, 'antenne (lamelles)', 'start');
  etiq(204, 62, 280, 30, 'mandibules');
  etiq(230, 116, 300, 92, 'œil composé');
  etiq(218, 100, 330, 120, 'tête');
  etiq(250, 160, 330, 168, 'pronotum');
  etiq(206, 210, 300, 222, 'écusson');
  etiq(240, 330, 330, 470, 'élytre');
  etiq(340, 300, 340, 520, 'tarses + griffes', 'end');
  etiq(80, 400, 10, 500, 'patte');
  S.append(svg('text', { x: 6, y: 536, class: 'etiq', texte: 'schéma (pas à l\'échelle)' }));
  S.append(gPattes, gAiles, gAbdo, gElytres, gEcusson, gPronotum, gTete, gYeux, gMandibules, gAntennes, gEtiq);
  const choisir = (nom) => { for (const g of S.querySelectorAll('.partie')) g.classList.toggle('choisie', g.dataset.partie === nom); };
  const ouvrir = (oui) => {
    for (const g of S.querySelectorAll('.elytre')) g.style.transform = oui ? 'rotate(38deg) translate(-6px,-4px)' : '';
    gAiles.style.transform = oui ? 'scale(1)' : 'scale(.15,.35)';
    gAiles.style.opacity = oui ? '1' : '0';
    gEtiq.style.opacity = oui ? '0' : '1';
  };
  const eventail = (oui) => lamelles.forEach((l) => { const i = Number(l.dataset.i); l.style.transform = oui ? `rotate(${(i - 3) * 16}deg)` : `rotate(${(i - 3) * 2}deg)`; });
  ouvrir(false); eventail(false);
  return { S, ouvrir, eventail, choisir };
}

function monter(zone) {
  const app = appliSimple(zone);
  app.fiche = el('div', { class: 'fiche-partie' });
  app.reinit = (livre) => {
    app.vider(); app.titre('Le scarabée à la loupe <span class="schema-ins">schéma</span>');
    app.sch = schema((nom) => montrerPartie(app, livre, nom));
    app.ouvert = false; app.ev = false; app.attente = null;
    app.fiche.innerHTML = 'Touche une partie du scarabée pour savoir comment elle s\'appelle.';
    app.corps.append(el('div', { class: 'duo-ins duo-loupe' }, app.sch.S, el('div', {}, app.fiche, el('div', { class: 'rangee', style: { marginTop: '.5em' } },
      app.boutonOuvrir = el('button', { onclick: () => { app.ouvert = !app.ouvert; app.sch.ouvrir(app.ouvert); livre.signaler(app.ouvert ? 'ouvert' : 'ferme'); } }, '🪲 Ouvrir / fermer les élytres'),
      el('button', { onclick: () => { app.ev = !app.ev; app.sch.eventail(app.ev); livre.signaler('eventail'); } }, '🌬️ Ouvrir les lamelles')),
    app.photos = el('div', { class: 'galerie-ins', style: { marginTop: '.5em' } }))));
  };
  return app;
}

/** Hypothèse d'abord : ces parties du schéma (et le bouton des élytres) attendent le verrou de l'hypothèse h */
function attendre(app, h, parties, bouton = false) {
  app.attente = { h, parties };
  if (bouton) app.attente.bouton = true;
  if (bouton && attend(h)) masquer(app.boutonOuvrir, true);
}
function libererAttente(app) { if (app.attente && app.attente.bouton) masquer(app.boutonOuvrir, false); }

function montrerPartie(app, livre, nom) {
  const p = PARTIES[nom];
  app.sch.choisir(nom);
  if (app.attente && attend(app.attente.h) && app.attente.parties.includes(nom)) {
    app.fiche.innerHTML = `<b class="nom">${p.nom}</b><p>🔬 Cette partie répond à la question de la page : fais d'abord ton hypothèse (dans le texte), puis touche-la à nouveau.</p>`;
    return;
  }
  app.fiche.innerHTML = `<b class="nom">${p.nom}</b> <span class="etiquette">(mot savant : ${p.savant})</span><p>${p.texte()}</p>`;
  livre.signaler('partie', nom);
  const vues = new Set(livre.lire('vues', [])); vues.add(nom); livre.garder('vues', [...vues]);
  if (vues.size >= Object.keys(PARTIES).length) livre.reussir('toutes-les-parties');
}

function photos(app, liste) { app.photos.replaceChildren(...liste.map(([p, l]) => photo(p, l, { classe: 'petite' }))); }

export default {
  titre: 'Le scarabée à la loupe',
  sousTitre: 'les parties d\'un coléoptère et leurs vrais noms',
  monter,
  pages: [
    {
      chapitre: 'Regarder', titre: 'Un scarabée vu de dessus',
      texte: `<p>À droite, un <b>schéma</b> de scarabée : c'est un dessin simplifié pour montrer les parties, pas la photo d'une vraie espèce.</p>
        <p>Touche chaque partie : son nom s'affiche, avec le <b>mot savant</b> qu'utilisent les entomologistes (les <span class="mot" data-def="Les scientifiques qui étudient les insectes. Du grec « entomon », insecte.">entomologistes</span>).</p>
        <p>Comme tous les insectes, le scarabée a un corps en <b>trois parties</b> : la tête, le thorax et l'abdomen ${src('yeuxComposes')}. Mais vu de dessus, c'est trompeur…</p>
        <div data-hypothese="pronotum"></div>
        <div data-quand="hypothese-pronotum" class="cache"><button class="montre" data-action="pronotum">Montre-moi le piège du pronotum</button></div>
        <div data-quand="partie" class="cache"><p>Essaie de trouver les <b>11 parties</b> ! Les tarses sont tout au bout des pattes.</p></div>`,
      entree(app, livre) {
        app.reinit(livre); photos(app, [['hanneton', 'Un hanneton (scarabéidé)'], ['cetoine', 'Une cétoine dorée']]);
        const h = placerHypothese(livre, {
          id: 'pronotum', question: 'Vu de dessus, on voit trois morceaux : la tête, une grande plaque (le <b>pronotum</b>), puis les élytres. Le pronotum, c\'est…',
          rappel: ['Corps d\'un insecte = tête + thorax + abdomen.', 'Les 6 pattes sont accrochées au thorax. Regarde où sont accrochées les pattes du milieu et de derrière sur le schéma.'],
          choix: [{ v: 'thorax', t: 'tout le thorax', icone: '🛡️' }, { v: 'avant', t: 'seulement l\'avant du thorax', icone: '✂️' }, { v: 'abdomen', t: 'le début de l\'abdomen', icone: '🐛' }],
          pourquoi: [
            { v: 'trois', t: 'Trois morceaux visibles = les trois parties du corps', retour: 'C\'est exactement le piège ! Les trois morceaux qu\'on voit de dessus ne sont pas les trois parties du corps.' },
            { v: 'pattes', t: 'Les pattes de derrière sont accrochées plus loin, sous les élytres', juste: true },
          ],
          reponse: 'avant', motResultat: 'Ce que disent les entomologistes',
          reveler: () => montrerPartie(app, livre, 'pronotum'),
        });
        attendre(app, h, ['pronotum']);
      },
      actions: { pronotum(app, livre) { montrerPartie(app, livre, 'pronotum'); } },
    },
    {
      chapitre: 'Regarder', titre: 'Les antennes en éventail',
      texte: `<p>Les antennes des scarabéidés sont spéciales : leur bout est fait de petites plaques, les <b><span class="mot" data-def="Petites lames plates, comme les pages d'un livre. Du latin « lamella », petite lame.">lamelles</span></b>.</p>
        <p>Au repos, elles sont serrées en une petite boule. Quand le scarabée suit une odeur, il les écarte <b>en éventail</b>, comme les feuilles d'un livre ${src('lamellesOdeur')} : plus de surface pour attraper les odeurs.</p>
        <button class="montre" data-action="eventail">Montre-moi les lamelles qui s'ouvrent</button>
        <p>Sur la photo du hanneton, regarde ses antennes : on voit bien l'éventail. Le mâle a ${F.lamellesHanneton.v[0]} lamelles, la femelle ${F.lamellesHanneton.v[1]} ${src('lamellesHanneton')}.</p>`,
      entree(app, livre) { app.reinit(livre); photos(app, [['hanneton', 'Hanneton : antennes en éventail']]); },
      actions: { eventail(app, livre) { app.ev = true; app.sch.eventail(true); montrerPartie(app, livre, 'antennes'); } },
    },
    {
      chapitre: 'Regarder', titre: 'Les mandibules',
      texte: `<p>La bouche du scarabée a deux <b>mandibules</b> : des pinces dures pour couper et broyer.</p>
        <p>Chez presque tous les coléoptères, elles se ferment <b>de côté</b>, comme des ciseaux à plat ${src('mandibulesHorizontales')}.</p>
        <p>Chez le <b>lucane cerf-volant</b>, les mandibules du mâle sont immenses et ressemblent à des bois de cerf ${src('mandibulesCerf')} : les mâles s'en servent pour se battre.</p>
        <button class="montre" data-action="mandibules">Montre-moi les mandibules</button>`,
      entree(app, livre) { app.reinit(livre); photos(app, [['lucane', 'Lucane cerf-volant mâle']]); },
      actions: { mandibules(app, livre) { montrerPartie(app, livre, 'mandibules'); } },
    },
    {
      chapitre: 'Les ailes', titre: 'Les élytres : des ailes devenues boucliers',
      texte: `<p>Une abeille ou un papillon a <b>quatre ailes</b>. Sur le dos d'un scarabée, on ne voit que deux étuis durs, les <b>élytres</b>. Combien d'ailes a-t-il vraiment ?</p>
        ${vignettes([['abeille', 'Une abeille : 4 ailes fines'], ['papillon', 'Un papillon (le paon-du-jour) : 4 ailes'], ['cetoine', 'Une cétoine']])}
        <div data-hypothese="ailes"></div>
        <div data-quand="hypothese-ailes" class="cache"><p>Un scarabée a <b>quatre ailes</b>, comme une abeille ou un papillon. Mais les deux de devant sont devenues des étuis durs : les élytres ${src('elytres')}.</p>
        <p>Elles protègent les deux ailes de derrière, les <b>ailes membraneuses</b>, fines et fragiles, qui servent vraiment à voler.</p>
        <button class="montre" data-action="ouvrir">Montre-moi les élytres qui s'ouvrent</button></div>
        <div data-quand="ouvert" class="cache"><p>Les élytres se soulèvent et s'écartent, puis les ailes se déplient. En vol, la plupart des scarabées gardent les élytres ouvertes sur les côtés. Sous les élytres, on voit l'<b>abdomen</b> avec ses anneaux.</p></div>`,
      entree(app, livre) {
        app.reinit(livre); photos(app, [['cetoine', 'Cétoine dorée']]);
        const h = placerHypothese(livre, {
          id: 'ailes', question: 'Combien d\'ailes a un scarabée, en tout ?',
          rappel: ['Le nom « coléoptère » veut dire « ailes en étui ».', 'Un scarabée sait voler.'],
          choix: [{ v: 2, t: '2 ailes', icone: '2️⃣' }, { v: 4, t: '4 ailes', icone: '4️⃣' }, { v: 0, t: 'aucune : il vole avec ses étuis', icone: '0️⃣' }],
          pourquoi: [
            { v: 'etui', t: 'Un étui sert à ranger quelque chose dessous', juste: true },
            { v: 'vu', t: 'On ne voit que deux élytres', retour: 'Ce qu\'on voit ne suffit pas toujours : sous les élytres, il y a de quoi voler.' },
          ],
          reponse: 4, motResultat: 'En vrai',
          reveler: () => { libererAttente(app); app.ouvert = true; app.sch.ouvrir(true); montrerPartie(app, livre, 'ailes'); livre.signaler('ouvert'); },
        });
        attendre(app, h, ['elytres', 'ailes'], true);
      },
      actions: { ouvrir(app, livre) { app.ouvert = true; app.sch.ouvrir(true); montrerPartie(app, livre, 'ailes'); livre.signaler('ouvert'); } },
    },
    {
      chapitre: 'Les ailes', titre: 'Un origami vivant',
      texte: () => `<p>Problème : les ailes membraneuses sont <b>plus longues</b> que les élytres. Comment les ranger dessous ?</p>
        <div data-hypothese="origami"></div>
        <div data-quand="hypothese-origami" class="cache"><p>Le scarabée les <b>plie</b>, le long de lignes précises entre les nervures, comme un <span class="mot" data-def="L'art japonais de plier le papier sans le couper.">origami</span> ${src('ailesPliees')}.</p>
        ${F.saitoPliage ? `<p>En 2017, des chercheurs japonais ont remplacé l'élytre d'une coccinelle par une élytre <b>transparente</b> fabriquée par eux, pour filmer le pliage ${src('saitoPliage')}. Ils ont vu que ${F.saitoPliage.fr}</p>` : ''}
        <p>Pour déplier, des muscles tirent à la base de l'aile ; tant que les nervures restent tendues, l'aile reste bien droite ${src('ailesMuscles')}.</p>
        <button class="montre" data-action="ouvrir">Montre-moi le dépliage</button></div>
        <div class="encadre">Les ingénieurs s'inspirent de ces pliages pour des objets qui doivent se ranger petit et s'ouvrir grand, comme des panneaux solaires de satellites.</div>`,
      entree(app, livre) {
        app.reinit(livre); photos(app, [['coccinelle', 'Coccinelle à sept points']]);
        const h = placerHypothese(livre, {
          id: 'origami', compact: true, question: 'Comment le scarabée range-t-il ses ailes, plus longues que les élytres ?',
          choix: [{ v: 'plie', t: 'Il les plie', icone: '🗺️' }, { v: 'roule', t: 'Il les enroule', icone: '🌀' }, { v: 'depasse', t: 'Elles dépassent derrière', icone: '➡️' }],
          pourquoi: [
            { v: 'nervures', t: 'Les ailes ont des nervures, comme des lignes de pliage', juste: true },
            { v: 'vu', t: 'On ne voit jamais d\'ailes qui dépassent', retour: 'Bien observé ! Il reste à savoir comment elles tiennent dessous.' },
          ],
          reponse: 'plie', motResultat: 'Ce qu\'ont filmé les chercheurs',
          reveler: () => libererAttente(app),
        });
        attendre(app, h, ['ailes'], true);
      },
      actions: { ouvrir(app, livre) { app.ouvert = !app.ouvert; app.sch.ouvrir(app.ouvert); if (app.ouvert) montrerPartie(app, livre, 'ailes'); } },
    },
    {
      chapitre: 'Les pattes', titre: 'Pattes, tarses et griffes',
      texte: `<p>Chaque patte a trois grands morceaux : la cuisse (<b>fémur</b>), la jambe (<b>tibia</b>) et le pied (<b>tarse</b>).</p>
        <p>Le tarse est fait de ${n('tarses', 0)} tout petits morceaux ${src('tarses')}, avec une paire de griffes au bout ${src('griffes')}. Les spécialistes comptent ces morceaux sur chaque paire de pattes : c'est la « formule tarsale », un des indices pour reconnaître une famille ${src('identification')}.</p>
        <button class="montre" data-action="tarses">Montre-moi les tarses</button>
        <div data-quand="partie" class="cache"><p>Le livre « <a href="livre.html?l=vivant/cle-determination">Qui es-tu, petite bête ?</a> » utilise ces parties pour reconnaître les familles.</p></div>`,
      entree(app, livre) { app.reinit(livre); photos(app, [['carabe', 'Un carabe : longues pattes de coureur']]); },
      actions: { tarses(app, livre) { montrerPartie(app, livre, 'tarses'); } },
    },
    {
      chapitre: 'Les pattes', titre: 'Le vocabulaire de l\'entomologiste',
      texte: () => `<p>Récapitulons, de l'avant à l'arrière :</p>
        <ul>${Object.values(PARTIES).map((p) => `<li><b>${p.nom}</b> — <i>${p.savant}</i></li>`).join('')}</ul>
        <p>Tu les as toutes touchées sur le schéma ? Alors tu sais déjà décrire un scarabée comme un vrai entomologiste !</p>`,
      entree(app, livre) { app.reinit(livre); photos(app, [['hanneton', 'Hanneton'], ['lucane', 'Lucane'], ['carabe', 'Carabe']]); },
    },
  ],
};
