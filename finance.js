
'use strict';

window.Finance = (() => {
  const TANK=20;
  const LITRES_PER_METRE=.008;
  const PRICE_PER_LITRE=2;
  const WAGE_CYCLE=60;  // 120 minutes on the game clock
  const FUEL_CYCLE=45;  // 90 minutes on the game clock
  const columns=['collecte','salaires','carburant','entretien','achats','depannages','revisions','recrutement','primes','aides'];

  function prepare(game) {
    game.finance ??= {
      opening:game.budget,
      totals:Object.fromEntries(columns.map(name=>[name,0])),
      wages:{due:game.time+WAGE_CYCLE,pending:0},
      fuel:{due:game.time+FUEL_CYCLE,pending:0},
      fuelRate:0
    };
    for (const name of columns) game.finance.totals[name] ??= 0;
    for (const truck of game.trucks) truck.fuel ??= TANK;
  }

  function post(game, column, amount) {
    game.budget+=(column==='collecte' || column==='aides') ? amount : -amount;
    game.finance.totals[column]+=amount;
  }

  function fill(truck,capacity=TANK) {
    truck.fuel=capacity;
  }

  function useFuel(truck, metres) {
    truck.fuel=Math.max(0,truck.fuel-metres*LITRES_PER_METRE);
  }

  function fuelMoney(metres) {
    return metres*LITRES_PER_METRE*PRICE_PER_LITRE;
  }

  function metresLeft(truck) {
    return truck.fuel/LITRES_PER_METRE;
  }

  function advance(game, delta, metres, maintenancePerHour) {
    if (delta<=0) return [];
    const fuelRate=fuelMoney(metres)/delta;
    const invoices=[];
    function accrue(account,column,cost,period) {
      let cursor=game.time-delta;
      while (account.due<=game.time+1e-8) {
        account.pending+=cost(cursor,account.due);
        if (account.pending>.0001) {
          post(game,column,account.pending);
          invoices.push({column,amount:account.pending});
        }
        account.pending=0;
        cursor=account.due;
        account.due+=period;
      }
      account.pending+=cost(cursor,game.time);
    }
    const {wages,fuel}=game.finance;
    accrue(wages,'salaires',(a,b)=>window.Crews.wagesBetween(game,a,b),WAGE_CYCLE);
    accrue(fuel,'carburant',(a,b)=>fuelRate*Math.max(0,b-a),FUEL_CYCLE);
    game.finance.fuelRate+=(fuelRate-game.finance.fuelRate)*(1-Math.exp(-delta/8));
    if (maintenancePerHour>0) post(game,'entretien',delta*maintenancePerHour/30);
    return invoices;
  }

  function forecasts(game) {
    const {wages,fuel,fuelRate}=game.finance;
    const wageTime=Math.max(0,wages.due-game.time), fuelTime=Math.max(0,fuel.due-game.time);
    return {
      wages:{time:wageTime,period:WAGE_CYCLE,amount:wages.pending+window.Crews.wagesBetween(game,game.time,wages.due)},
      fuel:{time:fuelTime,period:FUEL_CYCLE,amount:fuel.pending+fuelTime*fuelRate}
    };
  }

  return {TANK,LITRES_PER_METRE,prepare,post,fill,useFuel,fuelMoney,metresLeft,advance,forecasts};
})();
