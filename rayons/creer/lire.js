// SPDX-License-Identifier: LGPL-3.0-or-later
// « 🔊 Lis-moi » : la tablette lit le texte à voix haute (synthèse vocale du navigateur, en français).
// Rien n'est envoyé sur Internet : c'est le navigateur qui parle. Désactivable (mémorisé sur l'appareil).
//
//   import { lireTexte, arreterLecture, ajouterBoutonLire, lectureDisponible } from '../lire.js';
//   lireTexte('Bonjour !');                       // lit une phrase
//   ajouterBoutonLire(livre);                     // à appeler dans entree() : ajoute 🔊 en haut de la page de gauche
//   ajouterBoutonLire(livre, element)             // ou un bouton qui lit le texte d'un élément donné

const CLE = 'exploratheque.creer.lire';

export const lectureDisponible = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
export function lectureActivee() { try { return localStorage.getItem(CLE) !== 'non'; } catch { return true; } }
export function activerLecture(oui) { try { localStorage.setItem(CLE, oui ? 'oui' : 'non'); } catch { /* rien */ } if (!oui) arreterLecture(); }

let voixFr = null;
function choisirVoix() {
  if (!lectureDisponible()) return null;
  const voix = window.speechSynthesis.getVoices();
  voixFr = voix.find((v) => /^fr(-|_)FR/i.test(v.lang)) || voix.find((v) => /^fr/i.test(v.lang)) || null;
  return voixFr;
}
if (lectureDisponible()) { choisirVoix(); window.speechSynthesis.addEventListener?.('voiceschanged', choisirVoix); }

export function arreterLecture() { if (lectureDisponible()) window.speechSynthesis.cancel(); }

/** Lit un texte (les émojis et les symboles sont enlevés pour ne pas être épelés) */
export function lireTexte(texte, { surFin } = {}) {
  if (!lectureDisponible() || !lectureActivee()) return false;
  arreterLecture();
  const propre = String(texte).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!propre) return false;
  const u = new SpeechSynthesisUtterance(propre);
  u.lang = 'fr-FR'; u.rate = 0.92; u.pitch = 1.05;
  if (voixFr || choisirVoix()) u.voice = voixFr;
  if (surFin) u.onend = surFin;
  window.speechSynthesis.speak(u);
  return true;
}

/** Ajoute un bouton 🔊 qui lit la page de gauche (ou l'élément donné) ; un 2e appui arrête. */
export function ajouterBoutonLire(livre, cible) {
  if (!lectureDisponible()) return null;
  const zone = cible || livre.zoneTexte;
  if (!zone || zone.querySelector(':scope > .bouton-lire')) return null;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'bouton-lire petit';
  const maj = (enCours) => { b.textContent = enCours ? '⏹ Arrêter' : (lectureActivee() ? '🔊 Lis-moi' : '🔇 Lecture coupée'); };
  maj(false);
  b.addEventListener('click', () => {
    if (!lectureActivee()) { activerLecture(true); maj(false); }
    if (window.speechSynthesis.speaking) { arreterLecture(); maj(false); return; }
    const copie = zone.cloneNode(true);
    copie.querySelectorAll('.bouton-lire, button, .cache').forEach((n) => n.remove());
    // une pause après chaque titre et entre les paragraphes (sinon la voix colle « …des casesTu as… »)
    copie.querySelectorAll('h1, h2, h3, h4').forEach((n) => n.append(/[.!?…:]\s*$/.test(n.textContent) ? ' ' : '. '));
    copie.querySelectorAll('p, li, div').forEach((n) => n.append(' '));
    if (lireTexte(copie.textContent, { surFin: () => maj(false) })) maj(true);
  });
  zone.prepend(b);
  return b;
}
