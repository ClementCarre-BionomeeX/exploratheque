# language: fr
# Rayon « Créer et raconter » — l'atelier de bande dessinée (creer/atelier-bd) : tout ce qu'on peut poser sur la feuille.
# Les gestes de dessin (crayon, règle), le titre gardé et les calques sont dans specs/ateliers/bd.feature.
# Code : rayons/creer/livres/atelier-bd.js (les pages du livre et leurs « Montre-moi »), rayons/creer/bd/atelier.js
#        (les outils), fabrique.js (les personnages), stockage.js (la sauvegarde dans l'appareil), export.js (PNG,
#        impression), format.js (l'adresse #bd=), commun/projets.js (la fenêtre « 💾 Mes projets » derrière « 📚 Mes BD »).

@navigateur
Fonctionnalité: L'atelier de bande dessinée, outil par outil
  Je découpe ma feuille en cases, j'y pose un décor, mon personnage, des bulles, des bruits, des autocollants,
  une image à moi et un badge de licence. Ma BD reste dans l'appareil ; je peux l'enregistrer en image ou l'imprimer.

  Contexte:
    Étant donné l'atelier de bande dessinée ouvert
    Et une nouvelle BD est créée avec le modèle à 4 cases

  Règle: Les cases

    Scénario: Un modèle de planche remplace les cases de la page
      Quand je prends l'outil « Modèles » de l'atelier BD
      Alors je lis « Choisis un découpage : les cases de la page sont remplacées (tes dessins restent). » dans l'appli
      Quand je choisis le modèle de planche « 6 cases »
      Alors la feuille a 6 cases
      Quand je choisis le modèle de planche « Grande case + 3 »
      Alors la feuille a 4 cases

    Scénario: Je trace ma case moi-même, en glissant le doigt
      Quand je prends l'outil « Case » de l'atelier BD
      Et j'enlève toutes les cases de la feuille
      Alors la feuille a 0 case
      Quand je trace une case en glissant le doigt en diagonale sur le haut de la feuille
      Alors la feuille a 1 case

    Scénario: L'atelier s'ouvre en grand ; le texte revient, et son « Montre-moi » prend l'outil pour moi
      Alors la page de texte du livre est rangée pour laisser toute la place à l'atelier
      Quand je touche le bouton « 📖 Remettre le texte »
      Et je tourne les pages jusqu'à « Découper la feuille en cases »
      Et je touche le bouton « Montre-moi les modèles »
      Alors l'outil « Modèles » de l'atelier BD est allumé

  Règle: Les décors et les personnages

    Scénario: Un décor se met dans la case que je touche
      Quand je prends l'outil « Décors » de l'atelier BD
      Et je choisis le décor « Château »
      Et je touche la case 2 de la feuille
      Alors la case 2 de la feuille a reçu ce décor

    Scénario: Je fabrique mon personnage, puis je le pose avec une humeur
      Quand je prends l'outil « Héros » de l'atelier BD
      Alors je lis « Fabrique ton premier personnage ! » dans l'appli
      Quand j'ouvre la fabrique de personnages
      Et je nomme mon personnage « Lila »
      Et dans la fabrique, je choisis « Couettes »
      Et dans la fabrique, je choisis « Chat »
      Et je garde ce personnage
      Alors l'atelier BD a 1 personnage, nommé « Lila »
      Quand je choisis l'humeur « 😠 Fâché » avant de poser mon personnage
      Et je touche la case 1 de la feuille
      Alors « Lila » est dans la case 1 de la feuille, avec cette humeur

  Règle: Les textes : bulles, récitatifs et bruits

    Scénario: Une bulle de pensée avec mon texte
      Quand je prends l'outil « Bulles » de l'atelier BD
      Et je choisis la forme de bulle « 💭 Pensée »
      Et je touche la case 1 de la feuille
      Et j'écris « Où suis-je ? » dans le texte de l'élément choisi
      Alors la feuille montre une bulle de cette forme qui dit « Où suis-je ? »

    Scénario: Un récitatif pour la voix du narrateur
      Quand je prends l'outil « Récitatif » de l'atelier BD
      Alors je lis « L'encadré du narrateur : « Le lendemain… », « Pendant ce temps… ». Touche la feuille pour le poser. » dans l'appli
      Quand je touche la case 3 de la feuille
      Et j'écris « Pendant ce temps, au château… » dans le texte de l'élément choisi
      Alors la feuille montre un récitatif qui dit « Pendant ce temps, au château… »

    Scénario: Un bruit écrit en gros
      Quand je prends l'outil « Bruits » de l'atelier BD
      Alors je lis « Les grands disent « onomatopées » : des mots qui imitent un bruit. » dans l'appli
      Quand je choisis le bruit « PAF »
      Et je touche la case 4 de la feuille
      Alors la feuille montre le bruit « PAF »

  Règle: Les images : autocollants, image importée, badge de licence

    Scénario: Un autocollant se colle, se déplace et s'enlève
      Quand je prends l'outil « Autocollants » de l'atelier BD
      Et je choisis l'autocollant « Cœur »
      Et je touche la case 3 de la feuille
      Alors la feuille porte cet autocollant
      Quand je prends l'outil « Choisir » de l'atelier BD
      Et je fais glisser le dernier élément posé de la case 3 vers la case 4
      Alors cet élément a suivi mon doigt vers la droite
      Quand je touche le bouton « ↶Annuler »
      Et je touche le bouton « ↶Annuler »
      Alors la feuille a 0 élément
      Quand je touche le bouton « ↷Refaire »
      Alors la feuille a 1 élément

    Scénario: Une image de mon appareil reste dans l'appareil
      Quand je prends l'outil « Image » de l'atelier BD
      Alors je lis « L'image reste dans l'appareil : rien n'est envoyé sur Internet. » dans l'appli
      Et je lis « si ce n'est pas toi qui l'as faite, demande la permission avant de la publier ! » dans l'appli
      Quand je choisis une petite image PNG de mon appareil
      Alors l'image est dessinée sur la feuille
      Et l'image est gardée dans l'appareil, pas dans une adresse d'Internet

    Scénario: Le badge de licence porte ma signature
      Quand j'écris « Lila » dans « Par », en haut de l'atelier BD
      Et je prends l'outil « Licence » de l'atelier BD
      Alors je lis « Le badge dit ce que les autres ont le droit de faire avec ta BD. » dans l'appli
      Quand je choisis la licence « CC BY-NC » pour mon badge
      Et je touche la case 4 de la feuille
      Alors la feuille porte le badge de cette licence, signé « Lila »

  Règle: Les pages, l'image PNG et l'impression

    Scénario: Ajouter une page et la tourner en paysage
      Quand je touche le bouton « ➕ Page » de l'atelier BD
      Alors la BD a 2 pages, et je suis sur la page 2
      Et la page est une feuille en portrait
      Quand je touche le bouton « 🔄 Tourner » de l'atelier BD
      Alors la page est une feuille en paysage

    Scénario: Chaque page s'enregistre en image PNG
      Quand j'écris le titre « Le château mystérieux »
      Et j'enregistre la page en image avec « 🖼️ PNG »
      Alors je reçois le fichier « le-chateau-mysterieux-page-1.png », et c'est une vraie image PNG

    Scénario: L'impression prépare une feuille A4 par page
      Quand je touche le bouton « ➕ Page » de l'atelier BD
      Et je demande à imprimer avec « 🖨️ Imprimer »
      Alors l'impression est lancée une fois, avec 2 feuilles A4 : une par page

  Règle: Mes BD restent dans l'appareil

    Scénario: « 📚 Mes BD » montre mes BD dans la fenêtre « 💾 Mes projets »
      Quand j'écris le titre « Le château mystérieux »
      Et j'attends l'enregistrement automatique de la BD
      Et je demande « 📚 Mes BD »
      Alors la fenêtre « 💾 Mes projets » montre mes BD, dont « Le château mystérieux »

    Scénario: Une BD reçue par son adresse arrive comme une nouvelle BD
      Quand j'écris le titre « Le château mystérieux »
      Et j'attends l'enregistrement automatique de la BD
      Et une BD « Reçue par adresse », modèle « 3 cases », m'arrive par son adresse
      Alors l'atelier BD montre la BD « Reçue par adresse », de 3 cases
      Et c'est une nouvelle BD : celle d'avant n'a pas été remplacée
