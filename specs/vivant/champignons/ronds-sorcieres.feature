# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — « Les ronds de sorcières » (livre « vivant/ronds-sorcieres »).
# Code : rayons/vivant/livres/ronds-sorcieres.js (le rond qui grandit, la mesure à l'échelle, la fourchette d'âge, les records),
#        rayons/vivant/champignons/modeles.js (ageRond : importé dans Node).

Fonctionnalité: Les ronds de sorcières : mesurer un rond pour deviner son âge
  Le champignon pousse sous terre en s'éloignant de son point de départ : ses fruits dessinent un anneau, qui grandit chaque année.
  Avec le rayon et la vitesse du bord, on calcule une fourchette d'âge.

  Règle: Le calcul de l'âge (moteur) : rayon ÷ vitesse

    Scénario: La fourchette d'âge du rond n° 1 (12,3 m de rayon)
      Alors un rond de 1 230 cm de rayon dont le bord avance de 40 cm par an a environ 31 ans
      Et un rond de 1 230 cm de rayon dont le bord avance de 5 cm par an a environ 246 ans

    Scénario: Le rond géant de Belfort
      Alors un rond de 30 000 cm de rayon dont le bord avance de 40 cm par an a environ 750 ans
      Et un rond de 30 000 cm de rayon dont le bord avance de 5 cm par an a environ 6 000 ans

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Après 30 ans, le rond a 6 m de rayon
      Étant donné le livre du vivant « Les ronds de sorcières » ouvert à la page « Pourquoi un anneau, et pas un disque ? »
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « 30 + 20 centimètres »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 mètres. Le résultat : 6 mètres. Il y a 4 mètres d'écart : le résultat est plus grand que ce que tu pensais. 30 × 20 cm = 600 cm = 6 m. »
      Et la règle rappelée après mon hypothèse est « année : on ajoute 20 cm trente fois, c'est une multiplication. »
      Quand je glisse le curseur « Années » de l'appli jusqu'à 10
      Alors je lis dans l'appli du livre : « ⏳ Années : 10 ans → rayon 2 m »

    Scénario: À l'œil, avec la barre d'échelle, puis la vraie mesure
      Étant donné le livre du vivant « Les ronds de sorcières » ouvert à la page « À toi de mesurer »
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « Il a l'air grand (ou petit) sur l'écran »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 12,3 mètres. Tu étais proche : seulement 0,3 mètre d'écart. La barre fait 10 m : elle tient environ 1,2 fois dans le rayon. »
      Et la règle rappelée après mon hypothèse est « Sur un dessin, la taille ne dit rien sans l'échelle : un même rond peut être dessiné petit ou grand. C'est la barre qui compte. »
      Quand je touche le bouton de la page de gauche « Montre-moi une mesure »
      Alors je lis dans l'appli du livre : « ta mesure : 12,3 m ✔ comme la vraie mesure »

    Scénario: La fourchette d'âge : attention au zéro
      Étant donné le livre du vivant « Les ronds de sorcières » ouvert à la page « Deviner l'âge »
      Alors je lis dans l'appli du livre : « Son rayon mesure 12,3 m, soit 1 230 cm. Le bord avance de 5 à 40 cm par an. »
      Quand je choisis la carte « entre 3,1 et 24,6 ans » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul donne entre 31 et 246 ans : dix fois plus que ce que tu pensais (un zéro de moins). 1 230 ÷ 40 ≈ 31 ans s'il a poussé vite, et 1 230 ÷ 5 ≈ 246 ans s'il a poussé lentement. »
      Et je lis dans la page de gauche du livre : « ceux de plus d'un siècle ne sont pas rares »

    Scénario: Le rond de Belfort a au moins 750 ans
      Étant donné le livre du vivant « Les ronds de sorcières » ouvert à la page « Des ronds géants et très vieux »
      Quand j'écris « 7,5 » comme hypothèse
      Et je choisis la raison « 300 ÷ 40, sans changer les mètres en cm »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 750 ans. Le résultat est 100 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « 30 000 ÷ 40 = 750 ans au moins, et jusqu'à 30 000 ÷ 5 = 6 000 ans s'il a poussé lentement. »
      Et la règle rappelée après mon hypothèse est « donc le rayon doit être en cm aussi (300 m = 30 000 cm). Sinon on trouve 100 fois moins. »
      Et la page montre au moins 1 photo, toutes chargées
