// SPDX-License-Identifier: LGPL-3.0-or-later
// La courbe courant–tension d'un composant (planche 🔬 Dans la puce), expliquée pour un enfant qui n'a jamais lu de graphique :
// axes en mots, graduations rondes, « ❓ Comment lire », et une phrase quand on touche le graphique.
import { nombre } from '../../../commun/outils.js';
import { graphe, s } from '../../science/modeles/dessins.js';

const virg = (x, d = 1) => nombre(x, d);

/**
 * courbeIV({ Vmin, Vmax, Imax (mA), courant: (V) → ampères, aide, titreX, titreY })
 * Renvoie { boite, point(V) (place le point « tu es ici »), retracer(courant) }.
 */
export function courbeIV({ Vmin = -4.5, Vmax = 4.5, Imin = 0, Imax = 30, courant, aide, titreX = 'tension de la pile (volts) ; à gauche de 0 : pile retournée', titreY = 'courant (milliampères)', formatI = (i) => virg(i, 0), formatX = (v) => virg(v, 1), pasX = 0.1, lire = null }) {
  const G = graphe({ largeur: 560, hauteur: 300, x: { min: Vmin, max: Vmax, titre: titreX, format: formatX }, y: { min: Imin, max: Imax, titre: titreY, format: formatI }, aide });
  const trace = s('path', { fill: 'none', stroke: '#2f6db5', 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
  const point = s('circle', { r: 8, fill: '#d0312d', stroke: '#fff', 'stroke-width': 2.5 });
  const zero = s('line', { x1: G.X(0), x2: G.X(0), y1: G.Y(Imin), y2: G.Y(Imax), stroke: '#999', 'stroke-dasharray': '4 4', display: Vmin < 0 ? null : 'none' });
  G.couche.append(zero, trace, point);
  let f = courant;
  const borne = (i) => Math.max(Imin, Math.min(Imax, i));
  function retracer(nouveau = f) {
    f = nouveau;
    const pts = [];
    for (let k = 0; k <= 300; k++) { const V = Vmin + (k / 300) * (Vmax - Vmin); pts.push(`${G.X(V).toFixed(1)},${G.Y(borne(f(V) * 1000)).toFixed(1)}`); }
    trace.setAttribute('d', `M${pts.join(' L')}`);
  }
  function phrase(V) {
    if (lire) return lire(V, f(V) * 1000);
    const mA = f(V) * 1000;
    const lu = Math.abs(mA) < 0.001 ? 'presque rien ne passe (moins d\'un millième de milliampère)' : `il passe ${virg(Math.abs(mA), Math.abs(mA) < 1 ? 2 : 1)} milliampères${mA < 0 ? ' dans l\'autre sens' : ''}`;
    return `Avec ${virg(Math.abs(V), 1)} V${V < 0 ? ' à l\'envers' : ''}, ${lu}${mA > Imax ? ' (plus haut que le graphique)' : ''}.`;
  }
  function placer(V) { point.setAttribute('cx', G.X(V)); point.setAttribute('cy', G.Y(borne(f(V) * 1000))); }
  // toucher le graphique : on lit la tension sous le doigt
  G.S.addEventListener('click', (ev) => {
    const p = G.S.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(G.S.getScreenCTM().inverse());
    let a = Vmin, b = Vmax;
    for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (G.X(m) < q.x) a = m; else b = m; }
    const V = Math.round(a / pasX) * pasX;
    if (V < Vmin || V > Vmax) return;
    G.lire(`👆 ${phrase(V)}`);
  });
  G.S.style.cursor = 'pointer';
  retracer();
  return { boite: G.boite, point(V) { placer(V); G.lire(phrase(V)); }, retracer, phrase, G };
}
