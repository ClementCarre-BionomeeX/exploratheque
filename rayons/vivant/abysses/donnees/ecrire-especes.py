# Écrit especes-abysses.json (les espèces de la planche) : chaque fait cite mot pour mot le wikitexte de brut/.
# Ensuite : python3 telecharger.py photos (ajoute les crédits des photos).
import json, re
def nettoyer(t): return re.sub(r'<ref[^>]*/>|<ref.*?</ref>', '', t, flags=re.S)
import os
B = os.path.dirname(os.path.abspath(__file__)) + '/'
d = json.load(open(B + 'brut/wikipedia-articles.json'))['articles']
def src(a): return f"Wikipédia (anglais), « {d[a]['titre']} », https://en.wikipedia.org/w/index.php?oldid={d[a]['revision']}"
def f(texte, a, citation): return {'texte': texte, 'source': src(a), 'citation': citation}

E = [
 dict(id='cachalot', nomFr='Cachalot', nomLatin='Physeter macrocephalus', groupe='mammifère', taille_m=16, profondeur_m={'min': 0, 'max': 2250}, poids_kg=45000,
      faits=[f('Les mâles adultes mesurent en moyenne 16 m et pèsent environ 45 tonnes.', 'Sperm whale', 'Mature males average {{convert|16|m|ft}} in length'),
             f('Il plonge jusqu\'à 2 250 m, et peut rester sous l\'eau jusqu\'à 120 minutes.', 'Sperm whale', '{{convert|2250|m|ft|0}}{{Excessive citations inline|date=June 2022}} for up to 120&nbsp;minutes'),
             f('Ses plongées habituelles : environ 400 m et 35 minutes. Il chasse notamment le calmar géant.', 'Sperm whale', 'More typical dives are around {{convert|400|m|ft|-1}} and 35&nbsp;minutes in duration'),
             f('Ses côtes souples laissent ses poumons s\'écraser sous la pression au lieu de casser.', 'Sperm whale', 'which allows the ribcage to collapse rather than snap under high pressure')],
      photo={'commons': 'Mother_and_baby_sperm_whale.jpg'}),
 dict(id='baleine-a-bec-de-cuvier', nomFr='Baleine à bec de Cuvier', nomLatin='Ziphius cavirostris', groupe='mammifère', taille_m=8, profondeur_m={'min': 0, 'max': 2992}, poids_kg=3100,
      faits=[f('C\'est le mammifère qui plonge le plus profond : 2 992 m, mesuré en 2014 au large de la Californie.', "Cuvier's beaked whale", 'In 2014, researchers recorded a dive of {{cvt|2,992|m}} off the coast of California'),
             f('Une plongée a duré 222 minutes : plus de 3 heures et demie sans respirer.', "Cuvier's beaked whale", 'durations of 222 minutes'),
             f('Elle mesure de 4,5 à 8 m et pèse de 1 800 à 3 100 kg.', "Cuvier's beaked whale", 'reaching lengths of about {{convert|4.5|–|8|m}} and weights of {{cvt|1,800|–|3,100|kg}}')],
      photo={'commons': 'Ziphius_carvirostris.jpg'}),
 dict(id='calmar-geant', nomFr='Calmar géant', nomLatin='Architeuthis dux', groupe='mollusque (céphalopode)', taille_m=12, profondeur_m={'min': 300, 'max': 1000}, poids_kg=None,
      faits=[f('On pense qu\'il vit entre 300 et 1 000 m environ, mais on ne le sait pas encore bien.', 'Giant squid', 'possibly {{convert|300|-|1000|m|abbr=on}}'),
             f('Longueur totale maximale estimée : 12 à 13 m pour les femelles, en comptant les deux longs tentacules.', 'Giant squid', 'Maximum total length, when measured relaxed \'\'post mortem\'\', is estimated at {{convert|12|m|abbr=on}} or {{convert|13|m|ft|abbr=on}} for females'),
             f('Les histoires de calmars de plus de 20 m sont des exagérations.', 'Giant squid', 'Reports of specimens reaching and even exceeding {{convert|20|m|abbr=on}} are widespread')],
      photo={'commons': 'Giant_squid_Ranheim.jpg'}),
 dict(id='calmar-vampire', nomFr='Calmar vampire', nomLatin='Vampyroteuthis infernalis', groupe='mollusque (céphalopode)', taille_m=0.3, profondeur_m={'min': 600, 'max': 900}, poids_kg=None,
      faits=[f('Il vit dans le noir, entre 600 et 900 m ou plus, là où l\'eau contient très peu d\'oxygène.', 'Vampire squid', 'depths from {{convert|600|to|900|m}} or more'),
             f('Malgré son nom, il ne boit pas de sang : il mange de la « neige marine ».', 'Vampire squid', 'it feeds on [[marine snow|detritus]], not [[Hematophagy|blood]]'),
             f('Son corps est gélatineux, noir velouté à rougeâtre. Ses yeux sont, par rapport à sa taille, les plus grands du règne animal.', 'Vampire squid', 'proportionately the largest in the animal kingdom')],
      photo={'commons': 'Vampyroteuthis_illustration.jpg'}),
 dict(id='baudroie-abyssale', nomFr='Baudroie abyssale (diable noir)', nomLatin='Melanocetus johnsonii', groupe='poisson', taille_m=0.153, profondeur_m={'min': 200, 'max': 1500}, poids_kg=None,
      faits=[f('Elle vit surtout entre 200 et 1 500 m de profondeur.', 'Melanocetus johnsonii', 'found most commonly at depths between {{Convert|200 and 1500|m|ft}}'),
             f('La femelle porte un leurre lumineux au bout d\'une « canne à pêche » sur la tête ; la lumière vient de bactéries qui vivent dedans.', 'Melanocetus johnsonii', 'Females use the bulbous esca as a bioluminescent lure to attract prey'),
             f('Les femelles atteignent 153 mm ; les mâles seulement 15,5 à 28 mm, et ils n\'ont pas de leurre.', 'Melanocetus johnsonii', 'Females have been found to grow up to 153&nbsp;mm, while males grow only between 15.5 and 28&nbsp;mm')],
      photo={'commons': 'Humpback_anglerfish.png'}),
 dict(id='grandgousier-pelican', nomFr='Grandgousier pélican', nomLatin='Eurypharynx pelecanoides', groupe='poisson', taille_m=0.75, profondeur_m={'min': 500, 'max': 3000}, poids_kg=None,
      faits=[f('Sa bouche est bien plus grande que son corps : il peut avaler un poisson plus grand que lui.', 'Pelican eel', 'which is much larger than its body'),
             f('Il mesure environ 0,75 m.', 'Pelican eel', 'They grow to about {{convert|0.75|m|ft|abbr=on}} in length'),
             f('Ses yeux sont minuscules (2,6 mm) : ils servent sans doute seulement à voir de faibles lueurs.', 'Pelican eel', 'measured to be {{cvt|2.6|mm}}'),
             f('Dans l\'Atlantique Nord, on le trouve de 500 à 3 000 m.', 'Pelican eel', '{{convert|500|to|3000|m|ft|abbr=on}}')],
      photo={'commons': 'Eurypharynx_pelecanoides.jpg'}),
 dict(id='poisson-a-tete-transparente', nomFr='Poisson à tête transparente', nomLatin='Macropinna microstoma', groupe='poisson', taille_m=0.15, profondeur_m={'min': 600, 'max': 800}, poids_kg=None,
      faits=[f('Il flotte presque immobile entre 600 et 800 m, les yeux tournés vers le haut pour voir la silhouette de ses proies.', 'Macropinna microstoma', 'at a depth around {{convert|600|to|800|m|ft|abbr=on}}'),
             f('Ses yeux verts sont à l\'abri sous un dôme transparent rempli de liquide, et peuvent tourner vers l\'avant.', 'Macropinna microstoma', 'transparent, fluid-filled shield on its head'),
             f('Il mesure environ 15 cm et a une toute petite bouche.', 'Macropinna microstoma', 'a small fish of about 15 cm, has a tiny mouth')],
      photo={'commons': 'Barreleye-fish_GoK.jpg'}),
 dict(id='poissons-lanternes', nomFr='Poissons-lanternes', nomLatin='Myctophidae (famille)', groupe='poisson', taille_m=0.15, profondeur_m={'min': 10, 'max': 1500}, poids_kg=None,
      faits=[f('Le jour, ils restent entre 300 et 1 500 m ; le soir, ils remontent entre 10 et 100 m pour manger.', 'Lanternfish', 'between {{convert|300|and|1500|m|ft|abbr=on}} deep'),
             f('Ils mesurent de 2 à 30 cm, la plupart moins de 15 cm.', 'Lanternfish', '{{convert|2|to|30|cm|in|abbr=on}} in length, with most being under {{convert|15|cm|in|abbr=on}}'),
             f('Les lumières de leur ventre cachent leur silhouette vue d\'en dessous (contre-illumination).', 'Lanternfish', 'Lanternfish use ventrolateral (belly) photophores as [[counterillumination]] to camouflage their silhouette when viewed from below'),
             f('Ils pourraient représenter jusqu\'à 65 % de la masse de tous les poissons des profondeurs.', 'Lanternfish', 'accounting for up to 65% of all deep-sea fish biomass')],
      photo={'commons': 'Myctophum_punctatum1.jpg'}),
 dict(id='dragon-a-machoire-libre', nomFr='Poisson-dragon à mâchoire libre', nomLatin='Malacosteus niger', groupe='poisson', taille_m=None, profondeur_m={'min': 500, 'max': 2500}, poids_kg=None,
      faits=[f('Il produit de la lumière rouge et bleue. Presque aucun autre animal des profondeurs ne voit le rouge : c\'est une lampe secrète.', 'Malacosteus niger', 'ability to produce both red and blue [[bioluminescence]]'),
             f('On le trouve de 500 à 2 500 m, surtout entre 700 et 1 500 m.', 'Malacosteus niger', 'vertical range from 500 meters to 2500 meters'),
             f('Sa mâchoire inférieure fait environ un quart de la longueur de son corps.', 'Malacosteus niger', 'the lower jaw being approximately one-quarter of the fishes length')],
      photo={'commons': 'Malacosteus_niger_(black).jpg'}),
 dict(id='meduse-atolla', nomFr='Méduse Atolla', nomLatin='Atolla wyvillei', groupe='cnidaire (méduse)', taille_m=0.174, profondeur_m={'min': 1000, 'max': 4000}, poids_kg=None,
      faits=[f('Attaquée, elle lance des éclairs bleus en cercles : on l\'appelle la « méduse alarme ».', 'Atolla wyvillei', 'it produces an array of blue light flashes'),
             f('Ces éclairs attireraient un prédateur plus gros, qui s\'intéresserait à l\'attaquant plutôt qu\'à elle.', 'Atolla wyvillei', 'to attract a bigger predator than the one that was currently attacking it'),
             f('On l\'a trouvée de 1 000 à 4 000 m. Son ombrelle mesure de 20 à 174 mm.', 'Atolla wyvillei', 'at a depth from {{cvt|1000|to|4000|m}}')],
      photo={'commons': 'Atolla_wyvillei_(Operation_Deep_Scope_2004).jpg'}),
 dict(id='pieuvre-dumbo', nomFr='Pieuvre Dumbo', nomLatin='Grimpoteuthis (genre)', groupe='mollusque (céphalopode)', taille_m=None, profondeur_m={'min': 1000, 'max': 7000}, poids_kg=None,
      faits=[f('Elle vit de 1 000 à 7 000 m de profondeur.', 'Grimpoteuthis', 'depths ranging from {{convert|1000|-|7000|m}}'),
             f('En 2020, on en a vu une à 6 957 m dans la fosse de Java.', 'Grimpoteuthis', '{{convert|6957|m}} deep in the [[Java Trench]]')],
      photo={'commons': 'Dumbo-hires_(cropped).jpg'}),
 dict(id='concombre-de-mer-nageur', nomFr='Concombre de mer nageur', nomLatin='Enypniastes eximia', groupe='échinoderme', taille_m=0.25, profondeur_m={'min': 3200, 'max': 3200}, poids_kg=None,
      faits=[f('Il mesure de 11 à 25 cm et peut nager en quittant le fond, jusqu\'à 1 000 m plus haut.', 'Enypniastes', 'journey as much as {{cvt|1000|m}} up into the water column'),
             f('Il a été photographié en train de briller à 3 200 m de profondeur.', 'Enypniastes', 'showing bioluminescence at a depth of 3,200 metres')],
      photo={'commons': 'Enypniastes_sp.jpg'}),
 dict(id='isopode-geant', nomFr='Isopode géant', nomLatin='Bathynomus giganteus', groupe='crustacé', taille_m=0.5, profondeur_m={'min': 310, 'max': 2140}, poids_kg=None,
      faits=[f('Cousin géant des cloportes, il vit sur le fond, de 310 à 2 140 m dans l\'Atlantique Ouest.', 'Bathynomus giganteus', 'depth of 310–2140 m in the West-Atlantic'),
             f('Il mesure en général de 19 à 36 cm ; le plus grand mesuré avec certitude faisait environ 50 cm.', 'Bathynomus giganteus', 'the largest confirmed was ca. 50 cm')],
      photo={'commons': 'Bathynomus_giganteus_NOAA.jpg'}),
 dict(id='crabe-yeti', nomFr='Crabe yéti', nomLatin='Kiwa hirsuta', groupe='crustacé', taille_m=0.15, profondeur_m={'min': 2200, 'max': 2200}, poids_kg=None,
      faits=[f('Découvert en 2005 sur des sources chaudes, à 2 200 m, au sud de l\'île de Pâques.', 'Kiwa hirsuta', 'at a depth of {{convert|2200|m}}, living on [[hydrothermal vent]]s'),
             f('Il mesure environ 15 cm et ses pattes sont couvertes de longs poils blonds.', 'Kiwa hirsuta', 'approximately {{convert|15|cm|abbr=on}} long')],
      photo={'commons': 'Yeti_crab.jpg'}),
 dict(id='escargot-a-pied-ecailleux', nomFr='Escargot à pied écailleux', nomLatin='Chrysomallon squamiferum', groupe='mollusque (gastéropode)', taille_m=0.0455, profondeur_m={'min': 2400, 'max': 2900}, poids_kg=None,
      faits=[f('Il vit seulement sur des sources chaudes de l\'océan Indien, entre 2 400 et 2 900 m environ.', 'Chrysomallon squamiferum', 'at depths of about {{convert|2400|–|2900|m|mi|abbr=on}}'),
             f('Sa coquille a une couche extérieure noire faite de sulfures de fer (fer + soufre).', 'Chrysomallon squamiferum', 'iron sulfide'),
             f('Sa coquille atteint au plus 45,5 mm de large.', 'Chrysomallon squamiferum', 'the maximum width of the shell reaches {{convert | 45.5 | mm}}')],
      photo={'commons': 'Chrysomallon_squamiferum_9.png'}),
 dict(id='ver-geant-des-sources', nomFr='Ver géant des sources chaudes', nomLatin='Riftia pachyptila', groupe='annélide (ver)', taille_m=3, profondeur_m={'min': 2630, 'max': 2630}, poids_kg=None,
      faits=[f('Adulte, il n\'a ni bouche ni tube digestif : des bactéries qui vivent dans son corps le nourrissent.', 'Riftia pachyptila', 'Adult \'\'Riftia\'\' worms lack a digestive system'),
             f('Il peut mesurer 3 m de long pour 4 cm de diamètre.', 'Riftia pachyptila', 'can reach a length of {{convert|3|m|ftin|abbr=on}}, and their bodies have a diameter of {{convert|4|cm|ftin|abbr=on}}'),
             f('L\'eau autour de lui est entre 2 et 30 °C, et riche en sulfure d\'hydrogène (un composé du soufre).', 'Riftia pachyptila', '{{convert|2-30|C|F||abbr=out}}'),
             f('Photographié à 2 630 m sur la dorsale du Pacifique Est.', 'Riftia pachyptila', '{{convert|2630|m|abbr=on}} depth')],
      photo={'commons': 'Campagne_HOT_-_Vers_géants_(Riftia_pachyptila)_(Ifremer_00530-64223_-_52381).jpg'}),
 dict(id='ver-de-pompei', nomFr='Ver de Pompéi', nomLatin='Alvinella pompejana', groupe='annélide (ver)', taille_m=0.13, profondeur_m={'min': 2500, 'max': 2500}, poids_kg=None,
      faits=[f('Il vit collé aux cheminées des sources chaudes, vers 2 500 m.', 'Pompeii worm', 'at a depth of around {{convert|2500|m|ft}}'),
             f('Sa queue est dans une eau qui peut atteindre 50 °C, sa tête dans une eau à 22 °C.', 'Pompeii worm', 'as high as {{convert|50|°C|abbr=on}}'),
             f('Au-dessus de 50 à 55 °C pendant plus de 2 heures, il meurt. On a longtemps cru qu\'il supportait 80 °C.', 'Pompeii worm', 'Temperatures between {{convert|50|and|55|C|F}} for more than 2 hours was fatal'),
             f('Son dos est couvert d\'une « toison » de bactéries qui peut faire 1 cm d\'épaisseur.', 'Pompeii worm', 'may be up to {{convert|1|cm|abbr=on}} thick')],
      photo={'commons': 'Alvinella_pompejana01.jpg'}),
 dict(id='osedax', nomFr='Ver mangeur d\'os', nomLatin='Osedax (genre)', groupe='annélide (ver)', taille_m=None, profondeur_m={'min': 2893, 'max': 2893}, poids_kg=None,
      faits=[f('Découvert en 2002 sur les os d\'une baleine grise, à 2 893 m dans le canyon de Monterey.', 'Osedax', '{{convert|2893|m|abbr=on}}'),
             f('Il n\'a ni bouche ni intestin : ses « racines » percent l\'os avec de l\'acide, et des bactéries digèrent pour lui.', 'Osedax', 'secrete acid (rather than rely on teeth) to bore into bone'),
             f('Les femelles sont plus de 20 000 fois plus grosses que les mâles, qui sont microscopiques.', 'Osedax', 'females being >20,000 times larger than males')],
      photo={'commons': 'Osedax_roseus.jpg'}),
 dict(id='poisson-limace-des-mariannes', nomFr='Poisson-limace des Mariannes', nomLatin='Pseudoliparis swirei', groupe='poisson', taille_m=0.288, profondeur_m={'min': 6198, 'max': 8076}, poids_kg=0.16,
      faits=[f('Il vit dans la fosse des Mariannes, de 6 198 à 8 076 m.', 'Pseudoliparis swirei', '{{convert|6198–8076|m|ft|abbr=on}}'),
             f('Il mesure jusqu\'à 28,8 cm et pèse 160 g. C\'est le grand chasseur de son coin de fosse.', 'Pseudoliparis swirei', '{{convert|28.8|cm|in|abbr=on}}'),
             f('Vers 8 000 à 8 500 m, la pression serait trop forte pour tout poisson.', 'Pseudoliparis swirei', '{{convert|8000-8500|m|ft|abbr=on}} appears to be around the theoretical maximum depth possible for fish')],
      photo={'commons': 'Pseudoliparis_swirei.png'}),
 dict(id='poisson-tripode', nomFr='Poisson tripode', nomLatin='Bathypterois grallator', groupe='poisson', taille_m=0.434, profondeur_m={'min': 878, 'max': 4720}, poids_kg=None,
      faits=[f('Il se tient sur le fond, perché sur trois longs rayons de nageoires, de 878 à 4 720 m.', 'Bathypterois grallator', '{{convert|878|to|4720|m|abbr=on}}'),
             f('Il voit très mal ; il attend, face au courant, que de petites proies arrivent.', 'Bathypterois grallator', 'has extremely poor eyesight'),
             f('Il atteint 43,4 cm.', 'Bathypterois grallator', '{{convert|43.4|cm|abbr=on}}')],
      photo={'commons': 'Campagne_BIOZAIRE_2_-_Poisson_trépied_ou_poisson_tripode_(Ifremer_00574-68561)_1.jpg'}),
 dict(id='poisson-ogre', nomFr='Poisson-ogre', nomLatin='Anoplogaster cornuta', groupe='poisson', taille_m=0.16, profondeur_m={'min': 200, 'max': 5000}, poids_kg=None,
      faits=[f('Malgré ses crocs, il ne dépasse pas 16 cm.', 'Anoplogaster', 'reaches a maximum length of just {{convert|16|cm|abbr=on}}'),
             f('On le trouve surtout entre 200 et 2 000 m, et jusqu\'à 5 000 m.', 'Anoplogaster', 'found as far as {{convert|5,000|m|ft|abbr=on}} down')],
      photo={'commons': 'Anoplogaster_cornuta_2012.jpg'}),
]
# vérifie que chaque citation est bien dans le texte brut
for e in E:
    for x in e['faits']:
        a = [k for k, v in d.items() if v['revision'] == int(x['source'].split('oldid=')[1])][0]
        assert x['citation'] in nettoyer(d[a]['wikitexte']), (e['id'], x['citation'])
# garde les crédits des photos déjà téléchargées (telecharger.py photos)
try:
    avant = {e['id']: e.get('photo') for e in json.load(open(B + 'especes-abysses.json'))}
except FileNotFoundError:
    avant = {}
for e in E:
    p = avant.get(e['id'])
    if p and e['photo'] and p.get('commons') == e['photo']['commons']: e['photo'] = p
json.dump(E, open(B + 'especes-abysses.json', 'w'), ensure_ascii=False, indent=1)
print(len(E), 'espèces')
