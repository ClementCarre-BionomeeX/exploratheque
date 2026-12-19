// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : les dés qui tournent en rond (dés « non transitifs »)
import { el, nombre, pourcent } from '../../../commun/outils.js';
import { calculer, enNombre } from '../moteur/des.js';
import { creerSimulation, partObservee } from '../moteur/simulation.js';
import { creerGrille } from '../moteur/grille.js';
import { texteChance, dessinDe } from '../moteur/ui.js';
import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';

// Chaque jeu est rangé pour que chaque dé batte le SUIVANT (et le dernier bat le premier).
export const JEUX = {
  rond: [
    { nom: 'Rouge', faces: [2, 2, 4, 4, 9, 9], couleur: '#c0392b' },
    { nom: 'Bleu', faces: [1, 1, 6, 6, 8, 8], couleur: '#2f6db5' },
    { nom: 'Vert', faces: [3, 3, 5, 5, 7, 7], couleur: '#2e8b57' },
  ],
  efron: [
    { nom: 'Jaune', faces: [4, 4, 4, 4, 0, 0], couleur: '#c9a000' },
    { nom: 'Orange', faces: [3, 3, 3, 3, 3, 3], couleur: '#d07a00' },
    { nom: 'Violet', faces: [6, 6, 2, 2, 2, 2], couleur: '#7d4fb3' },
    { nom: 'Gris', faces: [5, 5, 5, 1, 1, 1], couleur: '#6b6052' },
  ],
};
const duel = (a, b) => calculer([a.faces, b.faces], 'duel');
const [ROUGE, BLEU, VERT] = JEUX.rond;
const tc = (f) => texteChance(f);
const moyDe = (d) => nombre(d.faces.reduce((s, x) => s + x, 0) / d.faces.length, 2);

function cercle(jeu) {
  const n = jeu.length, R = 105, C = 160;
  const pos = jeu.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [C + R * Math.cos(a), 140 + R * Math.sin(a)]; });
  let s = `<svg viewBox="0 0 320 280" class="cercle-des" role="img" aria-label="Chaque dé bat le suivant">
    <defs><marker id="fleche" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#5e3a1f"/></marker></defs>`;
  jeu.forEach((d, i) => {
    const [x1, y1] = pos[i], [x2, y2] = pos[(i + 1) % n];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), k = 38 / L;
    const f = duel(d, jeu[(i + 1) % n]).chance(1);
    s += `<line x1="${x1 + dx * k}" y1="${y1 + dy * k}" x2="${x2 - dx * k}" y2="${y2 - dy * k}" stroke="#5e3a1f" stroke-width="3" marker-end="url(#fleche)"/>`;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ox = mx - C, oy = my - 140, lo = Math.hypot(ox, oy) || 1;
    s += `<text x="${mx + (ox / lo) * 30}" y="${my + (oy / lo) * 30 + 5}" text-anchor="middle" font-size="15" fill="#5e3a1f">bat ${f.n}/${f.d}</text>`;
  });
  jeu.forEach((d, i) => {
    s += `<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="33" fill="${d.couleur}"/><text x="${pos[i][0]}" y="${pos[i][1] + 6}" text-anchor="middle" font-size="17" fill="#fff">${d.nom}</text>`;
  });
  return `${s}</svg>`;
}

export default {
  titre: 'Les dés qui tournent en rond',
  sousTitre: 'le meilleur dé n\'existe pas',

  monter(zone, livre) {
    const app = { jeu: 'rond', toi: 0 };
    const racine = el('div', { class: 'proba-app' });
    zone.append(racine);
    const zoneDes = el('div', { class: 'des-speciaux' });
    const resume = el('div', { class: 'score-duel' });
    const zoneGrille = el('div', { class: 'carte-appli' });
    const zoneCercle = el('div', { class: 'carte-appli' });
    const zoneSim = el('div');
    app.carteDes = el('div', { class: 'carte-appli' }, el('div', { class: 'etiquette' }, 'Choisis ton dé (l\'ordinateur choisit après toi) :'), zoneDes, resume);
    app.resume = resume; app.zoneCercle = zoneCercle; app.zoneGrille = zoneGrille;
    racine.append(
      app.carteDes,
      el('div', { class: 'proba-deux-col' }, zoneSim, el('div', {}, zoneGrille, zoneCercle)));

    app.grille = creerGrille(zoneGrille, {
      deA: ROUGE.faces, deB: VERT.faces, regle: 'duel',
      etiquette: (v) => (v > 0 ? '✔' : v < 0 ? '✘' : '='),
      couleur: (v) => (v > 0 ? 'var(--bon-doux)' : v < 0 ? 'var(--erreur-doux)' : 'var(--papier-ombre)'),
      surClic: ({ a, b, valeur }) => livre.dire(`Ton ${a} contre son ${b} : ${valeur > 0 ? 'tu gagnes' : valeur < 0 ? 'l\'ordinateur gagne' : 'égalité'}.`),
    });
    app.sim = creerSimulation(zoneSim, {
      source: duel(ROUGE, VERT).source(), titre: 'Duels', pari: false /* les paris se font dans « 🔬 Mon hypothèse » */, axeX: 'qui gagne le duel', unite: ['duel', 'duels', 'Premier duel'],
      sujet: (v) => (v > 0 ? 'Tu as gagné' : v < 0 ? 'L\'ordinateur a gagné' : 'Il y a eu égalité'),
      aide: ['Ici, il n\'y a que <b>trois colonnes</b> : l\'ordinateur gagne, égalité, tu gagnes. Avec ces dés, deux dés n\'ont jamais le même nombre : l\'<b>égalité est impossible</b>, sa colonne reste vide (×).'],
      surLancer: (i) => { app.grille.allumer(i.dernier.valeurs); livre.signaler('duel', i); },
      surPari: (v) => livre.signaler('pari', v),
    });

    app.regler = (nouv = {}) => {
      Object.assign(app, nouv);
      const jeu = JEUX[app.jeu];
      app.toi = Math.min(app.toi, jeu.length - 1);
      const lui = (app.toi - 1 + jeu.length) % jeu.length; // le dé qui bat le tien
      app.de = jeu[app.toi]; app.adv = jeu[lui];
      zoneDes.replaceChildren(...jeu.map((d, i) => el('button', {
        class: `de-special${i === lui ? ' adversaire' : ''}`, 'aria-pressed': String(i === app.toi),
        onclick: () => { app.regler({ toi: i }); livre.signaler('choix', d.nom); },
      }, el('div', { class: 'nom', style: { color: d.couleur } }, d.nom, i === app.toi ? ' (toi)' : i === lui ? ' (ordi)' : ''),
      el('div', { class: 'faces' }, ...d.faces.map((x) => el('b', {}, String(x)))))));
      app.res = duel(app.de, app.adv);
      const g = app.res.chance(1), p = app.res.chance(-1);
      resume.innerHTML = `<span>Toi : <b style="color:${app.de.couleur}">${app.de.nom}</b> — Ordi : <b style="color:${app.adv.couleur}">${app.adv.nom}</b></span>
        <span>Tu gagnes ${tc(g)} des duels, l'ordi ${tc(p)}.</span>`;
      app.grille.changer({ deA: app.de.faces, deB: app.adv.faces, nomA: 'toi', nomB: 'ordi', aideNoms: [`dé ${app.de.nom} (toi)`, `dé ${app.adv.nom} (ordi)`],
        aideCouleurs: 'Dans chaque case : <b>✔</b> (vert) = ton dé est plus grand, tu gagnes ; <b>✘</b> (rose) = l\'ordinateur gagne ; <b>=</b> = égalité.', titre: `Les 36 duels possibles : ${app.de.nom} (lignes) contre ${app.adv.nom} (colonnes). ✔ = tu gagnes.` });
      app.sim.changerSource({
        ...app.res.source(),
        etiquette: (v) => (v > 0 ? `Toi (${app.de.nom})` : v < 0 ? `Ordi (${app.adv.nom})` : 'égalité'),
        afficherTirage: (t) => el('span', { class: 'sim-des' }, dessinDe(t.valeurs[0], app.de.faces), ' contre ', dessinDe(t.valeurs[1], app.adv.faces),
          el('span', { class: 'sim-egal' }, t.valeur > 0 ? ' → tu gagnes' : t.valeur < 0 ? ' → l\'ordi gagne' : ' → égalité')),
      }, { titre: `Duels : ${app.de.nom} contre ${app.adv.nom}` });
      zoneCercle.innerHTML = `<div class="titre-appli">Qui bat qui ?</div>${cercle(jeu)}<p class="proba-note">Comment lire : une <b>flèche</b> va du dé gagnant vers le dé qu'il bat le plus souvent. « bat 5/9 » veut dire qu'il gagne <b>5 duels sur 9</b>, en moyenne.</p>`;
    };
    app.regler();
    return app;
  },

  pages: pagesAvecVoiles([
    {
      chapitre: 'Comprendre',
      titre: 'Trois dés bizarres',
      texte: `
        <p>Voici trois dés spéciaux, avec des nombres inhabituels sur leurs faces :</p>
        <ul>
          <li><b style="color:${ROUGE.couleur}">Rouge</b> : 2, 2, 4, 4, 9, 9</li>
          <li><b style="color:${BLEU.couleur}">Bleu</b> : 1, 1, 6, 6, 8, 8</li>
          <li><b style="color:${VERT.couleur}">Vert</b> : 3, 3, 5, 5, 7, 7</li>
        </ul>
        <p>Les trois ont <b>la même moyenne</b> : ${moyDe(ROUGE)}. Le jeu : chacun choisit un dé, on lance, <b>le plus grand nombre gagne</b>.</p>
        <div data-hypothese="meilleur"></div>
        <p data-quand="hypothese-meilleur" class="cache">Réponse surprenante : <b>aucun</b> ! Quel que soit le dé que tu choisis, il existe un autre dé qui le bat le plus souvent. Les pages suivantes le montrent.</p>`,
      entree(app, livre) {
        app.regler({ jeu: 'rond', toi: 0 });
        hypotheseDes(livre, app, {
          id: 'meilleur', question: 'À ton avis, quel est le <b>meilleur</b> dé (celui qui gagne le plus souvent contre n\'importe quel autre) ?',
          rappel: ['Même moyenne pour les trois : 5.', 'Dans un duel, on gagne si son nombre est plus grand, peu importe de combien.'],
          choix: [{ v: 'Rouge', t: 'Rouge' }, { v: 'Bleu', t: 'Bleu' }, { v: 'Vert', t: 'Vert' }, { v: 'aucun', t: 'Aucun : chacun est battu par un autre' }],
          pourquoi: [
            { v: 'neuf', t: 'Celui qui a le plus gros nombre (le 9 du Rouge)', retour: 'Le 9 gagne à coup sûr… mais le Rouge a aussi deux petits 2 qui perdent presque toujours.' },
            { v: 'sage', t: 'Celui qui n\'a ni très petit ni très grand (le Vert)', retour: 'Le Vert bat bien le Rouge… mais le Bleu bat le Vert !' },
            { v: 'moyenne', t: 'Même moyenne, donc ils se valent', retour: 'Même moyenne… et pourtant ils ne se valent pas deux à deux : chacun est battu par un autre.' },
          ],
          reponse: 'aucun', voile: [app.resume, app.zoneCercle],
          motResultat: 'La réponse',
        });
      },
    },
    {
      titre: 'Un duel',
      texte: `
        <p>Tu prends le <b style="color:${ROUGE.couleur}">Rouge</b>. L'ordinateur, malin, prend le <b style="color:${VERT.couleur}">Vert</b>.</p>
        <p>La grille montre les 6 × 6 = 36 duels possibles. ✔ = tu gagnes, ✘ = l'ordinateur gagne.</p>
        <ul>
          <li>Ton 9 bat tout : 2 lignes entières de ✔ (12 cases).</li>
          <li>Ton 4 ne bat que les 3 du Vert.</li>
          <li>Ton 2 ne bat rien.</li>
        </ul>
        <div data-hypothese="cases-rouge"></div>
        <div data-quand="hypothese-cases-rouge" class="cache">
        <p>Ton 4 bat les deux 3 du Vert, et il y a deux 4 : 4 cases. Total : 12 + 4 = 16 cases pour toi, 20 pour l'ordinateur. Il gagne ${tc(duel(VERT, ROUGE).chance(1))} des duels.</p>
        <p>Le graphique « Duels » a seulement <b>trois colonnes</b> : « l'ordi gagne », « égalité » et « tu gagnes ». Chaque duel joué fait monter d'un cran la barre du gagnant ; la règle de gauche dit <b>combien de duels</b> chacun a gagnés. La colonne « égalité » reste vide (×) : ces dés n'ont jamais le même nombre.</p>
        <button class="montre" data-action="rouge" data-apres="cases-rouge">Montre-moi Rouge contre Vert</button></div>`,
      entree(app, livre) {
        app.regler({ jeu: 'rond', toi: 0 });
        hypotheseDes(livre, app, {
          id: 'cases-rouge', question: 'Sur les 36 cases de la grille, combien de ✔ pour toi (Rouge contre Vert) ?',
          rappel: ['Rouge : 2, 2, 4, 4, 9, 9. Vert : 3, 3, 5, 5, 7, 7.'],
          nombre: { min: 0, max: 36, pas: 1, depart: 18, unite: 'cases' }, tolerance: 0,
          pourquoi: [
            { v: 'compter', t: 'J\'additionne ce que gagne chaque face du Rouge', juste: true },
            { v: 'moitie', t: 'La moitié : même moyenne', retour: 'Même moyenne ne veut pas dire autant de duels gagnés : le 9 gagne de beaucoup, mais ça ne compte qu\'une fois.' },
          ],
          reponse: 16, voile: [app.resume, app.zoneCercle, app.zoneGrille, [app.sim.racine, 'proba-voile-exact']],
        });
      },
      actions: { rouge(app) { app.regler({ jeu: 'rond', toi: 0 }); } },
    },
    {
      titre: 'Ça tourne en rond',
      texte: `
        <p>Le Vert bat le Rouge. Change de dé : est-ce que l'ordinateur trouve toujours un dé qui te bat ?</p>
        <div data-hypothese="contre-bleu"></div>
        <div data-quand="hypothese-contre-bleu" class="cache">
        <ul>
          <li><b style="color:${ROUGE.couleur}">Rouge</b> bat <b style="color:${BLEU.couleur}">Bleu</b> : ${tc(duel(ROUGE, BLEU).chance(1))} ;</li>
          <li><b style="color:${BLEU.couleur}">Bleu</b> bat <b style="color:${VERT.couleur}">Vert</b> : ${tc(duel(BLEU, VERT).chance(1))} ;</li>
          <li><b style="color:${VERT.couleur}">Vert</b> bat <b style="color:${ROUGE.couleur}">Rouge</b> : ${tc(duel(VERT, ROUGE).chance(1))}.</li>
        </ul>
        <button class="montre" data-action="bleu" data-apres="contre-bleu">Je prends Bleu</button> <button class="montre" data-action="vert" data-apres="contre-bleu">Je prends Vert</button>
        <p>D'habitude, si A bat B et B bat C, alors A bat C. Ici, non : c'est comme <b>pierre-feuille-ciseaux</b>, ça tourne en rond. Les savants disent que ces dés sont <span class="mot" data-def="« Transitif » : quand A bat B et B bat C, alors A bat C. Ces dés ne marchent pas comme ça, d'où le « non ».">non transitifs</span>.</p></div>`,
      entree(app, livre) {
        app.regler({ jeu: 'rond', toi: 1 });
        hypotheseDes(livre, app, {
          id: 'contre-bleu', question: 'Tu prends le <b style="color:#2f6db5">Bleu</b> (1, 1, 6, 6, 8, 8). Quel dé l\'ordinateur va-t-il prendre pour te battre ?',
          rappel: ['Rouge : 2, 2, 4, 4, 9, 9. Vert : 3, 3, 5, 5, 7, 7.', 'Page d\'avant : le Vert bat le Rouge.'],
          choix: [{ v: 'Rouge', t: 'Le Rouge' }, { v: 'Vert', t: 'Le Vert' }],
          pourquoi: [
            { v: 'vert-fort', t: 'Le Vert a battu le Rouge, donc c\'est le plus fort', retour: 'C\'est le piège : le Vert bat le Rouge, mais pas le Bleu. Les dés tournent en rond.' },
            { v: 'compter', t: 'Je compte les duels gagnés face par face', juste: true },
          ],
          reponse: 'Rouge', voile: [app.carteDes, app.zoneCercle, app.zoneGrille, [app.sim.racine, 'proba-voile-exact']],
        });
      },
      actions: { bleu(app) { app.regler({ jeu: 'rond', toi: 1 }); }, vert(app) { app.regler({ jeu: 'rond', toi: 2 }); } },
      quand: { choix(nom, livre, app) { livre.dire(`Tu prends ${nom} → l'ordinateur prend ${app.adv.nom}, et gagne ${tc(app.res.chance(-1))} des duels.`); } },
    },
    {
      chapitre: 'Simuler',
      titre: 'Un duel ou mille duels',
      texte: `
        <p>Sur <b>un</b> duel, tout peut arriver : avec le Rouge, tu fais 9 et tu gagnes. Lance une fois pour voir.</p>
        <button class="montre" data-action="un">Un duel</button>
        <div data-hypothese="mille-duels"></div>
        <div data-quand="hypothese-mille-duels" class="cache">
        <p>Sur <b>beaucoup</b> de duels, l'ordinateur gagne environ ${pourcent(5 / 9)} du temps. Ce n'est pas énorme… mais c'est <b>prévisible</b>, et au bout du compte il gagne presque toujours la partie.</p>
        <button class="montre" data-action="quatre" data-apres="mille-duels">4 courses de 1 000 duels</button>
        <p data-quand="beaucoup" class="cache">Les quatre courses ont toutes l'ordinateur devant : sur beaucoup de duels, le dé qui bat le tien finit toujours par gagner.</p></div>`,
      entree(app, livre) {
        app.regler({ jeu: 'rond', toi: 0 }); app.sim.mettreCourses(1);
        hypotheseDes(livre, app, {
          id: 'mille-duels', question: 'Rouge (toi) contre Vert (l\'ordi), <b>1 000 duels</b>. Combien l\'ordinateur en gagnera-t-il ?',
          rappel: ['Sur la grille : 20 cases sur 36 pour l\'ordinateur.'],
          nombre: { min: 0, max: 1000, pas: 10, depart: 500, unite: 'duels' }, tolerance: 40,
          pourquoi: [
            { v: 'grille', t: '20 sur 36 de 1 000 : un peu plus de la moitié', juste: true },
            { v: 'tous', t: 'Presque tous : il a le meilleur dé', retour: 'Il gagne plus souvent, mais pas tout le temps : ton 9 gagne toujours.' },
            { v: 'moitie', t: 'La moitié : c\'est le hasard', retour: 'Chaque duel est au hasard, mais les dés ne sont pas pareils : 20 cases sur 36, ça penche.' },
          ],
          voile: [app.resume, app.zoneCercle, [app.sim.racine, 'proba-voile-exact']],
          reveler: async (v, { restaure }) => {
            if (restaure) return undefined;
            app.sim.mettreCourses(1);
            const course = app.course = {};
            for (let i = 0; i < 10 && app.course === course; i++) await app.sim.lancer(100);
            const c = app.sim.courses()[0];
            return Math.round(partObservee(c, (x) => x < 0) * c.lancers);
          },
          expliquer: () => `Le calcul : 20/36 de 1 000, environ ${Math.round(1000 * 20 / 36)}.`,
        });
      },
      sortie(app) { app.course = null; app.sim.mettreCourses(1); }, // arrête les 1 000 duels en cours
      actions: {
        un(app) { app.course = null; app.sim.mettreCourses(1); app.sim.lancer(1); },
        async quatre(app) {
          const course = app.course = {};
          app.sim.mettreCourses(4);
          for (let i = 0; i < 10 && app.course === course; i++) await app.sim.lancer(100);
        },
      },
      quand: {
        duel(i, livre) {
          const parts = i.courses.map((c) => partObservee(c, (v) => v < 0));
          if (i.n === 1 && i.lancers === 1) livre.dire(i.dernier.valeur > 0 ? 'Tu gagnes ce duel ! Un duel, c\'est imprévisible.' : 'L\'ordinateur gagne ce duel.');
          else livre.dire(`L'ordinateur gagne : ${parts.map((p) => `<b>${pourcent(p)}</b>`).join(' · ')} (exact : ${pourcent(5 / 9)})`);
          if (i.lancers >= 500 && i.courses.length > 1) livre.signaler('beaucoup');
        },
      },
    },
    {
      titre: 'La moyenne ne dit pas tout',
      texte: `
        <p>Les trois dés ont tous ${moyDe(ROUGE)} de moyenne. Pourtant, en duel, ils ne se valent pas deux à deux.</p>
        <p>Le <b style="color:${ROUGE.couleur}">Rouge</b> a un très gros 9, mais aussi deux petits 2. Le <b style="color:${VERT.couleur}">Vert</b> est « sage » : 3, 5, 7. Contre le Rouge, le Vert gagne souvent un peu, et perd rarement de beaucoup… mais dans un duel, gagner de beaucoup ne rapporte pas plus !</p>
        <div class="encadre retiens">Dans un duel, ce qui compte, c'est <b>combien de fois</b> on gagne, pas <b>de combien</b>.</div>`,
      entree(app) { app.regler({ jeu: 'rond', toi: 0 }); }, // la case allumée par le dernier duel s'éteint
    },
    {
      chapitre: 'Efron',
      titre: 'Les quatre dés d\'Efron',
      texte: `
        <p>Un savant américain, Bradley Efron, a inventé quatre dés encore plus forts :</p>
        <ul>${JEUX.efron.map((d) => `<li><b style="color:${d.couleur}">${d.nom}</b> : ${d.faces.join(', ')}</li>`).join('')}</ul>
        <div data-hypothese="efron"></div>
        <div data-quand="hypothese-efron" class="cache">
        <p>Le Jaune bat l'Orange dès qu'il fait 4 : <b>4 faces sur 6</b>, 2 fois sur 3. Et chacun bat le suivant <b>2 fois sur 3</b> !</p>
        <button class="montre" data-action="efron" data-apres="efron">Montre-moi les dés d'Efron</button>
        <ul>${JEUX.efron.map((d, i) => { const s = JEUX.efron[(i + 1) % 4]; return `<li><b style="color:${d.couleur}">${d.nom}</b> (${d.faces.join(', ')}) bat <b style="color:${s.couleur}">${s.nom}</b> : ${tc(duel(d, s).chance(1))}</li>`; }).join('')}</ul>
        <p>Essaie les quatre dés et simule 10 000 duels à chaque fois.</p></div>`,
      entree(app, livre) {
        app.regler({ jeu: 'efron', toi: 1 });
        hypotheseDes(livre, app, {
          id: 'efron', question: 'L\'Orange fait <b>toujours 3</b>. Sur 6 lancers du Jaune (4, 4, 4, 4, 0, 0), combien de fois bat-il l\'Orange, en moyenne ?',
          rappel: ['Le plus grand nombre gagne le duel.'],
          nombre: { min: 0, max: 6, pas: 1, depart: 3, unite: 'fois sur 6' }, tolerance: 0,
          pourquoi: [
            { v: 'faces', t: 'Je compte les faces du Jaune plus grandes que 3', juste: true },
            { v: 'moyenne', t: 'Le Jaune a une moyenne de 2,67, moins que 3 : il perd', retour: 'Sa moyenne est plus petite… mais ce qui compte, c\'est combien de fois il gagne : 4 faces sur 6.' },
          ],
          reponse: 4, voile: [app.carteDes, app.zoneCercle, app.zoneGrille, [app.sim.racine, 'proba-voile-exact']],
        });
      },
      sortie(app) { app.regler({ jeu: 'rond', toi: 0 }); },
      actions: { efron(app) { app.regler({ jeu: 'efron', toi: 1 }); } },
      quand: { choix(nom, livre, app) { livre.dire(`Tu prends ${nom} → l'ordinateur prend ${app.adv.nom} et gagne ${tc(app.res.chance(-1))} des duels.`); } },
    },
    {
      chapitre: 'À retenir',
      titre: 'Ce qu\'on a appris',
      texte: `
        <div class="encadre retiens"><ul>
          <li>Avec ces dés spéciaux, il n'y a <b>pas de meilleur dé</b> : chacun est battu par un autre, comme à pierre-feuille-ciseaux.</li>
          <li>Celui qui choisit <b>en second</b> peut toujours prendre le dé qui bat celui de l'autre.</li>
          <li>Un duel est imprévisible ; mille duels, non : le dé le plus fort gagne ${tc(duel(VERT, ROUGE).chance(1))} des fois (ou 2/3 avec les dés d'Efron).</li>
          <li>La moyenne ne suffit pas pour savoir qui gagne un duel.</li>
        </ul></div>
        <div class="encadre defi">Essaie chacun des dés, ceux d'Efron compris : trouves-tu un dé que l'ordinateur n'arrive pas à battre ?</div>`,
      entree(app) { app.regler({ jeu: 'rond' }); },
    },
  ]),
};
