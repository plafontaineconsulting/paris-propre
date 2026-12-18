"""Append the OSM streets of Georges-Brassens to the published Convention graph."""

import argparse
import json
import xml.etree.ElementTree as ET
from pathlib import Path

from prepare_convention import MAIN, ROADS, ROOT, height, inside, prepare, project


BOUNDS = (2.294, 48.8275, 2.313, 48.8374)
COVERAGE = (2.294, 48.8294, 2.3052, 48.8374)
SOURCE = "https://api.openstreetmap.org/api/0.6/map?bbox=" + ",".join(map(str, BOUNDS))


def inside_extension(position):
    lon, lat = position
    west, south, east, north = COVERAGE
    return west <= lon <= east and south <= lat <= north


def build(base, extract, date, *, include_refs=False):
    root = ET.parse(extract).getroot()
    bounds = root.find("bounds")
    if root.tag != "osm" or bounds is None or tuple(
        float(bounds.attrib[key]) for key in ("minlon", "minlat", "maxlon", "maxlat")
    ) != BOUNDS:
        raise ValueError("L’extrait OSM doit correspondre au secteur Georges-Brassens.")

    coords = {node.attrib["id"]: (float(node.attrib["lon"]), float(node.attrib["lat"]))
              for node in root.findall("node")}
    lookup = {ref: i for i, ref in enumerate(base["nodeRefs"])}
    base_count = len(lookup)
    base_roads = {frozenset((e["a"], e["b"])) for e in base["edges"]}
    new_nodes, new_edges, buildings, parks = [], [], [], []
    shared = set()

    def index(ref):
        if ref not in lookup:
            lookup[ref] = base_count + len(new_nodes)
            new_nodes.append({**project(*coords[ref]), "sector": "brassens"})
        return lookup[ref]

    for way in root.findall("way"):
        osm = int(way.attrib["id"])
        tags = {tag.attrib["k"]: tag.attrib["v"] for tag in way.findall("tag")}
        refs = [node.attrib["ref"] for node in way.findall("nd")]
        access = next((tags[key] for key in ("hgv", "motor_vehicle", "vehicle", "access")
                       if key in tags), None)
        highway = tags.get("highway")
        if highway in ROADS and access not in {"no", "private", "customers", "permit"}:
            direction = tags.get("oneway:hgv", tags.get("oneway"))
            one_way = direction in {"yes", "1", "true", "-1"} or (
                direction is None and tags.get("junction") == "roundabout"
            )
            for a, b in zip(refs, refs[1:]):
                if a == b or a not in coords or b not in coords:
                    continue
                if not inside_extension(coords[a]) or not inside_extension(coords[b]):
                    continue
                if inside(coords[a]) and inside(coords[b]):
                    continue
                if direction == "-1":
                    a, b = b, a
                first, second = index(a), index(b)
                if frozenset((first, second)) in base_roads:
                    continue
                for endpoint in (first, second):
                    if endpoint < base_count:
                        shared.add(endpoint)
                new_edges.append({"a": first, "b": second, "name": tags.get("name", ""),
                                  "major": highway in MAIN, "one": one_way, "osm": osm})

        if len(refs) < 4 or refs[0] != refs[-1] or not all(ref in coords for ref in refs):
            continue
        polygon = [coords[ref] for ref in refs[:-1]]
        if osm == 43324060 and tags.get("leisure") == "park":
            parks.append({"p": [project(*position) for position in polygon], "name": tags["name"]})
        if (tags.get("building") not in {None, "no"} and not any(inside(position) for position in polygon)
                and any(inside_extension(position) for position in polygon)):
            buildings.append({"p": [project(*position) for position in polygon],
                              "h": height(tags, osm), "c": osm % 3})

    if len(shared) < 3 or len(new_edges) < 50 or not parks:
        raise ValueError("Il manque des raccords OSM ou le contour du parc.")
    result = {"baseId": base["id"], "source": SOURCE, "retrieved": date, "license": "ODbL-1.0",
            "nodes": new_nodes, "edges": new_edges, "buildings": buildings, "parks": parks,
            "sharedNodes": len(shared)}
    if include_refs:
        result["nodeRefs"] = list(lookup)[base_count:]
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("convention", type=Path)
    parser.add_argument("brassens", type=Path)
    parser.add_argument("date", help="Date de téléchargement de Brassens, AAAA-MM-JJ")
    args = parser.parse_args()
    published = json.loads((ROOT / "data" / "convention.js").read_text(
        encoding="utf-8-sig").split("=", 1)[1].strip().rstrip(";"))
    base = prepare(args.convention, published["retrieved"], include_refs=True)
    if {key: value for key, value in base.items() if key != "nodeRefs"} != published:
        raise SystemExit("L’extrait Convention ne reproduit pas la base publiée.")
    data = build(base, args.brassens, args.date)
    (ROOT / "data" / "brassens.js").write_text("window.BRASSENS_MAP = " + json.dumps(
        data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + ";\n", encoding="utf-8")
    print(*(f"{len(data[key])} {key}" for key in ("nodes", "edges", "buildings", "parks")),
          f'{data["sharedNodes"]} raccords')
