// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page du livre « C'est quoi, un atome ? » (rayon Atomes) : clique chaque « Montre-moi »,
// les boutons de l'appli, et relève les erreurs de la console, les débordements et les « NaN ».
// Puis joue les vrais gestes : le pari du zoom, les particules, la balance, le constructeur et ses défis,
// les électrons du dehors, tous les niveaux de « qui se tient la main ».
// usage : node tests/atomes-atome.cjs http://127.0.0.1:8874 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768 tactile, 800×1200)
const { chromium } = require('playwright');
const A_EVITER = ['Solution', 'Remplir']; // le bouton 💡 ne compte pas ; l'animation est testée à part

async function gestes(p) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
  const reussi = (cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
  const clic = async (sel) => { await p.locator(sel).first().click(); await p.waitForTimeout(60); };
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });

  // le pari du zoom : 7 fois, puis le zoom va jusqu'à l'atome
  await aller(1);
  if (await p.isVisible('.texte [data-quand=zoom-atome]')) e.push('zoom : la réponse se voit avant l\'hypothèse');
  await p.fill('[data-hypothese-id=zooms] .hyp-champ', '3'); await p.press('[data-hypothese-id=zooms] .hyp-champ', 'Enter');
  await clic('[data-hypothese-id=zooms] .hyp-raison >> nth=0');
  await clic('[data-hypothese-id=zooms] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=zooms] .hyp-comparaison', { timeout: 5000 });
  if (!/7 zooms/.test(await p.textContent('[data-hypothese-id=zooms] .hyp-comparaison'))) e.push(`zoom : comparaison ${await p.textContent('[data-hypothese-id=zooms] .hyp-comparaison')}`);
  await p.waitForTimeout(2500);
  if (!(await reussi('zoom'))) e.push('zoom : le pari ne mène pas à l\'atome');
  if (!/100 picomètres/.test(await p.textContent('.atm-largeur'))) e.push(`zoom : fenêtre finale ${await p.textContent('.atm-largeur')}`);
  // zoomer à la main jusqu'au noyau
  await aller(0);
  for (let k = 0; k < 12; k++) { await clic('.appli button:has-text("Zoomer")'); await p.waitForTimeout(350); }
  if (!/noyau/.test(await p.textContent('.atm-voit'))) e.push('zoom : le noyau n\'est pas au bout');
  if (!(await p.locator('.appli button:has-text("Zoomer")').isDisabled())) e.push('zoom : on peut zoomer au-delà du noyau');

  // le cheveu : un million (la réponse est cachée avant le pari)
  await aller(2);
  if (await p.isVisible('.texte [data-quand=hypothese-cheveu]')) e.push('cheveu : la réponse se voit avant le pari');
  await clic('[data-hypothese-id=cheveu] .hyp-reperes button:has-text("mille")');
  await clic('[data-hypothese-id=cheveu] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=cheveu] .hyp-comparaison');
  if (!/1\s000 fois plus grand/.test(await p.textContent('[data-hypothese-id=cheveu] .hyp-comparaison'))) e.push(`cheveu : comparaison ${await p.textContent('[data-hypothese-id=cheveu] .hyp-comparaison')}`);
  if (!/un million/.test(await p.textContent('.texte [data-quand=hypothese-cheveu]'))) e.push('cheveu : la réponse n\'apparaît pas');
  await clic('.atm-objet:has-text("grain")');
  if (!/10\s000\s000 atomes/.test((await p.textContent('.atm-resultat')).replace(/[  ]/g, ' '))) e.push(`combien : grain → ${await p.textContent('.atm-resultat')}`);

  // les particules : un proton, un neutron, un électron
  await aller(4);
  for (const t of ['proton', 'neutron', 'electron']) await p.locator(`.atm-atome .atm-${t}`).first().click({ force: true });
  if (!(await reussi('particules'))) e.push('particules : pas trouvées');

  // la balance : d'abord l'hypothèse (la réponse est cachée avant), puis 1 000 + 8 × 100 + 3 × 10 + 6 × 1 = 1 836
  await aller(5);
  if (await p.isVisible('.texte [data-quand="hypothese-balance"]')) e.push('balance : la réponse se voit avant l\'hypothèse');
  await clic('[data-hypothese-id=balance] .hyp-reperes button:has-text("100")');
  await clic('[data-hypothese-id=balance] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=balance] .hyp-comparaison');
  if (!/fois plus grand/.test(await p.textContent('[data-hypothese-id=balance] .hyp-comparaison'))) e.push('balance : la comparaison manque');
  if (!(await p.isVisible('.texte [data-quand="hypothese-balance"]'))) e.push('balance : la réponse ne s\'affiche pas après l\'hypothèse');
  await clic('.appli button:has-text("+ 1 000")');
  for (let k = 0; k < 8; k++) await clic('.appli button:has-text("+ 100")');
  for (let k = 0; k < 3; k++) await clic('.appli button:has-text("+ 10"):not(:has-text("+ 100")):not(:has-text("+ 1 000"))');
  for (let k = 0; k < 6; k++) await clic('.appli .rangee button >> text="+ 1"');
  if (!(await reussi('balance'))) e.push(`balance : pas droite (${await p.textContent('.atm-compte')})`);

  // la frise : chaque carte a son texte (comment / ce que ça change), la photo du savant (créditée, agrandissable) et le dessin du modèle
  await aller(await p.evaluate(() => window.livre.pages.findIndex((x) => x.titre === 'Qui a trouvé quoi ?')));
  const ans = ['1897', '1911', '1920', '1932'];
  for (let i = 0; i < ans.length; i++) {
    await p.locator(`.atm-frise-pt[data-i="${i}"]`).click({ force: true });
    await p.waitForTimeout(120);
    const c = await p.evaluate(() => { const x = document.querySelector('.atm-carte-frise'); const img = x.querySelector('.atm-frise-tete img'); return {
      t: x.textContent, img: !!img && img.complete && img.naturalWidth > 0, credit: !!x.querySelector('figcaption .credit a[href*="commons.wikimedia.org"]'),
      dessin: !!x.querySelector('.atm-frise-dessin svg circle'), lien: !!x.querySelector('a[href^="livre.html?l=science/modeles#p"]'), sources: x.querySelectorAll('a.source-sci').length,
      deborde: x.scrollWidth > x.clientWidth + 1 }; });
    if (!c.t.includes(ans[i]) || !/Comment il l'a trouvé/.test(c.t) || !/Ce que ça change/.test(c.t)) e.push(`frise ${ans[i]} : texte incomplet`);
    if (!c.img || !c.credit) e.push(`frise ${ans[i]} : photo ou crédit absent`);
    if (!c.dessin) e.push(`frise ${ans[i]} : pas de dessin du modèle`);
    if (!c.lien) e.push(`frise ${ans[i]} : pas de lien vers « Tous les modèles sont faux… »`);
    if (c.sources < 3) e.push(`frise ${ans[i]} : ${c.sources} sources seulement`);
    if (c.deborde) e.push(`frise ${ans[i]} : la carte déborde`);
  }
  await p.locator('.atm-frise-tete img').click();
  if (!(await p.isVisible('.zoom-image .zoom-image-credit'))) e.push('frise : la photo ne s\'ouvre pas en grand avec son crédit');
  await p.keyboard.press('Escape');

  // le constructeur : régler par les boutons + et −
  const regler = async (cible) => {
    for (const [k, nom] of [['p', 'proton'], ['n', 'neutron'], ['e', 'électron']]) {
      for (let g = 0; g < 40; g++) {
        const v = await p.evaluate((c) => window.livre.app.etatAtome[c], k);
        if (v === cible[k]) break;
        await p.click(`.appli button[aria-label="${v < cible[k] ? 'ajouter' : 'enlever'} un ${nom}"]`);
      }
    }
  };
  await aller(7);
  await regler({ p: 6, n: 6, e: 6 });
  if (!/carbone/.test(await p.textContent('.atm-resultat'))) e.push('constructeur : 6 protons ne donnent pas du carbone');
  if (!(await p.isVisible('.texte [data-quand=carbone]'))) e.push('constructeur : le défi carbone ne s\'affiche pas');
  await aller(8);
  await regler({ p: 11, n: 12, e: 10 });
  if (!(await reussi('ion'))) e.push('ion : le sodium +1 n\'est pas reconnu');
  if (!/ion positif \(\+1\)/.test(await p.textContent('.atm-resultat'))) e.push('ion : « ion positif (+1) » non affiché');
  // combien de neutrons : le graphique (un point par noyau stable), toucher un point
  await aller(9);
  const nbPoints = await p.$$eval('.atm-vallee .atm-stable', (c) => c.length);
  if (nbPoints !== 251) e.push(`vallée : ${nbPoints} points stables au lieu de 251`);
  if (!(await p.isVisible('.appli .aide-lire summary'))) e.push('vallée : pas de « Comment lire »');
  await clic('.texte button[data-action=noyau][data-z="26"]');
  if (!/Fer.*26 protons.*30 neutrons/.test(await p.textContent('.atm-resultat'))) e.push(`vallée : fer → ${await p.textContent('.atm-resultat')}`);
  const pt = await p.$('.atm-vallee .atm-stable[data-z="79"]');
  const bb = await pt.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await p.waitForTimeout(80);
  if (!/79 protons.*118 neutrons/.test(await p.textContent('.atm-resultat'))) e.push(`vallée : toucher l'or → ${await p.textContent('.atm-resultat')}`);
  // ton hypothèse : le graphique est caché avant ; une seule réponse ; le commentaire compare à la nature
  await aller(10);
  if (await p.isVisible('.atm-hypo-graphe')) e.push('hypothèse : le graphique se voit avant l\'hypothèse');
  if (!(await p.isDisabled('.atm-hypo-verifier'))) e.push('hypothèse : on peut vérifier sans rien avoir dit');
  const essai = async (z, regle, n, attendu) => {
    await p.evaluate((x) => window.livre.app.hypoTirer(x), z);
    await clic(`.atm-hypo-regle[data-regle="${regle}"]`);
    await p.fill('.atm-hypo-nombre', String(n));
    await clic('.atm-hypo-verifier');
    const t = await p.textContent('.atm-hypo-reponse');
    if (!attendu.test(t)) e.push(`hypothèse ${z}/${n} : « ${t} »`);
    if (!(await p.isVisible('.atm-hypo-graphe')) || !(await p.$('.atm-vallee-etoile'))) e.push(`hypothèse ${z} : pas de graphique ou pas d'étoile après`);
    if (!(await p.isDisabled('.atm-hypo-verifier')) || !(await p.isDisabled('.atm-hypo-nombre'))) e.push(`hypothèse ${z} : on peut répondre deux fois`);
  };
  await essai(26, 'egal', 30, /Tu as dit 30, la nature en met 28, 30, 31 ou 32.*ta règle marche bien ici/);
  await essai(79, 'egal', 79, /Tu as dit 79, la nature en met 118.*la règle « 1,5 fois » marche mieux : elle donne 119/);
  await essai(8, 'autre', 12, /Tu as dit 12.*« autant » donnerait 8/);
  if (!(await reussi('hypothese'))) e.push('hypothèse : trois essais ne sont pas comptés');
  if (!(await p.isVisible('.texte [data-quand=hypotheses]'))) e.push('hypothèse : le message des trois essais ne s\'affiche pas');
  await clic('.atm-hypo-autre');
  if (await p.isVisible('.atm-hypo-graphe')) e.push('hypothèse : le graphique reste visible pour le nouvel élément');

  // le constructeur dit si le nombre de neutrons est comme dans la nature
  await aller(11);
  await regler({ p: 6, n: 8, e: 6 });
  if (!/un peu trop de neutrons/.test(await p.textContent('.atm-resultat'))) e.push(`constructeur : carbone 14 → ${await p.textContent('.atm-resultat')}`);
  await regler({ p: 6, n: 6, e: 6 });
  if (!/comme dans la nature/.test(await p.textContent('.atm-resultat'))) e.push('constructeur : carbone 12 pas « comme dans la nature »');

  await aller(12);
  await regler({ p: 2, n: 2, e: 2 });
  await regler({ p: 8, n: 8, e: 8 });
  await regler({ p: 17, n: 18, e: 18 });
  if (!(await reussi('constructeur'))) e.push(`défis du constructeur : ${await p.textContent('.atm-defis')}`);

  // les couches : le sodium rempli électron par électron
  await aller(13);
  await clic('.texte button[data-action=remplir]');
  await p.waitForTimeout(11 * 450 + 600);
  if (!/2 \+ 8 \+ 1/.test(await p.textContent('.atm-resultat'))) e.push(`couches : sodium ${await p.textContent('.atm-resultat')}`);
  // « Et après ? » : le lien remplace « Après, c'est plus compliqué »
  if (await p.$('.texte .etg-lien-apres') === null || /plus compliqué/.test(await p.textContent('.texte'))) e.push('couches : pas de lien « Et après ? »');
  await p.click('.texte .etg-lien-apres');
  await p.waitForTimeout(300);
  if (await p.evaluate(() => window.livre.pages[window.livre.page].titre) !== 'Et après ? Des étagères dans les couches') e.push('« Et après ? » : le lien ne mène pas à la bonne page');
  // la 4e couche : hypothèse d'abord (la réponse et la règle sont cachées), une seule réponse
  if (await p.isVisible('.texte [data-quand="hypothese-couche4"]') || /32 places/.test(await p.textContent('.appli'))) e.push('couche 4 : la réponse se voit avant l\'hypothèse');
  await p.fill('[data-hypothese-id=couche4] .hyp-champ', '26'); await p.press('[data-hypothese-id=couche4] .hyp-champ', 'Enter');
  await clic('[data-hypothese-id=couche4] .hyp-raison >> nth=1');
  await clic('[data-hypothese-id=couche4] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=couche4] .hyp-comparaison');
  if (!/32 places/.test(await p.textContent('[data-hypothese-id=couche4] .hyp-comparaison'))) e.push(`couche 4 : comparaison ${await p.textContent('[data-hypothese-id=couche4] .hyp-comparaison')}`);
  if (!(await p.isVisible('.texte [data-quand="hypothese-couche4"]')) || !/2 × n × n/.test(await p.textContent('.texte [data-quand="hypothese-couche4"]'))) e.push('couche 4 : la règle 2 × n × n n\'apparaît pas');
  if (!/32 places/.test(await p.textContent('.appli'))) e.push('couche 4 : l\'appli ne montre pas l\'étagère f');
  if (!(await p.isDisabled('[data-hypothese-id=couche4] .hyp-champ'))) e.push('couche 4 : on peut répondre deux fois');
  // le 19e électron : l'immeuble est bloqué avant l'hypothèse, puis 4s
  await aller(await p.evaluate(() => window.livre.pages.findIndex((x) => x.titre === 'Quelle étagère d\'abord ?')));
  if (await p.isVisible('.texte [data-quand="hypothese-etagere19"]')) e.push('19e électron : la réponse se voit avant l\'hypothèse');
  if (!(await p.locator('.appli button:has-text("+1")').isDisabled())) e.push('19e électron : on peut avancer l\'immeuble avant l\'hypothèse');
  if (!/argon/.test(await p.textContent('.etg-info'))) e.push('19e électron : l\'immeuble ne part pas de l\'argon');
  await p.locator('.etg-t[data-z="40"]').click();
  if (/zirconium/.test(await p.textContent('.etg-info'))) e.push('19e électron : le tableau répond avant l\'hypothèse');
  await clic('[data-hypothese-id=etagere19] .hyp-carte[data-v="3d"]');
  await clic('[data-hypothese-id=etagere19] .hyp-raison >> nth=1');
  await clic('[data-hypothese-id=etagere19] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=etagere19] .hyp-comparaison', { timeout: 6000 });
  if (!/4s/.test(await p.textContent('[data-hypothese-id=etagere19] .hyp-comparaison'))) e.push('19e électron : la comparaison ne dit pas 4s');
  if (await p.locator('[data-hypothese-id=etagere19] .hyp-carte:not([disabled])').count() > 1) e.push('19e électron : on peut répondre deux fois');
  await p.waitForTimeout(400);
  if (!/potassium/.test(await p.textContent('.etg-info')) || !/4s¹/.test(await p.textContent('.etg-info'))) e.push(`19e électron : après l'hypothèse, ${await p.textContent('.etg-info')}`);
  if (await p.$$eval('.etg-case.plein[data-etagere="4s"]', (c) => c.length) !== 1 || await p.$$eval('.etg-case.plein[data-etagere="3d"]', (c) => c.length) !== 0) e.push('19e électron : l\'immeuble n\'a pas posé l\'électron sur 4s');
  // les exceptions : chrome et cuivre, marqués
  await clic('.texte button[data-action=voir][data-z="24"]');
  if (!/Exception/.test(await p.textContent('.etg-info')) || await p.$$eval('.etg-case.saute-vers', (c) => c.length) !== 1) e.push('chrome : l\'exception n\'est pas montrée');
  await clic('.texte button[data-action=voir][data-z="29"]');
  if (!/pleine/.test(await p.textContent('.etg-info'))) e.push('cuivre : « pleine » absent');
  // le tableau : toucher l'or (79), une exception ; puis l'oganesson (118)
  await p.locator('.etg-t[data-z="79"]').click();
  if (!/or \(79/.test(await p.textContent('.etg-info')) || !/Exception/.test(await p.textContent('.etg-info'))) e.push('tableau : toucher l\'or ne montre pas l\'exception');
  await p.locator('.etg-t[data-z="118"]').click();
  if (!/7p⁶/.test(await p.textContent('.etg-info'))) e.push('tableau : oganesson sans 7p⁶');
  if (await p.$$eval('.etg-case.plein', (c) => c.length) !== 118) e.push('oganesson : toutes les places ne sont pas pleines');
  // remplir électron par électron jusqu'au fer
  await p.locator('.etg-t[data-z="26"]').click();
  await clic('.appli button:has-text("Remplir")');
  await p.waitForTimeout(4500);
  if (!/fer/.test(await p.textContent('.etg-info')) || !/3d⁶/.test(await p.textContent('.etg-info'))) e.push(`remplir : ${await p.textContent('.etg-info')}`);
  // les diagonales
  await clic('.texte button[data-action=diagonales]');
  await p.waitForTimeout(19 * 380 + 500);
  if ((await p.textContent('.etg-ordre')).replace(/\s/g, '') !== '1s→2s→2p→3s→3p→4s→3d→4p→5s→4d→5p→6s→4f→5d→6p→7s→5f→6d→7p') e.push(`diagonales : ${await p.textContent('.etg-ordre')}`);
  if (!(await p.isVisible('.appli .aide-lire summary:has-text("diagonales")'))) e.push('diagonales : pas de « Comment lire »');
  if (await p.evaluate(() => [...document.querySelectorAll('.appli svg')].some((x) => x.getBoundingClientRect().right > window.innerWidth + 1))) e.push('étagères : un dessin déborde');

  // un seul électron dehors : H, Li, Na, K
  await aller(16);
  for (const z of [1, 3, 11, 19]) await clic(`.atm-mini-case[data-z="${z}"]`);
  if (!(await reussi('un-dehors'))) e.push('électrons du dehors : les 4 ne sont pas trouvés');

  // qui réagit le plus fort avec l'eau ? d'abord l'hypothèse (une seule), puis l'observation et la rangée des pas
  await aller(await p.evaluate(() => window.livre.pages.findIndex((x) => x.titre === 'Une couche pleine : tranquille')));
  if (await p.isVisible('.texte [data-quand="hypothese-eau"]')) e.push('eau : la réponse se voit avant l\'hypothèse');
  await clic('[data-hypothese-id=eau] .hyp-carte[data-v=magnesium]');
  await clic('[data-hypothese-id=eau] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=eau] .hyp-comparaison');
  if (!/Le sodium.*presque tout le monde/.test(await p.textContent('[data-hypothese-id=eau] .hyp-comparaison'))) e.push(`eau : comparaison ${await p.textContent('[data-hypothese-id=eau] .hyp-comparaison')}`);
  if (await p.$$eval('.appli .atm-ion-barre', (b) => b.length) !== 3) e.push('eau : le graphique des efforts n\'a pas ses 3 barres');
  if (await p.$$eval('.appli .atm-ecran .atm-ecran-electron', (b) => b.length) !== 6) e.push('eau : le dessin de l\'écran n\'a pas 1 + 2 + 3 électrons du dehors');
  if (await p.$$eval('.appli .atm-ecran-boite .aide-lire summary', (b) => b.length) !== 2) e.push('eau : pas de « Comment lire » sous le dessin et le graphique');
  if (!(await p.isVisible('.texte [data-quand="hypothese-eau"]'))) e.push('eau : l\'observation n\'apparaît pas');
  if (await p.$$eval('.texte .atm-pas-case', (c) => c.map((x) => x.querySelector('span').textContent).join('')) !== '12343210') e.push('eau : la rangée des pas est fausse');
  if (await p.evaluate(() => { const r = document.querySelector('.texte .atm-pas'); return r.scrollWidth > r.clientWidth + 1; })) e.push('eau : la rangée des pas déborde');

  // et si le sodium avait 12 électrons ? la mesure est cachée avant l'hypothèse
  await aller(await p.evaluate(() => window.livre.pages.findIndex((x) => x.titre === 'Et si on ajoutait un électron au sodium ?')));
  if (await p.isVisible('.texte [data-quand="hypothese-sodide"]') || await p.$('.appli .atm-sodide-mesure .atm-efforts')) e.push('sodide : la réponse se voit avant l\'hypothèse');
  await clic('[data-hypothese-id=sodide] .hyp-carte[data-v=moins]');
  await clic('[data-hypothese-id=sodide] .hyp-raison >> nth=1');
  await clic('[data-hypothese-id=sodide] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=sodide] .hyp-comparaison');
  if (!(await p.isVisible('.texte [data-quand="hypothese-sodide"]'))) e.push('sodide : la réponse n\'apparaît pas');
  if ((await p.$$eval('.appli .atm-efforts text.atm-ion-val', (t) => t.map((x) => x.textContent.replace(/\s/g, '')).join(','))) !== '53,496,738') e.push('sodide : barres 53 / 496 / 738 absentes');
  if (!/12/.test(await p.textContent('[data-hypothese-id=sodide] .hyp-regle'))) e.push('sodide : le retour sur la raison choisie manque');
  if (await p.locator('[data-hypothese-id=eau] .hyp-carte:not([disabled])').count() > 1) e.push('eau : on peut répondre deux fois');

  // au milieu : le silicium partage ; bore + azote ressemble au carbone
  await aller(await p.evaluate(() => window.livre.pages.findIndex((x) => x.titre === 'Au milieu de la rangée : partager')));
  if (await p.isVisible('.texte [data-quand="hypothese-milieu"]')) e.push('milieu : la réponse se voit avant l\'hypothèse');
  await clic('[data-hypothese-id=milieu] .hyp-carte[data-v=donne]');
  await clic('[data-hypothese-id=milieu] .hyp-raison >> nth=1');
  await clic('[data-hypothese-id=milieu] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=milieu] .hyp-comparaison');
  if (!/partage/.test(await p.textContent('[data-hypothese-id=milieu] .hyp-comparaison'))) e.push('milieu : la comparaison ne dit pas « partage »');
  if (!(await p.isVisible('.texte [data-quand="hypothese-milieu"] .atm-facons-bande'))) e.push('milieu : la bande donner / partager / prendre manque');
  if (await p.evaluate(() => { const r = document.querySelector('.texte .atm-facons'); return r.scrollWidth > r.clientWidth + 1; })) e.push('milieu : la rangée déborde');
  await aller(await p.evaluate(() => window.livre.pages.findIndex((x) => x.titre === 'Bore + azote = deux carbones ?')));
  if (await p.isVisible('.texte [data-quand="hypothese-bn"]') || await p.$$eval('.appli .atm-cousin-atome[data-e="B"]', (c) => c.length)) e.push('bn : la réponse se voit avant l\'hypothèse');
  await clic('[data-hypothese-id=bn] .hyp-carte[data-v=carbone]');
  await clic('[data-hypothese-id=bn] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=bn] .hyp-comparaison');
  if (!(await p.$$eval('.appli .atm-cousin-atome[data-e="B"]', (c) => c.length)) || !(await p.$$eval('.appli .atm-cousin-atome[data-e="N"]', (c) => c.length))) e.push('bn : les dessins du nitrure de bore n\'apparaissent pas');
  if (await p.$$eval('.appli .atm-cousin', (c) => c.length) !== 4) e.push('bn : il faut 4 dessins (graphite, BN feuillets, diamant, BN cubique)');

  // le jeu : tous les niveaux, avec les vrais touchers
  await aller(22);
  const nb = await p.$$eval('.atm-niveaux button', (b) => b.length);
  for (let i = 0; i < nb; i++) {
    await p.locator('.atm-niveaux button').nth(i).click();
    const sol = await p.evaluate(async () => { const C = await import('./rayons/atomes/atome/calculs.js'); return C.resoudre(C.NIVEAUX[window.livre.app.jeuEtat.i].atomes); });
    for (const l of sol) for (let k = 0; k < l.n; k++) {
      await p.locator(`.atm-pion[data-i="${l.a}"]`).click({ force: true });
      await p.locator(`.atm-pion[data-i="${l.b}"]`).click({ force: true });
    }
    if (!/Bravo/.test(await p.textContent('.atm-resultat'))) e.push(`jeu, niveau ${i + 1} : pas réussi`);
  }
  if (!(await reussi('mains'))) e.push('jeu : tous les niveaux ne sont pas comptés');
  // défaire un trait : toucher le trait
  await p.locator('.atm-lien').first().click({ force: true });
  if (/Bravo/.test(await p.textContent('.atm-resultat'))) e.push('jeu : toucher un trait ne le défait pas');

  // donner : le sodium devient +1, le chlore −1
  await aller(24);
  await clic('.texte button[data-action=donne]');
  const t = await p.textContent('.appli');
  if (!/ion positif \(\+1\)/.test(t) || !/ion négatif \(−1\)/.test(t)) e.push('donner : les ions ne s\'affichent pas');

  // le bilan : toutes les réussites cochées
  await aller(26);
  const coches = await p.$$eval('.atm-bilan li.fait', (l) => l.length);
  if (coches !== 8) e.push(`bilan : ${coches} réussites sur 8`);

  // les liens vers les autres livres
  const liens = await p.evaluate(() => { const r = []; for (let i = 0; i < window.livre.pages.length; i++) { window.livre.allerA(i); r.push(...[...document.querySelectorAll('.texte a[href]')].map((a) => a.getAttribute('href'))); } return [...new Set(r)]; });
  for (const attendu of ['gros-livres/atelier-chimie/#atomes', 'gros-livres/atelier-chimie/#molecules', 'livre.html?l=science/modeles#p12', 'livre.html?l=science/vrai-ou-utile', 'livre.html?l=robots/semi-conducteurs#p3', 'livre.html?l=atomes/materiaux-anciens#p9', 'livre.html?l=atomes/tableau#p4']) {
    if (!liens.includes(attendu)) e.push(`lien absent : ${attendu}`);
  }
  for (const l of liens.filter((x) => x.startsWith('livre.html'))) {
    const r = await p.request.get(new URL(l.replace(/#.*/, ''), p.url()).href.replace(/livre\.html\?l=([a-z-]+)\/([a-z0-9-]+).*/, 'rayons/$1/livres/$2.js'));
    if (!r.ok()) e.push(`lien vers un livre absent : ${l}`);
  }
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h, false]] : [[1280, 800, false], [1024, 768, true], [800, 1200, false]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H, tactile] of tailles) {
      const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: tactile, isMobile: false });
      const p = await ctx.newPage();
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      await p.goto(`${base}/livre.html?l=atomes/atome#p1`, { waitUntil: 'networkidle' });
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(200);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
        if (dossier) await p.screenshot({ path: `${dossier}/atome-p${i + 1}-${W}x${H}.png` });
        for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
        for (const x of (await p.$$('.appli button')).slice(0, 14)) {
          const t = (await x.textContent()) || '';
          if (A_EVITER.some((m) => t.includes(m))) continue;
          await toucher(x); await p.waitForTimeout(60);
        }
        await p.waitForTimeout(300);
        if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} (après les clics) : déborde en largeur`);
        for (const img of await p.$$('.appli img, .texte img')) {
          const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
          if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
        }
        // les boutons de l'appli sont assez gros pour un doigt
        const petits = await p.$$eval('.appli button', (bs) => bs.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 40).map((x) => x.textContent.trim()));
        if (petits.length) errs.push(`page ${i + 1} : boutons trop petits (${petits.slice(0, 3).join(', ')})`);
      }
      try { errs.push(...await gestes(p)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
      console.log(`${W}×${H}${tactile ? ' tactile' : ''} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
