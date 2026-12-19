// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli de « Mon carnet d'expériences » : plusieurs expériences gardées (livre.garder), un formulaire guidé,
// un tableau de résultats avec son graphique automatique, une vérification, et une fiche imprimable.
import { el, nombre, echapper } from '../../../commun/outils.js';
import { titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { nuageSVG, barresSVG, bornes } from './graphes.js';
import { nouvelle, IDEES, idee as trouverIdee, NB_ESSAIS, IDEES_CONCLUSION, donneesGraphe, verifier, moyenneLigne, lireNombre } from './carnet-modele.js';

export function monterCarnet(zone, livre) {
  document.body.classList.add('carnet-ouvert');
  const app = { liste: livre.lire('experiences', []), courante: livre.lire('courante', null) };
  const racine = el('div', { class: 'cn-app' });
  zone.append(racine);

  const barre = el('div', { class: 'carte-appli cn-barre' });
  const formulaire = el('div', { class: 'cn-formulaire' });
  const fiche = el('div', { class: 'cn-fiche', 'aria-hidden': 'true' });
  racine.append(barre, formulaire, fiche);

  let minuterie = null;
  function sauver() {
    clearTimeout(minuterie);
    minuterie = setTimeout(() => { livre.garder('experiences', app.liste); livre.garder('courante', app.courante); }, 250);
  }
  app.sauverTout = () => { clearTimeout(minuterie); livre.garder('experiences', app.liste); livre.garder('courante', app.courante); };
  app.exp = () => app.liste.find((e) => e.id === app.courante) || null;

  // ---------- barre du haut : mes expériences ----------
  let confirmerSuppression = false;
  function dessinerBarre() {
    const e = app.exp();
    barre.replaceChildren(
      el('div', { class: 'titre-appli' }, '📓 Mon carnet d\'expériences'),
      el('div', { class: 'rangee' }, el('span', { class: 'etiquette' }, app.liste.length ? 'Mes expériences :' : 'Pas encore d\'expérience.'),
        ...app.liste.map((x, i) => el('button', { class: `petit${x.id === app.courante ? ' actif' : ''}`, onclick: () => app.ouvrir(x.id) }, x.titre.trim() || `Expérience ${i + 1}`))),
      el('div', { class: 'rangee' },
        el('button', { class: 'petit', onclick: () => app.creer() }, '＋ Nouvelle expérience'),
        el('select', { class: 'cn-idees', 'aria-label': 'Commencer depuis une idée', onchange: (ev) => { if (ev.target.value) app.creer(ev.target.value); ev.target.value = ''; } },
          el('option', { value: '' }, '＋ Depuis une idée…'), ...IDEES.map((i) => el('option', { value: i.id }, `${i.icone} ${i.titre}`))),
        e ? el('button', { class: 'petit', onclick: () => app.imprimer() }, '🖨 Imprimer') : null,
        e ? el('button', { class: 'petit', onclick: () => { if (confirmerSuppression) app.supprimer(); else { confirmerSuppression = true; dessinerBarre(); } } }, confirmerSuppression ? '⚠ Vraiment supprimer ?' : '🗑 Supprimer') : null));
  }

  // ---------- les champs ----------
  function champ(cle, { etiquette, aide = '', multi = false, lignes = 2, court = false }) {
    const e = app.exp();
    const n = multi ? el('textarea', { rows: lignes, 'data-cle': cle, placeholder: aide }) : el('input', { type: 'text', 'data-cle': cle, placeholder: aide, class: court ? 'court' : null });
    n.value = e[cle] || '';
    n.addEventListener('input', () => { e[cle] = n.value; sauver(); if (cle === 'titre') dessinerBarre(); if (['change', 'mesure', 'unite'].includes(cle)) dessinerResultats(); });
    return el('label', { class: 'cn-champ' }, el('span', { class: 'cn-etiquette' }, etiquette), n);
  }
  const section = (id, titre, ...enfants) => el('section', { class: 'carte-appli cn-section', 'data-section': id }, el('h3', {}, titre), ...enfants);

  const resultats = el('div');
  function dessinerResultats() {
    const e = app.exp();
    if (!e) return;
    const tete = el('tr', {}, el('th', {}, e.change.trim() || 'ce qui change'), ...Array.from({ length: NB_ESSAIS }, (_, k) => el('th', {}, `essai ${k + 1}`)), el('th', {}, 'moyenne'), el('th', {}, ''));
    const corps = e.lignes.map((l, i) => {
      const moy = el('td', { class: 'cn-moy' });
      const majMoy = () => { const m = moyenneLigne(l); moy.textContent = m === null ? '—' : nombre(m, 2); };
      majMoy();
      const cellule = (val, poser, nombreAttendu) => {
        const n = el('input', { type: 'text', inputmode: nombreAttendu ? 'decimal' : 'text', value: val, 'aria-label': nombreAttendu ? 'mesure' : 'valeur' });
        n.addEventListener('input', () => { poser(n.value); n.classList.toggle('pas-nombre', nombreAttendu && n.value.trim() !== '' && lireNombre(n.value) === null); majMoy(); sauver(); dessinerGraphe(); });
        n.classList.toggle('pas-nombre', nombreAttendu && String(val).trim() !== '' && lireNombre(val) === null);
        return el('td', {}, n);
      };
      return el('tr', {}, cellule(l.valeur, (v) => { l.valeur = v; }, false),
        ...l.essais.map((v, k) => cellule(v, (x) => { l.essais[k] = x; }, true)), moy,
        el('td', {}, el('button', { class: 'petit', title: 'Enlever cette ligne', 'aria-label': 'Enlever cette ligne', onclick: () => { e.lignes.splice(i, 1); if (!e.lignes.length) e.lignes.push({ valeur: '', essais: Array(NB_ESSAIS).fill('') }); sauver(); dessinerResultats(); } }, '✕')));
    });
    resultats.replaceChildren(
      el('div', { class: 'cn-tableau' }, el('table', {}, el('thead', {}, tete), el('tbody', {}, ...corps))),
      el('div', { class: 'rangee' }, el('button', { class: 'petit', onclick: () => { e.lignes.push({ valeur: '', essais: Array(NB_ESSAIS).fill('') }); sauver(); dessinerResultats(); } }, '＋ Ajouter une ligne'),
        el('span', { class: 'etiquette' }, `Mesures en ${e.unite.trim() || '(unité ?)'} — écris des nombres (12 ou 12,5). La moyenne se calcule toute seule.`)),
      grapheZone);
    dessinerGraphe();
  }

  const grapheZone = el('div', { class: 'cn-graphe' });
  const lectureGraphe = phraseLecture();
  function dessinerGraphe() {
    const e = app.exp();
    const d = donneesGraphe(e);
    if (!d) { grapheZone.replaceChildren(el('p', { class: 'etiquette' }, '📊 Le graphique apparaîtra ici dès qu\'une ligne aura un nom et au moins une mesure.')); return; }
    const unite = e.unite.trim();
    const nomMesure = `${e.mesure.trim() || 'mesure'}${unite ? ` (${unite})` : ''}`;
    const nomChange = e.change.trim() || 'ce qui change';
    const toutes = d.items.flatMap((it) => it.essais);
    const axeY = bornes([...toutes, 0], { depuisZero: true });
    const phrase = (it) => `<b>${echapper(it.nom)}</b> : essais ${it.essais.map((v) => nombre(v, 2)).join(' ; ')} → moyenne <b>${nombre(it.moyenne, 2)}${unite ? ` ${echapper(unite)}` : ''}</b>.`;
    let svg;
    if (d.numerique) {
      const pts = [];
      for (const it of d.items) for (const v of it.essais) pts.push({ x: it.x, y: v, couleur: '#9fb4d6', rayon: 4, phrase: phrase(it) });
      const moyennes = d.items.map((it) => ({ x: it.x, y: it.moyenne, couleur: '#2f6db5', phrase: phrase(it) }));
      const axeX = bornes(d.items.map((it) => it.x));
      svg = el('div', {}, nuageSVG({ points: moyennes, relier: true, axeX, axeY, zone: lectureGraphe, hauteur: 280, etiquette: 'graphique de mes résultats' }));
      // les essais en petits points pâles, sous la courbe des moyennes
      const pale = nuageSVG({ points: pts, axeX, axeY, zone: lectureGraphe, hauteur: 280 });
      const g = svg.firstChild;
      [...pale.querySelectorAll('.mt-pt')].forEach((c) => g.insertBefore(c, g.querySelector('.mt-ligne') || null));
    } else {
      svg = barresSVG({ barres: d.items.map((it) => ({ nom: it.nom, valeur: it.moyenne, phrase: phrase(it) })), axeY, zone: lectureGraphe, hauteur: 260, etiquette: 'graphique de mes résultats' });
    }
    grapheZone.replaceChildren(el('div', { class: 'etiquette' }, '📊 Le graphique de mes résultats (il se dessine tout seul)'),
      titreAxe(`${nomMesure}, en moyenne`, 'y'), svg, titreAxe(nomChange, 'x'), lectureGraphe,
      aideLecture(d.numerique ? [
        'Ce qui change est un <b>nombre</b> : il est sur la règle du bas, dans l\'ordre.',
        '<b>Les gros points bleus</b> sont les moyennes de chaque ligne du tableau ; la ligne les relie dans l\'ordre.',
        '<b>Les petits points pâles</b> sont les essais un par un : s\'ils sont éparpillés, le hasard a beaucoup joué.',
        'La hauteur se lit sur la règle de gauche, dans l\'unité de ta mesure.',
        '<b>Touche un point</b> pour lire sa phrase.',
      ] : [
        '<b>Une barre = une ligne de ton tableau</b>, son nom est écrit dessous.',
        'Sa <b>hauteur</b> est la moyenne de tes essais, à lire sur la règle de gauche (dans l\'unité de ta mesure).',
        'La plus haute barre a la plus grande moyenne… mais si l\'écart est petit, le hasard a pu le faire : regarde tes essais un par un.',
        '<b>Touche une barre</b> pour lire ses essais.',
      ], { titre: 'Comment lire ce graphique' }));
    lectureGraphe.innerHTML = '👆 Touche un point ou une barre pour lire sa phrase.';
  }

  const verification = el('div', { class: 'cn-verif', 'aria-live': 'polite' });
  app.verifier = () => {
    const e = app.exp();
    if (!e) return null;
    const v = verifier(e);
    const n = v.filter((x) => x.ok).length;
    verification.innerHTML = `<b>${n} sur ${v.length}</b><ul>${v.map((x) => `<li class="${x.ok ? 'ok' : 'manque'}">${x.ok ? '✔' : '○'} ${x.texte}</li>`).join('')}</ul>`;
    livre.signaler('verifie', { ok: n === v.length, n, total: v.length });
    return v;
  };

  function dessinerFormulaire() {
    const e = app.exp();
    if (!e) {
      formulaire.replaceChildren(el('div', { class: 'carte-appli' }, el('p', {}, 'Commence une nouvelle expérience (vide), ou pars d\'une des six idées.'),
        el('div', { class: 'cn-cartes-idees' }, ...IDEES.map((i) => el('button', { class: 'cn-idee', onclick: () => app.creer(i.id) }, el('b', {}, `${i.icone} ${i.titre}`), el('small', {}, i.question))))));
      return;
    }
    const choixIdee = el('div', { class: 'rangee' }, ...Object.entries(IDEES_CONCLUSION).map(([k, t]) => el('button', { class: `petit${e.idee === k ? ' actif' : ''}`, 'data-idee': k, onclick: () => { e.idee = k; sauver(); choixIdee.querySelectorAll('button').forEach((b) => b.classList.toggle('actif', b.dataset.idee === k)); } }, t)));
    const modele = e.modele ? trouverIdee(e.modele) : null;
    formulaire.replaceChildren(
      el('div', { class: 'carte-appli' }, champ('titre', { etiquette: 'Titre de l\'expérience', aide: 'Les avions en papier' }),
        modele && modele.adulte ? el('p', { class: 'cn-adulte' }, '👤 Cette expérience se fait avec un adulte.') : null,
        modele && modele.id === 'sporee' ? el('p', { class: 'cn-adulte', html: '🍄 Champignons du magasin seulement. On ne goûte jamais, on se lave les mains. Voir <a href="livre.html?l=vivant/sporee">Des milliards de spores</a>.' }) : null,
        modele && modele.id === 'pendule' ? el('p', { class: 'cn-adulte', html: '⏱ Le pendule a son livre : <a href="livre.html?l=science/modeles">Tous les modèles sont faux…</a> (fais d\'abord l\'expérience, puis compare !).' }) : null),
      section('question', '1. La question', champ('question', { etiquette: 'Ma question', aide: 'Quel avion vole le plus loin ?' })),
      section('hypothese', '2. Mon hypothèse', champ('jePense', { etiquette: 'Je pense que…', multi: true }), champ('parceQue', { etiquette: 'parce que…', multi: true })),
      section('prediction', '3. Ma prédiction', champ('prediction', { etiquette: 'Si mon idée est juste, alors je vais mesurer que…', multi: true })),
      section('protocole', '4. Mon protocole',
        champ('materiel', { etiquette: 'Matériel (une chose par ligne)', multi: true, lignes: 3 }),
        champ('etapes', { etiquette: 'Étapes (une par ligne)', multi: true, lignes: 3 }),
        champ('change', { etiquette: '🔀 Ce qui change (une seule chose !)', aide: 'le modèle d\'avion' }),
        champ('pareil', { etiquette: '🟰 Ce qui reste pareil (une chose par ligne)', multi: true, lignes: 3 }),
        el('div', { class: 'cn-deux' }, champ('mesure', { etiquette: '📏 Ce que je mesure', aide: 'la distance' }), champ('unite', { etiquette: 'Unité', aide: 'cm', court: true }))),
      section('resultats', '5. Mes résultats', resultats),
      section('conclusion', '6. Ma conclusion', el('div', { class: 'cn-etiquette' }, 'Mon idée était…'), choixIdee, champ('conclusion', { etiquette: 'parce que mes résultats montrent que…', multi: true })),
      section('autrement', '7. Ce que je ferais autrement', champ('autrement', { etiquette: 'La prochaine fois, je…', multi: true })),
      el('div', { class: 'carte-appli' }, el('div', { class: 'rangee' }, el('button', { class: 'vert', onclick: () => app.verifier() }, '✔ Vérifier mon carnet'), el('button', { onclick: () => app.imprimer() }, '🖨 Imprimer')), verification));
    dessinerResultats();
  }

  // ---------- la fiche imprimable ----------
  function dessinerFiche() {
    const e = app.exp();
    if (!e) { fiche.innerHTML = ''; return; }
    const t = (x) => echapper(x || '…').replace(/\n/g, '<br>');
    const liste = (x) => `<ul>${(x || '').split('\n').filter((l) => l.trim()).map((l) => `<li>${echapper(l)}</li>`).join('') || '<li>…</li>'}</ul>`;
    const tableau = `<table><tr><th>${t(e.change || 'ce qui change')}</th>${Array.from({ length: NB_ESSAIS }, (_, k) => `<th>essai ${k + 1}</th>`).join('')}<th>moyenne</th></tr>${e.lignes.map((l) => { const m = moyenneLigne(l); return `<tr><td>${t(l.valeur || '')}</td>${l.essais.map((v) => `<td>${echapper(v)}</td>`).join('')}<td>${m === null ? '—' : nombre(m, 2)}</td></tr>`; }).join('')}</table>`;
    fiche.innerHTML = `<h1>📓 ${t(e.titre || 'Mon expérience')}</h1>
      <h2>1. Question</h2><p>${t(e.question)}</p>
      <h2>2. Hypothèse</h2><p>Je pense que ${t(e.jePense)}<br>parce que ${t(e.parceQue)}</p>
      <h2>3. Prédiction</h2><p>${t(e.prediction)}</p>
      <h2>4. Protocole</h2><div class="cn-fiche-cols"><div><b>Matériel</b>${liste(e.materiel)}</div><div><b>Étapes</b>${liste(e.etapes)}</div></div>
      <p><b>Ce qui change :</b> ${t(e.change)} · <b>Ce que je mesure :</b> ${t(e.mesure)} (${t(e.unite)})</p><div><b>Ce qui reste pareil</b>${liste(e.pareil)}</div>
      <h2>5. Résultats</h2>${tableau}<div class="cn-fiche-graphe"></div>
      <h2>6. Conclusion</h2><p>Mon idée était <b>${IDEES_CONCLUSION[e.idee] || '…'}</b>, parce que ${t(e.conclusion)}</p>
      <h2>7. Ce que je ferais autrement</h2><p>${t(e.autrement)}</p>`;
    const g = grapheZone.querySelector('svg');
    if (g) fiche.querySelector('.cn-fiche-graphe').append(g.cloneNode(true));
  }
  app.imprimer = () => {
    dessinerFiche();
    document.body.classList.add('impression-carnet');
    const fin = () => { document.body.classList.remove('impression-carnet'); window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    livre.signaler('imprime');
    if (!app.sansImpression) window.print(); else fin();
  };
  window.addEventListener('beforeprint', dessinerFiche);

  // ---------- actions ----------
  app.creer = (id) => {
    const e = nouvelle(id ? trouverIdee(id) : null, `x${Date.now().toString(36)}${app.liste.length}`);
    app.liste.push(e); app.courante = e.id; confirmerSuppression = false;
    app.sauverTout(); app.dessiner();
    livre.signaler('cree', { id });
    return e;
  };
  app.ouvrir = (id) => { app.courante = id; confirmerSuppression = false; sauver(); app.dessiner(); };
  app.supprimer = () => {
    app.liste = app.liste.filter((x) => x.id !== app.courante);
    app.courante = app.liste.length ? app.liste[app.liste.length - 1].id : null;
    confirmerSuppression = false; app.sauverTout(); app.dessiner();
  };
  /** Remplir des champs (utilisé par les « Montre-moi » et les tests) */
  app.remplir = (valeurs) => { const e = app.exp() || app.creer(); Object.assign(e, valeurs); app.sauverTout(); app.dessiner(); return e; };
  app.surligner = (id) => {
    const s = formulaire.querySelector(`[data-section="${id}"]`);
    formulaire.querySelectorAll('.cn-section.vise').forEach((x) => x.classList.remove('vise'));
    if (!s) return;
    s.classList.add('vise');
    s.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  /** Enlève la partie surlignée et la liste « Vérifier » (en changeant de page du livre) */
  app.effacer = () => { app.surligner(null); verification.innerHTML = ''; };
  app.dessiner = () => { dessinerBarre(); dessinerFormulaire(); verification.innerHTML = ''; };
  app.dessiner();
  return app;
}
