import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { makeMaple, makePublicMaple } from '../../js/maple.js';
import { makeScenario, SCENARIOS, modeLabel } from '../../js/scenarios.js';

const source = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
const context = vm.createContext({
  makeMaple, makePublicMaple, makeScenario, SCENARIOS, modeLabel,
  freshScenarioSeed: () => 4401, Audio: class {}, cloud: {}, savearchive: {}
});
vm.runInContext(
  source.slice(source.indexOf('const game = {'), source.indexOf('// initial world')) +
    ';globalThis.game = game;',
  context
);
const { game } = context;
game.attach = sim => { game.sim = sim; };

const starts = [
  ['maple-public', () => makePublicMaple()],
  ['maple', () => makeMaple()],
  ...Object.keys(SCENARIOS).map(id => [
    'sc:' + id,
    sim => makeScenario(id, sim.s.scenario?.kit?.seed ?? (SCENARIOS[id].perRun ? 4401 : undefined)),
  ]),
];
for (const [route, releasedStart] of starts) {
  game.newGame(route);
  assert.equal(game.sim.s.lc01, undefined, route + ' must use its released layout');
  assert.equal(game.sim.s.speed, 0, route + ' must start paused');
  assert.deepEqual(game.sim.s, releasedStart(game.sim).s, route + ' must preserve the released opening state');
  console.log('PASS ' + route);
}
console.log(starts.length + ' released opening routes passed');
