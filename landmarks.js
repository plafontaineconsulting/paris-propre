'use strict';

window.ParisLandmarks=(()=>{
  const project=(lon,lat)=>({x:(lon-2.2955)*111320*Math.cos(48.8378*Math.PI/180),y:(48.8378-lat)*111320});
  const catalog=[
    {id:'eiffel',name:'Tour Eiffel',...project(2.29448,48.85837),angle:-.55,radius:69,distance:500,heightFocus:128},
    {id:'champ',name:'Champ-de-Mars',...project(2.2983,48.8556),angle:-.65,radius:0,distance:275},
    {id:'invalides',name:'Invalides',...project(2.3126,48.8550),angle:-.10,radius:53,distance:215,heightFocus:42},
    {id:'militaire',name:'École militaire',...project(2.30325,48.85264),angle:-.61,radius:47,distance:205,heightFocus:24},
    {id:'montparnasse',name:'Tour Montparnasse',...project(2.322,48.84211),angle:-.57,radius:30,distance:335,heightFocus:95},
    {id:'arc',name:'Arc de Triomphe',...project(2.29503,48.87379),angle:.53,radius:28,distance:150},
    {id:'concorde',name:'Concorde',...project(2.32124,48.86563),angle:.35,radius:0,distance:170},
    {id:'grand',name:'Grand Palais',...project(2.3125,48.86611),angle:-.39,radius:108,distance:225},
    {id:'louvre',name:'Louvre',...project(2.33583,48.86075),angle:-.22,radius:94,distance:255,tilt:.77}
  ];
  const stone=[.91,.80,.62], cream=[.99,.91,.76], zinc=[.32,.42,.55], iron=[.30,.22,.17];
  const gold=[.89,.57,.13], glass=[.52,.79,.80], shadow=[.48,.44,.40];
  const shade=(color,value)=>color.map(c=>Math.min(1,c*value));

  function sculpt(solids,terrain,site) {
    const cos=Math.cos(site.angle),sin=Math.sin(site.angle);
    const world=([x,h,z])=>[site.x+x*cos-z*sin,h,site.y+x*sin+z*cos];
    function triangle(a,b,c,color,ground=false) {
      const buffer=ground?terrain:solids;
      buffer.push(...world(a),...color,...world(b),...color,...world(c),...color);
    }
    function quad(a,b,c,d,color,ground=false) {
      triangle(a,b,c,color,ground);
      triangle(a,c,d,color,ground);
    }
    function slab(x,z,width,depth,color) {
      quad([x-width/2,0,z-depth/2],[x+width/2,0,z-depth/2],
        [x+width/2,0,z+depth/2],[x-width/2,0,z+depth/2],color,true);
    }
    function box(x,z,w,d,bottom,top,color) {
      const ring=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
      const at=(i,h)=>[ring[i][0],h,ring[i][1]];
      quad(at(0,top),at(1,top),at(2,top),at(3,top),shade(color,1.12));
      for(let i=0;i<4;i++) {
        const j=(i+1)%4;
        quad(at(i,bottom),at(j,bottom),at(j,top),at(i,top),shade(color,i%2?.83:1));
      }
    }
    function tier(x,z,profile,color,sides=16) {
      const at=(ring,i)=>[x+Math.cos(i*2*Math.PI/sides)*ring[0],ring[1],z+Math.sin(i*2*Math.PI/sides)*ring[0]];
      for(let r=1;r<profile.length;r++) {
        for(let i=0;i<sides;i++) {
          quad(at(profile[r-1],i),at(profile[r-1],i+1),at(profile[r],i+1),at(profile[r],i),
            shade(color,.67+.32*(1+Math.cos(i*2*Math.PI/sides))*.5));
        }
      }
      const top=profile[profile.length-1];
      for(let i=0;i<sides;i++) triangle([x,top[1],z],at(top,i),at(top,i+1),color);
    }
    function beam(a,b,width,color) {
      const dx=b[0]-a[0],dz=b[2]-a[2],span=Math.hypot(dx,dz)||1;
      const ux=dz/span*width/2,uz=-dx/span*width/2;
      const side=(p,s)=>[p[0]+s*ux,p[1],p[2]+s*uz];
      quad(side(a,-1),side(a,1),side(b,1),side(b,-1),color);
      const crossSide=(p,s)=>[p[0]+s*width/2,p[1],p[2]];
      quad(crossSide(a,-1),crossSide(a,1),crossSide(b,1),crossSide(b,-1),shade(color,.81));
    }
    function wings(x,z,w,d,h) {
      box(x,z,w,d,0,h,stone);
      box(x,z,w+.6,d+.6,h-1,h+.25,cream);
      box(x,z,w*.94,d*.80,h,h+3,zinc);
      const count=Math.floor(w/4.5);
      for(let i=1;i<count;i++) {
        const px=x-w/2+i*w/count;
        for(const side of [-1,1]) {
          const wall=z+side*(d/2+.18);
          quad([px-1,h*.35,wall],[px+1,h*.35,wall],[px+1,h*.73,wall],[px-1,h*.73,wall],zinc);
        }
      }
    }
    function tower() {
      const levels=[[57,0],[49,23],[37,57],[29,84],[20,116],[16,149],[12,183],[9,215],[6.5,248],[5,275],[2.5,301],[.75,324]];
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
      const at=([radius,h],i)=>[corners[i][0]*radius,h,corners[i][1]*radius];
      for(let k=1;k<levels.length;k++) {
        const low=levels[k-1], high=levels[k];
        for(let i=0;i<4;i++) {
          const j=(i+1)%4;
          beam(at(low,i),at(high,i),k<4?5.4:2.4,iron);
          if (k>1) {
            beam(at(low,i),at(high,j),k<4?2.3:1.45,iron);
            beam(at(low,j),at(high,i),k<4?2.3:1.45,iron);
            beam(at(high,i),at(high,j),2.3,iron);
          }
        }
      }
      for(const [w,h] of [[76,57],[45,116],[13,276]]) {
        box(0,0,w,w,h-2,h+2,[.39,.31,.23]);
        box(0,0,w+2,w+2,h+1,h+2,iron);
      }
      for(const side of [-1,1]) {
        for(let i=0;i<10;i++) {
          const angle=t=>Math.PI*t/10;
          const p=t=>[49*Math.cos(angle(t)),7+37*Math.sin(angle(t)),side*41];
          const q=t=>[side*41,7+37*Math.sin(angle(t)),49*Math.cos(angle(t))];
          beam(p(i),p(i+1),2.9,iron);
          beam(q(i),q(i+1),2.9,iron);
        }
      }
      box(0,0,1.35,1.35,318,330,iron);
    }
    function arch() {
      slab(0,0,65,41,[.72,.69,.63]);
      for(const x of [-18,18]) box(x,0,14,22,0,39,stone);
      box(0,0,50,23,37,48,cream);
      box(0,0,50.7,23.7,44,46,shade(stone,.91));
      box(0,0,49,22,48,50,stone);
      for (const z of [-11.03,11.03]) {
        for(let i=0;i<14;i++) {
          const point=j=>[11.1*Math.cos(j*Math.PI/14),20+13*Math.sin(j*Math.PI/14),z];
          const a=point(i),b=point(i+1);
          quad(a,b,[b[0],38,z],[a[0],38,z],stone);
        }
        for(const x of [-18,18]) {
          quad([x-3,7,z],[x+3,7,z],[x+3,24,z],[x-3,24,z],shade(stone,.88));
          quad([x-5,25,z],[x+5,25,z],[x+5,29,z],[x-5,29,z],cream);
        }
      }
    }
    function invalides() {
      slab(0,0,107,112,[.84,.77,.62]);
      wings(-45,-28,52,29,17);
      wings(45,-28,52,29,17);
      wings(0,-52,128,26,19);
      box(0,0,44,47,0,29,stone);
      box(0,4,43,48,20,24,cream);
      for(let x=-15;x<=15;x+=5) tier(x,24,[[1.25,2],[.86,22]],cream,8);
      tier(0,0,[[19,27],[19,34],[16,38],[16,47]],stone);
      tier(0,0,[[16,47],[15.7,51],[14.5,56],[12.5,61],[9,65],[5,69],[3,70]],gold,20);
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6, a=[Math.cos(angle)*15.9,47,Math.sin(angle)*15.9];
        beam(a,[a[0]*.78,61,a[2]*.78],.65,[.99,.76,.35]);
      }
      tier(0,0,[[3.2,69],[3.2,74],[1.2,78],[.35,86]],gold,12);
    }
    function palace() {
      wings(0,-37,160,20,22); wings(0,37,160,20,22);
      box(-79,0,21,59,0,29,stone);
      box(79,0,21,59,0,29,stone);
      const rib=(x,i)=>[x,22+26*Math.sin(i*Math.PI/12),29*Math.cos(i*Math.PI/12)];
      for(let i=0;i<12;i++) quad(rib(-73,i),rib(73,i),rib(73,i+1),rib(-73,i+1),shade(glass,.80+i%3*.065));
      for(let x=-72;x<=72;x+=12) for(let i=0;i<12;i++) beam(rib(x,i),rib(x,i+1),.7,[.28,.45,.40]);
      for(let i=2;i<12;i+=2) beam(rib(-73,i),rib(73,i),.55,[.29,.49,.42]);
      tier(0,0,[[18,43],[17,51],[12,58],[4,62],[1,65]],glass,16);
    }
    function concorde() {
      slab(0,0,150,108,[.84,.78,.67]);
      box(0,0,8,8,0,2.4,cream);
      box(0,0,5,5,2.4,6,[.66,.47,.40]);
      tier(0,0,[[2.15,6],[1.28,27]], [.78,.56,.47],4);
      tier(0,0,[[1.29,27],[.05,31]],gold,4);
      for(const x of [-42,42]) {
        tier(x,0,[[10,.1],[10,1.1]], [.36,.54,.51],16);
        tier(x,0,[[7.9,1.12],[7.9,1.17]], [.38,.72,.74],16);
        tier(x,0,[[3,1],[3,3.8],[5.3,4.2],[1,6.1]], [.32,.51,.47],12);
      }
    }
    function louvre() {
      slab(0,0,145,116,[.87,.81,.72]);
      wings(0,-51,148,19,21); wings(0,51,148,19,21);
      for(const x of [-69,69]) {
        wings(x,0,20,81,18);
        for(const z of [-45,45]) {
          box(x,z,23,24,0,29,stone);
          tier(x,z,[[14,29],[12,36],[6,42]],zinc,4);
        }
      }
      const bases=[[-17,0,-17],[17,0,-17],[17,0,17],[-17,0,17]], peak=[0,21.5,0];
      for(let i=0;i<4;i++){
        const a=bases[i],b=bases[(i+1)%4];
        triangle(a,b,peak,shade(glass,.78+(i%2)*.13));
        beam(a,peak,.37,[.79,.88,.84]);
        for(let step=1;step<5;step++){
          const t=step/5, mix=p=>[p[0]*(1-t),peak[1]*t,p[2]*(1-t)];
          beam(mix(a),mix(b),.25,[.76,.86,.81]);
        }
      }
    }
    function militaire() {
      slab(0,17,134,94,[.87,.80,.65]);
      wings(-45,-8,57,20,19);
      wings(45,-8,57,20,19);
      box(0,-8,34,32,0,28,stone);
      box(0,-8,32,28,28,30,cream);
      tier(0,-8,[[17,30],[14,34],[7,43],[1,46]],zinc,4);
      for(let x=-13.5;x<=13.5;x+=3) tier(x,11,[[.68,2],[.52,25]],cream,8);
      box(0,10,35,3,25,28,cream);
      for(const z of [8.6,11.4]) triangle([-17.5,28,z],[17.5,28,z],[0,34,z],cream);
    }
    function montparnasse() {
      const corners=[[-26,-13],[26,-13],[31,-8],[31,8],[26,13],[-26,13],[-31,8],[-31,-8]];
      const glass=[.22,.31,.36], ribs=[.49,.54,.56];
      const at=(i,h)=>[corners[i][0],h,corners[i][1]];
      for(let i=0;i<corners.length;i++) {
        const j=(i+1)%corners.length;
        quad(at(i,0),at(j,0),at(j,206),at(i,206),shade(glass,i%3*.2+.87));
        for(let h=12;h<204;h+=4.5) {
          const wall=n=>[corners[n][0]*1.004,h,corners[n][1]*1.004];
          const a=wall(i),b=wall(j);
          quad(a,b,[b[0],h+.35,b[2]],[a[0],h+.35,a[2]],ribs);
        }
        triangle([0,206,0],at(i,206),at(j,206),[.34,.40,.42]);
      }
      box(0,0,49,21,206,210,[.51,.59,.60]);
    }
    function gardens() {
      slab(0,0,31,255,[.70,.81,.48]);
      slab(0,0,5,260,[.88,.80,.63]);
      for(const x of [-21,21]) for(let z=-122;z<=122;z+=17) {
        box(x,z,.6,.6,0,4.1,[.42,.30,.21]);
        tier(x,z,[[1.8,2.8],[3.5,4.9],[2.6,6.5],[.4,8]],[.38,.64,.26],7);
      }
    }
    ({eiffel:tower,arc:arch,invalides,grand:palace,concorde,louvre,militaire,montparnasse,champ:gardens})[site.id]();
  }

  return {catalog,sculpt};
})();
