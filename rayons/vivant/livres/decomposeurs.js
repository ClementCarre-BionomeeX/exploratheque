// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les recycleurs de la forêt » : simulation accélérée d'une souche, d'une branche et de la litière qui se
// décomposent au fil des années, avec ou sans champignons et bactéries ; ce qui arriverait sans eux.
import { el, nombre } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, bouton, vig, vigRangee } from '../champignons/champignons.js';
import { masseRestante, demiVieChaleur } from '../champignons/modeles.js';
import { commentLire, zoneLecture, lisible } from '../../../commun/lire-graphique.js';

// RÉGLAGES DU JEU (pas des mesures) : demi-vies en années, choisies dans les ordres de grandeur des sources
// (litière : quelques mois à plusieurs années ; grosses pièces de bois : plusieurs siècles).
const OBJETS = [
  { id: 'feuilles', nom: 'feuilles de l\'automne', emoji: '🍂', demiVie: 0.5 },
  { id: 'aiguilles', nom: 'aiguilles de pin', emoji: '🌲', demiVie: 2 },
  { id: 'branche', nom: 'branche', emoji: '🪵', demiVie: 10 },
  { id: 'souche', nom: 'souche', emoji: '🪵', demiVie: 60 },
];
// Sans champignons, le bois (lignine) ne se défait presque plus ; sans bactéries, un peu plus lent (réglages du jeu)
function demiVie(o, { champignons, bacteries, chaleur }) {
  if (!champignons && !bacteries) return Infinity;
  let d = o.demiVie;
  if (!champignons) d *= (o.id === 'branche' || o.id === 'souche') ? 20 : 4;
  if (!bacteries) d *= 1.5;
  return demiVieChaleur(d, chaleur);
}

export default {
  titre: 'Les recycleurs de la forêt',
  sousTitre: 'champignons et bactéries : sans eux, la forêt s\'enterrerait',
  async monter(zone, livre) {
    const app = await preparer(zone);
    const S = app.sim = { annee: 0, champignons: true, bacteries: true, chaleur: 0, automnes: true, anim: null, objets: OBJETS.map((o) => o.id) };

    const toile = el('canvas', { class: 'ch-toile', width: 640, height: 340, role: 'img', 'aria-label': 'Un coin de forêt : souche, branche et feuilles mortes qui se décomposent' });
    const ctx = toile.getContext('2d');
    const compteur = el('div', { class: 'ch-compteur' });
    const jauges = el('div', {});
    const reglages = el('div', { class: 'rangee' });
    const lecture = zoneLecture('Touche une ligne pour lire ce qui reste en phrase.');
    const lire = commentLire('decomposeurs-jauges', 'le dessin et les barres', [
      'Le dessin est un coin de forêt <b>vu de côté</b> : une souche, une branche, des aiguilles de pin et la couche de feuilles mortes (la litière). Ce n\'est pas à l\'échelle.',
      'Le compteur « Année » dit combien d\'années ont passé depuis le début. ▶ fait avancer le temps en accéléré.',
      'Sous le dessin, chaque <b>barre</b> montre ce qui reste d\'un objet : barre pleine = <b>100 %</b>, l\'objet entier comme au début ; barre à moitié = la moitié a été mangée. Le pourcentage est écrit à droite.',
      'Pour les feuilles, on compte plutôt l\'<b>épaisseur de la litière</b>, en « couches » : 1 couche = les feuilles tombées en un automne.',
      'Les vitesses sont des <b>réglages du jeu</b> choisis dans les ordres de grandeur des sources, pas des mesures exactes.']);

    /** Épaisseur de la litière (en « couches » d'une année de feuilles) : chaque automne une couche tombe, puis fond */
    S.litiere = (annees) => {
      if (!S.automnes) return masseRestante(1, annees, demiVie(OBJETS[0], S));
      let total = 0;
      for (let k = 0; k <= Math.floor(annees); k++) total += masseRestante(1, annees - k, demiVie(OBJETS[0], S));
      return total;
    };
    S.reste = (o) => (S.objets.includes(o.id) ? masseRestante(1, S.annee, demiVie(o, S)) : 0);

    function dessiner() {
      const W = 640; const H = 340; const sol = 250;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#cfe6c4'; ctx.fillRect(0, 0, W, sol);
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, sol, W, H - sol);
      // humus : plus la décomposition avance, plus la terre sous la litière s'enrichit (couleur plus foncée)
      const fait = OBJETS.reduce((s, o) => s + (S.objets.includes(o.id) ? 1 - S.reste(o) : 0), 0) / OBJETS.length;
      ctx.fillStyle = `rgba(30,18,8,${0.15 + fait * 0.5})`; ctx.fillRect(0, sol, W, 26);
      // souche
      const souche = S.reste(OBJETS[3]);
      if (souche > 0.01) {
        const h = 120 * souche; const l = 90;
        ctx.fillStyle = '#8a5a33'; ctx.fillRect(70, sol - h, l, h + 6);
        ctx.fillStyle = '#c9a27a'; ctx.beginPath(); ctx.ellipse(70 + l / 2, sol - h, l / 2, 12, 0, 0, 2 * Math.PI); ctx.fill();
        ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 1; for (let r = 4; r < l / 2; r += 7) { ctx.beginPath(); ctx.ellipse(70 + l / 2, sol - h, r, r * 0.25, 0, 0, 2 * Math.PI); ctx.stroke(); }
        if (S.champignons && S.annee > 1 && souche < 0.98) { ctx.font = '22px system-ui, "Noto Color Emoji"'; ctx.fillStyle = '#000'; ctx.fillText('🍄', 52, sol - h * 0.4); ctx.fillText('🍄', 150, sol - h * 0.7); }
      }
      // branche
      const branche = S.reste(OBJETS[2]);
      if (branche > 0.01) { ctx.fillStyle = '#7a4e2c'; ctx.globalAlpha = 0.3 + 0.7 * branche; ctx.fillRect(230, sol - 18 * branche - 2, 260 * branche + 20, 18 * branche + 2); ctx.globalAlpha = 1; }
      // aiguilles
      const aig = S.reste(OBJETS[1]);
      if (aig > 0.01) { ctx.strokeStyle = '#6b7a3a'; ctx.lineWidth = 2; for (let i = 0; i < Math.round(80 * aig); i++) { const x = 520 + (i * 37) % 100; const y = sol - 2 - (i * 13) % 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10, y - 3); ctx.stroke(); } }
      // litière de feuilles : épaisseur
      const lit = S.objets.includes('feuilles') ? S.litiere(S.annee) : 0;
      const ep = Math.min(sol - 10, lit * 6);
      if (ep > 0.5) {
        ctx.fillStyle = '#b8732f'; ctx.fillRect(0, sol - ep, W, ep);
        ctx.fillStyle = 'rgba(120,60,20,.5)'; for (let i = 0; i < 200; i++) ctx.fillRect((i * 53) % W, sol - ep + ((i * 29) % Math.max(1, ep)), 8, 3);
      }
      ctx.fillStyle = '#2b2620'; ctx.font = '13px system-ui, sans-serif'; ctx.fillText('schéma : épaisseur de la litière et du bois au fil des années (réglages du jeu)', 10, 18);
      compteur.textContent = `Année ${nombre(S.annee, 1)}`;
      jauges.replaceChildren(...OBJETS.filter((o) => S.objets.includes(o.id)).map((o) => {
        const r = o.id === 'feuilles' ? null : S.reste(o);
        const an = nombre(S.annee, 1);
        const phrase = o.id === 'feuilles'
          ? `Année ${an} : la litière fait environ <b>${nombre(lit, 1)} couche(s)</b> de feuilles d'un automne${S.automnes ? ' (une nouvelle couche tombe chaque automne, et les anciennes fondent)' : ''}.`
          : `Année ${an} : il reste <b>${Math.round(r * 100)} %</b> ${{ aiguilles: 'des aiguilles de pin', branche: 'de la branche', souche: 'de la souche' }[o.id]}${r >= 0.995 ? ' : presque rien n\'a encore été mangé' : r <= 0.005 ? ' : presque tout a disparu' : `, donc ${100 - Math.round(r * 100)} % ont été mangés`}.`;
        return lisible(el('div', { class: 'rangee', style: { gap: '.4em', margin: '.15em 0' } },
          el('span', { style: { minWidth: '190px' } }, `${o.emoji} ${o.nom}`),
          o.id === 'feuilles'
            ? el('span', { class: 'pastille' }, `litière : ${nombre(lit, 1)} couche(s) d'une année`)
            : el('div', { class: 'ch-jauge', style: { flex: '1', minWidth: '120px' } }, el('span', { style: { width: `${Math.round(r * 100)}%`, background: '#8a5a33' } })),
          o.id === 'feuilles' ? null : el('small', {}, `reste ${Math.round(r * 100)} %`)), phrase, lecture);
      }));
    }

    function bascule(nom, texte) {
      const b = bouton(texte, () => { S[nom] = !S[nom]; majReglages(); dessiner(); livre.signaler('reglage', { ...S }); });
      b.dataset.reglage = nom;
      return b;
    }
    function majReglages() {
      for (const b of reglages.querySelectorAll('button[data-reglage]')) b.setAttribute('aria-pressed', String(!!S[b.dataset.reglage]));
      chaleur.value = S.chaleur; nomChaleur.textContent = S.chaleur ? `+${S.chaleur} °C` : 'climat normal';
    }
    const chaleur = el('input', { type: 'range', min: 0, max: 10, step: 10, value: 0, 'aria-label': 'Plus chaud' });
    const nomChaleur = el('b', {});
    chaleur.addEventListener('input', () => { S.chaleur = Number(chaleur.value); majReglages(); dessiner(); livre.signaler('reglage', { ...S }); });
    reglages.append(bascule('champignons', '🍄 Champignons'), bascule('bacteries', '🦠 Bactéries'), bascule('automnes', '🍂 Feuilles chaque automne'),
      el('span', { class: 'ch-glissiere' }, '🌡️', chaleur, nomChaleur));

    S.jouer = (jusqua = 100, vitesse = 0.25) => {
      S.stop();
      const tour = () => {
        S.annee = Math.min(jusqua, S.annee + vitesse);
        dessiner();
        if (S.annee < jusqua && toile.isConnected) S.anim = requestAnimationFrame(tour);
        else { S.anim = null; livre.signaler('fin', { annee: S.annee, litiere: S.litiere(S.annee), souche: S.reste(OBJETS[3]) }); }
      };
      S.anim = requestAnimationFrame(tour);
    };
    S.stop = () => { if (S.anim) cancelAnimationFrame(S.anim); S.anim = null; };
    S.installer = (reglage = {}) => {
      S.stop();
      Object.assign(S, { annee: 0, champignons: true, bacteries: true, chaleur: 0, automnes: true, objets: OBJETS.map((o) => o.id) }, reglage);
      app.vider(); app.titre('Un coin de forêt, en accéléré');
      app.scene.append(lire, toile, compteur, jauges, lecture, reglages);
      app.outils.append(bouton('▶ 10 ans', () => S.jouer(S.annee + 10, 0.05), { classe: 'vert' }), bouton('⏩ 100 ans', () => S.jouer(S.annee + 100, 0.4), { classe: 'vert' }),
        bouton('⏹ Pause', () => S.stop()), bouton('↺ Année 0', () => { S.stop(); S.annee = 0; dessiner(); }));
      majReglages(); dessiner();
    };
    S.dessiner = dessiner;
    return app;
  },
  pages: [
    {
      chapitre: 'Recycler', titre: 'Les recycleurs',
      texte: `<p>Chaque automne, les arbres perdent des tonnes de feuilles. Des branches tombent, des arbres meurent. Où passe tout ce bois et toutes ces feuilles ?</p>
        <p>Ils sont <b>mangés</b> par des êtres vivants : des petites bêtes (vers de terre, cloportes…), des <b>bactéries</b>… et surtout des <b>champignons</b>, qui sont les principaux <span class="mot" data-def="Un être vivant qui se nourrit de matière morte et la défait en petits morceaux.">décomposeurs</span>.</p>
        <p>En décomposant, ils rendent à la nature du gaz carbonique, de l'eau, des éléments nutritifs (que les plantes réutilisent) et de l'<span class="mot" data-def="La terre sombre et riche qui se forme quand les feuilles et le bois se décomposent.">humus</span>.</p>
        ${vig('ver-de-terre', 'cloporte')}${RAPPEL}`,
      entree(app) {
        app.sim.stop(); app.vider(); app.titre('Du bois mangé par des champignons');
        app.scene.append(el('div', { class: 'ch-photos' }, photo('bois-pourri', 'Du bois attaqué par un champignon (pourriture brune) : il se casse en petits cubes.'), photo('ganoderme', 'Un ganoderme : un champignon qui vit dans le bois des arbres vivants et morts.')));
      },
    },
    {
      chapitre: 'Recycler', titre: 'Combien de temps pour disparaître ?',
      texte: `${vig('cypres-chauve')}<p>Tout ne disparaît pas à la même vitesse :</p>
        <ul><li>la <b>litière</b> (les feuilles mortes) devient de l'humus en <b>quelques mois</b> (sous les feuillus) à <b>plusieurs années</b> (sous les résineux) ;</li>
        <li>dans une étude, des feuilles se sont décomposées <b>6,2 à 10,9 fois</b> plus vite que du bois ;</li>
        <li>les <b>grosses pièces de bois mort</b> mettent <b>plusieurs siècles</b> ; du bois de cyprès chauve a mis jusqu'à <b>300 ans</b> à perdre la moitié de sa masse.</li></ul>
        <p>Dans le jeu, les <span class="mot" data-def="Le temps qu'il faut pour que la moitié de la matière disparaisse.">demi-vies</span> sont des <b>réglages du jeu</b> : feuilles 6 mois, aiguilles 2 ans, branche 10 ans, souche 60 ans.</p>
        <button class="montre" data-action="dix">Montre-moi 10 ans en accéléré</button>
        ${RAPPEL}`,
      entree(app) { app.sim.installer(); },
      sortie(app) { app.sim.stop(); },
      actions: { dix(app) { app.sim.installer(); app.sim.jouer(10, 0.05); } },
    },
    {
      chapitre: 'Recycler', titre: 'Plus chaud, plus vite',
      texte: `<p>La vitesse dépend beaucoup de l'endroit : la vitesse de décomposition du bois varie au moins de <b>1 à 244</b> selon les arbres et les lieux !</p>
        <p>La chaleur compte : une grande étude a trouvé qu'avec <b>10 °C</b> de plus, le bois se décompose environ <b>2,6 fois</b> plus vite. Dans une forêt tropicale sèche, la litière a perdu la moitié de sa masse en environ <b>3 mois</b>.</p>
        <p>À Windsor (en Angleterre), un tronc de chêne mort est resté debout plus de <b>55 ans</b>, alors qu'un hêtre voisin est tombé après <b>15 ans</b>.</p>
        <button class="montre" data-action="chaud">Montre-moi 100 ans avec 10 °C de plus</button>
        ${vig('chene', 'hetre')}${RAPPEL}`,
      entree(app) { app.sim.installer(); },
      sortie(app) { app.sim.stop(); },
      actions: { chaud(app) { app.sim.installer({ chaleur: 10 }); app.sim.jouer(100, 0.4); } },
    },
    {
      chapitre: 'Sans eux ?', titre: 'Le bois, un repas difficile',
      texte: `<p>Le bois contient de la <span class="mot" data-def="La matière qui rend le bois dur et solide. Très difficile à défaire.">lignine</span>, très difficile à défaire. Les champignons de la <b>pourriture blanche</b> savent la casser : ce sont presque les seuls !</p>
        <p>Essaie : enlève les 🍄 <b>champignons</b> et lance 100 ans. La souche et la branche restent presque intactes (dans le jeu, les bactéries seules sont bien plus lentes sur le bois).</p>
        <button class="montre" data-action="sans">Montre-moi sans champignons</button>
        <div class="encadre"><b>Une hypothèse discutée :</b> il y a très longtemps, au <span class="mot" data-def="Une période de l'histoire de la Terre, connue pour ses immenses forêts et son charbon.">Carbonifère</span>, les champignons ne savaient peut-être pas encore bien casser la lignine : le bois se serait accumulé et transformé en <b>charbon</b>. Mais du charbon s'est aussi formé plus tard, quand ces champignons existaient déjà : les scientifiques en discutent encore.</div>
        ${RAPPEL}`,
      entree(app) { app.sim.installer(); },
      sortie(app) { app.sim.stop(); },
      actions: { sans(app) { app.sim.installer({ champignons: false }); app.sim.jouer(100, 0.4); } },
    },
    {
      chapitre: 'Sans eux ?', titre: 'Une forêt sans recycleurs',
      texte: `<p>Et si <b>aucun</b> recycleur ne travaillait ? Enlève les 🍄 champignons <b>et</b> les 🦠 bactéries, puis lance 100 ans.</p>
        <button class="montre" data-action="aucun">Montre-moi une forêt sans recycleurs</button>
        <div data-quand="enterree" class="cache"><p>Chaque automne, une nouvelle couche de feuilles tombe… et plus rien ne disparaît. Au bout de 100 ans : <b>100 couches</b> ! La forêt serait enterrée sous ses propres déchets, et les arbres n'auraient plus d'éléments nutritifs, car tout resterait enfermé dans les feuilles mortes.</p>
        <div class="encadre retiens">Avec les recycleurs, la litière reste mince : ce qui tombe chaque année est mangé à peu près aussi vite. C'est un <b>équilibre</b>.</div></div>
        ${RAPPEL}`,
      entree(app) { app.sim.installer(); },
      sortie(app) { app.sim.stop(); },
      actions: { aucun(app) { app.sim.installer({ champignons: false, bacteries: false }); app.sim.jouer(100, 0.4); } },
      quand: {
        fin(d, livre, app) {
          if (!app.sim.champignons && !app.sim.bacteries && d.annee >= 99) { livre.signaler('enterree'); livre.reussir('sans-recycleurs'); }
          else if (app.sim.champignons && app.sim.bacteries) livre.dire(`Avec les recycleurs, après ${nombre(d.annee)} ans, la litière ne fait que ${nombre(d.litiere, 1)} couche(s).`, 'bon');
        },
      },
    },
    {
      chapitre: 'Sans eux ?', titre: 'Le bois mort, plein de vie',
      texte: `${vig('lucane')}<p>Un arbre mort n'est pas un déchet : c'est une maison et un garde-manger.</p>
        <ul><li>En France, le bois mort abrite près de <b>25 %</b> de la biodiversité des forêts (champignons, insectes, bactéries…).</li>
        <li>Dans une forêt tempérée en bonne santé, le bois mort peut faire jusqu'à <b>30 %</b> de tout le bois.</li>
        <li>Certains champignons y restent très longtemps : l'armillaire peut rester vivante <b>50 ans</b> dans une souche.</li></ul>
        <p>Beaucoup de scarabées vivent aussi dans le bois mort : va voir la planche des <a href="livre.html?l=vivant/cle-determination">insectes</a> !</p>
        ${RAPPEL}`,
      entree(app) { app.sim.stop(); app.vider(); app.titre('Le bois mort'); app.scene.append(photo('armillaire', 'Des armillaires sur du bois mort.')); },
    },
  ],
};
