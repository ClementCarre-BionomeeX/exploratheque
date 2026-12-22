# language: fr
# Livre « D'où vient notre énergie ? » (planche ⚡ L'énergie) : le Soleil et l'humanité, le mélange du monde en 2024,
# les fossiles (du Soleil enfoui), qui fait l'électricité, ce qui ne vient pas du Soleil.
# Code : rayons/energie/livres/sources.js, rayons/energie/commun.js (barres), rayons/energie/faits.js (les chiffres sourcés),
#        commun/lire-graphique.js (la zone de lecture), commun/hypothese.js.

@navigateur
Fonctionnalité: D'où vient notre énergie ?
  Presque toute notre énergie vient, au bout de la chaîne, du Soleil.

  Règle: Page « Une pluie d'énergie » : le Soleil apporte des milliers de fois ce qu'on utilise

    Scénario: Avant mon hypothèse, les deux nombres et leur rapport ne sont pas montrés
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Une pluie d'énergie »
      Alors l'appli de l'énergie n'affiche pas encore « rapport »
      Et mon hypothèse rappelle « 10¹⁷, c'est 10 000 fois 10¹³ (on compte les zéros). »
      Et le nombre de mon hypothèse est « 1 fois »

    Scénario: J'écris 10 000 fois : très proche
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Une pluie d'énergie »
      Quand j'écris « 10000 » comme hypothèse
      Et je choisis la raison « Je compare les puissances de 10 : 17 − 13 = 4 zéros de plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 000 fois. Le résultat : 8 333 fois. Tu étais très proche. »
      Et l'appli de l'énergie affiche « ☀️ sur la Terre, chaque seconde » : « 1,7 × 10¹⁷ J »
      Et l'appli de l'énergie affiche « 🏙️ toute l'humanité, chaque seconde » : « 2,04 × 10¹³ J »
      Et l'appli de l'énergie affiche « rapport » : « ≈ 8 300 fois »
      Et je lis « L'énergie ne manque pas : ce qui est difficile, c'est de la récolter et de la garder pour quand on en a besoin. » dans la page de gauche

    Scénario: Je garde « 1 fois » : quatre zéros d'écart
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Une pluie d'énergie »
      Quand je choisis la raison « On utilise tellement d'énergie ! »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 fois. Le résultat : 8 333 fois. Le résultat est 8 000 fois plus grand que ce que tu pensais. Avec des nombres aussi différents, c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 4 de plus. »
      Et la règle rappelée sous la comparaison dit « C'est beaucoup pour nous, mais le Soleil inonde la Terre entière, jour après jour. »

  Règle: Page « Le mélange du monde » : la plus grande partie vient des fossiles

    Scénario: J'écris 87 % : proche, et les barres se montrent
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Le mélange du monde »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et je lis « Le graphique est flouté le temps de ta réponse. » dans la page de gauche
      Quand j'écris « 87 » comme hypothèse
      Et je choisis la raison « Voitures, avions, chauffage : presque tout marche aux fossiles »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 87 %. Le résultat : 86,6 %. Tu étais proche : seulement 0,43 % d'écart. »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « Charbon + pétrole + gaz = 513 EJ sur 592 EJ : environ 87 %. » dans la page de gauche
      Et je lis « Total : 592 EJ. » dans l'appli

    Scénario: Je garde 50 %, parce que tout marche à l'électricité
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Le mélange du monde »
      Quand je choisis la raison « Tout marche à l'électricité maintenant »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 50 %. Le résultat : 86,6 %. Il y a 36,6 % d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « L'électricité n'est qu'une partie de l'énergie, et elle-même vient souvent de centrales au charbon ou au gaz. »

    Scénario: Après mon hypothèse, je touche une barre : sa valeur et sa part du total
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Le mélange du monde »
      Quand j'écris « 87 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche la barre « 🛢️ pétrole » du graphique
      Alors la zone de lecture du graphique dit « 👉 🛢️ pétrole : 199,1 exajoules en 2024, soit 34 % du total. »
      Quand je touche la barre « 💧 barrages » du graphique
      Alors la zone de lecture du graphique dit « 👉 💧 barrages (hydraulique) : 16 exajoules en 2024, soit 3 % du total. »

  Règle: Page « Du Soleil enfoui » : le pétrole, c'est du Soleil d'il y a très longtemps

    Scénario: Je verrouille « Du Soleil, il y a très longtemps » : la chaîne se montre
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Du Soleil enfoui »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Quand je choisis la carte « Du Soleil, il y a très longtemps » de mon hypothèse
      Et je choisis la raison « Il vient d'êtres vivants, qui avaient besoin du Soleil »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Du Soleil, il y a très longtemps. C'est bien ce qui se passe ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « ☀️ Soleil → 🌿 plantes et plancton d'autrefois → 🪨 enfouis sous la terre pendant des millions d'années → 🛢️ charbon, pétrole, gaz → 🔥 chaleur quand on les brûle » dans l'appli
      Et je lis « Brûler du pétrole, c'est libérer de la lumière du Soleil gardée sous terre ! C'est pour ça qu'on dit « fossile ». » dans la page de gauche

    Scénario: Je pense à la chaleur du centre de la Terre
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Du Soleil enfoui »
      Quand je choisis la carte « De la chaleur du centre de la Terre » de mon hypothèse
      Et je choisis la raison « C'est chaud sous la terre »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : De la chaleur du centre de la Terre. Ce qui se passe : Du Soleil, il y a très longtemps. »
      Et la règle rappelée sous la comparaison dit « La chaleur a aidé à transformer les restes, mais l'énergie elle-même était déjà dans les plantes et le plancton. »

  Règle: Page « Le vent, l'eau, le Soleil, les atomes » : qui fait l'électricité

    Scénario: Je verrouille « Les barrages » : les quatre barres se montrent
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Le vent, l'eau, le Soleil, les atomes »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Quand je choisis la carte « Les barrages » de mon hypothèse
      Et je choisis la raison « Les barrages existent depuis très longtemps »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Les barrages. C'est bien ce qui se passe ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « Les barrages font le plus d'électricité de ces quatre-là : environ 14 % de l'électricité du monde [source]. » dans la page de gauche
      Quand je touche la barre « 🌬️ vent » du graphique
      Alors la zone de lecture du graphique dit « 👉 🌬️ vent : environ 8 % de l'électricité du monde en 2025. »
      Quand je touche la barre « ⚛️ nucléaire » du graphique
      Alors la zone de lecture du graphique dit « 👉 ⚛️ nucléaire : environ 9 % de l'électricité du monde en 2023. »

    Scénario: Je pense au vent, parce que les éoliennes sont partout
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Le vent, l'eau, le Soleil, les atomes »
      Quand je choisis la carte « Le vent » de mon hypothèse
      Et je choisis la raison « Les éoliennes sont partout »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le vent. Ce qui se passe : Les barrages. »
      Et la règle rappelée sous la comparaison dit « Elles sont de plus en plus nombreuses, mais les grands barrages ont une énorme avance. »

  Règle: Page « Ce qui ne vient pas du Soleil » : l'uranium

    Scénario: Je verrouille « L'uranium »
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Ce qui ne vient pas du Soleil »
      Alors rien n'est flouté ni grisé dans l'appli de l'énergie
      Quand je choisis la carte « L'uranium » de mon hypothèse
      Et je choisis la raison « Son énergie est dans ses noyaux, pas dans la lumière »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : L'uranium. C'est bien ce qui se passe ! »
      Et à la question « Laquelle de ces énergies », les autres cartes sont grisées
      Et je lis « C'est une des rares énergies qui ne viennent pas du Soleil (avec la chaleur du centre de la Terre et les marées, que tire la Lune). » dans la page de gauche

    Scénario: Je pense au barrage, parce que l'eau vient de la pluie
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Ce qui ne vient pas du Soleil »
      Quand je choisis la carte « Un barrage » de mon hypothèse
      Et je choisis la raison « L'eau vient de la pluie, pas du Soleil »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un barrage. Ce qui se passe : L'uranium. »
      Et la règle rappelée sous la comparaison dit « Pour que la pluie tombe sur la montagne, le Soleil a dû évaporer l'eau de la mer. »

  Règle: Page « Ce qu'il faut retenir »

    Scénario: « Montre-moi le mélange du monde » ramène les barres de 2024, sans flou
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Ce qu'il faut retenir »
      Alors je lis « Qui fait l'électricité ? » dans l'appli
      Quand je touche le bouton « Montre-moi le mélange du monde » de la page de gauche
      Alors je lis « Le monde en 2024 » dans l'appli
      Et rien n'est flouté ni grisé dans l'appli de l'énergie
      Quand je touche la barre « ⚫ charbon » du graphique
      Alors la zone de lecture du graphique dit « 👉 ⚫ charbon : 165,1 exajoules en 2024, soit 28 % du total. »
      Et la page de gauche renvoie vers le livre « La machine à énergie » par le lien « La machine à énergie »
