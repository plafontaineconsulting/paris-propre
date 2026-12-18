"""Prepare the local Convention map from an OpenStreetMap API XML extract."""

import argparse
import json
import math
import xml.etree.ElementTree as ET
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BBOX = (2.2895, 48.8348, 2.3015, 48.8410)
CENTER = (2.2955, 48.8378)
SOURCE = "https://api.openstreetmap.org/api/0.6/map?bbox=" + ",".join(map(str, BBOX))
MAIN = {"primary", "secondary", "tertiary"}
ROADS = MAIN | {name + "_link" for name in MAIN} | {
    "unclassified", "residential", "living_street"
}


def project(lon, lat):
    return {
        "x": round((lon - CENTER[0]) * 111320 * math.cos(math.radians(CENTER[1])), 2),
        "y": round((CENTER[1] - lat) * 111320, 2),
    }


def inside(point):
    lon, lat = point
    west, south, east, north = BBOX
    return west <= lon <= east and south <= lat <= north


def height(tags, osm_id):
    for key, factor in (("height", 1), ("building:levels", 3.1)):
        try:
            value = float(tags.get(key, "").removesuffix(" m")) * factor
        except ValueError:
            continue
        if math.isfinite(value) and value > 0:
            return round(max(5, min(65, value)), 1)
    return 19 + osm_id % 9


def prepare(source, date, *, include_refs=False):
    root = ET.parse(source).getroot()
    bounds = root.find("bounds")
    if root.tag != "osm" or bounds is None or tuple(
        float(bounds.attrib[key]) for key in ("minlon", "minlat", "maxlon", "maxlat")
    ) != BBOX:
        raise ValueError("L’extrait OSM doit correspondre au secteur Convention.")
    coordinates = {
        node.attrib["id"]: (float(node.attrib["lon"]), float(node.attrib["lat"]))
        for node in root.findall("node")
    }
    positions = {}
    nodes, edges, buildings = [], [], []

    def index(ref):
        if ref not in positions:
            positions[ref] = len(nodes)
            nodes.append(project(*coordinates[ref]))
        return positions[ref]

    for way in root.findall("way"):
        osm_id = int(way.attrib["id"])
        tags = {tag.attrib["k"]: tag.attrib["v"] for tag in way.findall("tag")}
        refs = [node.attrib["ref"] for node in way.findall("nd")]
        highway = tags.get("highway")
        access = next((tags[key] for key in ("hgv", "motor_vehicle", "vehicle", "access")
                       if key in tags), None)
        if highway in ROADS and access not in {"no", "private", "customers", "permit"}:
            direction = tags.get("oneway:hgv", tags.get("oneway"))
            one_way = direction in {"yes", "1", "true", "-1"} or (
                direction is None and tags.get("junction") == "roundabout"
            )
            for a, b in zip(refs, refs[1:]):
                if a == b or a not in coordinates or b not in coordinates:
                    continue
                if not inside(coordinates[a]) or not inside(coordinates[b]):
                    continue
                if direction == "-1":
                    a, b = b, a
                edges.append({"a": index(a), "b": index(b),
                              "name": tags.get("name", ""), "major": highway in MAIN,
                              "one": one_way, "osm": osm_id})
        if (tags.get("building") not in {None, "no"} and len(refs) >= 4
                and refs[0] == refs[-1] and all(ref in coordinates for ref in refs)
                and any(inside(coordinates[ref]) for ref in refs)):
            buildings.append({"p": [project(*coordinates[ref]) for ref in refs[:-1]],
                              "h": height(tags, osm_id), "c": osm_id % 3})

    if len(edges) < 10 or not buildings or not any(e["name"] == "Rue de la Convention" for e in edges):
        raise ValueError("Données de Convention insuffisantes.")
    result = {"id": "convention-" + date, "source": SOURCE, "retrieved": date,
              "license": "ODbL-1.0", "nodes": nodes, "edges": edges, "buildings": buildings}
    if include_refs:
        result["nodeRefs"] = list(positions)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("extract", type=Path)
    parser.add_argument("date", help="Date de téléchargement, AAAA-MM-JJ")
    args = parser.parse_args()
    data = prepare(args.extract, args.date)
    output = ROOT / "data" / "convention.js"
    output.parent.mkdir(exist_ok=True)
    output.write_text("window.CONVENTION_MAP = " + json.dumps(
        data, ensure_ascii=False, separators=(",", ":")
    ) + ";\n", encoding="utf-8")
    print(*(f"{len(data[key])} {key}" for key in ("nodes", "edges", "buildings")))
