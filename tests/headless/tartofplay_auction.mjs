// The Art of Play: MG-12 preview and MG-11 auctioneer. The overdue accounts are a controlled setup (auctions are rare); from the
// lien notice on, everything runs through the ordinary collections path.
import assert from 'node:assert/strict';
import { makeScenario } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';
import { auctionPreview, CALL } from '../../js/auctionhost.js';
import { dailyBrief } from '../../js/dailyops.js';
const step = (sim, n = 1) => { for (let i = 0; i < n; i++) sim.step(); }, clone = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s))), act = (sim, type, x = {}) => sim.dispatch({ type, ...x });
function sale(n = 3, live = true) {
  const sim = makeScenario('ratereset', 12); for (const L of Object.values(sim.s.leases).slice(2, 2 + n)) { L.balance = L.rent * 2; L.dueSince = sim.day - 45; L.status = 'notice'; L.noticeUntil = sim.day; }
  sim.s.speed = 1; while (!sim.s.auction) step(sim); if (live) while (!sim.s.auction.live) step(sim); sim.events.length = 0; return sim;
}
const lotsOf = (sim) => auctionPreview(sim)?.lots || [], sum = (sim) => sim.s.ledger.filter((x) => /^Lien auction/.test(x.note)).reduce((a, x) => a + x.amt, 0);
{
  const sim = sale(3, false), before = JSON.stringify(sim.s), P = auctionPreview(sim); assert.equal(P.lots.length, 3); assert.equal(P.live, false); assert.equal(JSON.stringify(sim.s), before, 'preview is read only');
  assert.ok(P.lots.every((x) => sim.s.leases[x.lease].status === 'auction' && x.owed === sim.owed(sim.s.leases[x.lease]) && !('what' in x) && !('tier' in x)), 'only eligible lots, contents unknown');
  assert.equal(act(sim, 'auctionOpen', { lease: P.lots[0].lease }).ok, false, 'no bidding before the sale'); assert.ok(act(sim, 'auctionHost', { on: true }).ok); assert.equal(clone(sim).s.auction.host, true); assert.equal(auctionPreview(sim).host, true);
  assert.ok(act(sim, 'collect', { op: 'hold', lease: P.lots[0].lease }).ok); assert.equal(lotsOf(sim).length, 2); assert.ok(dailyBrief(sim).items.some((x) => x.kind === 'auction' && x.rank === 7));
  assert.equal(auctionPreview(makeScenario('comeback', 4401)), null);
  console.log('PASS preview shows only real eligible lots, reveals nothing, and pulling or hosting uses the ordinary rules');
}
{ // hosting never redraws a lot; an opened lot nobody sells settles at exactly the result it was opened with
  const sim = sale(), id = lotsOf(sim)[0].lease, r = act(sim, 'auctionOpen', { lease: id }); assert.ok(r.ok); assert.equal('top' in r.call, false, 'the room’s limit is not sent to the screen');
  const d = JSON.stringify(sim.s.auction.live.drawn[id]); assert.equal(act(sim, 'collect', { op: 'hold', lease: id }).ok, false, 'an opened lot cannot be pulled and redrawn');
  assert.equal(act(sim, 'auctionOpen', { lease: lotsOf(sim)[1].lease }).ok, false, 'one lot at a time'); act(sim, 'auctionAsk', { lease: id }); const re = clone(sim); assert.equal(JSON.stringify(re.s.auction.live.drawn[id]), d); assert.ok(act(re, 'auctionOpen', { lease: id }).ok); assert.equal(JSON.stringify(re.s.auction.live.drawn[id]), d);
  const D = JSON.parse(d), got = []; for (const x of [sim, re]) { while (x.s.auction.live) step(x); const sold = (x.s.auction.result || x.s.auction.prev).sold; assert.equal(sold.length, 3); assert.equal(sum(x), sold.reduce((a, y) => a + y.price, 0)); got.push(sold[0]); }
  for (const g of got) assert.deepEqual([g.price, g.what, g.tier], [D.price, D.what, D.tier]);
  console.log('PASS opened lots cannot be rerolled by leaving, reloading or pulling, and settle at their opened result if not sold');
}
{
  const sim = sale(), n = lotsOf(sim).length; let raised = 0, left = n, last;
  while (lotsOf(sim).length && sim.s.auction.live) {
    const id = lotsOf(sim)[0].lease; let c = act(sim, 'auctionOpen', { lease: id }).call; const top = sim.s.auction.live.call.top, usual = sim.s.auction.live.drawn[id].price; let calls = c.calls; assert.equal(calls, CALL.patience);
    while (c.calls > 0) { const was = c.bid, r = act(sim, 'auctionAsk', { lease: id, big: c.hands > 3 }); assert.ok(r.ok); c = r.call; assert.equal(c.calls, --calls); assert.ok(c.bid === was || c.bid > was); assert.ok(c.bid <= top); }
    assert.equal(act(sim, 'auctionAsk', { lease: id }).ok, false); last = act(sim, 'auctionHammer', { lease: id }); assert.ok(last.ok); assert.equal(last.sale.price, c.bid); assert.equal(last.usual, usual); assert.ok(c.bid <= usual * CALL.room + 1e-9); raised += c.bid; left--; assert.equal(last.left, left); assert.equal(act(sim, 'auctionHammer', { lease: id }).ok, false); assert.equal(sim.s.leases[id], undefined);
  }
  assert.ok(last.over); assert.equal(sum(sim), raised); assert.equal(sim.s.auction.done || !!sim.s.auction.prev, true); const rows = sim.s.ledger.length; while (sim.hour < 13) step(sim); assert.equal(sim.s.ledger.slice(rows).some((x) => /auction/i.test(x.note)), false, 'nothing settles twice'); assert.equal(sim.s.tasks.filter((t) => /^Clean out/.test(t.label)).length, n);
  console.log('PASS each lot settles once at the hammer, the room’s limit holds, and the sale closes cleanly');
}
{
  const sim = sale(1); sim.s.policies.resolution = 'donate'; assert.equal(act(sim, 'auctionOpen', { lease: lotsOf(sim)[0].lease }).ok, false); assert.equal(act(sim, 'auctionHost', { on: true }).ok, false); while (sim.s.auction.live) step(sim); assert.equal(sum(sim), 0);
  const x = sale(1); for (const a of ['auctionAsk', 'auctionHammer', 'auctionOpen']) assert.equal(act(x, a, { lease: 'zz' }).ok, false);
  console.log('PASS clean-out policy has no bidding and invalid requests are refused');
}
console.log('ALL 4 ART OF PLAY AUCTION CHECKS PASSED');
