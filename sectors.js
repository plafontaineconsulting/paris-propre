'use strict';

window.Sectors=(()=>{
  const AREAS=[
    {id:'convention',name:'Convention',center:{x:0,y:95}},
    {id:'lecourbe',name:'Lecourbe',center:{x:-100,y:-225}},
    {id:'brassens',name:'Georges-Brassens',center:{x:324,y:662}},
    ...(window.PARIS_NETWORK?.areas??[])
  ];
  const GOAL=5;
  const REWARD=240;

  // This is a service boundary for the game, rather than a city district boundary.
  function forPoint(point) {
    return point.sector ?? (point.y < -115 ? 'lecourbe' : 'convention');
  }

  function isOpen(game,id) {
    return id==='convention' || (id==='lecourbe' && Boolean(game.sectorService?.lecourbeOpen)) ||
      (id==='brassens' && Boolean(game.sectorService?.brassensOpen)) ||
      (id?.startsWith('paris-') && Boolean(game.sectorService?.fullCity));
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

  function reinforcement(game,reports,evaluate) {
    const target=reports[0];
    if (!target?.urgent) return null;
    const originOf=truck=>reports.find(report=>report.id===truck.sector);
    const candidates=game.trucks.flatMap((truck,index)=>{
      if (truck.sector===target.id && truck.auto) return [];
      const source=originOf(truck);
      const takesService=Boolean(source && truck.auto);
      // Prefer free vehicles, then protect the last active truck in the other sector.
      const cost=takesService?(source.staffed<=1?2:1):0;
      return [{truck,index,cost,takesService,...evaluate(truck,index,target.id)}];
    });
    const ready=candidates.filter(item=>item.ready)
      .sort((a,b)=>a.cost-b.cost || a.delay-b.delay || a.index-b.index)[0];
    const waiting=candidates.filter(item=>!item.ready)
      .sort((a,b)=>(a.at??Infinity)-(b.at??Infinity) || a.index-b.index)[0];
    if (!ready) return {target,waiting};
    const impact=AREAS.filter(area=>reports.some(report=>report.id===area.id)).map(area=>{
      const before=reports.find(report=>report.id===area.id).staffed;
      const change=area.id===target.id?1:ready.takesService && ready.truck.sector===area.id?-1:0;
      return {id:area.id,name:area.name,before,after:Math.max(0,before+change)};
    });
    return {target,ready,impact};
  }

  return {AREAS,GOAL,REWARD,forPoint,isOpen,recordEmpty,status,reinforcement};
})();
