
"""Find the Convention–Vaugirard showpiece block in the prepared OSM extract."""

import json
from collections import defaultdict
from math import atan2
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ROADS = {
    "Rue de la Convention", "Rue de Vaugirard",
    "Rue Dombasle", "Rue Olivier de Serres",
}


def contains(ring, point):
    inside = False
    x, y = point["x"], point["y"]
    for a, b in zip(ring, ring[1:] + ring[:1]):
        if (a["y"] > y) != (b["y"] > y):
            crossing = a["x"] + (y - a["y"]) * (b["x"] - a["x"]) / (b["y"] - a["y"])
            if x < crossing:
                inside = not inside
    return inside


def mean(points):
    return {axis: round(sum(p[axis] for p in points) / len(points), 2) for axis in ("x", "y")}


def find_block(data):
    nodes = data["nodes"]
    neighbors = defaultdict(set)
    edge_names = defaultdict(set)
    intersections = defaultdict(set)
    for edge in data["edges"]:
        a, b, name = edge["a"], edge["b"], edge["name"]
        neighbors[a].add(b)
        neighbors[b].add(a)
        edge_names[tuple(sorted((a, b)))].add(name)
        intersections[name].update((a, b))
    junctions = intersections["Rue de la Convention"] & intersections["Rue de Vaugirard"]

    fan = {
        a: sorted(adjacent, key=lambda b: atan2(nodes[b]["y"] - nodes[a]["y"], nodes[b]["x"] - nodes[a]["x"]))
        for a, adjacent in neighbors.items()
    }
    walked = set()
    for a, adjacent in fan.items():
        for b in adjacent:
            first = (a, b)
            edge = first
            face = []
            while edge not in walked:
                walked.add(edge)
                origin, end = edge
                face.append(origin)
                around = fan[end]
                edge = end, around[(around.index(origin) - 1) % len(around)]
            if edge != first or len(face) != len(set(face)) or not junctions.intersection(face):
                continue
            names = set()
            for u, v in zip(face, face[1:] + face[:1]):
                names.update(edge_names[tuple(sorted((u, v)))])
            if names != ROADS:
                continue
            perimeter = [nodes[i] for i in face]
            buildings = [i for i, building in enumerate(data["buildings"]) if contains(perimeter, mean(building["p"]))]
            if buildings:
                return {
                    "mapId": data["id"], "roads": sorted(ROADS),
                    "focus": mean(perimeter), "perimeter": perimeter, "buildings": buildings,
                }
    raise ValueError("L’îlot Convention–Vaugirard n’a pas été trouvé dans cet extrait.")


if __name__ == "__main__":
    path = ROOT / "data" / "convention.js"
    data = json.loads(path.read_text(encoding="utf-8-sig").split("=", 1)[1].strip().rstrip(";"))
    block = find_block(data)
    output = path.with_name("convention-block.js")
    output.write_text("window.CONVENTION_BLOCK = " + json.dumps(
        block, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ) + ";\n", encoding="utf-8")
    print(output.name, len(block["buildings"]), "emprises, centre", block["focus"])
