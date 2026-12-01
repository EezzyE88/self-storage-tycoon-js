import { cataloguePurchase } from '../../js/fo1catalogue.js';
import { validSecurity } from '../../js/security.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim,fmtTime } from '../../js/sim.js';
import { UI } from '../../js/ui.js';
import { makeMaple } from '../../js/maple.js';
import { makeSandbox,modeLabel,sandboxName } from '../../js/scenarios.js';
import { MARKETS,ROLES,MIN_PER_DAY,FLOOR_H,TIERS } from '../../js/data.js';
import { FINANCIAL_MINUTE } from '../../js/finance.js';
import { portfolioCareer } from '../../js/career.js';
import { installTutorial } from '../../js/tutorial.js';
import { localsave } from '../../js/localsave.js';
import { savearchive } from '../../js/savearchive.js';
import { claimCompanyGoal,companyGoals } from '../../js/companygoals.js';
import { calculateSale,closeInvestmentDay,eligibleImprovementCost,propertyCondition,quotePropertySale,
  recordFinishedImprovement,saleBlock,settlePropertySale } from '../../js/propertysales.js';

const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
export function fixture(cash = 350000) {
  const ctx = vm.createContext({cataloguePurchase, validSecurity,  Sim,fmtTime,makeMaple,makeSandbox,modeLabel,sandboxName,MARKETS,ROLES,MIN_PER_DAY,FLOOR_H,TIERS,
    FINANCIAL_MINUTE,portfolioCareer,installTutorial,localsave,savearchive,settlePropertySale,cloud:{ok:false},Audio:class{},performance,console,
    BUILD:{name:'pi03a'},CompressionStream,DecompressionStream,Response,Blob,btoa,atob,escape,unescape,encodeURIComponent,decodeURIComponent });
  vm.runInContext(main.slice(main.indexOf('const game = {'),main.indexOf('// initial world'))+
    main.slice(main.indexOf('const WORKING_FLOAT'),main.indexOf('// Save codes'))+
    main.slice(main.indexOf('function validState('),main.indexOf('function makeMapleSeedPrice'))+
    main.match(/function makeMapleSeedPrice\(day\) \{[^\n]+/)[0]+'\nglobalThis.game=game;', ctx);
  const game = ctx.game;
  const root = makeSandbox({start:'starter',cash});
  root.s.t = 420; root.s.speed = 0;
  game.sim = root;
  game.company = { props:[{name:'Starter Facility',sim:root}], active:0, feed:[] };
  game.attach = sim => { game.sim = sim; };
  const modal = { innerHTML:'' };
  const ui = Object.create(UI.prototype);
  Object.assign(ui, {g:game, title:false, $:()=>modal, renderTut(){}, renderSheet(){}, toast(){}, setMeta(){}});
  game.ui = ui;
  const checkpoints = [];
  game.autosave = () => { checkpoints.push(game.saveJSON()); return Promise.resolve(true); };
  return {game,root,modal,ui,checkpoints};
}
function acquired() {
  const f = fixture();
  assert.equal(f.game.acquire('facility','distressed').ok,true);
  f.site = f.game.company.props[1].sim;
  return f;
}
export function review(game,index=1,receiver=0) {
  return { company:game.company, source:game.company.props[index], receiver:game.company.props[receiver],
    quote:quotePropertySale(game.company,index,receiver) };
}
const clone = value => JSON.parse(JSON.stringify(value));
const sampleDays = (n,r=200,e=150) => Array.from({length:n},(_,i)=>({day:i+1,revenue:r,expense:e}));
const value = (overrides={}) => calculateSale({price:85000,workingCash:5000,improvements:0,currentCondition:.65,acquisitionCondition:.65,cash:5000,days:[],market:'distressed',closedDays:0,...overrides});
let passed = 0;
async function test(label,run) { await run(); passed++; console.log('PASS '+label); }

async function run() {
  await test('Q02 independent worked examples and cent rounding',()=>{
    const x=value(); assert.deepEqual([x.basis,x.gross,x.fee,x.net,x.cash,x.received,x.saleGain],[80000,80000,4000,76000,5000,81000,-4000]);
    const y=value({improvements:8000,currentCondition:.85,cash:6000,days:sampleDays(90),closedDays:270});
    assert.deepEqual([y.assetValue,y.noi,y.incomeValue,y.gross,y.fee,y.net,y.received,y.saleGain],[86000,1500,144000,115000,5750,109250,115250,21250]);
    const z=value({price:85000.01,cash:4.85});
    assert.deepEqual([z.gross,z.fee,z.net,z.received],[80000.01,4000,76000.01,76004.86]);
  });
  await test('Q03 exact immediate exit incurs 5% and cannot create resale profit',()=>{
    const {game,root}=acquired();
    const before=game.company.props.reduce((n,p)=>n+p.sim.s.cash,0);
    const q=review(game);assert.equal(q.quote.valuation.received,81000);
    assert.equal(game.sellProperty(q).ok,true);
    assert.equal(root.s.cash-before,76000);
    assert.equal(root.s.cash,346000);
  });
  await test('Q04 category weighting and condition normalization',()=>{
    const s={objects:{1:{type:'unit',cond:.6,cstate:'operating'},2:{type:'unit',cond:1,cstate:'operating'},3:{type:'gate',cond:.4,cstate:'operating'},
      4:{type:'light',cond:.5,cstate:'construction'},5:{type:'hvac',cstate:'operating'}}};
    assert.ok(Math.abs(propertyCondition(s)-.6)<1e-9);
    assert.equal(value({currentCondition:1}).gross,80000);
    assert.equal(value({currentCondition:0}).gross,62569.83);
  });
  await test('Q05 premium milestones and consecutive rolling observations',()=>{
    for (const [age, juniper, ordinary] of [[89,80000,80000],[90,80000,80000],[91,80177.78,80080],
      [180,96000,87200],[270,112000,94400]]) {
      const terms = { days:sampleDays(Math.min(90,age)), closedDays:age };
      assert.equal(value(terms).gross,juniper);
      assert.equal(value({...terms,market:'maple',openingNOI:1200}).gross,ordinary);
    }
    const terms = { days:[{day:0,revenue:99999,expense:0},...sampleDays(90)], closedDays:270, market:'maple' };
    assert.equal(value({...terms,openingNOI:1200}).gross,94400);
    assert.equal(value({...terms,openingNOI:1500}).gross,80000);
    assert.equal(value({...terms,openingNOI:1600}).gross,80000);
    assert.equal(value({...terms,openingNOI:1200,currentCondition:0,days:sampleDays(90,150,150)}).gross,31284.92);
    const {site}=acquired();
    for(let day=1;day<=94;day++)closeInvestmentDay(site.s,{day,rent:day,opex:1});
    closeInvestmentDay(site.s,{day:94,rent:99999});
    assert.equal(site.s.propertyInvestment.days.length,90);
    assert.equal(site.s.propertyInvestment.days[0].day,5);
    assert.equal(site.s.propertyInvestment.days.at(-1).revenue,94);
  });
  await test('Q06 excluded categories and Q07 incurred costs through native day close',()=>{
    const {site}=acquired(),s=site.s;
    const first=s.propertyInvestment.firstDay;
    s.t=(first-1)*1440+420; s.today={day:first,rent:0,other:0,opex:0,payroll:0};
    site.financialBatch();
    const opex=s.finance.accrued.opex;
    assert.ok(opex>0);
    for(const [cat,amount] of Object.entries({rent:100,retail:24,loan:1000,other:500,goal_reward:400,anc:120,inventory:-25,capex:-500,interest:-40,service:-25,marketing:-15,retailExp:-5})) site.money(amount,cat,cat);
    s.today.cogs=10;
    assert.ok(s.finance.accrued.opex > 0);
    s.t=first*1440-1;site.step();
    assert.deepEqual(s.propertyInvestment.days,[{day:first,revenue:124+(s.days.at(-1).rent-100),expense:Math.round((opex+55)*100)/100}]);
  });
  await test('Q08 verified improvements exclude unfinished, free, removed and rewarded work',()=>{
    const {site}=acquired(),s=site.s;
    const [a,b]=site.objs('unit');
    const ord={id:5000,cost:800,objs:[a.id,b.id],tiles:[],st:'construction'};
    recordFinishedImprovement(s,ord);assert.equal(eligibleImprovementCost(s),0);
    ord.st='done';recordFinishedImprovement(s,ord,100);
    recordFinishedImprovement(s,ord,0);assert.equal(eligibleImprovementCost(s),700);
    a.cstate='ready';assert.equal(eligibleImprovementCost(s),700);
    delete s.objects[b.id];assert.equal(eligibleImprovementCost(s),350);
    s.creative=true;recordFinishedImprovement(s,{...ord,id:5001,objs:[a.id]});s.creative=false;
    assert.equal(eligibleImprovementCost(s),350);
    recordFinishedImprovement(s,{id:5002,cost:100,st:'done',objs:[],tiles:[{k:'ground',i:0,v:s.ground[0]}]});
    recordFinishedImprovement(s,{id:5003,cost:300,st:'done',objs:[],tiles:[{k:'ground',i:0,v:s.ground[0]}]});
    assert.equal(eligibleImprovementCost(s),650);
  });
  await test('Q09 inspection, review, and cancellation preserve running state',()=>{
    const {game,root,ui,modal}=acquired();root.s.speed=2;
    const before=game.saveJSON();
    ui.showPropertyInvestment(1);assert.match(modal.innerHTML,/Investment &amp; Sale|Investment & Sale/);
    ui.showPropertySale(1,0);assert.match(modal.innerHTML,/Confirm sale/);
    ui.closeModal();assert.equal(game.saveJSON(),before);assert.equal(root.s.speed,2);
  });
  await test('Q10 exclusions and ordinary receivables/maintenance retain sale eligibility',()=>{
    const {game,site}=acquired(),c=game.company,s=site.s;
    const testBlock=(change,undo,pattern)=>{change();assert.match(saleBlock(c,1),pattern);undo();};
    assert.match(saleBlock(c,0),/starting/);
    assert.match(saleBlock({props:[c.props[0]]},0),/last/);
    testBlock(()=>s.creative=true,()=>s.creative=false,/Free Build/);
    testBlock(()=>s.open=false,()=>s.open=true,/operating/);
    const inv=s.propertyInvestment;
    testBlock(()=>delete s.propertyInvestment,()=>s.propertyInvestment=inv,/acquisition/);
    testBlock(()=>s.loan.bal=100,()=>s.loan.bal=0,/debt/);
    testBlock(()=>s.debt.push({bal:25}),()=>s.debt.pop(),/debt/);
    testBlock(()=>s.finance.accrued.opex=1,()=>s.finance.accrued.opex=0,/bills/);
    testBlock(()=>s.orders.push({st:'construction'}),()=>s.orders.pop(),/construction/);
    testBlock(()=>s.tasks.push({vendor:99}),()=>s.tasks.pop(),/vendor/);
    const lease=Object.values(s.leases)[0];
    testBlock(()=>lease.status='notice',()=>lease.status='delinquent',/lien/);
    assert.equal(saleBlock(c,1),null);
    assert.equal(quotePropertySale(c,1,1).ok,false);
    assert.equal(quotePropertySale(c,1,null).ok,false);
  });
  await test('Q11 exact cash reconciliation and non-operating ledger treatment',()=>{
    const {game,root,site}=acquired();
    site.s.cash=5001.34;
    const b=root.s.cash+site.s.cash, oldOp=root.opResult();
    const out=game.sellProperty(review(game));
    assert.equal(out.ok,true);assert.equal(out.transaction.received,81001.34);
    assert.equal(root.s.cash,Math.round((b+76000)*100)/100);
    assert.deepEqual(root.s.ledger.slice(-3).map(l=>[l.cat,l.amt]),[['property_sale',80000],['property_sale_fee',-4000],['property_sale_transfer',5001.34]]);
    assert.deepEqual(root.opResult(),oldOp);
  });
  await test('Q12 stale terms, cancelled token and duplicate confirmation cannot repost',()=>{
    const {game,site,ui}=acquired();
    const old=review(game);site.s.cash++;
    const before=game.saveJSON();assert.equal(game.sellProperty(old).ok,false);assert.equal(game.saveJSON(),before);
    ui.showPropertySale(1,0);const token=ui.propertySaleReview.token;ui.closeModal();ui.confirmPropertySale(token);assert.equal(game.saveJSON(),before);
    ui.showPropertySale(1,0);const q=ui.propertySaleReview;ui.confirmPropertySale(q.token);
    const post=game.saveJSON();ui.confirmPropertySale(q.token);
    assert.equal(game.sellProperty(q).ok,false);assert.equal(game.saveJSON(),post);
  });
  await test('Q13 explicit Owner relocation preserves worked capacity and Pause',()=>{
    const {game,root,site}=acquired();
    assert.equal(game.workHere(1).ok,true);game.company.active=1;game.sim=site;
    const owner=site.s.staff.find(st=>st.role==='owner');
    owner.workDay=site.day;owner.workUsed=6;owner.officeUsed=2;
    site.s.today.ownerLocal.afterHours=40;
    assert.equal(quotePropertySale(game.company,1,null).ok,false);
    const sold=game.sellProperty(review(game));assert.equal(sold.ok,true);
    assert.equal(sold.transaction.ownerWork.afterHoursMinutes,40);
    assert.equal(game.company.ownerSite,0);assert.equal(game.company.active,0);assert.equal(game.sim,root);
    const newOwner=root.s.staff.find(st=>st.role==='owner');
    assert.equal(newOwner.workUsed,6);assert.equal(newOwner.officeUsed,2);
    assert.equal(game.sim.s.speed,0);assert.equal(root.s.t,site.s.t);
  });
  await test('Q14 retained view and references survive middle-property sale',()=>{
    const {game,root}=acquired();assert.equal(game.acquire('facility','maple').ok,true);
    const third=game.company.props[2].sim;
    game.company.active=2;game.sim=third;
    game.note(1,'sold diagnostic');game.note(2,'retained diagnostic');
    const keep=clone(third.s);
    assert.equal(game.sellProperty(review(game)).ok,true);
    assert.equal(game.sim,third);assert.equal(game.company.active,1);assert.equal(game.company.ownerSite,0);
    assert.deepEqual(clone(third.s),{...keep,propertyGoalSlot:2});
    assert.equal(game.company.feed.some(e=>e.msg==='sold diagnostic'),false);
    assert.equal(game.company.feed.find(e=>e.msg==='retained diagnostic').k,1);
    assert.equal(third.companyOwner().sim,root);
  });
  await test('Q15 exactly one atomic company checkpoint and legacy save compatibility',async()=>{
    const {game,checkpoints}=acquired();
    const pre=game.saveJSON();const n=checkpoints.length;
    assert.equal(game.sellProperty(review(game)).ok,true);assert.equal(checkpoints.length,n+1);
    const post=checkpoints.at(-1);
    const [a,b]=await Promise.all([game.prepareLoad(pre),game.prepareLoad(post)]);
    assert.equal(a.ok,true);assert.equal(b.ok,true);
    assert.equal(a.company.props.length,2);assert.equal(b.company.props.length,1);
    assert.equal(b.company.propertySales.archive.length,1);
    assert.equal(b.company.props[0].sim.s.cash-a.company.props[0].sim.s.cash,81000);
    game.applyLoad(b);assert.equal(game.sellProperty(review(game)).ok,false);
    const legacy=JSON.parse(pre);delete legacy.propertySales;delete legacy.props[1].s.propertyInvestment;
    const c=await game.prepareLoad(JSON.stringify(legacy));assert.equal(c.ok,true);assert.match(saleBlock(c.company,1),/acquisition/);
  });
  await test('Purchase baseline survives save/load and legacy ordinary sales remain available',async()=>{
    const {game}=fixture();
    const preview=game.facilityPreview();
    const expected=Math.round((preview.roll-30*(preview.opexDay+preview.payroll))*100)/100;
    assert.equal(game.acquire('facility','maple').ok,true);
    const site=game.company.props[1].sim;
    const inv=site.s.propertyInvestment;
    assert.equal(inv.openingNOI,expected);
    for(let day=inv.firstDay;day<inv.firstDay+270;day++)closeInvestmentDay(site.s,{day,rent:500,opex:50});
    const original=review(game).quote;
    assert.equal(original.ok,true);
    assert.ok(original.valuation.gross>original.valuation.basis);
    const saved=game.saveJSON();
    const loaded=await game.prepareLoad(saved);
    assert.equal(loaded.ok,true);
    game.applyLoad(loaded);
    assert.equal(game.company.props[1].sim.s.propertyInvestment.openingNOI,expected);
    assert.deepEqual(review(game).quote,original);
    const legacy=JSON.parse(saved);
    delete legacy.props[1].s.propertyInvestment.openingNOI;
    const old=await game.prepareLoad(JSON.stringify(legacy));
    assert.equal(old.ok,true);
    game.applyLoad(old);
    const quote=review(game).quote;
    assert.equal(quote.ok,true);
    assert.equal(quote.valuation.gross,quote.valuation.basis);
  });
  await test('Q16 archive preserves durable acquisition details and distinct repeatable investments',()=>{
    const {game}=acquired();const id=game.company.props[1].sim.s.propertyInvestment.id;
    const out=game.sellProperty(review(game));assert.equal(out.transaction.acquisitionId,id);assert.equal(out.transaction.id,'sale:'+id);
    assert.equal(out.transaction.name,'Juniper Storage');assert.equal(out.transaction.acquisition.price,85000);
    assert.equal(game.acquire('facility','maple').ok,true);
    assert.notEqual(game.company.props[1].sim.s.propertyInvestment.id,id);
  });
  await test('Q17 stable site goals and claimed rewards through sale and reacquisition',()=>{
    const {game,root}=acquired();
    root.s.mode='tutorial';root.s.tut={done:true};root.s.creative=false;
    assert.equal(game.acquire('facility','maple').ok,true);
    const later=game.company.props[2].sim;
    game.company.props[1].sim.s.companyRestoredAccess=true;
    later.s.companyRestoredAccess=true;
    const g=companyGoals(game.company);
    assert.ok(g.rows.find(r=>r.id==='restore:1')?.earned);
    assert.equal(claimCompanyGoal(game.company,'restore:1','service'),true);
    assert.equal(claimCompanyGoal(game.company,'restore:2','service'),true);
    assert.equal(game.sellProperty(review(game)).ok,true);
    assert.equal(claimCompanyGoal(game.company,'restore:2','service'),false);
    assert.equal(game.acquire('facility','maple').ok,true);
    assert.equal(game.company.props[2].sim.s.propertyGoalSlot,3);
    assert.equal(claimCompanyGoal(game.company,'restore:1','service'),false);
    assert.equal(root.s.companyGoals.claimed['restore:1'].kind,'service');
  });
  await test('Q18 sold Juniper never resets after save, ordinary listings remain',async()=>{
    const {game}=acquired();
    assert.equal(game.sellProperty(review(game)).ok,true);
    const restored=await game.prepareLoad(game.saveJSON());assert.equal(restored.ok,true);
    game.applyLoad(restored);
    assert.equal(game.offers().some(o=>o.market==='distressed'),false);
    assert.equal(game.offers().some(o=>o.market==='maple'),true);
    assert.equal(game.acquire('facility','distressed').ok,false);
  });
  console.log(passed+' PI-03A focused groups passed');
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) await run();
