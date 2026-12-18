
'use strict';

window.FleetBudget = (() => {
  const STARTING_BUDGET=1450;
  const TRUCK_COST=900;
  const EXPRESS_COST=650;
  const MAX_TRUCKS=5;
  const WORKSHOP_WAIT=52;
  const EXTRA_COST_PER_HOUR=54;
  const REVISION_COST=180;
  const REVISION_TIME=24;
  const TOW_COST=Math.round(REVISION_COST*1.2);
  const FUEL_TOW_COST=TOW_COST-REVISION_COST;
  const WEAR_PER_KM=12;

  function newThreshold(game) {
    game.maintenanceSeed=(Math.imul(game.maintenanceSeed,1664525)+1013904223)>>>0;
    return -Math.log((game.maintenanceSeed+1)/4294967297);
  }

  function prepareTruck(game,truck) {
    truck.condition ??= 100;
    truck.sinceService ??= 0;
    truck.breakdownRisk ??= 0;
    truck.failureThreshold ??= newThreshold(game);
  }

  function prepare(game) {
    game.breakdown ??= null;
    game.garage ??= null;
    game.garageQueue ??= [];
    if (game.garage?.readyAt===null) {
      game.garageQueue.unshift(game.garage.truck);
      game.garage=null;
    }
    game.maintenanceSeed ??= Math.floor(Math.random()*4294967296);
    for (const truck of game.trucks) prepareTruck(game,truck);
  }

  function limit(game) {
    return game.sectorService?.fullCity?12:MAX_TRUCKS;
  }

  function canBuy(game) {
    return game.happy>0 && game.budget>=TRUCK_COST && game.trucks.length<limit(game);
  }

  function isStopped(game,truck) {
    return Boolean(truck.outOfFuel || truck.awaitingRepair || game.trucks[game.breakdown?.truck]===truck);
  }

  function hasRevision(game,truck) {
    return inGarage(game,truck) || game.garageQueue.includes(game.trucks.indexOf(truck));
  }

  function inGarage(game,truck) {
    return game.trucks[game.garage?.truck]===truck;
  }

  function riskRate(condition) {
    return .004+.43*((100-condition)/100)**3;
  }

  function riskPerKm(truck) {
    return 1-Math.exp(-riskRate(truck.condition));
  }

  function recordMovement(game,truck,metres) {
    if (metres<=0) return null;
    const km=metres/1000;
    const before=truck.condition;
    truck.condition=Math.max(0,before-WEAR_PER_KM*km);
    truck.sinceService+=metres;
    truck.breakdownRisk+=riskRate((before+truck.condition)/2)*km;
    if (game.breakdown || truck.breakdownRisk<truck.failureThreshold) return null;
    const index=game.trucks.indexOf(truck);
    if (index<0) return null;
    game.breakdown={truck:index,readyAt:null};
    return index;
  }

  function promoteFuelStop(game) {
    if (game.breakdown) return;
    const index=game.trucks.findIndex(truck=>truck.outOfFuel);
    if (index!==-1) game.breakdown={truck:index,cause:'fuel',readyAt:null};
  }

  function maintenancePerHour(count) {
    return Math.max(0,count-2)*EXTRA_COST_PER_HOUR;
  }

  function resetBreakdownRisk(game,truck) {
    truck.breakdownRisk=0;
    truck.failureThreshold=newThreshold(game);
  }

  function finishRepair(game) {
    const {truck:index}=game.breakdown;
    const truck=game.trucks[index];
    game.breakdown=null;
    truck.condition=Math.max(truck.condition,35);
    resetBreakdownRisk(game,truck);
    return index;
  }

  function towPrice(game) {
    if (game.breakdown?.cause==='fuel' || game.garageQueue.includes(game.breakdown?.truck)) return FUEL_TOW_COST;
    return TOW_COST;
  }

  function finishWaitingRepair(game) {
    const incident=game.breakdown;
    if (!incident || incident.tow) return null;
    if (game.budget>=towPrice(game)) {
      incident.readyAt=null;
      return null;
    }
    incident.readyAt ??= game.time+WORKSHOP_WAIT;
    return incident.cause!=='fuel' && game.time>=incident.readyAt ? finishRepair(game) : null;
  }

  function repairExpress(game) {
    if (!game.breakdown || game.breakdown.tow || game.breakdown.cause==='fuel' || game.budget<EXPRESS_COST || game.happy<=0) return null;
    return finishRepair(game);
  }

  function startTow(game,map,free=false) {
    const incident=game.breakdown;
    if (!incident || incident.tow || game.happy<=0) return false;
    const canPay=game.budget>=towPrice(game);
    if (free ? canPay || incident.cause!=='fuel' || incident.readyAt==null || game.time<incident.readyAt : !canPay) return false;
    const truck=game.trucks[incident.truck];
    const pickup={x:truck.x,y:truck.y};
    const junction=map.nodes[truck.node];
    const betweenNodes=Math.hypot(pickup.x-junction.x,pickup.y-junction.y)>.01;
    const exit=betweenNodes ? truck.route[0] : truck.node;
    const road=(from,to)=>window.Traffic.findRoute(map.adj,from,to,game.jam);
    const outward=road(game.depot,truck.node);
    const inward=road(exit,game.depot);
    if (!outward || !inward) return false;
    incident.tow={...map.nodes[game.depot],leg:'out',route:[...outward.map(i=>map.nodes[i]),pickup],
      inbound:[...(betweenNodes?[map.nodes[exit]]:[]),...inward.map(i=>map.nodes[i])]};
    incident.readyAt=null;
    if (incident.cause!=='fuel') game.garageQueue=game.garageQueue.filter(index=>index!==incident.truck);
    return true;
  }

  function advanceTow(game,dt) {
    const incident=game.breakdown;
    const tow=incident?.tow;
    if (!tow) return null;
    while (tow.route.length && dt>0) {
      const next=tow.route[0];
      const distance=Math.hypot(next.x-tow.x,next.y-tow.y);
      const speed=tow.leg==='out'?23:17;
      if (distance>dt*speed) {
        const part=dt*speed/distance;
        tow.x+=(next.x-tow.x)*part;
        tow.y+=(next.y-tow.y)*part;
        return null;
      }
      tow.x=next.x;
      tow.y=next.y;
      tow.route.shift();
      dt-=distance/speed;
    }
    if (tow.route.length) return null;
    if (tow.leg==='out') {
      tow.leg='back';
      tow.route=tow.inbound;
      delete tow.inbound;
      const truck=game.trucks[incident.truck];
      if (incident.cause==='fuel' && truck.target?.kind==='bin' && !truck.returnRequested) {
        truck.suspendedStops ??= [];
        truck.suspendedStops.push(truck.target);
      }
      truck.route=[];
      truck.target=null;
      truck.driver=null;
      return null;
    }
    const index=incident.truck;
    game.breakdown=null;
    const truck=game.trucks[index];
    if (incident.cause==='fuel') truck.outOfFuel=false;
    else {
      truck.awaitingRepair=true;
      game.garageQueue.push(index);
    }
    return index;
  }

  function revisionBlock(game,truck) {
    if (hasRevision(game,truck)) return 'Révision déjà prévue.';
    if (isStopped(game,truck)) return 'Les options de dépannage sont dans Caisse › Achats.';
    if (truck.condition>=99.95) return 'Ce camion est déjà en bon état.';
    if (game.happy<=0 || game.budget<REVISION_COST) return 'Budget insuffisant pour la révision.';
    return '';
  }

  function bookRevision(game,index) {
    if (revisionBlock(game,game.trucks[index])) return false;
    game.garageQueue.push(index);
    return true;
  }

  function enterGarage(game,truck) {
    const index=game.trucks.indexOf(truck);
    if (game.garage || truck.node!==game.depot || truck.target || !game.garageQueue.includes(index)) return false;
    game.garageQueue=game.garageQueue.filter(queued=>queued!==index);
    game.garage={truck:index,readyAt:game.time+REVISION_TIME};
    return true;
  }

  function finishRevision(game) {
    if (!game.garage || game.garage.readyAt===null || game.time<game.garage.readyAt) return null;
    const {truck:index}=game.garage;
    const truck=game.trucks[index];
    truck.condition=100;
    truck.awaitingRepair=false;
    truck.sinceService=0;
    resetBreakdownRisk(game,truck);
    game.garage=null;
    return index;
  }

  const markers={
    good:{key:'good',name:'Bon état',color:'#197954'},
    watch:{key:'watch',name:'À surveiller',color:'#93610a'},
    worn:{key:'worn',name:'Usé',color:'#b24052'},
    stopped:{key:'stopped',name:'Immobilisé',color:'#6e4aa7'}
  };

  function marker(game,truck) {
    const key=isStopped(game,truck)||inGarage(game,truck) ? 'stopped' :
      truck.condition>=75 ? 'good' : truck.condition>=50 ? 'watch' : 'worn';
    return markers[key];
  }

  return {STARTING_BUDGET,TRUCK_COST,EXPRESS_COST,MAX_TRUCKS,EXTRA_COST_PER_HOUR,REVISION_COST,REVISION_TIME,TOW_COST,
    prepare,prepareTruck,canBuy,limit,isStopped,hasRevision,inGarage,riskPerKm,recordMovement,maintenancePerHour,
    finishWaitingRepair,repairExpress,promoteFuelStop,towPrice,startTow,advanceTow,revisionBlock,bookRevision,enterGarage,finishRevision,marker};
})();
