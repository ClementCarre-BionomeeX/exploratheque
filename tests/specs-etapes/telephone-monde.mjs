// SPDX-License-Identifier: LGPL-3.0-or-later
// Le « monde » des specs téléphone (specs/telephone/) : un écran choisi (taille, doigt ou souris, sens), dans un
// contexte de navigateur neuf. On ne touche pas à monde.mjs : on pose notre page dans monde.page / monde.ctx, si bien
// que toutes les étapes communes (« le livre « … » ouvert », « je touche le bouton « … » »…) jouent sur cet écran,
// et que le crochet After de monde.mjs ferme le contexte et surveille les erreurs de la page.
import { AfterAll } from '@cucumber/cucumber';
import { chromium } from 'playwright';
import fs from 'node:fs';
import { ECRANS, C, mesurerLivre, bilan } from './telephone-mesures.mjs';
import * as monde0 from './monde.mjs';

let navigateur = null;
/** Les livres déjà mesurés pendant ce passage (une mesure sert aux cinq invariants) */
export const MESURES = new Map();

AfterAll(async function () {
  if (navigateur) await navigateur.close();
  // MESURES=/chemin.json : le relevé livre par livre et le bilan (les nombres de specs/telephone/MESURES.md)
  if (process.env.MESURES && MESURES.size) {
    const mesures = Object.fromEntries(MESURES);
    fs.writeFileSync(process.env.MESURES, JSON.stringify({ bilan: bilan(mesures), mesures }, null, 1));
  }
});

const UA = {
  iPhone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  'ordinateur de bureau': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
};

/**
 * Donne au scénario un écran : { l, h, tactile, ua }. Tactile = un doigt (pointeur grossier, pas de survol),
 * comme un vrai téléphone ou une vraie tablette ; sinon une souris.
 */
export async function ecran(monde, { l, h, tactile, ua = null }) {
  if (monde.ctx) { await monde.ctx.close(); monde.ctx = null; monde.page = null; }
  if (!navigateur) navigateur = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  const options = { viewport: { width: l, height: h }, isMobile: !!tactile, hasTouch: !!tactile, deviceScaleFactor: tactile ? 3 : 1, serviceWorkers: 'block' };
  if (ua) { if (!UA[ua]) throw new Error(`navigateur inconnu : « ${ua} » (${Object.keys(UA).join(', ')})`); options.userAgent = UA[ua]; }
  monde.ctx = await navigateur.newContext(options);
  monde.page = await monde.ctx.newPage();
  monde.page.on('pageerror', (e) => monde.erreurs.push(`pageerror: ${e.message}`));
  monde.page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) monde.erreurs.push(`console: ${m.text()}`); });
  monde.v.ecran = { l, h, tactile: !!tactile };
  monde.v.touchers = 0;
  return monde.page;
}
export const ecranNomme = (monde, nom) => {
  if (!ECRANS[nom]) throw new Error(`écran inconnu : « ${nom} » (${Object.keys(ECRANS).join(', ')})`);
  return ecran(monde, ECRANS[nom]);
};

/** Un toucher (un doigt sur un écran tactile, un clic sinon) ; chaque toucher est compté */
export async function toucher(monde, cible, quoi) {
  const p = await monde.p();
  const loc = typeof cible === 'string' ? p.locator(cible).first() : cible;
  if (!await loc.count()) throw new Error(`contrat téléphone : ${quoi} est introuvable${typeof cible === 'string' ? ` (${cible})` : ''}`);
  if (!await loc.isVisible()) throw new Error(`contrat téléphone : ${quoi} n'est pas à l'écran${typeof cible === 'string' ? ` (${cible})` : ''}`);
  try {
    if (monde.v.ecran && monde.v.ecran.tactile) await loc.tap({ timeout: 5000 }); else await loc.click({ timeout: 5000 });
  } catch (e) { throw new Error(`${quoi} ne se laisse pas toucher : ${String(e.message).split('\n')[0]}`); }
  monde.v.touchers = (monde.v.touchers || 0) + 1;
  await p.waitForTimeout(250);
}

/** Un élément du contrat, visible ; sinon une erreur qui nomme le contrat */
export async function duContrat(monde, selecteur, quoi) {
  const p = await monde.p();
  const loc = p.locator(selecteur).first();
  if (!await loc.count()) throw new Error(`contrat téléphone : ${quoi} est introuvable (${selecteur})`);
  if (!await loc.isVisible()) throw new Error(`contrat téléphone : ${quoi} n'est pas à l'écran (${selecteur})`);
  return loc;
}
export async function absent(monde, selecteur, quoi) {
  const p = await monde.p();
  const n = await p.locator(selecteur).evaluateAll((l) => l.filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility === 'visible' && !e.closest('[inert]') && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }).length);
  if (n) throw new Error(`${quoi} est encore à l'écran (${selecteur})`);
}
export const boite = async (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, l: r.width, h: r.height, droite: r.right, bas: r.bottom }; });

/** Un glissement du doigt (geste bonus : jamais le seul chemin) */
export async function glisser(monde, selecteur, sens) {
  const p = await monde.p();
  const b = await boite(p.locator(selecteur).first());
  const y = b.y + b.h / 2, x0 = b.x + b.l * (sens === 'gauche' ? 0.8 : 0.2), x1 = b.x + b.l * (sens === 'gauche' ? 0.2 : 0.8);
  const cdp = await monde.ctx.newCDPSession(p);
  const pt = (x) => [{ x: Math.round(x), y: Math.round(y) }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0) });
  for (let k = 1; k <= 6; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + (x1 - x0) * k / 6) }); await p.waitForTimeout(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.waitForTimeout(400);
}

/** Mesure un livre (chemin « rayon/livre ») aux quatre écrans de téléphone ; une seule fois par passage */
export async function mesureDuLivre(monde, chemin) {
  if (MESURES.has(chemin)) return MESURES.get(chemin);
  await ecranNomme(monde, 'petit téléphone en portrait');
  const p = await monde.ouvrirLivre(chemin);
  const m = await mesurerLivre(p);
  MESURES.set(chemin, m);
  return m;
}

export { C, ECRANS };
export const { verifier, egal, net, contient, imp, RACINE } = monde0;
export const base = () => monde0.BASE;
