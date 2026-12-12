// SPDX-License-Identifier: LGPL-3.0-or-later
// Les jeux du livre « Ce qu'on peut faire, ce qu'on ne peut pas » : dessins à trier (s'inspirer, copier, parodier)
// et cartes de situations (permis / il faut demander / jamais). Chaque réponse renvoie à des faits de faits.js.
// Module pur : les dessins sont des chaînes SVG.

/** Un dragon dessiné en SVG. style : 'sacha' (l'original), 'rond' (un autre dragon), lunettes, couleur… */
export function dragon({ couleur = '#3f9a5a', ventre = '#cfe9a8', style = 'sacha', lunettes = false, decalque = false, signature = 'Sacha', bulle = '' } = {}) {
  const trait = decalque ? '#555' : '#1f3b2a';
  const ep = decalque ? 2.2 : 3;
  let corps;
  if (style === 'rond') {
    // un dragon tout différent : vu de face, rond, petites ailes, une flamme
    corps = `
      <path d="M70 70 L40 40 L62 82Z M170 70 L200 40 L178 82Z" fill="#7fb6e8" stroke="#1d3c63" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="120" cy="120" rx="58" ry="56" fill="#4f8fd0" stroke="#1d3c63" stroke-width="3"/>
      <ellipse cx="120" cy="135" rx="34" ry="32" fill="#bfe0ff"/>
      <circle cx="100" cy="100" r="9" fill="#fff" stroke="#1d3c63" stroke-width="2"/><circle cx="140" cy="100" r="9" fill="#fff" stroke="#1d3c63" stroke-width="2"/>
      <circle cx="102" cy="101" r="4" fill="#1d3c63"/><circle cx="138" cy="101" r="4" fill="#1d3c63"/>
      <path d="M108 122 Q120 132 132 122" fill="none" stroke="#1d3c63" stroke-width="3" stroke-linecap="round"/>
      <path d="M100 66 L106 50 L112 66 M128 66 L134 50 L140 66" fill="#ffd34d" stroke="#1d3c63" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M176 150 q30 10 34 -20 q6 18 -6 34 q-14 8 -28 0" fill="#4f8fd0" stroke="#1d3c63" stroke-width="3"/>
      <path d="M80 176 h20 M140 176 h20" stroke="#1d3c63" stroke-width="6" stroke-linecap="round"/>`;
  } else if (style === 'chat') {
    // un chat avec des ailes : la même idée « animal qui vole », un tout autre dessin
    corps = `
      <path d="M78 96 Q40 50 30 90 Q52 92 78 112Z M162 96 Q200 50 210 90 Q188 92 162 112Z" fill="#f3e2ff" stroke="#5b3a7a" stroke-width="3"/>
      <ellipse cx="120" cy="130" rx="46" ry="40" fill="#f2a65a" stroke="#6a3d12" stroke-width="3"/>
      <circle cx="120" cy="86" r="30" fill="#f2a65a" stroke="#6a3d12" stroke-width="3"/>
      <path d="M96 70 L92 46 L112 62Z M144 70 L148 46 L128 62Z" fill="#f2a65a" stroke="#6a3d12" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="109" cy="84" r="4" fill="#3a2410"/><circle cx="131" cy="84" r="4" fill="#3a2410"/>
      <path d="M116 95 h8 l-4 4z" fill="#c0392b"/><path d="M98 96 h-16 M98 100 h-14 M142 96 h16 M142 100 h14" stroke="#6a3d12" stroke-width="1.5"/>
      <path d="M164 140 q30 0 26 -30" fill="none" stroke="#6a3d12" stroke-width="6" stroke-linecap="round"/>`;
  } else {
    // le dragon de Sacha : de profil, long cou, piquants, grande aile
    corps = `
      <path d="M150 112 q60 6 70 50 q-20 -16 -44 -10" fill="${couleur}" stroke="${trait}" stroke-width="${ep}" stroke-linejoin="round"/>
      <path d="M112 104 Q116 46 146 24 Q148 46 168 44 Q164 64 192 66 Q172 86 166 108Z" fill="${ventre}" stroke="${trait}" stroke-width="${ep}" stroke-linejoin="round"/>
      <path d="M146 24 L138 100 M168 44 L150 102 M192 66 L160 106" stroke="${trait}" stroke-width="1.6" opacity=".6"/>
      <path d="M96 120 Q72 84 62 62" fill="none" stroke="${trait}" stroke-width="${ep + 18}" stroke-linecap="round"/>
      <path d="M96 120 Q72 84 62 62" fill="none" stroke="${couleur}" stroke-width="18" stroke-linecap="round"/>
      <ellipse cx="128" cy="128" rx="52" ry="34" fill="${couleur}" stroke="${trait}" stroke-width="${ep}"/>
      <ellipse cx="128" cy="140" rx="30" ry="16" fill="${ventre}" opacity=".8"/>
      <ellipse cx="54" cy="56" rx="26" ry="17" fill="${couleur}" stroke="${trait}" stroke-width="${ep}"/>
      <path d="M44 42 L40 26 L54 40 M60 40 L64 24 L70 42" fill="${couleur}" stroke="${trait}" stroke-width="${ep}" stroke-linejoin="round"/>
      <circle cx="50" cy="52" r="4" fill="${trait}"/>
      <path d="M30 62 q8 4 16 0" fill="none" stroke="${trait}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M110 160 v16 M148 160 v16" stroke="${trait}" stroke-width="10" stroke-linecap="round"/>
      <path d="M150 104 l8 -8 l4 10 M164 110 l9 -6 l2 11" fill="${ventre}" stroke="${trait}" stroke-width="2" stroke-linejoin="round"/>`;
    if (lunettes) corps += `<circle cx="48" cy="52" r="9" fill="none" stroke="#222" stroke-width="3"/><circle cx="68" cy="50" r="7" fill="none" stroke="#222" stroke-width="3"/><path d="M57 51 h4" stroke="#222" stroke-width="3"/>
      <path d="M26 70 q-6 10 4 14 q4 -10 -4 -14z" fill="#fff" stroke="#222" stroke-width="1.5"/>`;
  }
  const fond = decalque ? '<rect x="0" y="0" width="240" height="200" fill="#f4f6fb"/><path d="M0 0 L240 200 M240 0 L0 200" stroke="#dfe4ee" stroke-width="1"/>' : '<rect x="0" y="0" width="240" height="200" fill="#fffdf6"/>';
  const sig = signature ? `<text x="232" y="194" font-size="15" font-style="italic" text-anchor="end" fill="#5a4a3a" font-family="Nunito, sans-serif">${signature}</text>` : '';
  const b = bulle ? `<rect x="120" y="6" width="114" height="34" rx="10" fill="#fff" stroke="#222" stroke-width="2"/><text x="177" y="28" font-size="12.5" text-anchor="middle" font-family="Nunito, sans-serif">${bulle}</text>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" class="dessin-droits" role="img">${fond}${corps}${b}${sig}</svg>`;
}

/** Le dessin original du jeu */
export const ORIGINAL = { titre: 'Le dragon de Sacha', svg: () => dragon() };

/** Les dessins à trier : est-ce s'inspirer, copier ou parodier ? */
export const DESSINS = [
  { id: 'autre-dragon', svg: () => dragon({ style: 'rond', signature: 'Nour' }), reponse: 'inspiration', faits: ['pasLesIdees'],
    legende: 'Nour a dessiné un dragon, elle aussi.',
    explication: 'Même idée (un dragon), mais un dessin complètement différent : forme, couleurs, pose. Les idées sont libres : c\'est de l\'<b>inspiration</b>.' },
  { id: 'decalque', svg: () => dragon({ decalque: true, signature: 'Max' }), reponse: 'copie', faits: ['sansConsentement', 'moral'],
    legende: 'Max a posé une feuille sur le dessin et a repassé les traits.',
    explication: 'C\'est le même dessin, trait pour trait : c\'est une <b>copie</b>. Et Max a mis son nom : c\'est encore pire, le nom de l\'auteur doit être respecté.' },
  { id: 'chat-ailes', svg: () => dragon({ style: 'chat', signature: 'Lou' }), reponse: 'inspiration', faits: ['pasLesIdees'],
    legende: 'Lou a eu envie de dessiner un animal qui vole.',
    explication: 'Lou a peut-être eu l\'idée en voyant le dragon, mais son dessin est à elle : c\'est de l\'<b>inspiration</b>.' },
  { id: 'recolorie', svg: () => dragon({ couleur: '#c0392b', ventre: '#ffd0a8', signature: 'Max' }), reponse: 'copie', faits: ['adaptation'],
    legende: 'Max a recopié le dragon et l\'a colorié en rouge.',
    explication: 'Changer les couleurs ne suffit pas : le dessin est le même. C\'est une <b>copie transformée</b> : il fallait demander à Sacha.' },
  { id: 'caricature', svg: () => dragon({ lunettes: true, signature: 'Le P\'tit Rigolo', bulle: 'Une souris ?!' }), reponse: 'parodie', faits: ['parodie'],
    legende: 'Un petit journal pour rire montre le dragon avec des lunettes, qui a peur d\'une souris.',
    explication: 'On reconnaît le dragon, mais c\'est clairement pour rire, sans faire croire que c\'est l\'original : c\'est une <b>parodie</b>. La loi la permet, si on respecte les « lois du genre ».' },
];

/** Les cartes de situations. reponse : 'ok' (permis sans demander), 'demander' (il faut ta permission), 'non' (jamais permis) */
export const SITUATIONS = [
  { texte: 'Ta copine veut imprimer ton dessin pour le mettre dans sa chambre. Elle te demande, et tu dis oui.', reponse: 'ok', faits: ['sansConsentement'],
    pourquoi: 'Elle a demandé, tu as dit oui : c\'est ta décision, et c\'est permis.' },
  { texte: 'Ton frère trouve ton idée de « chat pirate » géniale et dessine son propre chat pirate.', reponse: 'ok', faits: ['pasLesIdees'],
    pourquoi: 'Une idée n\'appartient à personne. Son dessin à lui est différent du tien.' },
  { texte: 'Quelqu\'un décalque ton dessin et écrit son nom dessous.', reponse: 'non', faits: ['moral', 'moralPerpetuel'],
    pourquoi: 'Dire qu\'on est l\'auteur à la place du vrai auteur, ce n\'est jamais permis : le droit au nom est attaché à toi pour toujours.' },
  { texte: 'Un magasin veut imprimer ton dessin sur des tasses et les vendre.', reponse: 'demander', faits: ['reproduction', 'sansConsentement'],
    pourquoi: 'Imprimer, c\'est reproduire. Sans ta permission, c\'est interdit. Tu peux dire oui, non, ou demander à être payée.' },
  { texte: 'Quelqu\'un met ta chanson sur un site de vidéos, sans te demander.', reponse: 'demander', faits: ['representation', 'sansConsentement'],
    pourquoi: 'Mettre sur Internet, c\'est montrer au public. Il faut ta permission d\'abord.' },
  { texte: 'Pour son exposé, un camarade lit une phrase de ton histoire et dit : « c\'est une phrase de… » avec ton nom.', reponse: 'ok', faits: ['citation', 'citationNom'],
    pourquoi: 'Une courte citation, avec le nom de l\'auteur, pour expliquer quelque chose : la loi le permet.' },
  { texte: 'Tu regardes un dessin animé en famille, dans le salon.', reponse: 'ok', faits: ['famille'],
    pourquoi: 'Les représentations privées et gratuites, en famille, sont permises.' },
  { texte: 'Quelqu\'un change la fin de ton histoire et la publie.', reponse: 'demander', faits: ['adaptation', 'respect'],
    pourquoi: 'Transformer une œuvre, c\'est une adaptation : il faut demander. Et tu as le droit de refuser qu\'on abîme ton histoire.' },
  { texte: 'Un journal pour rire dessine une caricature de ton personnage, en exagérant pour faire rire.', reponse: 'ok', faits: ['parodie'],
    pourquoi: 'La parodie et la caricature sont permises, si c\'est clairement pour rire et qu\'on ne confond pas avec l\'original.' },
  { texte: 'Quelqu\'un achète ton dessin original (la vraie feuille) et veut en faire des affiches.', reponse: 'demander', faits: ['objet'],
    pourquoi: 'Il possède la feuille, pas tes droits d\'auteur. Pour imprimer des affiches, il doit te demander.' },
  { texte: 'Tu fais une bande dessinée à partir d\'un roman de Jules Verne et tu la vends.', reponse: 'ok', faits: ['duree70'],
    pourquoi: 'Jules Verne a fini sa vie en 1905 : ses livres sont dans le domaine public depuis 1976. Il faut quand même écrire son nom.' },
  { texte: 'Ton dessin est sous licence CC BY. Quelqu\'un l\'imprime sur un tee-shirt et écrit ton nom.', reponse: 'ok', faits: ['ccBY', 'ccPartager'],
    pourquoi: 'Avec CC BY, tu as donné la permission d\'avance, même pour vendre, à condition de dire ton nom. C\'est fait.' },
  { texte: 'Ton dessin est sous licence CC BY-NC. Une boutique veut le vendre en cartes postales.', reponse: 'demander', faits: ['ccNC'],
    pourquoi: 'NC veut dire « pas pour gagner de l\'argent ». Pour vendre, la boutique doit te demander une autre permission.' },
  { texte: 'La maîtresse montre en classe un extrait d\'un livre pour la leçon de lecture.', reponse: 'ok', faits: ['enseignement'],
    pourquoi: 'Montrer des extraits d\'œuvres pour enseigner est une exception prévue par la loi (en échange, une somme forfaitaire est versée aux auteurs).' },
];
