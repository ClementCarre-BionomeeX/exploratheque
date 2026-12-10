## Planche Insectes

- **Oxygène au Carbonifère** : la mission disait « ~30-35 % » ; la source téléchargée (Wikipédia « Carboniferous ») donne « highs of 25–30% ». Choix appliqué : le livre *Pourquoi pas de scarabée géant ?* écrit 25 à 30 % et rappelle le débat (libellules géantes encore présentes au Permien).
- **« Combien de voitures »** : une voiture = la Renault Clio V la plus légère (1 042 kg, tableau de l'article fr). Choix appliqué : c'est dit sous le calcul ; une autre voiture changerait le nombre.
- **Lucane et la question des lamelles** : les sources disent « antennes en massue » sans trancher pour les lamelles. Choix appliqué : réponse `null` dans `cle.json` ; dans la clé du livre la question des mandibules vient avant celle des lamelles, et dans « Fabrique ta clé » l'appli refuse cette question pour le lucane en l'expliquant.
- **Hanneton adulte** : pas de longueur dans nos sources → absent de la frise des géants (pas de valeur de mémoire).
- **Expérience des lunettes 3D** : présentée « avec un adulte », sur une vraie cétoine posée sur une fleur, sans l'attraper ; dans l'appli, l'effet est seulement imité (photo assombrie), et c'est écrit.
- **Résumés d'articles (PubMed)** : pas sous licence libre ; `brut/` ne garde que la référence et les phrases citées. Si ce n'est pas assez, on peut ne garder que l'adresse.
- **Champ `brut` des faits dans `especes-insectes.json`** : chemin donné depuis `rayons/vivant/` (`insectes/donnees/brut/…`). À adapter si le `construire.py` de COMMUN attend autre chose.
- **Identifiants d'espèces** : repris de la liste de COMMUN quand ils existent (goliath, scarabee-hercule, lucane-cerf-volant, bousier = *Scarabaeus satyrus*, scarabee-bombardier = *Brachinus crepitans*, cetoine-doree, chrysina-gloriosa, hanneton, coccinelle, meganeura) ; nouveaux : titan, onthophage, chrysina-resplendens, rosalie-des-alpes, balanin-des-noisettes.
