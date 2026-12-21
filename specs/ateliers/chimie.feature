# language: fr
# L'Atelier de chimie (gros livre gros-livres/atelier-chimie/, aussi publié seul dans le dépôt atelier-chimie) —
# la partie « Lego d'atomes ».
# Code : gros-livres/atelier-chimie/index.html (une appli en un seul fichier).

@navigateur
Fonctionnalité: Le Lego d'atomes de l'Atelier de chimie
  L'enfant fabrique un atome avec des protons, des neutrons et des électrons.
  Le nombre de protons décide quel élément c'est ; les électrons font la charge (un ion s'il en manque ou s'il y en a trop) ;
  les neutrons font la masse (et décident si le noyau tient).

  Contexte:
    Étant donné l'Atelier de chimie ouvert sur le Lego d'atomes
    Et je ferme la visite guidée « Un atome, c'est quoi ? »

  Scénario: On arrive sur un atome de carbone tout prêt
    Alors l'atelier montre 6 protons, 6 neutrons et 6 électrons
    Et la fiche dit « carbone »

  Scénario: Tout vider
    Quand je touche le bouton « Tout vider »
    Alors l'atelier montre 0 proton, 0 neutron et 0 électron
    Et la fiche dit « Plaque vide »

  Scénario: Six protons tout seuls, c'est déjà du carbone, mais un ion qui se défait aussitôt
    Quand je touche le bouton « Tout vider »
    Et j'ajoute 6 protons
    Alors l'étiquette montre le symbole C, Z = 6, A = 6
    Et la fiche dit « ion carbone C⁶⁺ »
    Et le badge dit « Se défait aussitôt »

  Scénario: Avec 6 neutrons, le noyau tient ; « Rendre neutre » ajoute les électrons
    Quand je touche le bouton « Tout vider »
    Et j'ajoute 6 protons
    Et j'ajoute 6 neutrons
    Alors le badge dit « Stable »
    Quand je touche le bouton « Rendre neutre »
    Alors l'atelier montre 6 protons, 6 neutrons et 6 électrons
    Et la fiche dit « carbone »

  Scénario: Le sodium qui a perdu un électron est un ion Na⁺
    Quand je touche le bouton « Tout vider »
    Et j'ajoute 11 protons
    Et j'ajoute 12 neutrons
    Et j'ajoute 10 électrons
    Alors l'étiquette montre le symbole Na, Z = 11, A = 23
    Et la fiche dit « ion sodium Na⁺ »
    Quand j'enlève 1 électron
    Alors la fiche dit « ion sodium Na²⁺ »
    Quand je touche le bouton « Annuler »
    Alors la fiche dit « ion sodium Na⁺ »
