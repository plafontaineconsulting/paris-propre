'use strict';

window.Sectors=(()=>{
  const AREAS=[
    {id:'convention',name:'Convention',center:{x:0,y:95}},
    {id:'lecourbe',name:'Lecourbe',center:{x:-100,y:-225}}
  ];
  const GOAL=5;
  const REWARD=240;

  // This is a service boundary for the game, rather than a city district boundary.
  function forPoint(point) {
    return point.y < -115 ? 'lecourbe' : 'convention';
  }

  function isOpen(game,id) {
    return id==='convention' || (id==='lecourbe' && Boolean(game.sectorService?.lecourbeOpen));
  }

  function recordEmpty(game,index) {
    const service=game.sectorService;
    if (!service?.lecourbeOpen || game.bins[index].sector!=='lecourbe') return false;
    if (service.emptied.length>=GOAL || service.emptied.includes(index)) return false;
    service.emptied.push(index);
    return service.emptied.length===GOAL;
  }

  function status(game,id) {
    const bins=game.bins.filter(bin=>bin.sector===id);
    const urgent=bins.filter(bin=>bin.amount>=80).length;
    const fill=bins.length ? bins.reduce((sum,bin)=>sum+bin.amount,0)/bins.length : 0;
    const staffed=game.trucks.filter(truck=>truck.sector===id && truck.auto &&
      !window.FleetBudget.isStopped(game,truck) && !window.FleetBudget.inGarage(game,truck) &&
      window.Crews.active(game,truck) && !window.ServiceMail.blocked(game)).length;
    return {urgent,fill,staffed};
  }

  return {AREAS,GOAL,REWARD,forPoint,isOpen,recordEmpty,status};
})();
