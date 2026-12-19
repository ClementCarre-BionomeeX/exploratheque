// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page du livre « La lumière et les couleurs » (rayon Atomes) : clique chaque « Montre-moi »
// et les boutons de l'appli, relève les erreurs de la console, les débordements, les « undefined » et les images sans crédit.
// Puis joue les vrais gestes : prisme, arc-en-ciel, règle, ciel, lampes, écran, peintures, photons, flammes, LED, capteur, quiz.
// usage : node tests/atomes-lumiere.cjs http://127.0.0.1:8863 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const ID = 'lumiere-couleurs';

async function gestes(p) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
  const reussi = (cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
  const texte = (s) => p.textContent(s);
  // un curseur (input range) touché à la bonne place, comme avec le doigt
  const toucherCurseur = async (sel, v, min, max) => {
    const c = await p.$(sel); await c.scrollIntoViewIfNeeded();
    const b = await c.boundingBox();
    await p.mouse.click(b.x + 8 + ((v - min) / (max - min)) * (b.width - 16), b.y + b.height / 2);
    await p.waitForTimeout(80);
  };
  await p.evaluate(() => localStorage.clear());
  // 1. le prisme
  await aller(0);
  await p.click('.appli button:has-text("Allumer")');
  if (!/en couleurs/.test(await texte('.appli .q-sci'))) e.push('prisme : la lampe allumée ne parle pas des couleurs');
  await p.click('.appli button:has-text("2e prisme")');
  if (!(await reussi('prisme'))) e.push('prisme : le 2e prisme ne fait pas réussir');
  if (!(await p.$('.texte [data-quand=recompose]:not(.cache)'))) e.push('prisme : la conclusion ne se montre pas');
  // 2. l'arc-en-ciel : on range les sept couleurs, puis on vérifie une seule fois
  await aller(1);
  if (!(await p.locator('.appli button:has-text("Je vérifie")').isDisabled())) e.push('arc : on peut vérifier avant d\'avoir rangé les sept');
  await p.click('.lu-puce[data-c=violet]'); await p.click('.lu-puce[data-c=violet]'); // mis puis retiré
  if ((await p.$$('.lu-puce.lu-pris')).length) e.push('arc : retirer une couleur ne marche pas');
  // à l'envers : comparé, et la remarque sur le deuxième arc
  for (const c of ['violet', 'bleu', 'cyan', 'vert', 'jaune', 'orange', 'rouge']) await p.click(`.lu-puce[data-c=${c}]`);
  await p.click('.appli button:has-text("Je vérifie")');
  if (!/envers/.test(await texte('.appli .q-sci'))) e.push('arc : l\'arc à l\'envers n\'est pas expliqué');
  if (await reussi('arc')) e.push('arc : un arc à l\'envers fait réussir');
  await p.click('.appli button:has-text("Recommencer")');
  for (const c of ['rouge', 'orange', 'jaune', 'vert', 'cyan', 'bleu', 'violet']) await p.click(`.lu-puce[data-c=${c}]`);
  await p.click('.appli button:has-text("Je vérifie")');
  if (!(await reussi('arc'))) e.push('arc : l\'ordre juste ne fait pas réussir');
  // 3. la règle : d'abord l'hypothèse « le vert, combien de nm ? », puis vert, rouge, ultraviolet au curseur
  await aller(2);
  if (await p.isVisible('.texte button[data-action=vert]')) e.push('règle : « Montre-moi le vert » visible avant l\'hypothèse');
  await p.fill('[data-hypothese-id=vert-nm] .hyp-champ', '700'); await p.press('[data-hypothese-id=vert-nm] .hyp-champ', 'Enter');
  await p.click('[data-hypothese-id=vert-nm] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=vert-nm] .hyp-comparaison');
  if (!/500 à 565 nm/.test(await texte('[data-hypothese-id=vert-nm] .hyp-comparaison'))) e.push('règle : la comparaison ne donne pas la bande du vert');
  await toucherCurseur('.appli input[type=range]', 530, 300, 800);
  if (!/vert/.test(await texte('.lu-mesure'))) e.push(`règle : 530 nm n'est pas vert (${await texte('.lu-mesure')})`);
  await toucherCurseur('.appli input[type=range]', 690, 300, 800);
  if (!/rouge/.test(await texte('.lu-mesure'))) e.push('règle : 690 nm n\'est pas rouge');
  await toucherCurseur('.appli input[type=range]', 330, 300, 800);
  if (!/invisible/.test(await texte('.lu-mesure'))) e.push('règle : 330 nm n\'est pas invisible');
  if (!(await reussi('regle'))) e.push('règle : les trois défis ne font pas réussir');
  // 4. le ciel : la barre bleue, puis un coucher de soleil
  await aller(3);
  await p.click('.lu-barre[data-c=bleu]');
  if (!/bleu.*5 fois/.test(await texte('.lecture-phrase'))) e.push(`ciel : phrase du bleu (${await texte('.lecture-phrase')})`);
  const hb = await p.$$eval('.lu-barre > i', (b) => b.map((x) => x.getBoundingClientRect().height));
  if (!hb.every((x, i) => i === 0 || x < hb[i - 1])) e.push('ciel : les barres ne descendent pas du violet au rouge');
  await toucherCurseur('.appli input[aria-label="hauteur du Soleil"]', 2, 2, 80);
  if (!(await p.$('.texte [data-quand=coucher]:not(.cache)'))) e.push('ciel : le coucher de soleil ne montre pas la conclusion');
  // 5. la feuille sous la lampe rouge paraît noire
  await aller(4);
  await p.click('.lu-lampe[data-lampe=rouge]'); await p.click('.lu-objet[data-objet=feuille]');
  if (await p.getAttribute('.lu-objet[data-objet=feuille]', 'data-vu') !== 'noir') e.push('lampe : feuille sous lampe rouge pas noire');
  if (!/noir/.test(await texte('.appli .lu-pourquoi'))) e.push('lampe : l\'explication ne dit pas noir');
  await p.click('.lu-lampe[data-lampe=blanche]');
  if (await p.getAttribute('.lu-objet[data-objet=fraise]', 'data-vu') !== 'rouge') e.push('lampe : fraise pas rouge en lumière blanche');
  // 6. le défi : une prévision fausse est verrouillée et expliquée ; puis les bonnes réponses (nouveau joueur)
  await aller(5);
  await p.click('.lu-question[data-q="0"] .hyp-carte[data-v=rouge]');
  if (!(await p.locator('.lu-question[data-q="0"] .hyp-carte[data-v=noir]').isDisabled())) e.push('défi lampe : on peut changer de prévision');
  if (!/noir/.test(await texte('.lu-question[data-q="0"] .hyp-comparaison'))) e.push('défi lampe : l\'explication ne dit pas noir');
  await p.evaluate(() => window.livre.garder('hypotheses', window.livre.lire('hypotheses', []).filter((x) => !/^lampe-/.test(x.id))));
  await aller(4); await aller(5);
  for (const [i, r] of ['noir', 'noir', 'rouge', 'vert', 'bleu', 'noir'].entries()) await p.click(`.lu-question[data-q="${i}"] .hyp-carte[data-v=${r}]`);
  if (!(await reussi('lampe'))) e.push('défi lampe : six bonnes réponses ne font pas réussir');
  // 7. l'écran : d'abord l'hypothèse du bleu-vert, puis des curseurs à fond ou à zéro (touches Fin / Début)
  await aller(6);
  await p.click('[data-hypothese-id=cyan] .hyp-carte[data-v=vb]'); await p.click('[data-hypothese-id=cyan] .hyp-raison >> nth=0');
  await p.click('[data-hypothese-id=cyan] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=cyan] .hyp-comparaison');
  if (!/cyan|bleu-vert/.test(await texte('.lu-melange'))) e.push('écran : l\'hypothèse ne montre pas le bleu-vert');
  const regler = async (r, g, b) => { for (const [c, v] of [['rouge', r], ['vert', g], ['bleu', b]]) { await p.focus(`.appli input[data-c=${c}]`); await p.keyboard.press(v ? 'End' : 'Home'); } await p.waitForTimeout(80); };
  await regler(1, 1, 0);
  if (!/jaune/.test(await texte('.lu-melange'))) e.push('écran : rouge + vert ne fait pas jaune');
  await regler(0, 1, 1); await regler(1, 0, 1); await regler(1, 1, 1);
  if (!/blanc/.test(await texte('.lu-melange'))) e.push('écran : les trois ne font pas blanc');
  if (!(await reussi('ecran'))) e.push('écran : les quatre défis ne font pas réussir');
  // 8. les peintures (jaune déjà dans le pot)
  await aller(7);
  await p.click('.lu-pot[data-p=cyan]');
  if (!/vert/.test(await texte('.lu-melange'))) e.push('peintures : cyan + jaune ne fait pas vert');
  await p.click('.lu-pot[data-p=magenta]');
  if (!/noir/.test(await texte('.lu-melange'))) e.push('peintures : les trois ne font pas noir');
  await p.click('.lu-pot[data-p=jaune]');
  if (!/bleu/.test(await texte('.lu-melange'))) e.push('peintures : cyan + magenta ne fait pas bleu');
  await p.click('.lu-pot[data-p=cyan]'); await p.click('.lu-pot[data-p=jaune]');
  if (!/rouge/.test(await texte('.lu-melange'))) e.push('peintures : magenta + jaune ne fait pas rouge');
  if (!(await reussi('peinture'))) e.push('peintures : les quatre défis ne font pas réussir');
  // 9. les photons
  await aller(8);
  await p.click('.lu-barre[data-c=violet]');
  if (!/violet.*fois plus/.test(await texte('.lecture-phrase'))) e.push('photons : le violet devrait porter plus que le rouge');
  await p.click('.lu-barre[data-c=ir]');
  if (!/fois moins/.test(await texte('.lecture-phrase'))) e.push('photons : l\'infrarouge devrait porter moins');
  const hp = await p.$$eval('.lu-barre > i', (b) => b.map((x) => x.getBoundingClientRect().height));
  if (!hp.every((x, i) => i === 0 || x < hp[i - 1])) e.push('photons : les barres ne descendent pas de l\'ultraviolet à l\'infrarouge');
  // 10. les flammes
  await aller(9);
  for (const b of await p.$$('.lu-choix button')) await b.click();
  if (!(await reussi('flammes'))) e.push('flammes : les sept éléments ne font pas réussir');
  await p.click('.lu-choix button[data-sym=Na]');
  if (await p.getAttribute('.lu-carte-info a', 'href') !== 'livre.html?l=atomes/element&z=11&cle=atomes/element-11') e.push('flammes : lien vers la fiche du sodium');
  // 11. les LED
  await aller(10);
  for (const b of await p.$$('.lu-choix button')) await b.click();
  if (!(await reussi('leds'))) e.push('LED : toutes les LED ne font pas réussir');
  await p.click('.lu-choix button[data-led=infrarouge]');
  if (!/plus de 760/.test(await texte('.lu-carte-info'))) e.push('LED : infrarouge sans « plus de 760 »');
  if (!/gallium/.test(await texte('.lu-carte-info'))) e.push('LED : infrarouge sans gallium');
  // 12. le capteur : la lumière verte libère des électrons, l'infrarouge lointain non
  await aller(11);
  await p.click('[data-force="4"]'); await p.click('[data-lumiere=vert]');
  await p.waitForTimeout(2500);
  const nb = async () => +((await texte('.lu-compteur')).match(/\d+/) || [0])[0];
  if (!(await nb() > 0)) e.push('capteur : la lumière verte ne libère pas d\'électrons');
  await p.click('[data-lumiere=ir]'); await p.waitForTimeout(1800);
  const n1 = await nb(); await p.waitForTimeout(1500);
  if (await nb() !== n1) e.push('capteur : l\'infrarouge lointain libère des électrons');
  if (!/pas assez d'énergie/.test(await texte('.appli .q-sci'))) e.push('capteur : l\'infrarouge ne dit pas « pas assez d\'énergie »');
  // 13. la recette de la lumière vivante
  await aller(12);
  await p.click('.appli button:has-text("Mélanger")');
  if (!(await p.$('.lu-lueur.allume'))) e.push('vivant : la recette ne s\'allume pas');
  // 14. pigment, structure ou lumière
  await aller(13);
  await p.click('.lu-question[data-id=morpho] .hyp-carte[data-v=pigment]');
  if (!/Surprise/.test(await texte('.lu-question[data-id=morpho] .hyp-comparaison'))) e.push('trois façons : morpho = pigment n\'est pas une surprise expliquée');
  await p.evaluate(() => window.livre.garder('hypotheses', window.livre.lire('hypotheses', []).filter((x) => !/^facon-/.test(x.id))));
  await aller(12); await aller(13);
  for (const [id, f] of [['feuille', 'pigment'], ['morpho', 'structure'], ['charancon', 'structure'], ['paon', 'structure'], ['luciole', 'lumiere'], ['champignon', 'lumiere']]) await p.click(`.lu-question[data-id=${id}] .hyp-carte[data-v=${f}]`);
  if (!(await reussi('trois-facons'))) e.push('trois façons : les bonnes réponses ne font pas réussir');
  // 15. le résumé : les cartes réussies sont marquées, une carte ouvre sa page
  await aller(14);
  if ((await p.$$('.lu-carte')).length !== 10) e.push('résumé : il faut 10 cartes');
  if ((await p.$$('.lu-carte.lu-fait')).length !== 9) e.push(`résumé : ${(await p.$$('.lu-carte.lu-fait')).length} cartes réussies au lieu de 9`);
  await p.click('.lu-carte:has-text("arc-en-ciel")');
  if (await p.evaluate(() => window.livre.page) !== 1) e.push('résumé : la carte arc-en-ciel n\'ouvre pas la page 2');
  // liens vers les autres livres
  const liens = [];
  for (let k = 0; k < 15; k++) { await aller(k); liens.push(...await p.$$eval('.texte a[href^="livre.html"]', (a) => a.map((x) => x.getAttribute('href')))); }
  for (const x of ['livre.html?l=atomes/atome', 'livre.html?l=robots/jonction-pn#p5', 'livre.html?l=robots/jonction-pn#p6', 'livre.html?l=robots/fabriquer-led',
    'livre.html?l=robots/capteurs#p4', 'livre.html?l=vivant/bioluminescence', 'livre.html?l=vivant/couleurs-abysses', 'livre.html?l=vivant/couleurs-insectes',
    'livre.html?l=science/modeles#p12', 'livre.html?l=atomes/materiaux-anciens#p14']) if (!liens.includes(x)) e.push(`lien manquant : ${x}`);
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W === 1024 }); // 1024×768 : tablette tactile
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      p.on('request', (r) => { if (!r.url().startsWith(base)) errs.push('requête hors du site : ' + r.url()); });
      await p.goto(`${base}/livre.html?l=atomes/${ID}#p1`, { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear());
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(200);
        const verifier = async (quand) => {
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1}${quand} : déborde en largeur`);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1}${quand} : « null », « undefined » ou « NaN » affiché`);
        };
        await verifier('');
        for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
        await p.waitForTimeout(800); // les animations « Montre-moi »
        if (dossier) await p.screenshot({ path: `${dossier}/${ID}-p${i + 1}-montre-${W}x${H}.png` });
        for (const x of (await p.$$('.appli button')).slice(0, 12)) { await toucher(x); await p.waitForTimeout(50); }
        await p.waitForTimeout(300);
        await verifier(' (après les clics)');
        for (const img of await p.$$('.appli img, .texte img')) {
          const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
          if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
        }
        if (dossier) await p.screenshot({ path: `${dossier}/${ID}-p${i + 1}-${W}x${H}.png` });
      }
      if (W !== 800) { try { errs.push(...await gestes(p)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); } }
      console.log(`${W}×${H} ${ID} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
