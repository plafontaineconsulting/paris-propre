
"""Find the Convention–Vaugirard showpiece block in the prepared OSM extract."""

import json
from collections import defaultdict
from math import atan2, hypot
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


def segment_distance(p, a, b):
    dx, dy = b["x"] - a["x"], b["y"] - a["y"]
    strength = dx * dx + dy * dy
    t = max(0, min(1, ((p["x"] - a["x"]) * dx + (p["y"] - a["y"]) * dy) / strength)) if strength else 0
    return hypot(p["x"] - a["x"] - t * dx, p["y"] - a["y"] - t * dy)


def decorate_corner(data, junction, main_buildings):
    nodes = data["nodes"]
    origin = nodes[junction]
    roads = (
        edge for edge in data["edges"]
        if edge["name"] in {"Rue de la Convention", "Rue de Vaugirard"}
    )
    nearby = [
        e for e in roads
        if segment_distance(origin, nodes[e["a"]], nodes[e["b"]]) < 88
    ]
    edges = [[e["a"], e["b"], e["major"]] for e in nearby]
    arms = [e for e in nearby if junction in (e["a"], e["b"])]
    crossings = []
    for edge in arms:
        p = nodes[edge["b"] if edge["a"] == junction else edge["a"]]
        span = hypot(p["x"] - origin["x"], p["y"] - origin["y"])
        if span < 5:
            continue
        dx, dy = (p["x"] - origin["x"]) / span, (p["y"] - origin["y"]) / span
        if any(c["dx"] * dx + c["dy"] * dy > .9 for c in crossings):
            continue
        crossings.append({
            "x": round(origin["x"] + dx * 9.5, 2), "y": round(origin["y"] + dy * 9.5, 2),
            "dx": round(dx, 4), "dy": round(dy, 4), "width": 9 if edge["major"] else 6,
        })

    # These are fictional trees, placed on free pavement rather than in traffic lanes or houses.
    footprints = [b["p"] for b in data["buildings"] if any(hypot(p["x"] - origin["x"], p["y"] - origin["y"]) < 106 for p in b["p"])]
    tree_candidates = []
    for e in nearby:
        a, b = nodes[e["a"]], nodes[e["b"]]
        span = hypot(b["x"] - a["x"], b["y"] - a["y"])
        dx, dy = ((b["x"] - a["x"]) / span, (b["y"] - a["y"]) / span) if span else (0, 0)
        for offset in range(7, round(span - 4), 11):
            for side in (-1, 1):
                curb = (9.3 if e["major"] else 6.4) * side
                p = {"x": round(a["x"] + dx * offset - dy * curb, 2),
                     "y": round(a["y"] + dy * offset + dx * curb, 2)}
                distance = hypot(p["x"] - origin["x"], p["y"] - origin["y"])
                if not 14 < distance < 82:
                    continue
                if any(segment_distance(p, nodes[f["a"]], nodes[f["b"]]) < (7.4 if f["major"] else 4.8)
                       for f in data["edges"]):
                    continue
                if any(contains(ring, p) or any(segment_distance(p, u, v) < 1.7
                       for u, v in zip(ring, ring[1:] + ring[:1])) for ring in footprints):
                    continue
                tree_candidates.append((distance, p))
    trees = []
    for _, point in sorted(tree_candidates, key=lambda item: item[0]):
        if any(hypot(point["x"] - p["x"], point["y"] - p["y"]) < 10 for p in trees):
            continue
        trees.append(point)
        if len(trees) == 12:
            break
    faced = set(main_buildings)
    frontages = []
    for i, building in enumerate(data["buildings"]):
        if i in faced or building["h"] < 14:
            continue
        ring = building["p"]
        center = mean(ring)
        distance = hypot(center["x"] - origin["x"], center["y"] - origin["y"])
        area = abs(sum(a["x"] * b["y"] - a["y"] * b["x"] for a, b in zip(ring, ring[1:] + ring[:1]))) / 2
        if distance < 56 and area >= 30:
            frontages.append((distance, i))
    frontages.sort()
    return {"junction": origin, "streets": edges, "crossings": crossings, "trees": trees,
            "frontages": [i for _, i in frontages[:6]]}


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
                    "corner": decorate_corner(data, next(i for i in face if i in junctions), buildings),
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
