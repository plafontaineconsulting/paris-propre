
'use strict';

window.createDrivingView = function createDrivingView({canvas, overlay, onAction, onLoss}) {
  const {colors,quad,road,extrude,createRenderer,cameraPose,projectPoint,resizeCanvas,orbitControls,length} = window.City3D;
  const camera = {yaw:.36, tilt:.92, distance:205};
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if (!gl) return null;

  const setDistance=orbitControls(canvas,camera);
  const markers=new Map();
  const street=document.createElement('span');
  street.className='drive-street';
  street.hidden=true;
  overlay.append(street);
  let currentMap=null, render=null, routeKey=null, streetEdges=[];

  canvas.addEventListener('webglcontextlost',event => {
    event.preventDefault();
    render=null;
    currentMap=null;
    routeKey=null;
    onLoss();
  });

  function useMap(map) {
    if (map===currentMap && render) return;
    if (gl.isContextLost()) throw Error('WebGL indisponible');
    const mesh=[];
    const extent=Math.max(500,...map.nodes.map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))+70));
    quad(mesh,[-extent,-.08,-extent],[extent,-.08,-extent],
      [extent,-.08,extent],[-extent,-.08,extent],colors.ground);
    for (const edge of map.edges) {
      const a=map.nodes[edge.a], b=map.nodes[edge.b];
      road(mesh,a,b,edge.major?20:13,0,colors.sidewalk);
      road(mesh,a,b,edge.major?15:9,.025,edge.major?colors.main:colors.local);
    }
    for (const b of map.buildings) {
      extrude(mesh,b.p,b.h,colors.facades[b.c],colors.roofs[b.c]);
    }
    if (render) render.destroy();
    render=createRenderer(gl,new Float32Array(mesh));
    currentMap=map;
    routeKey=null;
    streetEdges=map.edges.filter(edge=>edge.name).map(edge=>{
      const a=map.nodes[edge.a], b=map.nodes[edge.b];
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
    if (!point.visible) return;
    if (button.textContent!==text) button.textContent=text;
    if (button.getAttribute('aria-label')!==label) button.setAttribute('aria-label',label);
    if (kind==='truck') button.setAttribute('aria-pressed',String(active));
    button.style.backgroundColor=color;
    button.style.transform='translate3d('+(point.x+offset)+'px,'+point.y+'px,0) translate(-50%,-50%)';
  }

  function draw(map,game,selected) {
    useMap(map);
    const size=resizeCanvas(canvas,gl);
    if (!size) return;
    const {width,height}=size;
    const followed=game.trucks[selected];
    const pose=cameraPose(camera,width,height,followed);
    const key=followed.node+':'+followed.route.join(',');
    if (key!==routeKey) {
      const points=followed.route.length?[map.nodes[followed.node],...followed.route.map(id=>map.nodes[id])]:[];
      render.setRoute(points);
      routeKey=key;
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
      marker('truck',i,'Suivre le camion '+(i+1),String(i+1),point(truck,10),i===selected?'#166a58':'#405466',i===selected,offset);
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
    reset:()=>Object.assign(camera,{yaw:.36,tilt:.92,distance:205})
  };
};
