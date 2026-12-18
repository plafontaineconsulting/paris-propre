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
const defaultCamera = {yaw: .36, tilt: .91, distance: 335, panX:0, panY:0};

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

function cornerFrontage(outline,junction) {
  if (!junction) return -1;
  let front=-1,best=63;
  const winding=Math.sign(outlineArea(outline));
  for (let i=0;i<outline.length;i++) {
    const a=outline[i], b=outline[(i+1)%outline.length], size=length(a,b);
    if (size<5.2) continue;
    const middle=mixPoint(a,b,.5);
    const outward=((b.y-a.y)*(junction.x-middle.x)-(b.x-a.x)*(junction.y-middle.y))*winding/size;
    if (outward<1) continue;
    const score=length(middle,junction)-Math.min(11,size)*.14;
    if (score<best) { best=score; front=i; }
  }
  return front;
}

function streetAwning(mesh,a,b,sign,shade,variant) {
  const size=length(a,b);
  const nx=(b.y-a.y)/size*sign, ny=-(b.x-a.x)/size*sign;
  const half=Math.min(.46,4.2/size), left=.5-half, right=.5+half;
  const pigments=[[[.73,.24,.25],[.99,.79,.64]],[[.18,.52,.45],[.82,.94,.80]],
    [[.24,.42,.67],[.90,.90,.96]]][variant];
  function edge(t,depth,height) {
    const p=mixPoint(a,b,t);
    return [p.x+nx*depth,height,p.y+ny*depth];
  }
  for (let i=0;i<8;i++) {
    const t=left+(right-left)*i/8,u=left+(right-left)*(i+1)/8;
    const color=pigments[i%2].map(n=>n*shade);
    quad(mesh,edge(t,.03,3.8),edge(u,.03,3.8),edge(u,1.58,2.77),edge(t,1.58,2.77),color);
    quad(mesh,edge(t,1.58,2.77),edge(u,1.58,2.77),edge(u,1.61,2.45),edge(t,1.61,2.45),color);
  }
}

function townFacade(mesh,outline,height,wall,front,junction,variant,lightweight=false) {
  const window=[.24,.35,.45], cornice=[.98,.93,.84], iron=[.19,.25,.28];
  const winding=Math.sign(outlineArea(outline));
  for (let i=0;i<outline.length;i++) {
    const a=outline[i], b=outline[(i+1)%outline.length], span=length(a,b);
    if (span<.01) continue;
    const shade=.78+.21*Math.abs((b.y-a.y)/span);
    const stone=wall.map(c=>c*shade), trim=cornice.map(c=>c*shade);
    const nx=(b.y-a.y)*winding/span, ny=-(b.x-a.x)*winding/span;
    function frame(t,h,depth) {
      const p=mixPoint(a,b,t);
      return [p.x+nx*depth,h,p.y+ny*depth];
    }
    function band(t0,t1,low,high,color,depth=0) {
      quad(mesh,frame(t0,low,depth),frame(t1,low,depth),frame(t1,high,depth),frame(t0,high,depth),color);
    }
    const bays=Math.min(lightweight?5:8,Math.floor(span/3.5));
    const courses=Math.max(1,Math.min(lightweight?4:6,Math.round((height-3.1)/3.2)));
    const plinth=height<7?1.6:2.6, eaves=height-.42;
    if (lightweight) {
      // Neighbouring buildings need the window rhythm, without splitting the wall into each bay.
      band(0,1,0,plinth,stone.map(c=>c*.86));
      band(0,1,plinth,eaves,stone);
      band(0,1,eaves,height,trim);
      const step=(eaves-plinth)/courses;
      for (let floor=0;floor<courses;floor++) {
        const base=plinth+floor*step;
        for (let bay=0;bay<bays;bay++) {
          band((bay+.31)/bays,(bay+.69)/bays,base+step*.23,base+step*.78,window,.14);
        }
      }
      continue;
    }
    band(0,1,0,.4,stone.map(c=>c*.87));
    if (!bays || height<7) band(0,1,.4,eaves,stone);
    else {
      const step=(eaves-plinth)/courses;
      const shop=i===front && junction && length(mixPoint(a,b,.5),junction)<48;
      if (shop) {
        const glass=[.22,.33,.32];
        band(0,1,.4,.7,stone);
        band(0,.12,.7,plinth,stone);
        band(.88,1,.7,plinth,stone);
        for (let bay=0;bay<3;bay++) {
          const left=.12+bay*.76/3,right=.12+(bay+1)*.76/3;
          band(left,right-.028,.7,plinth,glass);
          band(right-.028,right,.7,plinth,trim);
        }
        const fascia=[[.58,.22,.23],[.17,.42,.34],[.24,.35,.59]][variant];
        band(.1,.9,2.52,3.54,fascia,.08);
        band(.23,.77,3.12,3.29,[.96,.79,.49],.13);
        streetAwning(mesh,a,b,winding,shade,variant);
      }
      const inset=Math.max(.31,.5-.76*bays/span)/bays;
      let bottom=shop?plinth:.4;
      for (let floor=0;floor<courses;floor++) {
        const base=plinth+floor*step, sill=base+step*.23, lintel=base+step*.78;
        band(0,1,bottom,sill,stone);
        let start=0;
        for (let bay=0;bay<bays;bay++) {
          const left=bay/bays+inset, right=(bay+1)/bays-inset;
          band(start,left,sill,lintel,stone);
          band(left,right,sill,lintel,window);
          if (i===front && floor%2===0) {
            const middle=(left+right)/2;
            band(middle-.035/bays,middle+.035/bays,sill,lintel,trim,.08);
            band(left,right,sill+(lintel-sill)*.65,sill+(lintel-sill)*.65+.08,trim,.08);
          }
          start=right;
        }
        band(start,1,sill,lintel,stone);
        bottom=lintel;
      }
      band(0,1,bottom,eaves,stone);
      if (!shop) band(0,1,.41,plinth,stone.map(c=>c*.87),.07);
      band(0,1,plinth-.04,plinth+.16,trim,.10);
      if (i===front && courses>=3) {
        const floor=plinth+step*1.14;
        // A projecting stone slab and an iron rail for the piano nobile.
        quad(mesh,frame(.08,floor,.03),frame(.92,floor,.03),frame(.92,floor,.73),frame(.08,floor,.73),trim);
        band(.08,.92,floor-.16,floor,trim,.73);
        band(.08,.92,floor+.84,floor+.97,iron,.73);
        const poles=Math.min(13,Math.ceil(span*.7));
        for (let post=0;post<=poles;post++) {
          const t=.08+.84*post/poles;
          band(t-.038/span,t+.038/span,floor,floor+.91,iron,.73);
        }
        band(0,1,plinth+step*.96,plinth+step*1.04,trim,.08);
      }
    }
    band(0,1,eaves,height,trim);
  }
}

function mansard(mesh,outline,eaves,top,center,zinc,front=-1) {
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
    if (i===front && span>7) {
      const point=(t,v)=>xyz(mixPoint(mixPoint(a,b,t),mixPoint(shoulder[i],shoulder[j],t),v),
        eaves+(breakHeight-eaves)*v);
      function panel(a,b,c,d,color) { quad(mesh,point(a,c),point(b,c),point(b,d),point(a,d),color); }
      panel(0,1,0,.26,lower);
      panel(0,1,.77,1,lower);
      const bays=Math.min(5,Math.round(span/4.3));
      let left=0;
      for(let bay=0;bay<bays;bay++) {
        const start=(bay+.32)/bays,end=(bay+.68)/bays;
        panel(left,start,.26,.77,lower);
        panel(start,end,.26,.40,[.83,.81,.76]);
        panel(start,end,.40,.77,[.23,.33,.41]);
        left=end;
      }
      panel(left,1,.26,.77,lower);
    } else quad(mesh,xyz(a,eaves),xyz(b,eaves),xyz(shoulder[j],breakHeight),xyz(shoulder[i],breakHeight),lower);
    quad(mesh,xyz(shoulder[i],breakHeight),xyz(shoulder[j],breakHeight),xyz(crown[j],top),xyz(crown[i],top),upper);
  }
  for (const [a,b,c] of roofTop) triangle(mesh,xyz(a,top),xyz(b,top),xyz(c,top),zinc.map(c=>Math.min(1,c+.13)));
  if (Math.abs(outlineArea(crown))>=9) {
    drawPost(mesh,center,4,0,.53,.42,top,top+1.85,[.63,.37,.31]);
    drawPost(mesh,center,4,0,.55,.55,top+1.85,top+2.01,[.78,.53,.42]);
  }
  return true;
}

function stylizeBuilding(mesh,footprint,height,variant,corner) {
  const outline=footprint.filter((p,i)=>length(p,footprint[(i+1)%footprint.length])>.01);
  const area=outlineArea(outline);
  if (outline.length<3 || Math.abs(area)<12 || height<7) return null;
  const winding=Math.sign(area);
  const front=cornerFrontage(outline,corner?.junction);
  const stone=[[.99,.88,.72],[.97,.91,.79],[.96,.81,.72]][variant];
  const zinc=[[.30,.42,.55],[.38,.49,.59],[.34,.40,.52]][variant];
  const eaves=height-clamp(height*.2,2.1,5.2);
  const center=roofKernel(outline,winding);
  if (center && mansard(mesh,outline,eaves,height,center,zinc,front)) {
    townFacade(mesh,outline,eaves,stone,front,corner?.junction,variant);
    return 'mansard';
  }
  const cap=roofTriangles(outline);
  if (!cap.length) return null;
  const wing=principalRoofWing(outline,winding);
  const wallTop=wing?eaves:height;
  townFacade(mesh,outline,wallTop,stone,front,corner?.junction,variant);
  for (const [a,b,c] of cap) triangle(mesh,xyz(a,wallTop),xyz(b,wallTop),xyz(c,wallTop),zinc);
  if (!wing) return 'facade';
  const wingCenter=mixPoint(wing[0],wing[2],.5);
  return mansard(mesh,wing,wallTop,height,wingCenter,zinc) ? 'mansard' : 'facade';
}

function detailedConventionBuildings(map) {
  const block=window.CONVENTION_BLOCK;
  if (!block || block.mapId!==map.id || map.kind==='demo') return map.buildings;
  const selected=new Set([...block.buildings,...(block.corner?.frontages || [])]);
  const walls=new Set(block.corner?.streetWalls || []);
  return map.buildings.map((building,i)=>{
    if (selected.has(i)) return {...building,detailed:true};
    return walls.has(i)?{...building,streetWall:true}:building;
  });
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

function conventionCorner(map,transform=p=>p) {
  const block=window.CONVENTION_BLOCK;
  if (!block?.corner || block.mapId!==map.id || map.kind==='demo') return null;
  const {junction,streets,crossings,trees,lamps=[],bollards=[]}=block.corner;
  return {junction:transform(junction),streets,
    crossings:crossings.map(p=>({...p,...transform(p)})),
    trees:trees.map(transform),lamps:lamps.map(transform),bollards:bollards.map(transform)};
}

function drawCornerGround(mesh,nodes,scene) {
  const paving=[.89,.83,.73], curb=[.69,.67,.64], asphalt=[.43,.47,.52];
  for (const [a,b,major] of scene.streets) road(mesh,nodes[a],nodes[b],major?21:14,0,paving);
  for (const [a,b,major] of scene.streets) road(mesh,nodes[a],nodes[b],major?14.4:9.4,0,curb);
  for (const [a,b,major] of scene.streets) road(mesh,nodes[a],nodes[b],major?13.5:8.5,0,asphalt);
  for (const [a,b,major] of scene.streets) {
    const start=nodes[a], end=nodes[b], span=length(start,end);
    if (!major || span<23) continue;
    for (let offset=10;offset+2<span-9;offset+=7) {
      const p=mixPoint(start,end,offset/span), q=mixPoint(start,end,(offset+2)/span);
      road(mesh,p,q,.19,0,[.72,.72,.69]);
    }
  }
  for (const {x,y} of scene.trees) {
    quad(mesh,[x-.97,0,y-.97],[x+.97,0,y-.97],[x+.97,0,y+.97],[x-.97,0,y+.97],[.40,.41,.38]);
    quad(mesh,[x-.75,0,y-.75],[x+.75,0,y-.75],[x+.75,0,y+.75],[x-.75,0,y+.75],[.50,.44,.34]);
  }
  drawCrossings(mesh,scene.crossings);
}

function drawCrossings(mesh,crossings) {
  const crossingPaint=[.96,.94,.87];
  for (const {x,y,dx,dy,width} of crossings) {
    const point=(along,side)=>[x+dx*along-dy*side,0,y+dy*along+dx*side];
    for (let side=-width/2+.5;side<width/2-.4;side+=1.35) {
      quad(mesh,point(-1.5,side),point(1.5,side),point(1.5,side+.68),point(-1.5,side+.68),crossingPaint);
    }
  }
}

function drawPost(mesh,p,sides,phase,base,top,low,high,color) {
  function point(i,r,h) {
    const angle=i*2*Math.PI/sides+phase;
    return [p.x+Math.cos(angle)*r,h,p.y+Math.sin(angle)*r];
  }
  for (let i=0;i<sides;i++) {
    const light=.76+.24*(1+Math.cos(i*2*Math.PI/sides+.7))/2;
    quad(mesh,point(i,base,low),point(i+1,base,low),point(i+1,top,high),point(i,top,high),color.map(c=>c*light));
    triangle(mesh,[p.x,high,p.y],point(i,top,high),point(i+1,top,high),color);
  }
}

function drawLamp(mesh,p) {
  const iron=[.20,.28,.27], phase=Math.PI/4;
  drawPost(mesh,p,6,0,.29,.16,0,1.14,iron);
  drawPost(mesh,p,6,0,.13,.075,1.14,5.45,iron);
  drawPost(mesh,p,4,phase,.16,.34,5.37,5.61,iron);
  drawPost(mesh,p,4,phase,.26,.38,5.56,6.12,[1,.85,.58]);
  drawPost(mesh,p,4,phase,.41,.07,6.12,6.46,iron);
}

function drawBollard(mesh,p) {
  drawPost(mesh,p,6,0,.17,.13,0,1.04,[.22,.30,.29]);
  drawPost(mesh,p,6,0,.16,.125,1.04,1.20,[.56,.60,.48]);
}

function treeCanopy(mesh,p,level,rx,ry,rz,color,phase) {
  const rings=5, faces=9;
  for (let row=0;row<rings;row++) {
    for (let side=0;side<faces;side++) {
      const t=side*2*Math.PI/faces+phase, latitude=(row+.5)*Math.PI/rings;
      const light=.74+.25*Math.max(0,Math.sin(t+.72))+.12*Math.cos(latitude);
      const leaf=color.map(c=>Math.min(1,c*light));
      function at(r,s) {
        const angle=s*2*Math.PI/faces+phase, lat=r*Math.PI/rings;
        return [p.x+rx*Math.sin(lat)*Math.cos(angle),level+ry*Math.cos(lat),
          p.y+rz*Math.sin(lat)*Math.sin(angle)];
      }
      quad(mesh,at(row,side),at(row,side+1),at(row+1,side+1),at(row+1,side),leaf);
    }
  }
}

function drawTree(mesh,shadow,p,index) {
  const variation=.87+(index%4)*.068, trunk=[.51,.34,.23];
  const base=(angle,r,y)=>[p.x+Math.cos(angle)*r,y,p.y+Math.sin(angle)*r];
  for (let i=0;i<6;i++) {
    const a=i*Math.PI/3,b=(i+1)*Math.PI/3;
    quad(mesh,base(a,.25,0),base(b,.25,0),base(b,.16,4.7*variation),base(a,.16,4.7*variation),trunk);
  }
  const shade=[.14,.19,.27], shadowCenter={x:p.x-2.2*variation,y:p.y+2.6*variation};
  for (let i=0;i<9;i++) {
    const a=i*2*Math.PI/9,b=(i+1)*2*Math.PI/9;
    const ground=t=>[shadowCenter.x+Math.cos(t)*3.9*variation,0,shadowCenter.y+Math.sin(t)*2.5*variation];
    triangle(shadow,xyz(shadowCenter,0),ground(a),ground(b),shade);
  }
  const green=[[.40,.64,.20],[.59,.75,.22],[.34,.59,.22]][index%3];
  treeCanopy(mesh,p,5.25*variation,2.1*variation,2.4*variation,2*variation,green,index);
  treeCanopy(mesh,{x:p.x-1.6*variation,y:p.y+.5},4.75*variation,1.8*variation,1.7*variation,
    1.7*variation,[.50,.72,.23],index+.6);
  treeCanopy(mesh,{x:p.x+1.5*variation,y:p.y-.6},5.05*variation,1.8*variation,1.95*variation,
    1.65*variation,[.62,.76,.26],index+1.2);
}

function drawBuildingShade(mesh,outline,height) {
  const color=[.17,.23,.33];
  const offset=p=>({x:p.x-height*.36,y:p.y+height*.31});
  for (const [a,b,c] of roofTriangles(outline)) {
    triangle(mesh,xyz(offset(a),0),xyz(offset(b),0),xyz(offset(c),0),color);
  }
}

function chamferedTruckBody() {
  const mesh=[];
  const shape=(x0,x1,z0,z1,cut)=>[
    {x:x0+cut,y:z0},{x:x1-cut,y:z0},{x:x1,y:z0+cut},{x:x1,y:z1-cut},
    {x:x1-cut,y:z1},{x:x0+cut,y:z1},{x:x0,y:z1-cut},{x:x0,y:z0+cut}
  ];
  extrude(mesh,shape(-4.3,.85,-1.62,1.62,.34),3.7,[.36,.63,.24],[.61,.80,.31]);
  extrude(mesh,shape(.6,3.8,-1.54,1.54,.28),2.85,[.87,.91,.84],[.99,.99,.90]);
  quad(mesh,[3.79,1.62,-1.18],[3.79,1.62,1.18],[3.79,2.57,1.18],[3.79,2.57,-1.18],[.25,.39,.45]);
  const blue=[.27,.42,.49];
  for (const side of [-1,1]) {
    quad(mesh,[1.45,1.54,side*1.545],[3.19,1.54,side*1.545],
      [3.19,2.51,side*1.545],[1.45,2.51,side*1.545],blue);
    extrude(mesh,shape(2.05,2.50,side*.73-.21,side*.73+.21,.1),3.12,[.98,.60,.13],[1,.74,.24]);
    for (const x of [-2.7,2.35]) {
      const wheel=(t,z,r)=>[x+Math.cos(t)*r,.78+Math.sin(t)*r,side*z];
      for (let i=0;i<10;i++) {
        const a=i*Math.PI/5,b=(i+1)*Math.PI/5;
        quad(mesh,wheel(a,1.47,.74),wheel(b,1.47,.74),wheel(b,1.85,.74),wheel(a,1.85,.74),[.17,.20,.25]);
        triangle(mesh,[x,.78,side*1.85],wheel(a,1.85,.74),wheel(b,1.85,.74),[.22,.25,.29]);
        triangle(mesh,[x,.78,side*1.86],wheel(a,1.86,.34),wheel(b,1.86,.34),[.67,.73,.75]);
      }
    }
  }
  return new Float32Array(mesh);
}

function centreOf(points) {
  return points.reduce((center,p)=>({x:center.x+p.x/points.length,y:center.y+p.y/points.length}),{x:0,y:0});
}

function spatialIndex(items, position, stride=200) {
  const tiles=new Map();
  const tile=value=>Math.floor(value/stride);
  const corners=(x,y)=>(x+':'+y);
  for (const item of items) {
    const p=position(item), key=corners(tile(p.x),tile(p.y));
    if (!tiles.has(key)) tiles.set(key,[]);
    tiles.get(key).push({item,p});
  }
  return (center,radius)=>{
    const nearby=[];
    for (let x=tile(center.x-radius);x<=tile(center.x+radius);x++) {
      for (let y=tile(center.y-radius);y<=tile(center.y+radius);y++) {
        for (const {item,p} of tiles.get(corners(x,y))??[]) {
          if (Math.abs(p.x-center.x)<=radius && Math.abs(p.y-center.y)<=radius) nearby.push(item);
        }
      }
    }
    return nearby;
  };
}

function buildCityGeometry(nodes,edges,buildings,extent,corner=null,parks=[],landmarks=[],streetscape=null) {
  const terrain=[], solids=[], shadows=[];
  quad(terrain,[-extent,0,-extent],[extent,0,-extent],
    [extent,0,extent],[-extent,0,extent],colors.ground);

  for (const {p,water,island} of parks) {
    for (const [a,b,c] of roofTriangles(p)) triangle(terrain,xyz(a,0),xyz(b,0),xyz(c,0),island?colors.ground:water?[.34,.62,.75]:[.58,.73,.47]);
  }

  // The footprint of every sidewalk goes under every street surface.
  for (const {a,b,major} of edges) {
    road(terrain,nodes[a],nodes[b],major?20:13,0,colors.sidewalk);
  }
  for (const major of [false,true]) {
    for (const edge of edges) {
      if (Boolean(edge.major)!==major) continue;
      const asphalt=streetscape?(major?[.60,.63,.66]:[.67,.68,.68]):(major?colors.main:colors.local);
      road(terrain,nodes[edge.a],nodes[edge.b],major?15:9,0,asphalt);
    }
  }

  if (streetscape) {
    drawCrossings(terrain,streetscape.crossings);
    streetscape.trees.forEach((point,i)=>drawTree(solids,shadows,point,i));
  }
  if (corner) {
    drawCornerGround(terrain,nodes,corner);
    corner.trees.forEach((point,i)=>drawTree(solids,shadows,point,i));
    corner.lamps?.forEach(point=>drawLamp(solids,point));
    corner.bollards?.forEach(point=>drawBollard(solids,point));
  }
  for (const landmark of landmarks) window.ParisLandmarks.sculpt(solids,terrain,landmark);
  let buildingCount=0, detailedCount=0, mansardCount=0, streetWallCount=0;
  for (const {p,h,c,detailed,streetWall,frontPoint} of buildings) {
    if (streetWall) {
      const cap=roofTriangles(p);
      if (cap.length) {
        townFacade(solids,p,h,colors.facades[c],-1,null,c,true);
        for (const [a,b,d] of cap) triangle(solids,xyz(a,h),xyz(b,h),xyz(d,h),colors.roofs[c]);
        buildingCount++;
        streetWallCount++;
        continue;
      }
    }
    const style=detailed ? stylizeBuilding(solids,p,h,c,frontPoint?{junction:frontPoint}:corner) : null;
    if (style) {
      if (corner) drawBuildingShade(shadows,p,h);
      detailedCount++;
      if (style==='mansard') mansardCount++;
    }
    if (style || extrude(solids,p,h,colors.facades[c],colors.roofs[c])) buildingCount++;
  }
  return {terrain:new Float32Array(terrain),solids:new Float32Array(solids),shadows:new Float32Array(shadows),
    buildingCount,detailedCount,mansardCount,streetWallCount,treeCount:corner?.trees.length ?? 0,
    lampCount:corner?.lamps?.length ?? 0,bollardCount:corner?.bollards?.length ?? 0};
}

const vertexSource = [
  'attribute vec3 aPosition;', 'attribute vec3 aColor;', 'varying vec3 vColor;', 'varying float vDepth;',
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
  '  vDepth=depth;',
  '}'
].join('\n');
const fragmentSource = [
  'precision mediump float;', 'varying vec3 vColor;', 'varying float vDepth;',
  'uniform float uOpacity, uAtmosphere;',
  'void main(){',
  '  float haze=smoothstep(115.0,265.0,vDepth)*uAtmosphere;',
  '  gl_FragColor=vec4(mix(vColor,vec3(.86,.91,.94),haze),uOpacity);',
  '}'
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
  const uniforms=Object.fromEntries(['Eye','Right','Up','Forward','Scale','Turn','Offset','Opacity','Atmosphere']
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
  const ground=upload(geometry.terrain), buildings=upload(geometry.solids), shadows=upload(geometry.shadows);
  const truck=upload(chamferedTruckBody());
  let atmosphere=geometry.atmosphere ?? 0;
  const route=gl.createBuffer(), traffic=gl.createBuffer();
  let routeCount=0, trafficCount=0;
  function render(pose, vehicles) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const key of ['Eye','Right','Up','Forward']) gl.uniform3fv(uniforms[key],pose[key]);
    gl.uniform2fv(uniforms.Scale,pose.Scale);
    gl.uniform1f(uniforms.Atmosphere,atmosphere);
    function draw(model,x,y,angle,opacity=1) {
      gl.uniform1f(uniforms.Opacity,opacity);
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
    if (shadows.count) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      draw(shadows,0,0,0,.2);
      gl.disable(gl.BLEND);
    }
    if (trafficCount) draw({buffer:traffic,count:trafficCount},0,0,0);
    if (routeCount) draw({buffer:route,count:routeCount},0,0,0);
    gl.enable(gl.DEPTH_TEST);
    draw(buildings,0,0,0);
    for (const vehicle of vehicles) draw(truck,vehicle.x,vehicle.y,vehicle.angle);
  }
  render.setScene=scene=>{
    atmosphere=scene.atmosphere ?? 0;
    for (const [buffer,vertices] of [[ground,scene.terrain],[buildings,scene.solids],[shadows,scene.shadows]]) {
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer.buffer);
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
      buffer.count=vertices.length/6;
    }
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
    for (const buffer of [ground.buffer, buildings.buffer, shadows.buffer, truck.buffer, route, traffic]) gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  return render;
}

function cameraPose(camera,width,height,center={x:0,y:0}) {
  const s=Math.sin(camera.yaw), c=Math.cos(camera.yaw), rise=Math.sin(camera.tilt), ground=Math.cos(camera.tilt);
  const field=1.85;
  return {
    Eye:[center.x+(camera.panX??0)+s*ground*camera.distance, rise*camera.distance+(center.h??0)+5,
      center.y+(camera.panY??0)+c*ground*camera.distance],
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

function cameraControls(canvas,camera,onPan=()=>{}) {
  const setDistance=distance => {camera.distance=clamp(distance,85,camera.maxDistance??480);};
  const pointers=new Map();
  let gesture=null;

  function groundAt(point,width,height) {
    const pose=cameraPose(camera,width,height);
    const u=(2*point.x/width-1)/pose.Scale[0], v=(1-2*point.y/height)/pose.Scale[1];
    const ray=pose.Forward.map((value,i)=>value+u*pose.Right[i]+v*pose.Up[i]);
    if (ray[1]>-.18) return null;
    const scale=-pose.Eye[1]/ray[1];
    return {x:pose.Eye[0]+ray[0]*scale,y:pose.Eye[2]+ray[2]*scale};
  }

  function translate(from,to) {
    const {clientWidth:width,clientHeight:height}=canvas;
    if (!width || !height) return;
    let ground=groundAt(from,width,height);
    let target=groundAt(to,width,height);
    if (!ground || !target) {
      // Near the horizon, measure the drag around the centre of the view.
      const centre={x:width/2,y:height/2};
      ground=groundAt(centre,width,height);
      target=groundAt({x:centre.x+to.x-from.x,y:centre.y+to.y-from.y},width,height);
    }
    if (!ground || !target) return;
    const dx=ground.x-target.x, dy=ground.y-target.y;
    if (Math.hypot(dx,dy)<.001) return;
    onPan();
    camera.panX=clamp((camera.panX??0)+dx,-650,650);
    camera.panY=clamp((camera.panY??0)+dy,-650,650);
  }

  function canvasPoint(event) {
    const bounds=canvas.getBoundingClientRect();
    return {x:event.clientX-bounds.left,y:event.clientY-bounds.top};
  }

  function fingerPair() {
    const [a,b]=pointers.values();
    return {span:length(a,b),angle:Math.atan2(b.y-a.y,b.x-a.x)};
  }

  canvas.addEventListener('pointerdown',event => {
    if (event.button!==0 || pointers.size===2) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,canvasPoint(event));
    if (pointers.size===2) gesture={...fingerPair(),distance:camera.distance,yaw:camera.yaw};
  });
  canvas.addEventListener('pointermove',event => {
    const old=pointers.get(event.pointerId);
    if (!old) return;
    const point=canvasPoint(event);
    pointers.set(event.pointerId,point);
    if (pointers.size===1) {
      translate(old,point);
      return;
    }
    const pair=fingerPair();
    // Distance and angle share one baseline, so a pinch can also turn the map.
    setDistance(gesture.distance*Math.max(12,gesture.span)/Math.max(12,pair.span));
    if (gesture.span>=12 && pair.span>=12) camera.yaw=gesture.yaw+pair.angle-gesture.angle;
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(name,event => {
      if (pointers.delete(event.pointerId)) gesture=null;
    });
  }
  canvas.addEventListener('wheel',event => {
    event.preventDefault();
    setDistance(camera.distance*Math.exp(event.deltaY*.001));
  },{passive:false});
  canvas.addEventListener('keydown',event=>{
    if (event.shiftKey && (event.key==='ArrowLeft' || event.key==='ArrowRight')) {
      event.preventDefault();
      camera.yaw+=(event.key==='ArrowLeft'?-1:1)*Math.PI/8;
      return;
    }
    const delta={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]}[event.key];
    if (!delta) return;
    event.preventDefault();
    const centre={x:canvas.clientWidth/2,y:canvas.clientHeight/2};
    translate(centre,{x:centre.x+delta[0],y:centre.y+delta[1]});
  });
  return setDistance;
}

return {length,clamp,centreOf,spatialIndex,buildCityGeometry,detailedConventionBuildings,conventionCorner,createRenderer,cameraPose,projectPoint,resizeCanvas,cameraControls,defaultCamera};
})();
