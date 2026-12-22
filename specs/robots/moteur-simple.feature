# language: fr
# Rayon Les robots — planche « 🛠️ À fabriquer pour de vrai » : le livre « Le moteur le plus simple du monde ».
# Code : rayons/robots/livres/moteur-simple.js (moteur homopolaire dessiné), rayons/robots/moteurs/dessins.js (fiche à cocher).

Fonctionnalité: Le moteur le plus simple du monde
  Une pile, un aimant, un fil plié : le fil tourne tant qu'il touche l'aimant. Retourner l'aimant
  change le sens.

  @navigateur
  Règle: Retourner l'aimant inverse le sens du fil

    Contexte:
      Étant donné le livre « Le moteur le plus simple du monde » ouvert à la page « Une pile, un aimant, un fil »

    Scénario: Avant mon hypothèse, je peux soulever le fil mais pas retourner l'aimant
      Alors je ne peux pas encore toucher « Retourner l'aimant »
      Et je lis « Le fil tourne dans un sens. » dans l'appli
      Quand je touche le bouton « ✋ Soulever / reposer le fil »
      Alors je lis « Le fil ne touche plus l'aimant : plus de courant, il s'arrête. » dans l'appli
      Quand je touche le bouton « ✋ Soulever / reposer le fil »
      Alors je lis « Le fil tourne dans un sens. » dans l'appli

    Plan du scénario: Je parie « <pari> »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « Il tourne dans l'autre sens : le nord et le sud de l'aimant ont changé de place, donc la poussée aussi. » dans la page de gauche
      Et je lis « Le fil tourne dans l'autre sens. » dans l'appli

      Exemples:
        | pari                     | raison                                       | comparaison                                  | rappel                                                         |
        | tourne dans l'autre sens | Le nord et le sud changent de place : la poussée change de côté | C'est bien ce qui se passe !                 | Ta raison était la bonne règle                                 |
        | tourne pareil            | Le courant n'a pas changé, donc rien ne change | Ce qui se passe : tourne dans l'autre sens. | mais l'aimant est à l'envers : la poussée vient de l'autre côté |
        | s'arrête                 | Le nord et le sud changent de place : la poussée change de côté | Ce qui se passe : tourne dans l'autre sens.  | Ta raison était la bonne règle                                 |

  @navigateur
  Règle: La fiche de montage se coche et se garde

    Scénario: Mes coches restent quand je rouvre le livre
      Étant donné le livre « Le moteur le plus simple du monde » ouvert à la page « La fiche de montage »
      Alors la fiche de montage compte 8 étapes
      Quand je coche l'étape 1 de la fiche de montage
      Et je coche l'étape 8 de la fiche de montage
      Et je rouvre le livre « Le moteur le plus simple du monde » à la page « La fiche de montage »
      Alors les étapes cochées de la fiche de montage sont « 1, 8 »
