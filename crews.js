
'use strict';

window.Crews = (() => {
  const SHIFTS=[
    {label:'Matin',start:0},
    {label:'Après-midi',start:240},
    {label:'Nuit',start:480}
  ];
  const SHIFT_LENGTH=240;
  const WAGE_PER_HOUR=18;
  const HIRE_COST=120;
  const shiftAt=time=>Math.floor(time/SHIFT_LENGTH);
  const seatFor=(crew,shift)=>crew.seats.find(seat=>seat.shift===shift);
  const forSlot=(game,truck,shift)=>game.crews.find(crew=>seatFor(crew,shift)?.truck===truck);

  function prepare(game) {
    game.crews ??= game.trucks.map((_,truck)=>({seats:[{truck,shift:0}],worked:[]}));
    for (const crew of game.crews) {
      crew.seats ??= crew.truck==null ? [] : [{truck:crew.truck,shift:crew.planned?.shift ?? crew.shift}];
      crew.worked ??= [];
      delete crew.truck;
      delete crew.shift;
      delete crew.planned;
      delete crew.workedDay;
    }
    game.trucks.forEach((truck,index)=>{
      if (truck.driver!==undefined) return;
      const crew=active(game,truck) || game.crews.find(team=>team.seats.some(seat=>seat.truck===index));
      truck.driver=crew && (truck.target || truck.node!==game.depot) ? game.crews.indexOf(crew) : null;
    });
  }

  function canWork(crew,slot,present=slot) {
    const worked=crew.worked;
    if (slot<=present) return worked.includes(slot) || !(worked.includes(slot-1)&&worked.includes(slot-2));
    let before=worked.includes(present-2), last=worked.includes(present-1);
    for (let cursor=present;cursor<slot;cursor++) {
      const current=worked.includes(cursor) || (!(before&&last) && Boolean(seatFor(crew,cursor%3)));
      before=last;
      last=current;
    }
    return !(before&&last);
  }

  function recordShifts(game,from,to) {
    const first=shiftAt(from), last=shiftAt(to);
    for (const crew of game.crews) {
      for (let slot=first;slot<=last;slot++) {
        if (seatFor(crew,slot%3) && !crew.worked.includes(slot) && canWork(crew,slot)) crew.worked.push(slot);
      }
      if (first!==last || crew.worked.length>4) crew.worked=crew.worked.filter(slot=>slot>=last-3);
    }
  }

  function hasTeam(game,truck) {
    const index=game.trucks.indexOf(truck);
    return index>=0 && game.crews.some(crew=>crew.seats.some(seat=>seat.truck===index));
  }

  function driver(game,truck) {
    const crew=game.crews[truck.driver];
    return crew?.seats.some(seat=>game.trucks[seat.truck]===truck) ? crew : undefined;
  }

  function driving(game,crew,except=null) {
    return game.trucks.some(truck=>truck!==except && driver(game,truck)===crew &&
      (truck.target || truck.route.length || truck.node!==game.depot));
  }

  function active(game,truck) {
    const index=game.trucks.indexOf(truck), slot=shiftAt(game.time);
    const crew=index<0?undefined:forSlot(game,index,slot%3);
    return crew && canWork(crew,slot) && !driving(game,crew,truck) ? crew : undefined;
  }

  function needsReturn(game,truck) {
    const current=driver(game,truck);
    return truck.node!==game.depot && Boolean(current && current!==active(game,truck));
  }

  function absoluteSlot(game,shift) {
    const now=shiftAt(game.time);
    return now+(shift-(now%3)+3)%3;
  }

  function eligible(game,crew,truck,shift) {
    if (crew.seats.length>=2 || seatFor(crew,shift)) return false;
    const present=shiftAt(game.time), slot=absoluteSlot(game,shift);
    if (!canWork(crew,slot,present)) return false;
    return slot!==present || !driving(game,crew,game.trucks[truck]);
  }

  function candidate(game,truck,shift) {
    const available=game.crews.filter(crew=>eligible(game,crew,truck,shift));
    // Use spare staff first, then a second shift on the same truck if possible.
    return available.find(crew=>!crew.seats.length) ||
      available.find(crew=>crew.seats.some(seat=>seat.truck===truck)) || available[0];
  }

  function cover(game,truck,shift) {
    if (!game.trucks[truck] || !SHIFTS[shift] || forSlot(game,truck,shift) ||
        game.happy<=0 || game.budget<=0) return null;
    const seat={truck,shift};
    const reserve=candidate(game,truck,shift);
    if (reserve) {
      reserve.seats.push(seat);
      return {cost:0,crew:reserve};
    }
    if (game.budget<HIRE_COST) return null;
    const crew={seats:[seat],worked:[]};
    game.crews.push(crew);
    return {cost:HIRE_COST,crew};
  }

  function canRelease(game,crew,truck,shift) {
    const seat=seatFor(crew,shift);
    if (!seat || seat.truck!==truck) return false;
    const vehicle=game.trucks[truck];
    if (driver(game,vehicle)!==crew || !driving(game,crew)) return true;
    return shift!==shiftAt(game.time)%3 && crew.seats.some(other=>other!==seat && other.truck===truck);
  }

  function release(game,crew,truck,shift) {
    if (!canRelease(game,crew,truck,shift)) return false;
    const vehicle=game.trucks[truck];
    crew.seats=crew.seats.filter(seat=>seat.truck!==truck || seat.shift!==shift);
    if (game.crews[vehicle.driver]===crew && !crew.seats.some(seat=>seat.truck===truck)) vehicle.driver=null;
    return true;
  }

  function status(game,crew) {
    const slot=shiftAt(game.time);
    if (driving(game,crew) || (seatFor(crew,slot%3) && canWork(crew,slot))) return 'service';
    if (!canWork(crew,slot)) return 'repos';
    if (crew.seats.length<2) return 'libre';
    return 'planifiee';
  }

  function wagesBetween(game,start,end) {
    let staffed=0;
    const present=shiftAt(game.time);
    for (let slot=shiftAt(start);slot<=shiftAt(end);slot++) {
      const low=slot*SHIFT_LENGTH, high=low+SHIFT_LENGTH;
      const seconds=Math.max(0,Math.min(end,high)-Math.max(start,low));
      for (const crew of game.crews) {
        if (seatFor(crew,slot%3) && canWork(crew,slot,present)) staffed+=seconds;
      }
    }
    return staffed*WAGE_PER_HOUR/30;
  }

  return {SHIFTS,WAGE_PER_HOUR,HIRE_COST,prepare,forSlot,hasTeam,canWork,recordShifts,active,driver,needsReturn,
    candidate,cover,canRelease,release,status,wagesBetween,shiftAt};
})();
