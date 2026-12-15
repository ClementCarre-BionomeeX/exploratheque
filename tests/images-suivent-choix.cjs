// SPDX-License-Identifier: LGPL-3.0-or-later
// Les applis à choix (cartes, boutons, onglets, listes) : l'image, sa légende et son crédit suivent le choix.
// Pour chaque appli : état de départ attendu, puis on touche chaque choix et on vérifie l'image affichée (src),
// la légende, le crédit (lien Commons), et le petit dessin s'il y en a un ; aucune erreur dans la console.
// usage : node tests/images-suivent-choix.cjs http://127.0.0.1:8871 [largeur hauteur]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');

// cas : { nom, adresse, figure (sélecteur de la figure qui doit suivre), depart (id du choix attendu au départ, ou 'aucun' : pas d'image),
//         choix: [{ id, clic (un sélecteur ou une liste, touchés dans l'ordre), src, legende, autre? }] } ; src: null = aucune image attendue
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
  {
    nom: 'Atomes › matériaux des Anciens › « Le mélangeur de métaux »',
    adresse: 'livre.html?l=atomes/materiaux-anciens#p3',
    figure: '.appli .an-photo-alliage figure',
    depart: 'aucun',
    choix: [
      { id: 'bronze', clic: ['.an-ing[data-ing="cuivre"]', '.an-ing[data-ing="étain"]'], src: /anciens\/images\/char-solaire\.jpg$/, legende: /bronze/ },
      { id: 'laiton', clic: ['.an-ing[data-ing="étain"]', /* on retire l'étain du bronze */ '.an-ing[data-ing="zinc (dans sa pierre)"]'], src: /anciens\/images\/laiton-sesterce\.jpg$/, legende: /laiton/ },
      { id: 'acier', clic: ['.an-ing[data-ing="fer"]', /* deux déjà choisis : on repart du fer */ '.an-ing[data-ing="un peu de carbone"]'], src: /anciens\/images\/acier-wootz\.jpg$/, legende: /acier/ },
      { id: 'mélange sans nom', clic: ['.an-ing[data-ing="étain"]', '.an-ing[data-ing="fer"]'], src: null },
      { id: 'bronze (Montre-moi)', clic: '.texte button[data-action="bronze"]', src: /anciens\/images\/char-solaire\.jpg$/, legende: /bronze/ },
    ],
  },
  {
    nom: 'Robots › les muscles des robots › « Les vérins » (Air / Huile)',
    adresse: 'livre.html?l=robots/actionneurs#p5',
    figure: '.appli .photo-verin figure',
    depart: 'air',
    choix: [
      { id: 'huile', clic: '.appli button[data-fluide="huile"]', src: /moteurs\/images\/pelleteuse\.jpg$/, legende: /pelleteuse.*hydrauliques/, autre: (d) => d.presse === 'huile' },
      { id: 'air', clic: '.appli button[data-fluide="air"]', src: /moteurs\/images\/verin\.jpg$/, legende: /pneumatique/, autre: (d) => d.presse === 'air' },
    ],
    lire: () => ({ presse: document.querySelector('.appli button[data-fluide][aria-pressed="true"]')?.dataset.fluide }),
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
          if (!x || x.src === null) { if (await p.$(c.figure)) errs.push(`${quoi} : une image est affichée (attendu : aucune)`); return; }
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
          for (const sel of [].concat(x.clic)) {
            await p.locator(sel).first().scrollIntoViewIfNeeded();
            await p.click(sel);
            await p.waitForTimeout(150);
          }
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
