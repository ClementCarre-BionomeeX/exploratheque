# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Les records des insectes » (livre « vivant/records-insectes »).
# Code : rayons/vivant/livres/records-insectes.js (« si tu étais aussi fort qu'un bousier », les géants à l'échelle, le saut, la course),
#        rayons/vivant/insectes/insectes.js (faits sourcés : 1 141 fois sa masse, 60 fois sa longueur, 125 longueurs par seconde).

@navigateur
Fonctionnalité: Les records des insectes : et si j'avais leurs pouvoirs ?
  Les records se comptent en « fois sa taille » ou « fois son poids » : l'appli les ramène à ma taille, puis explique le piège.

  Règle: Hypothèse d'abord, le calcul ensuite

    Scénario: Fort comme un bousier : 33 voitures
      Étant donné le livre du vivant « Les records des insectes » ouvert à la page « Le plus fort du monde »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Un bousier est minuscule : il ne doit pas tirer grand-chose »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 voitures. Le résultat : 33 voitures. Le résultat est 3 fois plus grand que ce que tu pensais. 30 × 1 141 = 34 230 kg, et 34 230 ÷ 1 042 ≈ 33 voitures. »
      Et la règle rappelée après mon hypothèse est « Il est minuscule, mais la règle « 1 141 fois sa masse » s'applique à TON poids : 30 kg × 1 141, c'est plus de 34 tonnes. »

    Scénario: Le piège : un bousier de ma taille ne tirerait pas autant
      Étant donné le livre du vivant « Les records des insectes » ouvert à la page « Attention au piège »
      Quand je choisis la carte « Oui, autant » de mon hypothèse
      Et je choisis la raison « C'est le même animal, juste plus grand »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que disent les savants : Non, beaucoup moins. »
      Et la règle rappelée après mon hypothèse est « C'est le piège ! Agrandi, il garde la même forme, mais son poids grandit plus vite que sa force. »
      Et je lis dans la page de gauche du livre : « Les petits animaux sont donc toujours « super forts » par rapport à leur poids. »

    Scénario: Sauter comme une puce : un immeuble de 27 étages
      Étant donné le livre du vivant « Les records des insectes » ouvert à la page « Sauter comme une puce »
      Quand j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 81 mètres. Le résultat est 16 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 1 de plus. 1,35 m × 60 = 81 m, un immeuble d'environ 27 étages. »

    Scénario: Courir comme une cicindèle : plus vite qu'un TGV
      Étant donné le livre du vivant « Les records des insectes » ouvert à la page « Courir comme une cicindèle »
      Quand j'écris « 600 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 608 km/h. Presque pile ! 1,35 × 125 ≈ 169 m par seconde, × 3,6 ≈ 608 km/h : plus vite qu'un TGV ! »

  Règle: L'appli refait le calcul pour ma taille et mon poids

    Scénario: À 50 kg, je tirerais 55 voitures
      Étant donné le livre du vivant « Les records des insectes » ouvert à la page « Le plus fort du monde »
      Quand j'écris « 33 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton de la page de gauche « Montre-moi pour 50 kg »
      Alors je lis dans l'appli du livre : « Tu pèses 50 kg tu tirerais 57 050 kg soit environ 55 voitures »
      Et je lis dans l'appli du livre : « Une voiture = 1 042 kg (la Renault Clio V la plus légère) »

    Scénario: Un adulte de 1,80 m sauterait 108 m de haut
      Étant donné le livre du vivant « Les records des insectes » ouvert à la page « Sauter comme une puce »
      Quand j'écris « 81 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton de la page de gauche « Montre-moi pour un adulte de 1,80 m »
      Alors je lis dans l'appli du livre : « 108 m de haut, c'est un immeuble d'environ 36 étages (en comptant 3 m par étage). »

  Règle: Les géants sont dessinés à la même échelle, et chacun a sa photo

    Scénario: Sept barres, de la larve de goliath à la coccinelle
      Étant donné le livre du vivant « Les records des insectes » ouvert à la page « Les géants »
      Quand je touche le bouton de la page de gauche « Montre-moi les géants à l'échelle »
      Alors je lis dans l'appli du livre : « larve de goliath 25 cm scarabée hercule (corne comprise) 17,3 cm titan 17 cm »
      Et je lis dans l'appli du livre : « Comment lire : chaque barre a la longueur de la bête, à l'échelle (toutes à la même échelle). »
      Et chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence (au moins 6 photos)
