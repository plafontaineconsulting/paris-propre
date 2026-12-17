
'use strict';

const $ = id => document.getElementById(id);
const canvas = $('city');
const colors = {
  ground: [0.83, 0.81, 0.73], sidewalk: [0.83, 0.79, 0.70],
  local: [0.96, 0.92, 0.82], main: [1, 0.95, 0.80],
  routeBorder: [1, 0.99, 0.94], route: [0.12, 0.56, 0.42],
  facades: [[0.88, 0.78, 0.63], [0.94, 0.84, 0.68], [0.84, 0.73, 0.62]],
  roofs: [[0.45, 0.54, 0.57], [0.55, 0.61, 0.61], [0.67, 0.47, 0.40]]
};
const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
const cross = (a,b,c) => (b.x-a.x)*(c.y-a.y) - (b.y-a.y)*(c.x-a.x);
const defaultCamera = {yaw: .36, tilt: .91, distance: 335};
const camera = {...defaultCamera};

function triangle(mesh, a, b, c, color) {
  mesh.push(...a, ...color, ...b, ...color, ...c, ...color);
}
function quad(mesh, a, b, c, d, color) {
  triangle(mesh, a, b, c, color);
  triangle(mesh, a, c, d, color);
}
function xyz(p, h) { return [p.x, h, p.y]; }

function roofTriangles(outline) {
  const ring = outline.filter((p, i) => length(p, outline[(i+1) % outline.length]) > .01);
  const area = ring.reduce((sum, p, i) => {
    const next = ring[(i+1) % ring.length];
    return sum + p.x * next.y - p.y * next.x;
  }, 0);
  if (area < 0) ring.reverse();

  const triangles = [];
  while (ring.length > 3) {
    const ear = ring.findIndex((b, i) => {
      const a = ring[(i + ring.length - 1) % ring.length], c = ring[(i+1) % ring.length];
      return cross(a,b,c) > .001 && !ring.some(p => p !== a && p !== b && p !== c &&
        cross(a,b,p) >= 0 && cross(b,c,p) >= 0 && cross(c,a,p) >= 0);
    });
    if (ear < 0) {
      const flat = ring.findIndex((b, i) => Math.abs(
        cross(ring[(i + ring.length - 1) % ring.length], b, ring[(i+1) % ring.length])
      ) < .001);
      if (flat < 0) return [];
      ring.splice(flat, 1);
      continue;
    }
    triangles.push([ring[(ear + ring.length - 1) % ring.length], ring[ear], ring[(ear+1) % ring.length]]);
    ring.splice(ear, 1);
  }
  if (ring.length === 3 && cross(...ring) > .001) triangles.push(ring);
  return triangles;
}

function extrude(mesh, outline, height, wall, roof) {
  const triangles = roofTriangles(outline);
  if (!triangles.length) return false;
  for (const [a,b,c] of triangles) triangle(mesh, xyz(a,height), xyz(b,height), xyz(c,height), roof);
  for (let i=0; i<outline.length; i++) {
    const a=outline[i], b=outline[(i+1)%outline.length], span=length(a,b);
    if (span < .01) continue;
    const shade = .76 + .2 * Math.abs((b.y-a.y)/span);
    quad(mesh, xyz(a,0), xyz(b,0), xyz(b,height), xyz(a,height), wall.map(c => c*shade));
  }
  return true;
}

function road(mesh, a, b, width, height, color) {
  const span = length(a,b);
  if (span < .01) return;
  const dx = (b.x-a.x)/span, dy = (b.y-a.y)/span;
  const corner = (p, side, cap) => [
    p.x - dy * side * width/2 + dx * cap, height,
    p.y + dx * side * width/2 + dy * cap
  ];
  quad(mesh, corner(a,1,-1), corner(b,1,1), corner(b,-1,1), corner(a,-1,-1), color);
}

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

const vertexSource = [
  'attribute vec3 aPosition;', 'attribute vec3 aColor;', 'varying vec3 vColor;',
  'uniform vec3 uEye, uRight, uUp, uForward, uOffset;', 'uniform vec2 uScale, uTurn;',
  'void main(){',
  '  vec3 p=aPosition;',
  '  p.xz=vec2(p.x*uTurn.x-p.z*uTurn.y,p.x*uTurn.y+p.z*uTurn.x);',
  '  p+=uOffset-uEye;',
  '  float depth=dot(p,uForward);',
  '  gl_Position=vec4(dot(p,uRight)*uScale.x,dot(p,uUp)*uScale.y,depth*1.001-1.0,depth);',
  '  vColor=aColor;',
  '}'
].join('\n');
const fragmentSource = [
  'precision mediump float;', 'varying vec3 vColor;',
  'void main(){ gl_FragColor=vec4(vColor,1.0); }'
].join('\n');

function createRenderer(gl, district) {
  const program=gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error('Programme 3D indisponible.');
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Programme 3D indisponible.');
  gl.useProgram(program);
  const position=gl.getAttribLocation(program,'aPosition'), color=gl.getAttribLocation(program,'aColor');
  const uniforms=Object.fromEntries(['Eye','Right','Up','Forward','Scale','Turn','Offset']
    .map(name => [name,gl.getUniformLocation(program,'u'+name)]));
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(color);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(.83,.88,.84,1);

  function upload(vertices) {
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    return {buffer,count:vertices.length/6};
  }
  function box(x0,x1,y0,y1) { return [{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}]; }
  const truckMesh=[];
  extrude(truckMesh,box(-4,1,-1.7,1.7),3.7,[.1,.42,.3],[.22,.71,.47]);
  extrude(truckMesh,box(1,3.8,-1.7,1.7),2.9,[.75,.8,.72],[.95,.98,.85]);
  const city=upload(district.mesh), truck=upload(new Float32Array(truckMesh));
  return function render(pose, vehicle) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const key of ['Eye','Right','Up','Forward']) gl.uniform3fv(uniforms[key],pose[key]);
    gl.uniform2fv(uniforms.Scale,pose.Scale);
    function draw(model,x,y,angle) {
      gl.uniform3f(uniforms.Offset,x,0,y);
      gl.uniform2f(uniforms.Turn,Math.cos(angle),Math.sin(angle));
      gl.bindBuffer(gl.ARRAY_BUFFER,model.buffer);
      gl.vertexAttribPointer(position,3,gl.FLOAT,false,24,0);
      gl.vertexAttribPointer(color,3,gl.FLOAT,false,24,12);
      gl.drawArrays(gl.TRIANGLES,0,model.count);
    }
    draw(city,0,0,0);
    draw(truck,vehicle.x,vehicle.y,vehicle.angle);
  };
}

function cameraPose(width,height) {
  const s=Math.sin(camera.yaw), c=Math.cos(camera.yaw), rise=Math.sin(camera.tilt), ground=Math.cos(camera.tilt);
  const field=1.85;
  return {
    Eye:[s*ground*camera.distance, rise*camera.distance+5, c*ground*camera.distance],
    Right:[c,0,-s], Up:[-s*rise,ground,-c*rise], Forward:[-s*ground,-rise,-c*ground],
    Scale:[field*Math.min(height/width,1),field*Math.min(width/height,1)]
  };
}
function placeLabel(label,p,h,pose,width,height) {
  const delta=[p.x-pose.Eye[0],h-pose.Eye[1],p.y-pose.Eye[2]];
  const dot = axis => axis[0]*delta[0]+axis[1]*delta[1]+axis[2]*delta[2];
  const depth=dot(pose.Forward);
  const x=width*(.5+.5*dot(pose.Right)*pose.Scale[0]/depth);
  const y=height*(.5-.5*dot(pose.Up)*pose.Scale[1]/depth);
  label.style.visibility=depth>0 && x>25 && x<width-25 && y>15 && y<height-15 ? 'visible':'hidden';
  label.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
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
  const {clientWidth:width,clientHeight:height}=canvas;
  if (width && height) {
    const density=Math.min(window.devicePixelRatio || 1,1.5);
    const pixelsWide=Math.round(width*density), pixelsHigh=Math.round(height*density);
    if (canvas.width!==pixelsWide || canvas.height!==pixelsHigh) {
      canvas.width=pixelsWide;
      canvas.height=pixelsHigh;
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    const pose=cameraPose(width,height);
    render(pose,vehicle);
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
    render=createRenderer(gl,district);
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

function setDistance(distance) { camera.distance=clamp(distance,130,480); }
const pointers=new Map();
canvas.addEventListener('pointerdown',event => {
  if (event.button!==0) return;
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
});
canvas.addEventListener('pointermove',event => {
  const old=pointers.get(event.pointerId);
  if (!old) return;
  const point={x:event.clientX,y:event.clientY};
  if (pointers.size===1) {
    camera.yaw-=(point.x-old.x)*.009;
    camera.tilt=clamp(camera.tilt+(point.y-old.y)*.006,.4,1.38);
  } else {
    const [first,second]=pointers.keys();
    const other=pointers.get(first===event.pointerId ? second : first);
    if (event.pointerId===first || event.pointerId===second) {
      setDistance(camera.distance*Math.max(1,length(old,other))/Math.max(1,length(point,other)));
    }
  }
  pointers.set(event.pointerId,point);
});
for (const name of ['pointerup','pointercancel','lostpointercapture']) {
  canvas.addEventListener(name,event => pointers.delete(event.pointerId));
}
canvas.addEventListener('wheel',event => {
  event.preventDefault();
  setDistance(camera.distance*Math.exp(event.deltaY*.001));
},{passive:false});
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
