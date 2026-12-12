// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli de « La machine mystère » : la machine, les essais, les paris, la liste des idées, le juge.
import { el } from '../../../commun/outils.js';
import { NIVEAUX, REGLES, FORMES, COULEURS, niveau, repondre, valable, ideesVivantes, eliminees, bilan, contreExemple, ecrireNombres } from './machines.js';

const NOM_FORME = { rond: 'rond', carre: 'carré', triangle: 'triangle' };
const NOM_COULEUR = { rouge: 'rouge', bleu: 'bleu', jaune: 'jaune' };
const TEINTE = { rouge: '#d2463b', bleu: '#2f6db5', jaune: '#e6b400' };

/** Dessin d'une pièce (SVG) */
export function dessinPiece(p, taille = 34) {
  const [f, c] = p.split('-');
  const s = taille, m = s / 2;
  const forme = f === 'rond' ? `<circle cx="${m}" cy="${m}" r="${m - 3}"/>`
    : f === 'carre' ? `<rect x="4" y="4" width="${s - 8}" height="${s - 8}" rx="2"/>`
      : `<polygon points="${m},3 ${s - 3},${s - 4} 3,${s - 4}"/>`;
  return `<svg class="mt-piece" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" role="img" aria-label="${NOM_FORME[f]} ${NOM_COULEUR[c]}"><g fill="${TEINTE[c]}" stroke="#2b2620" stroke-width="1.5">${forme}</g></svg>`;
}
export const nomPiece = (p) => { const [f, c] = p.split('-'); return `${NOM_FORME[f]} ${NOM_COULEUR[c]}`; };
/** Un triplet en HTML (nombres ou pièces dessinées) */
export function ecrire(niv, t) {
  return niv.genre === 'formes' ? `<span class="mt-trio">${t.map((p) => dessinPiece(p, 22)).join('')}</span>` : `<b class="mt-nb">${ecrireNombres(t)}</b>`;
}
const ouiNon = (v) => (v ? '<b class="mt-oui">OUI</b>' : '<b class="mt-non">NON</b>');

export function monterMachine(zone, livre) {
  const memoire = livre.lire('niveaux', {});
  const app = { niv: NIVEAUX[0], tests: [], voirIdees: false, memoire };
  const racine = el('div', { class: 'mt-app' });
  zone.append(racine);

  const titre = el('div', { class: 'titre-appli' });
  const ecran = el('div', { class: 'mt-ecran', 'aria-live': 'polite' });
  const exemple = el('div', { class: 'mt-exemple' });
  const entree = el('div', { class: 'mt-entree' });
  const btnOui = el('button', { class: 'vert mt-tester', onclick: () => app.tester(true) }, 'Tester — je parie OUI ✔');
  const btnNon = el('button', { class: 'principal mt-tester', onclick: () => app.tester(false) }, 'Tester — je parie NON ✘');
  const compteurs = el('div', { class: 'mt-compteurs' });
  const historique = el('ol', { class: 'mt-historique', reversed: true });
  const idees = el('div', { class: 'carte-appli mt-idees cache' });
  const choixRegle = el('div', { class: 'mt-choix' });
  const verdict = el('div', { class: 'mt-verdict', 'aria-live': 'polite' });
  const btnRegle = el('button', { onclick: () => app.ouvrirChoix() }, '💡 Je connais la règle !');
  const btnVoirIdees = el('button', { class: 'petit', onclick: () => app.montrerIdees(!app.voirIdees) }, '');
  const btnRecommencer = el('button', { class: 'petit', onclick: () => app.charger(app.niv.id) }, '↺ Recommencer cette machine');
  const choixNiveau = el('div', { class: 'rangee mt-niveaux' });

  racine.append(
    el('div', { class: 'carte-appli' }, choixNiveau),
    el('div', { class: 'carte-appli mt-machine' }, titre, exemple, ecran),
    el('div', { class: 'carte-appli' },
      el('div', { class: 'etiquette' }, 'Ton essai : trois nombres de ton choix'),
      entree,
      el('div', { class: 'rangee' }, btnOui, btnNon),
      compteurs),
    idees,
    el('div', { class: 'carte-appli' }, el('div', { class: 'rangee' }, btnRegle, btnVoirIdees, btnRecommencer), choixRegle, verdict),
    el('div', { class: 'carte-appli' }, el('div', { class: 'etiquette' }, 'Tes tests (le plus récent en haut)'), historique));

  // ----- l'entrée : trois nombres, ou trois pièces -----
  let champs = [];
  function dessinerEntree() {
    if (app.niv.genre === 'formes') {
      champs = app.niv.exemple.map((p) => ({ valeur: p }));
      entree.replaceChildren(...champs.map((ch, i) => {
        const vue = el('div', { class: 'mt-case-piece', html: dessinPiece(ch.valeur, 44) });
        const maj = () => { vue.innerHTML = dessinPiece(ch.valeur, 44); };
        const tourner = (liste, k) => { const [f, c] = ch.valeur.split('-'); const parts = [f, c]; parts[k] = liste[(liste.indexOf(parts[k]) + 1) % liste.length]; ch.valeur = parts.join('-'); maj(); };
        return el('div', { class: 'mt-slot' }, el('span', { class: 'etiquette' }, `pièce ${i + 1}`), vue,
          el('button', { class: 'petit', onclick: () => tourner(FORMES, 0), 'aria-label': `changer la forme de la pièce ${i + 1}` }, 'forme ⟳'),
          el('button', { class: 'petit', onclick: () => tourner(COULEURS, 1), 'aria-label': `changer la couleur de la pièce ${i + 1}` }, 'couleur ⟳'));
      }));
      entree.previousElementSibling.textContent = 'Ton essai : trois pièces (touche « forme » et « couleur » pour les changer)';
    } else {
      champs = [0, 1, 2].map((i) => el('input', { type: 'number', inputmode: 'numeric', step: 1, min: -999, max: 999, value: '', class: 'mt-champ', 'aria-label': `nombre ${i + 1}` }));
      champs.forEach((c, i) => c.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); (champs[i + 1] || btnOui).focus(); } }));
      entree.replaceChildren(...champs.flatMap((c, i) => (i ? [el('span', { class: 'mt-tiret' }, '–'), c] : [c])));
      entree.previousElementSibling.textContent = 'Ton essai : trois nombres de ton choix (nombres entiers)';
    }
  }
  const lireEntree = () => (app.niv.genre === 'formes' ? champs.map((c) => c.valeur) : champs.map((c) => (c.value.trim() === '' ? NaN : Number(c.value))));
  app.poser = (t) => {
    if (app.niv.genre === 'formes') { t.forEach((p, i) => { champs[i].valeur = p; }); entree.querySelectorAll('.mt-case-piece').forEach((v, i) => { v.innerHTML = dessinPiece(t[i], 44); }); }
    else t.forEach((x, i) => { champs[i].value = String(x); });
  };

  // ----- un test -----
  app.tester = (pari, t = lireEntree()) => {
    if (!valable(app.niv, t)) {
      ecran.className = 'mt-ecran attend';
      ecran.innerHTML = 'Écris trois nombres entiers (entre −999 et 999) dans les trois cases.';
      return null;
    }
    const avant = ideesVivantes(app.niv, app.tests);
    const test = { t, oui: repondre(app.niv, t), pari };
    app.tests.push(test);
    test.elimine = eliminees(app.niv, avant, test);
    ecran.className = `mt-ecran ${test.oui ? 'oui' : 'non'}`;
    ecran.innerHTML = `${ecrire(app.niv, t)} → ${ouiNon(test.oui)}${pari === test.oui ? '' : ' <span class="mt-surprise">😮 surprise !</span>'}`;
    ecran.classList.remove('clignote'); void ecran.offsetWidth; ecran.classList.add('clignote');
    dessinerTests();
    livre.signaler('test', { test, bilan: bilan(app.tests), niv: app.niv });
    return test;
  };

  function dessinerTests() {
    const b = bilan(app.tests);
    compteurs.innerHTML = `Tests : <b>${b.n}</b> · 🎯 tests qui cherchaient le NON : <b>${b.chercheNon}</b> · 😮 surprises : <b>${b.surprises}</b>`;
    historique.replaceChildren(...app.tests.map((e, i) => el('li', { class: e.pari === false ? 'cherche-non' : '', value: i + 1, html:
      `${ecrire(app.niv, e.t)} → ${ouiNon(e.oui)} <small>(tu pariais ${e.pari ? 'OUI' : 'NON'}${e.pari === false ? ' 🎯' : ''}${e.pari !== e.oui ? ' — 😮 surprise' : ''})</small>${app.voirIdees && e.elimine.length ? `<br><small>✂ élimine : ${e.elimine.map((id) => `« ${REGLES[id].texte} »`).join(', ')}</small>` : ''}` })).reverse());
    dessinerIdees();
  }

  function dessinerIdees() {
    btnVoirIdees.textContent = app.voirIdees ? '🙈 Cacher les idées possibles' : '📋 Voir les idées possibles';
    idees.classList.toggle('cache', !app.voirIdees);
    if (!app.voirIdees) return;
    const vivantes = ideesVivantes(app.niv, app.tests);
    const uneMorte = vivantes.length < app.niv.idees.length;
    idees.replaceChildren(
      el('div', { class: 'etiquette' }, `Les idées de la liste encore possibles : ${vivantes.length} sur ${app.niv.idees.length}`),
      uneMorte ? el('div', { class: 'mt-aide-idees' }, '✂ Une idée « meurt » dès qu\'elle se trompe sur un seul essai : elle avait prédit OUI et la machine a dit NON, ou l\'inverse.') : null,
      el('ul', { class: 'mt-liste-idees' }, ...app.niv.idees.map((id) => {
        const vivante = vivantes.includes(id);
        const tueur = vivante ? null : [{ t: app.niv.exemple, oui: true }, ...app.tests].find((e) => REGLES[id].f(e.t) !== e.oui);
        return el('li', { class: vivante ? 'vivante' : 'morte', html: vivante ? `✅ ${REGLES[id].texte}` : `✂ <s>${REGLES[id].texte}</s> <small>(tuée par ${ecrire(app.niv, tueur.t)} : cette idée disait <b>${tueur.oui ? 'NON' : 'OUI'}</b>, la machine a dit <b>${tueur.oui ? 'OUI' : 'NON'}</b>)</small>` });
      })));
  }
  app.montrerIdees = (v) => { app.voirIdees = v; dessinerTests(); };

  // ----- annoncer la règle -----
  app.ouvrirChoix = () => {
    verdict.innerHTML = '';
    choixRegle.replaceChildren(el('div', { class: 'etiquette' }, 'Quelle est la règle de la machine ?'),
      ...app.niv.idees.map((id) => el('button', { class: 'mt-idee', 'data-idee': id, onclick: () => app.annoncer(id) }, REGLES[id].texte)));
  };
  app.annoncer = (id) => {
    const ex = contreExemple(app.niv, id, app.tests);
    const vivantes = ideesVivantes(app.niv, app.tests);
    const b = bilan(app.tests);
    let r;
    if (!ex) {
      const prouvee = vivantes.length === 1;
      r = { ok: true, prouvee, id };
      verdict.className = 'mt-verdict bon';
      verdict.innerHTML = `🎉 <b>C'est la bonne règle : « ${REGLES[id].texte} ».</b> ` + (prouvee
        ? `Et tes tests le prouvaient : toutes les autres idées de la liste avaient été éliminées. Tu as fait ${b.n} test${b.n > 1 ? 's' : ''}, dont <b>${b.chercheNon}</b> qui cherchai${b.chercheNon > 1 ? 'ent' : 't'} le NON.`
        : `Mais attention : tes tests ne le prouvaient pas encore. Ces idées-là marchaient aussi avec tous tes tests : ${vivantes.filter((x) => x !== id).map((x) => `« ${REGLES[x].texte} »`).join(', ')}. Tu as eu raison… un peu par chance !`);
      const m = { ...livre.lire('niveaux', {}) };
      m[app.niv.id] = { trouve: true, prouvee: prouvee || !!(m[app.niv.id] && m[app.niv.id].prouvee), tests: b.n, chercheNon: b.chercheNon };
      livre.garder('niveaux', m);
      app.memoire = m;
      livre.reussir(app.niv.id);
      dessinerNiveaux();
    } else {
      r = { ok: false, id, ex };
      verdict.className = 'mt-verdict erreur';
      verdict.innerHTML = ex.deja
        ? `✘ Ce n'est pas ça. Regarde ton test ${ecrire(app.niv, ex.t)} : la machine a dit ${ouiNon(ex.machine)}, alors que l'idée « ${REGLES[id].texte} » dit ${ouiNon(ex.idee)}. Tes propres tests éliminaient déjà cette idée !`
        : `✘ Ce n'est pas ça. Essaie par exemple ${ecrire(app.niv, ex.t)} : l'idée « ${REGLES[id].texte} » dit ${ouiNon(ex.idee)}… et la machine dit ${ouiNon(ex.machine)}. <br>Un seul test bien choisi a suffi pour éliminer cette idée. Continue à tester !`;
      if (!ex.deja) { app.poser(ex.t); app.tester(ex.idee, ex.t); }
    }
    livre.signaler('regle', r);
    return r;
  };

  function dessinerNiveaux() {
    choixNiveau.replaceChildren(el('span', { class: 'etiquette' }, 'Machine :'), ...NIVEAUX.map((n) => {
      const m = app.memoire[n.id];
      return el('button', { class: `petit${n === app.niv ? ' actif' : ''}`, onclick: () => app.charger(n.id), title: n.nom },
        `${n.genre === 'formes' ? '🔷' : NIVEAUX.indexOf(n) + 1}${m && m.trouve ? (m.prouvee ? ' ⭐⭐' : ' ⭐') : ''}`);
    }));
  }

  app.charger = (id, { voirIdees } = {}) => {
    app.niv = niveau(id);
    app.tests = [];
    if (voirIdees !== undefined) app.voirIdees = voirIdees;
    titre.textContent = `🔍 ${app.niv.nom}`;
    exemple.innerHTML = `Exemple donné au départ : ${ecrire(app.niv, app.niv.exemple)} → ${ouiNon(true)}`;
    ecran.className = 'mt-ecran attend';
    ecran.innerHTML = 'La machine attend ton essai…';
    choixRegle.replaceChildren(); verdict.innerHTML = ''; verdict.className = 'mt-verdict';
    dessinerEntree();
    dessinerTests();
    dessinerNiveaux();
  };
  app.bilan = () => bilan(app.tests);
  app.charger('wason');
  return app;
}
