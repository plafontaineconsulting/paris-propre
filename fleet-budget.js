
'use strict';

window.FleetBudget = (() => {
  const STARTING_BUDGET=1450;
  const TRUCK_COST=900;
  const EXPRESS_COST=650;
  const MAX_TRUCKS=5;
  const FIRST_BREAKDOWN=36;
  const WORKSHOP_WAIT=52;
  const BREAKDOWN_INTERVAL=125;
  const EXTRA_COST_PER_HOUR=54;

  function prepare(game) {
    game.breakdown ??= null;
    game.nextBreakdown ??= game.time+FIRST_BREAKDOWN;
  }

  function canBuy(game) {
    return game.happy>0 && game.budget>=TRUCK_COST && game.trucks.length<MAX_TRUCKS;
  }

  function isStopped(game,truck) {
    return Boolean(game.breakdown && game.trucks[game.breakdown.truck]===truck);
  }

  function runningCost(count) {
    // The game clock advances two minutes per simulation second.
    return .1*count + Math.max(0,count-2)*EXTRA_COST_PER_HOUR/30;
  }

  function finishRepair(game) {
    const {truck}=game.breakdown;
    game.breakdown=null;
    game.nextBreakdown=game.time+BREAKDOWN_INTERVAL;
    return truck;
  }

  function update(game) {
    if (game.breakdown) {
      if (game.time>=game.breakdown.readyAt) return {kind:'ready',truck:finishRepair(game)};
      return null;
    }
    if (game.time<game.nextBreakdown) return null;
    const busy=game.trucks.findIndex(truck=>truck.target);
    const truck=Math.max(0,busy);
    game.breakdown={truck,readyAt:game.time+WORKSHOP_WAIT};
    return {kind:'stopped',truck};
  }

  function repairExpress(game) {
    if (!game.breakdown || game.budget<EXPRESS_COST || game.happy<=0) return null;
    game.budget-=EXPRESS_COST;
    return finishRepair(game);
  }

  return {STARTING_BUDGET,TRUCK_COST,EXPRESS_COST,MAX_TRUCKS,EXTRA_COST_PER_HOUR,
    prepare,canBuy,isStopped,runningCost,update,repairExpress};
})();
