# language: fr
# « 💾 Mes projets » sur téléphone : dans le menu ☰, parce que l'enregistrement est automatique.
# Code : commun/projets.js (inchangé : le travail va déjà tout seul dans le projet ouvert) ; à écrire : l'entrée du menu.
# Cadrage : choix T2 (« l'enregistrement est automatique, Mes projets n'est pas une action fréquente »).
# Contrat : CONTRAT.md, § 5. Voir aussi specs/ateliers/mes-projets.feature (la galerie elle-même, inchangée).

@telephone @navigateur @a-faire
Fonctionnalité: Mes projets sur téléphone : rien à enregistrer, tout est gardé
  Sur téléphone, il n'y a pas de bouton 💾 dans les barres. Je n'en ai pas besoin : ce que je fais dans un atelier
  est gardé tout seul dans le projet ouvert. La galerie (ouvrir, nouveau, copier, jeter) est dans le menu ☰.

  Règle: Pas de bouton 💾 dans les barres, la galerie est dans le menu

    Plan du scénario: La galerie de « <atelier> » à deux touchers
      Étant donné un petit téléphone en portrait
      Et le livre « <atelier> » ouvert
      Alors le bouton « 💾 Mes projets » de la barre n'est plus à l'écran
      Quand je touche ☰ dans les barres
      Et je touche « Mes projets » dans le menu
      Alors la galerie « Mes projets » est à l'écran
      Et il m'a fallu 2 touchers au plus
      Et toutes les cibles à l'écran font au moins 44 px

      Exemples:
        | atelier                     |
        | Atelier à blocs             |
        | Le labo des circuits        |
        | L'atelier de bande dessinée |

  Règle: Mon travail est gardé sans que je touche « enregistrer »

    Scénario: Je pose un bloc, je recharge la page : il est toujours là
      Étant donné un petit téléphone en portrait
      Et le livre « Atelier à blocs » ouvert
      Et je touche l'onglet « Faire »
      Quand je touche le bouton du tiroir
      Et je touche le premier bloc du tiroir
      Et je touche un endroit libre du programme
      Alors le programme a un bloc de plus
      Quand je recharge la page
      Et je touche l'onglet « Faire »
      Alors le programme a toujours ce bloc de plus

    Scénario: Le menu dit dans quel projet je travaille
      Étant donné un petit téléphone en portrait
      Et le livre « Atelier à blocs » ouvert
      Quand je touche ☰ dans les barres
      Alors l'entrée « Mes projets » du menu dit le projet ouvert : « Mon projet »

  Règle: Un livre sans projets n'a pas cette entrée

    Scénario: « Comment marche une BD » n'a pas de « Mes projets » dans son menu
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je touche ☰ dans les barres
      Alors le menu propose, de haut en bas : « Qui joue ? », « Parcours », « Sommaire », « Mes hypothèses »
