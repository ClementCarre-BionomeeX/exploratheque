# language: fr
# Atelier « La machine à énergie » (planche ⚡ L'énergie) : je monte une chaîne de convertisseurs pour atteindre un but,
# je fais mon hypothèse (combien de joules au départ ?), puis l'énergie coule et le diagramme montre les pertes.
# Quatre défis et un atelier libre.
# Code : rayons/energie/livres/machine.js (CONV, SOURCES, DEFIS, valide, besoin, atelier),
#        rayons/energie/sankey.js, rayons/energie/calculs.js (departPour, chaine), commun/hypothese.js.

@navigateur
Fonctionnalité: La machine à énergie
  Chaque convertisseur doit recevoir la forme d'énergie que le précédent donne, et chacun ne garde qu'une part.

  Règle: Page « Comment marche l'atelier » : le tableau des convertisseurs

    Scénario: Le tableau dit ce que chaque convertisseur reçoit, donne et garde, et d'où vient le nombre
      Étant donné le livre « La machine à énergie » ouvert à la page « Comment marche l'atelier »
      Alors je lis « convertisseur reçoit → donne garde d'où vient ce nombre » dans l'appli
      Et je lis « 🔆 panneau solaire 💡 → ⚡ 20 % les meilleurs du commerce dépassent 24 % ; on prend 20 % [source] » dans l'appli
      Et je lis « 💪 muscles 🍪 → 🏃 20 % 14 à 27 % ; on prend 20 % [source] » dans l'appli
      Et je lis « 🚲 dynamo 🏃 → ⚡ 80 % un moteur qui tourne à l'envers : 80 % (réglage) » dans l'appli
      Et je lis « 🕯️ ampoule à filament ⚡ → 💡 5 % moins de 5 % ; on prend 5 % [source] » dans l'appli
      Et la page de gauche renvoie vers le livre « Rien ne se perd, tout se transforme » par le lien « Rien ne se perd »
      Et la page de gauche renvoie vers le livre « Où va l'énergie perdue ? » par le lien « Où va l'énergie perdue ? »

  Règle: Je monte ma chaîne maillon par maillon ; le message sous la chaîne me guide

    Scénario: Au départ du défi 1 : la source, le but, une chaîne vide
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Alors je lis « Départ : 🍪 biscuits (chimique) · but : 🏔️ hauteur, 294 J » dans l'appli
      Et ma chaîne montre : biscuits
      Et le message sous ma chaîne dit « Touche des convertisseurs pour monter ta chaîne. »
      Et dans la palette, « enlever » est grisé
      Et dans la palette, « muscles » peut être touché
      Et le nombre de mon hypothèse est « 880 joules »
      Et mon hypothèse demande « Pour TA chaîne, combien de joules faut-il au départ ? »

    Scénario: Un maillon qui ne reçoit pas la bonne forme est marqué en rouge
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose « panneau solaire » dans ma chaîne
      Alors dans ma chaîne, les maillons marqués en rouge sont : panneau solaire
      Et le message sous ma chaîne dit « ⚠️ Un maillon (en rouge) ne reçoit pas la bonne forme d'énergie : enlève-le. »
      Quand j'enlève le dernier maillon de ma chaîne
      Alors ma chaîne montre : biscuits
      Et le message sous ma chaîne dit « Touche des convertisseurs pour monter ta chaîne. »

    Scénario: Après un maillon rouge, tous les suivants sont rouges aussi
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → bouilloire → treuil (monter une charge)
      Alors dans ma chaîne, les maillons marqués en rouge sont : bouilloire ; treuil (monter une charge)

    Scénario: Une chaîne juste mais pas finie : le message dit où j'en suis
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose « muscles » dans ma chaîne
      Alors aucun maillon de ma chaîne n'est marqué en rouge
      Et le message sous ma chaîne dit « Ta chaîne donne pour l'instant de l'énergie mouvement ; il faut arriver à hauteur. »
      Et sous ma chaîne, chaque maillon rappelle ce qu'il garde : 🍪 → 🏃 · 20 %
      Quand je pose « treuil (monter une charge) » dans ma chaîne
      Alors ma chaîne montre : biscuits → muscles → treuil (monter une charge)
      Et le message sous ma chaîne dit « ✅ Ta chaîne est complète. Fais ton hypothèse ci-dessous. »

    Scénario: Pas plus de six maillons : la palette se grise, sauf « enlever »
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → dynamo → moteur électrique → dynamo → moteur électrique → dynamo
      Alors dans la palette, « moteur électrique » est grisé
      Et dans la palette, « treuil (monter une charge) » est grisé
      Et dans la palette, « enlever » peut être touché

    Scénario: « Montre-moi une chaîne qui marche » pose notre chaîne, sans faire l'hypothèse à ma place
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose « panneau solaire » dans ma chaîne
      Et je touche le bouton « Montre-moi une chaîne qui marche » de la page de gauche
      Alors ma chaîne montre : biscuits → muscles → treuil (monter une charge)
      Et le message sous ma chaîne dit « ✅ Ta chaîne est complète. Fais ton hypothèse ci-dessous. »
      Et la réussite « defi-0 » n'est pas notée dans le livre

  Règle: Je ne peux verrouiller mon hypothèse qu'avec une chaîne complète et juste

    Scénario: Sans chaîne, le livre me renvoie au message sous la chaîne
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je verrouille mon hypothèse
      Alors la bulle du livre dit « Monte d'abord une chaîne complète et juste (le message sous la chaîne t'aide). »
      Et dans la palette, « muscles » peut être touché
      Et la réussite « defi-0 » n'est pas notée dans le livre

    Scénario: Défi 2 : sans la batterie demandée, la chaîne ne suffit pas
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 2 : Le thé au soleil »
      Alors je lis « Départ : ☀️ lumière du Soleil (lumière) · but : 🔥 chaleur, 335 kJ » dans l'appli
      Quand je pose dans ma chaîne, dans cet ordre : panneau solaire → bouilloire
      Alors le message sous ma chaîne dit « Il manque encore : 🔋 batterie (garder pour plus tard) (le défi le demande). »
      Quand je verrouille mon hypothèse
      Alors la bulle du livre dit « Le défi demande de passer par : 🔋 batterie (garder pour plus tard). »
      Et la réussite « defi-1 » n'est pas notée dans le livre

  Règle: Une fois mon hypothèse verrouillée, l'énergie coule : diagramme, bilan, et comparaison avec notre chaîne

    Scénario: Défi 1 avec muscles et treuil : 1 634 joules de biscuits pour 294 joules de hauteur
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Alors la page de gauche cache encore « Regarde le diagramme : la flèche verte est ton but ; toutes les flèches rouges sont de la chaleur. »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → treuil (monter une charge)
      Et j'écris « 1634 » comme hypothèse
      Et je choisis la raison « Je multiplie les rendements, puis je divise le but par ce total »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 634 joules. Le résultat : 1 634 joules. Pile la bonne valeur ! »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « Je multiplie les rendements, puis je divise le but par ce total ». »
      Et l'appli de l'énergie affiche « au départ » : « 1 634 J »
      Et l'appli de l'énergie affiche « au bout » : « 294 J »
      Et l'appli de l'énergie affiche « perdu en chaleur » : « 1 340 J »
      Et l'appli de l'énergie affiche « rendement total » : « 18 % »
      Et je lis « C'est aussi la chaîne la plus simple que nous avions trouvée. » dans l'appli
      Et je lis « En biscuits : 0,4 kilocalories (1 kcal = 4 184 J [source]). » dans l'appli
      Et toute la palette est grisée : je ne peux plus changer ma chaîne
      Et la réussite « defi-0 » est notée dans le livre
      Et je lis « Essaie une autre chaîne (ou un autre convertisseur, comme l'ampoule à filament) et compare ! » dans la page de gauche

    Scénario: Je touche les flèches du diagramme de ma chaîne
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → treuil (monter une charge)
      Et j'écris « 1634 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche la 1re flèche jaune du diagramme
      Alors la zone de lecture du graphique dit « 👉 💪 muscles reçoit 1 634 J et en rend 327 J : son rendement est de 20 %. »
      Quand je touche la flèche verte du diagramme
      Alors la zone de lecture du graphique dit « 👉 Au bout : 294 J de hauteur, sur 1 634 J au départ. Rendement total : 18 %. »

    Scénario: Une chaîne plus longue marche aussi, mais elle coûte plus cher : le livre la compare à la nôtre
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → dynamo → moteur électrique → treuil (monter une charge)
      Et j'écris « 880 » comme hypothèse
      Et je choisis la raison « J'ajoute les pertes de chaque appareil »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 880 joules. Le résultat : 2 554 joules. Le résultat est 2,9 fois plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Chaque appareil perd une part de ce qu'IL reçoit : les pertes se multiplient, elles ne s'ajoutent pas. »
      Et l'appli de l'énergie affiche « rendement total » : « 11,5 % »
      Et je lis « Notre chaîne à nous : 💪 → 🪝, qui demande 1 634 J. La tienne a plus de maillons ou de moins bons rendements : chaque maillon de plus coûte des pertes. » dans l'appli
      Et la réussite « defi-0 » est notée dans le livre

    Scénario: « ↺ Essayer une autre chaîne » efface le bilan et me rend la palette, ma chaîne reste posée
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → treuil (monter une charge)
      Et j'écris « 1634 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « ↺ Essayer une autre chaîne » de l'appli
      Alors dans la palette, « muscles » peut être touché
      Et ma chaîne montre : biscuits → muscles → treuil (monter une charge)
      Et l'appli de l'énergie n'affiche pas encore « rendement total »

    Scénario: En revenant, le défi est à refaire : ma chaîne et mon bilan ne sont pas gardés, mais la réussite et l'hypothèse comptée restent
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 1 : Monter un seau »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → treuil (monter une charge)
      Et j'écris « 1634 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je recharge la page
      Alors ma chaîne montre : biscuits
      Et l'appli de l'énergie n'affiche pas encore « rendement total »
      Et la réussite « defi-0 » est notée dans le livre
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

  Règle: Les trois autres défis

    Scénario: Défi 2, le thé au soleil : panneau, batterie, bouilloire demandent 2,2 millions de joules de lumière
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 2 : Le thé au soleil »
      Quand je touche le bouton « Montre-moi une chaîne qui marche » de la page de gauche
      Alors ma chaîne montre : lumière du Soleil → panneau solaire → batterie (garder pour plus tard) → bouilloire
      Quand j'écris « 2 millions » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 millions de joules. Le résultat : 2,2 millions de joules. Presque pile ! »
      Et l'appli de l'énergie affiche « au départ » : « 2,2 millions de J »
      Et l'appli de l'énergie affiche « au bout » : « 335 kJ »
      Et l'appli de l'énergie affiche « rendement total » : « 15,3 % »
      Et je lis « C'est aussi la chaîne la plus simple que nous avions trouvée. » dans l'appli
      Et je ne lis pas « En biscuits » dans l'appli
      Et la réussite « defi-1 » est notée dans le livre

    Scénario: Défi 3, une heure de lumière : avec l'ampoule à filament, il faut dix fois plus de vent
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 3 : Une heure de lumière »
      Alors je lis « Départ : 🌬️ vent (mouvement) · but : 💡 lumière, 12,6 kJ » dans l'appli
      Et le nombre de mon hypothèse est « 38 000 joules »
      Quand je pose dans ma chaîne, dans cet ordre : éolienne → batterie (garder pour plus tard) → ampoule à filament
      Alors le message sous ma chaîne dit « ✅ Ta chaîne est complète. Fais ton hypothèse ci-dessous. »
      Quand je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 38 000 joules. Le résultat : 741 176 joules. Le résultat est 20 fois plus grand que ce que tu pensais. »
      Et l'appli de l'énergie affiche « rendement total » : « 1,7 % »
      Et je lis « Notre chaîne à nous : 🌀 → 🔋 → 💡, qui demande 74,1 kJ. La tienne a plus de maillons ou de moins bons rendements : chaque maillon de plus coûte des pertes. » dans l'appli
      Et la réussite « defi-2 » est notée dans le livre

    Scénario: Défi 4, le phare du vélo : muscles, dynamo, LED demandent 12 500 joules de biscuits
      Étant donné le livre « La machine à énergie » ouvert à la page « Défi 4 : Le phare du vélo »
      Alors le nombre de mon hypothèse est « 3 000 joules »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → dynamo → lampe LED
      Et j'écris « 12500 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 500 joules. Le résultat : 12 500 joules. Pile la bonne valeur ! »
      Et l'appli de l'énergie affiche « au départ » : « 12,5 kJ »
      Et l'appli de l'énergie affiche « au bout » : « 1 000 J »
      Et l'appli de l'énergie affiche « rendement total » : « 8 % »
      Et je lis « En biscuits : 3 kilocalories (1 kcal = 4 184 J [source]). » dans l'appli
      Et la réussite « defi-3 » est notée dans le livre

  Règle: Page « L'atelier libre » : je choisis la source, et je devine ce qui arrive au bout de 1 000 joules

    Scénario: Quatre sources ; en changer vide ma chaîne
      Étant donné le livre « La machine à énergie » ouvert à la page « L'atelier libre »
      Alors les sources de l'atelier libre sont : ☀️ lumière du Soleil ; 🍪 biscuits ; 🌬️ vent ; 🏞️ eau d'un lac en hauteur
      Et la source choisie de l'atelier libre est « ☀️ lumière du Soleil »
      Et mon hypothèse demande « Sur 1 000 J au départ, combien de joules arriveront au bout de ta chaîne ? »
      Quand je pose « panneau solaire » dans ma chaîne
      Et je choisis la source « 🌬️ vent » de l'atelier libre
      Alors la source choisie de l'atelier libre est « 🌬️ vent »
      Et ma chaîne montre : vent
      Et je lis « Départ : 🌬️ vent (mouvement) » dans l'appli

    Scénario: Du vent à la bouilloire : 360 joules de chaleur au bout
      Étant donné le livre « La machine à énergie » ouvert à la page « L'atelier libre »
      Quand je choisis la source « 🌬️ vent » de l'atelier libre
      Et je pose dans ma chaîne, dans cet ordre : éolienne → bouilloire
      Alors le message sous ma chaîne dit « ✅ Ta chaîne est complète. Fais ton hypothèse ci-dessous. »
      Quand j'écris « 360 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 360 joules. Le résultat : 360 joules. Pile la bonne valeur ! »
      Et l'appli de l'énergie affiche « au départ » : « 1 000 J »
      Et l'appli de l'énergie affiche « au bout » : « 360 J »
      Et l'appli de l'énergie affiche « perdu en chaleur » : « 640 J »
      Et l'appli de l'énergie affiche « rendement total » : « 36 % »
      Et je ne peux plus changer de source : les boutons des sources sont grisés
      Quand je touche la flèche verte du diagramme
      Alors la zone de lecture du graphique dit « 👉 Au bout : 360 J de chaleur, sur 1 000 J au départ. Rendement total : 36 %. »

    Scénario: La chaîne farfelue du livre : panneau, batterie, moteur, dynamo
      Étant donné le livre « La machine à énergie » ouvert à la page « L'atelier libre »
      Quand je pose dans ma chaîne, dans cet ordre : panneau solaire → batterie (garder pour plus tard) → moteur électrique → dynamo
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 100 joules. Le résultat : 109 joules. Presque pile ! »
      Et l'appli de l'énergie affiche « rendement total » : « 10,9 % »

    Scénario: Une chaîne cassée ne peut pas être verrouillée, même en atelier libre
      Étant donné le livre « La machine à énergie » ouvert à la page « L'atelier libre »
      Quand je pose dans ma chaîne, dans cet ordre : panneau solaire → muscles
      Alors dans ma chaîne, les maillons marqués en rouge sont : muscles
      Quand je verrouille mon hypothèse
      Alors la bulle du livre dit « Monte d'abord une chaîne complète et juste (le message sous la chaîne t'aide). »

    Scénario: Le livre se souvient de ma source d'une visite à l'autre
      Étant donné le livre « La machine à énergie » ouvert à la page « L'atelier libre »
      Quand je choisis la source « 🏞️ eau d'un lac en hauteur » de l'atelier libre
      Et je recharge la page
      Alors la source choisie de l'atelier libre est « 🏞️ eau d'un lac en hauteur »
      Et ma chaîne montre : eau d'un lac en hauteur
