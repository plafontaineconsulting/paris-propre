
'use strict';

window.Crews = (() => {
  const SHIFTS=[
    {label:'Matin · 06 h–14 h',start:0},
    {label:'Après-midi · 14 h–22 h',start:240},
    {label:'Nuit · 22 h–06 h',start:480}
  ];
  const DAY=720;
  const SHIFT_LENGTH=240;
  const WAGE_PER_HOUR=18;
  const HIRE_COST=120;
  const MAX_CREWS=5;
  const dayAt=time=>Math.floor(time/DAY);

  function makeCrew(truck,workedDay=-1) {
    return {truck,shift:0,planned:null,workedDay};
  }

  function prepare(game) {
    game.crews ??= game.trucks.map((t,i)=>makeCrew(i,t.target ? dayAt(game.time) : -1));
  }

  function forTruck(game,truck) {
    const index=game.trucks.indexOf(truck);
    return index<0 ? undefined : game.crews.find(crew=>crew.truck===index);
  }

  function shiftFor(crew,day) {
    return crew.planned && day>=crew.planned.day ? crew.planned.shift : crew.shift;
  }

  function onDuty(crew,time) {
    if (!crew) return false;
    const day=dayAt(time);
    const start=SHIFTS[shiftFor(crew,day)].start;
    const offset=time-day*DAY;
    return offset>=start && offset<start+SHIFT_LENGTH;
  }

  function recordDeparture(game,crew) {
    if (onDuty(crew,game.time)) crew.workedDay=dayAt(game.time);
  }

  function applyPlans(game) {
    const day=dayAt(game.time);
    for (const crew of game.crews) {
      if (!crew.planned || crew.planned.day>day) continue;
      crew.shift=crew.planned.shift;
      crew.planned=null;
    }
  }

  function planShift(game,crew,shift) {
    if (!SHIFTS[shift]) return false;
    const day=dayAt(game.time);
    if (crew.workedDay===day && shift!==crew.shift) crew.planned={shift,day:day+1};
    else {
      crew.shift=shift;
      crew.planned=null;
    }
    return true;
  }

  function atDepot(game,index) {
    if (index===null) return true;
    const truck=game.trucks[index];
    return truck && truck.node===game.depot && !truck.target && !truck.route.length &&
      game.breakdown?.truck!==index;
  }

  function canAssign(game,crew,index) {
    if (crew.truck===index) return true;
    if (!atDepot(game,crew.truck) || !atDepot(game,index)) return false;
    return index===null || !game.crews.some(other=>other.truck===index);
  }

  function canHire(game) {
    return game.happy>0 && game.budget>=HIRE_COST && game.crews.length<MAX_CREWS;
  }

  function hire(game) {
    if (!canHire(game)) return null;
    const crew=makeCrew(null);
    game.crews.push(crew);
    return crew;
  }

  function nextStart(crew,time) {
    const today=dayAt(time);
    for (const day of [today,today+1]) {
      const start=day*DAY+SHIFTS[shiftFor(crew,day)].start;
      if (start>time) return start;
    }
    return null;
  }

  function wagesBetween(game,start,end) {
    let staffed=0;
    for (let day=dayAt(start);day<=dayAt(end);day++) {
      for (const crew of game.crews) {
        const shiftStart=day*DAY+SHIFTS[shiftFor(crew,day)].start;
        staffed+=Math.max(0,Math.min(end,shiftStart+SHIFT_LENGTH)-Math.max(start,shiftStart));
      }
    }
    return staffed*WAGE_PER_HOUR/30;
  }

  return {SHIFTS,SHIFT_LENGTH,DAY,WAGE_PER_HOUR,HIRE_COST,MAX_CREWS,prepare,forTruck,shiftFor,onDuty,
    recordDeparture,applyPlans,planShift,canAssign,canHire,hire,nextStart,wagesBetween,dayAt};
})();
