import assert from 'node:assert/strict';
import { Designer } from '../../js/designer.js';
import { G } from '../../js/data.js';
import { build, exampleLayout, fiveFloorLayout, replayLayout } from '../../js/sdk-layout.js';
import { composeScenario } from '../../js/sdk-scenarios.js';
import { overlaps, vehicleFootprint } from '../../js/vehiclegeometry.js';
import { Sim, newState } from '../../js/sim.js';

const cases = {
  designer() {
    const stored = new Map();
    globalThis.localStorage = {getItem:k => stored.get(k), setItem:(k,v) => stored.set(k,v)};
    const modal = {innerHTML:''};
    const ui = {$:() => modal, root:{classList:{toggle(){},remove(){}},querySelector(){return null;}},
      closeModal(){modal.innerHTML='';}, setMeta(){}, renderActionBar(){}, toast(){}, pauseForPopup(){}, showTitle(){}};
    const g = {ui, attach(sim){this.sim=sim;}};
    const designer = new Designer(g);
    designer.begin(exampleLayout());
    const unit = g.sim.objs('unit')[0];
    const quote = g.sim.placeableRemoval(unit.id);
    const retained = designer.layout.commands.length;
    // A paused live refresh can update transient state that replay never records.
    g.sim.s.convos.push({key:'test'});
    const current = g.sim.placeableRemoval(unit.id);
    assert.notEqual(current.stamp,quote.stamp);
    assert.equal(g.sim.dispatch({type:'remove',target:current.descriptor,stamp:quote.stamp}).ok,false);
    assert.equal(g.sim.dispatch({type:'remove',target:current.descriptor,stamp:current.stamp}).ok,true);
    designer.panel();
    assert.match(modal.innerHTML,/Undo last design action/);
    assert.equal(designer.audit().units,4);
    assert.equal(Object.hasOwn(designer.layout.commands.at(-1),'stamp'),false);
    designer.exit();
    // Previously written drafts can carry a stale review stamp.
    const [key,value] = [...stored.entries()][0];
    const old = JSON.parse(value);
    old.draft.layout.commands.at(-1).stamp = 'stale live review';
    stored.set(key, JSON.stringify(old));
    const reopened = new Designer(g);
    reopened.begin(reopened.library.draft.layout,reopened.library.draft.config);
    assert.equal(reopened.audit().units,4);
    reopened.save();
    const saved = new Designer(g).library.saved[0];
    const play = composeScenario(saved);
    const loaded = new Sim(JSON.parse(JSON.stringify(play.s)));
    assert.equal(loaded.objs('unit').length,4);
    assert.equal(loaded.s.speed,0);
    reopened.action('designerUndo');
    assert.equal(reopened.layout.commands.length,retained);
    assert.equal(reopened.audit().units,5);
    const limit = reopened.layout.commands.length;
    const {x0,y1} = g.sim.s.parcel;
    assert.equal(g.sim.dispatch(build('corral',x0,y1+1)).ok,false);
    assert.equal(reopened.layout.commands.length,limit);
    assert.equal(g.sim.s.speed,0);
  },
  corral() {
    const sim = replayLayout(exampleLayout()).sim;
    const {x0,y1} = sim.s.parcel;
    const y = y1+1;
    assert.equal(sim.inParcel(x0,y),false);
    const command = build('corral',x0,y);
    assert.equal(sim.plan(command).status,'invalid','public sidewalk must be outside construction limits');
    assert.equal(sim.dispatch(command).ok,false);
    assert.equal(sim.objs('corral').length,0);
    assert.equal(sim.dispatch(build('corral',6,y1)).ok,true);
    assert.equal(sim.objs('corral').length,1);
  },
  traffic() {
    const s = newState({unified:true,mode:'sandbox',creative:true});
    for (let y=2;y<=29;y++) for (let x=2;x<=41;x++) {
      s.ground[x+y*s.W]=G.ASPHALT;
      s.secure[x+y*s.W]=Number(y<=20);
    }
    const sim = new Sim(s);
    assert.ok(sim.dispatch(build('gate',18,20,18,20,{gateAxis:'h',out:[0,1],lanes:'two-way',gateFeet:10,secureBehind:false})).ok);
    const [lane] = sim.D.security.lanes;
    const route = (from,to,dir) => sim.bfs([sim.idx(...from)], n=>n===sim.idx(...to),
      n=>sim.vehNbr(n,{dir,gate:lane.gate.id}));
    const inPath = route([17,15],[19,17],'in');
    const outPath = route([22,16],[lane.middle.ox,lane.middle.oy],'out');
    const inbound = {id:sim.id(),type:'box',x:17.5,y:15.5,pi:0,path:inPath,parked:null,hx:0,hy:-1};
    const outbound = {id:sim.id(),type:'box',x:22.5,y:16.5,pi:0,path:null,parked:outPath[0],hx:-1,hy:0};
    s.vehicles = [inbound,outbound];
    s.agents = [{id:sim.id(),veh:inbound.id,st:'drive',gateId:lane.gate.id},
      {id:sim.id(),veh:outbound.id,st:'leave',exitGate:lane.gate.id}];
    let hullOverlap = false;
    for (let minute=0;minute<250 && s.vehicles.length;minute++) {
      if (!outbound.path && !sim.opposedAtGate(outPath,outbound)) {
        outbound.parked=null;
        sim.setVehPath(outbound,outPath);
      }
      sim.updateGate();
      for (const v of [...s.vehicles]) if (v.path && sim.moveVeh(v,.34)) s.vehicles=s.vehicles.filter(w=>w!==v);
      if (s.vehicles.length===2) hullOverlap ||= overlaps(vehicleFootprint(inbound),vehicleFootprint(outbound));
    }
    assert.equal(s.vehicles.length,0,'opposing box trucks must clear the compact gate approach');
    assert.equal(hullOverlap,false,'gate arbitration must avoid truck hull overlap');
    for (const gateFeet of [10,15,30]) for (const demand of [1,3]) for (const seed of [7,11,19,4401]) {
      const layout = gateFeet===10 ? fiveFloorLayout() : exampleLayout();
      const gate = layout.commands.find(c=>c.tool==='gate');
      gate.gateFeet = gateFeet;
      if (gateFeet===30) {
        gate.lanes='split';
        const aisle = layout.commands.find(c=>c.tool==='aisle' && c.a.x===16);
        aisle.b.x=22;
      }
      const game = composeScenario({version:1,layout,inheritedLeases:gateFeet===10 ? 30 : 5,cash:75000,
        goals:[{k:'roll',v:100000}],demand,staff:['clerk','tech']},seed);
      const seen = new Map();
      let completed=0, longest=0;
      const label = `${gateFeet}ft ${demand}x seed ${seed}`;
      while (game.day<=10) {
        const prior = new Set(game.s.vehicles.map(v=>v.id));
        game.step();
        game.events.length=0;
        const active = new Set(game.s.vehicles.map(v=>v.id));
        for (const id of prior) if (!active.has(id)) {completed++; seen.delete(id);}
        for (const v of game.s.vehicles) {
          if (!v.moving || v.parked!=null) {seen.delete(v.id); continue;}
          const previous = seen.get(v.id);
          const minutes = previous?.x===v.x && previous?.y===v.y ? previous.minutes+1 : 0;
          seen.set(v.id,{x:v.x,y:v.y,minutes});
          longest=Math.max(longest,minutes);
          assert.ok(minutes<240,`${label}: vehicle ${v.id} stopped for ${minutes} minutes at ${v.x},${v.y}`);
        }
      }
      assert.ok(completed>(gateFeet===10 ? 20 : 5),`${label}: insufficient completed trips`);
      console.log(`PASS ${label}: ${completed} completed, longest moving-vehicle stop ${longest} minutes`);
    }
  },
  elevator() {
    for (const fault of ['mechanical','power']) {
      let sim = replayLayout(fiveFloorLayout()).sim;
      let el = sim.objs('elevator')[0];
      const dest = sim.node(4,el.x,el.y);
      const cart = {id:sim.id(), st:'inuse', f:0, x:el.x+.5, y:el.y+.5};
      const rider = {id:sim.id(), kind:'cust', st:'toUnit', f:0, x:cart.x, y:cart.y,
        path:[dest], pi:0, cart:cart.id, exp:{elev:0}};
      sim.s.carts.push(cart);
      sim.s.agents.push(rider);
      sim.joinElevator(rider,el,4);
      for(let i=0;i<13;i++) {sim.s.t++; sim.updateElevator(el);}
      assert.ok(rider.inElev && el.pos>0 && el.pos<1);
      if(fault==='mechanical') el.cond=0;
      else el.unpowered=true;
      for(let i=0;i<35;i++) {
        sim.s.t++;
        sim.updateElevator(el);
      }
      sim = new Sim(JSON.parse(JSON.stringify(sim.s)));
      el = sim.obj(el.id);
      if(fault==='power') el.unpowered=true;
      for(let i=0;i<180;i++) {sim.s.t++; sim.updateElevator(el);}
      const unloaded = sim.s.agents.find(a=>a.id===rider.id);
      assert.equal(unloaded.inElev,false,`${fault} fault must release in-cab rider even without repairs`);
      assert.equal(unloaded.f,4);
      assert.equal(sim.cartById(cart.id).f,4);
      assert.equal(unloaded.st,'toUnit');
      assert.equal(unloaded.pi,1);
      assert.equal(el.riders.length,0);
      assert.ok(!sim.works(el));
      if (fault==='mechanical') {
        const repair = sim.s.tasks.find(t=>t.obj===el.id && t.type==='repair');
        assert.ok(repair);
        assert.equal(sim.dispatch({type:'callVendor',task:repair.id}).ok,true);
        // Run the normal repair tick after removing the synthetic rider fixture.
        sim.s.agents = sim.s.agents.filter(a=>a.id!==rider.id);
        sim.s.t=repair.vendor-1;
        sim.step();
      } else {
        sim.markDirty();
        sim.ensure();
      }
      assert.ok(sim.works(el));
      const waiting = {id:sim.id(),kind:'staff',st:'walk',f:4,x:el.x+.5,y:el.y+.5,
        path:[sim.node(0,el.x,el.y)],pi:0};
      sim.s.agents.push(waiting);
      sim.joinElevator(waiting,el,0);
      for(let i=0;i<65;i++) {sim.s.t++; sim.updateElevator(el);}
      assert.equal(waiting.f,0);
      assert.equal(waiting.inElev,false);
    }
  },
};
for(const name of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(cases)) {
  cases[name]();
  console.log('PASS BF-01 '+name);
}
console.log('ALL PASS: BF-01 release blockers');
