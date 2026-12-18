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

## Les 15ᵉ et 7ᵉ arrondissements

Les [limites d’arrondissements](https://opendata.paris.fr/explore/dataset/arrondissements/) et les [quartiers administratifs](https://opendata.paris.fr/explore/dataset/quartier_paris/) viennent de la Ville de Paris (Paris Data, ODbL 1.0). Les routes, les emprises, les parcs, les positions de végétation et des traversées et le fleuve proviennent des contributeurs OpenStreetMap (ODbL 1.0). Ces extraits ont été récupérés le 18 décembre 2026. Les deux bases dérivées sont livrées sous ODbL 1.0 dans [paris-network.js](paris-network.js) et [paris-buildings.js](paris-buildings.js).

Pour reconstruire la version à l’identique, utiliser les archives du 18 décembre 2026 pour les 25 tuiles et les deux relations de la Seine, ainsi que les extraits Convention et Georges-Brassens datés plus haut. La propriété `tiles` de `paris-network.js` énumère les rectangles dans l’ordre longitude ouest, latitude sud, longitude est, latitude nord. Écrire cette liste dans `tuiles/tiles.json`. Enregistrer chaque réponse XML de `https://api.openstreetmap.org/api/0.6/map?bbox=ouest,sud,est,nord` dans le dossier `tuiles` sous un nom distinct terminé par `.osm`. Enregistrer les réponses [2191006](https://api.openstreetmap.org/api/0.6/relation/2191006/full) et [3238606](https://api.openstreetmap.org/api/0.6/relation/3238606/full) dans `tuiles/seine-2191006.xml` et `tuiles/seine-3238606.xml`. L’extrémité des polygones du fleuve est découpée aux limites du décor.

Pour les limites, utiliser les réponses JSON de l’API Paris Data `/api/explore/v2.1/catalog/datasets/{identifiant}/records`. Pour `arrondissements`, filtrer sur `c_ar in (7,15)`, limite 20. Pour `quartier_paris`, filtrer sur `c_ar in (7,15)`, limite 20. Enregistrer les réponses avec leur enveloppe `results` dans `arrondissements.json` et `quartiers.json`. Puis lancer depuis la racine du projet.

    python scripts/prepare_paris_7_15.py tuiles quartiers.json arrondissements.json convention.osm brassens.osm 2026-12-18

Les fichiers distribués conservent l’état de la version. Les API publiques renvoient des données à jour. Une nouvelle compilation doit porter la date de ses extraits et vérifier l’intégrité des anciens indices.

La simulation filtre les grandes voies et les rues locales accessibles aux véhicules selon les tags disponibles et conserve les sens uniques. Les restrictions de virage, les conditions temporaires, les niveaux des ponts et tunnels et certains bâtiments cartographiés uniquement en multipolygone sont simplifiés ou absents. Les bacs, le dépôt, les détails architecturaux et les modèles des monuments sont des éléments de jeu. Les traversées sont dessinées à partir de positions cartographiées avec une largeur et une orientation déduites. Les hauteurs manquantes sont estimées. La tour Montparnasse et la façade de l’École militaire reprennent leurs principales caractéristiques extérieures documentées. [Ville de Paris](https://www.paris.fr/pages/a-chacun-sa-tour-montparnasse-33232), [OPPIC](https://www.oppic.fr/IMG/pdf/oppic_ra_23_bd-v6_def.pdf#page=48).
