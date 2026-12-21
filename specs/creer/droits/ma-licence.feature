# language: fr
# Rayon « Créer et raconter », planche « ©️ Ce que je crée m'appartient » — gros livre « Choisis la licence de ton œuvre ».
# Code : rayons/creer/livres/ma-licence.js (le questionnaire, le badge, la planche d'autocollants),
#        rayons/creer/droits/licences.js (choisirLicence, questionsAPoser, mention), rayons/creer/droits/badge.js.

Fonctionnalité: Choisis la licence de ton œuvre
  Cinq questions au plus, et l'enfant obtient sa licence, un badge à son nom,
  la phrase à écrire sous son œuvre, et un badge gardé pour l'atelier de bande dessinée.

  Règle: Les réponses décident de la licence (moteur, sans navigateur)

    Plan du scénario: De mes réponses à ma licence
      Étant donné mes réponses au questionnaire des licences : <réponses>
      Alors ma licence est « <licence> »

      Exemples:
        | réponses                                                        | licence              |
        | permission non                                                  | Tous droits réservés |
        | permission oui, tout donner oui                                 | CC0 1.0              |
        | permission oui, tout donner non, changer non, vendre oui        | CC BY-ND 4.0         |
        | permission oui, tout donner non, changer non, vendre non        | CC BY-NC-ND 4.0      |
        | permission oui, tout donner non, changer oui, pareil non, vendre oui | CC BY 4.0       |
        | permission oui, tout donner non, changer oui, pareil oui, vendre oui | CC BY-SA 4.0    |
        | permission oui, tout donner non, changer oui, pareil non, vendre non | CC BY-NC 4.0    |
        | permission oui, tout donner non, changer oui, pareil oui, vendre non | CC BY-NC-SA 4.0 |

    Plan du scénario: On ne pose jamais une question inutile
      Étant donné mes réponses au questionnaire des licences : <réponses>
      Alors le questionnaire pose <nombre> questions en tout

      Exemples:
        | réponses                                       | nombre |
        | permission non                                 | 1      |
        | permission oui, tout donner oui                | 2      |
        | permission oui, tout donner non, changer non   | 4      |
        | permission oui, tout donner non, changer oui   | 5      |

    Scénario: La phrase à écrire sous l'œuvre
      Alors la mention de « Mon dragon » de « Sacha » en 2026 sous « CC BY-SA » est « « Mon dragon » de Sacha (2026) — licence CC BY-SA 4.0 : https://creativecommons.org/licenses/by-sa/4.0/deed.fr »
      Et la mention de « Mon dragon » de « Sacha » en 2026 sous « Tous droits réservés » est « « Mon dragon » de Sacha (2026) — tous droits réservés : demande-moi la permission. »

  @navigateur
  Règle: Le questionnaire, le badge et la mention

    Contexte:
      Étant donné le livre « Choisis la licence de ton œuvre » ouvert à la page « Les questions »
      Et j'écris « Zoé » dans le champ « Ton nom ou ton surnom »
      Et j'écris « Mon dragon » dans le champ « Le titre de ton œuvre »

    Scénario: Cinq réponses, une licence, un badge à mon nom
      Alors je lis « QUESTION 1 Veux-tu donner des permissions à l'avance ? » dans l'appli
      Quand je touche le bouton « 👍 Oui, je veux qu'on puisse s'en servir sans me demander »
      Et je touche le bouton « ✋ Non, je pose mes conditions »
      Et je touche le bouton « 👍 Oui, ils peuvent la changer »
      Et je touche le bouton « 👍 Oui, ils partagent pareil »
      Et je touche le bouton « ✋ Non, pas pour gagner de l'argent »
      Alors le message sous l'appli dit « Ton badge est prêt ! »
      Et je lis « Ta licence est trouvée ! Va voir ton badge page suivante. » dans la page de gauche
      Quand je tourne les pages jusqu'à « Ton badge et ta mention »
      Alors je lis « Mon dragon de Zoé » dans l'appli
      Et je lis « CC BY-NC-SA « Tu peux la copier et la changer si tu dis mon nom, pas pour gagner de l'argent, et en partageant ta version pareil. » » dans l'appli
      Et je lis « licence CC BY-NC-SA 4.0 : https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr » dans l'appli

    Scénario: « Non, on doit me demander » : tous droits réservés, en une seule question
      Quand je touche le bouton « ✋ Non, on doit me demander à chaque fois »
      Alors le message sous l'appli dit « Ton badge est prêt ! »
      Quand je tourne les pages jusqu'à « Ton badge et ta mention »
      Alors je lis « tous droits réservés : demande-moi la permission. » dans l'appli

    # CONSTATS commun n° 1 : la licence « tous droits réservés » n'a aucune brique, et la page écrit « null » à leur place.
    @bug
    Scénario: Avec « tous droits réservés », le mot « null » s'affiche au milieu de la page du badge
      Quand je touche le bouton « ✋ Non, on doit me demander à chaque fois »
      Et je tourne les pages jusqu'à « Ton badge et ta mention »
      Alors je lis « il faut me demander d'abord. » null À écrire sous ton œuvre » dans l'appli

    Scénario: Sans avoir répondu, pas de badge : on me renvoie aux questions
      Quand je tourne les pages jusqu'à « Ton badge et ta mention »
      Alors je lis « ◀ Aller aux questions » dans l'appli

    Scénario: Le badge est gardé sur l'appareil pour l'atelier de bande dessinée
      Quand je touche le bouton « 👍 Oui, je veux qu'on puisse s'en servir sans me demander »
      Et je touche le bouton « 👍 Oui, je donne tout »
      Et je tourne les pages jusqu'à « Dans ta bande dessinée »
      Et je touche le bouton « 🎨 Garder mon badge pour l'atelier BD »
      Alors le message sous l'appli dit « l'atelier de bande dessinée pourra retrouver ton badge sur cet appareil »
      Et je lis « Ton badge est gardé pour l'atelier BD. » dans la page de gauche
      Et le badge gardé pour l'atelier BD porte la licence « CC0 », le titre « Mon dragon » et le nom « Zoé »
