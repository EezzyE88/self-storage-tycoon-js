// Job-scoped, single-layer loads. Coordinates start at the back left.
// A strapped pair is one footprint. Loose items may never be stacked.
export function manifest(seed, cart, size) {
  const wide = size.startsWith('10') || size.startsWith('15');
  const items = [
    {name:seed%2 ? 'Desk':'Chest', w:2, weight:4},
    {name:'Glass', w:1, weight:2},
    {name:'Daily kit', w:1, weight:1},
    {name:'Tied bins', w:seed%3 ? 1:2, weight:seed%3 ? 1:2}
  ];
  return {items, cart, cols:cart ? 3 : wide ? 5:4, rows:cart ? 2:3, limit:cart ? 8:10};
}

export function inspect(box, plan) {
  const {cols,rows,items,cart,limit} = box;
  const bad = error => ({error});
  if (!Array.isArray(plan) || plan.length!==items.length) return bad('Invalid load.');
  const cells = new Map(), weights = [0,0];
  for (let i=0;i<items.length;i++) {
    const p=plan[i];
    if (p===null) continue;
    if (!p || !Number.isInteger(p.at) || p.at<0 || ![0,1].includes(p.trip) ||
        (!cart && p.trip) || typeof p.turn!=='boolean') return bad('Choose a marked space.');
    const item=items[i];
    weights[p.trip]+=item.weight;
    if (weights[p.trip]>limit) return bad('Over capacity. Use the second trip.');
    for(let k=0;k<item.w;k++) {
      const at=p.at+k*(p.turn?cols:1), key=p.trip*cols*rows+at;
      if (at>=cols*rows || (!p.turn && p.at%cols+k>=cols)) return bad('Outside the rails. Rotate or move inward.');
      if (!cart && at%cols===Math.floor(cols/2)) return bad('Keep the center aisle clear.');
      if (cells.has(key)) return bad('No stacking. Pick a free space.');
      cells.set(key,i);
    }
  }
  if (plan.includes(null)) return {cells,weights};
  if (cart && !weights[0]) return bad('Load trip one first.');
  const trips=cart ? (weights[1]?2:1) : Math.ceil(weights[0]/8);
  const easy=plan[2].at>=cols*(rows-1);
  const safe=cart ? plan[1].trip!==plan[0].trip : (plan[1].at%cols<Math.floor(cols/2))!==(plan[0].at%cols<Math.floor(cols/2));
  return {cells,weights,trips,safe,easy};
}

// Both suggestions and taps use the same validator. Search is bounded to four items.
export function arrange(box, careful) {
  const plan=box.items.map(()=>null);
  function add(i) {
    if(i===plan.length) {
      const q=inspect(box,plan);
      return q.easy && q.safe===careful;
    }
    const trip=box.cart && ((i===1 && careful) || (i===3 && !careful && box.items[3].weight===2)) ? 1:0;
    for(let at=i===2 ? box.cols*(box.rows-1):0;at<box.rows*box.cols;at++) {
      for(const turn of box.items[i].w===2?[false,true]:[false]) {
        plan[i]={at,trip,turn};
        if(!inspect(box,plan).error && add(i+1)) return true;
      }
    }
    plan[i]=null;
    return false;
  }
  if (!add(0)) throw new Error("No supported arrangement");
  return plan;
}
