# language: fr
# L'Atelier de chimie (gros livre gros-livres/atelier-chimie/, une appli en un seul fichier index.html) :
# l'accueil, les cinq parties et leurs visites guidées. Le « Lego d'atomes » lui-même est décrit dans
# specs/ateliers/chimie.feature ; ce fichier le complète sans le répéter.
# Code : gros-livres/atelier-chimie/index.html (l'appli entière), rayons/atomes/catalogue.js (sa place sur l'étagère).
@navigateur
Fonctionnalité: L'Atelier de chimie — l'accueil et ses cinq parties
  L'atelier de chimie est un gros livre à part : on y construit des atomes, puis des molécules,
  puis on regarde leurs formes et leurs cristaux. Chaque partie commence par une petite visite guidée.

  Règle: L'accueil souhaite la bienvenue puis propose les ateliers dans l'ordre

    Scénario: La première visite commence par « Bienvenue dans l'atelier ! »
      Étant donné l'Atelier de chimie ouvert sur son accueil
      Alors la visite guidée de l'Atelier de chimie dit « Bienvenue dans l'atelier ! »
      Et la visite guidée de l'Atelier de chimie dit « d'abord des atomes, puis des molécules, puis des cristaux. Il y a trois ateliers à faire dans l'ordre. »
      Quand je ferme la visite guidée « Bienvenue dans l'atelier ! »
      Alors l'Atelier de chimie dit « Commence ici Lego d'atomes »
      Et l'Atelier de chimie dit « Ensuite Constructeur de molécules »
      Et l'Atelier de chimie dit « Pour finir Formes et cristaux »

  Règle: Chaque partie s'ouvre par son onglet, avec sa visite guidée

    Plan du Scénario: L'onglet « <onglet> »
      Étant donné l'Atelier de chimie ouvert sur son accueil
      Et je ferme la visite guidée « Bienvenue dans l'atelier ! »
      Quand j'ouvre l'onglet « <onglet> » de l'Atelier de chimie
      Alors la visite guidée de l'Atelier de chimie dit « <visite> »
      Quand je ferme la visite guidée « <visite> »
      Alors l'onglet « <onglet> » de l'Atelier de chimie est allumé
      Et l'Atelier de chimie dit « <presentation> »

      Exemples:
        | onglet    | visite                          | presentation                                                                   |
        | Atomes    | Un atome, c'est quoi ?          | Tout vider                                                                     |
        | Molécules | Pourquoi les atomes s'attachent | Une attache entre deux atomes coûte un électron de chaque côté.                |
        | Formes    | Les molécules ont une forme     | Les molécules ne sont pas plates : elles ont une forme dans l'espace.          |
        | Jeux      | Place aux jeux !                | transforme du plomb en or, fais des expériences dans ton laboratoire           |
        | Cours     | Le cours                        | Un vrai cours, pas à pas, pour quelqu'un qui part de zéro.                     |

    Scénario: Le constructeur de molécules compte les molécules et les missions
      Étant donné l'Atelier de chimie ouvert sur son accueil
      Et je ferme la visite guidée « Bienvenue dans l'atelier ! »
      Quand j'ouvre l'onglet « Molécules » de l'Atelier de chimie
      Et je ferme la visite guidée « Pourquoi les atomes s'attachent »
      Alors l'Atelier de chimie dit « 0/ 50 molécules »
      Et l'Atelier de chimie dit « 0/ 18 missions »
      Et l'Atelier de chimie dit « Boîte d'atomes »
