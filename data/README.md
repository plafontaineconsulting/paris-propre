# Carte de Convention

Les coordonnées, emprises, noms et sens uniques proviennent d’OpenStreetMap, © les contributeurs d’OpenStreetMap. [Attribution et licence ODbL 1.0](https://www.openstreetmap.org/copyright).

L’extrait a été téléchargé le 17 décembre 2026 via [l’API OpenStreetMap](https://api.openstreetmap.org/api/0.6/map?bbox=2.2895,48.8348,2.3015,48.8410). Il couvre une zone d’environ 0,9 km sur 0,7 km. Le fichier [convention.js](convention.js) contient la base dérivée utilisée par le jeu, directement disponible sous ODbL 1.0.

Pour régénérer la carte depuis la racine du projet, enregistrer la réponse de l’API sous `convention.osm` puis lancer `python scripts/prepare_convention.py convention.osm AAAA-MM-JJ` avec la date réelle du téléchargement. L’API renvoie l’état de la carte au moment de la requête. Le fichier livré permet de conserver la version du jeu sans retélécharger de données.

Le script projette les coordonnées en mètres, conserve des segments entre les nœuds routiers à l’intérieur du secteur, filtre certaines interdictions d’accès et préserve le sens unique. Les bâtiments proviennent des contours fermés OSM et leurs hauteurs sont estimées lorsqu’elles sont absentes. Le prototype omet les bâtiments représentés uniquement par des relations, les restrictions de virage et les règles de circulation conditionnelles. Les poubelles, le dépôt et les tournées relèvent de la simulation.

## Îlot Convention–Vaugirard

`convention-block.js` délimite l’îlot bordé par les rues de la Convention, de Vaugirard, Dombasle et Olivier-de-Serres. Les limites et indices d’emprises proviennent du même extrait et restent sous ODbL 1.0. Pour régénérer cet index après la carte principale, lancer `python scripts/prepare_convention_block.py` à la racine du projet. Les formes des toits, les fenêtres et les corniches ajoutées relèvent de la direction artistique du jeu.

La vue rapprochée ajoute des façades stylisées sur six bâtiments voisins. Les arbres, le dessin des passages piétons, les vitrines et les stores sont des éléments de décor de jeu. Le script de l’îlot place ce décor par rapport aux vraies voies et aux emprises, sans changer le graphe routier. La v0.7.3 ajoute des lampadaires et des bornes sur des espaces dégagés, ainsi que des traitements de façades et de toits. Ces éléments constituent un décor stylisé. Le fichier contient les points de placement et les indices des emprises voisines à enrichir.

## Secteurs Convention et Lecourbe

La v0.7 réutilise la même base ODbL et le même réseau routier. Le secteur de jeu Lecourbe couvre le nord de l’extrait, autour de la rue du même nom. Sa limite de service à y < -115 mètres dans la projection locale est définie par le jeu. Les bacs y sont simulés sur des nœuds accessibles à l’aller et au retour depuis le dépôt commun. Aucun nouvel extrait cartographique n’est requis.

## Extension Georges-Brassens

L’extrait complémentaire a été téléchargé le 18 décembre 2026 via [l’API OpenStreetMap](https://api.openstreetmap.org/api/0.6/map?bbox=2.294,48.8275,2.313,48.8374). La zone jouable ajoutée est découpée hors navigateur dans les limites 2.294, 48.8294, 2.3052, 48.8374. La base dérivée [brassens.js](brassens.js) est disponible sous ODbL 1.0, © les contributeurs OpenStreetMap. Elle contient 344 nœuds, 376 segments, 763 emprises et le contour du parc. Le dépôt et les bacs restent des éléments de simulation.

Pour refaire la préparation, utiliser les deux extraits archivés, celui de Convention du 17 décembre 2026 et celui de Georges-Brassens daté ci-dessus, puis lancer la commande suivante depuis la racine du projet.

    python scripts/prepare_brassens.py convention.osm brassens.osm 2026-12-18

Le script vérifie que le premier extrait reproduit la base Convention publiée, puis ajoute les nouveaux indices et assemble huit raccords par les identifiants des nœuds OSM existants. L’API fournit des données à jour à chaque téléchargement. Pour rejouer avec ces dates, les deux bases dérivées sont livrées dans le jeu.
