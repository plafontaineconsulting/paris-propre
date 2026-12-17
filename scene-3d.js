
'use strict';

const $ = id => document.getElementById(id);
const canvas = $('city');
const {colors, length, clamp, quad, road, extrude, createRenderer,
  cameraPose, projectPoint, resizeCanvas, orbitControls, defaultCamera} = window.City3D;
const camera = {...defaultCamera};

function explore(start, graph) {
  const previous = new Map([[start, null]]);
  for (const node of previous.keys()) {
    for (const next of graph.get(node) || []) {
      if (!previous.has(next)) previous.set(next, node);
    }
  }
  return previous;
}
function trace(previous, end) {
  const path = [];
  for (let node=end; node!==null; node=previous.get(node)) path.push(node);
  return path.reverse();
}

function buildDistrict(data) {
  const convention = data.edges.filter(e => e.name === 'Rue de la Convention');
  const vaugirard = data.edges.filter(e => e.name === 'Rue de Vaugirard');
  const crossings = new Set(vaugirard.flatMap(e => [e.a,e.b]));
  const junction = convention.flatMap(e => [e.a,e.b]).find(id => crossings.has(id));
  if (junction === undefined) throw Error('Carrefour indisponible.');
  const center = data.nodes[junction];
  const localPoint = p => ({x:p.x-center.x, y:p.y-center.y});
  const nodes = data.nodes.map(localPoint);
  const radius = p => Math.hypot(p.x,p.y);
  const edges = data.edges.filter(e => Math.max(radius(nodes[e.a]),radius(nodes[e.b])) < 210);
  const outgoing = new Map(), incoming = new Map();
  function connect(a,b) {
    if (!outgoing.has(a)) outgoing.set(a,[]);
    if (!incoming.has(b)) incoming.set(b,[]);
    outgoing.get(a).push(b);
    incoming.get(b).push(a);
  }
  for (const e of edges) {
    connect(e.a,e.b);
    if (!e.one) connect(e.b,e.a);
  }
  const outward = explore(junction, outgoing), inward = explore(junction, incoming);
  const turnaround = [...outward.keys()].filter(id => inward.has(id) && radius(nodes[id]) < 115)
    .sort((a,b) => radius(nodes[b])-radius(nodes[a]))[0];
  const routeNodes = [...trace(outward, turnaround), ...trace(inward, turnaround).reverse().slice(1)];
  const route = [];
  let distance = 0;
  for (let i=1; i<routeNodes.length; i++) {
    const a=nodes[routeNodes[i-1]], b=nodes[routeNodes[i]], span=length(a,b);
    if (span < .01) continue;
    route.push({a,b,span,start:distance});
    distance += span;
  }
  if (!route.length) throw Error('Tournée indisponible.');

  const mesh = [];
  quad(mesh, [-250,-.08,-250], [250,-.08,-250], [250,-.08,250], [-250,-.08,250], colors.ground);
  for (const edge of edges) {
    const a=nodes[edge.a], b=nodes[edge.b];
    road(mesh,a,b,edge.major?20:13,0,colors.sidewalk);
    road(mesh,a,b,edge.major?15:9,.025,edge.major?colors.main:colors.local);
  }
  for (const {a,b} of route) {
    road(mesh,a,b,4,.065,colors.routeBorder);
    road(mesh,a,b,2.4,.09,colors.route);
  }
  let buildingCount = 0;
  for (const building of data.buildings) {
    const polygon = building.p.map(localPoint);
    if (!polygon.some(p => radius(p)<200)) continue;
    if (extrude(mesh,polygon,building.h,colors.facades[building.c],colors.roofs[building.c])) buildingCount++;
  }
  function streetAnchor(street) {
    let candidate = null;
    for (const e of street) {
      const a=nodes[e.a], b=nodes[e.b], point={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
      const score = Math.abs(radius(point)-67) - .12*length(a,b);
      if (!candidate || score<candidate.score) candidate={point,score};
    }
    return candidate.point;
  }
  return {mesh:new Float32Array(mesh), nodes, route, distance, buildingCount,
    labels:[[$('convention'),streetAnchor(convention)],[$('vaugirard'),streetAnchor(vaugirard)]]};
}

function placeLabel(label,p,h,pose,width,height) {
  const {x,y,visible}=projectPoint(p,h,pose,width,height);
  label.style.visibility=visible?'visible':'hidden';
  if (visible) label.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
}

let request=0, gl, district, render, last=0, progress=0, paused=false, sample=null;
function frame(now) {
  const delta=last ? clamp((now-last)/1000,0,.1) : 0;
  last=now;
  if (!paused) progress=(progress+delta*14)%district.distance;
  const leg=district.route.find(segment => progress<segment.start+segment.span) || district.route[0];
  const portion=(progress-leg.start)/leg.span;
  const vehicle={x:leg.a.x+(leg.b.x-leg.a.x)*portion,y:leg.a.y+(leg.b.y-leg.a.y)*portion,
    angle:Math.atan2(leg.b.y-leg.a.y,leg.b.x-leg.a.x)};
  const size=resizeCanvas(canvas,gl);
  if (size) {
    const {width,height}=size;
    const pose=cameraPose(camera,width,height);
    render(pose,[vehicle]);
    for (const [label,p] of district.labels) placeLabel(label,p,.1,pose,width,height);
    placeLabel($('truck'),vehicle,9,pose,width,height);
  }
  if (sample) {
    if (sample.start===null) sample.start=now;
    else if (now-sample.start>=5000) {
      const fps=Math.round(sample.frames*1000/(now-sample.start));
      $('status').textContent=fps+' images/s en moyenne sur 5 s · '+district.buildingCount+' bâtiments';
      $('measure').disabled=false;
      sample=null;
    } else sample.frames++;
  }
  request=requestAnimationFrame(frame);
}

function stopSample(message) {
  sample=null;
  $('measure').disabled=false;
  $('status').textContent=message;
}
function fail(message) {
  cancelAnimationFrame(request);
  $('scene').classList.add('failed');
  $('status').textContent=message+' Le lien Paris Propre ! ramène au jeu.';
  for (const button of document.querySelectorAll('button')) button.disabled=true;
}
function start() {
  try {
    district ??= buildDistrict(window.CONVENTION_MAP);
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
    if (!gl) return fail('La 3D est indisponible dans ce navigateur.');
    render=createRenderer(gl,district.mesh);
    $('scene').classList.remove('failed');
    for (const button of document.querySelectorAll('button')) button.disabled=false;
    $('status').textContent='';
    last=0;
    request=requestAnimationFrame(frame);
  } catch (error) {
    console.error(error);
    fail('La scène 3D ne peut pas s’ouvrir.');
  }
}
canvas.addEventListener('webglcontextlost',event => {
  event.preventDefault();
  stopSample('');
  fail('Le navigateur a interrompu la 3D.');
});
canvas.addEventListener('webglcontextrestored',start);
document.addEventListener('visibilitychange',() => {
  cancelAnimationFrame(request);
  last=0;
  if (document.hidden && sample) stopSample('Mesure interrompue. Relance-la quand la scène est visible.');
  if (!document.hidden && render && !gl.isContextLost()) request=requestAnimationFrame(frame);
});

const setDistance=orbitControls(canvas,camera);
$('near').onclick=() => setDistance(camera.distance*.8);
$('far').onclick=() => setDistance(camera.distance/.8);
$('reset').onclick=() => Object.assign(camera,defaultCamera);
$('pause').onclick=() => {
  paused=!paused;
  $('pause').setAttribute('aria-pressed',String(paused));
  $('pause').textContent=paused?'Relancer le camion':'Pause camion';
};
$('measure').onclick=() => {
  sample={start:null,frames:0};
  $('measure').disabled=true;
  $('status').textContent='Mesure en cours… Déplace la vue pendant 5 secondes.';
};

start();
