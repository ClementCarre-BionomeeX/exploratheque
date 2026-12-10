// Livre « Compter ce qu'on ne peut pas compter » : les espèces décrites, puis capture-marquage-recapture (Lincoln-Petersen).
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { F, v, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';

/** Estimation de Lincoln-Petersen : n marqués, K repris, k repris marqués → N ≈ n × K / k */
export const petersen = (nM, K, k) => (k > 0 ? (nM * K) / k : Infinity);

/** Une expérience : population N, on marque nM bêtes, on en reprend K, on compte les marquées. alea() ∈ [0, 1[ */
export function experience(N, nM, K, alea = Math.random) {
  const tirer = (m) => { // m bêtes différentes au hasard parmi N (Fisher-Yates partiel)
    const t = [...Array(N).keys()];
    for (let i = 0; i < m; i++) { const j = i + Math.floor(alea() * (N - i)); [t[i], t[j]] = [t[j], t[i]]; }
    return t.slice(0, m);
  };
  const marques = new Set(tirer(nM));
  const reprises = tirer(K);
  const k = reprises.filter((b) => marques.has(b)).length;
  return { marques, reprises, k, estimation: petersen(nM, K, k) };
}

function monter(zone) { return appliSimple(zone); }

// ---------- Les espèces : 100 cases ----------
function cent(app) {
  app.vider(); app.titre('Sur 100 espèces d\'animaux connues…');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 470 300' });
  const part = v('partAnimaux');
  for (let i = 0; i < 100; i++) {
    const x = 10 + (i % 10) * 28, y = 10 + Math.floor(i / 10) * 28;
    S.append(svg('rect', { x, y, width: 24, height: 24, rx: 5, fill: i < part ? '#7a4a1a' : '#e3d9c3' }));
    if (i < part) S.append(svg('text', { x: x + 12, y: y + 17, 'text-anchor': 'middle', style: 'font-size:14px', texte: '🪲' }));
  }
  S.append(svg('rect', { x: 300, y: 20, width: 18, height: 18, rx: 4, fill: '#7a4a1a' }), svg('text', { x: 324, y: 34, texte: `${part} coléoptères` }));
  S.append(svg('rect', { x: 300, y: 50, width: 18, height: 18, rx: 4, fill: '#e3d9c3' }), svg('text', { x: 324, y: 64, texte: `${100 - part} tous les autres` }));
  app.corps.append(S, el('div', { class: 'grands-chiffres', html: `<div>coléoptères décrits<b>≈ ${n('especesColeopteres', 0)}</b></div><div>insectes décrits<b>plus de ${nombre(v('especesInsectes') / 1e6, 0)} million</b></div><div>coléoptères en tout (estimé)<b>${n('especesColeopteresTotal')} millions</b></div>` }));
}

// ---------- La prairie ----------
function prairie(app, livre, o = {}) {
  const graine = o.graine || Math.floor(Math.random() * 1e9);
  const h = hasardGraine(graine);
  const N = o.N || 80 + Math.floor(h() * 220);
  const etat = { N, nM: o.nM || 30, K: o.K || 30, phase: 0, h };
  const pos = Array.from({ length: N }, () => ({ x: 0.03 + h() * 0.94, y: 0.05 + h() * 0.9 }));
  app.vider(); app.titre('La prairie aux scarabées');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 340', style: 'background:#dfeccb' });
  const info = el('div', { class: 'question-ins' });
  const boutons = el('div', { class: 'rangee' });
  app.corps.append(S, info, boutons);
  const dessiner = (montrerTout, surligne = new Set()) => {
    S.replaceChildren();
    for (let i = 0; i < 160; i++) { const gx = (i * 37) % 600, gy = 30 + ((i * 53) % 310); S.append(svg('path', { d: `M${gx},${gy} q3,-10 ${(i % 3) * 3 - 3},-18 M${gx + 4},${gy} q-2,-8 2,-14`, stroke: '#9cbf7a', 'stroke-width': 1.6, fill: 'none' })); }
    pos.forEach((p, i) => {
      const visible = montrerTout || surligne.has(i);
      if (!visible) return;
      const marque = etat.marques && etat.marques.has(i);
      const g = svg('g', { transform: `translate(${p.x * 600},${p.y * 340})` },
        svg('ellipse', { rx: 5, ry: 7, fill: surligne.has(i) ? '#3b240c' : '#6b4318', stroke: surligne.size && surligne.has(i) ? '#000' : 'none' }));
      if (marque && (etat.phase >= 1)) g.append(svg('circle', { r: 3, fill: '#ffd400', stroke: '#a08000' }));
      S.append(g);
    });
  };
  const melanger = () => pos.forEach((p) => { p.x = 0.03 + etat.h() * 0.94; p.y = 0.05 + etat.h() * 0.9; });
  const etape = () => {
    boutons.replaceChildren();
    if (etat.phase === 0) {
      dessiner(false);
      info.innerHTML = `<div class="q">Combien y a-t-il de scarabées dans cette prairie ?</div><div>Ils sont cachés dans l'herbe : impossible de les compter un par un. Première étape : en attraper <b>${etat.nM}</b> et leur mettre une petite tache de peinture jaune.</div>`;
      boutons.append(el('button', { class: 'principal', onclick: () => { const e = experience(N, etat.nM, 0, etat.h); etat.marques = e.marques; etat.phase = 1; dessiner(false, etat.marques); setTimeout(etape, 50); } }, `🖌️ Attraper et marquer ${etat.nM} scarabées`));
    } else if (etat.phase === 1) {
      info.innerHTML = `<div class="q">${etat.nM} scarabées marqués.</div><div>On les relâche, et on attend qu'ils se <b>mélangent</b> aux autres.</div>`;
      boutons.append(el('button', { class: 'principal', onclick: () => { melanger(); etat.phase = 2; dessiner(false); etape(); } }, '🌾 Relâcher et attendre'));
    } else if (etat.phase === 2) {
      info.innerHTML = `<div class="q">Le lendemain…</div><div>On attrape <b>${etat.K}</b> scarabées au hasard, et on regarde combien portent une tache jaune.</div>`;
      boutons.append(el('button', { class: 'principal', onclick: () => {
        const t = [...Array(N).keys()];
        for (let i = 0; i < etat.K; i++) { const j = i + Math.floor(etat.h() * (N - i)); [t[i], t[j]] = [t[j], t[i]]; }
        etat.reprises = new Set(t.slice(0, etat.K));
        etat.k = [...etat.reprises].filter((b) => etat.marques.has(b)).length;
        etat.phase = 3; dessiner(false, etat.reprises); etape();
      } }, `🫙 Attraper ${etat.K} scarabées`));
    } else if (etat.phase === 3) {
      const k = etat.k;
      info.innerHTML = `<div class="q">Sur les ${etat.K} attrapés, <b>${k}</b> ont une tache jaune.</div>
        <div>${k ? `Donc à peu près ${k} sur ${etat.K} de la prairie sont marqués. Et on sait qu'il y en a ${etat.nM} marqués en tout. Si ${k} correspond à ${etat.K}, alors ${etat.nM} correspond à : <b>${etat.nM} × ${etat.K} ÷ ${k} ≈ ${nombre(petersen(etat.nM, etat.K, k), 0)}</b> scarabées.` : 'Aucun marqué : impossible d\'estimer ! Il faudrait attraper plus de scarabées.'}</div>`;
      boutons.append(el('button', { class: 'vert', onclick: () => { etat.phase = 4; dessiner(true); etape(); } }, '👀 Révéler le vrai nombre'));
      livre.signaler('estime', { k, est: petersen(etat.nM, etat.K, k), N });
    } else {
      const est = petersen(etat.nM, etat.K, etat.k);
      const ecart = Math.abs(est - N) / N;
      info.innerHTML = `<div class="q">En vrai, il y en avait <b>${N}</b>. Ton estimation : <b>${Number.isFinite(est) ? nombre(est, 0) : '—'}</b>.</div><div>${Number.isFinite(est) ? `Écart : ${nombre(ecart * 100, 0)} %. ${ecart < 0.2 ? 'Pas mal du tout, sans avoir compté !' : 'Le hasard nous a un peu trompés : recommence pour voir.'}` : ''}</div>`;
      boutons.append(el('button', { onclick: () => prairie(app, livre, { nM: etat.nM, K: etat.K }) }, '🔄 Une autre prairie'));
      if (ecart < 0.2) livre.reussir('estimation');
      livre.signaler('revele', { N, est });
    }
  };
  app.corps.prepend(el('div', { class: 'reglage-ins' },
    el('label', {}, 'On marque :'), selecteur([10, 20, 30, 50], etat.nM, (x) => prairie(app, livre, { nM: x, K: etat.K })),
    el('label', {}, 'On reprend :'), selecteur([10, 20, 30, 50], etat.K, (x) => prairie(app, livre, { nM: etat.nM, K: x }))));
  etape();
  app.prairie = etat;
  return etat;
}
function selecteur(choix, val, quand) {
  return el('span', { class: 'rangee' }, ...choix.map((c) => el('button', { class: 'petit', 'aria-pressed': String(c === val), onclick: () => quand(c) }, String(c))));
}

// ---------- Beaucoup d'expériences ----------
export function serie(N, nM, K, fois, graine = 7) {
  const h = hasardGraine(graine);
  const est = [];
  let zero = 0;
  for (let i = 0; i < fois; i++) { const e = experience(N, nM, K, h); if (e.k === 0) zero++; else est.push(e.estimation); }
  est.sort((a, b) => a - b);
  const moyenne = est.reduce((a, b) => a + b, 0) / est.length;
  const mediane = est[Math.floor(est.length / 2)];
  const dans20 = est.filter((x) => Math.abs(x - N) <= 0.2 * N).length / fois;
  return { est, zero, moyenne, mediane, dans20 };
}
function histogramme(app, livre, nM, K) {
  const N = 200, fois = 500;
  app.vider(); app.titre(`${fois} prairies de ${N} scarabées`);
  const r = serie(N, nM, K, fois, nM * 1000 + K);
  const W = 600, H = 260, max = 2.5 * N, cases = 25, larg = (W - 40) / cases;
  const comptes = new Array(cases).fill(0);
  for (const x of r.est) comptes[Math.min(cases - 1, Math.floor((x / max) * cases))]++;
  const hmax = Math.max(...comptes);
  const S = svg('svg', { class: 'graphe-ins', viewBox: `0 0 ${W} ${H + 40}` });
  comptes.forEach((c, i) => S.append(svg('rect', { x: 30 + i * larg, y: H - (c / hmax) * (H - 20), width: larg - 2, height: (c / hmax) * (H - 20), fill: '#b07a48' })));
  const xN = 30 + (N / max) * (W - 40);
  S.append(svg('line', { x1: xN, x2: xN, y1: 10, y2: H, stroke: 'var(--erreur)', 'stroke-width': 3 }), svg('text', { x: xN + 4, y: 22, texte: `vrai nombre : ${N}` }));
  for (let t = 0; t <= max; t += 100) S.append(svg('text', { x: 30 + (t / max) * (W - 40), y: H + 18, 'text-anchor': 'middle', texte: t }));
  S.append(svg('text', { x: W - 10, y: H + 36, 'text-anchor': 'end', texte: 'estimation' }));
  app.corps.append(el('div', { class: 'reglage-ins' }, el('label', {}, 'On marque et on reprend :'),
    selecteur([10, 20, 40, 80], nM, (x) => { histogramme(app, livre, x, x); livre.signaler('serie', { nM: x }); })), S,
    el('div', { class: 'grands-chiffres', html: `<div>estimation du milieu<b>${nombre(r.mediane, 0)}</b></div><div>à moins de 20 % du vrai<b>${nombre(r.dans20 * 100, 0)} %</b>des fois</div><div>aucun marqué repris<b>${r.zero}</b>fois sur ${fois}</div>` }));
  app.serie = r;
}

export default {
  titre: 'Compter ce qu\'on ne peut pas compter',
  sousTitre: 'les espèces, et la méthode des taches de peinture',
  monter,
  pages: [
    {
      chapitre: 'Les espèces', titre: 'Une bête sur quatre',
      texte: () => `<p>Les scientifiques ont décrit et nommé environ <b>${n('especesColeopteres', 0)} espèces</b> de coléoptères ${src('especesColeopteres')}.</p>
        <p>C'est <b>${n('partAnimaux', 0)} %</b> de toutes les espèces d'animaux connues ${src('partAnimaux')} : sur 4 espèces d'animaux, une est un coléoptère ! Et presque ${n('partArthropodes', 0)} % des <span class="mot" data-def="Les animaux à carapace et pattes articulées : insectes, araignées, crustacés, mille-pattes.">arthropodes</span> ${src('partArthropodes')}.</p>
        <p>Petit calcul : si ${n('especesColeopteres', 0)} espèces font ${n('partAnimaux', 0)} % (un quart), toutes les espèces d'animaux connues font environ 4 × ${n('especesColeopteres', 0)} = <b>${nombre(4 * v('especesColeopteres'))}</b>.</p>
        <p>Et ce ne sont que celles qu'on connaît : il y en aurait entre ${n('especesColeopteresTotal')} millions en tout ${src('especesColeopteresTotal')}. On en découvre de nouvelles chaque année.</p>`,
      entree(app) { cent(app); },
    },
    {
      chapitre: 'Les espèces', titre: 'Comment compter l\'invisible ?',
      texte: `<p>Une autre question : combien de scarabées vivent dans <b>une prairie</b> ? Ils sont cachés dans l'herbe, ils bougent, ils sont tout petits. Impossible de les compter un par un !</p>
        <p>Les écologues ont une ruse : la <b><span class="mot" data-def="On attrape des animaux, on les marque sans leur faire de mal, on les relâche, puis on en rattrape d'autres plus tard et on compte combien étaient marqués.">capture-marquage-recapture</span></b>. Elle a été utilisée pour la première fois en ${F.petersen1896.v} par le Danois Petersen, pour compter… des poissons plats ${src('petersen1896')} !</p>
        <ol><li>on attrape quelques bêtes et on les <b>marque</b> (une petite tache de peinture) ;</li>
        <li>on les <b>relâche</b> et on attend qu'elles se mélangent aux autres ;</li>
        <li>on en <b>rattrape</b> d'autres, et on compte combien sont marquées.</li></ol>
        <button class="montre" data-action="prairie">Montre-moi une prairie</button>`,
      entree(app, livre) { prairie(app, livre); },
      actions: { prairie(app, livre) { prairie(app, livre); } },
    },
    {
      chapitre: 'Essayer', titre: 'La règle de trois',
      texte: () => {
        const [a, b, c] = F.tortues.v;
        return `<p>Le raisonnement : la deuxième fois, on attrape au hasard. La <b>part</b> de bêtes marquées dans notre filet doit donc être à peu près la même que dans toute la prairie.</p>
        <p>Un exemple vrai (avec des tortues) ${src('tortues')} : on marque <b>${a}</b> tortues. Plus tard, on en attrape <b>${b}</b>, dont <b>${c}</b> sont marquées.</p>
        ${vignettes([['tortue', 'Une tortue d\'eau (<i>Emys orbicularis</i>) ; l\'exemple ne dit pas quelle espèce']])}
        <ul><li>Dans le filet : ${c} marquées sur ${b}, soit 1 sur ${b / c}.</li>
        <li>Donc dans le lac, les ${a} marquées sont aussi environ 1 tortue sur ${b / c}.</li>
        <li>Il y a donc environ ${a} × ${b / c} = <b>${petersen(a, b, c)} tortues</b>.</li></ul>
        <div class="encadre retiens">Nombre estimé = marqués × repris ÷ repris marqués. C'est l'estimateur de Lincoln-Petersen.</div>
        <p>À toi : fais l'expérience dans la prairie, jusqu'au bout.</p>
        <div data-quand="revele" class="cache"><p>Alors, ton estimation était-elle proche ? Recommence avec une autre prairie : parfois on tombe juste, parfois on se trompe pas mal… à cause du hasard.</p></div>`;
      },
      entree(app, livre) { prairie(app, livre); },
    },
    {
      chapitre: 'Essayer', titre: 'Recommencer 500 fois',
      texte: `<p>Une seule expérience peut tomber loin. Et si on recommençait <b>500 fois</b> dans une prairie de 200 scarabées ?</p>
        <p>Le graphique montre combien de fois chaque estimation est sortie. La ligne rouge, c'est le vrai nombre.</p>
        <button class="montre" data-action="petit">Montre-moi avec 10 marqués et 10 repris</button>
        <button class="montre" data-action="grand">Montre-moi avec 80 marqués et 80 repris</button>
        <div data-quand="serie" class="cache"><p>Avec de petits filets, les estimations sont très <b>étalées</b>, et souvent on ne reprend aucun marqué. Avec de gros filets, elles se <b>resserrent</b> autour du vrai nombre.</p>
        <p>C'est la même idée que dans le rayon des dés : un lancer est imprévisible, mais beaucoup de lancers donnent une moyenne fiable (voir <a href="livre.html?l=probabilites/attendre-le-6">Combien de lancers pour un 6 ?</a>).</p></div>`,
      entree(app, livre) { histogramme(app, livre, 20, 20); },
      actions: {
        petit(app, livre) { histogramme(app, livre, 10, 10); livre.signaler('serie', { nM: 10 }); },
        grand(app, livre) { histogramme(app, livre, 80, 80); livre.signaler('serie', { nM: 80 }); },
      },
    },
    {
      chapitre: 'Essayer', titre: 'Les conditions pour que ça marche',
      texte: `<p>La méthode ne marche que si on respecte des règles :</p>
        <ul><li>pendant l'expérience, aucune bête ne meurt, ne naît, n'arrive ou ne part ${src('populationFermee')} : la population est « fermée » ;</li>
        <li>une bête marquée a <b>autant de chances</b> d'être reprise qu'une autre ${src('memeChance')} ;</li>
        <li>la marque ne doit pas lui faire de mal, sinon elle se comporte autrement ${src('marquageSansMal')}.</li></ul>
        <div class="encadre defi">Imagine que la peinture jaune rende les scarabées visibles pour les oiseaux, qui en mangent beaucoup. On reprendra moins de marqués que prévu. L'estimation sera-t-elle trop grande ou trop petite ?</div>
        <div data-quand="revele" class="cache"><p>Réponse : trop grande ! Moins de marqués repris = on divise par un plus petit nombre.</p></div>
        <button class="montre" data-action="prairie">Montre-moi une prairie</button>`,
      entree(app, livre) { prairie(app, livre); },
      actions: { prairie(app, livre) { prairie(app, livre); } },
    },
  ],
};
