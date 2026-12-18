
'use strict';

window.createDrivingView = function createDrivingView({canvas, overlay, onAction, onLoss, hasTruckTeam=()=>true}) {
  const {buildCityGeometry,detailedConventionBuildings,conventionCorner,createRenderer,cameraPose,projectPoint,resizeCanvas,cameraControls,length,centreOf,spatialIndex} = window.City3D;
  const followCamera = {yaw:.36, tilt:.84, distance:178, maxDistance:480, panX:0, panY:0};
  const camera = {...followCamera};
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if (!gl) return null;

  let followedTruck=null, freeCenter=null, displayedCenter=null;
  const scene=canvas.closest('.scene');
  const setDistance=cameraControls(canvas,camera,()=>{
    if (followedTruck && !freeCenter) freeCenter={x:followedTruck.x,y:followedTruck.y};
  });
  function followTruck() {
    scene?.classList.remove('visiting-landmark');
    freeCenter=null;
    camera.panX=0;
    camera.panY=0;
  }
  const markers=new Map();
  const street=document.createElement('span');
  street.className='drive-street';
  street.hidden=true;
  overlay.append(street);
  let currentMap=null, sceneKey=null, indexedMap=null, richNearby=null, render=null, routeKey=null, previousJam=null, streetEdges=[];

  canvas.addEventListener('webglcontextlost',event => {
    event.preventDefault();
    render=null;
    currentMap=null;
    routeKey=null;
    previousJam=null;
    onLoss();
  });

  function useMap(map,includeExtension=false,center=null) {
    const city=map.paris && center;
    const stride=220;
    const tile=city?{x:Math.floor(center.x/stride),y:Math.floor(center.y/stride)}:null;
    const key=city?tile.x+':'+tile.y:includeExtension?'brassens':'convention';
    if (map===currentMap && render && (sceneKey===key ||
      (city && displayedCenter && length(center,displayedCenter)<150))) return;
    if (gl.isContextLost()) throw Error('WebGL indisponible');
    const nodes=map.nodes;
    const localBuildings=indexedMap===map && city?null:detailedConventionBuildings(map);
    let edges, buildings, parks, landmarks=[], streetscape=null;
    displayedCenter=null;
    let corner=conventionCorner(map);
    if (city) {
      if (indexedMap!==map) {
        richNearby=spatialIndex(localBuildings, b=>centreOf(b.p));
        indexedMap=map;
      }
      const focus={x:(tile.x+.5)*stride,y:(tile.y+.5)*stride};
      displayedCenter=focus;
      edges=map.roadsNear(focus,720);
      parks=map.parksNear(focus,950);
      landmarks=window.ParisLandmarks.catalog.filter(site=>length(site,focus)<910);
      const near=richNearby(focus,620).map(building=>{
        const position=centreOf(building.p);
        return {building,position,distance:length(position,focus)};
      }).filter(entry=>!landmarks.some(site=>length(entry.position,site)<site.radius));
      near.sort((a,b)=>a.distance-b.distance);
      const mainRoads=edges.filter(edge=>edge.name);
      buildings=near.map(({building,position,distance},index)=>{
        if (building.detailed || building.streetWall) return building;
        if (index<60 && distance<265) {
          let frontPoint=null, nearest=Infinity;
          for (const edge of mainRoads) {
            const a=nodes[edge.a], b=nodes[edge.b];
            const dx=b.x-a.x,dy=b.y-a.y;
            const relative=((position.x-a.x)*dx+(position.y-a.y)*dy)/(dx*dx+dy*dy);
            const t=Math.max(0,Math.min(1,relative));
            const point={x:a.x+dx*t,y:a.y+dy*t};
            const distance=length(position,point);
            if (distance<nearest) { nearest=distance; frontPoint=point; }
          }
          return {...building,detailed:true,frontPoint};
        }
        return index<210 && distance<430?{...building,streetWall:true}:building;
      });
      if (corner && length(corner.junction,focus)>750) corner=null;
      const decorations=(points,limit)=>points.filter(p=>!corner || length(p,corner.junction)>34)
        .sort((a,b)=>length(focus,a)-length(focus,b)).slice(0,limit);
      streetscape={trees:decorations(map.treesNear(focus,270),44),
        crossings:decorations(map.crossingsNear(focus,420),60)};
    } else {
      edges=map.edges.slice(0,(includeExtension?map.localEdgeCount:map.baseEdgeCount)??map.edges.length);
      buildings=localBuildings.slice(0,(includeExtension?map.localBuildingCount:map.baseBuildingCount)??localBuildings.length);
      parks=includeExtension?map.parks.slice(0,map.localParkCount??map.parks.length):[];
    }
    const extent=nodeExtent(map);
    const geometry=buildCityGeometry(nodes,edges,buildings,extent,corner,parks,landmarks,streetscape);
    if (city || corner) geometry.atmosphere=.3;
    if (render) render.setScene(geometry);
    else render=createRenderer(gl,geometry);
    currentMap=map;
    sceneKey=key;
    routeKey=null;
    previousJam=null;
    streetEdges=edges.filter(edge=>edge.name).map(edge=>{
      const a=nodes[edge.a], b=nodes[edge.b];
      return {a,b,name:edge.name,mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
    });
  }

  function nodeExtent(map) {
    return map.paris?9000:map.nodes.reduce((extent,p)=>Math.max(extent,Math.abs(p.x)+70,Math.abs(p.y)+70),500);
  }

  function marker(kind,id,label,text,point,color,active,offset=0) {
    const key=kind+id;
    let button=markers.get(key);
    if (!button) {
      button=document.createElement('button');
      button.type='button';
      button.className='drive-marker drive-'+kind;
      button.dataset.kind=kind;
      button.dataset.id=id;
      button.onclick=()=>onAction(kind,id);
      overlay.append(button);
      markers.set(key,button);
    }
    button.hidden=!point.visible;
    if (!point.visible) return button;
    if (button.textContent!==text) button.textContent=text;
    if (button.getAttribute('aria-label')!==label) button.setAttribute('aria-label',label);
    if (kind==='truck') button.setAttribute('aria-pressed',String(active));
    button.style.backgroundColor=color;
    button.style.transform='translate3d('+(point.x+offset)+'px,'+point.y+'px,0) translate(-50%,-50%)';
    return button;
  }

  function draw(map,game,selected) {
    const followed=game.trucks[selected];
    if (followed!==followedTruck) {
      followTruck();
      followedTruck=followed;
    }
    const aim=freeCenter||followed;
    const center=game.sectorService?.fullCity || freeCenter?
      {x:aim.x+camera.panX,y:aim.y+camera.panY}:null;
    const includeExtension=Boolean(game.sectorService?.brassensOpen || map.nodes[followed.node].sector==='brassens');
    useMap(map,includeExtension,center);
    const size=resizeCanvas(canvas,gl);
    if (!size) return;
    const {width,height}=size;
    const pose=cameraPose(camera,width,height,aim);
    const visiting=Boolean(freeCenter?.name);
    const key=visiting?'landmark':followed.node+':'+followed.route.join(',');
    if (key!==routeKey) {
      const points=!visiting && followed.route.length?[map.nodes[followed.node],...followed.route.map(id=>map.nodes[id])]:[];
      render.setRoute(points);
      routeKey=key;
    }
    const jam=visiting?null:game.jam;
    if (jam!==previousJam) {
      render.setTraffic(jam ? jam.segments.map(([a,b])=>[map.nodes[a],map.nodes[b]]) : []);
      previousJam=jam;
    }
    render(pose,visiting?[]:game.trucks.map(t=>({x:t.x,y:t.y,angle:t.heading})));
    if (visiting) {
      for (const pin of markers.values()) pin.hidden=true;
      street.hidden=false;
      if (street.textContent!==freeCenter.name) street.textContent=freeCenter.name;
      return;
    }

    const point=(p,h)=>projectPoint(p,h,pose,width,height);
    marker('depot',0,'Retour au dépôt','D',point(map.nodes[game.depot],.5),'#405f69',false);
    game.bins.forEach((bin,i)=>{
      const fill=Math.round(bin.amount);
      const color=bin.amount>80?'#a23c2c':bin.amount>45?'#9b5b13':'#226d56';
      marker('bin',i,'Collecte '+(i+1)+' · '+fill+' %',String(fill),point(map.nodes[bin.node],.5),color,false);
    });
    game.trucks.forEach((truck,i)=>{
      const same=game.trucks.filter(t=>t.x===truck.x && t.y===truck.y);
      const offset=(same.indexOf(truck)-(same.length-1)/2)*29;
      const tone=window.FleetBudget.marker(game,truck);
      const staffed=hasTruckTeam(game,truck);
      const note=staffed?'':' · Sans équipe';
      const pin=marker('truck',i,'Suivre le camion '+(i+1)+' · '+tone.name+note,String(i+1),point(truck,10),tone.color,i===selected,offset);
      pin.dataset.staffed=String(staffed);
    });
    for (const [key,button] of markers) {
      const id=Number(button.dataset.id);
      if ((button.dataset.kind==='truck' && id>=game.trucks.length) ||
          (button.dataset.kind==='bin' && id>=game.bins.length)) {
        button.remove();
        markers.delete(key);
      }
    }

    // Label the street ahead, or a nearby named street when the truck is idle.
    const next=followed.route[0];
    const a=map.nodes[followed.node], b=map.nodes[next];
    const roadAhead=b && streetEdges.find(e=>(e.a===a && e.b===b)||(e.a===b && e.b===a));
    let closest=Infinity, nearby=null;
    if (!roadAhead) {
      for (const e of streetEdges) {
        const d=length(followed,e.mid);
        if (d<closest) { closest=d; nearby=e; }
      }
    }
    const current=roadAhead || (closest<100?nearby:null);
    street.hidden=!current;
    if (current && street.textContent!==current.name) street.textContent=current.name;
  }

  return {
    useMap, draw,
    lookAt(site,truck) {
      followTruck();
      followedTruck=truck;
      freeCenter={...site,h:site.heightFocus??10};
      scene?.classList.add('visiting-landmark');
      Object.assign(camera,{distance:site.distance,maxDistance:650,yaw:site.angle+.38,tilt:site.tilt??.54});
    },
    zoom:factor=>setDistance(camera.distance*factor),
    rotate:()=>{camera.yaw+=Math.PI/4;},
    reset:()=>{followTruck();Object.assign(camera,followCamera);}
  };
};
