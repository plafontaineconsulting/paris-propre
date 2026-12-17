'use strict';

window.City3D = (() => {
const colors = {
  ground: [0.83, 0.81, 0.73], sidewalk: [0.83, 0.79, 0.70],
  local: [0.96, 0.92, 0.82], main: [1, 0.95, 0.80],
  routeBorder: [1, 0.99, 0.94], route: [0.12, 0.56, 0.42],
  facades: [[0.96, 0.82, 0.66], [0.97, 0.9, 0.73], [0.93, 0.74, 0.68]],
  roofs: [[0.38, 0.55, 0.66], [0.51, 0.66, 0.7], [0.76, 0.49, 0.42]]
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

function outlineArea(points) {
  return points.reduce((area,p,i)=>{
    const q=points[(i+1)%points.length];
    return area+p.x*q.y-p.y*q.x;
  },0)/2;
}

const mixPoint=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});

function roofKernel(outline,winding) {
  const x=outline.map(p=>p.x), y=outline.map(p=>p.y);
  let region=[
    {x:Math.min(...x),y:Math.min(...y)},{x:Math.max(...x),y:Math.min(...y)},
    {x:Math.max(...x),y:Math.max(...y)},{x:Math.min(...x),y:Math.max(...y)}
  ];
  for (let i=0;i<outline.length && region.length;i++) {
    const a=outline[i], b=outline[(i+1)%outline.length];
    if (length(a,b)<.01) continue;
    const clipped=[];
    for (let j=0;j<region.length;j++) {
      const p=region[j], q=region[(j+1)%region.length];
      const dp=cross(a,b,p)*winding, dq=cross(a,b,q)*winding;
      if (dp>=0) clipped.push(p);
      if ((dp>=0)!==(dq>=0)) clipped.push(mixPoint(p,q,dp/(dp-dq)));
    }
    region=clipped;
  }
  if (region.length<3 || Math.abs(outlineArea(region))<.2) return null;
  return region.reduce((center,p)=>({x:center.x+p.x/region.length,y:center.y+p.y/region.length}),{x:0,y:0});
}

function withinFootprint(point,outline) {
  let inside=false;
  for (let i=0;i<outline.length;i++) {
    const a=outline[i], b=outline[(i+1)%outline.length];
    if ((a.y>point.y)!==(b.y>point.y) && point.x<a.x+(b.x-a.x)*(point.y-a.y)/(b.y-a.y)) inside=!inside;
  }
  return inside;
}

function principalRoofWing(outline,winding) {
  let best=null, bestArea=18;
  for (let i=0;i<outline.length;i++) {
    const a=outline[i], b=outline[(i+1)%outline.length], span=length(a,b);
    if (span<6) continue;
    const nx=-(b.y-a.y)/span*winding, ny=(b.x-a.x)/span*winding;
    const point=(t,depth)=>({x:a.x+(b.x-a.x)*t+nx*depth,y:a.y+(b.y-a.y)*t+ny*depth});
    for (let depth=4;depth<=12;depth+=1) {
      const ring=[point(.08,.4),point(.92,.4),point(.92,depth),point(.08,depth)];
      if (!ring.every(p=>withinFootprint(p,outline))) break;
      // The inset cannot cross the facade outline, including an inward notch.
      const cuts=ring.some((p,j)=>{
        const q=ring[(j+1)%ring.length];
        return outline.some((u,k)=>{
          const v=outline[(k+1)%outline.length];
          return cross(p,q,u)*cross(p,q,v)<0 && cross(u,v,p)*cross(u,v,q)<0;
        });
      });
      if (cuts) break;
      const area=Math.abs(outlineArea(ring));
      if (area>bestArea) {
        bestArea=area;
        best=ring;
      }
    }
  }
  return best;
}

function townFacade(mesh,outline,height,wall) {
  const window=[.26,.39,.49], cornice=[.98,.93,.84];
  for (let i=0;i<outline.length;i++) {
    const a=outline[i], b=outline[(i+1)%outline.length], span=length(a,b);
    if (span<.01) continue;
    const shade=.78+.21*Math.abs((b.y-a.y)/span);
    const stone=wall.map(c=>c*shade), trim=cornice.map(c=>c*shade);
    function band(t0,t1,low,high,color) {
      const p=mixPoint(a,b,t0), q=mixPoint(a,b,t1);
      quad(mesh,xyz(p,low),xyz(q,low),xyz(q,high),xyz(p,high),color);
    }
    const bays=Math.min(8,Math.floor(span/3.5));
    const courses=Math.max(1,Math.min(6,Math.round((height-3.1)/3.2)));
    const plinth=height<7?1.6:2.6, eaves=height-.42;
    band(0,1,0,.4,stone.map(c=>c*.87));
    if (!bays || height<7) band(0,1,.4,eaves,stone);
    else {
      const step=(eaves-plinth)/courses;
      const inset=Math.max(.31,.5-.76*bays/span)/bays;
      let bottom=.4;
      for (let floor=0;floor<courses;floor++) {
        const base=plinth+floor*step, sill=base+step*.23, lintel=base+step*.78;
        band(0,1,bottom,sill,stone);
        let start=0;
        for (let bay=0;bay<bays;bay++) {
          const left=bay/bays+inset, right=(bay+1)/bays-inset;
          band(start,left,sill,lintel,stone);
          band(left,right,sill,lintel,window);
          start=right;
        }
        band(start,1,sill,lintel,stone);
        bottom=lintel;
      }
      band(0,1,bottom,eaves,stone);
    }
    band(0,1,eaves,height,trim);
  }
}

function mansard(mesh,outline,eaves,top,center,zinc) {
  const shoulder=outline.map(p=>mixPoint(p,center,.18));
  const crown=outline.map(p=>mixPoint(p,center,.47));
  const roofTop=roofTriangles(crown);
  if (!roofTop.length) return false;
  const breakHeight=eaves+(top-eaves)*.71;
  for (let i=0;i<outline.length;i++) {
    const j=(i+1)%outline.length, a=outline[i], b=outline[j], span=length(a,b);
    if (span<.01) continue;
    const light=.8+.24*Math.abs((b.x-a.x)/span);
    const lower=zinc.map(c=>c*light);
    const upper=zinc.map(c=>Math.min(1,c*light+.09));
    quad(mesh,xyz(a,eaves),xyz(b,eaves),xyz(shoulder[j],breakHeight),xyz(shoulder[i],breakHeight),lower);
    quad(mesh,xyz(shoulder[i],breakHeight),xyz(shoulder[j],breakHeight),xyz(crown[j],top),xyz(crown[i],top),upper);
  }
  for (const [a,b,c] of roofTop) triangle(mesh,xyz(a,top),xyz(b,top),xyz(c,top),zinc.map(c=>Math.min(1,c+.13)));
  return true;
}

function stylizeBuilding(mesh,footprint,height,variant) {
  const outline=footprint.filter((p,i)=>length(p,footprint[(i+1)%footprint.length])>.01);
  const area=outlineArea(outline);
  if (outline.length<3 || Math.abs(area)<12 || height<7) return null;
  const winding=Math.sign(area);
  const stone=[[.99,.88,.72],[.97,.91,.79],[.96,.81,.72]][variant];
  const zinc=[[.30,.42,.55],[.38,.49,.59],[.34,.40,.52]][variant];
  const eaves=height-clamp(height*.2,2.1,5.2);
  const center=roofKernel(outline,winding);
  if (center && mansard(mesh,outline,eaves,height,center,zinc)) {
    townFacade(mesh,outline,eaves,stone);
    return 'mansard';
  }
  const cap=roofTriangles(outline);
  if (!cap.length) return null;
  const wing=principalRoofWing(outline,winding);
  const wallTop=wing?eaves:height;
  townFacade(mesh,outline,wallTop,stone);
  for (const [a,b,c] of cap) triangle(mesh,xyz(a,wallTop),xyz(b,wallTop),xyz(c,wallTop),zinc);
  if (!wing) return 'facade';
  const wingCenter=mixPoint(wing[0],wing[2],.5);
  return mansard(mesh,wing,wallTop,height,wingCenter,zinc) ? 'mansard' : 'facade';
}

function detailedConventionBuildings(map) {
  const block=window.CONVENTION_BLOCK;
  if (!block || block.mapId!==map.id || map.kind==='demo') return map.buildings;
  const selected=new Set(block.buildings);
  return map.buildings.map((building,i)=>selected.has(i)?{...building,detailed:true}:building);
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

  let buildingCount=0, detailedCount=0, mansardCount=0;
  for (const {p,h,c,detailed} of buildings) {
    const style=detailed ? stylizeBuilding(solids,p,h,c) : null;
    if (style) {
      detailedCount++;
      if (style==='mansard') mansardCount++;
    }
    if (style || extrude(solids,p,h,colors.facades[c],colors.roofs[c])) buildingCount++;
  }
  return {terrain:new Float32Array(terrain),solids:new Float32Array(solids),buildingCount,detailedCount,mansardCount};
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
  render.setBuildings=solids => {
    gl.bindBuffer(gl.ARRAY_BUFFER,buildings.buffer);
    gl.bufferData(gl.ARRAY_BUFFER,solids,gl.STATIC_DRAW);
    buildings.count=solids.length/6;
  };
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

return {length,clamp,buildCityGeometry,detailedConventionBuildings,createRenderer,cameraPose,projectPoint,resizeCanvas,orbitControls,defaultCamera};
})();
