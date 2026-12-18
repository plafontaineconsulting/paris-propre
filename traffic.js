
'use strict';

window.Traffic = (() => {
  const JAM_FACTOR = .28;
  const keyOf = (a,b) => a<b ? a+':'+b : b+':'+a;

  function speedFactor(jam, a, b) {
    return jam?.links[keyOf(a,b)] ? JAM_FACTOR : 1;
  }

  function routeQueue() {
    const heap=[];
    let order=0;
    // The latest entry wins an exact tie, as in the previous stable sort and pop.
    const before=(a,b)=>a.cost<b.cost || (a.cost===b.cost && a.order>b.order);
    return {
      get length() { return heap.length; },
      push(node,cost) {
        const entry={node,cost,order:order++};
        let index=heap.length;
        while (index>0) {
          const parent=(index-1)>>1;
          if (!before(entry,heap[parent])) break;
          heap[index]=heap[parent];
          index=parent;
        }
        heap[index]=entry;
      },
      pop() {
        const first=heap[0],last=heap.pop();
        if (!heap.length) return first;
        let index=0;
        while (index*2+1<heap.length) {
          const left=index*2+1,right=left+1;
          const child=right<heap.length && before(heap[right],heap[left])?right:left;
          if (!before(heap[child],last)) break;
          heap[index]=heap[child];
          index=child;
        }
        heap[index]=last;
        return first;
      }
    };
  }

  function search(graph, start, destination, jam) {
    const distance=new Float64Array(graph.length).fill(Infinity);
    const previous=new Int32Array(graph.length).fill(-1);
    const queue=routeQueue();
    queue.push(start,0);
    distance[start]=0;
    while (queue.length) {
      const {cost,node}=queue.pop();
      if (cost!==distance[node]) continue;
      if (node===destination) break;
      for (const edge of graph[node]) {
        const estimate=cost+edge.d/speedFactor(jam,node,edge.to);
        if (estimate>=distance[edge.to]) continue;
        distance[edge.to]=estimate;
        previous[edge.to]=node;
        queue.push(edge.to,estimate);
      }
    }
    return {distance,previous};
  }

  function findRoute(graph,start,destination,jam=null) {
    if (start===destination) return [];
    const {distance,previous}=search(graph,start,destination,jam);
    if (!Number.isFinite(distance[destination])) return null;
    const route=[];
    for (let cursor=destination;cursor!==start;cursor=previous[cursor]) route.push(cursor);
    return route.reverse();
  }

  function distancesTo(graph,destination) {
    const reverse=graph.map(()=>[]);
    for (let from=0;from<graph.length;from++) {
      for (const {to,d} of graph[from]) reverse[to].push({to:from,d});
    }
    return search(reverse,destination,null,null).distance;
  }

  function startJam(map, depot, sequence, now) {
    const origin=map.nodes[depot];
    const roads=map.edges.filter(edge=>edge.name && edge.major);
    const preferred=['Rue de la Convention','Rue de Vaugirard','Rue Lecourbe'];
    const named=preferred.filter(name=>roads.some(edge=>edge.name===name));
    const names=named.length ? named : [...new Set(roads.map(edge=>edge.name))];
    if (!names.length) return null;
    const name=names[sequence%names.length];
    const street=roads.filter(edge=>edge.name===name).map(({a,b})=>{
      const p=map.nodes[a],q=map.nodes[b];
      return {a,b,x:(p.x+q.x)/2,y:(p.y+q.y)/2};
    });
    street.sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y));
    const center=street[0];
    const segments=street.filter(edge=>Math.hypot(edge.x-center.x,edge.y-center.y)<=105)
      .map(({a,b})=>[a,b]);
    return {name,center:{x:center.x,y:center.y},segments,
      links:Object.fromEntries(segments.map(([a,b])=>[keyOf(a,b),true])),until:now+46};
  }

  // An edge already entered must be finished before using a new route.
  function reroute(map, truck, destination, jam, planner=null) {
    if (!truck.route.length) return false;
    const node=map.nodes[truck.node];
    const moving=Math.hypot(truck.x-node.x,truck.y-node.y)>.01;
    const start=moving ? truck.route[0] : truck.node;
    const rest=planner ? planner(start,destination) : findRoute(map.adj,start,destination,jam);
    if (!rest) return false;
    const route=moving ? [start,...rest] : rest;
    if (route.length===truck.route.length && route.every((id,i)=>id===truck.route[i])) return false;
    truck.route=route;
    return true;
  }

  return {speedFactor,findRoute,distancesTo,startJam,reroute};
})();
