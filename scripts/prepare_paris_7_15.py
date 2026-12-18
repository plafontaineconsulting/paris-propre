"""Build the offline Paris 7e/15e extension from OSM XML tiles and Paris Data."""

import argparse
import heapq
import json
import math
import xml.etree.ElementTree as ET
from pathlib import Path

from prepare_brassens import build as build_brassens, inside_extension
from prepare_convention import ROOT, MAIN, ROADS, height, inside, prepare, project


LANDMARKS = [(2.29448,48.85837),(2.2983,48.8556),(2.3126,48.8550),(2.29503,48.87379),
             (2.32124,48.86563),(2.3125,48.86611),(2.33583,48.86075)]
NAMES = {25:"Saint-Thomas-d’Aquin",26:"Invalides",27:"École-Militaire",28:"Gros-Caillou",
         57:"Saint-Lambert",58:"Necker",59:"Grenelle",60:"Javel"}


def read_asset(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8-sig").split("=",1)[1].strip().rstrip(";"))


def rings_of(record):
    geometry = record["geom"]["geometry"]
    polygons = [geometry["coordinates"]] if geometry["type"] == "Polygon" else geometry["coordinates"]
    return [polygon[0] for polygon in polygons]


def contains(ring, lon, lat):
    hit=False
    for (x,y),(a,b) in zip(ring,ring[1:]+ring[:1]):
        if (y>lat)!=(b>lat) and lon<x+(a-x)*(lat-y)/(b-y):
            hit=not hit
    return hit


def centre(points):
    return tuple(sum(p[i] for p in points)/len(points) for i in (0,1))


def spatial_filter(src):
    lookup=[]
    for record in src["results"]:
        code=int(record["c_qu"])
        if code not in NAMES:
            continue
        rings=rings_of(record)
        coords=[p for ring in rings for p in ring]
        bound=(min(p[0] for p in coords),min(p[1] for p in coords),
               max(p[0] for p in coords),max(p[1] for p in coords))
        centre_record=record["geom_x_y"]
        data={"id":f"paris-{code}","name":NAMES[code],"district":int(record["c_ar"]),
              "center":project(centre_record["lon"],centre_record["lat"]),
              "bounds":[[project(*p) for p in ring] for ring in rings]}
        lookup.append((bound,rings,data))

    def sector(point):
        x,y=point
        for (left,bottom,right,top),rings,data in lookup:
            if left<=x<=right and bottom<=y<=top and any(contains(r,x,y) for r in rings):
                return data["id"]
        return None

    return [item[-1] for item in sorted(lookup,key=lambda item:(-item[-1]["district"],item[-1]["id"]))],sector


def close_to_landmark(point):
    x,y=point
    return any(abs(x-lon)<.004 and abs(y-lat)<.0026 for lon,lat in LANDMARKS)


def distances(nodes, edges, origin, reverse=False):
    graph=[[] for _ in nodes]
    for e in edges:
        a,b=e["a"],e["b"]
        if reverse:
            a,b=b,a
        p,q=nodes[a],nodes[b]
        distance=math.hypot(p["x"]-q["x"],p["y"]-q["y"])
        graph[a].append((b,distance))
        if not e["one"]:
            graph[b].append((a,distance))
    result={origin:0}
    queue=[(0,origin)]
    while queue:
        cost,a=heapq.heappop(queue)
        if result[a]!=cost:
            continue
        for b,dist in graph[a]:
            total=cost+dist
            if total<result.get(b,math.inf):
                result[b]=total
                heapq.heappush(queue,(total,b))
    return result


def join_rings(segments):
    pending=list(segments)
    while pending:
        ring=pending.pop()
        while ring[0]!=ring[-1]:
            for i,segment in enumerate(pending):
                if segment[0]==ring[-1] or segment[-1]==ring[-1]:
                    part=pending.pop(i)
                    if part[-1]==ring[-1]:
                        part=part[::-1]
                    ring+=part[1:]
                    break
            else:
                raise ValueError("Contour de la Seine incomplet.")
        yield ring[:-1]


def clip_ring(points):
    for axis,limit,keep_left in ((0,2.246,False),(0,2.345,True),(1,48.824,False),(1,48.877,True)):
        clipped=[]
        for a,b in zip(points,points[1:]+points[:1]):
            a_in=(a[axis]<=limit) if keep_left else (a[axis]>=limit)
            b_in=(b[axis]<=limit) if keep_left else (b[axis]>=limit)
            if a_in!=b_in:
                t=(limit-a[axis])/(b[axis]-a[axis])
                clipped.append(tuple(a[j]+t*(b[j]-a[j]) for j in (0,1)))
            if b_in:
                clipped.append(b)
        points=clipped
    return points


def seine(directory):
    sources=[]
    shapes=[]
    for path in sorted(directory.glob("seine-*.xml")):
        root=ET.parse(path).getroot()
        coords={node.get("id"):(float(node.get("lon")),float(node.get("lat"))) for node in root.findall("node")}
        ways={way.get("id"):[nd.get("ref") for nd in way.findall("nd")] for way in root.findall("way")}
        for relation in root.findall("relation"):
            sources.append("https://api.openstreetmap.org/api/0.6/relation/"+relation.get("id")+"/full")
            for role in ("outer","inner"):
                for ring in join_rings(ways[m.get("ref")] for m in relation.findall("member") if m.get("role")==role):
                    points=clip_ring([coords[ref] for ref in ring])
                    if len(points)>2:
                        shapes.append({"p":[project(*point) for point in points],"name":"La Seine",
                                       "water":True,"island":role=="inner"})
    shapes.sort(key=lambda item:item["island"])
    return shapes,sources


def build(tiles, quarters, districts, convention_raw, brassens_raw, date):
    base=read_asset("convention.js")
    prior=read_asset("brassens.js")
    verified=prepare(convention_raw,base["retrieved"],include_refs=True)
    prior_refs=build_brassens(verified,brassens_raw,prior["retrieved"],include_refs=True)
    if {k:v for k,v in verified.items() if k!="nodeRefs"}!=base or any(
        prior_refs[key]!=prior[key] for key in ("nodes","edges","buildings","parks")
    ):
        raise ValueError("Les extraits précédents ne reproduisent pas les cartes publiées.")
    nodes=base["nodes"]+prior["nodes"]
    initial=len(nodes)
    edges=base["edges"]+prior["edges"]
    previous_edges=len(edges)
    old_roads={frozenset((edge["a"],edge["b"])) for edge in edges}
    old_buildings={frozenset((p["x"],p["y"]) for p in b["p"]) for b in base["buildings"]+prior["buildings"]}
    lookup={ref:i for i,ref in enumerate(verified["nodeRefs"]+prior_refs["nodeRefs"])}
    coords={}
    mapped_trees=set()
    mapped_crossings=set()
    ways={}
    for path in sorted(tiles.glob("*.osm")):
        root=ET.parse(path).getroot()
        for node in root.findall("node"):
            ref=node.get("id")
            coords[ref]=(float(node.get("lon")),float(node.get("lat")))
            tags={tag.get("k"):tag.get("v") for tag in node.findall("tag")}
            if tags.get("natural")=="tree":
                mapped_trees.add(ref)
            if tags.get("highway")=="crossing" and tags.get("crossing") not in {"unmarked","no"} and tags.get("crossing:markings")!="no":
                mapped_crossings.add(ref)
        for way in root.findall("way"):
            oid=int(way.get("id"))
            if oid in ways:
                continue
            tags={tag.get("k"):tag.get("v") for tag in way.findall("tag")}
            if tags.get("highway") in ROADS or (tags.get("building") or tags.get("leisure")=="park" or
                tags.get("water")=="river" or tags.get("waterway")=="riverbank"):
                ways[oid]=([node.get("ref") for node in way.findall("nd")],tags)

    areas,sector_of=spatial_filter(quarters)
    buildings,parks,scenery=[],[],[]
    shared=set()

    def index(ref, area):
        if ref not in lookup:
            lookup[ref]=len(nodes)
            nodes.append({**project(*coords[ref]),"sector":area or "transit"})
        return lookup[ref]

    for osm,(refs,tags) in sorted(ways.items()):
        road=tags.get("highway")
        access=next((tags[key] for key in ("hgv","motor_vehicle","vehicle","access") if key in tags),None)
        if road in ROADS and access not in {"no","private","customers","permit"}:
            direction=tags.get("oneway:hgv",tags.get("oneway"))
            one_way=direction in {"yes","1","true","-1"} or (
                direction is None and tags.get("junction")=="roundabout")
            for a,b in zip(refs,refs[1:]):
                if a==b or a not in coords or b not in coords:
                    continue
                p,q=coords[a],coords[b]
                pa,pb=sector_of(p),sector_of(q)
                inside_city=bool(pa or pb or sector_of(centre([p,q])))
                if not inside_city and not (close_to_landmark(p) or close_to_landmark(q)):
                    continue
                previous_a,previous_b=lookup.get(a),lookup.get(b)
                if previous_a is not None and previous_b is not None and frozenset((previous_a,previous_b)) in old_roads:
                    continue
                first,second=index(a,pa),index(b,pb)
                if direction=="-1":
                    first,second=second,first
                entry={"a":first,"b":second,"one":one_way,"major":road in MAIN,"name":tags.get("name",""),"osm":osm}
                if inside_city:
                    edges.append(entry)
                    shared.update(i for i in (first,second) if i<initial)
                else:
                    scenery.append(entry)

        if len(refs)<4 or refs[0]!=refs[-1] or not all(ref in coords for ref in refs):
            continue
        shape=[coords[ref] for ref in refs[:-1]]
        middle=centre(shape)
        water=tags.get("water")=="river" or tags.get("waterway")=="riverbank"
        if not (sector_of(middle) or close_to_landmark(middle) or
                (water and any(sector_of(p) for p in shape))):
            continue
        points=[project(*point) for point in shape]
        if tags.get("building") not in (None,"no"):
            if frozenset((p["x"],p["y"]) for p in points) not in old_buildings:
                buildings.append({"p":points,"h":height(tags,osm),"c":osm%3})
        if (tags.get("leisure")=="park" and osm!=43324060) or water:
            parks.append({"p":points,"name":tags.get("name",""),"water":water})

    trees=[project(*coords[ref]) for ref in sorted(mapped_trees)
           if sector_of(coords[ref]) or close_to_landmark(coords[ref])]
    crossing_nodes={lookup[ref] for ref in mapped_crossings if ref in lookup}
    crossing_directions={}
    for e in (*edges,*scenery):
        a,b=e["a"],e["b"]
        p,q=nodes[a],nodes[b]
        dx,dy=q["x"]-p["x"],q["y"]-p["y"]
        span=math.hypot(dx,dy)
        for node in crossing_nodes.intersection((a,b)):
            if span>crossing_directions.get(node,(0,None))[0]:
                crossing_directions[node]=(span,{"x":nodes[node]["x"],"y":nodes[node]["y"],
                    "dx":round(dx/span,4),"dy":round(dy/span,4),"width":13 if e["major"] else 8})
    crossings=[crossing_directions[node][1] for node in sorted(crossing_directions)]
    river,river_sources=seine(tiles)
    if not river:
        raise ValueError("Extraits des relations de la Seine absents.")
    parks=[*river,*parks]
    district_boundaries=[{"number":record["c_ar"], "rings":[[project(*p) for p in ring] for ring in rings_of(record)]}
                         for record in districts["results"]]
    depot=438
    outward,inward=distances(nodes,edges,depot),distances(nodes,edges,depot,True)
    if len(shared)<20:
        raise ValueError("Les tuiles ne contiennent pas assez de raccords avec les rues existantes.")
    for area in areas:
        available=[i for i in range(initial,len(nodes)) if nodes[i].get("sector")==area["id"] and
                   outward.get(i,math.inf)+inward.get(i,math.inf)<9700]
        if len(available)<15:
            raise ValueError(f'Graphe incomplet pour {area["name"]}: {len(available)} nœuds joignables')
        center=area["center"]
        def distance(first,second):
            return math.hypot(first["x"]-second["x"],first["y"]-second["y"])
        picked=[min(available,key=lambda i:distance(nodes[i],center))]
        for _ in range(9):
            distances_from_sites=lambda i:min(distance(nodes[i],nodes[j]) for j in picked)
            picked.append(max((i for i in available if i not in picked),key=distances_from_sites))
        area.update(sites=picked,reachable=len(available),
                    maxTour=round(max(outward[i]+inward[i] for i in picked)))
    print("Réseau",len(nodes)-initial,len(edges)-previous_edges,len(buildings),"raccords",len(shared))
    for area in areas:
        print(area["name"],area["reachable"],area["maxTour"])
    return {"baseId":base["id"],"baseCount":initial,"retrieved":date,"license":"ODbL-1.0",
            "tiles":json.loads((tiles/"tiles.json").read_text()),"waterSources":river_sources,"areas":areas,"districts":district_boundaries,
            "nodes":nodes[initial:],"edges":edges[previous_edges:],"scenery":scenery,"parks":parks,"trees":trees,"crossings":crossings},buildings


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tiles",type=Path)
    parser.add_argument("quarters",type=Path)
    parser.add_argument("districts",type=Path)
    parser.add_argument("convention",type=Path)
    parser.add_argument("brassens",type=Path)
    parser.add_argument("date")
    options=parser.parse_args()
    network,buildings=build(options.tiles,json.loads(options.quarters.read_text(encoding="utf-8")),
        json.loads(options.districts.read_text(encoding="utf-8")),options.convention,options.brassens,options.date)
    for name,value in (("PARIS_NETWORK",network),("PARIS_BUILDINGS",buildings)):
        (ROOT/"data"/(name.lower().replace("_","-")+".js")).write_text(
            "window."+name+" = "+json.dumps(value,ensure_ascii=False,separators=(",",":"),allow_nan=False)+";\n",
            encoding="utf-8")
