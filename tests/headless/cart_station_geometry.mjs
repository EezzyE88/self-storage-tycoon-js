// Exact approved artwork delta over historical static scenes, introduced at
// 7c86f9f. No general exclusion by object, material, geometry or floor.
import assert from 'node:assert/strict';
import {FLOOR_H} from '../../js/data.js';

export function withoutCartStationArtwork(r) {
  const retained = [...r.staticG.children];
  for (const o of Object.values(r.sim.s.objects)) {
    if (o.type !== 'corral' || o.cstate === 'construction') continue;
    const f = o.f || 0, cx = o.x + .5, cz = o.y + .5;
    const visible = r.view === 'ext' || r.view === f;
    const expect = (x,y,z,w,h,d,material,obj,plane=false,rotation=0) => {
      const position = [x,y + f*FLOOR_H,z], scale = [w,h,d];
      const matches = retained.filter(m =>
        m.geometry === (plane ? r.geo.plane : r.geo.box) &&
        m.material === material && m.userData.obj === obj &&
        m.userData.f === f && m.visible === visible &&
        m.position.toArray().every((v,i)=>v===position[i]) &&
        m.scale.toArray().every((v,i)=>v===scale[i]) &&
        m.rotation.y === rotation && m.rotation.x === 0 && m.rotation.z === 0 &&
        m.castShadow === (!plane && !(r.mobile && Math.max(w,h,d)<=.85)) &&
        m.receiveShadow === true);
      assert.equal(matches.length,1,'exactly one approved cart-station component: '+JSON.stringify({id:o.id,position,scale}));
      retained.splice(retained.indexOf(matches[0]),1);
    };
    expect(cx,.015,cz,.92,.025,.92,r.mat.roofTrim,o.id);
    for (const dx of [-.34,0,.34]) expect(cx+dx,.034,cz+.11,.035,.012,.52,r.mat.yellow,undefined);
    expect(cx,.64,o.y+.055,.76,.21,.06,r.mat.darkMetal,o.id);
    const sign = r.tx.plaques.CARTS;
    assert.ok(sign?.map,'cart station has its CARTS sign texture');
    for (const d of [-1,1]) expect(cx,.64,o.y+.055+d*.033,.66,.19,1,sign,o.id,true,Math.atan2(0,d));
  }
  return retained;
}
