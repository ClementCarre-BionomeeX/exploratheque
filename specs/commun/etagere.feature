# language: fr
# L'accueil du site : l'étagère, ses rayons, ses planches et ses livres.
# Code : index.html, commun/etagere.js (le meuble, les dos, la fiche, les marques « commencé / lu »),
#        rayons/catalogue.js (la liste des rayons), commun/progression.js (ce que le joueur a lu),
#        commun/livre.js (ouvrirLivre : les adresses de livres qui n'existent pas).

@navigateur
Fonctionnalité: L'étagère de la bibliothèque
  L'accueil est un meuble : un rayon par grand sujet, des planches, et un dos par livre.
  Je tire un livre pour l'ouvrir ; l'étagère se souvient de ce que j'ai commencé et de ce que j'ai fini.

  Contexte:
    Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »

  Règle: Un rayon par sujet, des planches dans chaque rayon

    Scénario: Les dix rayons, de haut en bas
      Alors l'en-tête de l'étagère dit « Tire un livre de l'étagère pour l'ouvrir ! »
      Et l'étagère montre ces rayons, de haut en bas :
        | rayon                     | livres |
        | Labyrinthes               | 25     |
        | Probabilités : les dés    | 9      |
        | Probabilités : les cartes | 7      |
        | Atomes                    | 7      |
        | Villes et réseaux         | 8      |
        | Le vivant                 | 28     |
        | Faire de la science       | 12     |
        | Les robots                | 57     |
        | L'énergie                 | 12     |
        | Créer et raconter         | 30     |

    Scénario: Le rayon « Créer et raconter » a six planches
      Alors le rayon « Créer et raconter » range ses livres sur ces planches :
        | planche                         | livres |
        | ✍️ Raconter une histoire         | 5      |
        | 🧑‍🎨 Créer un personnage          | 5      |
        | 📜 Mythes, légendes et genres    | 5      |
        | 🛠️ Les méthodes des écrivains    | 6      |
        | 🎨 La bande dessinée             | 3      |
        | 🎲 Lire et jouer ensemble        | 2      |
        | ©️ Ce que je crée m'appartient   | 4      |

    Scénario: Le pied de page dit où va ma progression, et mène aux crédits
      Alors le pied de l'étagère dit « Ta progression est gardée sur cet appareil (rien n'est envoyé sur Internet, sauf si un parent branche l'appareil sur le dossier privé de la famille). »
      Quand je touche le lien « crédits et licences » de la page
      Alors je suis sur la page « credits.html »

  Règle: Tirer un livre l'ouvre

    Scénario: Un livre s'ouvre en double page
      Quand je tire le livre « Comment marche une BD » de l'étagère
      Alors le livre ouvert a pour titre « Comment marche une BD »
      Et le numéro de page dit « Page 1 sur 12 »
      Et la page de gauche est visible

    Scénario: Avant de tirer un livre, une petite fiche dit de quoi il parle
      Quand je pose le doigt (ou le clavier) sur le dos du livre « L'atelier de chimie »
      Alors une petite fiche dit « L'atelier de chimie »
      Et une petite fiche dit « Assembler des atomes comme des Lego »

    Scénario: Un « gros livre » s'ouvre à sa propre adresse
      Alors le dos du livre « L'atelier de chimie » mène à l'adresse « gros-livres/atelier-chimie/ »
      Et le dos du livre « Comment marche une BD » mène à l'adresse « livre.html?l=creer/bd-lire »

    Scénario: Le bouton « 📚 Bibliothèque » d'un livre ramène devant son rayon
      Quand je tire le livre « Comment marche une BD » de l'étagère
      Et je reviens à l'étagère par le bouton « 📚 Bibliothèque » du livre
      Alors je suis sur l'étagère, devant le rayon « Créer et raconter »

  Règle: L'étagère se souvient de ce que j'ai lu

    Scénario: Un livre jamais ouvert n'a pas de marque ; un livre ouvert est « commencé »
      Alors le dos du livre « Comment marche une BD » ne porte aucune marque
      Quand je tire le livre « Comment marche une BD » de l'étagère
      Et je reviens à l'étagère par le bouton « 📚 Bibliothèque » du livre
      Alors le dos du livre « Comment marche une BD » porte la marque « • », qui veut dire « Livre commencé »
      Et le dos du livre « Raconter en images » ne porte aucune marque

    Scénario: Arriver à la dernière page suffit pour que le livre soit « lu »
      Quand je tire le livre « Comment marche une BD » de l'étagère
      Et je tourne 11 pages avec « Suivant ▶ »
      Alors le numéro de page dit « Page 12 sur 12 »
      Et le bouton pour continuer dit « 📚 Autre activité »
      Quand je touche le bouton pour continuer « 📚 Autre activité »
      Alors je suis sur l'étagère, devant le rayon « Créer et raconter »
      Et le dos du livre « Comment marche une BD » porte la marque « ✔ », qui veut dire « Livre lu jusqu'au bout »

  Règle: Une adresse de livre fausse ne casse rien

    Scénario: Une adresse mal écrite
      Quand j'ouvre l'adresse d'un livre qui n'existe pas : « livre.html?l=nimportequoi »
      Alors la page dit « Ce livre n'existe pas. » et propose « Retour à l'étagère »

    # Le navigateur note exprès une erreur : le fichier du livre est introuvable (404).
    @erreur-console
    Scénario: Un livre qui n'est dans aucun rayon
      Quand j'ouvre l'adresse d'un livre qui n'existe pas : « livre.html?l=creer/livre-jamais-ecrit »
      Alors la page dit « Impossible d'ouvrir ce livre. » et propose « Retour à l'étagère »
