
'use strict';

window.Crews = (() => {
  const SHIFTS=[
    {label:'Matin',start:0},
    {label:'Après-midi',start:240},
    {label:'Nuit',start:480}
  ];
  const DAY=720;
  const SHIFT_LENGTH=240;
  const WAGE_PER_HOUR=18;
  const HIRE_COST=120;

  function prepare(game) {
    game.crews ??= game.trucks.map((_,truck)=>({truck,shift:0}));
    // A planned slot from the earlier team editor is now a confirmed slot.
    for (const crew of game.crews) {
      if (crew.planned) crew.shift=crew.planned.shift;
      delete crew.planned;
      delete crew.workedDay;
    }
    game.trucks.forEach((truck,index)=>{
      if (truck.driver!==undefined) return;
      const crew=active(game,truck) || forSlot(game,index,0) || game.crews.find(team=>team.truck===index);
      truck.driver=crew && (truck.target || truck.node!==game.depot) ? game.crews.indexOf(crew) : null;
    });
  }

  function forSlot(game,truck,shift) {
    return game.crews.find(crew=>crew.truck===truck && crew.shift===shift);
  }

  function onDuty(crew,time) {
    if (!crew || crew.truck===null) return false;
    const start=SHIFTS[crew.shift].start;
    const offset=time%DAY;
    return offset>=start && offset<start+SHIFT_LENGTH;
  }

  function active(game,truck) {
    const index=game.trucks.indexOf(truck);
    const shift=Math.floor((game.time%DAY)/SHIFT_LENGTH);
    return index<0 ? undefined : forSlot(game,index,shift);
  }

  function driver(game,truck) {
    const crew=game.crews[truck.driver];
    return crew && game.trucks[crew.truck]===truck ? crew : undefined;
  }

  function needsReturn(game,truck) {
    const current=driver(game,truck);
    return truck.node!==game.depot && Boolean(current && current!==active(game,truck));
  }

  function available(game) {
    return game.crews.some(crew=>crew.truck===null);
  }

  function cover(game,truck,shift) {
    if (!game.trucks[truck] || !SHIFTS[shift] || forSlot(game,truck,shift) ||
        game.happy<=0 || game.budget<=0) return null;
    const reserve=game.crews.find(crew=>crew.truck===null);
    if (reserve) {
      reserve.truck=truck;
      reserve.shift=shift;
      return {cost:0};
    }
    if (game.budget<HIRE_COST) return null;
    game.crews.push({truck,shift});
    return {cost:HIRE_COST};
  }

  function canRelease(game,crew) {
    if (!crew || crew.truck===null) return false;
    const truck=game.trucks[crew.truck];
    const parked=truck.node===game.depot && !truck.target && !truck.route.length;
    return parked || driver(game,truck)!==crew;
  }

  function release(game,crew) {
    if (!canRelease(game,crew)) return false;
    const truck=game.trucks[crew.truck];
    if (driver(game,truck)===crew) truck.driver=null;
    crew.truck=null;
    return true;
  }

  function wagesBetween(game,start,end) {
    let staffed=0;
    for (let day=Math.floor(start/DAY);day<=Math.floor(end/DAY);day++) {
      for (const crew of game.crews) {
        if (crew.truck===null) continue;
        const shiftStart=day*DAY+SHIFTS[crew.shift].start;
        staffed+=Math.max(0,Math.min(end,shiftStart+SHIFT_LENGTH)-Math.max(start,shiftStart));
      }
    }
    return staffed*WAGE_PER_HOUR/30;
  }

  return {SHIFTS,WAGE_PER_HOUR,HIRE_COST,prepare,forSlot,onDuty,active,driver,needsReturn,
    available,cover,canRelease,release,wagesBetween};
})();
