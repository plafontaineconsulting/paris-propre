'use strict';

window.ParisLandmarks=(()=>{
  const project=(lon,lat)=>({x:(lon-2.2955)*111320*Math.cos(48.8378*Math.PI/180),y:(48.8378-lat)*111320});
  const catalog=[
    {id:'eiffel',name:'Tour Eiffel',...project(2.29448,48.85837)},
    {id:'champ',name:'Champ-de-Mars',...project(2.2983,48.8556)},
    {id:'invalides',name:'Invalides',...project(2.3126,48.8550)},
    {id:'militaire',name:'École militaire',...project(2.30325,48.85264)},
    {id:'montparnasse',name:'Tour Montparnasse',...project(2.322,48.84211)},
    {id:'arc',name:'Arc de Triomphe',...project(2.29503,48.87379)},
    {id:'concorde',name:'Concorde',...project(2.32124,48.86563)},
    {id:'grand',name:'Grand Palais',...project(2.3125,48.86611)},
    {id:'louvre',name:'Louvre',...project(2.33583,48.86075)}
  ];
  return {catalog};
})();
