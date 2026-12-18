
'use strict';

window.createDrivingView = function createDrivingView({canvas, overlay, onAction, onLoss, hasTruckTeam=()=>true}) {
  const {buildCityGeometry,detailedConventionBuildings,conventionCorner,createRenderer,cameraPose,projectPoint,resizeCanvas,cameraControls,length} = window.City3D;
  const followCamera = {yaw:.36, tilt:.84, distance:178, panX:0, panY:0};
  const camera = {...followCamera};
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if (!gl) return null;

  let followedTruck=null, freeCenter=null;
  const setDistance=cameraControls(canvas,camera,()=>{
    if (followedTruck && !freeCenter) freeCenter={x:followedTruck.x,y:followedTruck.y};
  });
  function followTruck() {
    freeCenter=null;
    camera.panX=0;
    camera.panY=0;
  }
  const markers=new Map();
  const street=document.createElement('span');
  street.className='drive-street';
  street.hidden=true;
  overlay.append(street);
  let currentMap=null, expanded=false, render=null, routeKey=null, previousJam=null, streetEdges=[];

  canvas.addEventListener('webglcontextlost',event => {
    event.preventDefault();
    render=null;
    currentMap=null;
    routeKey=null;
    previousJam=null;
    onLoss();
  });

  function useMap(map,includeExtension=false) {
    if (map===currentMap && expanded===includeExtension && render) return;
    if (gl.isContextLost()) throw Error('WebGL indisponible');
    const nodes=includeExtension?map.nodes:map.nodes.slice(0,map.baseNodeCount??map.nodes.length);
    const edges=includeExtension?map.edges:map.edges.slice(0,map.baseEdgeCount??map.edges.length);
    const buildings=detailedConventionBuildings(map);
    const visibleBuildings=includeExtension?buildings:buildings.slice(0,map.baseBuildingCount??buildings.length);
    const extent=Math.max(500,...nodes.map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))+70));
    const corner=conventionCorner(map);
    const geometry=buildCityGeometry(nodes,edges,visibleBuildings,extent,corner,includeExtension?map.parks:[]);
    if (corner) geometry.atmosphere=.3;
    if (render) render.destroy();
    render=createRenderer(gl,geometry);
    currentMap=map;
    expanded=includeExtension;
    routeKey=null;
    previousJam=null;
    streetEdges=edges.filter(edge=>edge.name).map(edge=>{
      const a=nodes[edge.a], b=nodes[edge.b];
      return {a,b,name:edge.name,mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
    });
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
    const includeExtension=Boolean(game.sectorService?.brassensOpen || map.nodes[followed.node].sector==='brassens');
    useMap(map,includeExtension);
    const size=resizeCanvas(canvas,gl);
    if (!size) return;
    const {width,height}=size;
    if (followed!==followedTruck) {
      followTruck();
      followedTruck=followed;
    }
    const pose=cameraPose(camera,width,height,freeCenter||followed);
    const key=followed.node+':'+followed.route.join(',');
    if (key!==routeKey) {
      const points=followed.route.length?[map.nodes[followed.node],...followed.route.map(id=>map.nodes[id])]:[];
      render.setRoute(points);
      routeKey=key;
    }
    if (game.jam!==previousJam) {
      render.setTraffic(game.jam ? game.jam.segments.map(([a,b])=>[map.nodes[a],map.nodes[b]]) : []);
      previousJam=game.jam;
    }
    render(pose,game.trucks.map(t=>({x:t.x,y:t.y,angle:t.heading})));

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
    const current=roadAhead || nearby;
    street.hidden=!current;
    if (current && street.textContent!==current.name) street.textContent=current.name;
  }

  return {
    useMap, draw,
    zoom:factor=>setDistance(camera.distance*factor),
    rotate:()=>{camera.yaw+=Math.PI/4;},
    reset:()=>{followTruck();Object.assign(camera,followCamera);}
  };
};
