# language: fr
# Rayon Les robots — planche « 👁️ Sentir » : le livre « Voir une ligne noire ».
# Code : rayons/robots/livres/suiveur-ligne.js (reflet, seuil, un capteur, deux capteurs, réglages),
#        rayons/robots/cerveau/cerveaux.js (PISTE, cerveauLigne, cerveauUnCapteur, essaiPiste, jugerPiste).

Fonctionnalité: Voir une ligne noire
  Un capteur de ligne mesure la lumière qui revient du sol ; un seuil décide « noir » ou « blanc ».
  Avec deux capteurs, quatre cas suffisent pour suivre un ruban — si le réglage est bon.

  Règle: Sur la piste du livre, le bon virage n'est ni trop doux ni trop fort (moteur, sans navigateur)

    Plan du scénario: À <vitesse> cm/s, virage <virage>
      Alors sur la piste du livre, à <vitesse> cm/s avec un virage « <virage> », le suiveur <effet>

      Exemples:
        | vitesse | virage    | effet                             |
        | 15      | doux      | sort de la ligne                  |
        | 15      | moyen     | fait au moins un tour sans sortir |
        | 15      | très fort | tremble sur place sans avancer    |
        | 25      | moyen     | fait au moins un tour sans sortir |
        | 30      | doux      | sort de la ligne                  |

    Scénario: Un seul capteur suffit pour suivre un bord
      Alors avec un seul capteur, le robot suit le bord du ruban sans le perdre

  @navigateur
  Règle: Le seuil décide où finit le noir

    Contexte:
      Étant donné le livre « Voir une ligne noire » ouvert à la page « Noir ou blanc ? Le seuil »

    Scénario: Sur le papier blanc, 90 sur 100 revient
      Alors je lis « lumière qui revient 90 sur 100 le cerveau décide (seuil 50) BLANC » dans l'appli

    Plan du scénario: Le gris, noir ou blanc ? Je parie <pari>
      Quand je choisis la carte « « <pari> » » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la comparaison de mon hypothèse dit « Le gris renvoie 45 sur 100 : en dessous du seuil de 50, donc « noir ». »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « Avec ce seuil, le gris compte comme du noir. » dans la page de gauche

      Exemples:
        | pari    | raison                                           | comparaison                    | rappel                                                  |
        | noir    | Le gris renvoie moins de la moitié de la lumière | C'est bien ce qui se passe !   | Ta raison était la bonne règle                          |
        | blanc   | Le gris, c'est presque du blanc                  | Ce qui se passe : « noir ».    | pour le capteur, le gris renvoie 45 sur 100 : moins que le seuil |

    Scénario: Après mon hypothèse, je déplace le seuil : au-dessus de 90, même le blanc compterait comme du noir
      Quand je choisis la carte « « noir » » de mon hypothèse
      Et je choisis la raison « Le gris renvoie moins de la moitié de la lumière »
      Et je verrouille mon hypothèse
      Et je règle le curseur « Seuil » de l'appli sur 95
      Alors je lis « le cerveau décide (seuil 95) NOIR » dans l'appli

  @navigateur
  Règle: Avec un seul capteur, le robot zigzague

    Scénario: Aucune règle ne dit « tout droit »
      Étant donné le livre « Voir une ligne noire » ouvert à la page « Avec un seul capteur »
      Quand je choisis la carte « Bien droit, le long du bord » de mon hypothèse
      Et je choisis la raison « Le bord du ruban est droit, donc il va droit »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : En zigzag. »
      Et la règle rappelée sous la comparaison dit « aucune des deux règles ne dit « va tout droit » : il corrige sans arrêt »
      Et je lis « regarde le trait rose : le robot zigzague sans arrêt » dans la page de gauche
      Et la jauge « temps » de l'appli dépasse 1,0 s

  @navigateur
  Règle: Avec deux capteurs, on tourne du côté qui voit noir

    Scénario: Le noir à gauche
      Étant donné le livre « Voir une ligne noire » ouvert à la page « Avec deux capteurs »
      Quand à la question « Le capteur de GAUCHE voit noir », je choisis la carte « tourner à droite »
      Et je choisis la raison « Il faut s'éloigner du noir »
      Et à la question « Le capteur de GAUCHE voit noir », je verrouille
      Alors à la question « Le capteur de GAUCHE voit noir », la comparaison dit « Ce qui se passe : tourner à gauche. »
      Et à la question « Le capteur de GAUCHE voit noir », la comparaison dit « On tourne du côté du capteur qui voit noir : c'est par là que la ligne est partie. »
      Et la règle rappelée sous la comparaison dit « Le noir, c'est la ligne qu'on veut suivre ! »

  @navigateur
  Règle: Régler la vitesse et le virage

    Contexte:
      Étant donné le livre « Voir une ligne noire » ouvert à la page « Vite ou bien ? »

    Scénario: Les réglages attendent mon hypothèse
      Alors je ne peux pas encore toucher « 30 cm/s »

    Scénario: Ni trop doux, ni trop fort
      Quand je choisis la carte « doux » de mon hypothèse
      Et je choisis la raison « En douceur, on ne sort jamais »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le virage qui fait le tour : moyen. »
      Et la règle rappelée sous la comparaison dit « un virage trop doux ne tourne pas assez : le robot file tout droit et sort »
      Et je lis « doux : 😵 sort de la ligne dans le coin moyen : 🏁 fait le tour très fort : 🌀 tremble sur place » dans l'appli
      Et je peux maintenant toucher « 30 cm/s »
