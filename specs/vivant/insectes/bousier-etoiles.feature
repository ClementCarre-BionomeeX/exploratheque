# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Le bousier et la Voie lactée » (livre « vivant/bousier-etoiles »).
# Code : rayons/vivant/livres/bousier-etoiles.js (le jeu « roule ta boule tout droit », la simulation des 12 bousiers par ciel),
#        rayons/vivant/insectes/hypotheses-ins.js (un « Montre-moi » qui montrerait la réponse attend le verrou).

@navigateur
Fonctionnalité: Le bousier et la Voie lactée : rouler droit grâce au ciel
  Le bousier roule sa boule en ligne droite en gardant un repère du ciel : le soleil, la lune… ou la Voie lactée.

  Règle: Le jeu : garder le repère du ciel au même endroit

    Scénario: Le jour, le repère est le soleil
      Étant donné le livre du vivant « Le bousier et la Voie lactée » ouvert à la page « Le jour : le soleil »
      Alors je lis dans l'appli du livre : « Roule ta boule tout droit : soleil »
      Et je lis dans l'appli du livre : « Vu d'en haut : caché pendant la course (le bousier ne le voit pas non plus !) »
      Et dans l'appli, le bouton « tourner ▶ » est utilisable
      Et chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence (au moins 1 photo)

  Règle: Hypothèse d'abord, l'expérience des chercheurs ensuite

    Scénario: Sous les nuages, le bousier se perd
      Étant donné le livre du vivant « Le bousier et la Voie lactée » ouvert à la page « Une nuit sans lune »
      Quand je choisis la carte « Il roule droit quand même » de mon hypothèse
      Et je choisis la raison « Il connaît le chemin par cœur »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Il roule droit quand même. Ce qu'ont vu les chercheurs : Il tourne et se perd. »
      Et la règle rappelée après mon hypothèse est « Il ne suit pas un chemin connu : il part dans une direction au hasard, et doit la garder. »
      Et je lis dans la page de gauche du livre : « Sous un ciel étoilé, les bousiers roulaient droit ; sous un ciel couvert de nuages, ils n'y arrivaient plus [PubMed 23352694]. »

    Scénario: Je peux essayer moi-même sous la Voie lactée seule, avant même mon hypothèse
      Étant donné le livre du vivant « Le bousier et la Voie lactée » ouvert à la page « L'expérience du planétarium »
      Quand je touche le bouton de la page de gauche « Montre-moi la Voie lactée seule »
      Alors je lis dans l'appli du livre : « Roule ta boule tout droit : Voie lactée seule (planétarium) »
      Et la page de gauche du livre cache encore : « les bousiers roulaient aussi bien sous la Voie lactée seule »

    Scénario: La Voie lactée seule suffit
      Étant donné le livre du vivant « Le bousier et la Voie lactée » ouvert à la page « L'expérience du planétarium »
      Quand je choisis la carte « perdus, comme sous les nuages » de mon hypothèse
      Et je choisis la raison « Il leur faut toutes les étoiles »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qu'a montré l'expérience : aussi droit qu'avec tout le ciel. »
      Et la règle rappelée après mon hypothèse est « C'était une des possibilités ! L'expérience du planétarium sert justement à trancher. »
      Et je lis dans la page de gauche du livre : « les bousiers roulaient aussi bien sous la Voie lactée seule que sous le ciel étoilé complet »

  Règle: La simulation : 12 bousiers sous chaque ciel

    Scénario: Sous les nuages, la rectitude tombe à 50 %
      Étant donné le livre du vivant « Le bousier et la Voie lactée » ouvert à la page « 12 bousiers par ciel »
      Quand j'écris « 80 » comme hypothèse
      Et je choisis la raison « Les déviations à gauche et à droite se compensent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 80 %. Le résultat : 50 %. Il y a 30 % d'écart : le résultat est plus petit que ce que tu pensais. Sous les étoiles : 98 %. Sous la Voie lactée seule : 98 %. »
      Et la règle rappelée après mon hypothèse est « Elles ne se compensent pas : sans correction, elles s'accumulent, et le chemin se tord loin de sa direction de départ. »
      Et je lis dans l'appli du livre : « nuages rectitude moyenne : 50 % »
      Et je lis dans l'appli du livre : « Comment lire : chaque rond est le sol vu d'en haut ; chaque trait est le chemin d'un bousier parti du centre. »
