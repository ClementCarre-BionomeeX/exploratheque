# language: fr
# L'atelier de bande dessinée sur téléphone : on prévient, on ne bloque pas.
# Code à écrire : commun/telephone.js (bandeau), rayons/creer/livres/atelier-bd.js.
# Cadrage : « Verdict par atelier » (bandeau « plus confortable sur tablette », utilisable : dessin au doigt,
#   🔍− / 🔍+ déjà là ; la feuille A4 est trop petite pour dessiner finement), choix T4. Contrat : CONTRAT.md, § 9.

@telephone @navigateur
Fonctionnalité: L'atelier de BD : « 📱 Plus confortable sur tablette », sans rien bloquer
  Dessiner une planche A4 sur un écran de téléphone, c'est possible mais serré. Le livre le dit honnêtement, en
  une ligne, et laisse faire. Le bandeau se ferme d'un toucher.

  @a-faire
  Règle: Le bandeau prévient sans gêner

    Plan du scénario: Le bandeau de l'atelier de BD sur un <écran>
      Étant donné un <écran>
      Et le livre « L'atelier de bande dessinée » ouvert
      Quand je touche l'onglet « Faire »
      Alors un bandeau dit « 📱 Plus confortable sur tablette »
      Et le bandeau prend au plus 48 px de haut, et ne recouvre pas l'atelier
      Et rien ne dépasse en largeur

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |
        | grand téléphone en portrait |

    Scénario: Je ferme le bandeau d'un toucher, l'atelier reste là
      Étant donné un petit téléphone en portrait
      Et le livre « L'atelier de bande dessinée » ouvert
      Et je touche l'onglet « Faire »
      Quand je ferme le bandeau
      Alors le bandeau a disparu
      Et l'onglet « Faire » est ouvert

    Scénario: Le bandeau fermé ne revient pas à chaque page
      Étant donné un petit téléphone en portrait
      Et le livre « L'atelier de bande dessinée » ouvert
      Et je touche l'onglet « Faire »
      Quand je ferme le bandeau
      Et je touche ▶ dans les barres
      Alors le bandeau a disparu

  Règle: Ni la tablette ni l'ordinateur ne voient ce bandeau

    # Passe aujourd'hui : c'est un garde-fou pour le jour où le bandeau existera.
    Plan du scénario: Pas de bandeau sur <écran>
      Étant donné <écran>
      Et le livre « L'atelier de bande dessinée » ouvert
      Alors le site prend la mise en page habituelle
      Et aucun bandeau « tablette » n'est dans la page

      Exemples:
        | écran                    |
        | un ordinateur            |
        | une tablette en paysage  |
        | une tablette en portrait |

  @a-faire
  Règle: Une appli qui attend encore sa variante montre le même bandeau, plutôt que de défiler sans prévenir

    # Choix T4 : sous l'échelle 0,75, une variante, « ou, en attendant, le bandeau ». Les invariants (20, 21) acceptent
    # qu'une appli défile SI elle porte ce bandeau ; MESURES.md compte ces livres à part.
    Scénario: Le bandeau est le même partout : même phrase, même bouton pour le fermer
      Étant donné un petit téléphone en portrait
      Et le livre « L'atelier de bande dessinée » ouvert
      Et je touche l'onglet « Faire »
      Alors un bandeau dit « 📱 Plus confortable sur tablette »
      Et toutes les cibles à l'écran font au moins 44 px
