# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « Rouge dans le noir » (livre « vivant/couleurs-abysses »).
# Code : rayons/vivant/livres/couleurs-abysses.js (le labo des couleurs : lumière × couleur de l'animal × profondeur),
#        rayons/vivant/abysses/abysses-calculs.js (lumiere, profondeurOuReste : absorption de l'eau pure, Pope et Fry 1997).

@navigateur
Fonctionnalité: Rouge dans le noir : pourquoi tant d'animaux des abysses sont rouges
  Un labo montre le même animal à neuf profondeurs. L'animal est « caché » quand l'œil reçoit de lui moins de
  5 sur 100 de ce que renverrait un animal blanc en plein soleil.

  Règle: Le labo montre ce que l'œil reçoit vraiment

    Scénario: Un animal rouge sous le Soleil disparaît dès 5 m
      Étant donné le livre du vivant « Rouge dans le noir » ouvert à la page « Un poisson rouge dans le bleu »
      Quand je règle le labo des couleurs sur un animal « rouge » éclairé par une lumière « blanche (toutes) »
      Alors je lis dans l'appli du livre : « 0 m 👁 visible 5 m 🙈 caché »
      Et je lis dans l'appli du livre : « Un animal rouge sous cette lumière paraît noir dès 5 m (dans nos cases). »
      Et je lis dans l'appli du livre : « Calcul : absorption de l'eau pure (Pope et Fry, 1997). »

    Scénario: Un animal vert sous une lumière rouge n'a rien à renvoyer
      Étant donné le livre du vivant « Rouge dans le noir » ouvert à la page « Un arc-en-ciel caché »
      Quand je règle le labo des couleurs sur un animal « vert » éclairé par une lumière « rouge »
      Alors je lis dans l'appli du livre : « 0 m 🙈 caché »
      Et je lis dans l'appli du livre : « Un animal vert sous cette lumière paraît noir dès 0 m (dans nos cases). »

    Scénario: Un animal bleu reste visible très bas
      Étant donné le livre du vivant « Rouge dans le noir » ouvert à la page « Rouge ou noir : deux façons de disparaître »
      Quand je touche le bouton de la page de gauche « Montre-moi un poisson bleu »
      Alors je lis dans l'appli du livre : « 100 m 👁 visible »
      Quand je touche le bouton de la page de gauche « Montre-moi un poisson noir »
      Alors je lis dans l'appli du livre : « 0 m 🙈 caché »

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Vert sous lumière rouge : de quelle couleur ?
      Étant donné le livre du vivant « Rouge dans le noir » ouvert à la page « Un arc-en-ciel caché »
      Quand je choisis la carte « Un mélange marron » de mon hypothèse
      Et je choisis la raison « Le rouge et le vert se mélangent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que montre le labo : Noir. »
      Et je lis dans la page de gauche du livre : « n'a rien à renvoyer : il paraît noir, même à la surface ! »

    Scénario: 1 % du rouge : bien moins profond que le bleu
      Étant donné le livre du vivant « Rouge dans le noir » ouvert à la page « L'eau avale les couleurs »
      Alors le rappel « Ce qu'on sait » de mon hypothèse dit « Pour le bleu, il reste 1 % à environ 444 m. »
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « Beaucoup plus vite que le bleu : bien moins profond »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 m. Le résultat : 12 m. Presque pile ! Orange : 23 m, jaune : 59 m, vert : 129 m, bleu : 444 m. »
      Et la règle rappelée après mon hypothèse est « Ta raison était la bonne règle »

    Plan du scénario: La meilleure cachette à 50 m : chaque couleur est expliquée
      Étant donné le livre du vivant « Rouge dans le noir » ouvert à la page « Défi : la meilleure cachette »
      Quand je choisis la carte « <couleur> » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <verdict> »
      Et je lis dans la page de gauche du livre : « À 50 m, les couleurs qui cachent : rouge, orange, jaune, noir. »

      Exemples:
        | couleur | verdict                                                                                                  |
        | Rouge   | Tu es caché, comme ton hypothèse le disait. Les autres couleurs qui cachent ici : orange, jaune, noir.      |
        | Bleu    | C'est au moins 5 : on te voit encore. Il reste beaucoup de bleu à cette profondeur, et tu en renvoies.     |
        | Noir    | Tu es caché, comme ton hypothèse le disait.                                                               |

    Scénario: La lampe rouge du poisson-dragon ne porte pas loin
      Étant donné le livre du vivant « Rouge dans le noir » ouvert à la page « Le poisson-dragon et sa lampe rouge »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Une lampe porte loin dans le noir »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 3 m. Le résultat est 3 fois plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « Un poisson ordinaire, lui, ne voit pas du tout le rouge »
      Et la règle rappelée après mon hypothèse est « Dans l'air, oui. Dans l'eau, la lumière rouge est avalée en quelques mètres : la lampe n'éclaire que de près. »
      Et toutes les photos visibles de la page sont chargées
