// SPDX-License-Identifier: LGPL-3.0-or-later
// « Réglages de la famille » (dans l'écran « Qui joue ? ») : brancher l'appareil sur le dossier privé GitHub de la famille,
// pour que les joueurs se retrouvent sur chaque appareil (commun/synchro.js). Derrière une petite question pour les parents.
import { el } from './outils.js';
import * as Sync from './synchro.js';

const quand = (t) => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** Dessine les réglages dans le cadre de « Qui joue ? » ; retour() revient à la liste des joueurs. */
export function reglagesFamille(cadre, retour) {
  // Petite question pour les parents (ce n'est pas un verrou, juste pour que les enfants ne s'y perdent pas)
  const a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 8);
  const champ = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Réponse', 'data-champ': 'parent' });
  const msg = el('p', { class: 'famille-erreur', 'aria-live': 'polite' });
  const valider = () => {
    if (Number(champ.value.trim()) === a * b) ecran(cadre, retour);
    else { msg.textContent = 'Ce n\'est pas ça. Demande à un parent !'; champ.select(); }
  };
  champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') valider(); });
  cadre.replaceChildren(
    el('h2', {}, '👪 Réglages de la famille'),
    el('p', { class: 'qui-joue-aide' }, 'Pour les parents : combien font ', el('b', { 'data-question': `${a}x${b}` }, `${a} × ${b}`), ' ?'),
    champ, msg,
    el('div', { class: 'qui-joue-bas' },
      el('button', { class: 'petit', onclick: retour }, 'Annuler'),
      el('button', { class: 'principal', 'data-outil': 'parent-ok', onclick: valider }, '✔ Entrer')));
  champ.focus();
}

function ecran(cadre, retour) {
  let qr = null, erreur = '', occupe = false, jeton = '';
  const majEtat = () => { if (cadre.isConnected && cadre.querySelector('.famille')) dessiner(); else window.removeEventListener('exploratheque-synchro-etat', majEtat); };
  window.addEventListener('exploratheque-synchro-etat', majEtat);

  function dessiner() {
    const bas = el('div', { class: 'qui-joue-bas' }, el('button', { class: 'principal', 'data-outil': 'famille-fini', onclick: () => { window.removeEventListener('exploratheque-synchro-etat', majEtat); retour(); } }, '✔ Fini'));
    if (Sync.branche()) {
      const c = Sync.config(), e = Sync.etat();
      cadre.replaceChildren(el('div', { class: 'famille' },
        el('h2', {}, '👪 Réglages de la famille'),
        el('p', { class: 'famille-ok', 'data-etat': 'branche' }, '✔ Cet appareil est branché sur le dossier privé ', el('b', {}, `${c.owner}/${c.repo}`), '.'),
        el('p', { class: 'famille-petit' }, Sync.enCours() ? 'Synchronisation en cours…' : e && e.ok ? `Dernière synchronisation : ${quand(e.quand)}.` : ''),
        e && !e.ok ? el('p', { class: 'famille-erreur', 'data-etat': 'erreur' }, `⚠ La dernière synchronisation n'a pas abouti : ${e.erreur}.`) : null,
        e && e.exclues ? el('p', { class: 'famille-petit', 'data-etat': 'exclues' }, `${e.exclues} image${e.exclues > 1 ? 's' : ''} de BD ou partie de jeu trop lourde${e.exclues > 1 ? 's' : ''} (plus de 1 Mo, ou plus de 8 Mo en tout) reste${e.exclues > 1 ? 'nt' : ''} seulement sur cet appareil.`) : null,
        el('p', { class: 'famille-petit' }, 'Les joueurs (étoiles, livres lus, programmes, BD, carnets, Atelier de chimie) se retrouvent sur chaque appareil branché : à l\'ouverture, en revenant sur la page, en changeant de joueur, et toutes les cinq minutes. La progression s\'additionne ; pour le reste, le plus récent l\'emporte.'),
        el('div', { class: 'qui-joue-bas' },
          el('button', { class: 'principal', 'data-outil': 'synchroniser', disabled: Sync.enCours(), onclick: async () => { await Sync.lancer(); dessiner(); } }, '🔄 Synchroniser maintenant'),
          el('button', { class: 'petit', 'data-outil': 'autre-appareil', onclick: async () => {
            qr = '…'; dessiner();
            try { qr = await Sync.qr(); } catch { qr = 'erreur'; }
            dessiner();
          } }, '📱 Brancher un autre appareil')),
        qr ? el('div', { class: 'famille-qr' },
          el('p', { class: 'famille-petit' }, 'Sur l\'autre téléphone ou tablette, vise ce code avec l\'appareil photo (ou ouvre le lien) : L\'Exploratheque s\'ouvre et se branche toute seule. Ce code contient la clé : ne le montre qu\'à tes propres appareils.'),
          qr === '…' ? el('p', {}, '…') : qr === 'erreur' ? el('p', { class: 'famille-erreur' }, 'Le code n\'a pas pu être dessiné : utilise le lien.') : el('div', { class: 'famille-qr-image' },
            // (une image, pas un dessin dans la page : les modes sombres forcés des navigateurs — et Dark Reader — repeignent
            //  le fond d'un dessin mais laissent les images tranquilles ; le code restait noir sur noir, illisible, 01/01)
            el('img', { alt: 'Code à viser avec l\'appareil photo', src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.includes('xmlns=') ? qr : qr.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}` })),
          el('input', { type: 'text', readonly: true, value: Sync.lien(), 'aria-label': 'Lien pour brancher un autre appareil', 'data-champ': 'lien', onfocus: (ev) => ev.target.select() })) : null,
        el('div', { class: 'qui-joue-bas' }, el('button', { class: 'petit', 'data-outil': 'debrancher', onclick: () => { Sync.debrancher(); qr = null; dessiner(); } }, 'Débrancher cet appareil')),
        el('p', { class: 'famille-petit' }, 'Débrancher n\'efface rien : les joueurs restent ici et dans le dossier. Pour couper l\'accès partout, supprime la clé « Livre-jeu sauvegardes » sur GitHub (Settings → Developer settings → Fine-grained tokens).'),
        bas));
      return;
    }
    const champ = el('input', { type: 'password', autocomplete: 'off', placeholder: 'github_pat_…', 'aria-label': 'Clé GitHub', 'data-champ': 'cle', value: jeton, oninput: (ev) => { jeton = ev.target.value; } });
    const brancher = async () => {
      occupe = true; erreur = ''; dessiner();
      try { await Sync.connecter(jeton); jeton = ''; Sync.demarrer(); } catch (x) { erreur = x.message; }
      occupe = false;
      dessiner();
    };
    champ.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') brancher(); });
    cadre.replaceChildren(el('div', { class: 'famille' },
      el('h2', {}, '👪 Réglages de la famille'),
      el('p', { class: 'qui-joue-aide' }, 'Un dossier privé sur GitHub garde les joueurs de la famille ; chaque appareil branché s\'y retrouve. À faire une seule fois ; ensuite, pour chaque autre appareil, il suffit de scanner un code. Un appareil déjà branché dans l\'app des livres dont tu es le héros l\'est aussi ici, tout seul.'),
      el('ol', { class: 'famille-etapes' },
        el('li', {}, el('b', {}, 'Le dossier privé'), ' (c\'est celui des livres dont tu es le héros : ', el('code', {}, Sync.DEPOT), '). Sinon : ',
          el('a', { href: Sync.NOUVEAU_DEPOT, target: '_blank', rel: 'noopener' }, 'créer le dossier ↗'), ' (tout est rempli, cliquer « Create repository »).'),
        el('li', {}, el('b', {}, 'La clé'), ' : ', el('a', { href: Sync.NOUVELLE_CLE, target: '_blank', rel: 'noopener', 'data-lien': 'cle' }, 'ouvrir GitHub pour créer la clé ↗'),
          '. Tout est rempli ; dans « Repository access », choisir « Only select repositories » puis ', el('code', {}, Sync.DEPOT), '. Cliquer « Generate token » et copier la clé (elle commence par github_pat_).'),
        el('li', {}, el('b', {}, 'Coller la clé ici'), ' :', el('div', { class: 'famille-cle' }, champ,
          el('button', { class: 'principal', 'data-outil': 'brancher', disabled: occupe, onclick: brancher }, occupe ? 'Vérification…' : 'Brancher')))),
      erreur ? el('p', { class: 'famille-erreur', 'data-etat': 'erreur' }, `Pas encore : ${erreur}.`) : null,
      el('p', { class: 'famille-petit' }, 'La clé reste dans ce navigateur, jamais dans le site. L\'Exploratheque vérifie que le dossier est privé et qu\'elle peut y écrire, puis y range une première sauvegarde. Sans clé, tout reste sur l\'appareil comme avant.'),
      bas));
  }
  dessiner();
}
