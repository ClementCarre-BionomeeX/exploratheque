// SPDX-License-Identifier: LGPL-3.0-or-later
// Les lumières des abysses : trois petits jeux dans le noir (le leurre, l'ombre effacée, le flash)
// et la chimie de la lumière vivante.
import { el, hasardGraine } from '../../../commun/outils.js';
import { F, lumiereTotale, nb } from '../abysses/abysses-calculs.js';
import { choix, photoEspece, sources, vig } from '../abysses/abysses-ui.js';

const L = 600, H = 380; // taille logique du dessin
// Jeu « ombre » : profondeurs proposées et tolérance du prédateur (règle du jeu)
export const PROFS_OMBRE = [200, 250, 300, 400, 500];
export const TOLERANCE_OMBRE = 0.25; // le prédateur voit l'ombre si l'écart dépasse 25 % de la lumière du fond
/** Lumière qui descend à la profondeur z, comparée à celle de 200 m (calcul eau pure) */
export const lumiereDessus = (z) => lumiereTotale(z) / lumiereTotale(PROFS_OMBRE[0]);
export function ombreVue(z, ventre) { const fond = lumiereDessus(z); return Math.abs(ventre - fond) > TOLERANCE_OMBRE * fond; }

function monter(zone, livre) {
  const canvas = el('canvas', { width: L, height: H, 'aria-label': 'La mer, dans le noir' });
  const ctx = canvas.getContext('2d');
  const barre = el('div', { class: 'aby-jeu-barre' });
  const score = el('div', { class: 'aby-score' });
  const cJeu = choix([{ v: 'leurre', texte: '🎣 Le leurre' }, { v: 'ombre', texte: '🔦 L\'ombre effacée' }, { v: 'flash', texte: '⚡ Le flash' }], 'leurre', (v) => app.jeu(v));
  zone.append(el('div', { class: 'titre-appli' }, 'Jeux dans le noir'), cJeu, el('div', { class: 'aby-jeu' }, canvas), barre, score,
    sources('biolum_part', 'biolum_reaction', 'contre_illumination', 'leurre'));
  // Le hasard de chaque partie dépend seulement du jeu et du numéro de la partie de ce jeu (pas de ce qu'on a fait
  // avant dans un autre jeu) : arriver sur une page donne toujours la même première partie.
  let h = hasardGraine(7);
  const parties = {};
  const app = { mode: null, anim: 0 };
  const stop = () => { cancelAnimationFrame(app.anim); app.anim = 0; };
  const lueur = (x, y, r, c, a = 1) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  };
  const fond = (c = '#020812') => { ctx.fillStyle = c; ctx.fillRect(0, 0, L, H); };

  // ---------------- Jeu 1 : le leurre de la baudroie ----------------
  function jeuLeurre() {
    const j = { allume: false, proies: [], manges: 0, t0: performance.now(), duree: 30000, fini: false };
    for (let i = 0; i < 10; i++) j.proies.push({ x: 300 + h() * 280, y: 20 + h() * (H - 40), vx: 0, vy: 0 });
    const LEURRE = { x: 205, y: 150 }, BOUCHE = { x: 150, y: 205 };
    const bLeurre = el('button', { class: 'principal', onclick: () => { j.allume = !j.allume; bLeurre.textContent = j.allume ? '💡 Leurre allumé' : '⚫ Leurre éteint'; } }, '⚫ Leurre éteint');
    const bCroque = el('button', { class: 'vert', onclick: croquer }, '🦷 Croquer !');
    const bRejouer = el('button', { onclick: () => app.jeu('leurre') }, '↺ Rejouer');
    barre.replaceChildren(bLeurre, bCroque, bRejouer);
    function croquer() {
      if (j.fini) return;
      const avant = j.proies.length;
      j.proies = j.proies.filter((p) => Math.hypot(p.x - LEURRE.x, p.y - LEURRE.y) > 55);
      j.manges += avant - j.proies.length;
      while (j.proies.length < 10) j.proies.push({ x: L - 10, y: 20 + h() * (H - 40), vx: 0, vy: 0 });
      j.croque = performance.now();
      livre.signaler('croque', { manges: j.manges, allume: j.allume });
    }
    j.croquer = croquer; j.basculer = () => bLeurre.click();
    function image(t) {
      const reste = Math.max(0, j.duree - (t - j.t0));
      for (const p of j.proies) {
        p.vx += (h() - 0.5) * 0.5; p.vy += (h() - 0.5) * 0.5;
        const d = Math.hypot(p.x - LEURRE.x, p.y - LEURRE.y);
        if (j.allume && d < 260) { p.vx += (LEURRE.x - p.x) / d * 0.22; p.vy += (LEURRE.y - p.y) / d * 0.22; }
        p.vx *= 0.92; p.vy *= 0.92; p.x += p.vx; p.y += p.vy;
        p.x = Math.min(L - 5, Math.max(LEURRE.x - 40, p.x)); p.y = Math.min(H - 5, Math.max(5, p.y));
      }
      fond();
      // la baudroie (schéma) : corps sombre, grande bouche, tige et leurre
      ctx.fillStyle = '#15151b'; ctx.beginPath(); ctx.ellipse(110, 200, 85, 62, 0, 0, 7); ctx.fill();
      const ouvert = j.croque && t - j.croque < 250;
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(150, 190); ctx.lineTo(195, ouvert ? 160 : 195); ctx.lineTo(195, ouvert ? 250 : 215); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(160 + k * 6, 193); ctx.lineTo(162 + k * 6, 200); ctx.stroke(); }
      ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, 140); ctx.quadraticCurveTo(170, 95, LEURRE.x, LEURRE.y); ctx.stroke();
      if (j.allume) lueur(LEURRE.x, LEURRE.y, 70, 'rgba(110,230,255,0.9)');
      ctx.fillStyle = j.allume ? '#bff6ff' : '#333'; ctx.beginPath(); ctx.arc(LEURRE.x, LEURRE.y, 6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffffff22'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(LEURRE.x, LEURRE.y, 55, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      for (const p of j.proies) { lueur(p.x, p.y, 7, 'rgba(120,200,255,0.8)'); }
      ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
      ctx.fillText(`⏱ ${Math.ceil(reste / 1000)} s`, L - 70, 24);
      score.textContent = `Proies croquées : ${j.manges}`;
      if (reste <= 0) {
        j.fini = true; score.textContent = `Fini : ${j.manges} proie${j.manges > 1 ? 's' : ''} croquée${j.manges > 1 ? 's' : ''} en ${j.duree / 1000} s.`;
        livre.signaler('finLeurre', j.manges); return;
      }
      app.anim = requestAnimationFrame(image);
    }
    image(performance.now()); // la première image tout de suite : le canevas ne garde pas l'image du jeu d'avant
    return j;
  }

  // ---------------- Jeu 2 : l'ombre effacée (contre-illumination) ----------------
  function jeuOmbre() {
    const j = { tour: 0, reussis: 0, z: PROFS_OMBRE[0], ventre: 0, fini: false, ordre: PROFS_OMBRE.map((z) => z).sort(() => h() - 0.5) };
    j.z = j.ordre[0];
    const curseur = el('input', { type: 'range', min: 0, max: 100, value: 0, oninput: () => { j.ventre = curseur.value / 100; dessiner(); } });
    const bPasser = el('button', { class: 'principal', onclick: () => passer() }, '🐟 Passer au-dessus du prédateur');
    barre.replaceChildren(el('label', { class: 'rangee' }, 'Lumière du ventre', curseur), bPasser, el('button', { onclick: () => app.jeu('ombre') }, '↺ Rejouer'));
    function dessiner(verdict) {
      const lf = lumiereDessus(j.z);
      const gris = (v) => `rgb(${Math.round(20 + 120 * v)},${Math.round(40 + 170 * v)},${Math.round(70 + 185 * v)})`;
      fond(gris(lf));
      // vue d'en dessous : le poisson passe devant la lumière qui vient d'en haut
      ctx.fillStyle = gris(Math.min(1.2, j.ventre));
      ctx.beginPath(); ctx.ellipse(300, 170, 110, 42, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(400, 170); ctx.lineTo(470, 125); ctx.lineTo(470, 215); ctx.closePath(); ctx.fill();
      if (j.ventre > 0) for (let k = 0; k < 9; k++) lueur(220 + k * 20, 195, 9, 'rgba(160,230,255,0.9)', Math.min(1, j.ventre));
      // le prédateur en bas
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(300, H + 30, 180, 80, 0, 0, 7); ctx.fill();
      ctx.fillStyle = verdict === 'vu' ? '#ff4040' : '#ffd84a'; ctx.beginPath(); ctx.arc(250, H - 25, 7, 0, 7); ctx.arc(350, H - 25, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.fillText(`Profondeur : ${j.z} m — vu d'en dessous`, 12, 24);
      if (verdict) { ctx.font = 'bold 26px sans-serif'; ctx.fillText(verdict === 'vu' ? '👁 Repéré !' : '🙈 Invisible !', 220, 300); }
      score.textContent = j.fini ? `Fini : ${j.reussis} passage${j.reussis > 1 ? 's' : ''} réussi${j.reussis > 1 ? 's' : ''} sur ${PROFS_OMBRE.length}.` : `Tour ${j.tour + 1} sur ${PROFS_OMBRE.length} — réussis : ${j.reussis}`;
    }
    function passer() {
      if (j.fini) return;
      const vu = ombreVue(j.z, j.ventre);
      if (!vu) j.reussis++;
      dessiner(vu ? 'vu' : 'cache');
      livre.signaler('passe', { vu, z: j.z, ventre: j.ventre });
      j.tour++;
      if (j.tour >= PROFS_OMBRE.length) { j.fini = true; dessiner(vu ? 'vu' : 'cache'); livre.signaler('finOmbre', j.reussis); return; }
      setTimeout(() => { if (app.j !== j) return; j.z = j.ordre[j.tour]; dessiner(); }, 900); // pas si on a changé de jeu (ou de page)
    }
    j.regler = (v) => { curseur.value = Math.round(v * 100); j.ventre = v; dessiner(); };
    j.passer = passer;
    dessiner();
    return j;
  }

  // ---------------- Jeu 3 : le flash et l'alarme ----------------
  function jeuFlash() {
    const j = { d: 10, v: 0.045 + h() * 0.03, etat: 'approche', alarme: null, t: performance.now() };
    const bFlash = el('button', { class: 'principal', onclick: () => flash() }, '⚡ Flash !');
    const bAlarme = el('button', { onclick: () => alarme() }, '🚨 Alarme (comme la méduse Atolla)');
    barre.replaceChildren(bFlash, bAlarme, el('button', { onclick: () => app.jeu('flash') }, '↺ Rejouer'));
    function fin(etat, msg) { j.etat = etat; score.textContent = msg; livre.signaler(etat, j.d); }
    function flash() {
      if (j.etat !== 'approche') return;
      j.eclair = performance.now();
      if (j.d <= 3 && j.d > 0.6) fin('sauve', `⚡ Ébloui à ${nb(j.d, 1)} m ! Il ne voit plus rien : tu t'enfuis.`);
      else if (j.d > 3) { score.textContent = `Trop tôt (${nb(j.d, 1)} m) : il est trop loin pour être ébloui, et maintenant il sait où tu es !`; j.v *= 1.4; livre.signaler('tropTot', j.d); }
    }
    function alarme() { if (j.etat === 'approche' && !j.alarme) { j.alarme = performance.now(); score.textContent = '🚨 Tes éclairs bleus attirent quelqu\'un de plus gros…'; } }
    j.flash = flash; j.alarmer = alarme;
    function image(t) {
      const dt = Math.min(50, t - j.t); j.t = t;
      if (j.etat === 'approche') {
        j.d -= j.v * dt / 16;
        if (j.alarme && t - j.alarme > 1600) fin('sauve', '🦈 Un plus gros prédateur arrive : ton attaquant s\'enfuit !');
        else if (j.d <= 0.3) fin('mange', '😱 Croqué… Recommence : flashe quand il est tout près (entre 1 et 3 m).');
      }
      fond();
      const k = 1 / Math.max(0.4, j.d);
      // toi (une petite crevette lumineuse)
      lueur(300, 300, 18, 'rgba(120,200,255,0.9)');
      // le prédateur : deux yeux qui grossissent
      if (j.etat !== 'sauve' || j.d > 0.3) {
        const r = 6 + 40 * k, ecart = 30 + 160 * k;
        ctx.fillStyle = `rgba(255,220,120,${Math.min(1, 0.3 + k)})`;
        ctx.beginPath(); ctx.arc(300 - ecart / 2, 170, r * 0.35, 0, 7); ctx.arc(300 + ecart / 2, 170, r * 0.35, 0, 7); ctx.fill();
      }
      if (j.eclair && t - j.eclair < 300) { ctx.fillStyle = `rgba(160,230,255,${1 - (t - j.eclair) / 300})`; ctx.fillRect(0, 0, L, H); }
      if (j.alarme && j.etat === 'approche') for (let a = 0; a < 3; a++) { ctx.strokeStyle = `rgba(80,160,255,${0.6 - a * 0.18})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(300, 300, ((t - j.alarme) / 6 + a * 40) % 220, 0, 7); ctx.stroke(); }
      if (j.etat === 'sauve' && j.alarme) { ctx.fillStyle = '#223'; ctx.beginPath(); ctx.ellipse(120, 90, 160, 50, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.fillText(`Distance : ${nb(Math.max(0, j.d), 1)} m`, 12, 24);
      if (j.etat === 'approche' || (j.eclair && t - j.eclair < 300)) app.anim = requestAnimationFrame(image);
      else app.anim = 0;
    }
    score.textContent = 'Quelque chose approche dans le noir…';
    image(performance.now()); // la première image tout de suite (pas celle du jeu d'avant)
    return j;
  }

  app.jeu = (mode) => {
    stop(); cJeu.poser(mode); app.mode = mode;
    parties[mode] = (parties[mode] || 0) + 1;
    h = hasardGraine(7 + 1000 * parties[mode] + { leurre: 0, ombre: 100, flash: 200 }[mode]);
    app.j = mode === 'leurre' ? jeuLeurre() : mode === 'ombre' ? jeuOmbre() : jeuFlash();
    livre.signaler('jeu', mode);
  };
  app.arreter = stop;
  app.jeu('leurre');
  return app;
}

export default {
  titre: 'Les lumières des abysses',
  sousTitre: 'leurres, ombres effacées et flashs',
  monter,
  actions: {
    jeu(app, livre, d) { app.jeu(d.jeu); },
    allumer(app) { if (app.mode !== 'leurre') app.jeu('leurre'); if (!app.j.allume) app.j.basculer(); },
    ventre(app, livre, d) { if (app.mode !== 'ombre') app.jeu('ombre'); app.j.regler(Number(d.v)); },
  },
  pages: [
    {
      chapitre: 'Des lumières', titre: 'Trois animaux sur quatre',
      texte: () => `${vig('meduse-atolla')}<p>Des chercheurs ont filmé la mer au large de la Californie pendant <b>${F('biolum_annees')} ans</b>, avec des robots sous-marins, de la surface jusqu'à ${nb(F('biolum_profondeur_etude'))} m. Ils ont regardé plus de ${nb(F('biolum_observations'))} animaux.</p>
        <p>Résultat : <b>${F('biolum_part')} %</b> des animaux observés savent faire de la lumière ! Presque trois sur quatre. Chez les méduses et leurs cousins, c'est plus de ${F('biolum_cnidaires')} %. Et cette part est à peu près <b>la même à toutes les profondeurs</b>.</p>
        <p>Plus de ${F('biolum_poissons')} % des poissons des profondeurs brillent. Et la lumière vivante est apparue <b>au moins ${F('biolum_fois')} fois</b> chez des êtres vivants différents : c'est une invention que la vie a refaite encore et encore.</p>
        <p class="aby-note">Mot savant : la <i>bioluminescence</i> (« lumière du vivant »).</p>`,
      entree(app) { app.jeu('leurre'); },
    },
    {
      chapitre: 'Des lumières', titre: 'La chimie de la lumière vivante',
      texte: () => `${vig('baudroie-abyssale')}<p>Comment un animal fait-il de la lumière sans pile ni ampoule ? Avec une <b>réaction chimique</b> :</p>
        <div class="equation">luciférine + oxygène → lumière<br><small>(aidée par la luciférase)</small></div>
        <ul><li>La <span class="mot" data-def="Du latin lucifer, « qui porte la lumière ». Une molécule qui brille quand elle se combine avec l'oxygène.">luciférine</span> est le « carburant ».</li>
        <li>L'<b>oxygène</b> est le même que celui qu'on respire.</li>
        <li>La <span class="mot" data-def="Une enzyme : une molécule qui aide une réaction à se faire vite, sans être usée.">luciférase</span> est l'<b>enzyme</b> qui fait marcher la réaction.</li></ul>
        <p>Faire de la lumière ne coûte qu'environ ${F('biolum_energie')} % de l'énergie de l'animal. Chez la baudroie, ce sont même des <b>bactéries</b> logées dans le leurre qui font la lumière.</p>
        <p>Pour jouer avec des réactions chimiques (sans danger) : <a href="gros-livres/atelier-chimie/">l'Atelier de chimie</a>.</p>`,
    },
    {
      chapitre: 'Jouer', titre: 'Jeu 1 : le leurre de la baudroie',
      texte: `<p>Tu es une <b>baudroie</b> : tu ne nages pas après tes proies, tu les fais venir. Au bout de ta « canne à pêche », un leurre qui brille.</p>
        <p>Les petites proies sont attirées par la lumière. Allume le leurre, attends qu'elles soient dans le cercle pointillé, et <b>croque</b> !</p>
        <button class="montre" data-action="allumer">Montre-moi le leurre allumé</button>
        <div data-quand="finLeurre" class="cache"><p>Essaie aussi <b>sans</b> allumer le leurre : tu verras que ça marche beaucoup moins bien. Dans le noir, la lumière est un appât.</p></div>`,
      entree(app, livre) { app.jeu('leurre'); livre.zoneTexte.append(photoEspece('baudroie-abyssale', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'Jouer', titre: 'Jeu 2 : effacer son ombre',
      texte: () => `<p>Dans la zone du crépuscule, il reste un peu de lumière qui vient <b>d'en haut</b>. Un prédateur qui regarde vers le haut voit ta <b>silhouette noire</b> se découper.</p>
        <p>Le truc des poissons-lanternes : des lumières sous le <b>ventre</b>, réglées pour briller <b>autant</b> que la lumière d'en haut. L'ombre disparaît ! On appelle ça la <span class="mot" data-def="Contre (contre l'ombre) + illumination (éclairer) : éclairer son ventre pour effacer sa silhouette.">contre-illumination</span>.</p>
        <p>Règle le curseur pour que ton ventre brille comme le fond, puis passe. Attention : la profondeur change à chaque tour, donc la lumière d'en haut aussi (calculée comme dans « La grande descente »).</p>
        <button class="montre" data-action="ventre" data-v="0">Montre-moi sans lumière</button>
        <div data-quand="finOmbre" class="cache"><p>Tu as vu ? Plus on est profond, moins il faut briller. Et sous ${nb(F('zone_meso_max'))} m, il n'y a plus de lumière d'en haut : un ventre lumineux ne cacherait plus rien, il te ferait seulement remarquer !</p></div>`,
      entree(app, livre) { app.jeu('ombre'); livre.zoneTexte.append(photoEspece('poissons-lanternes', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'Jouer', titre: 'Jeu 3 : le flash et l\'alarme',
      texte: `<p>Un prédateur approche dans le noir. Tu peux lancer un <b>flash</b> pour l'éblouir… mais seulement quand il est <b>tout près</b> (entre 1 et 3 m dans ce jeu). Trop tôt, il n'est pas ébloui et il te repère !</p>
        <p>Autre ruse, celle de la <b>méduse Atolla</b> : quand on l'attaque, elle lance des éclairs bleus en cercles. On l'appelle la « méduse alarme » : ses éclairs attireraient un prédateur <b>plus gros</b>, qui s'intéresse alors à l'attaquant.</p>
        <button class="montre" data-action="jeu" data-jeu="flash">Montre-moi le jeu du flash</button>
        <div data-quand="sauve" class="cache"><p>✔ Sauvé ! Rejoue et essaie l'autre ruse.</p></div>`,
      entree(app, livre) { app.jeu('flash'); livre.zoneTexte.append(photoEspece('meduse-atolla', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'Jouer', titre: 'Ce qu\'il faut retenir',
      texte: () => `<div class="encadre retiens"><ul>
        <li>Dans la mer, ${F('biolum_part')} % des animaux observés savent briller.</li>
        <li>La lumière vient d'une réaction : luciférine + oxygène, aidée par la luciférase.</li>
        <li>Elle sert à <b>attirer</b> (leurre), à <b>se cacher</b> (ventre lumineux) et à <b>se défendre</b> (flash, alarme).</li></ul></div>
        <p>Pour fabriquer ton propre animal lumineux : <a href="livre.html?l=vivant/fabrique-abysses">Fabrique ton animal des abysses</a>.</p>`,
      entree(app) { app.jeu('leurre'); }, // le jeu de départ, pas la partie de flash de la page d'avant
      sortie(app) { app.arreter(); },
    },
  ],
};
