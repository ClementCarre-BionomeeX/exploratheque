#!/usr/bin/env python3
"""Vérifie chaque fait de faits-source.py (citation mot pour mot dans brut/, chaque valeur présente dans la citation)
et écrit faits.json, lu par les livres. usage : python3 construire.py"""
import json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from importlib.machinery import SourceFileLoader
F = SourceFileLoader('fs', os.path.join(ICI, 'faits-source.py')).load_module().F
norm = lambda t: re.sub(r'\s+', ' ', t).strip()
sortie, erreurs = {}, []
MOTS = {'two': 2, 'eight': 8, 'ninth': 9, 'tenth': 10, 'eighth': 8}  # nombres écrits en lettres dans les citations
for cle, v, src, cite in F:
    fichier = f'wikipedia-{src}.txt'
    t = open(os.path.join(ICI, 'brut', fichier)).read()
    entete = t.split('\n')
    if norm(cite) not in norm(t): erreurs.append(f'{cle} : citation absente de {fichier}')
    nombres = [float(x) for x in re.findall(r'\d+(?:\.\d+)?', cite.replace(',', ''))]
    for mot, k in MOTS.items():
        if re.search(rf'\b{mot}\b', cite, re.I): nombres.append(k)
    for x in (v if isinstance(v, list) else [] if v is None else [v]):
        if x not in nombres: erreurs.append(f'{cle} : {x} absent de la citation')
    titre = re.search(r'« (.*) »', entete[0]).group(1)
    langue = re.search(r'Wikipédia \((\w+)\)', entete[0]).group(1)
    sortie[cle] = {'v': v, 'src': fichier, 'cite': cite, 'url': entete[1].strip(), 'court': f'Wikipédia {langue} : {titre}'}
if erreurs: print('\n'.join(erreurs)); sys.exit(1)
json.dump(sortie, open(os.path.join(ICI, 'faits.json'), 'w'), ensure_ascii=False, indent=1)
print(len(sortie), 'faits vérifiés → faits.json')
