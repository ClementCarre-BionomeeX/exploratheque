# language: fr
# Rayon Les robots — planche « 🤖 Le cerveau du robot » : le livre « Les petits véhicules qui ont peur ou qui aiment ».
# Code : rayons/robots/livres/vehicules.js (pages, « Qui est qui ? »), rayons/robots/cerveau/robot.js
#        (VEHICULES, cerveauVehicule : fils du même côté ou croisés, qui poussent ou qui freinent).

Fonctionnalité: Les petits véhicules qui ont peur ou qui aiment
  Deux yeux de lumière, deux moteurs, deux fils : selon que les fils sont croisés ou non, qu'ils
  poussent ou qu'ils freinent, le véhicule fuit la lampe, lui fonce dessus, ou vient la regarder.

  Règle: Quatre câblages, quatre caractères (moteur, sans navigateur)

    Plan du scénario: Le <nom>
      Étant donné le véhicule « <nom> » avec une lampe sur sa gauche
      Alors ses fils sont <fils> et ils <effet>
      Et il tourne <direction>
      Et il va plus <allure> quand la lumière est forte

      Exemples:
        | nom         | fils         | effet    | direction        | allure    |
        | Peureux     | du même côté | poussent | loin de la lampe | vite      |
        | Fonceur     | croisés      | poussent | vers la lampe    | vite      |
        | Amoureux    | du même côté | freinent | vers la lampe    | lentement |
        | Explorateur | croisés      | freinent | loin de la lampe | lentement |

    Scénario: Lâchés devant une lampe
      Alors lâché devant une lampe, le « Peureux » ne s'en approche jamais à moins de 60 cm
      Et lâché devant une lampe, le « Fonceur » arrive à moins de 20 cm
      Et lâché devant une lampe, le « Amoureux » arrive à moins de 30 cm

  @navigateur
  Règle: Un œil, un moteur : plus de lumière, plus vite

    Plan du scénario: Je parie « <pari> »
      Étant donné le livre « Les petits véhicules qui ont peur ou qui aiment » ouvert à la page « Le plus petit cerveau du monde »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »

      Exemples:
        | pari                           | raison                               | comparaison                                 | rappel                                                    |
        | Il accélère… et se cogne       | Plus il est près, plus il voit de lumière, donc plus il va vite | C'est bien ce qui se passe !           | Ta raison était la bonne règle                            |
        | Il ralentit et s'arrête devant | Un robot freine avant un obstacle    | Ce qui se passe : Il accélère… et se cogne. | celui-ci n'a qu'un fil : plus de lumière = plus vite. Rien ne lui dit de freiner. |

  @navigateur
  Règle: Fils du même côté : le Peureux se détourne

    Scénario: La roue rapide pousse le robot vers l'autre côté
      Étant donné le livre « Les petits véhicules qui ont peur ou qui aiment » ouvert à la page « Deux fils du même côté »
      Quand à la question « La roue gauche tourne plus vite que la droite », je choisis la carte « vers la lampe »
      Et je choisis la raison « Il tourne du côté de la roue rapide »
      Et à la question « La roue gauche tourne plus vite que la droite », je verrouille
      Alors à la question « La roue gauche tourne plus vite que la droite », la comparaison dit « Ce qui se passe : loin de la lampe. »
      Et à la question « La roue gauche tourne plus vite que la droite », la comparaison dit « Roue gauche plus rapide : il tourne vers la droite, loin de la lampe. »
      Et la règle rappelée sous la comparaison dit « si ta jambe gauche fait de plus grands pas, tu tournes vers la droite »

  @navigateur
  Règle: Fils croisés : le Fonceur va vers la lampe

    Scénario: Tout s'inverse
      Étant donné le livre « Les petits véhicules qui ont peur ou qui aiment » ouvert à la page « Deux fils croisés »
      Quand je choisis la carte « loin de la lampe » de mon hypothèse
      Et je choisis la raison « Comme le véhicule d'avant »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : vers la lampe. »
      Et la règle rappelée sous la comparaison dit « Les fils sont croisés : c'est maintenant la roue de l'AUTRE côté qui accélère. Tout s'inverse. »

  @navigateur
  Règle: « Qui est qui ? » : quatre véhicules mystères tirés au hasard

    Contexte:
      Étant donné le livre « Les petits véhicules qui ont peur ou qui aiment » ouvert à la page « Qui est qui ? »

    Scénario: En répondant toujours « Fonceur », j'en reconnais un sur quatre
      Quand je réponds « Fonceur » aux quatre véhicules mystères
      Alors je lis « 1 sur 4 reconnus. » dans l'appli
      Et l'explication du véhicule mystère « Fonceur » était « Fils croisés, qui poussent : il tourne vers la lampe, et va plus vite quand elle est près. »
      Et l'explication du véhicule mystère « Peureux » était « Fils du même côté, qui poussent : il se détourne de la lampe, et va plus vite quand elle est près. »

    # CONSTATS robots n° C6 : pour les fils qui freinent, l'explication dit le contraire du simulateur et de la page
    #   « Des fils qui freinent » (« l'Amoureux […] se tourne vers la lampe »).
    @bug
    Scénario: L'explication de l'Amoureux et de l'Explorateur dit l'inverse de ce qu'ils font
      Quand je réponds « Amoureux » aux quatre véhicules mystères
      Alors l'explication du véhicule mystère « Amoureux » était « Fils du même côté, qui freinent : il se détourne de la lampe, et ralentit quand elle est près. »
      Et l'explication du véhicule mystère « Explorateur » était « Fils croisés, qui freinent : il tourne vers la lampe, et ralentit quand elle est près. »
