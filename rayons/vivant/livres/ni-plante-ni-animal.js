// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Ni plante ni animal » : pourquoi les champignons forment un règne à part (chitine, pas de photosynthèse,
// digestion à l'extérieur), et pourquoi ils sont plus proches des animaux que des plantes (opisthocontes).
import { el } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, bouton, svg, vig, vigRangee } from '../champignons/champignons.js';
import { placerHypothese, noterHypothese } from '../../../commun/hypothese.js';

// Le tableau des caractères : seules les cases données par nos sources sont remplies ('—' = la source ne dit rien ici)
const CARACTERES = [
  { nom: 'Fabrique son sucre avec la lumière (photosynthèse)', plante: 'oui', animal: 'non', champignon: 'non' },
  { nom: 'Mange d\'autres êtres vivants, vivants ou morts', plante: 'non', animal: 'oui', champignon: 'oui' },
  { nom: 'De la cellulose dans ses parois', plante: 'oui', animal: '—', champignon: 'non' },
  { nom: 'De la chitine (comme la carapace des insectes)', plante: '—', animal: 'oui', champignon: 'oui' },
  { nom: 'Garde ses réserves en glycogène', plante: '—', animal: 'oui', champignon: 'oui' },
];

/** Petit arbre : où ranger les champignons ? Trois places possibles. */
function arbre({ place = null, final = false, onChoisir } = {}) {
  const s = svg('svg', { viewBox: '0 0 520 300', class: 'ch-toile ch-arbre', role: 'img', 'aria-label': 'Arbre de parenté des plantes, des animaux et des champignons' });
  const trait = (d, couleur = '#5e3a1f') => s.append(svg('path', { d, fill: 'none', stroke: couleur, 'stroke-width': 4, 'stroke-linecap': 'round' }));
  const feuille = (x, y, txt, emoji) => { s.append(svg('text', { x, y: y - 12, 'text-anchor': 'middle', 'font-size': 30 }, emoji), svg('text', { x, y: y + 16, 'text-anchor': 'middle', 'font-size': 16, fill: '#2b2620' }, txt)); };
  s.append(svg('text', { x: 10, y: 290, 'font-size': 13, fill: '#6b6052' }, 'schéma de parenté (le temps va de bas en haut)'));
  if (final || place) {
    const ou = final ? 'animaux' : place;
    if (ou === 'animaux') {
      trait('M260 270 L260 220 L110 70'); trait('M260 220 L340 140 L270 70'); trait('M340 140 L430 70', '#b5652f');
      feuille(110, 62, 'plantes', '🌳'); feuille(270, 62, 'animaux', '🪲'); feuille(430, 62, 'champignons', '🍄');
      if (final) s.append(svg('circle', { cx: 340, cy: 140, r: 9, fill: '#2f6db5' }), svg('text', { x: 356, y: 160, 'font-size': 15, fill: '#1d4c85', 'font-weight': 700 }, 'opisthocontes'));
    } else if (ou === 'plantes') {
      trait('M260 270 L260 220 L430 70'); trait('M260 220 L180 140 L250 70'); trait('M180 140 L90 70', '#b5652f');
      feuille(90, 62, 'champignons', '🍄'); feuille(250, 62, 'plantes', '🌳'); feuille(430, 62, 'animaux', '🪲');
    } else {
      trait('M260 270 L260 230 L90 70', '#b5652f'); trait('M260 230 L360 140 L270 70'); trait('M360 140 L440 70');
      feuille(90, 62, 'champignons', '🍄'); feuille(270, 62, 'plantes', '🌳'); feuille(440, 62, 'animaux', '🪲');
    }
    return s;
  }
  // l'arbre à compléter : plantes et animaux, et trois places possibles
  trait('M260 270 L260 230'); trait('M260 230 L130 70'); trait('M260 230 L390 70');
  feuille(130, 62, 'plantes', '🌳'); feuille(390, 62, 'animaux', '🪲');
  const places = [{ id: 'plantes', x: 175, y: 140, aide: 'à côté des plantes' }, { id: 'animaux', x: 345, y: 140, aide: 'à côté des animaux' }, { id: 'seul', x: 260, y: 250, aide: 'tout seul, à la base' }];
  for (const p of places) {
    const g = onChoisir ? svg('g', { tabindex: 0, role: 'button', 'aria-label': `Ranger les champignons ${p.aide}`, style: 'cursor:pointer', onclick: () => onChoisir(p.id), onkeydown: (e) => { if (e.key === 'Enter') onChoisir(p.id); } }) : svg('g', {});
    g.append(svg('rect', { x: p.x - 54, y: p.y - 20, width: 108, height: 40, rx: 12, class: 'case-vide' }), svg('text', { x: p.x, y: p.y + 6, 'text-anchor': 'middle', 'font-size': 15, fill: '#1d4c85' }, `🍄 ici ?`));
    s.append(g);
  }
  return s;
}

export default {
  titre: 'Ni plante ni animal',
  sousTitre: 'les champignons, un règne à part… cousin des animaux',
  async monter(zone, livre) {
    const app = await preparer(zone);
    app.reponses = livre.lire('caracteres', {});

    // Hypothèse d'abord (19/12) : l'enfant remplit toute la colonne, puis « 🔒 Je vérifie » une seule fois ;
    // la correction explique chaque case. « ↺ Recommencer » ouvre une nouvelle manche.
    app.montrerTableau = () => {
      const verifie = livre.lire('caracteresVerifies', false);
      app.vider(); app.titre(verifie ? 'Ta colonne 🍄, vérifiée' : 'Plante, champignon ou animal ? Remplis la colonne 🍄');
      const t = el('table', { class: 'ch-tableau' });
      t.append(el('tr', {}, el('th', {}, 'Caractère'), el('th', {}, '🌳 Plante'), el('th', {}, '🍄 Champignon'), el('th', {}, '🪲 Animal')));
      CARACTERES.forEach((c, i) => {
        const rep = app.reponses[i];
        const b = bouton(rep || '?', () => { app.reponses[i] = rep === 'oui' ? 'non' : 'oui'; livre.garder('caracteres', { ...app.reponses }); app.montrerTableau(); }, { titre: 'Touche pour changer : oui / non' });
        b.disabled = verifie;
        const juste = rep === c.champignon;
        const caseC = el('td', { class: verifie ? (juste ? 'oui' : 'non') : '' }, b, verifie && !juste ? el('div', {}, el('small', {}, `→ ${c.champignon}`)) : null);
        t.append(el('tr', {}, el('td', {}, c.nom), el('td', { class: c.plante === 'oui' ? 'oui' : 'non' }, c.plante), caseC, el('td', { class: c.animal === 'oui' ? 'oui' : 'non' }, c.animal)));
      });
      app.scene.append(t, el('small', {}, '« — » : nos sources ne le disent pas pour ce groupe.'));
      const commun = (qui) => CARACTERES.filter((c) => c[qui] === 'oui' && c.champignon === 'oui').length + CARACTERES.filter((c) => c[qui] === 'non' && c.champignon === 'non').length;
      const remplies = CARACTERES.filter((c, i) => app.reponses[i]).length;
      if (!verifie) {
        const v = bouton('🔒 Je vérifie ma colonne', () => {
          const justes = CARACTERES.filter((c, i) => app.reponses[i] === c.champignon).length;
          livre.garder('caracteresVerifies', true);
          noterHypothese(livre, { id: 'tableau', question: 'Remplir la colonne 🍄 du tableau des caractères', pari: CARACTERES.map((c, i) => app.reponses[i]).join(', '), reponse: CARACTERES.map((c) => c.champignon).join(', '), proche: justes === CARACTERES.length });
          if (justes === CARACTERES.length) livre.reussir('tableau');
          app.montrerTableau();
          livre.signaler('verifie', { justes });
        }, { classe: 'principal' });
        v.disabled = remplies < CARACTERES.length;
        app.outils.append(v);
        app.info(remplies < CARACTERES.length ? `Remplis les ${CARACTERES.length} cases de la colonne 🍄 : <b>une seule vérification</b>, réfléchis bien à chaque case.` : 'Toute la colonne est remplie : relis-la, puis vérifie (une seule fois).');
      } else {
        const justes = CARACTERES.filter((c, i) => app.reponses[i] === c.champignon).length;
        const ecarts = CARACTERES.filter((c, i) => app.reponses[i] !== c.champignon);
        app.info(`<span class="pastille ${justes === CARACTERES.length ? 'bon' : ''}">${justes} / ${CARACTERES.length} comme les scientifiques</span> <span class="pastille">pareil que la plante : ${commun('plante')}</span> <span class="pastille">pareil que l'animal : ${commun('animal')}</span>`
          + (ecarts.length ? `<div class="ch-carte ch-comparaison">💡 ${ecarts.map((c) => `« ${c.nom} » : <b>${c.champignon}</b> pour le champignon${c.champignon === c.animal ? ', comme l\'animal' : ''}.`).join(' ')} Ces cases-là sont celles qui le séparent des plantes.</div>` : '<div class="ch-carte ch-comparaison">Toutes tes cases sont celles des scientifiques.</div>'));
        app.outils.append(bouton('↺ Recommencer', () => { app.reponses = {}; livre.garder('caracteres', {}); livre.garder('caracteresVerifies', false); app.montrerTableau(); }));
        livre.signaler('verifie', { justes });
      }
    };

    // Les trois places sont des propositions : toucher une place = parier (une seule fois), via l'hypothèse de la page
    app.montrerArbre = (place = null, { onChoisir = null } = {}) => {
      app.vider(); app.titre(place ? 'Ton arbre' : 'Où ranger les champignons ? Touche une place');
      app.scene.append(arbre({ place, onChoisir }));
    };

    app.montrerFinal = () => {
      app.vider(); app.titre('Les opisthocontes');
      app.scene.append(arbre({ final: true }),
        el('p', { html: '📖 Pour voir tout l\'arbre du vivant : <a href="livre.html?l=vivant/arbre-du-vivant">L\'arbre du vivant</a>.' }));
    };

    app.montrerDigestion = () => {
      app.vider(); app.titre('Digérer dehors (schéma)');
      const s = svg('svg', { viewBox: '0 0 520 240', class: 'ch-toile', role: 'img', 'aria-label': 'Schéma : un filament envoie des enzymes sur une feuille morte puis absorbe la nourriture dissoute' });
      s.append(svg('rect', { x: 0, y: 0, width: 520, height: 240, fill: '#6b4a2e' }));
      const feuille = svg('path', { d: 'M300 120 Q380 40 470 110 Q390 190 300 120 Z', fill: '#c8873a', stroke: '#7a4a1a', 'stroke-width': 3 });
      s.append(feuille);
      s.append(svg('path', { d: 'M20 130 Q120 110 200 125 Q240 130 280 122', fill: 'none', stroke: '#f4ecd8', 'stroke-width': 7, 'stroke-linecap': 'round' }));
      s.append(svg('text', { x: 20, y: 160, 'font-size': 15, fill: '#fff' }, 'un filament (hyphe)'), svg('text', { x: 330, y: 205, 'font-size': 15, fill: '#fff' }, 'une feuille morte'), svg('text', { x: 10, y: 20, 'font-size': 13, fill: '#f4ecd8' }, 'schéma'));
      const points = [];
      for (let i = 0; i < 18; i++) { const c = svg('circle', { cx: 282, cy: 122, r: 4, fill: '#7fd0ff' }); s.append(c); points.push(c); }
      app.scene.append(s);
      let t = 0;
      const etape = () => {
        t++;
        points.forEach((p, i) => {
          const a = (i / 18) * Math.PI - Math.PI / 2; const d = Math.min(1, t / 60) * (40 + (i % 5) * 12);
          const retour = t > 110 ? Math.min(1, (t - 110) / 60) : 0;
          p.setAttribute('cx', 282 + Math.cos(a) * d * (1 - retour) + 30 * (1 - retour));
          p.setAttribute('cy', 122 + Math.sin(a) * d * 0.6 * (1 - retour));
          p.setAttribute('fill', t > 70 ? '#e8b923' : '#7fd0ff');
        });
        feuille.setAttribute('opacity', String(Math.max(0.35, 1 - Math.max(0, t - 60) / 140)));
        if (t < 180 && s.isConnected) requestAnimationFrame(etape); else livre.signaler('digere');
      };
      app.outils.append(bouton('▶ Faire digérer', () => { t = 0; requestAnimationFrame(etape); }, { classe: 'vert' }));
      app.info('<span class="pastille" style="background:#d9f1ff">● enzymes envoyées dehors</span><span class="pastille" style="background:#fbefc0">● nourriture dissoute, absorbée</span>');
      app.digerer = () => { t = 0; requestAnimationFrame(etape); };
    };
    return app;
  },
  pages: [
    {
      chapitre: 'Plante ?', titre: 'Longtemps rangés avec les plantes',
      texte: `<p>Un champignon ne bouge pas, il pousse dans le sol ou sur le bois… comme une plante. Autrefois, on étudiait donc les champignons avec les plantes, en <span class="mot" data-def="La science des plantes.">botanique</span>.</p>
        <p>Mais en les regardant de plus près (au microscope, puis en lisant leur <span class="mot" data-def="La longue molécule, dans chaque cellule, qui contient la « recette » de l'être vivant. Comparer l'ADN permet de savoir qui est cousin de qui.">ADN</span>), les scientifiques ont découvert qu'ils sont <b>très différents</b> des plantes.</p>
        <p>Un champignon se déplace quand même… en <b>poussant</b> : ses filaments avancent dans le sol.</p>
        ${RAPPEL}`,
      entree(app) { app.vider(); app.titre('Plante ou pas plante ?'); app.scene.append(photo('marasme', 'Des marasmes des Oréades dans l\'herbe : on dirait des petites plantes… mais non !')); },
    },
    {
      chapitre: 'Plante ?', titre: 'Trois grandes différences',
      texte: `<ol><li><b>Pas de photosynthèse.</b> Un champignon n'est pas vert : il ne fabrique pas son sucre avec la lumière. Il doit se nourrir d'autres êtres vivants (vivants ou morts), comme nous.</li>
        <li><b>De la chitine, pas de cellulose.</b> Les parois de ses cellules contiennent de la <span class="mot" data-def="Une matière solide et souple. On la trouve dans la paroi des champignons et dans la carapace des insectes et des crustacés.">chitine</span>, comme la carapace des insectes et des crustacés (l'élytre du scarabée est fait de chitine durcie !). Les parois des plantes, elles, sont en cellulose.</li>
        <li><b>Il digère dehors.</b> On le voit à la page suivante.</li></ol>
        <p>Dans l'appli, remplis toute la colonne 🍄 (touche « ? » pour choisir oui ou non), puis vérifie : <b>une seule fois</b>, alors réfléchis à chaque case avec ce que tu viens de lire.</p>
        <div data-quand="verifie" class="cache"><p>Compte les points communs : le champignon ressemble <b>plus à l'animal</b> qu'à la plante !</p></div>
        ${vig('hanneton', 'crabe')}${RAPPEL}`,
      entree(app) { app.montrerTableau(); },
    },
    {
      chapitre: 'Plante ?', titre: 'Digérer… dehors !',
      texte: `<p>Toi, tu avales ta nourriture, puis tu la digères dans ton ventre. Le champignon fait <b>l'inverse</b> :</p>
        <ol><li>ses filaments envoient des <span class="mot" data-def="Des molécules qui découpent les grosses molécules de la nourriture en petits morceaux.">enzymes</span> <b>dehors</b>, sur sa nourriture (une feuille morte, du bois…) ;</li>
        <li>les enzymes la découpent en petits morceaux qui se dissolvent ;</li>
        <li>le champignon <b>absorbe</b> la nourriture dissoute à travers sa paroi.</li></ol>
        <button class="montre" data-action="digerer">Montre-moi</button>
        <p>C'est pour cela que les champignons sont de si bons <a href="livre.html?l=vivant/decomposeurs">recycleurs</a>.</p>
        ${RAPPEL}`,
      entree(app) { app.montrerDigestion(); },
      actions: { digerer(app) { app.digerer(); } },
    },
    {
      chapitre: 'Cousins', titre: 'Où ranger les champignons ?',
      texte: `<p>Sur cet arbre de parenté, deux êtres sont d'autant plus <b>cousins</b> que leurs branches se rejoignent haut (donc récemment).</p>
        <p>Les plantes et les animaux sont déjà placés. Où rangerais-tu les champignons, d'après le tableau de la page 2 ? Une seule réponse : choisis ci-dessous, ou touche la place dans l'appli.</p>
        <div data-hypothese="place"></div>
        ${RAPPEL}`,
      entree(app, livre) {
        const PLACES = { plantes: 'À côté des plantes', animaux: 'À côté des animaux', seul: 'Tout seul, à la base' };
        const h = placerHypothese(livre, {
          id: 'place', question: 'Avec qui les champignons sont-ils les plus proches cousins ?',
          rappel: ['Deux êtres sont d\'autant plus cousins qu\'ils ont de points communs (et que leur ADN se ressemble).', 'Dans ton tableau : pas de photosynthèse, de la chitine, des réserves en glycogène…'],
          choix: [{ v: 'plantes', t: PLACES.plantes, icone: '🌳' }, { v: 'animaux', t: PLACES.animaux, icone: '🪲' }, { v: 'seul', t: PLACES.seul, icone: '🍄' }],
          pourquoi: [
            { v: 'tableau', t: 'Dans le tableau, il a plus de points communs avec l\'animal', juste: true },
            { v: 'bouge', t: 'Il ne bouge pas et pousse dans le sol, comme une plante', retour: 'C\'est ce qu\'on croyait autrefois… mais les points communs « cachés » (chitine, pas de photosynthèse, glycogène) et l\'ADN disent autre chose.' },
            { v: 'part', t: 'C\'est un règne à part, il n\'a pas de cousin proche', retour: 'C\'est bien un règne à part… mais il a un cousin plus proche que les autres : les animaux.' },
          ],
          reponse: 'animaux',
          expliquer: () => 'Les scientifiques les rangent avec les animaux dans un même groupe : les <b>opisthocontes</b> (page suivante).',
          reveler: (pari) => { app.montrerArbre(pari); setTimeout(() => { if (livre.page === 3) app.montrerFinal(); }, 1200); },
          apres: (b) => { if (b.proche) livre.reussir('arbre'); livre.signaler('place', b.pari); },
        });
        app.montrerArbre(null, { onChoisir: (p) => { if (h.etat === 'question') h.parier(p); } });
        if (h.etat !== 'question') app.montrerFinal();
      },
    },
    {
      chapitre: 'Cousins', titre: 'Les opisthocontes',
      texte: `<p>Les champignons et les animaux forment ensemble le groupe des <span class="mot" data-def="Du grec « opisthios » (arrière) et « kontos » (perche, fouet).">opisthocontes</span>, qui veut dire « <b>fouet à l'arrière</b> » : chez eux, les cellules qui nagent (comme les spermatozoïdes des animaux, ou les spores de certains champignons d'eau) ont un seul <span class="mot" data-def="Un long fil qui bat comme un fouet pour faire avancer une cellule.">flagelle</span>, derrière.</p>
        <ul><li>Ce lien a été proposé en <b>1987</b> par le biologiste Thomas Cavalier-Smith, puis confirmé par la génétique.</li>
        <li>La chitine et la digestion à l'extérieur font partie de leurs points communs.</li>
        <li>Les champignons se sont séparés des plantes et des animaux il y a environ <b>1 milliard d'années</b>.</li></ul>
        <div class="encadre retiens">Un champignon n'est ni une plante ni un animal : c'est un <b>règne à part</b>, le règne des champignons (en latin <i>Fungi</i>)… et nos plus proches cousins sont plutôt eux que les arbres !</div>
        ${RAPPEL}`,
      entree(app) { app.montrerFinal(); },
    },
  ],
};
