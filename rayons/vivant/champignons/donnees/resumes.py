#!/usr/bin/env python3
"""Télécharge les résumés (abstracts) d'articles scientifiques via Europe PMC et les range dans brut/resumes.json.
usage : python3 resumes.py "requête Europe PMC" [...]   (sans argument : refait la liste ARTICLES)"""
import json, os, sys, time, urllib.parse, urllib.request, urllib.error, datetime

ICI = os.path.dirname(os.path.abspath(__file__))
FICHIER = os.path.join(ICI, 'brut', 'resumes.json')
# Requêtes utilisées (2026-12-10) : TITLE:"Aerial dispersal of pathogens on the global and continental scales",
# DOI:10.1186/s13021-019-0136-6, TITLE:"Trends of litter decomposition and soil organic matter stocks across forested swamp",
# TITLE:"litter decomposition" AND ABSTRACT:"half-life" (gardé : 10.1016/j.foreco.2020.118636). Seuls les résumés cités sont gardés.

def chercher(requete, n=5):
    url = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?' + urllib.parse.urlencode(
        {'query': requete, 'resultType': 'core', 'format': 'json', 'pageSize': n})
    for k in range(6):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return json.load(r)['resultList']['result']
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
            time.sleep(5 * (k + 1))
    raise RuntimeError(requete)

def main():
    gardes = json.load(open(FICHIER)) if os.path.exists(FICHIER) else {}
    for requete in sys.argv[1:]:
        for r in chercher(requete):
            cle = r.get('doi') or r.get('id')
            print('##', cle, r['title'], r.get('pubYear'))
            print((r.get('abstractText') or '')[:2500])
            print()
            if r.get('abstractText') and cle not in gardes:
                gardes[cle] = {'titre': r['title'], 'auteurs': r.get('authorString'), 'annee': r.get('pubYear'),
                               'revue': (r.get('journalInfo') or {}).get('journal', {}).get('title'),
                               'doi': r.get('doi'), 'resume': r['abstractText'], 'requete': requete,
                               'source': 'Europe PMC, https://www.ebi.ac.uk/europepmc/', 'telecharge_le': datetime.date.today().isoformat()}
    json.dump(gardes, open(FICHIER, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
