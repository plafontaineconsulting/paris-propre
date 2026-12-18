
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
    def free_pavement(point, clearance):
        return not any(
            contains(ring, point) or any(
                segment_distance(point, u, v) < clearance
                for u, v in zip(ring, ring[1:] + ring[:1])
            )
            for ring in footprints
        ) and not any(
            segment_distance(point, nodes[edge["a"]], nodes[edge["b"]]) < (7.4 if edge["major"] else 4.8)
            for edge in data["edges"]
        )

    curb_candidates = []
    for edge in nearby:
        a, b = nodes[edge["a"]], nodes[edge["b"]]
        span = hypot(b["x"] - a["x"], b["y"] - a["y"])
        if span < 11:
            continue
        dx, dy = (b["x"] - a["x"]) / span, (b["y"] - a["y"]) / span
        for offset in range(7, round(span - 4), 5):
            for side in (-1, 1):
                curb = (9.3 if edge["major"] else 6.4) * side
                point = {"x": round(a["x"] + dx * offset - dy * curb, 2),
                         "y": round(a["y"] + dy * offset + dx * curb, 2)}
                distance = hypot(point["x"] - origin["x"], point["y"] - origin["y"])
                if 11 < distance < 82 and free_pavement(point, 1.7):
                    curb_candidates.append((distance, point))

    def space_items(candidates, limit, spacing, avoid=(), clearance=4.2):
        items = []
        for _, point in sorted(candidates, key=lambda item: item[0]):
            if any(hypot(point["x"] - p["x"], point["y"] - p["y"]) < spacing for p in items):
                continue
            if any(hypot(point["x"] - p["x"], point["y"] - p["y"]) < clearance for p in avoid):
                continue
            items.append(point)
            if len(items) == limit:
                break
        return items

    trees = space_items([(distance, point) for distance, point in curb_candidates if distance > 14], 10, 10)
    lamps = space_items(curb_candidates, 9, 8, trees, clearance=3.8)
    bollards = []
    for crossing in crossings:
        x, y, dx, dy = (crossing[key] for key in ("x", "y", "dx", "dy"))
        for side in (-1, 1):
            curb = (crossing["width"] / 2 + 3.4) * side
            for offset in (-1.9, 1.9):
                point = {"x": round(x + dx * offset - dy * curb, 2),
                         "y": round(y + dy * offset + dx * curb, 2)}
                if free_pavement(point, .55) and all(
                    hypot(point["x"] - p["x"], point["y"] - p["y"]) > 1.5
                    for p in [*trees, *lamps, *bollards]
                ):
                    bollards.append(point)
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
    detailed = [i for _, i in frontages[:6]]
    faced.update(detailed)
    nearby_walls = []
    for i, building in enumerate(data["buildings"]):
        if i in faced or building["h"] < 11:
            continue
        ring = building["p"]
        center = mean(ring)
        distance = hypot(center["x"] - origin["x"], center["y"] - origin["y"])
        if distance >= 124:
            continue
        street_gap = min(segment_distance(p, nodes[e["a"]], nodes[e["b"]]) for p in ring for e in nearby)
        if street_gap < 19:
            nearby_walls.append((distance, i))
    nearby_walls.sort()
    return {"junction": origin, "streets": edges, "crossings": crossings, "trees": trees,
            "lamps": lamps, "bollards": bollards, "frontages": detailed,
            "streetWalls": [i for _, i in nearby_walls[:16]]}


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
