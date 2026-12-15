// SPDX-License-Identifier: LGPL-3.0-or-later
// « Nord, sud : qui attire qui ? » (livre Comment tourne un moteur) : dans les 4 combinaisons,
// les lettres DESSINÉES face à face, le résultat (attire / repousse) et le texte doivent dire la même chose.
// usage : node tests/robots-aimants.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8790';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  await p.goto(`${base}/livre.html?l=robots/moteur#p2`);
  await p.waitForSelector('text=Nord, sud : qui attire qui ?');
  const svg = p.locator('svg[aria-label="deux aimants posés sur une table"]');
  const lettres = async () => svg.locator('text.lettre-aimant').allTextContents();
  const nom = { N: 'nord', S: 'sud' };
  const vus = new Set();
  for (const [g, d] of [[false, false], [false, true], [true, true], [true, false]]) {
    // remettre dans l'état voulu
    let f = await p.evaluate(() => document.querySelector('svg[aria-label="deux aimants posés sur une table"]').dataset.face);
    const voulu = `${g ? 'N' : 'S'}-${d ? 'S' : 'N'}`;
    if (f.split('-')[0] !== voulu.split('-')[0]) await p.click('text=Retourner l\'aimant de gauche');
    f = await p.evaluate(() => document.querySelector('svg[aria-label="deux aimants posés sur une table"]').dataset.face);
    if (f.split('-')[1] !== voulu.split('-')[1]) await p.click('text=Retourner l\'aimant de droite');
    await p.click('text=Approcher');
    await p.waitForTimeout(700);
    const l = await lettres(); // [gauche1, droite1, gauche2, droite2]
    const faceG = l[1], faceD = l[2];
    const res = await svg.getAttribute('data-resultat');
    const texte = await p.locator('p.q-rob').innerText();
    const attendu = faceG !== faceD ? 'attire' : 'repousse';
    vus.add(`${faceG}-${faceD}`);
    if (res !== attendu) erreurs.push(`${l.join(' ')} : résultat ${res}, attendu ${attendu}`);
    if (attendu === 'attire' && !/s'attirent/.test(texte)) erreurs.push(`${l.join(' ')} : le texte ne dit pas « s'attirent » (${texte})`);
    if (attendu === 'repousse' && !/se repoussent/.test(texte)) erreurs.push(`${l.join(' ')} : le texte ne dit pas « se repoussent » (${texte})`);
    if (attendu === 'repousse' && !texte.includes(`Deux ${nom[faceG]}`)) erreurs.push(`${l.join(' ')} : le texte nomme mal les pôles (${texte})`);
    if (attendu === 'attire' && !(texte.includes(nom[faceG]) && texte.includes(nom[faceD]))) erreurs.push(`${l.join(' ')} : le texte nomme mal les pôles (${texte})`);
    console.log(`${l.slice(0, 2).join('')} | ${l.slice(2).join('')} → ${res}`);
  }
  if (vus.size !== 4) erreurs.push(`seulement ${vus.size} combinaisons vues`);
  await b.close();
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
