// SPDX-License-Identifier: LGPL-3.0-or-later
// Le « monde » des spécifications Gherkin (specs/**/*.feature) : un petit serveur du site, un Chrome partagé,
// une page neuve par scénario (localStorage vide), et l'import des modules du site (purs, sans document) dans Node.
// Lancer : cd tests && npx cucumber-js   (voir specs/LISEZMOI.md)
import { setWorldConstructor, World, BeforeAll, AfterAll, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/** Importer un module du site (ou des tests) depuis la racine du dépôt */
export const imp = (f) => import(pathToFileURL(path.join(RACINE, f)).href);

setDefaultTimeout(120 * 1000);


const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.gif': 'image/gif' };

let serveur = null, navigateur = null;
export let BASE = process.env.BASE || '';

BeforeAll(async function () {
  if (!BASE) {
    serveur = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(RACINE, p);
      if (!f.startsWith(RACINE)) { res.writeHead(403); res.end(); return; }
      fs.readFile(f, (err, data) => {
        if (err) { res.writeHead(404); res.end('absent'); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
    BASE = `http://127.0.0.1:${serveur.address().port}`;
  }
});
AfterAll(async function () {
  if (navigateur) await navigateur.close();
  if (serveur) serveur.close();
});

class Monde extends World {
  constructor(o) {
    super(o);
    this.ctx = null; this.page = null; this.erreurs = [];
    this.v = {}; // l'état d'un scénario (le montage, l'ordinateur, le dernier verdict…)
  }
  /** La page du navigateur (créée à la première demande, dans un contexte neuf) */
  async p() {
    if (this.page) return this.page;
    if (!navigateur) navigateur = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
    this.ctx = await navigateur.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    this.page = await this.ctx.newPage();
    this.page.on('pageerror', (e) => this.erreurs.push(`pageerror: ${e.message}`));
    this.page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) this.erreurs.push(`console: ${m.text()}`); });
    return this.page;
  }
  /** Ouvre un livre (chemin « rayon/livre ») ; avant : un script lancé avant la page (localStorage préparé…) */
  async ouvrirLivre(chemin) {
    const p = await this.p();
    await p.goto(`${BASE}/livre.html?l=${chemin}#p1`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app, null, { timeout: 30000 });
    await p.waitForTimeout(150);
    this.v.livre = chemin;
    return p;
  }
  async allerPage(titre) {
    const p = await this.p();
    const k = await p.evaluate((t) => window.livre.pages.findIndex((x) => x.titre === t), titre);
    if (k < 0) throw new Error(`pas de page « ${titre} » dans le livre ${this.v.livre} (${await p.evaluate(() => window.livre.pages.map((x) => x.titre).join(' | '))})`);
    await p.evaluate((i) => window.livre.allerA(i), k);
    await p.waitForTimeout(300);
    return k;
  }
}
setWorldConstructor(Monde);

Before(function () { this.erreurs = []; });
After(async function ({ result, pickle }) {
  // Une erreur JavaScript dans la page fait échouer le scénario, sauf s'il est marqué @erreur-console ou @bug.
  const tags = (pickle.tags || []).map((t) => t.name);
  const erreursPage = this.erreurs.slice();
  if (erreursPage.length && process.env.ERREURS) {
    fs.appendFileSync(process.env.ERREURS, `${JSON.stringify({ scenario: pickle.name, fichier: pickle.uri, tags, erreurs: erreursPage })}\n`);
  }
  if (this.page && result && result.status === 'FAILED' && process.env.CAPTURES) {
    fs.mkdirSync(process.env.CAPTURES, { recursive: true });
    await this.page.screenshot({ path: path.join(process.env.CAPTURES, `${Date.now()}.png`) }).catch(() => {});
  }
  if (this.ctx) await this.ctx.close();
  if (erreursPage.length && result && result.status === 'PASSED' && !tags.includes('@erreur-console') && !tags.includes('@bug')) {
    throw new Error(`erreur JavaScript dans la page :\n${erreursPage.slice(0, 5).join('\n')}`);
  }
});

/** Comparer deux textes sans se soucier des espaces (espaces fines insécables des nombres, retours à la ligne) */
export const net = (s) => String(s ?? '').replace(/[\s  ]+/g, ' ').trim();
export function verifier(cond, message) { if (!cond) throw new Error(message); }
export function egal(obtenu, attendu, quoi = '') {
  if (JSON.stringify(obtenu) !== JSON.stringify(attendu)) throw new Error(`${quoi ? `${quoi} : ` : ''}obtenu ${JSON.stringify(obtenu)}, attendu ${JSON.stringify(attendu)}`);
}
export function contient(texte, morceau, quoi = 'le texte') {
  if (!net(texte).includes(net(morceau))) throw new Error(`${quoi} ne contient pas « ${net(morceau)} » ; il dit : « ${net(texte).slice(0, 600)} »`);
}
