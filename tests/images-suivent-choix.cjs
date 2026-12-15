// SPDX-License-Identifier: LGPL-3.0-or-later
// Les applis à choix (cartes, boutons, onglets, listes) : l'image, sa légende et son crédit suivent le choix.
// Pour chaque appli : état de départ attendu, puis on touche chaque choix et on vérifie l'image affichée (src),
// la légende, le crédit (lien Commons), et le petit dessin s'il y en a un ; aucune erreur dans la console.
// usage : node tests/images-suivent-choix.cjs http://127.0.0.1:8871 [largeur hauteur]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');

// cas : { nom, adresse, figure (sélecteur de la figure qui doit suivre), depart (choix attendu au départ), choix: [{ clic, src, legende, autre? }] }
const CAS = [
  {
    nom: 'Robots › semi-conducteurs › « Trois familles »',
    adresse: 'livre.html?l=robots/semi-conducteurs#p1',
    figure: '.appli figure.photo-choix',
    depart: 'cuivre',
    choix: [
      { id: 'cuivre', clic: '.carte-elec[data-carte="cuivre"]', src: /images\/cuivre-fil\.jpg$/, legende: /fil électrique dénudé/, autre: (d) => d.libres === '14' && d.presse === 'cuivre' },
      { id: 'silicium', clic: '.carte-elec[data-carte="silicium"]', src: /images\/silicium\.jpg$/, legende: /silicium très pur/, autre: (d) => d.libres === '2' && d.presse === 'silicium' },
      { id: 'verre', clic: '.carte-elec[data-carte="verre"]', src: /images\/verre-isolateurs\.jpg$/, legende: /isolateurs en verre/, autre: (d) => d.libres === '0' && d.presse === 'verre' },
      { id: 'silicium (Montre-moi)', clic: '.texte button[data-action="silicium"]', src: /images\/silicium\.jpg$/, legende: /silicium très pur/, autre: (d) => d.presse === 'silicium' },
    ],
    // ce que la page montre en plus de la photo : la carte enfoncée, le nombre d'électrons libres du dessin
    lire: () => ({ libres: document.querySelector('.appli svg.libres-puce')?.dataset.libres, presse: document.querySelector('.appli .carte-elec[aria-pressed="true"]')?.dataset.carte }),
  },
];

async function etat(p, c) {
  return p.evaluate(({ sel, lire }) => {
    const f = document.querySelector(sel);
    const img = f?.querySelector('img');
    const extra = lire ? (0, eval)(`(${lire})`)() : {};
    return { src: img?.getAttribute('src') || '', charge: !!img && img.complete && img.naturalWidth > 0, legende: f?.querySelector('figcaption')?.textContent || '', credit: !!f?.querySelector('figcaption .credit a[href*="commons.wikimedia.org"]'), ...extra };
  }, { sel: c.figure, lire: c.lire ? c.lire.toString() : null });
}

(async () => {
  const [base, w, h] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const [W, H] of tailles) {
      for (const c of CAS) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/${c.adresse}`, { waitUntil: 'networkidle' });
        await p.waitForTimeout(300);
        const verifier = async (x, quoi) => {
          await p.waitForFunction((sel) => { const i = document.querySelector(sel)?.querySelector('img'); return i && i.complete; }, c.figure, { timeout: 5000 }).catch(() => {});
          const d = await etat(p, c);
          if (!x.src.test(d.src)) errs.push(`${quoi} : image ${d.src || '(aucune)'} (attendu ${x.src})`);
          if (!d.charge) errs.push(`${quoi} : image non chargée`);
          if (!x.legende.test(d.legende)) errs.push(`${quoi} : légende « ${d.legende.slice(0, 60)} » (attendu ${x.legende})`);
          if (!d.credit) errs.push(`${quoi} : pas de crédit Commons`);
          if (x.autre && !x.autre(d)) errs.push(`${quoi} : état ${JSON.stringify(d)}`);
        };
        if (c.depart) await verifier(c.choix.find((x) => x.id === c.depart), 'au départ');
        for (const x of c.choix) {
          await p.locator(x.clic).first().scrollIntoViewIfNeeded();
          await p.click(x.clic);
          await p.waitForTimeout(150);
          await verifier(x, x.id);
        }
        console.log(`${W}×${H} ${c.nom} : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
