// SPDX-License-Identifier: LGPL-3.0-or-later
// Le moteur du « livre ouvert » : une double page.
//   - à gauche, les explications, découpées en petites pages (Précédent / Suivant) ;
//   - à droite, l'application.
// La page de gauche PILOTE l'appli (boutons « Montre-moi ») et l'appli peut
// faire réagir le texte (livre.dire, livre.signaler).
//
// Un livre est un module JavaScript dans rayons/<rayon>/livres/<id>.js qui exporte :
//
// export default {
//   titre: 'Somme de deux dés', sousTitre: '…',
//   monter(zone, livre) { …construit l'appli dans zone, renvoie un objet « app »… },
//   actions: { nom(app, livre) {…} },          // actions communes à toutes les pages
//   appliLarge: true,                          // (facultatif) l'appli prend plus de place en paysage (ateliers à blocs)
//   pages: [
//     { chapitre: 'Comprendre', titre: '…', texte: `…html…` ou (livre) => `…`,
//       entree(app, livre) {…},                  // quand on arrive sur la page
//       sortie(app, livre) {…},                  // quand on la quitte
//       actions: { nom(app, livre) {…} },        // <button class="montre" data-action="nom">Montre-moi</button>
//       quand: { signal(donnees, livre, app) {…} }, // réaction aux livre.signaler('signal', donnees)
//       etatGarde: 'pourquoi',                   // (rare) cette page GARDE exprès l'état laissé par la page d'avant
//     }, …
//   ]
// }
//
// Règle : ce qu'un « Montre-moi » allume (cases surlignées, mode, calque, zoom, animation…) ne doit pas rester
// sur la page suivante. Chaque page remet l'appli dans l'état qu'elle attend (entree), sauf si elle dit
// etatGarde (ou le livre entier : etatGarde au niveau du livre). Vérifié par tests/etat-pages.cjs.
//
// Dans le texte :
//   <button class="montre" data-action="nom">Montre-moi</button>  → appelle l'action « nom »
//   <span class="mot" data-def="explication">mot savant</span>      → petite bulle d'explication
//   <div data-quand="signal" class="cache">…</div>                   → apparaît quand l'appli envoie ce signal

import { el } from './outils.js';
import { progressionLivre, majLivre } from './progression.js';
import './zoom-image.js';
import { demarrer as demarrerSynchro } from './synchro.js';
import { brancherProjets, boutonProjets } from './projets.js';
import { brancherLivre, estTelephone } from './telephone.js';

// Dossier de la famille : seulement si un parent a branché l'appareil (sinon aucun appel réseau)
if (window.Profils) demarrerSynchro();

export async function ouvrirLivre() {
  const params = new URLSearchParams(location.search);
  const chemin = params.get('l') || '';
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(chemin)) return echec('Ce livre n\'existe pas.');
  const [rayon, id] = chemin.split('/');
  let def;
  try {
    def = (await import(`../rayons/${rayon}/livres/${id}.js`)).default;
  } catch (e) {
    console.error(e);
    return echec('Impossible d\'ouvrir ce livre.');
  }
  const cleProgression = params.get('cle') || chemin; // un même module peut servir plusieurs livres (ex. une fiche par élément)
  const livre = new Livre(def, { chemin, rayon, id, params, cle: cleProgression });
  await livre.demarrer();
  window.livre = livre; // pratique pour les tests
}

function echec(message) {
  document.body.append(el('div', { class: 'erreur-chargement' }, message, ' ', el('a', { href: './' }, 'Retour à l\'étagère')));
}

class Livre {
  constructor(def, infos) {
    this.def = def;
    Object.assign(this, infos);
    this.page = 0;
    this.pages = def.pages || [];
    this.signauxRecus = new Set();
  }

  // ---------- Construction ----------
  async demarrer() {
    const d = this.def;
    document.title = `${typeof d.titre === 'function' ? d.titre(this) : d.titre} — L'Exploratheque`;
    document.body.classList.add('livre', `rayon-${this.rayon}`);
    const titre = typeof d.titre === 'function' ? d.titre(this) : d.titre;
    const sousTitre = typeof d.sousTitre === 'function' ? d.sousTitre(this) : d.sousTitre;

    this.btnAgrandir = el('button', { class: 'petit', title: 'Agrandir l\'appli', onclick: () => this.agrandir() }, '⤢ Agrandir');
    const barre = el('header', { class: 'barre-livre' },
      el('a', { class: 'retour bouton', href: d.retour || `./#${this.rayon}`, title: 'Revenir à la bibliothèque pour choisir une autre activité' }, '📚 Bibliothèque'),
      window.Profils ? window.Profils.bouton('./') : null,
      el('h1', {}, titre, sousTitre ? el('small', {}, sousTitre) : null),
      this.btnAgrandir);
    this.barre = barre; // les ateliers y ajoutent « 💾 Mes projets » (commun/projets.js)

    this.zoneChapitres = el('nav', { class: 'chapitres' });
    this.zoneTexte = el('article', { class: 'texte', tabindex: '-1' });
    this.zoneBulle = el('div', { class: 'bulle', 'aria-live': 'polite' });
    this.btnPrec = el('button', { onclick: () => this.precedent() }, '◀ Précédent');
    this.btnSuiv = el('button', { class: 'principal', onclick: () => this.suivant() }, 'Suivant ▶');
    this.zoneNumero = el('div', { class: 'numero' });
    this.btnRabat = el('button', { class: 'rabat petit', onclick: () => this.replierTexte() }, '▲ Replier');
    this.gauche = el('section', { class: 'page-gauche' },
      this.btnRabat, this.zoneChapitres, this.zoneTexte, this.zoneBulle,
      el('nav', { class: 'nav-pages' }, this.btnPrec, this.zoneNumero, this.btnSuiv));
    this.zoneAppli = el('div', { class: 'appli' });
    this.droite = el('section', { class: 'page-droite' }, this.zoneAppli);
    this.double = el('main', { class: `double-page${d.appliLarge ? ' appli-large' : ''}` }, this.gauche, this.droite);
    // Bouton toujours visible quand l'appli est agrandie ou qu'on défile loin dans la page de droite
    this.droite.append(el('a', { class: 'vers-bibliotheque bouton', href: d.retour || `./#${this.rayon}`, title: 'Revenir à la bibliothèque' }, '📚'));
    document.body.append(barre, this.double);

    this.zoneTexte.addEventListener('click', (e) => this.clicTexte(e));
    document.addEventListener('keydown', (e) => this.clavier(e));

    // « 💾 Mes projets » (commun/projets.js) : les clés de l'atelier vont dans le projet courant, avant que l'appli les lise
    if (d.projets && window.Profils) {
      const cfg = typeof d.projets === 'function' ? d.projets(this) : d.projets;
      if (cfg) {
        this.projets = brancherProjets(this, cfg, {
          lireOrig: (cle, defaut) => { const x = progressionLivre(this.cle).donnees; return cle in x ? x[cle] : defaut; },
          garderOrig: (cle, valeur) => majLivre(this.cle, (a) => ({ donnees: { ...a.donnees, [cle]: valeur } })),
          toutesCles: () => Object.keys(progressionLivre(this.cle).donnees),
        });
        this.boutonProjets = boutonProjets(this, () => this.projets);
        this.projets.abonner(() => this.boutonProjets.maj());
      }
    }
    // Sur téléphone : onglets Lire / Faire, barres, sous-pages, menu ☰ (commun/telephone.js) ; hors téléphone, rien ne change
    this.tel = brancherLivre(this);
    this.app = d.monter ? await d.monter(this.zoneAppli, this) : null;
    if (!this.pages.length) this.gauche.classList.add('cache');

    const prog = progressionLivre(this.cle);
    const depuisAdresse = /^#p(\d+)$/.exec(location.hash);
    const depart = depuisAdresse ? Number(depuisAdresse[1]) - 1 : prog.dernierePage;
    this.allerA(Math.min(Math.max(depart, 0), Math.max(this.pages.length - 1, 0)), { premiere: true });
    // Sa place dans les parcours (commun/parcours-livre.js) : bouton 🧭 en haut, « avant / après » à la dernière page
    if (this.pages.length) import('./parcours-livre.js').then((m) => m.brancher(this)).catch((e) => console.warn('parcours :', e));
  }

  // ---------- Navigation ----------
  allerA(i, { premiere = false } = {}) {
    if (!this.pages.length) return;
    i = Math.max(0, Math.min(this.pages.length - 1, i));
    const ancienne = this.pages[this.page];
    if (!premiere && ancienne && ancienne.sortie) ancienne.sortie(this.app, this);
    this.page = i;
    this.hypothesesPlacees = null; // nouvelle page : ses boîtes « Mon hypothèse » seront placées par son entree()
    this.taire();
    this.signauxRecus.clear();
    this.dessinerTexte();
    const p = this.pages[i];
    if (p.entree) p.entree(this.app, this);
    history.replaceState(null, '', `${location.pathname}${location.search}#p${i + 1}`);
    majLivre(this.cle, (a) => ({
      dernierePage: i,
      pagesVues: [...new Set([...a.pagesVues, i])].sort((x, y) => x - y),
      termine: a.termine || i === this.pages.length - 1,
    }));
    this.dessinerNav();
    this.zoneTexte.scrollTop = 0;
    if (this.tel) this.tel.pageChangee();
  }
  suivant() {
    if (this.tel && estTelephone()) { this.tel.suivant(); return; } // sur téléphone, ▶ passe d'abord par les sous-pages
    this.suivantPage();
  }
  suivantPage() {
    if (this.page < this.pages.length - 1) this.allerA(this.page + 1);
    else location.href = this.def.retour || `./#${this.rayon}`; // dernière page : retour à la bibliothèque
  }
  precedent() {
    if (this.tel && estTelephone()) { this.tel.precedent(); return; }
    if (this.page > 0) this.allerA(this.page - 1);
  }
  pagesVues() { return new Set(progressionLivre(this.cle).pagesVues); }

  dessinerTexte() {
    const p = this.pages[this.page];
    const texte = typeof p.texte === 'function' ? p.texte(this, this.app) : (p.texte || '');
    this.zoneTexte.innerHTML = (p.titre ? `<h2>${p.titre}</h2>` : '') + texte;
    if (this.finDeLivre && this.page === this.pages.length - 1) this.zoneTexte.append(this.finDeLivre());
    // les boîtes « Mon hypothèse » placées sur cette page (commun/hypothese.js) survivent à majTexte()
    const placees = this.hypothesesPlacees && this.hypothesesPlacees.page === this.page ? this.hypothesesPlacees.boites : null;
    if (placees) for (const n of this.zoneTexte.querySelectorAll('[data-hypothese]')) { const b = placees.get(n.dataset.hypothese); if (b) n.replaceChildren(b); }
    for (const n of this.zoneTexte.querySelectorAll('[data-quand]')) {
      if (this.signauxRecus.has(n.dataset.quand)) n.classList.remove('cache');
    }
  }
  /** Redessine le texte de la page courante (utile si le texte dépend de l'état de l'appli) */
  majTexte() { const s = this.zoneTexte.scrollTop; this.dessinerTexte(); this.zoneTexte.scrollTop = s; }

  dessinerNav() {
    const vues = new Set(progressionLivre(this.cle).pagesVues);
    // Onglets de chapitres
    const chapitres = [];
    this.pages.forEach((p, i) => { if (p.chapitre && !chapitres.find((c) => c.nom === p.chapitre)) chapitres.push({ nom: p.chapitre, debut: i }); });
    this.zoneChapitres.replaceChildren(...chapitres.map((c) =>
      el('button', { class: this.pages[this.page].chapitre === c.nom ? 'actif' : '', onclick: () => this.allerA(c.debut) }, c.nom)));
    this.zoneChapitres.classList.toggle('cache', chapitres.length < 2);
    // Numéro + petits points
    const points = el('div', { class: 'points' }, ...this.pages.map((_, i) =>
      el('i', { class: i === this.page ? 'ici' : vues.has(i) ? 'vu' : '', title: `Page ${i + 1}` })));
    this.zoneNumero.replaceChildren(el('div', {}, `Page ${this.page + 1} sur ${this.pages.length}`), points);
    this.btnPrec.disabled = this.page === 0;
    const derniere = this.page === this.pages.length - 1;
    this.btnSuiv.disabled = false;
    this.btnSuiv.textContent = derniere ? '📚 Autre activité' : 'Suivant ▶';
    this.btnSuiv.title = derniere ? 'Fin du livre : revenir à la bibliothèque pour choisir une autre activité' : '';
  }

  clicTexte(e) {
    const b = e.target.closest('button[data-action]');
    if (b) {
      const nom = b.dataset.action;
      const p = this.pages[this.page];
      const f = (p.actions && p.actions[nom]) || (this.def.actions && this.def.actions[nom]);
      this.dernierMontre = b.textContent; // le nom d'un exemple (commun/projets.js)
      if (f) {
        f(this.app, this, b.dataset);
        if (this.tel && estTelephone()) { this.tel.ouvrir('faire'); this.tel.apresMontre(); } // sur téléphone : on va voir l'appli (et le panneau où il se passe quelque chose)
        else if (this.double.classList.contains('texte-replie') === false && window.matchMedia('(orientation: portrait) and (max-width: 1100px)').matches) {
          this.droite.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else console.warn('Action inconnue :', nom);
      return;
    }
    const lien = e.target.closest('[data-page]');
    if (lien) { this.allerA(Number(lien.dataset.page) - 1); return; }
    const mot = e.target.closest('.mot[data-def]');
    if (mot) montrerDefinition(mot);
  }

  clavier(e) {
    const cible = e.target;
    if (cible.closest && cible.closest('input, textarea, select, [contenteditable], .blocklyWidgetDiv, .injectionDiv')) return;
    if (e.altKey || e.ctrlKey || e.metaKey || !this.pages.length || this.def.flechesPourAppli) return;
    if (e.key === 'ArrowRight') { if (this.page < this.pages.length - 1 || this.sousPage < this.sousPages - 1) this.suivant(); }
    else if (e.key === 'ArrowLeft') this.precedent();
  }

  // ---------- Dialogue avec l'appli ----------
  /** Affiche un message sous le texte. ton : '', 'bon', 'attention', 'erreur' */
  dire(html, ton = '') {
    this.zoneBulle.className = `bulle ${ton}`;
    this.zoneBulle.innerHTML = html;
  }
  taire() { this.zoneBulle.className = 'bulle'; this.zoneBulle.innerHTML = ''; }

  /** L'appli prévient le texte qu'il s'est passé quelque chose */
  signaler(nom, donnees) {
    this.signauxRecus.add(nom);
    for (const n of this.zoneTexte.querySelectorAll(`[data-quand="${nom}"]`)) n.classList.remove('cache');
    const p = this.pages[this.page];
    if (p && p.quand && p.quand[nom]) p.quand[nom](donnees, this, this.app);
    if (this.def.quand && this.def.quand[nom]) this.def.quand[nom](donnees, this, this.app);
  }

  /** Retient une réussite (affichée sur l'étagère) */
  reussir(cle, valeur = true) { majLivre(this.cle, (a) => ({ reussites: { ...a.reussites, [cle]: valeur } })); }
  reussites() { return progressionLivre(this.cle).reussites; }
  /** Petite mémoire propre au livre (réglages, travail en cours…) */
  lire(cle, defaut) { const d = progressionLivre(this.cle).donnees; return cle in d ? d[cle] : defaut; }
  garder(cle, valeur) { majLivre(this.cle, (a) => ({ donnees: { ...a.donnees, [cle]: valeur } })); }

  agrandir(oui) {
    const v = oui === undefined ? !this.double.classList.contains('agrandie') : oui;
    if (this.tel) this.tel.ouvrir(v ? 'faire' : 'lire'); // sur téléphone : agrandi = l'onglet Faire
    this.double.classList.toggle('agrandie', v);
    this.btnAgrandir.textContent = v ? '📖 Remettre le texte' : '⤢ Agrandir';
    window.dispatchEvent(new Event('resize'));
  }
  replierTexte(oui) {
    const v = oui === undefined ? !this.double.classList.contains('texte-replie') : oui;
    this.double.classList.toggle('texte-replie', v);
    this.btnRabat.textContent = v ? '▼ Lire le texte' : '▲ Replier';
    window.dispatchEvent(new Event('resize'));
  }
}

// ---------- Petite bulle qui explique un mot ----------
let bulleMot = null;
function montrerDefinition(mot) {
  if (bulleMot) bulleMot.remove();
  bulleMot = el('div', { class: 'infobulle', html: mot.dataset.def });
  document.body.append(bulleMot);
  const r = mot.getBoundingClientRect();
  const b = bulleMot.getBoundingClientRect();
  bulleMot.style.left = `${Math.max(8, Math.min(innerWidth - b.width - 8, r.left))}px`;
  bulleMot.style.top = `${r.bottom + 6 + b.height > innerHeight ? r.top - b.height - 6 : r.bottom + 6}px`;
  const fermer = (e) => { if (e.target !== mot) { bulleMot?.remove(); bulleMot = null; document.removeEventListener('pointerdown', fermer); } };
  setTimeout(() => document.addEventListener('pointerdown', fermer), 0);
}
