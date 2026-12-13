// SPDX-License-Identifier: LGPL-3.0-or-later
// La feuille A4 « Mon personnage », remplie avec les réponses de la fiche partagée (histoire/commun.js).
// Même mise en page que la fiche papier vierge (une seule page A4, traits noirs, lignes d'au moins 9 mm) :
// les champs vides gardent leurs lignes pour écrire à la main, le cadre « Dessine ton personnage » reçoit
// le dessin fait dans l'appli (s'il y en a un).
//   feuilleHTML(fiche, { numero }) → texte HTML d'une <section class="cp-feuille">
//   imprimerFeuille(fiche, { numero }) → prépare #impression-perso et lance l'impression
import { echapper } from '../../../commun/outils.js';
import { CARACTERES } from '../histoire/commun.js';

const SYMBOLES = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="cpf-crayon" viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16z M14 7l3 3" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="cpf-etoile" viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="cpf-oeil" viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="#000" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="#000" stroke-width="2"/></symbol>
  <symbol id="cpf-coeur" viewBox="0 0 24 24"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="cpf-nuage" viewBox="0 0 24 24"><path d="M7 18h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 9.5 4.3 4.3 0 0 0 7 18z" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="cpf-eclair" viewBox="0 0 24 24"><path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="cpf-sourire" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#000" stroke-width="2"/><path d="M8 14a4.5 4.5 0 0 0 8 0 M9 9.5h.01 M15 9.5h.01" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="cpf-mains" viewBox="0 0 24 24"><circle cx="7" cy="7" r="3" fill="none" stroke="#000" stroke-width="2"/><circle cx="17" cy="7" r="3" fill="none" stroke="#000" stroke-width="2"/><path d="M2 20c0-4 2.5-7 5-7s5 3 5 7 M12 20c0-4 2.5-7 5-7s5 3 5 7" fill="none" stroke="#000" stroke-width="2"/></symbol>
  <symbol id="cpf-chemin" viewBox="0 0 24 24"><path d="M5 21c0-5 7-4 7-9s-6-4-6-8 M15 4l3 2-3 2" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="cpf-cle" viewBox="0 0 24 24"><circle cx="7.5" cy="12" r="4" fill="none" stroke="#000" stroke-width="2"/><path d="M11.5 12H21 M17 12v3 M20 12v2.5" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="cpf-loupe" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6" fill="none" stroke="#000" stroke-width="2"/><path d="M14.5 14.5L21 21" stroke="#000" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="cpf-tache" viewBox="0 0 24 24"><path d="M12 3c3 0 3 3 6 4s2 5 0 7-1 6-5 6-4-3-7-4-3-5-1-7 4-6 7-6z" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/></symbol>
</defs></svg>`;

const icone = (id, t = 20) => `<svg width="${t}" height="${t}"><use href="#cpf-${id}"/></svg>`;
/** Le texte de l'enfant posé sur la ligne (plus petit s'il est long) ; vide → la ligne seule */
function rempli(v) {
  const t = String(v || '').trim();
  if (!t) return '';
  const taille = t.length > 44 ? ' tres-long' : t.length > 26 ? ' long' : '';
  return `<span class="rempli${taille}">${echapper(t)}</span>`;
}
const ligne = (label, v, ic) => `<div class="ligne">${ic ? icone(ic) : ''}<b>${label}</b><span class="trait">${rempli(v)}</span></div>`;
const caseA = (texte, coche) => `<span class="case${coche ? ' coche' : ''}">${texte}</span>`;

export function feuilleHTML(f = {}, { numero = '' } = {}) {
  const sorte = f.sorte || '';
  const autreSorte = sorte === 'autre' ? (f.sorteAutre || '') : '';
  const car = Array.isArray(f.caractere) ? f.caractere : [];
  const debut = String(f.debut || '').trim();
  return `<section class="cp-feuille">
  <h1>${icone('etoile', 30)}Mon personnage<small>Fiche n° ${numero ? `<span class="rempli">${echapper(String(numero))}</span>` : '____'}</small></h1>
  <div class="cadre dessin">
    <span class="etiquette">${icone('crayon', 24)}Dessine ton personnage</span>
    ${f.dessin ? `<img class="dessin-enfant" src="${f.dessin}" alt="dessin du personnage">` : ''}
  </div>
  <div class="deux">
    ${ligne('Nom ou surnom :', f.nom)}
    <div class="ligne"><b>Âge :</b><span class="trait">${rempli(f.age)}</span><b>Où il vit :</b><span class="trait">${rempli(f.habite)}</span></div>
  </div>
  <div class="cases"><b>C'est :</b>${caseA('un humain', sorte === 'humain')}${caseA('un animal', sorte === 'animal')}${caseA('un robot', sorte === 'robot')}${caseA('une créature', sorte === 'creature')}${caseA(`autre : ${autreSorte ? rempli(autreSorte) : '____________'}`, sorte === 'autre')}</div>
  <div class="bloc">
    <h2>${icone('oeil', 22)}À quoi il ressemble</h2>
    <div class="deux">
      ${ligne('Taille :', f.taille)}${ligne('Yeux :', f.yeux)}${ligne('Cheveux, poils :', f.cheveuxPoils)}${ligne('Vêtements :', f.vetements)}${ligne('Signe particulier :', f.signe)}${ligne('Objet fétiche :', f.objet, 'cle')}
    </div>
  </div>
  <div class="bloc">
    <h2>${icone('sourire', 22)}Son caractère <span class="aide">&nbsp;(coche 3 mots)</span></h2>
    <div class="cases">${CARACTERES.map((m) => caseA(m, car.includes(m))).join('')}${caseA(`autre : ${f.caractereAutre ? rempli(f.caractereAutre) : '________________'}`, !!String(f.caractereAutre || '').trim())}</div>
  </div>
  <div class="bloc">
    <div class="deux">
      ${ligne('Il aime :', f.aime, 'coeur')}${ligne('Il n\'aime pas :', f.naimePas, 'tache')}${ligne('Son rêve :', f.veut, 'etoile')}${ligne('Il a peur de :', f.peur, 'nuage')}
      ${ligne('Son talent :', f.talent, 'eclair')}${ligne('Son défaut :', f.defaut, 'loupe')}${ligne('Ses amis :', f.amis, 'mains')}${ligne('Son rival :', f.rival, 'tache')}
    </div>
  </div>
  <div class="bloc">
    <h2>${icone('chemin', 22)}Le début de son aventure : un jour…</h2>
    <div class="lignes"><div class="l"></div><div class="l"></div>${debut ? `<div class="texte-lignes${debut.length > 150 ? ' long' : ''}">${echapper(debut)}</div>` : ''}</div>
  </div>
</section>`;
}

/** Fait tenir chaque réponse sur sa ligne : on réduit la police, puis on passe sur deux petites lignes si besoin.
 *  (La feuille doit être affichée, même hors de l'écran, pour être mesurée.) */
export function ajusterFeuille(racine) {
  for (const r of racine.querySelectorAll('.rempli')) {
    const boite = r.parentElement;
    r.classList.remove('long', 'tres-long');
    let t = 13;
    r.style.fontSize = `${t}pt`; r.style.whiteSpace = 'nowrap';
    while (r.scrollWidth > r.clientWidth + 1 && t > 8.5) { t -= 0.5; r.style.fontSize = `${t}pt`; }
    if (r.scrollWidth > r.clientWidth + 1) {
      r.style.whiteSpace = 'normal'; t = 10;
      r.style.fontSize = `${t}pt`;
      while (r.scrollHeight > boite.clientHeight && t > 6.5) { t -= 0.5; r.style.fontSize = `${t}pt`; }
    }
  }
  for (const r of racine.querySelectorAll('.texte-lignes')) {
    let t = 13; r.style.fontSize = `${t}pt`;
    while (r.scrollHeight > r.clientHeight + 1 && t > 8) { t -= 0.5; r.style.fontSize = `${t}pt`; }
  }
}

/** Prépare la feuille à imprimer (cachée à l'écran) et lance l'impression du navigateur */
export function preparerImpression(f, options) {
  let zone = document.getElementById('impression-perso');
  if (!zone) { zone = document.createElement('div'); zone.id = 'impression-perso'; document.body.append(zone); }
  zone.innerHTML = SYMBOLES + feuilleHTML(f, options);
  zone.style.cssText = 'display:block;position:absolute;left:-10000px;top:0';
  ajusterFeuille(zone);
  zone.style.cssText = '';
  document.body.classList.add('imprime-perso');
  return zone;
}
export function imprimerFeuille(f, options) {
  preparerImpression(f, options);
  window.print();
}
export const SYMBOLES_FEUILLE = SYMBOLES;
if (typeof window !== 'undefined') window.addEventListener('afterprint', () => document.body.classList.remove('imprime-perso'));
