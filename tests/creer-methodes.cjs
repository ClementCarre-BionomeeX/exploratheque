// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « 🛠️ Les méthodes des écrivains » (rayon Créer et raconter) :
// clique chaque « Montre-moi », des boutons de l'appli, vérifie que rien ne déborde en largeur, qu'il y a « 🔊 Lis-moi »,
// et relève les erreurs de la console. Puis des parcours précis (quiz, fil depuis la fin, dés, flocon, lipogramme,
// cadavre exquis, carnet, impression).
// usage : node tests/creer-methodes.cjs http://127.0.0.1:8844 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200) ; PARCOURS_SEUL=1 : seulement les parcours
const { chromium } = require('playwright');
const LIVRES = ['methode-jardinier', 'methode-fin', 'methode-debut', 'methode-flocon', 'methode-contraintes', 'methode-melanger'];
const A_EVITER = ['Supprimer', 'Imprimer', 'Effacer', 'Tout effacer', '🗑', 'Recommencer', 'Atelier BD', 'Lis-moi', 'Arrêter', 'Lecture coupée'];

const ouvrir = async (p, url) => { await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app); };
const texte = async (p, sel) => ((await p.$(sel)) ? p.textContent(sel) : '');

async function parcours(p, base) {
  const e = [];
  await ouvrir(p, `${base}/livre.html?l=creer/methode-jardinier#p5`);
  await p.evaluate(() => localStorage.clear());
  // --- Jardinier ou architecte : le quiz, tout « jardinier » ---
  await ouvrir(p, `${base}/livre.html?l=creer/methode-jardinier#p5`);
  for (let i = 0; i < 7; i++) {
    const r = await p.$$('.em-reponse');
    const choix = await Promise.all(r.map((x) => x.textContent()));
    const k = choix.findIndex((t) => /sentier|empiler|découvre|adores|surprises|ennuyeux|surprise/.test(t));
    if (k < 0) { e.push(`quiz : pas de réponse jardinier à la question ${i + 1}`); break; }
    await r[k].click();
  }
  if (!/jardinier/i.test(await texte(p, '.em-resultat h3'))) e.push(`quiz : résultat ${await texte(p, '.em-resultat h3')}`);
  if (Number(await p.inputValue('.em-curseur')) > 10) e.push('quiz : le curseur ne va pas du côté jardinier');
  if (!(await p.evaluate(() => window.livre.reussites().quiz))) e.push('quiz : réussite non gardée');
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  if (!(await p.$('.em-resultat'))) e.push('quiz : le résultat ne revient pas après rechargement');

  // --- Partir de la fin : choisir une fin, remonter, vérifier, relire ---
  await ouvrir(p, `${base}/livre.html?l=creer/methode-fin#p3`);
  await p.click('.texte button[data-action=nouvelle]');
  await p.click('.em-fin-choix >> nth=0');
  if (!/dragon/.test(await p.inputValue('.em-etape.fin textarea'))) e.push('fin : la fin choisie n\'est pas en bas du fil');
  await p.fill('.em-elements input', 'la clé dorée'); await p.click('.em-elements button:has-text("Ajouter")');
  await p.click('.appli button:has-text("Vérifier")');
  if (!/clé dorée/.test(await texte(p, '.em-verdict'))) e.push(`fin : la clé non plantée n'est pas signalée : ${await texte(p, '.em-verdict')}`);
  for (const s of ['Le dragon accepte et s\'installe parmi les livres.', 'Lina montre la bibliothèque au dragon.', 'Lina trouve une clé dorée qui ouvre la grotte du dragon.', 'Lina s\'ennuie : la bibliothèque va fermer.']) {
    await p.fill('.em-question textarea', s); await p.click('.em-question button:has-text("Ajouter avant")');
  }
  const ordre = await p.$$eval('.em-etape-texte', (xs) => xs.map((x) => x.value));
  if (!/s'ennuie/.test(ordre[0]) || !/gardien/.test(ordre.at(-1))) e.push(`fin : ordre du fil ${ordre.join(' / ')}`);
  if (!/préparé plus tôt/.test(await texte(p, '.em-verdict'))) e.push(`fin : la vérification ne se met pas à jour : ${await texte(p, '.em-verdict')}`);
  if (!(await p.evaluate(() => window.livre.reussites().fil))) e.push('fin : réussite « fil » non gardée');
  await p.click('.appli button:has-text("Lire dans l")');
  await p.waitForSelector('.em-etape.lue', { timeout: 2000 }).catch(() => e.push('fin : la lecture dans l\'ordre ne surligne rien'));
  await p.click('.appli button:has-text("Ranger dans mon carnet")');
  const carnet = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.creer.carnet') || '{}'));
  if (!carnet.plan || !carnet.plan.fin.some((x) => /gardien/.test(x))) e.push('fin : le fil n\'est pas rangé dans le carnet');
  await p.waitForTimeout(300);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  if ((await p.$$('.em-etape')).length !== 5) e.push('fin : le fil n\'est pas gardé après rechargement');

  // --- Partir du début : Et si, première scène, dé des surprises, bloqué, réécriture ---
  await ouvrir(p, `${base}/livre.html?l=creer/methode-debut#p2`);
  const q = await texte(p, '.em-grande-question');
  await p.click('.appli button:has-text("Je prends celle-là")');
  if (!(await texte(p, '.em-depart-choisi')).includes(q.trim())) e.push('début : le « Et si » choisi n\'est pas le départ');
  await p.evaluate(() => window.livre.allerA(4));
  await p.click('.texte button[data-action=scene]');
  await p.fill('.em-scene-carte textarea', 'Un matin, le nuage Pouf descend jusqu\'à la fenêtre de Léo.');
  await p.evaluate(() => window.livre.allerA(5));
  await p.click('.appli button:has-text("Dé des surprises")');
  await p.waitForTimeout(900);
  if ((await p.$$('.em-scene-carte')).length !== 2) e.push('début : le dé n\'ajoute pas de scène');
  if (!(await p.$('.em-scene-carte .em-badge'))) e.push('début : la scène du dé n\'a pas sa surprise');
  await p.click('.appli button:has-text("Je suis bloqué")');
  if (!/💡/.test(await texte(p, '.bulle'))) e.push('début : « Je suis bloqué » ne donne pas d\'astuce');
  await p.waitForTimeout(300);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  if (!/Pouf/.test(await p.inputValue('.em-scene-carte textarea'))) e.push('début : l\'histoire n\'est pas gardée');
  const carnet2 = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.creer.carnet') || '{}'));
  if (!carnet2.idees || !carnet2.idees.some((x) => x.texte === q.trim())) e.push('début : le départ n\'est pas rangé dans le carnet');
  await p.evaluate(() => window.livre.allerA(8));
  for (let k = 0; k < 4; k++) await p.click(`.em-outil >> nth=${k}`);
  if (!/frétiller/.test(await texte(p, '.em-phrase.reecrite')) || !(await p.evaluate(() => window.livre.reussites().reecriture))) e.push('début : l\'atelier de réécriture ne va pas au bout');

  // --- Le flocon : phrase, paragraphe, cartes, impression, BD ---
  await ouvrir(p, `${base}/livre.html?l=creer/methode-flocon#p3`);
  await p.fill('[data-champ=phrase]', 'Lou veut voir la neige.');
  if (await p.$('.em-conseils li:nth-child(2).ok')) e.push('flocon : le prénom « Lou » n\'est pas signalé');
  await p.fill('[data-champ=phrase]', 'Un hérisson timide veut voir la neige.');
  if ((await p.$$('.em-conseils li.ok')).length !== 2) e.push('flocon : la bonne phrase n\'est pas cochée');
  if (!(await p.$('.em-onglets button.fait'))) e.push('flocon : l\'étape 1 n\'est pas marquée faite');
  await p.evaluate(() => window.livre.allerA(3));
  for (let i = 0; i < 5; i++) await p.fill(`[data-champ=paragraphe-${i}]`, `Phrase ${i + 1} du hérisson.`);
  if (!/2 étapes/.test(await texte(p, '.em-flocon-tete'))) e.push(`flocon : le flocon ne grandit pas : ${await texte(p, '.em-flocon-tete')}`);
  await p.evaluate(() => window.livre.allerA(6));
  await p.click('.texte button[data-action=cartes]');
  if ((await p.$$('.em-carte-scene')).length !== 5) e.push('flocon : les cartes depuis le paragraphe ne sont pas 5');
  await p.click('.em-colonne[data-partie=fin] button[aria-label="Vers Milieu"]');
  if ((await p.$$('.em-colonne[data-partie=milieu] .em-carte-scene')).length !== 4) e.push('flocon : déplacer une carte vers le milieu ne marche pas');
  await p.waitForTimeout(300);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  if ((await p.$$('.em-colonne[data-partie=milieu] .em-carte-scene')).length !== 4) e.push('flocon : les cartes ne sont pas gardées');
  await p.evaluate(() => { window.print = () => { window.__imprime = true; }; });
  await p.click('.appli button:has-text("Imprimer")');
  await p.emulateMedia({ media: 'print' });
  const imp = await p.evaluate(() => ({ appel: !!window.__imprime, feuille: document.querySelector('.em-impression') && getComputedStyle(document.querySelector('.em-impression')).display, texte: document.querySelector('.em-impression')?.textContent || '', livre: getComputedStyle(document.querySelector('.double-page')).display }));
  if (!imp.appel || imp.feuille !== 'block' || imp.livre !== 'none' || !/hérisson timide/.test(imp.texte)) e.push(`flocon : impression ${JSON.stringify({ ...imp, texte: imp.texte.slice(0, 40) })}`);
  await p.emulateMedia({ media: 'screen' });
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  const bd = await p.evaluate(async () => {
    window.livre.app.pasDeNavigation = true;
    const a = await window.livre.app.envoyerBD();
    const F = await import('./rayons/creer/bd/format.js');
    const doc = await F.decoderDoc(a.split('#bd=')[1]);
    return { a, cases: doc.pages.flatMap((pg) => pg.cases).length, pb: F.validerDocument(doc), titre: doc.titre };
  });
  if (!/l=creer\/atelier-bd#bd=/.test(bd.a) || bd.cases !== 5 || bd.pb.length || !/hérisson/.test(bd.titre)) e.push(`flocon : squelette BD ${JSON.stringify(bd)}`);

  // --- Contraintes : d'abord l'estimation de la part des e (hypothèse d'abord), puis le lipogramme… ---
  await ouvrir(p, `${base}/livre.html?l=creer/methode-contraintes#p2`);
  await p.evaluate(() => window.livre.garder('hypotheses', []));
  await ouvrir(p, `${base}/livre.html?l=creer/methode-contraintes#p2`);
  if (await p.isVisible('.em-echantillon')) e.push('part des e : l\'échantillon est visible avant l\'hypothèse');
  if (await p.$('[data-hypothese-id="part-e"] .hyp-comparaison')) e.push('part des e : la réponse est visible avant l\'hypothèse');
  await p.fill('[data-hypothese-id="part-e"] .hyp-champ', '5'); await p.press('[data-hypothese-id="part-e"] .hyp-champ', 'Enter');
  await p.click('[data-hypothese-id="part-e"] .hyp-verrou');
  await p.waitForTimeout(150);
  const partE = await texte(p, '[data-hypothese-id="part-e"] .hyp-comparaison');
  if (!/Ton hypothèse : 5/.test(partE) || !/16 lettres sur 100/.test(partE)) e.push(`part des e : comparaison ${partE}`);
  if (!(await p.isVisible('.em-echantillon')) || (await p.$$('.em-echantillon mark')).length < 50) e.push('part des e : l\'échantillon surligné n\'apparaît pas après le verrou');
  await p.goto('about:blank');
  await ouvrir(p, `${base}/livre.html?l=creer/methode-contraintes#p3`);
  await p.fill('.em-lipo textarea', 'Le chat de mes voisins');
  if ((await p.$$('.em-rendu mark')).length !== 3) e.push(`lipogramme : ${(await p.$$('.em-rendu mark')).length} lettres surlignées au lieu de 3`);
  await p.fill('.em-lipo textarea', 'Un chat noir court dans un grand jardin plus loin.');
  if (!(await p.evaluate(() => window.livre.reussites()['lipo-e']))) e.push(`lipogramme : défi sans e non réussi : ${await texte(p, '.em-compte')}`);
  await p.evaluate(() => window.livre.allerA(3));
  await p.fill('.em-lipo textarea', 'Les rennes de Pépé mènent les belles perles.');
  if (!(await p.evaluate(() => window.livre.reussites()['lipo-ve']))) e.push(`voyelle unique : défi non réussi : ${await texte(p, '.em-compte')}`);
  await p.evaluate(() => window.livre.allerA(5));
  await p.click('.texte button[data-action=jouer]');
  for (const m of ['Le gentil dragon', 'chatouille', 'un nuage à la vanille', 'sous la mer']) {
    if (await p.$('.em-plie')) e.push('cadavre : la feuille est déjà pliée avant d\'écrire');
    await p.fill('.em-contraintes textarea', m); await p.click('.appli button:has-text("Plier et passer")');
    if (m !== 'sous la mer') { if (!(await p.$('.em-plie'))) e.push('cadavre : pas d\'écran « feuille pliée »'); if ((await texte(p, '.appli')).includes(m)) e.push('cadavre : le morceau précédent est visible'); await p.click('.appli button:has-text("je suis prêt")'); }
  }
  if (!/Le gentil dragon chatouille un nuage à la vanille sous la mer\./.test(await texte(p, '.em-revele'))) e.push(`cadavre : phrase finale ${await texte(p, '.em-revele')}`);
  await p.evaluate(() => window.livre.allerA(6));
  await p.click('.texte button[data-action=relais]');
  await p.fill('.em-contraintes textarea', 'Il était une fois une fusée en chocolat.'); await p.click('.appli button:has-text("Plier et passer")'); await p.click('.appli button:has-text("je suis prêt")');
  if (!/fusée en chocolat/.test(await texte(p, '.em-phrase'))) e.push('relais : la phrase d\'avant n\'est pas montrée');
  await p.fill('.em-contraintes textarea', 'Elle fondait au soleil.'); await p.click('.appli button:has-text("Plier et passer")'); await p.click('.appli button:has-text("je suis prêt")');
  if ((await texte(p, '.appli')).includes('fusée en chocolat')) e.push('relais : une phrase trop ancienne est visible');
  await p.fill('.em-contraintes textarea', 'Alors on l\'a mangée.'); await p.click('.appli button:has-text("On déplie")');
  if (!/fusée.*fondait.*mangée/.test(await texte(p, '.em-revele'))) e.push(`relais : histoire finale ${await texte(p, '.em-revele')}`);
  await p.evaluate(() => window.livre.allerA(7));
  await p.click('.appli button:has-text("Lancer les 9 dés")');
  const faces = await p.$$eval('.em-des .em-face', (xs) => xs.map((x) => x.textContent));
  if (faces.length !== 9 || faces.includes('🎲')) e.push(`dés : ${faces.join('')}`);

  // --- Mélanger : la recette, le carnet (rempli aussi par les autres livres), le plan vers la BD, l'impression ---
  await ouvrir(p, `${base}/livre.html?l=creer/methode-melanger#p2`);
  await p.click('.texte button[data-action=exemple]');
  if ((await p.$$('.em-recette li')).length < 3) e.push('carnet : la recette d\'exemple est vide');
  await p.click('.em-ingredient >> nth=6');
  if (!/flocon/.test(await texte(p, '.em-recette li:last-child'))) e.push('carnet : l\'ingrédient n\'est pas ajouté à la recette');
  await p.evaluate(() => window.livre.allerA(2));
  const idees = await p.$$eval('.em-liste-carnet li', (xs) => xs.map((x) => x.textContent).join(' | '));
  if (!/fusée|dragon|Et si|Dés/.test(idees)) e.push(`carnet : les idées rangées par les autres livres manquent : ${idees.slice(0, 80)}`);
  await p.fill('[data-champ=idee]', 'Et si les chaussettes perdues vivaient ensemble ?'); await p.click('.appli button:has-text("+ Ajouter")');
  await p.evaluate(() => window.livre.allerA(3));
  await p.fill('[data-champ=nom]', 'une sorcière distraite'); await p.fill('[data-champ=veut]', 'ouvrir une boulangerie'); await p.click('.appli .em-grille-champs button');
  if (!/sorcière distraite/.test(await texte(p, '.em-liste-carnet'))) e.push('carnet : personnage non ajouté');
  await p.evaluate(() => window.livre.allerA(5));
  if (!(await texte(p, '.em-colonne[data-partie=fin]')).includes('gardien')) e.push('carnet : le fil de « Partir de la fin » n\'est pas dans le plan');
  await p.fill('[data-champ=plan-milieu]', 'La sorcière rate son premier gâteau.'); await p.click('.em-colonne[data-partie=milieu] button[aria-label="Ajouter au Milieu"]');
  const bd2 = await p.evaluate(async () => { window.livre.app.pasDeNavigation = true; const a = await window.livre.app.envoyerBD(); const F = await import('./rayons/creer/bd/format.js'); const d = await F.decoderDoc(a.split('#bd=')[1]); return { n: d.pages.flatMap((pg) => pg.cases).length, pb: F.validerDocument(d) }; });
  if (bd2.n < 5 || bd2.pb.length) e.push(`carnet : plan vers BD ${JSON.stringify(bd2)}`);
  await p.waitForTimeout(300);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  if (!(await texte(p, '.em-colonne[data-partie=milieu]')).includes('premier gâteau')) e.push('carnet : le plan n\'est pas gardé');
  await p.evaluate(() => { window.print = () => {}; });
  await p.click('.appli button:has-text("Imprimer mon carnet")');
  await p.emulateMedia({ media: 'print' });
  const t2 = await p.evaluate(() => (getComputedStyle(document.querySelector('.em-impression')).display === 'block' ? document.querySelector('.em-impression').textContent : ''));
  if (!/sorcière distraite/.test(t2) || !/chaussettes/.test(t2)) e.push('carnet : l\'impression ne contient pas le carnet');
  await p.emulateMedia({ media: 'screen' });
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = process.env.PARCOURS_SEUL ? [] : w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const livres = process.env.LIVRES ? process.env.LIVRES.split(',') : LIVRES;
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (err) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of livres) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (err) => errs.push('pageerror: ' + err.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        p.on('dialog', (d) => d.accept());
        await ouvrir(p, `${base}/livre.html?l=creer/${id}#p1`);
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          if (!(await p.$('.texte .bouton-lire'))) errs.push(`page ${i + 1} : pas de bouton « Lis-moi »`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          await p.waitForTimeout(300);
          for (const x of (await p.$$('.appli button')).slice(0, 12)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          await p.waitForTimeout(250);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur après les clics`);
          if (!(await p.$('.texte .bouton-lire'))) errs.push(`page ${i + 1} : « Lis-moi » perdu après les clics`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = [];
    p.on('pageerror', (err) => errs.push('pageerror: ' + err.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    p.on('dialog', (d) => d.accept());
    errs.push(...await parcours(p, base));
    console.log(`parcours précis : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    total += errs.length;
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
