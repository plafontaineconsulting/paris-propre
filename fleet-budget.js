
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
    game.maintenanceSeed ??= Math.floor(Math.random()*4294967296);
    for (const truck of game.trucks) prepareTruck(game,truck);
  }

  function canBuy(game) {
    return game.happy>0 && game.budget>=TRUCK_COST && game.trucks.length<MAX_TRUCKS;
  }

  function isStopped(game,truck) {
    return Boolean(game.breakdown && game.trucks[game.breakdown.truck]===truck);
  }

  function hasRevision(game,truck) {
    return Boolean(game.garage && game.trucks[game.garage.truck]===truck);
  }

  function inGarage(game,truck) {
    return hasRevision(game,truck) && game.garage.readyAt!==null;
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
    game.breakdown={truck:index,readyAt:game.time+WORKSHOP_WAIT};
    return index;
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

  function finishWaitingRepair(game) {
    if (!game.breakdown || game.time<game.breakdown.readyAt) return null;
    return finishRepair(game);
  }

  function repairExpress(game) {
    if (!game.breakdown || game.budget<EXPRESS_COST || game.happy<=0) return null;
    return finishRepair(game);
  }

  function revisionBlock(game,truck) {
    if (game.garage) return 'La seule place est réservée.';
    if (isStopped(game,truck)) return 'Dépanne ce camion avant de réserver une révision.';
    if (truck.condition>=99.95) return 'Ce camion est déjà en bon état.';
    if (game.happy<=0 || game.budget<REVISION_COST) return 'Budget insuffisant pour la révision.';
    return '';
  }

  function bookRevision(game,index) {
    if (revisionBlock(game,game.trucks[index])) return false;
    game.garage={truck:index,readyAt:null};
    return true;
  }

  function enterGarage(game,truck) {
    if (!hasRevision(game,truck) || inGarage(game,truck)) return false;
    game.garage.readyAt=game.time+REVISION_TIME;
    return true;
  }

  function finishRevision(game) {
    if (!game.garage || game.garage.readyAt===null || game.time<game.garage.readyAt) return null;
    const {truck:index}=game.garage;
    const truck=game.trucks[index];
    truck.condition=100;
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

  return {STARTING_BUDGET,TRUCK_COST,EXPRESS_COST,MAX_TRUCKS,EXTRA_COST_PER_HOUR,REVISION_COST,REVISION_TIME,
    prepare,prepareTruck,canBuy,isStopped,hasRevision,inGarage,riskPerKm,recordMovement,maintenancePerHour,
    finishWaitingRepair,repairExpress,revisionBlock,bookRevision,enterGarage,finishRevision,marker};
})();
