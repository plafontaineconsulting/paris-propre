'use strict';

window.City3D = (() => {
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

function buildCityGeometry(nodes,edges,buildings,extent) {
  const terrain=[], solids=[];
  quad(terrain,[-extent,0,-extent],[extent,0,-extent],
    [extent,0,extent],[-extent,0,extent],colors.ground);

  // The footprint of every sidewalk goes under every street surface.
  for (const {a,b,major} of edges) {
    road(terrain,nodes[a],nodes[b],major?20:13,0,colors.sidewalk);
  }
  for (const major of [false,true]) {
    for (const edge of edges) {
      if (Boolean(edge.major)!==major) continue;
      road(terrain,nodes[edge.a],nodes[edge.b],major?15:9,0,major?colors.main:colors.local);
    }
  }

  let buildingCount=0;
  for (const {p,h,c} of buildings) {
    if (extrude(solids,p,h,colors.facades[c],colors.roofs[c])) buildingCount++;
  }
  return {terrain:new Float32Array(terrain),solids:new Float32Array(solids),buildingCount};
}

const vertexSource = [
  'attribute vec3 aPosition;', 'attribute vec3 aColor;', 'varying vec3 vColor;',
  'uniform vec3 uEye, uRight, uUp, uForward, uOffset;', 'uniform vec2 uScale, uTurn;',
  'void main(){',
  '  vec3 p=aPosition;',
  '  p.xz=vec2(p.x*uTurn.x-p.z*uTurn.y,p.x*uTurn.y+p.z*uTurn.x);',
  '  p+=uOffset-uEye;',
  '  float depth=dot(p,uForward);',
  '  const float nearPlane=8.0, farPlane=1600.0;',
  '  float z=((farPlane+nearPlane)*depth-2.0*farPlane*nearPlane)/(farPlane-nearPlane);',
  '  gl_Position=vec4(dot(p,uRight)*uScale.x,dot(p,uUp)*uScale.y,z,depth);',
  '  vColor=aColor;',
  '}'
].join('\n');
const fragmentSource = [
  'precision mediump float;', 'varying vec3 vColor;',
  'void main(){ gl_FragColor=vec4(vColor,1.0); }'
].join('\n');

function createRenderer(gl, geometry) {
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
  const ground=upload(geometry.terrain), buildings=upload(geometry.solids);
  const truck=upload(new Float32Array(truckMesh));
  const route=gl.createBuffer(), traffic=gl.createBuffer();
  let routeCount=0, trafficCount=0;
  function render(pose, vehicles) {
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
    // Flat surfaces are composited in submission order, never by depth.
    gl.disable(gl.DEPTH_TEST);
    draw(ground,0,0,0);
    if (trafficCount) draw({buffer:traffic,count:trafficCount},0,0,0);
    if (routeCount) draw({buffer:route,count:routeCount},0,0,0);
    gl.enable(gl.DEPTH_TEST);
    draw(buildings,0,0,0);
    for (const vehicle of vehicles) draw(truck,vehicle.x,vehicle.y,vehicle.angle);
  }
  render.setRoute=points => {
    const vertices=[];
    for (const [width,color] of [[4,colors.routeBorder],[2.4,colors.route]]) {
      for (let i=1;i<points.length;i++) road(vertices,points[i-1],points[i],width,0,color);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,route);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);
    routeCount=vertices.length/6;
  };
  render.setTraffic=segments => {
    const vertices=[];
    for (const [a,b] of segments) road(vertices,a,b,12,0,[.76,.33,.14]);
    gl.bindBuffer(gl.ARRAY_BUFFER,traffic);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);
    trafficCount=vertices.length/6;
  };
  render.destroy=() => {
    for (const buffer of [ground.buffer, buildings.buffer, truck.buffer, route, traffic]) gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  return render;
}

function cameraPose(camera,width,height,center={x:0,y:0}) {
  const s=Math.sin(camera.yaw), c=Math.cos(camera.yaw), rise=Math.sin(camera.tilt), ground=Math.cos(camera.tilt);
  const field=1.85;
  return {
    Eye:[center.x+s*ground*camera.distance, rise*camera.distance+5, center.y+c*ground*camera.distance],
    Right:[c,0,-s], Up:[-s*rise,ground,-c*rise], Forward:[-s*ground,-rise,-c*ground],
    Scale:[field*Math.min(height/width,1),field*Math.min(width/height,1)]
  };
}
function projectPoint(p,h,pose,width,height) {
  const delta=[p.x-pose.Eye[0],h-pose.Eye[1],p.y-pose.Eye[2]];
  const dot = axis => axis[0]*delta[0]+axis[1]*delta[1]+axis[2]*delta[2];
  const depth=dot(pose.Forward);
  const x=width*(.5+.5*dot(pose.Right)*pose.Scale[0]/depth);
  const y=height*(.5-.5*dot(pose.Up)*pose.Scale[1]/depth);
  return {x,y,visible:depth>0 && x>22 && x<width-22 && y>15 && y<height-15};
}

function resizeCanvas(canvas,gl) {
  const {clientWidth:width,clientHeight:height}=canvas;
  if (!width || !height) return null;
  const density=Math.min(window.devicePixelRatio || 1,1.5);
  const pixelsWide=Math.round(width*density), pixelsHigh=Math.round(height*density);
  if (canvas.width!==pixelsWide || canvas.height!==pixelsHigh) {
    canvas.width=pixelsWide;
    canvas.height=pixelsHigh;
  }
  gl.viewport(0,0,canvas.width,canvas.height);
  return {width,height};
}

function orbitControls(canvas,camera) {
  const setDistance=distance => {camera.distance=clamp(distance,85,480);};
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
  return setDistance;
}

return {length,clamp,buildCityGeometry,createRenderer,cameraPose,projectPoint,resizeCanvas,orbitControls,defaultCamera};
})();
