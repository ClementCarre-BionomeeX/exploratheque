// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord » dans la planche « Sortir du labyrinthe » (rayon Labyrinthes, règle de Clément du 19/12) :
// chaque hypothèse ajoutée : réponse cachée avant (texte, boutons, film bloqué), verrou unique, comparaison présente ;
// les jeux « un essai par pas » (main droite, craie, onde, A*) ne se rejouent pas jusqu'à la bonne case.
// Trois tailles, aucune erreur console.
// usage : node tests/lab-demarche-chemins.cjs http://127.0.0.1:8872 [largeur hauteur | - -] [dossier-captures]
const { lancer, ouvrir, hypothese } = require('./lab-demarche-outils.cjs');
// (le tableau des fabrications, long à calculer, est vérifié une fois dans tests/lab-chemins.cjs : il répond à l'hypothèse « arbre-glouton »)

/** Le film du lecteur « Sortir » est-il bloqué ? */
const lecteurBloque = (p) => p.evaluate(() => { const l = document.querySelector('.page-droite .ch-lecteur'); return !!l && l.classList.contains('ch-bloque') && [...l.querySelectorAll('button')].every((b) => b.disabled); });

async function film(p, e, livre, page, id, o) {
  await ouvrir(p, base(p), livre, page);
  if (!(await lecteurBloque(p))) e.push(`${livre} p${page} : le film n'est pas bloqué avant le verrou`);
  const c = await hypothese(p, e, id, o);
  if (await lecteurBloque(p)) e.push(`${livre} p${page} : le film reste bloqué après le verrou`);
  return c;
}
let BASE = '';
const base = () => BASE;

lancer('lab-demarche-chemins', async (p, b, e, capture) => {
  BASE = b;
  // --- Un seul chemin ---
  await ouvrir(p, b, 'labyrinthes/un-seul-chemin', 2);
  await hypothese(p, e, 'tresse-chemins', { choix: 'un', raison: 1, cache: ['.texte button[data-action="tresse"]', '.texte [data-quand="tresse"]'], comparaison: /Plusieurs/ });
  if (!/Deux chemins/.test(await p.textContent('.page-droite .etabli-info'))) e.push('un-seul-chemin p2 : le labyrinthe tressé n\'est pas montré');
  await film(p, e, 'labyrinthes/un-seul-chemin', 3, 'longueur', { nombre: 12, raison: 1, comparaison: /28 pas/ });
  await capture('usc-longueur');
  await ouvrir(p, b, 'labyrinthes/un-seul-chemin', 5);
  await hypothese(p, e, 'memes', { nombre: 3, raison: 1, cache: ['.texte button[data-action="tous"]'], comparaison: /9 méthodes/ });

  // --- La main sur le mur ---
  await film(p, e, 'labyrinthes/main-sur-le-mur', 2, 'pas-main', { nombre: 28, raison: 0, comparaison: /36 pas/ });
  await ouvrir(p, b, 'labyrinthes/main-sur-le-mur', 4);
  await hypothese(p, e, 'tour-haie', { choix: '1', raison: 1, cache: ['.texte button[data-action="tour"]', '.texte button[data-action="milieu"]', '.texte [data-quand="tour"]'], comparaison: /Deux fois/ });
  await ouvrir(p, b, 'labyrinthes/main-sur-le-mur', 5);
  await hypothese(p, e, 'rate', { choix: 'sort', raison: 1, cache: ['.texte button[data-action="rate"]'], comparaison: /tourne en rond/ });
  await ouvrir(p, b, 'labyrinthes/main-sur-le-mur', 6);
  await hypothese(p, e, 'pledge', { choix: 'rond', raison: 1, cache: ['.texte button[data-action="pledge"]'], comparaison: /trouve la sortie/ });
  await ouvrir(p, b, 'labyrinthes/main-sur-le-mur', 8);
  await hypothese(p, e, 'naif', { choix: 'sort', raison: 1, cache: ['.texte button[data-action="naif"]', '.texte [data-quand="naif"]'], comparaison: /tourne en rond/ });
  await capture('main-naif');

  // --- La craie de Trémaux ---
  await film(p, e, 'labyrinthes/tremaux', 2, 'traits', { choix: '3', raison: 1, comparaison: /Deux traits/ });
  await ouvrir(p, b, 'labyrinthes/tremaux', 4);
  await hypothese(p, e, 'pas-craie', { nombre: 110, raison: 0, cache: ['.texte button[data-action="piege"]'], comparaison: /34 pas/ });

  // --- Boucher les culs-de-sac ---
  await ouvrir(p, b, 'labyrinthes/culs-de-sac', 2);
  await hypothese(p, e, 'tours', { nombre: 33, raison: 0, cache: ['.texte button[data-action="ensemble"]', '.texte [data-quand="ensemble"]'], comparaison: /15 tours/ });
  await film(p, e, 'labyrinthes/culs-de-sac', 3, 'restent', { nombre: 2, raison: 1, comparaison: /29 cases/ });
  await ouvrir(p, b, 'labyrinthes/culs-de-sac', 5);
  await hypothese(p, e, 'tresse-reste', { choix: 'chemin', raison: 1, cache: ['.texte button[data-action="tresse"]'], comparaison: /Presque tout/ });

  // --- Le fil et l'onde ---
  await film(p, e, 'labyrinthes/profondeur-largeur', 3, 'cases-fil', { nombre: 29, raison: 0, comparaison: /35 cases/ });
  await film(p, e, 'labyrinthes/profondeur-largeur', 4, 'nombre-fromage', { nombre: 10, raison: 1, comparaison: /28 pas/ });
  await ouvrir(p, b, 'labyrinthes/profondeur-largeur', 6);
  await hypothese(p, e, 'plus-court', { nombre: 32, raison: 0, cache: ['.texte button[data-action="comparer"]'], comparaison: /16 pas/ });
  await ouvrir(p, b, 'labyrinthes/profondeur-largeur', 7);
  await hypothese(p, e, 'deux-ondes', { nombre: 150, raison: 0, cache: ['.texte button[data-action="deux"]'], comparaison: /63 cases/ });
  await capture('pl-deux-ondes');

  // --- A* ---
  await ouvrir(p, b, 'labyrinthes/a-etoile', 1);
  await hypothese(p, e, 'vrai-chemin', { choix: 'plus-court', raison: 1, cache: ['.texte button[data-action="voir"]', '.texte [data-quand="voir"]'], comparaison: /30 pas/ });
  await film(p, e, 'labyrinthes/a-etoile', 3, 'cases-etoile', { nombre: 15, raison: 0, comparaison: /31 cases/ });
  await ouvrir(p, b, 'labyrinthes/a-etoile', 5);
  await hypothese(p, e, 'salle', { nombre: 79, raison: 0, cache: ['.texte button[data-action="salleEtoile"]', '.texte button[data-action="etoile"]'], comparaison: /53 cases/ });
  await ouvrir(p, b, 'labyrinthes/a-etoile', 6);
  await hypothese(p, e, 'exagere', { choix: 'court', raison: 1, cache: ['.texte button[data-action="exagere"]', '.texte [data-quand="exagere"]'], comparaison: /plus long/ });
  await ouvrir(p, b, 'labyrinthes/a-etoile', 7);
  await hypothese(p, e, 'glouton', { choix: 'mieux', raison: 1, cache: ['.texte button[data-action="glouton"]', '.texte [data-quand="glouton"]'], comparaison: /plus long/ });
  await capture('etoile-glouton');

  // --- Les jeux « un seul essai par pas » : une faute est expliquée, la souris fait le bon pas, le bilan la compte ---
  const JEUX = [
    ['main-sur-le-mur', 3, `const im = app.dernier.im; if (im.courante === app.S.sortie) return null; return M.pasMainDroite(app.S.lab, im.courante, im.regard).v;`,
      `const im = app.dernier.im; const bon = M.pasMainDroite(app.S.lab, im.courante, im.regard).v; return app.S.lab.voisins(im.courante).find((v) => v.c !== bon).c;`],
    ['tremaux', 3, `const im = app.dernier.im; if (im.courante === app.S.sortie) return null; let e = M.tremauxDepart(app.S.depart); e = { ...e, c: im.courante }; return null;`, ''],
    ['profondeur-largeur', 5, `const im = app.dernier.im; if (!im.liste || !im.liste.length || im.chemin) return null; const s = (c) => im.dist[c]; const m = Math.min(...im.liste.map(s)); return im.liste.find((c) => s(c) === m);`,
      `const im = app.dernier.im; const s = (c) => im.dist[c]; const m = Math.min(...im.liste.map(s)); return im.liste.find((c) => s(c) > m) ?? null;`],
    ['a-etoile', 4, `const im = app.dernier.im; if (!im.liste || !im.liste.length || im.chemin) return null; return im.liste[0];`,
      `const im = app.dernier.im; const sc = (c) => im.scores[c].g + im.scores[c].h; const m = Math.min(...im.liste.map(sc)); return im.liste.find((c) => sc(c) > m) ?? null;`],
  ];
  for (const [id, page, juste, faux] of JEUX) {
    if (!faux) continue;
    await ouvrir(p, b, `labyrinthes/${id}`, page);
    const r = await p.evaluate(async ({ juste, faux }) => {
      const M = await import('./rayons/labyrinthes/chemins/chercheurs.js');
      const app = window.livre.app;
      const toucher = (c) => document.querySelector(`.page-droite [data-case="${c}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const bulle = () => document.querySelector('.bulle');
      // quelques pas justes (jusqu'à ce qu'une faute soit possible : une liste avec plusieurs scores), puis une faute
      const j = new Function('app', 'M', juste); const f = new Function('app', 'M', faux);
      let fc = null;
      for (let k = 0; k < 40; k++) { if (k >= 2) { fc = f(app, M); if (fc !== null && fc !== undefined) break; } const c = j(app, M); if (c === null || c === undefined) break; toucher(c); }
      const avant = app.dernier.im.courante ?? null; const listeAvant = (app.dernier.im.liste || []).length;
      if (fc === null || fc === undefined) return { pasDeFaute: true };
      toucher(fc);
      const tonFaute = bulle().className; const texteFaute = bulle().textContent;
      const apres = app.dernier.im.courante ?? null; const listeApres = (app.dernier.im.liste || []).length;
      const bouge = apres !== avant || listeApres !== listeAvant;
      for (let n = 0; n < 2000; n++) { const c = j(app, M); if (c === null || c === undefined) break; toucher(c); if (/\bbon\b/.test(bulle().className)) break; }
      return { tonFaute, texteFaute: texteFaute.slice(0, 200), bouge, fin: bulle().textContent, ton: bulle().className };
    }, { juste, faux });
    if (r.pasDeFaute) { e.push(`${id} : pas de faute possible pour le test`); continue; }
    if (!/erreur/.test(r.tonFaute)) e.push(`${id} : la faute n'est pas signalée (${r.tonFaute})`);
    if (!r.bouge) e.push(`${id} : après la faute, le jeu n'a pas avancé tout seul (on pourrait recliquer jusqu'à la bonne)`);
    const m = /(\d+) fois sur (\d+)/.exec(r.fin);
    if (!/\bbon\b/.test(r.ton) || !m || +m[1] >= +m[2]) e.push(`${id} : le bilan ne compte pas la faute (« ${r.fin.slice(0, 160)} »)`);
  }
  // Trémaux : une règle cassée → la souris prend un couloir permis
  await ouvrir(p, b, 'labyrinthes/tremaux', 3);
  const t = await p.evaluate(async () => {
    const M = await import('./rayons/labyrinthes/chemins/chercheurs.js');
    const app = window.livre.app; const { lab } = app.S;
    const toucher = (c) => document.querySelector(`.page-droite [data-case="${c}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    let e = M.tremauxDepart(app.S.depart);
    // avancer jusqu'à une case d'où un couloir ouvert n'est PAS permis, puis le prendre
    for (let k = 0; k < 200; k++) {
      const pm = M.tremauxPermis(lab, e);
      const interdit = lab.relieesA(e.c).find((v) => !pm.permis.includes(v));
      if (interdit !== undefined) {
        toucher(interdit);
        const ton = document.querySelector('.bulle').className; const ici = app.dernier.im.courante;
        return { ton, prisPermis: pm.permis.includes(ici), interditPas: ici !== interdit };
      }
      const c = pm.permis[0]; e = M.tremauxAller(e, c); toucher(c);
    }
    return null;
  });
  if (!t) e.push('tremaux : pas de règle cassable trouvée pour le test');
  else if (!/erreur/.test(t.ton) || !t.prisPermis || !t.interditPas) e.push(`tremaux : la faute ne fait pas prendre un couloir permis (${JSON.stringify(t)})`);

  // --- La course ---
  await ouvrir(p, b, 'labyrinthes/course', 1);
  if (!(await p.isDisabled('.cc-reglages button.principal'))) e.push('course : « Départ » marche avant l\'hypothèse');
  await hypothese(p, e, 'gagnant', { choix: 'culs-de-sac', raison: 1, comparaison: /Ce qui se passe|C'est bien/ });
  if (await p.isDisabled('.cc-reglages button.principal')) e.push('course : « Départ » reste éteint après le verrou');
  if (!(await p.$('[data-hypothese-id="gagnant"] .hyp-refaire'))) e.push('course : pas de « Une autre course »');
  else { await p.click('[data-hypothese-id="gagnant"] .hyp-refaire'); if (!(await p.isDisabled('.cc-reglages button.principal'))) e.push('course : « Départ » pas reverrouillé pour la manche suivante'); }
  await ouvrir(p, b, 'labyrinthes/course', 2);
  await hypothese(p, e, 'aveugles', { nombre: 9, raison: 1, comparaison: /4 chercheurs/ });
  await ouvrir(p, b, 'labyrinthes/course', 3);
  if (!(await p.isDisabled('.cc-partie:not(.cache) button.principal'))) e.push('course : « Lancer 200 fois » marche avant l\'hypothèse');
  await p.click('[data-hypothese-id="moyenne"] .hyp-carte[data-v="largeur"]'); await p.click('[data-hypothese-id="moyenne"] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id="moyenne"] .hyp-comparaison', { timeout: 90000 });
  if (!/Le glouton/.test(await p.textContent('[data-hypothese-id="moyenne"] .hyp-comparaison'))) e.push('course : le meilleur en moyenne n\'est pas le glouton');
  await capture('course-moyenne');
});
