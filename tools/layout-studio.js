import { build, replayLayout, exampleLayout, mixedLayout, catalogueLayout, auditLayout } from '../js/sdk-layout.js';
import { catalogueIds, composeScenario, openCatalogue } from '../js/sdk-scenarios.js';

const $ = id => document.getElementById(id);
const json = value => JSON.stringify(value, null, 2);
const colors = ['#3a5447','#75818e','#d3c5a6','#374252','#c28f64','#4388a5','#b5b8aa'];
const directions = [[0,-1],[1,0],[0,1],[-1,0]];
const areas = new Set(['aisle','walk','parking','loading','secure','shell1','hall']);
const map = $('map'), ctx = map.getContext('2d'), scale = 20;
let draft, view, corner, inspecting = false, worker, runs = [];

function draw() {
  const { s } = view;
  map.width = s.W * scale;
  map.height = s.H * scale;
  s.ground.forEach((g,i) => {
    const x = i % s.W * scale, y = Math.floor(i / s.W) * scale;
    ctx.fillStyle = colors[g];
    ctx.fillRect(x,y,scale,scale);
    if (s.secure[i]) {
      ctx.fillStyle = '#0d1c3144';
      ctx.fillRect(x,y,scale,scale);
    }
    if (s.hall[0][i]) {
      ctx.fillStyle = '#d5d3c2';
      ctx.fillRect(x,y,scale,scale);
    }
    ctx.strokeStyle = '#14203444';
    ctx.strokeRect(x,y,scale,scale);
  });
  for (const o of Object.values(s.objects).filter(o => !o.f).sort((a,b) => Number(b.type === 'shell') - Number(a.type === 'shell'))) {
    if (o.type === 'gate') {
      ctx.fillStyle = '#f0c763';
      ctx.fillRect(o.x * scale, o.y * scale, (o.axis === 'h' ? o.w : .25) * scale, (o.axis === 'v' ? o.w : .25) * scale);
      continue;
    }
    ctx.fillStyle = ({ office:'#cf9c73', shell:'#84878f', unit:o.blocked ? '#bf6f63' : '#9db3c4' })[o.type] || '#d8ceaa';
    ctx.globalAlpha = o.type === 'shell' ? .6 : 1;
    ctx.fillRect(o.x * scale + 2, o.y * scale + 2, (o.w || .55) * scale - 4, (o.h || .55) * scale - 4);
    ctx.globalAlpha = 1;
  }
  for (const edge of view.D.security.fenceRuns) {
    ctx.fillStyle = '#f2c87c';
    if (edge.axis === 'h') ctx.fillRect(edge.from*scale, edge.line*scale-1, (edge.to-edge.from)*scale, 2);
    else ctx.fillRect(edge.line*scale-1, edge.from*scale, 2, (edge.to-edge.from)*scale);
  }
  if (corner) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(corner.x*scale,corner.y*scale,scale,scale);
    ctx.lineWidth = 1;
  }
}

function report(audit) {
  $('report').textContent = [
    audit.securityValid ? 'Security data valid' : 'Invalid security data',
    audit.units + ' units · ' + audit.publicBays + ' reachable parking tiles · ' + audit.pavedTiles + ' paved tiles',
    ...audit.gates.map(gate => gate.feet + ' ft gate · ' + (gate.streetConnected ? 'street connected' : 'disconnected')),
    ...audit.openingIssues, ...audit.notices,
    ...audit.blocked.map(unit => unit.name + ' · ' + unit.reasons.join(', ')),
  ].join('\n');
}

function loadDraft(next) {
  const replay = replayLayout(next);
  draft = next;
  view = replay.sim;
  inspecting = false;
  corner = null;
  $('width').value = draft.width;
  $('depth').value = draft.depth;
  $('layout').value = json(draft);
  draw();
  report(replay.report);
}

function on(id, callback) {
  $(id).addEventListener('click', () => {
    try { status(''); callback(); } catch (error) { status(error.message, true); }
  });
}
function status(message, error = false) {
  $('status').textContent = message;
  $('status').toggleAttribute('data-error',error);
}
function save(name, content, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  download(name,url);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function download(name, url) {
  const a = document.createElement('a');
  a.download = name;
  a.href = url;
  a.click();
}
const read = id => JSON.parse($(id).value);
const scenario = () => read('scenario');
const dimensions = () => [$('width').valueAsNumber,$('depth').valueAsNumber];

for (const id of catalogueIds) $('opening').add(new Option(id,id));
on('empty', () => {
  const [width,depth] = dimensions();
  loadDraft({ width, depth, commands:[] });
});
on('example', () => loadDraft(exampleLayout(...dimensions())));
on('mixed', () => loadDraft(mixedLayout()));
on('fork', () => loadDraft(catalogueLayout(openCatalogue($('opening').value,7))));
on('replay', () => loadDraft(read('layout')));
on('undo', () => loadDraft({ ...draft, commands:draft.commands.slice(0,-1) }));
on('inspect', () => {
  view = openCatalogue($('opening').value,7);
  inspecting = true;
  corner = null;
  draw();
  report(auditLayout(view));
  status('Catalogue inspection. Replay or start a draft to edit.');
});
on('saveMap', () => download('sst-overhead.png', map.toDataURL()));
on('saveLayout', () => {
  const plan = read('layout');
  replayLayout(plan);
  save('sst-layout.json',json(plan));
});
on('useLayout', () => {
  $('scenario').value = json({ version:1, layout:read('layout'), name:'New storage facility', cash:35000, goals:[{ k:'occ',v:.8 }], deadline:60 });
});
on('useOpening', () => { $('scenario').value = json({ version:1, base:$('opening').value }); });
on('exportScenario', () => { const spec = scenario(); composeScenario(spec); save('sst-scenario.json',json(spec)); });
on('exportSave', () => { const sim = composeScenario(scenario()); save('sst-playable-save.txt',JSON.stringify(sim.s),'text/plain'); });

$('tool').addEventListener('change', () => { corner = null; draw(); });
map.addEventListener('click', event => {
  try {
    if (inspecting) throw new Error('Replay or start a draft to edit the map.');
    const box = map.getBoundingClientRect();
    const x = Math.floor((event.clientX - box.left) * view.s.W / box.width);
    const y = Math.floor((event.clientY - box.top) * view.s.H / box.height);
    if (!view.inParcel(x,y)) throw new Error('Choose a tile inside the parcel.');
    const tool = $('tool').value, rotation = $('facing').selectedIndex, out = directions[rotation];
    if (areas.has(tool) && !corner) {
      corner = {x,y};
      draw();
      status('Choose the opposite corner.');
      return;
    }
    const first = corner || {x,y}, feet = +$('gate').value;
    const options = tool === 'office' ? { dir:out, officeFootprint:rotation % 2 ? { w:3,h:2 } : { w:2,h:3 } }
      : tool === 'gate' ? { gateFeet:feet, gateAxis:out[0] ? 'v' : 'h', out, lanes:feet === 30 ? 'split' : 'two-way', secureBehind:false }
      : { rotation };
    corner = null;
    loadDraft({ ...draft, commands:[...draft.commands,build(tool,first.x,first.y,x,y,options)] });
    status('Construction applied.');
  } catch (error) {
    draw();
    status(error.message,true);
  }
});

function finishRun() {
  worker?.terminate();
  worker = null;
  $('run').disabled = false;
  $('stop').disabled = true;
  $('exportRun').disabled = !runs.length;
}
on('run', () => {
  if (worker) return;
  const spec = scenario(), days = $('days').valueAsNumber;
  const seeds = $('seeds').value.split(',').map(Number), factors = $('factors').value.split(',').map(Number);
  if (!Number.isInteger(days) || days < 1 || days > 365 || !seeds.every(seed => Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff) ||
      !factors.every(factor => Number.isFinite(factor) && factor >= .25 && factor <= 3) || seeds.length * factors.length > 32)
    throw new Error('Use valid seeds, 1–365 days and no more than 32 seed and rent combinations.');
  composeScenario(spec,seeds[0]);
  runs = [];
  $('runs').textContent = 'Running ' + seeds.length * factors.length + ' trials…';
  $('run').disabled = true;
  $('stop').disabled = false;
  $('exportRun').disabled = true;
  worker = new Worker('./simulation-worker.js',{type:'module'});
  worker.onmessage = ({data}) => {
    if (data.error) status(data.error,true);
    if (data.result) {
      runs.push(data.result);
      $('runs').textContent = runs.map(run => {
        const final = run.samples.at(-1);
        return 'Seed ' + run.seed + ' · rent ×' + run.rentFactor + ' · ' + final.occupancy.occ + '/' + final.occupancy.n +
          ' leased · $' + Math.round(final.cash).toLocaleString() + ' cash' + (final.status ? ' · ' + final.status : '');
      }).join('\n');
    }
    if (data.done || data.error) finishRun();
  };
  worker.onerror = error => { status(error.message,true); finishRun(); };
  worker.postMessage({spec,days,seeds,factors});
});
on('stop',finishRun);
on('exportRun', () => save('sst-simulation-results.json',json(runs)));
loadDraft(exampleLayout());
$('useLayout').click();
