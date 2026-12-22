// SPDX-License-Identifier: LGPL-3.0-or-later
// L'atelier de bande dessinée (gros livre) : la feuille A4 à droite, les astuces et les défis à gauche.
// L'appli s'ouvre « agrandie » : « 📖 Remettre le texte » en haut montre les astuces.
import { creerAtelier } from '../bd/atelier.js';
import { ajouterBoutonLire } from '../lire.js';
import { boutonProjets } from '../../../commun/projets.js';

const outil = (id) => (app) => app.choisirOutil(id);
/** Les fenêtres qu'un « Montre-moi » a ouvertes (💾 Mes projets / 📚 Mes BD, fabrique de personnages) se ferment
 *  quand on change de page, par leur propre bouton (la fabrique répond « annulé ») : rien ne déborde. */
function fermerFenetres() {
  for (const f of document.querySelectorAll('.projets-fenetre')) { const b = f.querySelector('.projets-fermer'); if (b) b.click(); else f.remove(); }
  for (const f of document.querySelectorAll('.bd-fenetre')) {
    const b = [...f.querySelectorAll('.bd-fenetre-boutons button')].find((x) => x.textContent.includes('✖'));
    if (b) b.click(); else f.remove();
  }
}
const page = (chapitre, titre, texte, id, extra = {}) => ({
  chapitre, titre, texte,
  // (un patron envoyé par un livre, …&patron=<id>, attend d'être posé : on ne change pas d'outil sous lui)
  entree(app, livre) { fermerFenetres(); ajouterBoutonLire(livre); if (id && app && !app.etat.pose) app.choisirOutil(id); },
  ...extra,
});

export default {
  titre: 'L\'atelier de bande dessinée',
  // sur téléphone : « 📱 Plus confortable sur tablette » (commun/telephone.js), même avec ses panneaux (spec 10 ; A-SIGNALER 6)
  telephoneTablette: 'toujours',
  // sur téléphone : la colonne d'outils et la feuille ; les réglages, les pages et « Ma BD » dans leurs panneaux
  telephonePanneaux: [
    { nom: '✏️ Dessiner', el: '.bd-milieu > :is(.bd-outils, .bd-zone-feuille)', remplir: '.bd-milieu' },
    { nom: '🎨 Réglages', el: '.bd-milieu > .bd-options' },
    { nom: '📄 Pages', el: '.bd-atelier > .bd-pages' },
    { nom: '💾 Ma BD', el: '.bd-atelier > .bd-haut' },
  ],
  sousTitre: 'une feuille A4, des cases, des héros',
  async monter(zone, livre) {
    zone.classList.add('appli-bd');
    const app = await creerAtelier(zone, livre);
    // 💾 Mes projets : la même fenêtre que « 📚 Mes BD » (une BD = un projet), à côté de « 📚 Bibliothèque »
    const b = boutonProjets(livre, () => app.projets);
    app.projets.surChange = b.maj;
    livre.agrandir(true);
    return app;
  },
  actions: {
    mesBD: (app) => app.ouvrirMesBD(),
    outilCase: outil('case'), outilModele: outil('modele'), outilCrayon: outil('crayon'), outilRegle: outil('regle'), outilGomme: outil('gomme'),
    outilDecor: outil('decor'), outilPerso: outil('personnage'), outilBulle: outil('bulle'), outilRecit: outil('recitatif'),
    outilBruit: outil('onomatopee'), outilAutocollant: outil('autocollant'), outilImage: outil('image'), outilMain: outil('main'),
    outilCalques: outil('calques'), outilBadge: outil('badge'),
    fabriquer: (app) => app.fabriquer(),
    modele3: (app) => { app.choisirOutil('modele'); app.appliquerModele(3); },
    ajouterPage: (app) => app.ajouterPage(),
    imprimer: (app) => app.lancerImpression(),
    png: (app) => app.exporterPNG(),
    agrandir: (app, livre) => livre.agrandir(true),
  },
  pages: [
    page('Bienvenue', 'Ton atelier', `
<p>À droite, une <b>feuille A4</b> : la taille d'une feuille d'imprimante. Les grands appellent une page de BD une <span class="mot" data-def="Une page entière de bande dessinée, avec toutes ses cases.">planche</span>.</p>
<p>Tes outils sont dans la colonne de gauche : de gros boutons, rien n'est caché.</p>
<p>Tout est <b>gardé tout seul</b> dans la tablette, même si tu fermes la page. Rien n'est envoyé sur Internet.</p>
<p>Écris le titre et ton nom en haut. Dans <b>📚 Mes BD</b>, tu retrouves toutes tes BD et tu en commences une nouvelle.</p>
<button class="montre" data-action="mesBD">Montre-moi Mes BD</button>
<button class="montre" data-action="agrandir">Agrandir l'atelier</button>`, 'crayon'),

    page('Les cases', 'Découper la feuille en cases', `
<p>Une BD raconte avec des <b>cases</b> (on dit aussi <span class="mot" data-def="Une image encadrée d'une BD. « Case » et « vignette » veulent dire la même chose.">vignettes</span>). Entre deux cases, il y a un petit espace blanc : la <span class="mot" data-def="L'espace blanc entre deux cases. Dans ta tête, le temps passe pendant que tes yeux sautent par-dessus.">gouttière</span>.</p>
<p><b>▦ Modèles</b> : un découpage tout prêt (1, 2, 3, 4, 6 ou 9 cases, ou une bande comme dans le journal).</p>
<p><b>⬜ Case</b> : glisse ton doigt en diagonale pour tracer ta propre case. Ses bords s'alignent tout seuls sur les autres.</p>
<p><b>Défi :</b> fais une page avec une grande case en haut et trois petites en dessous. Pourquoi une grande case pour commencer ?</p>
<button class="montre" data-action="outilModele">Montre-moi les modèles</button>
<button class="montre" data-action="outilCase">Tracer une case</button>`, 'modele'),

    page('Dessiner', 'Crayon, feutre, règle et gomme', `
<p><b>✏️ Crayon</b> : un trait net. <b>🖍️ Feutre</b> : un trait un peu transparent, pour colorier.</p>
<p>Choisis la couleur et l'épaisseur à droite. <b>📏 Règle</b> : un trait bien droit, du doigt posé au doigt levé.</p>
<p><b>🧽 Gomme</b> : elle efface ce qui est dessous, même le décor. Une erreur ? <b>↶ Annuler</b>, tout en haut des outils, revient en arrière, autant de fois que tu veux.</p>
<p>Avec un stylet, pose ta main sur l'écran sans crainte : seul le stylet dessine.</p>
<p><b>Défi :</b> trace l'horizon à la règle dans une case, puis dessine une maison dessus.</p>
<button class="montre" data-action="outilCrayon">Le crayon</button>
<button class="montre" data-action="outilRegle">La règle</button>`, 'crayon'),

    page('Décors', 'Mettre un décor dans une case', `
<p>Le <span class="mot" data-def="L'endroit où se passe la scène : forêt, château, espace…">décor</span> dit <b>où</b> on est, sans écrire un mot.</p>
<p>Choisis un décor à droite, puis touche une case : il se met dedans et s'arrête net au bord de la case.</p>
<p>Il y en a beaucoup : forêt, mer, château, ville, espace, abysses, maison, école, montagne, ciel, nuit.</p>
<p><b>Défi :</b> raconte un voyage en trois cases avec trois décors différents.</p>
<button class="montre" data-action="outilDecor">Montre-moi les décors</button>`, 'decor'),

    page('Personnages', 'La fabrique de personnages', `
<p>Dans <b>🧑 Héros</b>, appuie sur <b>Fabriquer un personnage</b> : tête, yeux, cheveux, oreilles (humain, chat, lapin, ours), habits, couleurs…</p>
<p>Ton personnage est <b>gardé</b>. Tu peux le poser dans toutes les cases, et même dans tes autres BD.</p>
<p>Pour chaque case, choisis son <b>humeur</b> : joyeux, triste, surpris, fâché, peur. C'est le même héros, mais on voit ce qu'il ressent.</p>
<p>Avec <b>👆 Choisir</b>, tu peux le grandir, le retourner (↔ Miroir) pour qu'il regarde l'autre côté.</p>
<p><b>Défi :</b> le même personnage dans trois cases, avec trois humeurs différentes.</p>
<button class="montre" data-action="fabriquer">Fabriquer un personnage</button>`, 'personnage'),

    page('Bulles', 'Faire parler, penser, crier', `
<p>La <b>bulle de parole</b> a une pointe (la <span class="mot" data-def="La pointe de la bulle. Elle montre qui parle.">queue</span>) qui montre qui parle.</p>
<p>La bulle de <b>pensée</b> est un nuage avec des petites bulles. Le <b>cri</b> a des pointes. Le <b>chuchoté</b> a un bord en pointillés.</p>
<p>Touche la feuille pour poser la bulle, puis écris dans la grande case de texte à droite. Tire le rond jaune pour diriger la queue.</p>
<p><b>Défi :</b> un personnage pense une chose… et en dit une autre !</p>
<button class="montre" data-action="outilBulle">Montre-moi les bulles</button>`, 'bulle'),

    page('Textes et bruits', 'Récitatifs et onomatopées', `
<p>Le <b>récitatif</b> est l'encadré du narrateur, souvent en haut de la case : « Le lendemain… ». Il dit ce qu'on ne voit pas.</p>
<p>Les <span class="mot" data-def="Des mots qui imitent un bruit : BOUM, PAF, ZZZ, SPLASH…">onomatopées</span> sont des bruits écrits en grand : <b>BOUM</b>, <b>PAF</b>, <b>ZZZ</b>. Plus le bruit est fort, plus les lettres sont grosses.</p>
<p><b>Défi :</b> une case sans aucune bulle, seulement un bruit. Est-ce qu'on comprend quand même ?</p>
<button class="montre" data-action="outilRecit">Le récitatif</button>
<button class="montre" data-action="outilBruit">Les bruits</button>`, 'onomatopee'),

    page('Images', 'Autocollants et images importées', `
<p><b>⭐ Autocollants</b> : des étoiles, des animaux, des objets, et des <b>signes de BD</b> (l'ampoule de l'idée, la goutte de sueur, les traits de vitesse).</p>
<p><b>🖼️ Image</b> : une photo ou un dessin de ta tablette. Elle se met dans une case libre. Elle reste dans l'appareil.</p>
<p>Si tu n'as pas fait l'image toi-même, elle appartient à quelqu'un d'autre : pour une BD que tu montres, demande d'abord la permission.</p>
<button class="montre" data-action="outilAutocollant">Les autocollants</button>
<button class="montre" data-action="outilImage">Importer une image</button>`, 'autocollant'),

    page('Arranger', 'Choisir, déplacer, calques', `
<p><b>👆 Choisir</b> : touche un objet. Glisse-le pour le déplacer, tire un rond bleu pour changer sa taille. À droite : effacer, copier, devant, derrière, tourner.</p>
<p>Touche une <b>case</b> : une barre apparaît sous la feuille. <b>🔍 Cette case</b> la montre en grand pour dessiner dedans, <b>⇄ Échanger</b> puis une autre case les fait changer de place, <b>◀ ▶</b> la font avancer ou reculer, <b>✖ Enlever</b> l'enlève. Tout ce qu'il y a dans la case la suit.</p>
<p><b>🗂️ Calques</b> : la feuille a trois couches transparentes (fond, dessin, bulles). Cache-en une, ou verrouille-la pour ne pas la toucher par erreur.</p>
<p>🔍+ agrandit la feuille pour les détails. Glisse-la avec deux doigts.</p>
<button class="montre" data-action="outilMain">Choisir</button>
<button class="montre" data-action="outilCalques">Les calques</button>`, 'main'),

    page('Finir', 'Pages, signature, impression', `
<p>En bas : <b>➕ Page</b> ajoute une page, <b>⧉ Copier</b> la recopie, ◀ ▶ changent l'ordre, <b>🔄 Tourner</b> passe en paysage.</p>
<p><b>🏷️ Licence</b> : un badge qui dit ce que les autres peuvent faire de ta BD. Le livre « Choisis la licence de ton œuvre » t'explique chaque licence.</p>
<p><b>🖼️ Image PNG</b> enregistre la page en image. <b>🖨️ Imprimer / PDF</b> imprime une page A4 par feuille (ou « Enregistrer en PDF »).</p>
<p><b>Défi final :</b> une BD de deux pages, avec un titre, ton nom et ton badge.</p>
<button class="montre" data-action="outilBadge">Le badge licence</button>
<button class="montre" data-action="imprimer">Imprimer</button>`, 'badge'),
  ],
};
