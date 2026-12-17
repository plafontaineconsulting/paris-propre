# Carte de Convention

Les coordonnées, emprises, noms et sens uniques proviennent d’OpenStreetMap, © les contributeurs d’OpenStreetMap. [Attribution et licence ODbL 1.0](https://www.openstreetmap.org/copyright).

L’extrait a été téléchargé le 17 décembre 2026 via [l’API OpenStreetMap](https://api.openstreetmap.org/api/0.6/map?bbox=2.2895,48.8348,2.3015,48.8410). Il couvre une zone d’environ 0,9 km sur 0,7 km. Le fichier [convention.js](convention.js) contient la base dérivée utilisée par le jeu, directement disponible sous ODbL 1.0.

Pour régénérer la carte depuis la racine du projet, enregistrer la réponse de l’API sous `convention.osm` puis lancer `python scripts/prepare_convention.py convention.osm AAAA-MM-JJ` avec la date réelle du téléchargement. L’API renvoie l’état de la carte au moment de la requête. Le fichier livré permet de conserver la version du jeu sans retélécharger de données.

Le script projette les coordonnées en mètres, conserve des segments entre les nœuds routiers à l’intérieur du secteur, filtre certaines interdictions d’accès et préserve le sens unique. Les bâtiments proviennent des contours fermés OSM et leurs hauteurs sont estimées lorsqu’elles sont absentes. Le prototype omet les bâtiments représentés uniquement par des relations, les restrictions de virage et les règles de circulation conditionnelles. Les poubelles, le dépôt et les tournées relèvent de la simulation.
