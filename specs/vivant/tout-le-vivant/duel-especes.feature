# language: fr
# Rayon Le vivant — « Le duel des espèces » (livre « vivant/duel-especes »).
# Code : rayons/vivant/livres/duel-especes.js (les cinq caractéristiques STATS, comparer, le jeu, la planche à imprimer),
#        rayons/vivant/donnees/especes.json (les 57 fiches).

@navigateur
Fonctionnalité: Le duel des espèces, un jeu de bataille avec les fiches
  Chaque carte est une espèce des fiches. Je choisis une caractéristique de ma carte ; si ma valeur bat celle
  de l'ordinateur, je gagne les deux cartes. Une valeur que nos sources ne donnent pas (« ? ») perd toujours.

  Règle: Qui gagne une manche

    Contexte:
      Étant donné le livre du vivant « Le duel des espèces » ouvert à la page « La règle du duel »

    Plan du scénario: Le moteur du duel compare deux cartes
      Quand le duel compare « <ma carte> » et « <son adversaire> » sur « <caractéristique> »
      Alors au duel, c'est <résultat>

      Exemples:
        | ma carte                    | son adversaire      | caractéristique | résultat                 |
        | Baleine bleue               | Calmar géant        | Le plus grand   | ma carte qui gagne       |
        | Baleine bleue               | Calmar géant        | Le plus petit   | l'adversaire qui gagne   |
        | Humain                      | Calmar géant        | Le plus profond | l'adversaire qui gagne   |
        | Humain                      | Chêne pédonculé     | Le plus profond | une égalité              |
        | Baudroie abyssale           | Goliath             | Proche de nous  | ma carte qui gagne       |
        | Poisson-limace des Mariannes | Cachalot           | Le plus profond | ma carte qui gagne       |

    Scénario: Une partie à deux cartes : je joue « Le plus grand » et je gagne tout
      Quand les cartes du duel sont distribuées : « Baleine bleue » pour moi, « Calmar géant » pour l'ordinateur
      Alors je lis dans l'appli du livre : « Toi : 1 cartes · Ordinateur : 1 cartes »
      Et je lis dans l'appli du livre : « Ta carte : touche une caractéristique »
      Et l'appli du livre ne montre pas : « Calmar géant »
      Quand je touche sur ma carte du duel la caractéristique « Le plus grand »
      Alors la bulle du livre dit : « 📏 Le plus grand : Baleine bleue »
      Et la bulle du livre dit : « contre Calmar géant 13 m. Tu gagnes ! »
      Et je lis dans l'appli du livre : « Fiche : Calmar géant »
      Quand je touche dans l'appli le bouton « Carte suivante ▶ »
      Alors je lis dans l'appli du livre : « Toi : 2 cartes · Ordinateur : 0 cartes »
      Et je lis dans l'appli du livre : « 🏆 Tu as gagné toutes les cartes ! »
      Et le trophée « duel-gagne » de ce livre est gagné

    Scénario: Une valeur inconnue perd : l'humain n'a pas de profondeur dans nos sources
      Quand les cartes du duel sont distribuées : « Humain » pour moi, « Calmar géant » pour l'ordinateur
      Et je touche sur ma carte du duel la caractéristique « Le plus profond »
      Alors la bulle du livre dit : « 🌊 Le plus profond : Humain ? contre Calmar géant 1 000 m. L'ordinateur gagne ! »
      Quand je touche dans l'appli le bouton « Carte suivante ▶ »
      Alors je lis dans l'appli du livre : « L'ordinateur a toutes les cartes… »

  Règle: Les cartes s'impriment, chacune avec sa photo créditée

    Scénario: La planche à imprimer montre les 57 cartes
      Étant donné le livre du vivant « Le duel des espèces » ouvert à la page « Imprimer les cartes »
      Alors l'appli montre 57 photos, toutes chargées
      Et chaque carte à imprimer porte ses 5 caractéristiques et le crédit de sa photo
      Et je lis dans l'appli du livre : « 🖨️ Imprimer »
