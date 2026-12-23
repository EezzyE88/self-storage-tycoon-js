import { recordHouse, HOUSE_RULES } from './houserules.js';
import { waitEta } from './tutorial.js';
import { longevityHtml, promiseLine } from './longevityui.js';
import { townView, planOffers, installTowns } from './longevity.js';
import {livingEligible,livingTool,livingBook,chooseLivingAlternative,editLivingPlan,removeLivingItem,undoLiving,moveLivingItem,projectLiving,livingPhaseQuote,confirmLivingPhase,livingOutcome,livingLocal,translateLivingItem,relocateLivingItem,setLivingIdentity,LIVING_FINISHES,RENOVATION_RENT_PCT,renovationCommand,renovationUnitCost,renovationEligibleUnits,renovationCompletedUnits,renovationUnitInfo,renovationProjection,renovationFollowUp, livingInvestmentSummary } from './livingplan.js';
import { DRIVE_BUILD_STAGES, driveBuildStage, localBuildOutcome } from './worksite.js';
import {matchingOffer,traceTo,bankRow,existingBankRow} from './flow.js';
import {ambitions, chooseStoryGoal, journal, follow, chapter, accountFor, progressInfo} from './stories.js';
import {Rhythm} from './rhythm.js';
import { writePrefs } from './presentprefs.js'; // VA-01 device-local presentation settings
import { nextWelcome } from './welcome.js';
import { welcomeEntry, welcomeAction, cancelWelcome } from './welcomeview.js';
import { movingOffers } from './moving.js';
import { movingEntry, moveAction, cancelMoving } from './movingview.js';
import { tenantCalls, openCall, releaseCall } from './tenantcare.js';
import { developmentFundingSources, developmentFundingQuote, postDevelopmentFunding } from './developmentfunding.js';
import { recurringPosition, sustainableGrowth } from './sustainablegrowth.js';
import { capacityNeeded } from './careerscale.js';
import { GATE_BUILD_PRICES } from './security.js';
import { expandOffice } from './officeexpansion.js';
import { investmentSummary, quotePropertySale } from './propertysales.js';
import { adminBacklog } from './adminwork.js';
import { InspectionPresentation } from './inspectionpresentation.js';
import { focusOptions, chooseFocus, recordedCredits, claimCompanyGoal, toggleCompanyGoalPin } from './companygoals.js';
import { hvacRepairOutlook, hvacRepairOutlookText } from './hvacdecision.js';
import { officePanelState } from './officepanel.js';
import { suppliesSummary } from './supplies.js';
import { shopRowHtml, shopModalHtml, shopClick } from './shopui.js';
import { shopSummary, fmtC, RETAIL_TASKS } from './retail.js';
import { retailActivityHtml, retailActivityBody, supplyPick, supplyPlace } from './retailactivityui.js';
import { openPlan, planAct, roundsHubHtml, showAuction, auctionAct, auctionStarted, auctionLive, timedOffers, todayByHand, planButton, planCardHtml, cedarEstimateHtml, climateHtml, siteCoverHtml, securityParts } from './playui.js'; // The Art of Play
import { upgradesEnabled, retrofitEligible, upgradeEligible, unitOccupied, mountedOn, UPGRADE } from './unitupgrades.js';
import { EVIDENCE_MIN, demandEvidenceText, paybackText, paybackEvidenceNote, staffLedger, staffWorkCategories } from './economics.js';
import {rentalSummary,profile,priorities,explain,present,detail} from './connection.js';
import { rescuePricing, rescueVacancies, rescueResults } from './rescueoperations.js';
import { ReserveWait, sandboxReserveQuote, reserveQuote } from './reservewait.js';
import { yardProgress, yardChoices, yardInventory, yardQuote } from './yardloop.js';
import { creditProjection, creditNeeded, nextRentNoticeBill, scheduledLeaseBillAmount, acquisitionLoanInterest } from './finance.js';
import { applyBorrowSettle, operatingNet } from './borrowsettle.js';
import { PROJECTS, projectOffers, projectStatus, matchesProject } from './propertyprojects.js';
import { workingYard } from './workreport.js';
import { careerEligibility } from './career.js';
import { growthReview } from './growthreview.js';
import { PANEL_VIEWS, PANEL_OF_TITLE, attentionItems, stripHtml, fullListHtml, switcherHtml, panesHtml } from './mgmtviews.js';
import { operations, investmentEvidence } from './economics.js';
import { developmentStages } from './developmentstages.js';
import { careerDriveOpportunity } from './careeropportunity.js';
import { developmentScope, developmentOptions, developmentResults, renovationQuote, driveExpansion } from './reinvestment.js';
import { ownershipReview, capitalOptions, propertyFacts, reserveSupport, transferableSurplus, sortOrder, SORTS, valuationStory, saleWindow , companyLeadershipDigest } from './portfolio.js';
import { strategyCardHtml, ppAction } from './pricingpolicyui.js'; // PX-02D3
import { policyScope, policyLine, REVIEW_POLICIES } from './pricingpolicy.js';
import { careerGoalPresentation } from './careerhud.js';
import { ProgressNotices, MILESTONE_REQUIREMENTS, scenarioMilestoneLabel, claimableGoals, careerExplanation } from './progression.js';
import { careerRecord, careerMoment, careerJourney, pendingCareerMoment, markCareerMomentSeen } from './careerrecord.js';
import { businessProgressHtml, investmentCheckinHtml } from './investmentprogress.js';
import { yardInfill } from './yardinfill.js';
import { planned, prepWaiting } from './ownerplan.js';
import { isComeback, comebackProgress, targetUnits, targetInService, targetLeased, unitInService, cedarDemand } from './comeback.js';
import { CEDAR_TARGETS } from './cedarcreek.js';
import { climateSuggestionText } from './climateavailability.js';
import { WEATHER, REGIONS, SEASONS, activeWaves, nextWave, sizeMix } from './seasons.js'; // GP-07
import { adviceToday, priceAdviceText, pricingActivityHtml } from './pricingguidance.js';
import { diagnoseComplaint, diagnoseRequest, complaintKey, reportedTarget, reviewRemedy } from './complaints.js';
import { complaintCopy, requestCopy } from './feedbackcopy.js';
// HTML UI: HUD, modes, build palette + PLACE→PREVIEW→CONFIRM, inspector, feed, tutorial, overlays, save/load.
import { G, TOOLS, CATEGORIES, ROLES, SIZES, MARKETS, CART_COST, OFFICE_HOURS, TIERS, FLOOR_H, WORK, BILLING_CYCLE_DAYS, CLIMATE_COST_MULT } from './data.js';
import { fmtTime, dayOf, productKey } from './sim.js';
import { fmtHours, OFFICE_SERVE_MIN } from './worktime.js';
import {unitStatus, UNIT_STATUS, loadingStatus} from './status.js';
import { BEATS, toolUnlocked, unlockBeat, stepState, curBeat, LESSONS, lessonById, offerStands, lessonAllowed, tutBeatIndex, beatHeader, beatGroup, verticalReviewGuide, financingReview } from './tutorial.js';
import { PLAYABLE_SCENARIOS, SCENARIOS, scenarioProgress, SB_PRESETS, sbDefaults } from './scenarios.js';
import { scenarioRulesHtml } from './newscenarioui.js';
import { isKit } from './scenariokit.js';
import { harborGroup } from './harborview.js';
import { kitCardHtml, kitCardKey, kitEndHtml, kitMenuCard, readKitRecords, recordKitResult, kitFmt } from './kitui.js';
import { recordScenarioResult, unmetText } from './scenarioresults.js';
import { scenarioEndHtml, noResultHtml, classicMenuRecord } from './scenarioresultsui.js';
import { scenarioListHtml, scenarioDetailHtml, nextChallengeHtml, allRecords } from './scenarioselectui.js'; // PX-02C3
import { financialTime, firstFinancialDay, cents } from './finance.js';
import { rollingShopperPeriod, monthlyReportPeriods, periodText } from './reporting.js';
import { guideFor } from './handbook.js';
import { WALK_FREQ, WALK_FREQ_LABEL, WALKERS, walkSummary, walkAdvice } from './walks.js';
import { officeSiteStep, openingSteps, openingStepsNote, openNeeds } from './openingguide.js';
import { cancelLineOutcome, cancelLineNotice } from './securityline.js';
import { verticalLayout, verticalDone, verticalCheck, authoredPlacement } from './blueprint.js';
import { expansionEvidence, cancellationBreakdown, served } from './vertical.js';
import { moveOutCheck, moveOutPlan, moveOutHandoffCheck } from './moveout.js';
import { assetTypeName, idleCorralCarts } from './removal.js';
import { playMoveOut } from './moveoutplay.js';
import { cartJobCheck, cartJobs, lockJobCheck, lockJobs, lockJobPlan, retailJobCheck, retailJobs } from './hub.js'; // MG-HUB-1 Activity Hub (MG-HUB-3: MG-02 Lost-Key Service)
import { lockedOut } from './lostkey.js';
import { maintJobCheck, maintJobs, maintPlan, maintKind, maintWhyText, elevatorJobs, elevatorCheck, elevatorOptions, doorJam, doorState } from './maint.js'; // MG-HUB-4 Maintenance Service
import { hubSettings, saveHubSettings, hubRecords } from './hubprefs.js'; // the first-person layer (three.js) loads on demand
// MG-HUB-1R1: the map's Walk button (same 44 px+ target and card look as the view controls; a gold dot counts cart jobs).
const HUBWALK_CSS = `.hubwalk{position:relative;width:44px;height:44px;border-radius:12px;background:rgba(246,243,236,.95);box-shadow:var(--shadow);display:grid;place-items:center;color:var(--ink2);border:0;padding:0}.hubwalk[hidden]{display:none}.hubwalk svg{width:22px;height:22px}.hubwalk:focus-visible{outline:3px solid var(--yellow,#f2c94c);outline-offset:2px}.hubwalk .hubdot{position:absolute;top:-5px;right:-5px;min-width:19px;height:19px;padding:0 4px;border-radius:10px;background:#f2c94c;color:#1b1f22;font:700 11px/19px system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 1px 3px #0005}.hubwalk .hubdot[hidden]{display:none}@media (max-width:700px){.hubwalk{width:46px;height:46px}}`;
import { layoutCaptions, edgePoint, CAPTION_PRIORITY as CP } from './captions.js';
import { dailyBrief, teamLoad, propertyPulse, leadershipSummary, roundOn, ROUND_HOURS, leavingSummary } from './dailyops.js'; // GP-08 + Art of Enterprise
import { managementDecisions, decisionLifecycle, REVIEW_DAYS, demandNote, MOVEOUT_RULES, moveoutRule, moveoutContext, SIZE_RULES, sizeRule } from './gp11mgmt.js'; // GP-11
import { UPPER_MODES, upperPricingSummary } from './upperfloor.js'; // GP-11 D
import { leaseConsults, leaseOptions } from './leasingconsult.js'; // MG-HUB-5R3 The Art of Leasing (MG-03, MG-04)
const LEASE_CSS = `.lease-modal .btn{min-height:44px}.lease-modal .lease-opt .btn{min-width:72px}.lease-modal .lease-fit{font-weight:700}.lease-modal .lease-fit.good{color:#1d7a3a}.lease-modal .lease-fit.warn{color:#9a5200}.lease-modal .kv b{overflow-wrap:anywhere}.modal-bg.lease-tour-bg{background:transparent;place-items:end center;padding:8px}.lease-tour-bg .modal{max-height:48vh;max-height:48dvh}.lease-modal .lease-note{background:#fff4d6;border-radius:10px;padding:8px 10px;margin:8px 0}`;
// Results of savearchive.keep(): older callers and test doubles may still return a plain boolean.
const stored = (r) => r === true || !!(r && r.ok);
// Put the optional pointer caption outside every interface surface. The ring is
// sufficient when neither side has room; hiding a caption never hides its target.
export function guideLabelPlacement(target, label, width, height, blockers) {
  const pad = 8, gap = 8;
  if (label.width > width - 2 * pad) return null;
  const left = Math.max(pad, Math.min(width - pad - label.width, target.left + target.width / 2 - label.width / 2));
  for (const [below, top] of [[false, target.top - gap - label.height], [true, target.bottom + gap]]) {
    if (top < pad || top + label.height > height - pad) continue;
    if (blockers.some(r => left < r.right && left + label.width > r.left && top < r.bottom && top + label.height > r.top)) continue;
    return { below, center: left + label.width / 2 };
  }
  return null;
}
const namesOf = (metas) => metas.map((m) => (m && m.name) || 'Saved game').join(', ');
// What a failed store left behind, read back from storage, never assumed.
export function storeFailText(r, what) {
  const head = r && r.reason === 'read' ? `Your saved games could not be read, so ${what}. Nothing was written.` : `Your current game could not be stored safely, so ${what}.`;
  if (!r || r.reason === 'read' || r.reason === 'none') return head + (r && r.reason === 'none' ? ' Nothing was changed.' : '');
  if (!r.verified) return `${head} Browser storage could not be checked afterwards. No saved game was deliberately removed; check Older saved games before trying again.`;
  if (r.lost.length) return `${head} Browser storage no longer holds: ${namesOf(r.lost)}.`;
  if (r.unchanged) return `${head} Nothing was changed.`;
  return `${head} No saved game was lost.${r.extras.length ? ` Older saved games now also holds an extra copy of ${namesOf(r.extras)}.` : ''}`;
}
const dropText = (list, ui) => (list && list.length ? ` To make room, ${list.length === 1 ? 'the oldest archived game' : `the ${list.length} oldest archived games`} (${list.map((r) => ui.metaLine(r.meta)).join('; ')}) will be removed.` : '');

const PIN = {
  reunion:'<span aria-label="Tenant returned">↩</span>',
  repair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5a4 4 0 0 0 4.9 4.9l-8.3 8.3a2 2 0 0 1-2.8-2.8l8.3-8.3"/><path d="M14.5 5.5 17 3"/></svg>',
  makeready: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v9"/><path d="M6 21l2-9h8l2 9"/><path d="M9 16v5M12 16v5M15 16v5"/></svg>',
  clean: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  auction: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4l6 6"/><path d="M11 7l6 6"/><path d="M12.5 5.5l-4 4 6 6 4-4"/><path d="M10 12l-7 7"/><path d="M3 21h8"/></svg>',
  late: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 3v18"/><path d="M16.5 7.5c-.7-1.2-2.3-2-4.5-2-2.8 0-4.5 1.4-4.5 3.2 0 4.3 9 2.5 9 6.8 0 1.8-1.8 3.2-4.5 3.2-2.3 0-4-.9-4.7-2.2"/></svg>',
  blocked: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M7 12h10"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 7H6.3"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>',
  ready: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  person: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>',
  fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};
const I = {
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  build: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/></svg>',
  operate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/></svg>',
  business: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  growth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
  rotL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>',
  rotR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 4v5h-5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  view: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2"/><circle cx="15" cy="16" r="2"/></svg>',
  logo: '<svg viewBox="0 0 48 48" fill="none" aria-label="Self Storage Tycoon"><path d="M6 20 24 8l18 12" stroke="#f5c542" stroke-width="4" stroke-linejoin="round"/><rect x="9" y="21" width="30" height="21" rx="2" fill="currentColor"/><path d="M13 26h22M13 30.5h22M13 35h22" stroke="#16202b" stroke-width="2.2" opacity=".55"/></svg>',
};
const gatePriceRange = () => money(GATE_BUILD_PRICES[10]) + '–' + money(GATE_BUILD_PRICES[30]);
const money = (v, dec = false) => (v < 0 ? '-' : '') + '$' + Math.abs(v).toLocaleString(undefined, { maximumFractionDigits: dec ? 2 : 0, minimumFractionDigits: dec ? 2 : 0 });
// Existing acquisition term, also disclosed in Growth; checked against actual engine purchases.
const ACQUISITION_OPENING_CASH = 5000;
const RECO_MIN_PX = 64; // a recommended single unit is framed at least this many screen px on its short side
const LOAN_PRESETS = [10000, 25000, 50000, 100000]; // Financing's expansion-loan choices
// AG-01: read-only operating-facility guidance from the shared preview constructor. Facts only; every choice stays the player's.
function facilityGuidance(sim, pv, price, careerOk) {
  if (!pv) return null;
  const purpose = sim.gpCareer() ? 'acquisition' : undefined;
  const cash = sim.s.cash, lim = sim.loanLimit(purpose), { rate, months } = sim.loanTerms(purpose);
  const minimum = Math.max(5000, Math.ceil((price - cash) / 5000) * 5000);
  const loan = cash < price ? (purpose ? (minimum <= lim ? minimum : 0) : LOAN_PRESETS.filter((v) => v <= lim).find((v) => cash + v >= price) || 0) : 0;
  const pos = cash < price && loan ? sim.financialPosition({ spend: price - loan }) : null;
  const debt = sim.s.debt.length ? { monthly: sim.s.debt.reduce((a, d) => a + d.pmt, 0), next: Math.min(...sim.s.debt.map((d) => d.next)) } : null;
  const pmt = loan ? sim.loanPmt(loan, rate, months) : 0;
  return { pv, price, short: cash < price, loan, rate, months, ...(purpose ? {purpose, interest: acquisitionLoanInterest(loan, rate, pmt, months)} : {}), pmt, firstDay: sim.day + BILLING_CYCLE_DAYS,
    cashAfter: pos ? pos.cash : null, available: pos ? pos.available : null, debt, career: careerOk && pv.career.next ? pv.career : null };
}
function facilityGuidanceHtml(fg, serviced = false) {
  if (!fg) return '';
  const p = fg.pv, c = fg.career, opex = Math.round(p.opexDay * 100) / 100;
  let h = `<div class="kv facility-guidance"><span>Units leased</span><b>${p.leased} of ${p.units}</b><span>Monthly lease rent</span><b>${money(p.roll)}/mo</b><span>Operating costs today</span><b>${money(opex, true)}/day (~${money(Math.round(opex * 30))} per 30 days)</b><span>Staff included</span><b>${p.staff.length ? p.staff.map(esc).join(', ') : 'None'}</b></div>`;
  const L = p.listing;
  // GP-09 U1: the listing's own unit mix, vacancies, old rents and equipment, read from the property you would buy.
  if (L?.site) h += `<div class="kv facility-listing"><span>Units</span><b>${L.drive} drive-up${L.large ? ` (${L.large} are 10x20)` : ''} · ${L.interior} interior</b><span>Rent if full at market asking</span><b>${money(L.marketRoll)}/mo</b><span>Leases below market rent</span><b>${L.belowMarket} of ${p.leased}</b><span>Ready to let · to prepare</span><b>${L.ready} · ${L.prepare}</b><span>Repair jobs · gate condition</span><b>${L.repairs} · ${L.gateCondition}%</b></div>`;
  const kit = serviced ? 'The gate and lights were serviced before listing.' : L?.site ? (L.repairs ? 'The gate or lights need repair now.' : L.gateCondition >= 90 ? 'The gate and lights are in good order.' : 'Some equipment needs maintenance.') : 'Some equipment needs maintenance.';
  h += `<p class="note">Contracted rent is not guaranteed: tenants can move out or pay late. Costs shown are before repairs, staff and loan payments. ${kit}</p>`;
  if (p.turnaround) h += `<div class="kv"><span>Vacant ready units</span><b>${p.turnaround.ready}</b><span>Unit preparation jobs</span><b>${p.turnaround.prepare}</b><span>Equipment repair jobs</span><b>${p.turnaround.repairs}</b><span>Gate condition</span><b>${p.turnaround.gateCondition}%</b></div><p class="note">Restore existing units and equipment through Work. Repairs and preparation require time or money. The lower purchase price does not guarantee better returns.</p>`;
  if (fg.short) h += fg.loan ? `<p class="note facility-loan"><b>If you borrow:</b> a ${money(fg.loan)} ${fg.purpose ? 'acquisition' : 'expansion'} loan from Financing would cost ${money(fg.pmt, true)}/mo for ${fg.months} months at ${(fg.rate * 100).toFixed(1)}%, first payment Day ${fg.firstDay}.${fg.purpose ? ` Total interest if held to term: ${money(fg.interest, true)}.` : ''} After borrowing and buying: cash ${money(fg.cashAfter, true)} here · available after bills &amp; reserve <span class="${fg.available < 0 ? 'neg' : ''}">${money(fg.available, true)}</span>. The 14-day reserve does not include the first loan payment.</p>` : `<p class="note facility-loan">No current loan option covers this price.</p>`;
  else if (fg.debt) h += `<p class="note facility-loan">Term-loan payments ${money(fg.debt.monthly, true)}/mo · next payment Day ${fg.debt.next}.</p>`;
  if (c) { const met = c.roll >= c.next.roll && c.n >= c.next.props;
    h += `<p class="note facility-career"><b>Career after purchase</b> (current rules): monthly lease rent ${money(c.roll)} of ${money(c.next.roll)}/mo · properties ${c.n} of ${c.next.props}.${met ? ` Both requirements for ${esc(c.next.name)} met; promotion is checked hourly.` : ''}</p>`; }
  return h + `<p class="note facility-choice">Buying, borrowing, saving up and waiting are all valid choices. Rent and costs can change.</p>`;
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pct = (v) => Math.round(v * 100) + '%';
export const AD_RESULT_SCOPE = 'These figures count only campaign-attributed shoppers and leases, and compare their first-month rent with the campaign cost. They are not total profit: attributed tenants keep paying after month one, and leases from other shoppers are not counted here.';
// Targeted-ad break-even: campaign cost ÷ the asking rent of the ready units of that size, split by standard/climate when both are ready.
export function adBreakEvenText(s, size, units, cost) {
  const ask = (env) => s.market.ask[productKey(size, env)] || MARKETS[s.market.id].rent[size];
  const line = (env, label) => { const a = ask(env), n = Math.max(1, Math.ceil(cost / Math.max(1, a))); return n + ' ' + label + ' lease' + (n === 1 ? '' : 's') + ' at ' + money(a) + '/mo'; };
  const std = units.some((u) => u.env !== 'climate'), clim = units.some((u) => u.env === 'climate');
  if (std && clim) return 'roughly ' + line('std', 'standard') + ' or ' + line('climate', 'climate') + ' to cover the spend.';
  if (clim) return 'roughly ' + line('climate', 'new climate') + ' to cover the spend.';
  return 'roughly ' + line('std', 'new standard') + ' to cover the spend' + (std ? '.' : ', once units are ready.');
}
// Floor identity shown to the player: numeric level 0 is Floor 1. Non-integers fall back to Floor 1, never a guess.
export const floorName = (f) => `Floor ${(Number.isInteger(f) && f > 0 ? f : 0) + 1}`;
// Construction completion: order-owned counts are always integers; property-wide extras are labelled separately.
export function completeText(e) {
  const units = Number.isInteger(e.units) ? e.units : 0, ready = Number.isInteger(e.ready) ? e.ready : 0, other = Number.isInteger(e.otherReady) ? e.otherReady : 0;
  if (!units) return `${e.label} finished`;
  return `${e.label} finished - ${ready}/${units} ${e.vertical ? 'order ' : ''}units ready to open automatically${other ? ` · ${other} other ready ${other === 1 ? 'unit' : 'units'} elsewhere on the property` : ''}`;
}
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const NO_AISLE = 'Door faces no drive aisle yet';
const CASH_CATS = { rent: 'Rent collected', anc: 'Late fees & auctions', opex: 'Operating costs', payroll: 'Payroll', service: 'Vendors / service', marketing: 'Advertising', capex: 'Construction / capital', debt: 'Loan principal', interest: 'Interest', loan: 'Loan proceeds', inject: 'Added funds', subsidy: 'Sandbox funds', insurance: 'Insurance recoveries', retail: 'Retail sales', retailExp: 'Retail delivery fees', inventory: 'Inventory purchases', other: 'Other', property_sale: 'Gross property sale', property_sale_fee: 'Property selling expense', property_sale_transfer: 'Cash transferred from sold property', settle_opex: 'Weekly operating bills', settle_payroll: 'Weekly payroll', settle_interest: 'Weekly credit interest' };
const LOST = { noSize: 'Size not available', noClimate: 'Wanted climate control', noReady: 'Nothing rent-ready', price: 'Rent too high', convenience: 'Not convenient enough', shopping: 'Kept shopping', ownerDeferred: 'Additional rental deferred by owner', ownerHeld: 'Unit was held (earlier test version)', service: 'Gave up at the office', approach: 'Gave up before reaching the office' };
export const MILESTONES = { first_makeready: 'First unit prepared', first_lease_after_turnover: 'Leased a turned-over unit', first_expansion: 'First expansion ready', first_cart_trip: 'Interior cart trip completed', first_repair: 'First repair', first_delegated: 'Delegated work completed', first_climate: 'Climate units open', first_upper: 'Upper floor open', graduated: 'Maple Street graduate', first_retention: 'Kept a tenant from leaving', first_auction: 'First lien auction', first_loan: 'Financed growth' };
const EXP = { access: 'Access', convenience: 'Convenience', cleanliness: 'Cleanliness', security: 'Security', climate: 'Climate', service: 'Service', value: 'Value', comfort: 'Comfort' };

// The panel section a control lives in, as [tab, section heading (menu option value), short label]; null when none.
// Hire, Overlays and Collections targets sit inside a named view (MI R2) that may not be the one shown.
const sectionOfSel = (sel) => { sel = sel || ''; return /"role":"porter"/.test(sel) ? ['operate', 'Hire capacity', 'Hire'] : /data-a="overlay"/.test(sel) ? ['operate', 'Overlays', 'Overlays'] : sel === '.ladder' ? ['business', 'Collections', 'Collections'] : null; };
function needsWorkReview(t) {
  return t.unreachable != null || (!t.assigned && !t.vendor && !t.queued);
}

function workSummary(tasks) {
  const held=tasks.filter(needsWorkReview);
  const blocked=held.filter(t=>t.unreachable!=null).length;
  const waiting=held.length-blocked;
  return [blocked && blocked+' blocked', waiting && waiting+' unassigned'].filter(Boolean).join(' · ');
}

const holdLabel = (h, sim) => typeof h.label === 'function' ? h.label(sim) : h.label;
export class UI {
  constructor(game) {
    installTowns(game);
    this.g = game; this.root = document.getElementById('ui'); this.bubRoot = document.getElementById('bubbles');
    this.inspectionPresentation = new InspectionPresentation();
    this.tab = null; this.cat = 'units'; this.tool = null; this.plan = null; this.planArgs = null; this.placementPeek = false; this.climate = false; this.flip = false;
    this.sel = null; this.toasts = []; this.bubbles = []; this.lastSheet = 0; this.tutMin = true; this.modal = null; this.title = true;
    this.root.innerHTML = `
      <div id="pins"></div><svg id="blueprint" aria-label="Suggested building placement"></svg>
      <div class="hud">
        <div class="chip brand">${I.logo}<div class="nm" id="pname">Maple Street Storage<small id="pmode">Tutorial</small></div></div>
        <div class="chip cash-chip" data-a="finances" role="button" aria-label="Open finances"><div class="cash-context"><span class="active-property" id="activeProperty"></span><div class="cash num" id="cash">$0<small>Cash</small></div></div><i id="goalbar" class="goalbar" hidden aria-hidden="true"><b></b></i></div>
        <div class="chip clock" data-a="calendar" role="button" aria-label="Open calendar"><b class="num" id="clock">7:00 AM</b><span id="date">Day 1</span><span class="sbflag" id="sbflag" hidden></span><i class="wxicon" id="wxicon" aria-hidden="true"></i></div>
        <div class="spacer"></div>
        <div class="chip speed" id="speed"><button data-a="speed" data-v="0" aria-label="Pause">${I.pause}</button><button data-a="speed" data-v="1" aria-label="1×: 240-second day" title="1×: 240-second day">1x</button><button data-a="speed" data-v="2" aria-label="2×: 120-second day" title="2×: 120-second day">2x</button><button data-a="speed" data-v="4" aria-label="4×: 60-second day" title="4×: 60-second day">4x</button></div>
        <button class="iconbtn" data-a="menu" aria-label="Menu">${I.menu}</button>
        <button class="career-goal" id="careerGoal" data-a="careerGoal" hidden><span id="careerGoalTitle"></span><small id="careerGoalDetail"></small></button>
      </div>
      <div class="viewctl">
        <div class="seg floorseg" id="floors"><button data-a="view" data-v="ext" class="on">Yard</button><button data-a="view" data-v="0">Floor 1</button><button data-a="floorChoose" aria-label="Choose building and floor">Floors</button></div>
        <button class="viewmore" data-a="viewMore" aria-label="More camera controls" aria-expanded="false">${I.view}</button>
        <button class="hubwalk" id="hubWalkBtn" data-a="hubWalk" aria-label="Walk the facility in first person" title="Walk the facility" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13" cy="4.2" r="2"/><path d="M10.5 21l2-6.5 3 3V21M8 12.5l2.6-4.2 3.6.4 2.4 3.3M12.6 14.5l-1.8-5"/></svg><i class="hubdot" hidden></i></button>
        <div class="viewextra">
        <div class="seg rotseg"><button data-a="rot" data-v="-1" aria-label="Rotate view left">${I.rotL}</button><button data-a="rot" data-v="1" aria-label="Rotate view right">${I.rotR}</button></div>
          <div class="seg"><button data-a="zoom" data-v="1.25" aria-label="Zoom in">${I.plus}</button><button data-a="zoom" data-v="0.8" aria-label="Zoom out">${I.minus}</button><button data-a="fit" aria-label="Fit property">${PIN.fit}</button></div>
          <div class="seg"><button data-a="photo" aria-label="Photo mode" title="Photo mode (P)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg></button></div>
        </div>
      </div>
      <button class="coach" id="coach" data-a="coach" hidden><span class="ct" id="coachT"></span><span class="co" id="coachO"></span></button>
      <div class="feed" id="feed"><div id="inspectionNotice" role="status" aria-live="polite" hidden></div><button class="prop-pulse" id="propPulse" data-a="propPulse" aria-label="Property status" hidden><i class="pp-dot" aria-hidden="true"></i><span id="propPulseText"></span></button></div>
      <div id="tut"></div>
      <div id="guide" hidden><i class="gring"></i><span class="glbl"></span></div>
      <div id="sheet"></div>
      <div id="abar"></div>
      <nav class="tabs" id="tabs">
        <button data-a="tab" data-v="build">${I.build}Build</button>
        <button data-a="tab" data-v="operate">${I.operate}Operate<span id="peopleBadge" hidden>People</span><span class="badge" id="taskBadge" hidden>0</span></button>
        <button data-a="tab" data-v="business">${I.business}Business<span class="badge" id="businessBadge" hidden>0</span></button>
        <button data-a="tab" data-v="growth">${I.growth}Growth<span class="badge" id="growthBadge" hidden>0</span></button>
      </nav>
      <div id="modal"></div>
      <button id="yardVisit" data-a="yardVisit" hidden></button>
      <div id="rhythm" hidden>
        <button id="yardStory" hidden data-a="yardStory"></button>
        <div id="yardPrep" hidden></div>
        <div id="timeResult" role="status" hidden></div>
        <div id="timeChoices" hidden>
          <strong>1× · Four minutes per day</strong>
          <p>Advance pauses for decisions, trouble or completed construction. Choose a visit to stop for moving help at this property. Other visits may pass.</p>
          <button data-a="rhythm" data-v="visit">Moving help · up to one day</button>
          <button data-a="rhythm" data-v="watch">Pause on next visit during play</button>
          <button data-a="rhythm" data-v="morning">Overnight · 6 PM to 7 AM</button>
          <button data-a="rhythm" data-v="follow">Followed tenant · up to 7 days</button>
          <button data-a="rhythm" data-v="week">Next review · up to 7 days</button>
        </div>
        <button hidden data-a="shiftReview" id="timeReview">Review shift</button>
        <button id="liveLook" hidden data-a="liveLook">Visit</button>
        <button id="flowAction" hidden data-a="flowAction">Help</button>
        <button id="desk" hidden data-a="desk" aria-haspopup="dialog"><b></b><small></small></button>
        <button data-a="rhythm" id="timeToggle" aria-controls="timeChoices">Advance</button>
      </div>`;
    this.$ = (id) => document.getElementById(id);
    this.rhythm = new Rhythm(this);
    this.root.addEventListener('click', (e) => this.onClick(e));
    // Let native button activation handle Enter/Space without invoking the game clock/build shortcuts.
    this.$('careerGoal').addEventListener('keydown', e => this.careerGoalKeydown(e));
    // Observe all surfaces: a second touch on the map must invalidate bubble help too.
    for(const [event,phase] of [['pointerdown','down'],['pointerup','up'],['pointercancel','cancel']]) document.addEventListener(event,e=>this.trackFeedbackPointer(e,phase),{capture:true,passive:true});
    window.addEventListener('blur',()=>this.resetFeedbackPointers());
    document.addEventListener('visibilitychange',()=>{if(document.hidden) this.resetFeedbackPointers();});
    this.root.addEventListener('pointerdown', (e) => { if (e.target.closest('.sheet, .modal, .tut, .actionbar')) this.menuTouch = true; }, true);
    const menuUp = () => { if (this.menuTouch) { this.menuTouch = false; this.menuScrollUntil = performance.now() + 200; } };
    window.addEventListener('pointerup', menuUp, true); window.addEventListener('pointercancel', menuUp, true);
    this.root.addEventListener('scroll', () => { this.menuScrollUntil = performance.now() + 200; }, { capture: true, passive: true });
    // phone sheets: swipe the grab bar / header up to expand, down to shrink or close
    let sw = null;
    this.root.addEventListener('pointerdown', (e) => { const h = e.target.closest('.sheet .grab, .sheet header'); if (!h || e.target.closest('button.x')) return; sw = { y: e.clientY, id: e.pointerId }; }, true);
    this.root.addEventListener('pointerup', (e) => {
      if (!sw || sw.id !== e.pointerId) return; const dy = e.clientY - sw.y; sw = null; if (Math.abs(dy) < 28) return;
      this.swipedAt = performance.now();
      if (dy < 0) this.sheetTall = true; else if (this.sheetTall) this.sheetTall = false; else { this.select(null); this.setTab(null); return; }
      this.applySheetSize();
    }, true);
    this.root.addEventListener('pointercancel',()=>{sw=null;},true);
    this.root.addEventListener('input', (e) => this.onInput(e));
    window.addEventListener('resize', () => this.syncControlLayout());
    if (typeof ResizeObserver !== 'undefined') {
      this.controlLayoutObserver = new ResizeObserver(() => this.syncControlLayout());
      for (const el of this.root.querySelectorAll('.hud, #speed, .viewctl, .viewextra')) this.controlLayoutObserver.observe(el);
    }
    this.root.addEventListener('toggle', e => {
      if (e.target.closest?.('#abar')) {
        this.revealBuildTerms(e.target);
      }
    }, true);
    this.syncControlLayout();
    this.showTitle();
  }
  // Opening terms must reveal their content inside the review scroller, never scroll the page/map.
  revealBuildTerms(details) {
    if (!details?.matches?.('.build-details') || !details.open) return;
    const reveal = () => {
      if (!details.isConnected || !details.open) return;
      const body = details.closest('.review-body');
      if (!body) return;
      details.scrollTop = 0;
      body.scrollTop += details.getBoundingClientRect().top - body.getBoundingClientRect().top;
    };
    // The native toggle fires after open changes; measure again after layout settles.
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(reveal); else reveal();
  }
  get sim() { return this.g.sim; }
  get rend() { return this.g.rend; }
  // Unsupported phone landscape: the rotate prompt covers the game, so time is held like any blocking popup.
  syncOrientation() {
    const blocked = typeof matchMedia === 'function' && matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
    if (blocked === this.rotateBlocked) return; this.rotateBlocked = blocked;
    if (blocked) this.pauseForPopup('rotate'); else this.resumePopup('rotate');
  }
  sfx(k) { this.g.audio.play(k); }
  syncPopupProperty() {
    if(this.popupSim && this.popupSim!==this.sim) {this.popupBlocks=new Set();this.popupResume=null;this.requestPanel=false;}
    this.popupSim=this.sim;
  }
  // Temporary UI pauses (panels, dialogs, reviews, requests, banners, rotation) remember the speed in force when the
  // first one opened and restore exactly that when the last one closes. A manual Pause is never overridden.
  pauseForPopup(kind) {
    this.rhythm?.stop();
    this.reserveWait?.interrupt('Paused for '+kind+'.');
    this.syncPopupProperty();
    if (this.title) return;
    this.popupBlocks ||= new Set();
    if (this.popupBlocks.has(kind)) return;
    if (!this.popupBlocks.size) this.popupResume = this.sim.s.speed;
    this.popupBlocks.add(kind);
    if (this.sim.s.speed !== 0) this.do({ type: 'speed', v: 0 });
  }
  resumePopup(kind) {
    this.syncPopupProperty();
    if (!this.popupBlocks || !this.popupBlocks.has(kind)) return;
    this.popupBlocks.delete(kind);
    if (this.popupBlocks.size || this.title) return;
    const v = this.popupResume ?? 0; this.popupResume = null;
    if (this.sim.s.speed !== v) this.do({ type: 'speed', v });
  }
  // A Pause chosen while a temporary pause is active is the player's decision: it is what closing restores.
  notePause(v) { if (+v === 0 && this.popupBlocks?.size) this.popupResume = 0; }
  // One path for every explicit speed request (buttons and number keys). Run speeds stay inert while a blocking
  // pause holds time; with only the tutorial/scenario card open, a run speed closes the card and is applied.
  requestSpeed(v) {
    this.rhythm?.stop();
    this.reserveWait?.stop('You changed the clock.');
    v = +v;
    // An explicit run choice ends the Sandbox building pause; Confirm never does.
    if (v > 0) this.resumePopup('sandboxBuild');
    // Paused graduation: time stays paused until the player taps Finish tutorial, then chooses a speed.
    if (v > 0 && this.pauseBeat()) { this.tutMin = false; this.renderTut(true); return; }
    if (v > 0 && this.popupBlocks?.size && [...this.popupBlocks].every((k) => k === 'tutorial' || k === 'scenario')) {
      this.tutBrief = false; this.tutMin = true; this.scMin = true; this.resumePopup('tutorial'); this.resumePopup('scenario'); this.renderTut(true);
    }
    this.notePause(v);
    if (!(this.popupBlocks?.size && v > 0)) { this.do({ type: 'speed', v }); return; }
    // PX-02A: a run speed chosen while something holds time is the speed it resumes at, and the player is told why it has not started.
    const why = this.title ? null : this.holdReason(); if (!why) return; // photo-mode freeze keeps its own rules
    this.popupResume = v; this.hSpeed = null;
    // Toasts are hidden under an open panel, so the expanded panel's own header carries the same message.
    this.toast(`Time is held ${why.what}. It resumes at ${v}× when you ${why.close}.`);
    if (this.sheetTall && this.popupBlocks.has('panel')) this.renderSheet(true);
  }
  // PX-02A: what is holding time, in the player's terms, and how to release it (most specific first).
  holdReason() {
    const b = this.popupBlocks || new Set();
    if (b.has('freeze') || b.has('rotate')) return null; // photo freeze and the rotate cover keep their own rules
    let modal = false; try { modal = this.modalOpen(); } catch {}
    if (b.has('convo') && !modal) return { what: 'for a waiting customer request', close: 'answer it' };
    if (b.has('modal')) return { what: 'while this window is open', close: 'close it' };
    if (b.has('review') || b.has('vpreview')) return { what: 'during this placement review', close: 'finish or cancel it' };
    if (b.has('panel')) return { what: 'while this panel is expanded', close: 'tap Back to map' };
    if (b.has('sandboxBuild')) return { what: 'while you build', close: 'leave build mode' };
    if (b.has('lessonOffer')) return { what: 'for the lesson offer', close: 'answer it' };
    if (b.has('tutorial') || b.has('scenario') || b.has('celebrate')) return { what: 'while this card is open', close: 'close it' };
    return null;
  }
  // PX-02A: time is held (not paused by the player) when a temporary pause will resume at a run speed.
  heldSpeed() { return !this.title && this.popupBlocks?.size && this.sim.s.speed === 0 && this.popupResume > 0 && this.holdReason() ? this.popupResume : 0; }
  // Space: during any temporary pause it always records a manual Pause (never a scheduled resume);
  // otherwise it is the ordinary Pause/1x toggle.
  spaceKey() {
    if(this.rhythm?.run || this.rhythm?.menu){ this.rhythm.stop('Stopped'); return 'pause'; }
    if(this.reserveWait?.stop('You paused waiting.'))return 'pause';
    if (this.popupBlocks?.size && !this.title) { this.popupResume = 0; return 'pause'; }
    this.do({ type: 'speed', v: this.sim.s.speed ? 0 : 1 }); return 'toggle';
  }

  // ------------------------------------------------------------ clicks
  onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el) return;
    this.g.audio.unlock();
    const a = el.dataset.a, v = el.dataset.v;
    if (this.g.saveStartup) return;
    const desk=el.closest?.('.desk-panel');
    if(desk?.classList?.contains('desk-panel')){
      const c=this.deskContext,C=this.g.company,s=this.sim.s;
      if(!c || c.s!==s || c.k!==C.active || C.props[c.k]!==c.sites[c.k] ||
        (c.l && s.leases[c.l.id]!==c.l) || (c.job&&!s.tasks.includes(c.job)) ||
        (c.person&&!s.agents.includes(c.person)) ||
        (c.target&&!c.person&&s.objects[c.target.id]!==c.target) || (a==='otherWork'&&C.props[+v]!==c.sites[+v]) ||
        !this.$('modal').contains(el)){
        this.toast('The property changed. Reopen the desk.','bad');return;
      }
      if(a==='deskFollow'){
        if(!c.l||c.l.id!==+v)return;
        const account=accountFor(s,+v);
        if(account&&follow(this.sim,+v,!account.bookmark)){
          this.g.autosavePaused?.();
          this.openDesk(0,'people');
        }
        return;
      }
      if(a==='deskPage'){this.openDesk(0,v);return;}
      if(a==='otherWork'){
        this.closeModal();this.g.switchProperty(+v);
        this.select(null);this.setTab('operate',true);this.jumpSection('Work queue');return;
      }
    }
    if(desk && ['portfolioJobs','cmd','staffHelp','mg01','hubWalk','pricesFor','rhythm'].includes(a))this.closeModal();
    if(a==='rhythm')return v ? this.rhythm.start(v) : this.rhythm.toggle();
    this.rhythm?.stop();
    if (a.startsWith('designer')) { this.g.designer?.action(a, v); return; }
    if (this.g.designer?.active && ['new','replaceYes','sandboxSetup','scenarios','loadOpen','restoreKept','archiveOpen','saveCode','saveFile','continue','acquire','switchProp','propertySale','ownerWorkHere'].includes(a)) { this.toast('Return to the title before changing your regular game.', 'bad'); return; }
    // PX-02D2: a property button acts only on the property it was rendered for (a sale can shift the list).
    if (el.dataset.pt && String(this.propIndex(el.dataset.pt)) !== el.dataset.ptk) { this.toast('Portfolio changed. Review the current properties.', 'bad'); this.renderSheet(true); return; }
    if (a.startsWith('pp') && ppAction(this, a, el)) { this.sfx('click'); return; } // PX-02D3 pricing strategy card
    // Only the matching confirmation or a speed choice preserves a transaction review.
    for (const [field, confirm] of [['acquisitionReview','acquisitionConfirm'], ['creditReview','creditConfirm'], ['termLoanReview','termLoanConfirm'], ['transferReview','transferConfirm'], ['transferInput','transferAmountReview'], ['developmentFundingReview','developmentFundingConfirm']]) {
      if (a !== confirm && a !== 'speed') this[field] = null;
    }
    if(!['reserveStart','reserveResume','reserveStop','speed'].includes(a))this.reserveWait?.interrupt('You opened another control.');
    // Navigating out of the Requests dialog: close it first so the destination is never opened underneath it.
    if (this.requestPanel && ['focus', 'overlay', 'requestHelp', 'feedback'].includes(a) && el.closest('.modal')) this.leaveRequests(a === 'requestHelp' || a === 'feedback');
    if (a.startsWith('shop') && shopClick(this, a, el)) return;
    switch (a) {
      case 'speed': this.requestSpeed(v); this.sfx('click'); break;
      case 'finances': this.showFinances(); this.sfx('click'); break;
      case 'removeObject': this.showRemoval({kind:'object',id:Number(v)}); break;
      case 'removeKeypad': this.showRemoval({kind:'keypad',id:Number(v)}); break;
      case 'removeFloor': {const o=this.sim.s.objects[Number(v)];if(o)this.showRemoval({kind:'floor',id:o.id,f:o.floors-1});break;}
      case 'removeCart': this.showRemoval({kind:'cart',id:Number(v)}); break;
      case 'removeConfirm': this.confirmRemoval(); break;
      case 'gateRemove': this.showGateRemoval(Number(v)); break;
      case 'gateRemoveConfirm': this.confirmGateRemoval(); break;
      case 'chapterAll': this.showChapter(Number(v), true); break;
      case 'chapterSelect': {
        const tier = Number(el.dataset.tier), id = v;
        if (!focusOptions(this.g.company, tier, true).some(r => r.id === id)) break;
        if (this.g.refreshCompanyGoals().state.pins.length === 3) this.showChapter(tier, true, id);
        else if (chooseFocus(this.g.company,tier,id)) { this.g.autosavePaused?.(); this.closeModal(); }
        break;
      }
      case 'chapterSwap':
        if (chooseFocus(this.g.company,Number(el.dataset.tier),el.dataset.goal,v)) {
          this.g.autosavePaused?.(); this.closeModal();
        }
        break;
      case 'chapterSummit': if (!this.showCareerMoment(5)) this.showChapter(5); break;
      case 'careerMoment': this.showCareerMoment(Number(v)); break;
      case 'storyLease': {
        const k=+el.dataset.ptk, p=this.g.company?.props[k];
        if(!p || !accountFor(p.sim.s,+v))break;
        this.requestSpeed(0);this.closeModal();
        if(k!==this.g.company.active)this.g.switchProperty(k);
        this.personCard(+v,true);
        break;
      }
      case 'storyArchive': {
        const account=this.g.company?.props[+el.dataset.ptk]?.sim.s.customerAccounts?.[v];
        if(account?.bookmark && !account.leaseIds.length){
          delete account.bookmark;
          this.g.autosavePaused?.();this.showCareerStory();
        }
        break;
      }
      case 'inspectLoad': {
        if(+el.dataset.ptk!==this.g.company.active||!accountFor(this.sim.s,+v))break;
        const u=this.sim.s.objects[this.sim.s.leases[+v].unit];
        this.requestSpeed(0);this.closeModal();this.setTab(null);this.select(null);
        this.setView(u.f||0);
        this.rend.zoomBy(4/this.rend.zoom);
        this.rend.lookAt(u.x+u.w/2-.5,u.y+u.h/2-.5);
        this.toast('Unit '+u.num+' · Floor '+(1+(u.f||0))+' · paused');
        break;
      }
      case 'storyGoal': {
        if(+el.dataset.ptk!==this.g.company.active)break;
        if(chooseStoryGoal(this.sim,+v,el.dataset.goal)){
          this.g.autosavePaused?.();
          this.personCard(+v,el.dataset.back==='1');
        }
        break;
      }
      case 'watchReturn':
        if(+el.dataset.ptk===this.g.company.active)this.rhythm.watchReturn(+v);
        break;
      case 'yardStory': {
        const w=this.lensVisit, a=w?.actor, l=el.storyLease;
        if(!l||!w||w.sim!==this.sim||w!==el.storyLens||this.rhythm.blocked()||this.rhythm.run||
          !this.sim.s.agents.includes(a)||a.hidden||a.inElev||this.visitorLease(a)!==l)break;
        this.personCard(l.id);
        break;
      }
      case 'watchPerson':
        if(+el.dataset.ptk===this.g.company.active)this.rhythm.watchPerson(+v);
        break;
      case 'followAccount': {
        if(+el.dataset.ptk!==this.g.company.active)break;
        if(follow(this.sim,+v,el.dataset.on==='1')){
          this.g.autosavePaused?.();
          this.personCard(+v,el.dataset.back==='1');
        }
        break;
      }
      case 'locateWorker': {
        const site=+el.dataset.ptk, sim=this.g.company?.props[site]?.sim;
        const agent=sim?.s.agents.find(a=>a.kind==='staff'&&a.id===+v&&a.sid===+el.dataset.sid);
        const st=agent&&sim.s.staff.find(w=>w.id===agent.sid);
        if(!st || agent.hidden || !Number.isFinite(agent.x+agent.y)){
          this.toast('That worker is no longer visible here.');break;
        }
        this.requestSpeed(0);this.closeModal();
        if(site!==this.g.company.active)this.g.switchProperty(site);
        if(this.sim!==sim)break;
        this.setTab(null);this.select(null);this.setView(agent.f||0);
        this.rend.zoomBy(4/this.rend.zoom);
        this.rend.lookAt(agent.x-.5,agent.y-.5);
        this.toast((st.name||ROLES[st.role].name)+' · Floor '+(1+(agent.f||0))+' · paused');
        break;
      }
      case 'desk':
        if(this.lensVisit){
          const w=this.lensVisit;this.lensVisit=null;
          if(w.sim===this.sim){this.setView(w.view);this.rend.applyCamState(w.before);}
          break;
        }
        this.openDesk(+v||0,v?'people':null);break;
      case 'yardVisit': {
        const pin=this.yardPin;
        if(pin && pin.sim===this.sim && pin.actor===el.yardActor &&
           this.flowOffer(pin.actor)?.key===pin.key && !this.rhythm.run && !this.rhythm.blocked())
          this.visitLens(pin.actor,true);
        break;
      }
      case 'yardPrep': {
        const w=this.lensVisit,t=el.yardTask;
        if(!w || w.sim!==this.sim || !t || w.object!==this.sim.s.objects[t.obj] ||
           this.rhythm.run || this.rhythm.blocked() || !moveOutCheck(this.sim,t).ok)return;
        if(v==='clean'){this.openMoveOut(t.id);return;}
        const result=this.do({type:'ownerTask',task:t.id,forceOwner:true},true);
        if(!result.ok)return;
        const worker=this.sim.s.agents.find(a=>a.sid===t.assigned && !a.hidden);
        if(worker){
          const {before,view}=w;
          this.visitLens(worker,true);
          Object.assign(this.lensVisit,{before,view,work:t,unit:w.object});
        }
        this.nextDeskPaint=0;this.rhythm.paint();
        break;
      }
      case 'liveLook': {
        const scene=this.liveTarget;
        if(!scene||scene.sim!==this.sim||this.rhythm.blocked()||this.rhythm.run||
            !this.flowTargetValid(scene))break;
        this.visitLens(scene.object,scene.person);
        break;
      }
      case 'flowAction': {
        const w=this.lensVisit, s=this.sim.s;
        if(!w||w.sim!==this.sim||this.rhythm.run||this.rhythm.blocked())break;
        const target=this.flowActionTarget;
        if(!target||target.lens!==w)break;
        if(target.key){
          const offer=this.flowOffer(w.actor);
          if(offer?.key===target.key)moveAction(this,'list',offer.key);
          break;
        }
        const o=target.unit;
        if(o && (!w.actor || s.agents.includes(w.actor)&&!w.actor.hidden&&w.actor.unit===o.id) &&
          s.objects[o.id]===o && this.selectionOnActiveFloor(o.id))this.select(o.id);
        break;
      }
      case 'deskLook': {
        if(+el.dataset.ptk!==this.g.company.active)break;
        const s=this.sim.s,person=el.dataset.person==='1';
        const o=person?s.agents.find(a=>a.id===+v&&!a.hidden):s.objects[+v];
        if(!o)break;
        this.closeModal();this.visitLens(o,person);
        break;
      }
      case 'stoppedWork': {
        const site=this.g.company.props.findIndex(p=>p.sim===this.rhythm.queue);
        if(site<0 || this.sim.s.speed!==0 || this.rhythm.blocked())return;
        if(site!==this.g.company.active)this.g.switchProperty(site);
        this.setTab('operate',true);this.jumpSection('Work queue');break;
      }
      case 'shiftReview': this.showShift();break;
      case 'shiftGo': {
        const site=+el.dataset.ptk;
        this.requestSpeed(0);this.closeModal();
        if(site!==this.g.company.active)this.g.switchProperty(site);
        this.select(null);
        if(v==='decision' && this.sim.s.convos.length){this.renderFeed(true);this.showRequests();}
        else if(v==='capacity'){
          this.setTab('business',true);
        }
        else if(v==='office'){
          const o=this.sim.objs('office')[0];
          if(o?.cstate!=='operating'){this.toast('Office unavailable');break;}
          this.setTab(null);this.setView(0);this.rend.zoomBy(3/this.rend.zoom);
          this.rend.lookAt(o.x+o.w/2-.5,o.y+o.h/2-.5);
          this.toast('Office · Floor 1 · paused');
        }
        else if(v==='money'){(this.panelViews ||= {}).business='Money';this.setTab('business',true);}
        else if(v==='visit' && this.careEnabled() && movingOffers(this.sim).length)moveAction(this,'list');
        else {this.setTab('operate',true);this.jumpSection('Work queue');}
        break;
      }
      case 'careerStory': this.showCareerStory(); break;
      case 'careerFocus': this.showChapter(Number(v)); break;
      case 'chapterWork':
        this.closeModal(); this.select(null); this.setTab('operate',true); this.jumpSection('Work queue'); break;
      case 'chapterPrices':
        this.closeModal(); this.select(null); this.setTab('business',true); this.jumpSection('New-tenant rents'); break;
      case 'chapterPortfolio':
        this.closeModal(); this.select(null); this.setTab('growth',true); this.jumpSection('Acquisitions'); break;
      case 'chapterCapital':
        this.closeModal(); this.select(null);
        (this.panelViews ||= {}).growth = 'Portfolio';
        this.setTab('growth', true); this.renderSheet(true); break;
      case 'chapterDevelopment':
        this.closeModal(); this.select(null); this.setTab('growth',true); this.jumpSection(v); break;
      case 'goalPin':
        if (!toggleCompanyGoalPin(this.g.company, v)) {
          this.showBoardSwap(v);
          break;
        }
        else this.g.autosavePaused?.();
        this.showCompanyGoals();
        break;
      case 'boardSwap': {
        const view = this.g.refreshCompanyGoals(), pins = view?.state.pins;
        const index = pins?.indexOf(v) ?? -1, target = el.dataset.goal;
        if (index >= 0 && pins.length === 3 && !pins.includes(target) && view.resolvePin(target)) {
          pins[index] = target;
          this.g.autosavePaused?.();
        }
        this.showCompanyGoals();
        break;
      }
      case 'goalClaim':
        if (claimCompanyGoal(this.g.company, v, el.dataset.reward)) {
          this.g.autosavePaused?.(); this.toast('Credit added to the property.', 'good');
        }
        this.showCompanyGoals();
        break;
      case 'goalCareer':
        this.closeModal(); this.select(null); this.setTab('growth', true); this.jumpSection('Operator career');
        break;
      case 'goalAcquisitions':
        this.closeModal(); this.select(null); this.setTab('growth', true); this.jumpSection('Acquisitions');
        break;
      case 'companyGoals': if (!this.title && this.g.refreshCompanyGoals?.()) { this.showCompanyGoals(); this.sfx('click'); } break;
      case 'careerGoal':
        if (!this.title && this.g.refreshCompanyGoals?.()) { this.showCompanyGoals(); break; }
        if (!this.title && careerEligibility(this.sim.s).eligible && this.g.tierInfo?.().cur) {
          this.select(null); this.setTab('growth', true); this.jumpSection('Operator career'); this.sfx('click');
        }
        break;
      case 'calendar': this.showCalendar(); this.sfx('click'); break;
      case 'propPulse': {
        const pulse = propertyPulse(this.sim);
        const top = pulse?.top;
        if (top?.obj && this.sim.s.objects[top.obj] && top.rank === 0) {
          const o = this.sim.s.objects[top.obj];
          this.setTab(null);
          if (!this.selectionOnActiveFloor(o.id)) this.setView(o.f || 0);
          this.select(o.id);
          this.rend.lookAt(o.x, o.y);
          this.renderSheet(true);
        } else {
          this.select(null);
          (this.panelViews ||= {}).operate = 'Today';
          this.attnList = null;
          this.sectionMenuKey = null;
          this.setTab('operate', true);
          this.renderSheet(true);
        }
        this.sfx('click');
        break;
      }
      case 'workingNext': this.setTab(v, true); this.jumpSection(v === 'growth' ? 'Growth Readiness' : v === 'business' ? 'Your market' : 'Work queue'); break;
      case 'tab': this.setTab(this.tab === v ? null : v); this.sfx('tab'); break;
      case 'staffHelp': this.hireRoleFocus = ROLES[v] ? v : null; this.select(null); this.setTab('operate'); this.jumpSection('Hire capacity'); this.sfx('click'); break;
      case 'requestStanding': this.closeModal(); this.select(null); this.setTab('operate', true); this.jumpSection('Policies'); this.sfx('click'); break; // GP-11 E: leave the request window (the request itself stays and keeps time held)
      case 'officeSection': this.select(null); this.setTab(v, true); this.jumpSection(el.dataset.section); this.sfx('click'); break;
      case 'sectionMenu': this.sectionMenuKey = this.tab; this.sheetTall = true; this.renderSheet(true); this.sfx('click'); break;
      case 'sectionMenuClose': this.closeSectionMenu(); this.sfx('click'); break;
      case 'panelView': if (PANEL_VIEWS[this.tab]?.includes(v)) { (this.panelViews ||= {})[this.tab] = v; this.attnList = null; this.sectionMenuKey = null; this.sheetTall = true; this.renderSheet(true); const b = this.$('sheet').querySelector('.body'); if (b) b.scrollTop = 0;
        // Choosing a view shows its sections: the first one counts as the chosen section (tutorial Pricing / Jobs hooks).
        const first = b?.querySelector(`.view-pane[data-view="${v}"] h3[data-section]`)?.dataset.section; if (first) this.recordSection(first); } this.sfx('click'); break;
      case 'attnAll': if (PANEL_VIEWS[this.tab]) { this.attnList = this.tab; this.sectionMenuKey = null; this.sheetTall = true; this.renderSheet(true); const b = this.$('sheet').querySelector('.body'); if (b) b.scrollTop = 0; } this.sfx('click'); break;
      case 'attnClose': this.attnList = null; this.renderSheet(true); this.sfx('click'); break;
      case 'attnDismiss': { const it = PANEL_VIEWS[this.tab] && this.attnAll(this.tab).find((x) => x.key === v); if (it?.dismissible) this.attnDismissedSet().add(v); this.hAttn = null; this.renderBadges(); this.renderSheet(true); this.sfx('click'); break; }
      case 'attnRestore': this.attnDismissedSet().delete(v); this.hAttn = null; this.renderBadges(); this.renderSheet(true); this.sfx('click'); break;
      case 'section': this.sectionMenuKey = null; this.sheetTall = true; this.renderSheet(true); this.jumpSection(v); this.sfx('click'); break;
      case 'livingToggle': this.toggleLiving(); break;
      case 'livingAlt': this.livingAction(()=>chooseLivingAlternative(this.sim,Number(v))); break;
      case 'livingPanel': this.livingPanel(v); break;
      case 'livingSelect': this.livingSelect(Number(v),true); break;
      case 'livingSpatial': this.livingSpatialMode=v;this.livingPanel('map');break;
      case 'livingSpatialCancel': this.livingSpatialMode=null;this.livingFeedback=null;this.renderSheet(true);break;
      case 'livingUndo': this.livingAction(()=>undoLiving(this.sim)); break;
      case 'livingRedo': this.livingAction(()=>undoLiving(this.sim,true)); break;
      case 'livingRemove': this.livingAction(()=>removeLivingItem(this.sim,Number(v))); break;
      case 'livingEarlier': this.livingAction(()=>moveLivingItem(this.sim,Number(v),-1)); this.livingPanel('orders');break;
      case 'livingLater': this.livingAction(()=>moveLivingItem(this.sim,Number(v),1)); this.livingPanel('orders');break;
      case 'livingEdit': this.editLivingComponent(Number(v)); break;
      case 'livingDuplicate': this.editLivingComponent(Number(v),true); break;
      case 'livingNudge': {const [i,dx,dy]=v.split(',').map(Number);const result=translateLivingItem(this.sim,i,dx,dy);if(result.ok)this.livingAction(()=>true);else {this.livingFeedback={index:i,message:result.msg};this.renderSheet(true);}break;}
      case 'livingIdentity': { const name=this.$('livingName')?.value,finish=this.$('livingFinish')?.value;this.livingAction(()=>setLivingIdentity(this.sim,name,finish));break; }
      case 'livingRenoToggle': {
        const id=Number(v);
        if(this.livingRenoSim!==this.sim){this.livingRenoSim=this.sim;this.livingRenoIds=new Set();}
        if(Number.isInteger(id)){if(this.livingRenoIds.has(id))this.livingRenoIds.delete(id);else this.livingRenoIds.add(id);}
        this.livingFeedback=null;this.renderSheet(true);break;
      }
      case 'livingRenoAll': {
        const a=livingBook(this.sim)?.alternatives?.[livingBook(this.sim).active];
        this.livingRenoSim=this.sim;
        this.livingRenoIds=new Set(renovationEligibleUnits(this.sim, a?.finish||'classic').map(u=>u.id));
        this.livingFeedback=null;this.renderSheet(true);break;
      }
      case 'livingRenoClear': {
        this.livingRenoSim=this.sim;this.livingRenoIds=new Set();
        this.livingFeedback=null;this.renderSheet(true);break;
      }
      case 'livingRenovate': {
        const ids=(v||'').split(',').map(Number).filter(Number.isInteger);
        const a=livingBook(this.sim)?.alternatives?.[livingBook(this.sim).active];
        const cmd=renovationCommand(this.sim, ids, a?.finish||'classic');
        if(cmd){
          editLivingPlan(this.sim, cmd);
          this.livingRenoIds=new Set();
          this.livingLastResult=null;
          this.livingAction(()=>true);
          if(a?.commands.length===1)this.livingPhase=livingPhaseQuote(this.sim,1);
          this.livingPanel('orders');
        } else {
          const validIds=new Set(renovationEligibleUnits(this.sim, a?.finish||'classic').map(u=>u.id));
          if(this.livingRenoIds)for(const id of [...this.livingRenoIds])if(!validIds.has(id))this.livingRenoIds.delete(id);
          const msg=ids.length?'One or more selected units are no longer eligible. Review selection.':'Select at least one vacant unit first.';
          this.livingFeedback={message:msg};
          this.toast(msg,'bad');
          this.renderSheet(true);
        }
        break;
      }
      case 'livingLocate': {const o=this.sim.s.objects[+v];if(o){this.livingReturnView={sim:this.sim,view:this.rend.view,cam:this.rend.camState()};this.setTab(null);this.setView(o.f||0);this.select(o.id);this.sheetTall=false;this.renderSheet(true);this.rend.focusUnitForSheet(o.x+(o.w||1)/2-.5,o.y+(o.h||1)/2-.5);}break;}
      case 'livingReviewCancel': this.livingPhase=null; this.livingFeedback=null; this.renderSheet(true); break;
      case 'livingResultDismiss': this.livingLastResult=null; this.renderSheet(true); break;
      case 'livingVisit': {const a=this.sim.s.agents.find(a=>a.id===+v&&!a.hidden);if(a){this.setTab(null);this.select(null);this.visitLens(a,true);}break;}
      case 'livingReturn': {const r=this.livingReturnView;this.setTab('build');if(!this.isLiving())this.toggleLiving();if(r?.sim===this.sim){this.setView(this.validView(r.view));this.rend.applyCamState(r.cam);}this.livingReturnView=null;break;}
      case 'livingReview': this.livingPhase=livingPhaseQuote(this.sim,Number(v)||1); this.livingPanel('orders'); break;
      case 'livingCommit': this.commitLiving(); break;
      case 'cat': this.cat = v; this.renderSheet(true); this.sfx('click'); break;
      case 'tool': this.pickTool(v); break;
      case 'goTool': if (TOOLS[v]) { this.select(null); this.cat = TOOLS[v].cat; this.setTab('build'); this.pickTool(v); } break; // opening checklist shortcuts
      case 'cancelTool': this.pickTool(null); break;
      case 'placementPeek': this.placementPeek = !this.placementPeek; this.renderActionBar(); this.sfx('click'); break;
      case 'recoDetails': this.recoCompact = false; this.renderActionBar(); this.sfx('click'); break;
      case 'rowSize':
      case 'rowLimit': {
        const lane=this.drawnLane;
        if(!lane||lane.sim!==this.sim||this.plan||this.buildPlacing||!this.traceMode||!this.canTrace())break;
        if(el.dataset.a==='rowSize'&&['5x5','5x10','10x10','10x20'].includes(v))lane.size=v;
        if(el.dataset.a==='rowLimit')lane.limit=(lane.limit||6)%6+1;
        this.renderActionBar();
        break;
      }
      case 'backToLane': {
        const lane=this.rowLane;
        if(!lane||lane.sim!==this.sim||this.buildPlacing||this.reserveWait?.pending)break;
        this.pickTool('aisle');
        if(this.tool==='aisle'&&this.canTrace()){
          this.drawnLane=lane;this.traceMode=true;this.renderActionBar();
        }
        break;
      }
      case 'surveyLane':
        if(this.tool==='aisle'&&this.canTrace()&&!this.plan&&!this.buildPlacing){
          this.drawnLane={sim:this.sim,existing:true,size:'10x10',limit:6};
          this.traceMode=true;this.renderActionBar();
        }
        break;
      case 'traceLane':
        if(this.canTrace()&&!this.plan&&!this.buildPlacing){
          this.traceMode=!this.traceMode;this.renderActionBar();
        }
        break;
      case 'confirm': this.confirmPlan(); break;
      case 'returnGrowthProposal': this.returnGrowthProposal(); break;
      case 'shellFloors': this.shellFloors = (this.shellFloors ?? 2) === 5 ? 2 : (this.shellFloors ?? 2) + 1; this.replan(); break;
      case 'officeSize': this.officeSize = ((this.officeSize || 0) + 1) % 4; this.replan(); break;
      case 'rotateBuild': this.rotateBuild(); break;
      case 'flip': if(Number.isInteger(this.buildRotation)) { this.rotateBuild(2); } else { this.flip = !this.flip; this.replan(); } break;
      case 'upgradeMode': this.changeUpgrade('lighting',v); break;
      case 'upgradeCamera': this.changeUpgrade('outsideCameras',!(this.retrofitReview?.args||this.upgradeOptions||{}).outsideCameras); break;
      case 'upgradeFixture': {const opts=this.retrofitReview?.args||this.upgradeOptions;const list=new Set(opts?.excludedFixtures||[]);list.has(v)?list.delete(v):list.add(v);this.changeUpgrade('excludedFixtures',[...list]);break;}
      case 'unitAttachment': this.select(Number(v)); break;
      case 'reviewObject': {
        const obj = this.sim.s.objects[+v];
        if (!obj) { this.renderSheet(true); break; }
        if (!this.selectionOnActiveFloor(obj.id)) this.setView(obj.f || 0);
        this.select(obj.id); this.sheetTall = true; this.renderSheet(true); break;
      }
      case 'inspectElevator': { const o = this.sim.s.objects[+v]; if (!o || o.type !== 'elevator') break; if (!this.selectionOnActiveFloor(o.id)) this.setView(o.f || 0); this.sfx('click'); this.select(o.id); break; }
      case 'upgradeRetrofit': this.beginRetrofit(Number(v)); break;
      case 'upgradeCancel': this.endRetrofit(); break;
      case 'upgradeConfirm': {const r=this.retrofitReview;if(r){const result=this.do({type:'unitRetrofit',...r.args,upgradeStamp:r.quote.upgradeStamp},true);if(result.ok){this.endRetrofit();this.renderSheet(true);}else{this.toast(result.msg,'bad');this.refreshRetrofit();}}break;}
      case 'wideFace': this.wideFace = !this.wideFace; this.replan(); break;
      case 'climate': this.climate = !this.climate; this.replan(); break;
      case 'floorChoose': this.showFloors(); break;
      case 'verticalReview': this.showVertical(+v); break;
      case 'verticalStructureReview': this.showVertical(+v, {fitout:false}); break;
      case 'finReview': this.showFinancingReview(); this.sfx('click'); break;
      case 'finDecline': { const b = curBeat(this.sim); if (b?.id === 'financing' && this.sim.s.tut.flags.finSeen) this.do({ type: 'tutFlag', flag: 'finAck' }); this.closeModal(); this.sim.poll(); this.sfx('confirm'); break; }
      case 'verticalPreview': this.previewVertical(); break;
      case 'verticalBack': { const R=this.verticalReview; if(R) this.showVertical(R.shell,R); break; }
      case 'verticalCancel': this.endVerticalReview(); this.renderActionBar(); this.resumePopup('vpreview'); break;
      case 'verticalConfirm': {const R=this.verticalQuote;if(R){const result=this.do({type:'verticalUpgrade',shell:R.shell,fitout:R.fitout,stairs:R.stairs,stamp:R.stamp},true);if(result.ok){const was=this.verticalPreviewing;this.closeModal();if(was){this.renderActionBar();this.resumePopup('vpreview');}this.select(R.shell);}else this.showVertical(R.shell,R);}break;}
      case 'floorPick': this.floorBuilding=+el.dataset.building||null; this.setView(v==='ext'?'ext':+v);this.closeModal();break;
      case 'view': this.setView(v === 'ext' ? 'ext' : +v); this.sfx('click'); break;
      case 'rot': this.rend.rotate(+v); this.sfx('click'); break;
      case 'zoom': this.rend.zoomBy(+v); break;
      case 'fit': this.rend.fitProperty(this.safeRect()); this.sfx('click'); break;
      case 'viewMore': { const ctl = el.closest('.viewctl'); const open = !ctl.classList.contains('open'); ctl.classList.toggle('open', open); el.setAttribute('aria-expanded', String(open)); this.renderCoach(); this.sfx('click'); break; }
      case 'coach': this.runCoach(); break;
      case 'pin': {
        // PX-02A: a pin that stands for several issues zooms in to separate them; at full zoom it steps through them.
        const many = el.pinMembers && el.pinMembers.length > 1 ? el.pinMembers : null;
        if (many) {
          const R = this.rend, r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.bottom;
          if (R.zoom < 4.15) {
            // zoom about the cluster by enough to pull its closest pair of pins apart (a 34px pin needs about 40px)
            const sp = (el.pinPts || []).map(([x, y, h]) => R.project(x, y, h)); let d = Infinity;
            for (let i = 0; i < sp.length; i++) for (let j = i + 1; j < sp.length; j++) d = Math.min(d, Math.hypot(sp[i].x - sp[j].x, sp[i].y - sp[j].y));
            const k = Math.max(1.6, Math.min(4.2 / R.zoom, 44 / Math.max(d, 4)));
            if (this.tool) this.pickTool(null); this.sfx('click'); R.zoomAt(cx, cy, k); break;
          }
          const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
          const at = many.findIndex((m) => same(m, this.sel)); const next = many[(at + 1) % many.length];
          if (this.tool) this.pickTool(null); this.sfx('click'); this.select(next); break;
        }
        const k = el.dataset.k; const sel = k === 'cart' ? { kind: 'cart', id: +el.dataset.id } : k === 'dirt' ? { kind: 'dirt', f: +el.dataset.f, x: +el.dataset.x, y: +el.dataset.y } : +el.dataset.id; if (this.tool) this.pickTool(null); this.sfx('click'); this.select(sel); break; }
      case 'sheetMore': this.moreOpen = !this.moreOpen; this.renderSheet(true); this.sfx('click'); break;
      case 'sheetGrow': if(this.isLiving()&&!this.tool){this.livingPanel(this.sheetTall?'map':'compare');break;} if (performance.now() - (this.swipedAt || 0) < 350) break; this.sheetTall = !this.sheetTall; this.applySheetSize(); break;
      case 'overlay': { this.rend.setOverlay(this.rend.overlay === v ? null : v); this.renderSheet(true); this.sfx('click'); const L = { security: 'Security map: cross = dark and unwatched, stripe = lit only, dot = camera only, no mark = lit and on camera.', clean: 'Cleanliness map: cross = dirty, stripe = getting dirty.', carts: 'Cart map: cross = empty corral, stripe = running low, check = stocked.', hvac: 'HVAC map: cross = overloaded, stripe = no HVAC.', power: 'Power map: cross = shut off, over electrical capacity.' }; if (this.rend.overlay && !this.tab && L[v]) this.toast(L[v]); break; }
      case 'feedback': this.select(null); this.feedbackFocus=null; this.feedbackRequest=null; this.sheetKey=null; this.setTab('feedback',true); break;
      case 'requestHelp': this.select(null); this.feedbackFocus=null; this.feedbackRequest=+el.dataset.id; this.sheetKey=null; this.setTab('feedback',true); break;
      case 'complaintView': {
        if(el.dataset.property!=null && +el.dataset.property!==this.feedbackEpoch) break;
        let target; try { target=JSON.parse(el.dataset.target); } catch { break; }
        this.viewReportedTarget(target); break;
      }
      case 'complaintReview': this.select(null); this.setTab(v); break;
      case 'close': { const back = this.returnToRequests && this.tab === 'feedback'; this.returnToRequests = false; this.select(null); this.setTab(null); if (back && this.sim.s.convos.length) this.showRequests(); break; }
      case 'cmd': { const act = JSON.parse(el.dataset.cmd);
        if (act.type === 'borrow') { this.showTermLoanReview(act.amt); break; }
        if (act.type === 'loan') { this.showCreditReview(act.amt); break; }
        if (act.type === 'cancelOrder' && !el.dataset.confirmed) { this.confirmCancelOrder(act.id); break; }
        if (act.type === 'cancelOrder') this.closeModal(); // the confirmed tap closes its dialog, restoring the previous speed
        const result = this.do(act, true); if (result.ok && ['loan', 'borrow'].includes(act.type) && this.sim.s.lesson?.id === 'financing') { this.do({ type: 'tutFlag', flag: 'finAck' }); this.sim.poll(); this.renderTut(true); } if (act.type === 'renovate') { this.sim.poll(); if (!this.sim.s.objects[this.sel]) { const nu = this.sim.objs('unit').filter((u) => u.id > act.unit).pop(); this.sel = nu ? nu.id : null; } } if (['expandOffice', 'commission', 'delegateTask', 'delegateTaskFor', 'ownerTask', 'ownerMakeReady', 'renovate', 'collect', 'policy', 'borrow', 'payoff', 'loan', 'repay', 'ad', 'upperPricing', 'decision'].includes(act.type)) this.renderSheet(true); break; }
      case 'sel': this.select(+v, true); break;
      case 'mg01': this.openMoveOut(+v); break;
      case 'mg01c': this.openMoveOutClassic(+v); break;
      case 'hubWalk': this.openHub('explore'); break;
      case 'hubRetail': this.openRetailActivity(+v); break;
      case 'hubRetailCheck': if (this.retailActivity && supplyPick(this.retailActivity, v)) { this.sfx('click'); this.renderRetailActivity(); } break;
      case 'hubRetailPlace': if (this.retailActivity && supplyPlace(this.retailActivity, v)) { this.sfx('confirm'); this.renderRetailActivity(); } break;
      case 'yardPlan': openPlan(this, v); break;
      case 'yardPick': case 'yardKit': case 'yardGo': case 'yardQueue': planAct(this, a, v); break;
      case 'auctionShow': showAuction(this); break;
      case 'auctionHost': case 'auctionPull': case 'auctionLot': case 'auctionAsk': case 'auctionSold': auctionAct(this, a, v); break;
      case 'hubRetailFinish': this.finishRetailActivity(); break;
      case 'hubCart': this.openHub('cart', +v); break;
      case 'hubLock': this.openLock(+v); break;
      case 'hubMaint': this.openMaint(+v); break; // MG-HUB-4
      case 'hubPractice': this.openHub('practice'); break;
      case 'hubSheet': this.showHub(); break;
      case 'welcome': welcomeAction(this,v); break;
      case 'moving': moveAction(this,v); break;
      case 'careOpen': this.startCare(+v); break;
      case 'careListen': this.careSheet(true); break;
      case 'careChoice': this.careSheet(true,v); break;
      case 'careConfirm': this.settleCare(); break;
      case 'careLater': this.careQuiet = this.sim.day; this.closeModal(); this.renderFeed(true); break;
      case 'leaseOpen': this.leaseOpen(+v); break; // MG-HUB-5R3 leasing consultation and tour
      case 'leaseTour': this.leaseStep('leaseTour', +v); break;
      case 'leaseQuote': this.leaseStep('leaseQuote', +v); break;
      case 'leaseAsk': this.leaseStep('leaseFinish'); break;
      case 'leaseBack': if (this.lease) { this.lease.step = 'consult'; this.lease.note = ''; this.leaseRender(); } break;
      case 'leaseLeave': this.closeModal(); break;
      case 'leaseOfferHelp': this.closeModal(); this.leaseOpen(+v); break;
      case 'leaseOfferQuiet': this.leaseQuietDay = this.sim.day; this.closeModal(); break;
      case 'leaseOfferOff': saveHubSettings({ counter: false }); this.closeModal(); this.toast('Counter offers are off. Turn them back on in the Activity Hub.'); break;
      case 'hubSet': { const k = el.dataset.k, cur = hubSettings(); const val = k === 'sens' ? +v : k === 'turn' || k === 'hand' ? v : !cur[k]; saveHubSettings({ [k]: val }); this.showHub(); this.renderFeed(true); this.renderSheet(true); this.sfx('click'); break; }
      case 'returnPlanSpace': {
        const p=this.sim.s.cr01?.pending;
        if(!p||p.id!==el.dataset.request||!this.requestPanel||p.prospect.climate||
          this.sim.returnOptions().length||!this.canSurvey())break;
        const a=this.sim.s.customerAccounts[p.accountId];
        const current=a?.leaseIds.map(id=>this.sim.s.objects[this.sim.s.leases[id]?.unit]).find(Boolean);
        if(!current)break;
        this.requestSpeed(0);this.leaveRequests(false);this.setTab(null);this.setView('ext');
        this.pickTool('aisle');
        if(this.tool==='aisle'&&this.canTrace()){
          this.drawnLane={sim:this.sim,existing:true,size:p.prospect.size,limit:1,request:{id:p.id,name:a.name}};
          this.traceMode=true;this.rend.lookAt(current.x+current.w/2,current.y+current.h/2);
          this.renderActionBar();
        }
        break;
      }
      case 'returnOffer':
        this.answerConversation(+el.dataset.id,0,el.dataset.quote);
        break;
      case 'returnGoal':
      case 'returnFollow': {
        const s=this.sim.s,p=s.cr01?.pending;
        if(!p||p.id!==el.dataset.request||!this.requestPanel)break;
        const a=s.customerAccounts[p.accountId];
        const changed=a&&(el.dataset.a==='returnGoal'
          ? a.bookmark&&!a.bookmark.goal&&chooseStoryGoal(this.sim,a.leaseIds[0],'lease_opened')
          : !a.bookmark&&follow(this.sim,a.leaseIds[0],true));
        if(changed){
          this.g.autosavePaused?.();this.renderFeed(true);
        }
        break;
      }
      case 'convo': this.answerConversation(+el.dataset.id, +el.dataset.i); break;
      case 'peopleSite': {
        if(this.modalOpen()){this.requestSpeed(0);this.closeModal();}
        this.g.switchProperty(+v);
        (this.panelViews ||= {}).business='Tenants';
        this.peopleMode='risk';
        this.setTab('business',true);
        break;
      }
      case 'personCard': if(el.dataset.ptk==null||+el.dataset.ptk===this.g.company.active)this.personCard(+v);break;
      case 'peopleMode': this.peopleMode=v;this.peoplePage=0;this.renderSheet(true);break;
      case 'peoplePage': this.peoplePage=+v;this.renderSheet(true);break;
      case 'accountList': this.accountListAll = !this.accountListAll; this.renderSheet(true); break;
      case 'arriveGo': this.closeModal(); this.g.switchProperty(+v); this.setTab(null); this.g.showcase?.startTour?.(); break;
      case 'tutStart': this.tutBrief = false; this.tutMin = true; if (curBeat(this.sim)?.id === 'climate') this.do({ type: 'tutFlag', flag: 'climateDemandAck' }, true); this.renderTut(true); this.sfx('confirm'); break;
      case 'tutHold': { const h = curBeat(this.sim)?.hold; if (h && h.when(this.sim)) { const said = holdLabel(h, this.sim); this.tutBrief = false; this.tutMin = true; this.do({ type: 'tutFlag', flag: h.flag }, true); this.pickTool(null); this.sim.poll(); this.toast(typeof h.label === 'function' && /while/.test(said) ? 'They will keep building. Carry on.' : 'Fine. You can come back to it any time.'); } this.renderTut(true); this.sfx('confirm'); break; }
      case 'tutWalk': this.walkWithVisitor(); break;
      case 'gradPlan': this.closeModal(); this.do({ type: 'lg', op: 'plan', id: v }); this.sfx('confirm'); break;
      case 'reviewAsk': this.reviewAsk = v; this.renderSheet(true); this.sfx('click'); break;
      case 'tutNext': { const b = curBeat(this.sim); if (b) this.do({ type: 'tutFlag', flag: b.flag || b.id }); this.renderTut(true); this.sim.poll(); this.sfx('confirm'); break; }
      case 'tutSkip': this.do({ type: 'tutSkip' }); this.renderTut(true); break;
      case 'lessonStart': this.resumePopup('lessonOffer'); this.do({ type: 'lesson', op: 'start', id: v }); this.sim.poll(); this.tutMin = true; this.renderTut(true); this.renderSheet(true); this.sfx('confirm'); break;
      case 'rush': this.rush = !this.rush; this.replan(); this.sfx('click'); break;
      case 'requestMode': this.do({ type: 'policy', key: 'manualRequests', v: !this.sim.s.policies.manualRequests }); this.renderFeed(true); this.renderSheet(true); break;
      case 'requestPause': if (this.requestPanel && !this.requestSettings) { this.requestSpeed(0); this.renderRequestPanel(); this.sfx('click'); } break;
      case 'requestReview': this.do({ type: 'requestReview', id: +el.dataset.id }, true); this.renderFeed(true); break;
      case 'requests': this.showRequests(v === 'settings'); break;
      case 'convoAll': this.showRequests(); break;
      case 'lessonEnd': this.do({ type: 'lesson', op: 'end' }); this.renderTut(true); break;
      case 'lessonLater': this.resumePopup('lessonOffer'); this.do({ type: 'lesson', op: 'dismiss', id: v }); this.renderTut(true); break;
      case 'tutMin': this.tutMin = !this.tutMin; this.renderTut(true); break;
      case 'suggestPlacement': this.suggestPlacement(); break;
      case 'snapPlacement': { const n=this.nearestValidPlacement(); if(n){ this.buildRotation=n.rotation; this.planArgs={a:n.a,b:n.b}; this.replan(); } break; }
      case 'showPlacement': this.autoPanKey=null; this.guideScrolled=null; this.setTab(null); this.sel=null; this.renderSheet(true); this.showBlueprintTarget(); break;
      case 'recheckLayout': this.toast(verticalCheck(this.sim)); break;
      case 'tutWhy': this.tutWhy = !this.tutWhy; this.renderTut(true); break;
      case 'menu': this.showMenu(); break;
      case 'handbook': this.showHandbook(); this.sfx('click'); break;
      case 'modalClose': {
        const desk=el.closest?.('.desk-panel');
        this.closeModal();
        if(desk){this.rhythm.paint();this.$('desk').focus();}
        break;
      }
      case 'tabFromModal': this.closeModal(); this.setTab(v); break;
      case 'secureMode': this.securePaint = v; this.secureArea = null; this.replan(); break;
      case 'secureShortcut': {
        if (v === 'shallower' || v === 'deeper') this.secureSetback = Math.max(0, Math.min(this.sim.s.parcel.y1-this.sim.s.parcel.y0,(this.secureSetback ?? 6)+(v==='deeper'?1:-1)));
        this.secureArea = ['shallower','deeper'].includes(v) ? 'setback' : v;
        const {x0,y0}=this.sim.s.parcel;
        this.planArgs={a:{x:x0,y:y0},b:{x:x0,y:y0}}; this.replan(); break;
      }
      case 'secureGateType': this.secureLanes=v === 'compact' ? 'two-way' : v; this.secureGateFeet=v === 'compact' ? 10 : v === 'split' ? 30 : 15; this.secureTurn=0; this.replan(); break;
      case 'secureGateTurn': this.secureTurn=(this.secureTurn || 0)+1; this.replan(); break;
      case 'secureGateSwap': this.secureSide=this.secureSide==='left'?'right':'left'; this.replan(); break;
      case 'secureFirstGate': this.secureBehind=this.secureBehind===false; this.replan(); break;
      case 'secureReviewBack': this.cancelPlacement(); break;
      case 'secureStatus': this.toast(el.dataset.note); break;
      case 'new': this.guardNew(() => { this.closeModal(); this.g.newGame(v, this.houseRule && v === 'sc:' + this.houseRule.id && this.houseRule.rule ? { house: this.houseRule.rule } : undefined); const hr = HOUSE_RULES[this.g.sim?.s.scenario?.house]; if (hr) this.toast(`House rule: ${hr.name}. ${hr.text}`); this.houseRule = null; this.title = false; this.g.autosave?.(true); this.sfx('confirm'); }); break;
      case 'replaceYes': { const run = this.pendingNew; this.pendingNew = null; if (run) this.g.keepCurrent(this.contSave).then((r) => { if (stored(r) || !this.g.localsave.ok) run(); else this.toast(storeFailText(r, 'no new game was started'), 'bad'); }); break; }
      case 'replaceNo': this.pendingNew = null; if (this.title) this.showTitle(); else this.closeModal(); break;
      case 'restoreKept': this.restoreKept(); break;
      case 'scenarios': this.showScenarios(); this.sfx('click'); break;
      case 'sandboxSetup': this.showSandbox(); this.sfx('click'); break;
      case 'sbOpt': { const k = el.dataset.k, val = JSON.parse(v);
        if (k === 'kind') { const keep = { start: this.sb.start, goal: this.sb.goal, market: this.sb.market, parcelWidth: this.sb.parcelWidth, parcelDepth: this.sb.parcelDepth }; this.sb = { ...sbDefaults(val), ...keep }; }
        else if (k === 'preset') { const P = SB_PRESETS[val]; Object.assign(this.sb, { preset: val, cash: P.cash, demand: P.demand, costs: P.costs, wear: P.wear }); }
        else { this.sb[k] = val; if (['cash', 'demand', 'costs', 'wear'].includes(k) && this.sb.kind === 'business') this.sb.preset = 'custom'; if (k === 'start' && val === 'empty') this.sb.staff = 'owner'; }
        this.showSandbox(); this.sfx('click'); break; }
      case 'sbAdv': this.sbAdv = !this.sbAdv; this.showSandbox(); this.sfx('click'); break;
      case 'sbFunds': this.do({ type: 'sbFunds', amt: +v }, true); this.setMeta(this.g.metaName(), this.g.modeLabel(this.sim.s)); this.renderSheet(true); break;
      case 'sbSet': this.do({ type: 'sbSet', k: el.dataset.k, v: JSON.parse(v) }, true); this.setMeta(this.g.metaName(), this.g.modeLabel(this.sim.s)); this.renderSheet(true); break;
      case 'sbStart': { const sb = { ...this.sb };
        if (this.sbAdv && sb.start === 'empty') {
          const inputs = [...this.root.querySelectorAll('[data-parcel-dimension]')];
          if (inputs.some(input => !input.checkValidity())) { inputs.find(input => !input.checkValidity()).reportValidity(); break; }
          for (const input of inputs) sb[input.dataset.parcelDimension] = input.valueAsNumber;
        }
        this.guardNew(() => { this.closeModal(); this.g.newGame('custom', sb); this.title = false; this.g.autosave?.(true); this.sfx('confirm'); }); break; }
      case 'switchProp':
        this.g.switchProperty(+v);
        // The funding guide needs Portfolio again after attach clears the sheet.
        if (el.dataset.portfolio && this.g.company?.active === +v) {
          (this.panelViews ||= {}).growth = 'Portfolio';
          this.setTab('growth', true);
          this.renderSheet(true);
        }
        this.sfx('tab'); break;
      case 'ownership': if (+v === this.g.company.active) this.showOwnership(); break;
      case 'ownershipRoute': {
        if (+el.dataset.ptk !== this.g.company.active) { this.closeModal(); break; }
        this.closeModal();
        if (el.dataset.route === 'sale') this.showPropertyInvestment(this.g.company.active);
        else if (el.dataset.route === 'finance') { this.select(null); this.setTab('business', true); this.jumpSection('Financing'); }
        else this.devReview(v);
        break;
      }
      case 'devReview': this.devReview(v, el.dataset.ptk != null ? +el.dataset.ptk : null); break; // PX-02D4
      case 'renovateReview': this.showRenovation(+v, el.dataset.kind); break;
      case 'renovateConfirm': this.confirmRenovation(); break;
      case 'pricesFor': if (+v !== this.g.company?.active) this.g.switchProperty(+v); (this.panelViews ||= {}).business = 'Prices'; this.setTab('business', true); this.renderSheet(true); this.sfx('tab'); break; // PX-02D3: viewing never moves the Owner
      case 'portfolioJobs': this.g.switchProperty(+v); this.select(null); this.setTab('operate', true); this.jumpSection('Work queue'); this.sfx('click'); break;
      case 'portfolioSort': if (SORTS[v]) { this.portfolioSort = v; this.renderSheet(true); } this.sfx('click'); break;
      case 'portfolioAttention': this.openPortfolioAttention(+v); break;
      case 'ownerWorkHere': {
        const result = this.g.workHere(+v);
        if(result.ok&&+v!==this.g.company.active){
          this.toast(result.msg+' Viewing '+this.g.company.props[this.g.company.active].name+'.','good');
          this.renderSheet(true);break;
        }
        this.toast(result.msg, result.ok ? 'good' : 'bad');
        this.renderSheet(true);
        break;
      }
      case 'acquire': this.showAcquisitionReview(v, el.dataset.m, el.dataset.s || null); break;
      case 'acquisitionFinancing': this.fundingContext=null; this.setTab('business',true); this.jumpSection('Financing'); break;
      case 'seeAcquisitions': this.jumpSection('Acquisitions'); break;
      case 'acquisitionConfirm': this.confirmAcquisitionReview(); break;
      case 'transfer': this.showTransferReview(+el.dataset.from, +el.dataset.to, +v, el.dataset.m); break;
      case 'propertyInvestment': this.showPropertyInvestment(+v); break;
      case 'propertySaleReview': this.showPropertySale(+v); break;
      case 'propertySaleConfirm': this.confirmPropertySale(v); break;
      case 'propertySaleHistory': this.showPropertySaleHistory(); break;
      case 'transferSurplus': this.showSurplusTransfer(+el.dataset.from, +el.dataset.to); break;
      case 'transferAmountReview': this.reviewSurplusTransfer(); break;
      case 'transferConfirm': this.confirmTransferReview(v); break;
      case 'developmentFunding': this.showDevelopmentFunding(Number(el.dataset.draft)); break;
      case 'developmentFundingReview': {
        const input = this.$('developmentFundingAmount');
        if (input?.reportValidity()) this.showDevelopmentFundingQuote(input.valueAsNumber);
        break;
      }
      case 'developmentFundingConfirm': this.confirmDevelopmentFunding(v); break;
      case 'comebackClose': if (this.sim.s.scenario?.status === 'won') this.do({ type: 'comebackAck' }); this.scMin = true; this.renderTut(true); break;
      case 'comebackWork': this.scMin = true; this.renderTut(true); this.select(null); this.setTab('operate'); this.jumpSection('Work queue'); break;
      case 'comebackReadiness': this.scMin = true; this.renderTut(true); this.select(null); this.setTab('growth'); this.jumpSection('Growth Readiness'); break;
      case 'comebackCareer': this.scMin = true; this.renderTut(true); this.select(null); this.setTab('growth'); this.jumpSection('Operator career'); break;
      case 'yardExplore': this.scMin = true; this.renderTut(true); this.select(null); this.setTab('growth'); this.jumpSection('Your next improvement'); break;
      case 'rescueLeasing': if (this.sim.s.scenario?.status === 'won') this.do({type:'comebackAck'}); this.scMin=true; this.renderTut(true); this.setTab('growth',true); this.jumpSection('Your next improvement'); break;
      case 'yardWatch': { const ids=this.sim.objs('unit').filter(u=>unitInService(this.sim.s,u)&&u.commercial==='ready').map(u=>u.id); this.do({type:'yardFocus',ids},true); this.renderSheet(true); this.renderTut(true); break; }
      case 'sandboxReserveStart': this.startSandboxReserveWait(); break;
      case 'reserveStart': this.startReserveWait(v); break;
      case 'reserveResume': this.resumeReserveWait(); break;
      case 'reserveReview': this.reviewReserveWait(); break;
      case 'reservePreview': if(this.reserveResult)this.previewYardOpportunity(null,this.reserveResult); break;
      case 'reserveStop': this.reserveWait?.stop('You stopped waiting.'); break;
      case 'careerDrivePreview': this.previewCareerDriveOpportunity(); break;
      case 'yardOpportunity': this.previewYardOpportunity(v); break;
      case 'peopleInspect': this.closeModal();this.setTab(null);this.select(+v);break;
      case 'yardUnit': { const u=this.sim.s.objects[+v]; if(u?.type==='unit'){this.setTab(null);this.select(null);this.setView(u.access==='drive'?'ext':u.f||0);this.rend.lookAt(u.x+u.w/2,u.y+u.h/2);this.select(u.id);}break; }
      case 'yardPrices': this.setTab('business',true); this.jumpSection('New-tenant rents'); break;
      case 'rescuePricingReview': this.showRescuePricing(v); break;
      case 'rescuePricingConfirm': { const p=this.pricingReview; if(p?.sim!==this.sim)break; const r=this.do({type:'rescuePricing',approach:p.approach,expectedAsk:p.ask},true); if(r.ok){this.pricingReview=null;this.closeModal();this.renderSheet(true);}else this.showRescuePricing(p.approach); break; }
      case 'creditReview': this.showCreditReview(+v); break;
      case 'creditConfirm': this.confirmCreditReview(); break;
      case 'termLoanReview': this.showTermLoanReview(+v); break;
      case 'acquisitionLoanReview': this.showTermLoanReview(Number(this.$('acquisition-loan-amount')?.value), 'acquisition'); break;
      case 'termLoanConfirm': this.confirmTermLoanReview(); break;
      case 'fundingReview': this.fundingContext=this.plan?.args?{sim:this.sim,args:structuredClone(this.plan.args)}:null; this.showCreditReview(0); break;
      case 'financingHelp': this.closeModal(); this.do({type:'lesson',op:'start',id:'financing'},true); this.renderTut(true); break;
      case 'projectPreview': this.previewProject(v); break;
      case 'projectView': this.viewProject(v); break;
      case 'projectExplore': this.setTab('growth', true); this.jumpSection('Your next improvement'); break;
      case 'yardPreview': this.previewYardInfill(v); break;
      case 'yardLater': this.setTab(null); break;
      case 'yardDemand': this.scMin = true; this.renderTut(true); this.select(null); this.setTab('business'); this.jumpSection('Your market'); break;
      case 'comebackHire': this.scMin = true; this.renderTut(true); this.hireRoleFocus = 'porter'; this.select(null); this.setTab('operate'); this.jumpSection('Hire capacity'); break;
      case 'comebackUnit': {
        const t = this.sim.s.scenario?.targets?.find(t => t.id === +v);
        const us = t ? targetUnits(this.sim.s, t) : [];
        const u = us.find(u => !unitInService(this.sim.s, u)) || us[0];
        if (u) { this.scMin = true; this.renderTut(true); this.setTab(null); this.setView(u.f || 0); this.rend.lookAt(u.x + u.w/2, u.y + u.h/2); this.select(u.id); }
        break;
      }
      case 'cedarDriveway': this.reviewCedarDriveway(+v); break;
      case 'scenMin': this.scMin = !this.scMin; this.renderTut(true); break;
      case 'scnChoice': { const i = v.lastIndexOf(':'); const r = this.do({ type: 'scnChoice', ev: v.slice(0, i), i: +v.slice(i + 1) }); if (r && r.msg) this.toast(r.msg, r.ok ? 'good' : 'bad'); if (r && r.ok) { this.sfx('confirm'); this.scMin = true; } this.renderTut(true); break; }
      case 'scnProject': { const r = this.do({ type: 'scnProject', id: v }); if (r && r.msg) this.toast(r.msg, r.ok ? 'good' : 'bad'); if (r && r.ok) this.sfx('confirm'); this.renderTut(true); break; }
      case 'scnResults': this.showScenarioEnd(); break;
      case 'scnKeep': this.closeModal(); break;
      case 'houseRule': { const i = v.lastIndexOf(':'); this.houseRule = { id: v.slice(0, i), rule: v.slice(i + 1) || null }; const m = this.root.querySelector('.scn-sheet'), y = m?.scrollTop || 0; this.showScenarioDetail(v.slice(0, i)); const q = this.root.querySelector('.scn-sheet'); if (q) q.scrollTop = y; this.sfx('click'); break; }
      case 'scnDetail': this.houseRule = null; this.showScenarioDetail(v); this.sfx('click'); break;
      case 'scnBack': this.showScenarios(true); this.sfx('click'); break;
      case 'saveCode': this.showSave(); break;
      case 'saveFile': this.g.saveFile(); break;
      case 'loadOpen': this.showLoad(); break;
      case 'gfx': { const g = this.g; if (g.autoQ) { g.autoQ = false; g.rend.setQuality(2); } else if (g.rend.quality > 0) g.rend.setQuality(g.rend.quality - 1); else { g.autoQ = true; g.rend.setQuality(2); } writePrefs({ quality: g.autoQ ? 'auto' : g.rend.quality }); this.showMenu(); break; } // VA-01: remembered on this device
      case 'battery': this.g.battery = !this.g.battery; this.showMenu(); break;
      case 'photo': this.closeModal(); this.g.showcase.enterPhoto(); break;
      case 'tour': this.closeModal(); this.g.showcase.startTour(); break; // a manual Pause stays paused through the tour
      case 'lens': this.g.showcase.setLens(!this.g.showcase.lensPref); this.showMenu(); break;
      case 'continue': { const d = this.contSave, check = this.contLateCheck; if (!d) break;
        const told = (r, note) => { const m = r.meta || {}; this.closeModal(); this.sfx('confirm'); this.toast(`${note}Restored ${m.name || 'your game'}: Day ${+m.day || 1}${m.time ? ', ' + m.time : ''}, ${money(+m.cash || 0)} cash (${this.ago((r.at || 0) * 1000)}${r.src === 'server' ? ', from the save server' : ''}).`, note ? 'bad' : 'good'); };
        this.g.loadCode(d.code, true, check, { requireUnified: true }).then(async (ok) => {
          if (ok) { this.g.autosave?.(true); return told(d, this.contRecovery || (d.src === 'backup' ? 'The latest autosave was missing, so the backup was used. ' : '')); }
          if (check && (!this.title || !this.root.querySelector('#modal > .title'))) return;
          const b = this.contBackup; if (b && b !== d && await this.g.loadCode(b.code, true, check, { requireUnified: true })) return told(b, 'The latest autosave was damaged, so the previous one was used. ');
          if (check && (!this.title || !this.root.querySelector('#modal > .title'))) return;
          this.contSave = null; this.showTitle(); this.toast('That autosave could not be loaded, and no backup worked. Load a save code or file instead.', 'bad');
        }); break; }
      case 'loadCode': { const ta = this.root.querySelector('#loadTa'); this.importSave(ta ? ta.value : '', 'code'); break; }
      case 'importYes': this.confirmImport(); break;
      case 'importNo': this.pendingImport = null; this.showLoad(); break;
      case 'archiveOpen': this.showArchive(); break;
      case 'archiveRestore': this.restoreArchived(+v); break;
      case 'loadFile': this.root.querySelector('#loadFile').click(); break;
      case 'copy': { // the clipboard promise can reject (permission denied); fall back to execCommand and only claim success when it worked
        const ta = this.root.querySelector('#saveTa'); ta.select();
        const fallback = () => { let ok = false; try { ok = !!(document.execCommand && document.execCommand('copy')); } catch (e2) { ok = false; } this.toast(ok ? 'Save code copied' : 'Could not copy - the code is selected, use your device copy', ok ? 'good' : 'bad'); };
        try { const pr = navigator.clipboard && navigator.clipboard.writeText(ta.value); if (pr && pr.then) pr.then(() => this.toast('Save code copied', 'good'), fallback); else fallback(); } catch (err) { fallback(); }
        break; }
      case 'music': this.g.audio.setMusic(!this.g.audio.musicOn); this.showMenu(); break;
      case 'mute': this.g.audio.setMuted(!this.g.audio.muted); this.showMenu(); break;
      case 'captions': this.g.audio.setCaptions(!this.g.audio.captions); this.showMenu(); break;
      case 'camangle': { const P = this.g.rend && this.g.rend.premium; if (P) { P.setAngle(P.angle === 'corner' ? 'street' : 'corner'); writePrefs({ camAngle: P.angle }); this.g.rend.fitProperty(this.phone() ? this.safeRect() : null); } this.showMenu(); break; } // VA-01R2: remembered on this device
      case 'fps': this.g.showFps = !this.g.showFps; this.showMenu(); break;
      case 'focus': if(el.dataset.f!=null) this.setView(+el.dataset.f); this.rend.lookAt(+el.dataset.x, +el.dataset.y); break;
      case 'rent': { const k = el.dataset.k; const cur = this.sim.s.market.ask[k]; this.do({ type: 'setRent', key: k, v: cur + (+v) }); this.renderSheet(true); this.sfx('click'); break; }
      case 'policy': this.do({ type: 'policy', key: v, v: !this.sim.s.policies[v] }); this.renderSheet(true); this.sfx('click'); break;
    }
  }
  onInput(e) {
    const el = e.target;
    if (el.dataset.propertySaleDestination != null) {
      this.showPropertySale(+el.dataset.propertySaleDestination, el.value === '' ? null : +el.value);
      return;
    }
    if(el.dataset.verticalOption){const R=this.verticalReview;if(R)this.showVertical(R.shell,{...R,[el.dataset.verticalOption]:el.checked});return;} if (el.dataset.sectionPicker && el.value) { this.sheetTall = true; this.renderSheet(true); this.jumpSection(el.value); return; } if (el.dataset.vol) this.g.audio.setVol(el.dataset.vol, +el.value);
    if (el.id === 'loadFile' && el.files[0]) { const f = el.files[0]; el.value = ''; f.text().then((t) => this.importSave(t, 'file'), () => this.showImportError('That file could not be read. Nothing was changed.', 'file')); }
  }
  do(action, feedback = false) {
    const r = this.sim.dispatch(action) || {};
    if (r.ok && ['borrow','payoff','loan','repay'].includes(action.type)) this.g.refreshCompanyGoals?.();
    if (r.ok) this.g.autosavePaused?.();
    // SL-1 GAT-10c: a kept security line is confirmed as a held notice, so the phone's one-toast feed cannot replace it (e.g. with 'Progress saved').
    if (feedback && r.msg) { if (r.ok && r.lineKept) this.holdNotice(r.msg, 'good'); else this.toast(r.msg, r.ok ? 'good' : 'bad'); }
    if (feedback) this.sfx(r.ok ? 'click' : 'refuse');
    return r;
  }

  // ------------------------------------------------------------ tabs / sheets
  setTab(t, expanded = t === 'growth') {
    if(t!=='build'&&this.livingMode){this.livingMode=null;this.livingCache=null;this.livingPhase=null;this.livingEditIndex=null;this.livingSelected=null;this.livingSpatialMode=null;this.livingFeedback=null;this.plan=null;this.planArgs=null;this.rend.setPreview(null);}
    this.moreOpen = false;
    if(this.retrofitReview)this.endRetrofit();
    this.reserveWait?.interrupt('Navigation paused waiting.');
    this.sectionMenuKey = null; this.sectionChoice = null; this.attnList = null;
    if (t === 'growth' && this.plan && this.plan.args) {
      this.growthPlanArgs = structuredClone(this.plan.args);
      this.growthProposal = { sim: this.sim, args: this.growthPlanArgs, view: this.rend.view, yardGuide: this.yardGuide?.sim === this.sim ? this.yardGuide : null, projectKey: this.projectProposal?.sim === this.sim ? this.projectProposal.key : null };
    }
    if(t!=='feedback') { this.feedbackFocus=null; this.feedbackRequest=null; }
    this.tab = t; if (t !== 'build' && this.tool) this.pickTool(null); if (!t && this.sel == null) this.sheetTall = false;
    if (t) this.sel = null, this.rend.setSelection(null);
    this.sheetTall = !!expanded;
    if (t === 'business') this.do({ type: 'tutFlag', flag: 'businessOpened' });
    for (const b of this.root.querySelectorAll('#tabs button')) b.classList.toggle('on', b.dataset.v === t);
    this.renderSheet(true);
    // Maple, 'Customers tell you': go straight to the feedback card instead of leaving the player to hunt for it.
    if (t === 'operate' && this.sim.s.tut?.on && !this.title && curBeat(this.sim)?.id === 'feedback') { (this.panelViews ||= {}).operate = 'Today'; this.sheetTall = true; this.renderSheet(true); this.jumpSection('Customer feedback'); }
  }
  setView(v) {
    this.rend.setView(v);
    if (this.sel != null && !this.selectionOnActiveFloor(this.sel)) this.select(null);
    this.syncFloorUi();
    if (this.tool) this.replan();else if(this.isLiving())this.livingPreview();
  }
  // One source of truth: the renderer's view drives EXT/F1/Floors highlights and the chooser label.
  syncFloorUi() {
    if (!this.root || !this.root.querySelectorAll) return;
    const v = this.rend.view, upper = Number.isInteger(v) && v > 0, proposed = upper && this.verticalQuote && this.verticalQuote.f === v;

    const label = upper ? `F${v + 1}${proposed ? ' new' : ''} ▾` : 'Floors', key = String(v) + label;
    if (this.hFloorKey === key) return; this.hFloorKey = key;
    for (const b of this.root.querySelectorAll('#floors button')) b.classList.toggle('on', b.dataset.a === 'floorChoose' ? upper : String(b.dataset.v) === String(v));
    for(const b of this.root.querySelectorAll('#floors button')){
      if(b.dataset.a==='view')b.textContent=b.dataset.v==='ext'?'Yard':'Floor 1';
    }
    const fb = this.root.querySelector('[data-a="floorChoose"]'); if (fb) { fb.textContent = label; fb.setAttribute('aria-pressed', upper ? 'true' : 'false'); }
  }
  // A different game/property starts from clean transient UI. Only the save-owned view is carried over (validated).
  resetSession(view) {
    this.livingMode=null;this.livingCache=null;this.livingOther=null;this.livingSelected=null;this.livingSpatialMode=null;this.livingFeedback=null;this.livingTapAnchor=false;this.livingPage='map';this.livingReturnView=null;
    this.rowLane=null;this.drawnLane=null;this.traceMode=false;
    if(this.$?.("modal")?.querySelector?.(".move-panel")) { cancelMoving(this); this.$("modal").innerHTML=""; this.resumePopup("modal"); }
    cancelWelcome(this); this.welcomeQuiet=null;
    this.featuredMove=null;
    this.lensVisit=null;this.nextDeskPaint=0;
    this.rhythm?.propertyChanged();
    if(this.rhythm)this.rhythm.result=null;
    this.peopleMode='recent';this.peoplePage=0;this.passedVisit=null;
    this.moveQuiet = null; this.hWalkKey = null; this.leaseOQ = null;
    this.leaveCare();
    this.leaveRetailActivity();
    this.developmentFundingReview = null;
    this.inspectionPresentation?.reset(this.sim);
    const inspectionNotice = this.$('inspectionNotice');
    if (inspectionNotice) { inspectionNotice.hidden = true; inspectionNotice.textContent = ''; }
    this.reserveWait?.stop('Session changed.');this.reserveNotice=null;this.reserveResult=null;this.reserveOffers=null;
    for (const toast of this.toasts || []) toast.el.remove();
    this.toasts = []; this.heldNotice = null;
    this.hydrateProgress();
    this.growthProposal = null; this.growthPlanArgs = null;
    this.projectProposal = null;
    this.removalReview = null; this.pricingReview = null; this.acquisitionReview = null; this.creditReview = null; this.termLoanReview = null; this.fundingContext = null; this.transferReview = null; this.propertySaleReview = null;
    this.yardGuide = null;
    this.floorBuilding = null;
    this.hCash = null; this.hSub = null; this.hTime = null; this.hSpeed = null;
    this.cashSub = null; this.goalT = -Infinity; this.lastCoach = -Infinity;
    this.sectionMenuKey = null; this.sectionChoice = null;
    this.panelViews = {}; this.attnList = null; this.hAttn = null;
    this.scMin = true; this.scKey = null;
    if (this.rend.setOverlay) this.rend.setOverlay(null);
    if (this.rend.setPreview) this.rend.setPreview(null);
    this.verticalReview = null; this.verticalQuote = null; this.verticalPreviousView = null; this.verticalPreviewing = false;
    this.requestPanel = false; this.sheetTall = false; this.pendingImport = null; this.moreOpen = false;
    const ctl = this.root.querySelector && this.root.querySelector('.viewctl.open'); if (ctl) { ctl.classList.remove('open'); const m = ctl.querySelector('[data-a="viewMore"]'); if (m) m.setAttribute('aria-expanded', 'false'); }
    this.hFloorKey = null; this.setView(this.validView(view ?? 'ext'));
  }
  // Selected view to restore from a save: 'ext' or an existing completed floor, otherwise a safe fallback.
  validView(v) { if (v === 'ext') return 'ext'; const max = Math.max(1, ...this.sim.objs('shell').map((o) => o.floors || 1)); return Number.isInteger(v) && v >= 0 && v < max ? v : 'ext'; }
  // Context below the selected floor is visible, but cannot be inspected.
  selectionOnActiveFloor(id) {
    if (id == null || this.rend.view === 'ext') return true;
    const f = this.rend.view, sim = this.sim, s = sim.s;
    if (typeof id === 'object') {
      if (id.kind === 'dirt') return id.f === f;
      if (id.kind === 'cart') return s.carts.some(c => c.id === id.id && (c.f || 0) === f);
      return false;
    }
    const o = s.objects[id]; if (!o) return false;
    if (o.type === 'shell') return f < (o.floors || 1);
    if (o.type === 'elevator' || o.type === 'stairs')
      return (sim.D.at.get(f * s.W * s.H + o.y * s.W + o.x) || []).includes(id);
    return (o.f || 0) === f;
  }
  select(id, keepTab = false) {
    this.moreOpen = false;
    if(this.retrofitReview)this.endRetrofit();
    if (!this.selectionOnActiveFloor(id)) id = null;
    this.reserveWait?.interrupt('Inspection paused waiting.');
    if (id != null) this.sectionMenuKey = null;
    this.sel = id; this.rend.setSelection(typeof id === 'number' ? id : null);
    if (id == null && !this.tab) this.sheetTall = false;
    if (id != null && !keepTab) { this.sheetTall = false; this.tab = null; for (const b of this.root.querySelectorAll('#tabs button')) b.classList.remove('on'); }
    const o = typeof id === 'number' && this.sim.s.objects[id];
    if (o && o.type === 'corral') this.do({ type: 'tutFlag', flag: 'corralInspected' });
    this.renderSheet(true);
    if (id != null && o?.type !== 'office') requestAnimationFrame(() => this.keepSelVisible());
  }
  renderSheet(force = false) {
    this.syncFeedbackProperty();
    const box = this.$('sheet');
    // Keep the actual choice buttons (and an in-progress tap) stable through background refreshes.
    // This is transient UI only; switching panel/property or choosing/closing releases the hold.
    if (this.sectionMenuKey && this.sectionMenuKey === this.tab && this.sel == null && !this.tool && box.querySelector('[data-section-menu]')) return;
    if (this.sectionMenuKey && this.sectionMenuKey !== this.tab) this.sectionMenuKey = null;
    if (this.tool) { box.innerHTML = ''; this.resumePopup('panel'); return; }
    let html = '';
    if (this.sel != null) html = this.inspector(); // MP-1: removals live in the header More menu (sheet()), not ahead of the panel
    else if (this.tab === 'build') html = this.buildSheet();
    else if (this.tab === 'feedback') html = this.feedbackSheet();
    else if (this.tab === 'operate') html = this.operateSheet();
    else if (this.tab === 'business') html = this.businessSheet();
    else if (this.tab === 'growth') html = this.growthSheet();
    if (!html) { box.innerHTML = ''; this.resumePopup('panel'); return; }
    if(this.sheetTall) this.pauseForPopup('panel'); else this.resumePopup('panel');
    const key = this.sel != null ? 'sel:' + JSON.stringify(this.sel) : this.tab;
    const sameSheet=this.sheetKey===key; const statusOpen=sameSheet && !!box.querySelector('.status-key')?.open; const sectionScroll=sameSheet ? (box.querySelector('.section-shortcuts')?.scrollLeft || 0) : 0;
    const body = box.querySelector('.body'); const st = body && this.sheetKey === key ? body.scrollTop : 0; this.sheetKey = key;
    const cats = box.querySelector('.cats'); const cs = cats ? cats.scrollLeft : 0;
    if (!force && this.sheetHtml === html) return;
    const yardDetails = sameSheet && box.querySelectorAll ? [...box.querySelectorAll('[data-yard-detail][open]')].map(d=>d.dataset.yardDetail) : [];
    const loanAmount = sameSheet ? box.querySelector('#acquisition-loan-amount')?.value : null;
    const wasOpen = !!box.firstChild; this.sheetHtml = html; box.innerHTML = html;
    if (box.querySelectorAll) for (const d of box.querySelectorAll('[data-yard-detail]')) d.open = yardDetails.includes(d.dataset.yardDetail);
    const loanSelect = box.querySelector('#acquisition-loan-amount');
    if (loanAmount && loanSelect?.querySelector(`option[value="${loanAmount}"]`)) loanSelect.value = loanAmount;
    if (!wasOpen && box.firstChild) box.firstChild.classList.add('enter');
    const statusKey=box.querySelector('.status-key'); if(statusKey) statusKey.open=statusOpen; const sections=box.querySelector('.section-shortcuts'); if(sections) sections.scrollLeft=sectionScroll;
    const nb = box.querySelector('.body'); if (nb) nb.scrollTop = st;
    const nc = box.querySelector('.cats'); if (nc) { nc.scrollLeft = cs; const on = nc.querySelector('button.on'); if (on) { const r = on.getBoundingClientRect(), cr = nc.getBoundingClientRect(); if (r.left < cr.left || r.right > cr.right) nc.scrollLeft += r.left - cr.left - 14; } }
    const cv = box.querySelector('canvas.chart'); if (cv) this.drawChart(cv);

  }
  closeSectionMenu() {
    this.sectionMenuKey = null; this.renderSheet(true);
  }
  jumpSection(label, { recordTutorial = true } = {}) {
    this.sectionMenuKey = null;
    if (recordTutorial) this.recordSection(label); else this.sectionChoice = { tab: this.tab, label };
    if (this.attnList) { this.attnList = null; this.renderSheet(true); }
    const body = this.$('sheet').querySelector('.body'); if (!body) return;
    if(!this.sheetTall) { this.sheetTall=true; this.renderSheet(true); return this.jumpSection(label, { recordTutorial }); }
    // MI R2: a section lives in one named view; jumping to it selects that view first.
    const owner = [...body.querySelectorAll('h3[data-section]')].find((h) => h.dataset.section === label)?.closest?.('.view-pane');
    if (owner && owner.hidden && PANEL_VIEWS[this.tab]?.includes(owner.dataset.view)) { (this.panelViews ||= {})[this.tab] = owner.dataset.view; this.renderSheet(true); return this.jumpSection(label, { recordTutorial: false }); }
    const heading = [...body.querySelectorAll('h3[data-section]')].find((h) => h.dataset.section === label);
    if (heading) body.scrollTop += heading.getBoundingClientRect().top - body.getBoundingClientRect().top - 8 - this.stickyInset(body);
  }
  // MI R2: the sticky view switcher covers the top of the panel body; scrolled targets land below it.
  stickyInset(box) { const n = box?.querySelector?.('.panel-nav'); return n && getComputedStyle(n).position === 'sticky' ? Math.max(0, n.offsetHeight - 8) : 0; }
  // The shown section (internal routing; no visible selector since MI R2 corrections). Tutorial flags are read-only records.
  recordSection(label) {
    this.sectionChoice = { tab: this.tab, label };
    if (this.tab === 'business' && label === 'New-tenant rents' && this.sim.s.tut?.on) this.do({ type: 'tutFlag', flag: 'pricingSeen' }); // read-only: Beat 5 counts Pricing seen
    if (this.tab === 'operate' && label === 'Work queue' && this.sim.s.tut?.on) this.do({ type: 'tutFlag', flag: 'jobsSeen' }); // read-only: Beat 7 counts Jobs seen
  }
  // The named view that holds a section (MI R2), or null when it is not rendered.
  viewOfSection(key) { const r = this.root; if (!r?.querySelectorAll) return null; const h = [...r.querySelectorAll('.sheet h3[data-section]')].find((x) => x.dataset?.section === key); return h?.closest?.('.view-pane')?.dataset?.view || null; }
  // MI R2 §4: one attention list per panel (badge, strip and full list render the same list).
  attnDismissedSet() { this.attnDismissed ||= new WeakMap(); let d = this.attnDismissed.get(this.sim); if (!d) this.attnDismissed.set(this.sim, d = new Set()); return d; }
  attnAll(tab) { return attentionItems(this, tab); }
  attnDismissedItems(tab) { const d = this.attnDismissedSet(); return this.attnAll(tab).filter((it) => it.dismissible && d.has(it.key)); }
  attnFor(tab) { const d = this.attnDismissedSet(); return this.attnAll(tab).filter((it) => !(it.dismissible && d.has(it.key))); }
  attnCap() { return typeof innerHeight === 'number' && innerHeight < 740 ? 2 : 3; } // MI R2 §8: two rows at 375x667, three at 390x844
  shortPhone() { return typeof innerHeight === 'number' && innerHeight < 740; }
  panelView(tab) { const views = PANEL_VIEWS[tab]; if (!views) return null; this.panelViews ||= {}; if (!views.includes(this.panelViews[tab])) this.panelViews[tab] = views[0]; return this.panelViews[tab]; }
  sheet(title, sub, body, extra = '', opts = {}) {
    let lead = '';
    const panel = PANEL_OF_TITLE[title] && this.sel == null && this.tab === PANEL_OF_TITLE[title] ? PANEL_OF_TITLE[title] : null;
    // Section keys keep their established names (tutorial, jumps, diagnostics); MI R2 renamed headings map onto them.
    const sections = { Operate: [['Work queue', 'Jobs'], ['Staff', 'Staff'], ['Hire capacity', 'Hire'], ['Manager log', 'Decisions'], ['Overlays', 'Overlays'], ['Carts', 'Carts'], ['Policies', 'Policies']], Business: [['Bills &amp; reserve', 'Bills'], ['Financing', 'Financing'], ['Collections', 'Collections'], ['Pending rent notices', 'Notices'], ['New-tenant rents', 'Pricing'], ['Your market', 'Demand'], ['Operating performance', 'Statement'], ['Customer relationships', 'Customers']], Growth: [['Develop this property', 'Develop'], ['Development results', 'Results'], ['Open for business', 'Open'], ['Review next', 'Review next'], ['Your next improvement', 'My yard'], ['Growth Readiness', 'Readiness'], ['Operator career', 'Career'], ['Customer experience', 'Experience'], ['Lessons', 'Lessons'], ['What needs attention', 'Diagnostics'], ['Acquisitions', 'Properties']] }[title];
    const renamed = [['Hire', 'Hire capacity'], ['Manager’s decisions', 'Manager log'], ['Last 30 days: result', 'Operating performance'], ['Ready to grow checklist', 'Growth Readiness']];
    if (sections) {
      const tagged = new Set();
      body = body.replace(/<h3>(.*?)<\/h3>/g, (html, text) => {
        const key = renamed.find(([shown]) => text.startsWith(shown))?.[1];
        const section = sections.find(([prefix]) => (key || text).startsWith(prefix)); if (!section || tagged.has(section[0])) return html; // one menu entry per section (e.g. "Collections policies" stays a plain heading)
        tagged.add(section[0]);
        return `<h3 data-section="${section[0]}">${text}</h3>`;
      });
      // MI R2 corrections: the view switcher is the panel's only visible navigation (the section selector and shortcut row
      // were redundant with it). Section headings keep their data-section keys for jumps, links, diagnostics and the tutorial.
      // The Needs You strip scrolls with the panel; the switcher stays pinned above the view, compact and expanded alike.
      if (panel) lead = (this.attnList === panel ? '' : stripHtml(this.attnFor(panel), this.attnCap(), this.attnDismissedItems(panel).length)) + `<div class="panel-nav">${this.sheetTall ? (opts.strip || '') : ''}${switcherHtml(panel, this.panelView(panel), {}, this.sim.s.lg ? [] : ['Town'])}</div>`;
      if (panel && this.attnList === panel) body = fullListHtml(this.attnFor(panel), this.attnDismissedItems(panel), this.panelView(panel)) + body.replace(/<div class="view-pane" data-view="([^"]*)">/g, '<div class="view-pane" data-view="$1" hidden>');
    }
    const build=title==='Build'||title==='Plan property'||title==='A Place of Their Own', office=title==='Office';
    // Keep completion and work assignment controls outside the collapsible information body.
    const actions = [];
    if (this.sel != null && !office) body = body.replace(/<button\b[^>]*>[\s\S]*?<\/button>/g, button => {
      const cmd = button.match(/data-cmd='([^']*)'/);
      if (!cmd) { if (/data-a="(?:staffHelp|verticalReview|verticalStructureReview|upgradeRetrofit|inspectElevator)"/.test(button)) { actions.push(button); return ''; } return button; }
      let type; try { type = JSON.parse(cmd[1]).type; } catch { return button; }
      if (!['commission', 'ownerMakeReady', 'ownerTask', 'ownerTaskFor', 'ownerClean', 'ownerRoom', 'delegateTask', 'delegateTaskFor', 'callVendor', 'collect'].includes(type)) return button; // construction cancel is kept apart from routine actions
      actions.push(button); return '';
    });
    const actionRail = actions.length ? `<div class="dock-actions" aria-label="Task actions">${actions.join('')}</div>` : '';
    // MP-1: destructive actions for the selected object sit behind a labelled More menu; each still opens its own paused review.
    const moreItems = this.sel != null ? this.removalActions() : '';
    const moreBtn = moreItems ? `<button class="panel-more" data-a="sheetMore" aria-expanded="${!!this.moreOpen}" aria-controls="sheet-more">More</button>` : '';
    const moreMenu = moreItems && this.moreOpen ? `<div id="sheet-more" class="more-menu" role="group" aria-label="More actions for ${esc(title)}"><small>Removal opens a paused review with the exact charge before anything changes.</small>${moreItems}</div>` : '';
    return `<div class="sheet${this.sheetTall ? ' tall' : ' compact'}${build?' build-dock':''}${office?' office-panel':''}"><header><h2>${esc(title)}<span class="sub">${this.sheetTall?(this.heldSpeed()?`Held · resumes at ${this.heldSpeed()}×`:'Paused'):esc(sub||'')}</span></h2>${moreBtn}<button class="panel-size" data-a="sheetGrow" aria-expanded="${!!this.sheetTall}">${this.sheetTall?'Back to map':'Details'}</button><button class="x" data-a="close" aria-label="Close panel">${I.x}</button></header>${moreMenu}${extra}${actionRail}<div class="body">${lead}<div class="dock-summary">${this.dockSummary(title,sub)}</div><div class="detail-content">${body}</div></div></div>`;
  }

  // MP-1: one-line state of a unit's optional lights/cameras for the compact panel (display only).
  unitEquipmentSummary(o) {
    const s=this.sim.s;if(o.retrofitOrder&&s.orders.some(q=>q.id===o.retrofitOrder))return 'Installing';
    const att=mountedOn(this.sim,o.id),lights=att.filter(f=>f.type!=='camera').length,cams=att.filter(f=>f.type==='camera').length;
    if(!lights&&!cams)return 'None';
    return [lights?`${lights} light${lights>1?'s':''}`:'',cams?`${cams} camera${cams>1?'s':''}`:''].filter(Boolean).join(' · ');
  }
  loadingCourt(o){
    const s=this.sim.s,D=this.sim.D;
    const cells=[...D.courtCells].filter(i=>i%s.W>=o.x&&i%s.W<o.x+o.w&&Math.floor(i/s.W)>=o.y&&Math.floor(i/s.W)<o.y+o.h);
    const parked=s.vehicles.filter(v=>cells.includes(v.parked)).length;
    const incoming=s.vehicles.filter(v=>cells.includes(v.dest)&&!cells.includes(v.parked)).length;
    const side=o.x+o.w/2<s.W/2?'West':'East';
    return {cells,parked,incoming,side};
  }
  cartStation(o){
    const sim=this.sim,s=sim.s;
    const home=s.carts.filter(c=>c.home===o.id);
    return {ready:sim.cartsAt(o.id).length,inuse:home.filter(c=>c.st==='inuse').length,
      recovery:home.filter(c=>c.st==='stranded'||c.st==='damaged'||c.st==='corral'&&c.cond<.2).length,
      arriving:s.agents.filter(a=>a.kind==='cust'&&a.corral===o.id&&a.st==='toCorral').length,
      waiting:s.agents.filter(a=>a.kind==='cust'&&a.corral===o.id&&a.st==='waitCart').length,
      total:home.length};
  }
  dockSummary(title,sub) {
    const sim=this.sim,s=sim.s;
    if(title==='Build') return '';
    let pairs=[],siteSummary='';
    if(title==='Operate') {const oldest=s.tasks.length?Math.max(0,...s.tasks.map(t=>sim.day-dayOf(t.created))):null;pairs=[[oldest==null?'Jobs':'Jobs · oldest',oldest==null?0:`${s.tasks.length} · ${oldest?oldest+'d':'<1d'}`],['Staff',s.staff.length],['Office queue',s.officeQ.length]];}
    else if(title==='Business') {const {P,m}=this.positionParts(),rcv=sim.receivables();pairs=[['Available after bills & recommended reserve',m(P.available)],['Cash',money(s.cash)],['Owed to you',rcv.n?`${money(rcv.amt)} · ${rcv.n} behind`:money(rcv.amt)]];} // MI R2 §3: compact financial triage (same figures as the Money position strip)
    else if(title==='Growth') {const review=growthReview(sim,this.g.company,careerDriveOpportunity(sim,this.g.company)),R=sim.growthReadiness(null);pairs=[['Next improvement',review?.title||'None yet'],['Ready to grow',`${R.checks.filter(c=>c.ok).length}/${R.checks.length}`],['Reputation',pct(sim.reputation())]];}
    else if(title==='Customer feedback') pairs=[['Recent reports',s.thoughts.filter(t=>t.kind==='bad').length],['Requests',s.convos.filter(c=>!this.sim.reviewHeld(c)).length]];
    else {const o=typeof this.sel==='number'&&s.objects[this.sel];const status=o?.cstate==='built'?'Built · not ready':o?.cstate==='ready'?'Opening automatically':o?.type==='unit'?UNIT_STATUS[unitStatus(o)].label:null;pairs=o?.type==='unit'?[['Status',status],['Size',o.access==='drive'?o.size:`${o.size} · ${floorName(o.f)}`]]:[['Selected',sub||title]];
      if(o?.type==='canopy'){
        const {cells,parked,incoming,side}=this.loadingCourt(o);
        if(cells.length)pairs=[[side+' loading court',cells.length+' covered'],['Loading now',parked+' parked · '+incoming+' arriving']];
      }
      if(o?.type==='corral'&&o.cstate==='operating'){
        const q=this.cartStation(o);
        pairs=[['Available carts',q.ready],['On the way / waiting',q.arriving+' / '+q.waiting],['Home carts to recover',q.recovery]];
      }
      if(o?.type==='unit'&&o.renovated&&o.livingFinish){pairs=[['Status',status],['Finish',(LIVING_FINISHES[o.livingFinish]||o.livingFinish)+' · '+Math.round((o.cond??1)*100)+'%'],['Rent',money(sim.askFor(o))+'/mo']];}
      else if(o?.type==='unit'&&o.cstate==='operating'&&upgradesEnabled(sim))pairs.push(['Lights & cameras',this.unitEquipmentSummary(o)]);
      if(o?.type==='unit'&&o.access==='drive'&&o.cstate==='construction'){
        const ord=s.orders.find(q=>q.id===o.order);
        if(ord){const waiting=ord.waiting||sim.groundPredecessor(ord);
          pairs[0]=['Construction',waiting?'Waiting':DRIVE_BUILD_STAGES[driveBuildStage(ord)].label+' · '+pct(ord.prog)];
        }
      } else {
        const build=localBuildOutcome(sim,o);
        if(build)siteSummary=`<small class="note" data-qa="build-dock-outcome">Your build: ${build.leased}/${build.members.length} leased · ${money(build.rent)}/mo contracted rent</small>`;
      }
    }
    return `<div class="dock-metrics${title==='Business'?' fin':''}">${pairs.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(String(v))}</b></div>`).join('')}</div>${siteSummary}`;
  }
  // ------------------------------------------------------------ BUILD
  isLiving(){return this.livingMode===this.sim&&livingEligible(this.sim);}
  livingProjection(exclude=null){
    if(!this.isLiving())return null;
    const b=livingBook(this.sim),key=JSON.stringify([b.active,b.alternatives[b.active].commands,this.sim.s.structV,this.sim.s.t,exclude]);
    if(this.livingCache?.sim!==this.sim||this.livingCache.key!==key)this.livingCache={sim:this.sim,key,projection:projectLiving(this.sim,null,exclude)};
    return this.livingCache.projection;
  }
  toggleLiving(){
    if(this.isLiving()){this.livingMode=null;this.livingCache=null;this.livingPhase=null;this.livingEditIndex=null;this.pickTool(null);return;}
    if(!livingEligible(this.sim))return;
    this.requestSpeed(0);this.pickTool(null);this.livingMode=this.sim;livingBook(this.sim,true);
    this.livingCache=null;this.livingPhase=null;this.livingPage='map';this.livingSelected=null;this.livingSpatialMode=null;this.g.autosavePaused?.();this.livingAction(()=>true);
  }
  livingAction(fn){
    if(!this.isLiving())return;
    fn();this.livingCache=null;this.livingPhase=null;this.livingEditIndex=null;this.livingSelected=null;this.livingSpatialMode=null;this.livingFeedback=null;this.livingPage='map';this.pickTool(null);this.sheetTall=false;
    this.livingPreview();
    this.g.autosavePaused?.();this.renderSheet(true);
  }
  livingPanel(page){
    if(!this.isLiving())return;
    this.livingFeedback=null;this.livingPage=page;this.sheetTall=page!=='map';this.renderSheet(true);
    const body=this.$('sheet').querySelector('.body');if(body)body.scrollTop=0;
  }
  livingPreview(){
    const p=this.livingProjection();if(!p)return;
    const f=this.toolFloor(),row=p.rows[this.livingSelected];
    const selected=new Set((row?.cells||[]).map(c=>(c.f||0)+':'+c.x+','+c.y));
    const visible=c=>(c.f||0)===f;
    this.rend.setPreview({...p.ghost,items:p.ghost.items.filter(visible).map(c=>({...c,selected:selected.has((c.f||0)+':'+c.x+','+c.y)})),units:p.ghost.units.filter(visible),creates:p.ghost.creates.filter(visible)});
  }
  livingSelect(i,locate=false){
    if(!this.isLiving())return;
    const b=livingBook(this.sim),c=b.alternatives[b.active].commands[i];if(!c)return;
    this.livingSelected=i;this.livingSpatialMode=null;this.livingFeedback=null;this.livingPage='map';this.sheetTall=false;
    if(locate){this.setView(this.validView(c.f));this.rend.lookAt(c.a.x,c.a.y);}
    this.livingPreview();this.renderSheet(true);
  }
  livingMapTap(cell){
    if(!this.isLiving()||!cell)return false;
    if(this.tool){
      if(this.livingTapAnchor&&this.planArgs&&TOOLS[this.tool].shape!=='tap'){
        this.placeMove(cell);this.finishPlacement();this.livingTapAnchor=false;
      }else{
        this.placeStart(cell);this.finishPlacement();this.livingTapAnchor=TOOLS[this.tool].shape!=='tap';
      }
      this.renderActionBar();return true;
    }
    const b=livingBook(this.sim),a=b.alternatives[b.active],p=this.livingProjection();
    if(this.livingSpatialMode&&this.livingSelected!=null){
      const c=a.commands[this.livingSelected];
      if(!c||c.f!==this.toolFloor()){this.livingFeedback={message:'Choose a destination on the same floor.'};this.renderSheet(true);return true;}
      const copy=this.livingSpatialMode==='copy',i=this.livingSelected;
      const r=relocateLivingItem(this.sim,i,cell.x,cell.y,copy);
      if(!r.ok){this.livingFeedback={message:r.msg};this.renderSheet(true);return true;}
      this.livingAction(()=>true);this.livingSelect(copy?a.commands.length-1:i);
      return true;
    }
    const i=p.rows.findLastIndex(row=>(row.cells||[]).some(c=>(c.f||0)===this.toolFloor()&&c.x===cell.x&&c.y===cell.y));
    if(i>=0)this.livingSelect(i);
    else {this.livingSelected=null;this.livingPreview();this.renderSheet(true);}
    return true;
  }
  editLivingComponent(i,copy=false){
    if(!this.isLiving())return;
    const a=livingBook(this.sim).alternatives[livingBook(this.sim).active].commands[i];if(!a||a.type==='renovate')return;
    this.pickTool(a.tool);this.livingEditIndex=copy?null:i;this.buildRotation=a.rotation??null;this.climate=!!a.climate;this.wideFace=!!a.wideFace;this.flip=!!a.flip;this.shellFloors=a.shellFloors??2;this.upgradeOptions={lighting:a.lighting||'none',outsideCameras:!!a.outsideCameras,excludedFixtures:[]};
    this.setView(this.validView(a.f));this.planArgs={a:{...a.a},b:{...a.b},dir:a.dir,axis:a.axis,...(a.trace?{trace:structuredClone(a.trace)}:{})};
    this.traceMode=!!a.trace;this.replan();
  }
  commitLiving(){
    if(!this.isLiving()||!this.livingPhase)return;
    const result=confirmLivingPhase(this.sim,this.livingPhase.stamp,this.livingPhase.limit);
    if(result.ok && result.orders?.includes('renovate')){
      const b=livingBook(this.sim), a=b?.alternatives[b.active];
      const lastOrder=[...(a?.orders||[])].reverse().find(o=>o.summary?.units?.length);
      this.livingLastResult=lastOrder?{sim:this.sim,order:lastOrder}:null;
    } else if(result.ok){
      this.livingLastResult=null;
    }
    this.toast(result.msg||'Phase confirmed',result.ok?'good':'bad');this.livingAction(()=>true);this.livingPanel('orders');
  }
  livingHtml(){
    if(!livingEligible(this.sim))return '';
    if(!this.isLiving())return '<div class="living-entry"><button class="btn pri" data-a="livingToggle">A Place of Their Own</button><span>Sketch, phase and own your facility — no cost until you commit.</span></div>';
    const b=livingBook(this.sim),a=b.alternatives[b.active],p=this.livingProjection(),q=this.livingPhase;
    const other=b.alternatives[1-b.active];
    const otherKey=JSON.stringify([1-b.active,other.commands,this.sim.s.structV,this.sim.s.t]);
    if(this.livingPage==='compare'&&(this.livingOther?.sim!==this.sim||this.livingOther.key!==otherKey))this.livingOther={sim:this.sim,key:otherKey,projection:projectLiving(this.sim,1-b.active)};
    const comparison=this.livingOther?.projection;
    const page=this.livingPage||'map', selected=a.commands[this.livingSelected], r=p.rows[this.livingSelected];
    const btn=(action,label,value,extra='')=>'<button class="btn sm '+extra+'" data-a="'+action+'"'+(value==null?'':' data-v="'+value+'"')+'>'+label+'</button>';
    const cmdName=c=>c.type==='renovate'?'Finish renovation ('+(c.units?.length||0)+(c.units?.length===1?' unit)':' units)'):(TOOLS[c.tool]?.name||c.tool);
    const nav='<div class="living-nav">'+[['map','Map'],['add','Add'],['compare','Compare'],['orders','Orders']].map(([id,label])=>btn('livingPanel',label,id,page===id?'pri':'')).join('')+'</div>';
    const alternatives='<div class="living-alts">'+[0,1].map(i=>btn('livingAlt','Design '+(i?'B':'A'),i,b.active===i?'pri':'')).join('')+'<button class="btn sm" data-a="livingUndo" '+(!a.undo.length?'disabled':'')+'>Undo</button><button class="btn sm" data-a="livingRedo" '+(!a.redo.length?'disabled':'')+'>Redo</button></div>';
    let body='';
    if(page==='map'){
      const status=this.livingSpatialMode?'Tap a new anchor tile to '+(this.livingSpatialMode==='copy'?'copy':'move')+' the entire component.':selected?(r?.ok?(r.units?r.units+' units · ':'')+money(r.cost):r?.msg||'Needs changes'):a.commands.length?'Tap a colored draft on the map to edit it.':'Add components (including multi-story shells) to sketch your place. Phase and commit when ready.';
      body=alternatives+'<p class="living-status'+(this.livingFeedback?' neg':'')+'" role="status">'+esc(this.livingFeedback?this.livingFeedback.message+' Choose another tile or cancel.':status)+'</p>';
      if(this.livingSpatialMode)body+=btn('livingSpatialCancel','Cancel move/copy',null);
      else if(selected)body+='<div class="living-selected"><b>'+esc(cmdName(selected))+'</b><div class="living-nav">'+(selected.type==='renovate'?'':btn('livingSpatial','Move','move')+btn('livingSpatial','Copy','copy')+btn('livingEdit','Edit',this.livingSelected))+btn('livingRemove','Remove',this.livingSelected)+'</div></div>';
      else body+='<div class="living-chips">'+a.commands.map((c,i)=>btn('livingSelect',esc(cmdName(c)),i)).join('')+'</div>';
    }else if(page==='compare'){
      const describe=p=>{const m=p.metrics;return '<b>'+p.units+' units · '+money(p.cost)+'</b><small>'+m.sqft.toLocaleString()+' sq ft · '+m.cells+' layout cells · '+m.ready+'/'+p.units+' meet opening requirements'+(m.freightAverage==null?'':' · '+m.freightAverage+' freight graph steps avg')+(m.siteCovered?' · '+m.siteCovered+' property units served by nearby shelter':'')+(m.power?' · '+m.power.demand.toFixed(1)+' / '+m.power.capacity+' kW':'')+'</small><small>'+esc(Object.entries(m.mix).map(([k,n])=>n+' × '+k).join(' · '))+'</small><small>Cash after estimate: '+money(p.cashAfter)+(p.valid?'':' · some components invalid')+'</small>';};
      body='<div class="living-compare"><div><small>Design '+(b.active?'B':'A')+'</small>'+describe(p)+'</div><div><small>Design '+(b.active?'A':'B')+'</small>'+describe(comparison)+'</div></div><p class="note">Hypothetical completed layout, not a revenue forecast.</p>'+alternatives+'<div class="living-item"><label for="livingName">Place name</label><input id="livingName" maxlength="24" value="'+esc(a.name||('Design '+(b.active?'B':'A')))+'"><label for="livingFinish">Architectural finish</label><select id="livingFinish">'+Object.entries(LIVING_FINISHES).map(([k,v])=>'<option value="'+k+'" '+((a.finish||'classic')===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'+btn('livingIdentity','Claim this place',null,'pri')+'</div>';
    }else if(page==='orders'){
      const unitListText=ids=>(ids||[]).map(id=>this.sim.s.objects[id]?.num??id).join(', ');
      const rentAmt=(n,cents=false)=>money(n, cents || Math.abs(n - Math.round(n)) > 1e-6);
      const projLine=proj=>{
        if(!proj||!proj.count)return '';
        const parts=[];
        if(proj.monthlyLift>0){
          parts.push('+'+rentAmt(proj.monthlyLift)+'/mo rent'+(proj.count>1?' ('+proj.count+' units)':''));
          if(proj.paybackMonths!=null)parts.push('~'+proj.paybackMonths+' mo leased payback');
        }else if(proj.restyleOnly){
          parts.push('+$0/mo (restyle only)');
        }
        if(proj.condLiftedCount>0){
          parts.push(proj.condLiftedCount===1?'Cond '+proj.minCondBefore+'% → '+proj.maxCondAfter+'%':'Restores wear on '+proj.condLiftedCount+' units');
        }
        return parts.join(' · ');
      };
      const preLeaseNote=proj=>{
        if(!proj||!proj.needsPreLeaseWork)return '';
        const reqs=[];
        if(proj.prepCount>0)reqs.push('Prep '+proj.prepHoursTotal+'h');
        if(proj.drivewayCount>0)reqs.push(proj.drivewayCostTotal>0?'Driveway '+money(proj.drivewayCostTotal):'Driveway access');
        return 'Payback starts once prepared/accessible & leased ('+reqs.join(' · ')+' separate).';
      };
      const rows=a.commands.map((c,i)=>{const r=p.rows[i];const reno=c.type==='renovate';return '<div class="living-item"><b>'+esc(cmdName(c))+' · '+(r.ok?money(r.cost):'Needs changes')+'</b><small>'+esc(r.ok?(reno?'Units '+unitListText(c.units)+' · '+(LIVING_FINISHES[c.finish]||'Classic')+' finish':r.units?r.units+' planned units':'Planned component'):r.msg)+'</small>'+(this.livingFeedback?.index===i?'<p class="living-status neg" role="status">'+esc(this.livingFeedback.message)+'</p>':'')+'<div class="row wrap">'+btn('livingSelect','Locate draft',i)+btn('livingEarlier','Earlier',i)+btn('livingLater','Later',i)+btn('livingRemove','Remove',i)+'</div>'+(reno?'':'<div class="row wrap">'+[[0,-1,'North'],[-1,0,'West'],[1,0,'East'],[0,1,'South']].map(([dx,dy,label])=>btn('livingNudge',label,i+','+dx+','+dy)).join('')+'</div>')+'</div>';}).join('');
      const formatRenoSummary=r=>{
        const su=r.summary; if(!su?.units?.length)return '';
        const uList=su.units.map(x=>'Unit '+x.num).join(', ');
        const first=su.units[0];
        const condTxt=su.units.length===1?(first.condBefore!==first.condAfter?first.condBefore+'% → '+first.condAfter+'% cond':first.condAfter+'% cond'):'';
        const askB=first.askBefore??first.marketBefore, askA=first.askAfter??first.marketAfter;
        const rentTxt=su.units.length===1&&askA>askB?'Rent '+money(askB)+' → '+money(askA)+'/mo':'';
        return ' · '+esc([uList,su.finishName+' finish',condTxt,rentTxt].filter(Boolean).join(' · '));
      };
      const outcomes=livingOutcome(this.sim).slice(-6).map(r=>'<p class="note">'+esc(r.label)+' · '+esc(r.status)+' · '+money(r.cost)+(r.refund==null?'':' · '+money(r.refund)+' refunded')+formatRenoSummary(r)+(r.units?' · '+r.usable+'/'+r.units+' operating · '+r.leased+' leased':'')+(r.rent==null?'':' · '+money(r.rent)+' received rent')+(r.objects.some(id=>this.sim.s.objects[id])?' '+btn('livingLocate','Locate',r.objects.find(id=>this.sim.s.objects[id])):'')+'</p>').join('');
      const multiNote = q?.multiStoryNote ? '<p class="note">'+esc(q.multiStoryNote)+'</p>' : '';
      const renoRows = q?.rows?.filter(row=>row.command?.type==='renovate') || (q?.command?.type==='renovate'?[q]:[]);
      const hasReno = renoRows.length > 0;
      const qRenoCmd = renoRows[0]?.command || null;
      const qProj = qRenoCmd ? renovationProjection(this.sim, qRenoCmd.units, qRenoCmd.finish) : null;
      const qFinishName = qRenoCmd ? (LIVING_FINISHES[qRenoCmd.finish]||'Classic') : null;
      const qBeforeAfter = qProj && qProj.count ? (() => {
        if (qProj.count === 1) {
          const x = qProj.units[0], inf = x.info;
          const lines = ['Unit '+x.num+' ('+x.size+') → '+qFinishName+' finish'];
          if (inf.askUpside > 0) { const c=Math.abs(inf.askBefore-Math.round(inf.askBefore))>1e-6||Math.abs(inf.askAfter-Math.round(inf.askAfter))>1e-6; lines.push('Rent: '+rentAmt(inf.askBefore,c)+' → '+rentAmt(inf.askAfter,c)+'/mo (+'+rentAmt(inf.askUpside,c)+'/mo · ~'+qProj.paybackMonths+' mo leased)'); }
          else if (inf.kind === 'restyle') lines.push('Rent: '+money(inf.askAfter)+'/mo unchanged (+$0/mo restyle only)');
          if (inf.condGain > 0) lines.push('Condition: '+inf.condBefore+'% → '+inf.condAfter+'%');
          return lines;
        }
        const lines = ['Units '+unitListText(qRenoCmd.units)+' → '+qFinishName+' finish'];
        const pl = projLine(qProj);
        if (pl) lines.push(pl);
        return lines;
      })() : [];
      const confirmReserveWarn = q && q.status==='valid' && q.affordable ? (q.available < 0 ? '<p class="living-reno-warn" role="alert">Reserve warning: dips '+money(Math.abs(q.available))+' into your bill and reserve cushion.</p>' : (q.available < q.cost ? '<p class="living-reno-warn" role="status">Tight reserve: leaves only '+money(q.available)+' above bills and reserve after this spend.</p>' : '')) : '';
      const confirmCard = q ? '<div class="living-item living-confirm" role="region" aria-label="Renovation confirmation"><div class="living-confirm-head"><b>'+esc(hasReno && q.rows?.length===1 ? 'Confirm renovation' : (q.label||'Next phase'))+'</b><span class="living-confirm-cost">'+money(q.cost)+'</span></div>'
        +(qBeforeAfter.length?'<div class="living-confirm-ba">'+qBeforeAfter.map(l=>'<p>'+esc(l)+'</p>').join('')+'</div>':'')
        +(q.status==='valid'?'<div class="living-confirm-fin"><span>Cash after: <b>'+money(this.sim.s.cash - q.cost)+'</b></span><span>Safe cushion: <b>'+money(q.available)+'</b></span></div>':'<p class="living-reno-warn bad" role="alert">'+esc(q.reason||'Complete prerequisites first.')+'</p>')
        +confirmReserveWarn
        +(qProj && qProj.needsPreLeaseWork ? '<p class="note">'+esc(preLeaseNote(qProj))+'</p>' : (hasReno ? '<p class="note">Refurbishes finish &amp; restores wear (+'+RENOVATION_RENT_PCT+'% rent &amp; value once per unit). Unselected units stay unchanged.</p>' : ''))
        +multiNote
        +(q.rows?.length>1?'<small>'+q.rows.map(row=>esc(row.label)+(row.command?.type==='renovate'?' (Units '+esc(unitListText(row.command.units))+')':'')+' · '+money(row.cost)).join(' / ')+'</small>':'')
        +(q.blocked?'<p class="note">Remaining orders: '+esc(q.blocked)+'</p>':'')
        +'<div class="living-confirm-actions"><button class="btn pri living-confirm-go" data-a="livingCommit" '+(q.status!=='valid'||!q.affordable||!q.stamp?'disabled':'')+'>Commit this phase · '+money(q.cost)+'</button><button class="btn" data-a="livingReviewCancel">Cancel</button></div></div>' : '';
      const lastOrder = !q && this.livingLastResult?.sim === this.sim ? this.livingLastResult.order : null;
      const resultCard = lastOrder?.summary?.units?.length ? (() => {
        const su = lastOrder.summary;
        const fu = renovationFollowUp(this.sim, lastOrder.objects || su.units.map(u=>u.id));
        const unitLines = su.units.slice(0, 4).map(u => {
          const askB = u.askBefore ?? u.marketBefore, askA = u.askAfter ?? u.marketAfter;
          const parts = ['Unit '+u.num, su.finishName+' finish'];
          if (askA > askB) { const c=Math.abs(askB-Math.round(askB))>1e-6||Math.abs(askA-Math.round(askA))>1e-6; parts.push('Rent '+rentAmt(askB,c)+' → '+rentAmt(askA,c)+'/mo (+'+rentAmt(askA - askB,c)+'/mo)'); }
          else parts.push('Rent '+money(askA)+'/mo unchanged');
          if (u.condAfter > u.condBefore) parts.push('Cond '+u.condBefore+'% → '+u.condAfter+'%');
          return '<p>'+esc(parts.join(' · '))+'</p>';
        }).join('') + (su.units.length > 4 ? '<p>+'+(su.units.length - 4)+' more units updated</p>' : '');
        return '<div class="living-item living-result" role="status"><div class="living-result-head"><b>Renovation complete · '+money(lastOrder.cost)+' spent</b><button class="btn sm" data-a="livingResultDismiss">Dismiss</button></div><div class="living-result-ba">'+unitLines+'</div>'+(fu?'<p class="living-result-hint">'+esc(fu.hint)+'</p><div class="living-result-actions"><button class="btn pri living-result-follow" data-a="livingLocate" data-v="'+fu.unitId+'">'+esc(fu.label)+'</button></div>':'')+'</div>';
      })() : '';
      if(this.livingRenoSim!==this.sim){this.livingRenoSim=this.sim;this.livingRenoIds=new Set();}
      const finishKey = a.finish || 'classic';
      const finishName = LIVING_FINISHES[finishKey] || 'Classic';
      const vacant = renovationEligibleUnits(this.sim, finishKey);
      const completed = renovationCompletedUnits(this.sim, finishKey);
      const validIds = new Set(vacant.map(u=>u.id));
      for(const id of [...this.livingRenoIds])if(!validIds.has(id))this.livingRenoIds.delete(id);
      const unitInfos = new Map(vacant.map(u=>[u.id, renovationUnitInfo(this.sim, u, finishKey)]));
      const chosenUnits = vacant.filter(u=>this.livingRenoIds.has(u.id));
      const chosenIds = chosenUnits.map(u=>u.id);
      const chosenProj = renovationProjection(this.sim, chosenIds, finishKey);
      const chosenTotal = chosenProj.cost;
      const safeAvail = this.sim.financialPosition({spend:0}).available;
      const availAfter = chosenTotal > 0 ? chosenProj.availableAfter : safeAvail;
      const pickerReserveWarn = chosenTotal > 0
        ? (this.sim.s.cash < chosenTotal
          ? '<p class="living-reno-warn bad" role="alert">Not enough cash ('+money(this.sim.s.cash)+' on hand vs '+money(chosenTotal)+').</p>'
          : (availAfter < 0
            ? '<p class="living-reno-warn" role="alert">Reserve warning: '+money(chosenTotal)+' exceeds safe reserve ('+money(Math.max(0,safeAvail))+') by '+money(Math.abs(availAfter))+'.</p>'
            : (availAfter < chosenTotal
              ? '<p class="living-reno-warn" role="status">Tight reserve: leaves only '+money(availAfter)+' above bills and reserve after this spend.</p>'
              : '')))
        : '';
      const pickerProjHtml = chosenIds.length ? '<div class="living-reno-proj"><span>'+esc(projLine(chosenProj))+'</span>'+(chosenProj.needsPreLeaseWork?'<small>'+esc(preLeaseNote(chosenProj))+'</small>':'')+'</div>' : '';
      const hasSeparatePrep = vacant.some(u=>{const inf=unitInfos.get(u.id); return inf.prepHours>0||inf.drivewayBlocked;});
      const doneBlock = completed.length ? '<div class="living-reno-done"><small>Already refurbished ('+esc(finishName)+' · 100%): '+completed.map(u=>'Unit '+esc(String(u.num??u.id))).join(', ')+'. Switch finish in Compare to restyle.</small></div>' : '';
      const renoPicker = (vacant.length || completed.length) ? '<div class="living-item living-reno"><div class="living-reno-head"><b>Selective unit renovation</b>'+(vacant.length?'<div class="living-reno-quick">'+btn('livingRenoAll','Select all',null)+(chosenIds.length?btn('livingRenoClear','Clear',null):'')+'</div>':'')+'</div><small>'+(vacant.length?'Pick vacant units for '+esc(finishName)+' finish (+'+RENOVATION_RENT_PCT+'% rent &amp; value once per unit).'+(hasSeparatePrep?' Unit prep and driveway repair remain separate.':' Unselected units stay unchanged.'):'All vacant operating units are already refurbished in '+esc(finishName)+' finish at 100% condition.')+'</small>'+(this.livingFeedback&&this.livingFeedback.index==null?'<p class="living-status neg" role="status">'+esc(this.livingFeedback.message)+'</p>':'')+(vacant.length?'<div class="living-reno-list">'+vacant.map(u=>{const on=this.livingRenoIds.has(u.id),inf=unitInfos.get(u.id);const condPart=inf.condGain>0?inf.condBefore+'% → '+inf.condAfter+'% cond':inf.condBefore+'% cond';const pb=inf.askUpside>0?Math.ceil(inf.cost/inf.askUpside):null;const valPart=inf.askUpside>0?'+'+rentAmt(inf.askUpside)+'/mo (~'+pb+' mo)':(inf.kind==='restyle'?'Restyle from '+inf.currentFinish+' (+$0/mo)':'Restore wear');const tags=[];if(inf.prepHours>0)tags.push('Prep '+inf.prepHours+'h');if(inf.drivewayBlocked)tags.push(inf.drivewayBuilding?'Driveway paving':inf.drivewayCost!=null?'Driveway '+money(inf.drivewayCost):'No access');if(!tags.length)tags.push('Ready to lease');return '<button type="button" class="living-reno-unit'+(on?' on':'')+'" data-a="livingRenoToggle" data-v="'+u.id+'" aria-pressed="'+(on?'true':'false')+'"><span class="living-reno-check" aria-hidden="true">'+(on?'✓':'')+'</span><span class="living-reno-meta"><b>Unit '+esc(String(u.num??u.id))+' · '+esc(u.size)+'</b><small>'+esc(condPart+' · '+valPart)+'</small><small class="living-reno-sub">'+esc(tags.join(' · '))+'</small></span><span class="living-reno-cost">'+money(inf.cost)+'</span></button>';}).join('')+'</div><div class="living-reno-total"><span>'+(chosenIds.length?chosenIds.length+' '+(chosenIds.length===1?'unit':'units')+' selected':'No units selected')+'</span><b>Total: '+money(chosenTotal)+'</b></div>'+pickerProjHtml+pickerReserveWarn+'<button class="btn pri living-reno-submit" data-a="livingRenovate" data-v="'+chosenIds.join(',')+'" '+(chosenIds.length?'':'disabled')+'>'+(chosenIds.length?'Queue renovation · '+chosenIds.length+' '+(chosenIds.length===1?'unit':'units')+' · '+money(chosenTotal):'Select units to renovate')+'</button>':'')+doneBlock+'</div>' : '';
      const invSum = livingInvestmentSummary(this.sim);
      const invCard = invSum && !q ? (() => {
        const lines = [];
        if (invSum.renoOrders) {
          const liftTxt = invSum.liveMonthlyLift > 0
            ? '+'+money(invSum.liveMonthlyLift)+'/mo live'+(invSum.estPaybackMonths ? ' (~'+invSum.estPaybackMonths+' mo payback)' : '')
            : (invSum.potentialMonthlyLift > 0 ? '+$0/mo leased yet (+'+money(invSum.potentialMonthlyLift)+'/mo potential)' : 'Restyle / wear restoration');
          lines.push('<p><b>Renovations:</b> '+money(invSum.renoSpend)+' · '+invSum.renoLeased+'/'+invSum.renoOperating+' leased · '+esc(liftTxt)+'</p>');
        }
        if (invSum.buildOrders) {
          lines.push('<p><b>Builds:</b> '+money(invSum.buildSpend)+' · '+invSum.buildLeased+'/'+invSum.buildOperating+' leased'+(invSum.buildRent > 0 ? ' · '+money(invSum.buildRent)+' rent received' : '')+'</p>');
        }
        return lines.length ? '<div class="living-item living-inv" role="region" aria-label="Investment performance"><b>Investment performance · '+money(invSum.totalSpend)+' committed</b>'+lines.join('')+'</div>' : '';
      })() : '';
      body=confirmCard+resultCard+(a.commands.length&&!q?'<div class="living-nav">'+btn('livingReview','Review next order',1)+btn('livingReview','Review ready phase',8,'pri')+'</div>':'')+(a.commands.length||q||resultCard?'':'<p class="note">No uncommitted orders.</p>')+renoPicker+rows+invCard+outcomes;
    }
    const confirming = page==='orders' && !!this.livingReview && this.livingReview.sim===this.sim;
    return '<section class="living-plan living-'+page+(confirming?' living-confirming':'')+'"><div class="living-head"><b>'+esc(a.name||'Design '+(b.active?'B':'A'))+' · '+p.units+' units · '+money(p.cost)+'</b>'+btn('livingToggle','Exit',null)+'</div>'+(confirming?'':nav)+body+'</section>';
  }
  buildSheet() {
    const s = this.sim.s; const cats = CATEGORIES.filter((c) => Object.values(TOOLS).some((t) => t.cat === c.id));
    const catHtml = `<div class="cats">${cats.map((c) => `<button data-a="cat" data-v="${c.id}" class="${c.id === this.cat ? 'on' : ''}">${c.name}</button>`).join('')}</div>`;
    const tools = Object.entries(TOOLS).filter(([k, t]) => t.cat === this.cat&&(!this.isLiving()||livingTool(this.sim,k)));
    const focus = this.tutFocus();
    const cards = tools.map(([k, t]) => {
      const locked = !toolUnlocked(this.sim, k)||(this.isLiving()&&!livingTool(this.sim,k));
      // CT-01: catalogue prices are labelled as base prices; the review itemises premiums and options.
      const cost = k === 'gate' && s.secure ? gatePriceRange() : t.unit ? `${money(t.cost)} base each${t.access === 'interior' ? ' · climate +' + Math.round((CLIMATE_COST_MULT - 1) * 100) + '%' : ''}` : k === 'shell2' && !s.tut?.on ? `${money(t.costPerCell)} / cell · +$26 / cell per floor above 2` : k === 'office' && s.secure && !s.tut?.on ? `${money(t.cost)} for ${t.fw} × ${t.fd} · other sizes priced by area` : t.cost != null ? money(t.cost) : t.costPerCell != null ? `${money(t.costPerCell)} / cell` : 'Free';
      return `<button class="tool ${locked ? 'locked' : ''} ${focus && focus.tool === k ? 'pulse' : ''}" data-a="tool" data-v="${k}"><b>${k === 'shell2' && !s.tut?.on ? 'Building Shell (2–5 floors)' : t.name}</b><span class="c">${locked ? (s.tut.on && (k === 'office' || k === 'gate') ? 'Built' : 'Unlocks after the tutorial') : cost}</span><span class="d">${t.desc}</span></button>`;
    }).join('');
    if(this.isLiving()){
      const add=this.livingPage==='add';
      return this.sheet('A Place of Their Own','Draft · no money spent',this.livingHtml()+(add?'<div class="tools">'+cards+'</div>':''),add?catHtml:'');
    }
    return this.sheet('Build', s.creative ? 'Creative mode: instant and free' : s.sb && (s.sb.unlimited || s.sb.instant) ? [s.sb.unlimited ? 'Free Build funds' : '', s.sb.instant ? 'Instant construction' : ''].filter(Boolean).join(' · ') + '. Costs are still recorded.' : 'Place, preview, then confirm', `${this.livingHtml()}<div class="build-help"><button class="btn sm" data-a="handbook">Builder's handbook</button><span>How, why and when to use every build item</span></div><div class="tools">${cards}</div>`, catHtml);
  }
  returnGrowthProposal() {
    const saved = this.growthProposal;
    if (!saved || saved.sim !== this.sim || !TOOLS[saved.args.tool] || !toolUnlocked(this.sim, saved.args.tool)) return false;
    const a = saved.args;
    this.pauseForPopup('review');
    this.setTab(null); this.setView(this.validView(saved.view ?? a.f));
    this.pickTool(a.tool);
    this.buildRotation = a.rotation ?? null;
    this.upgradeOptions = { lighting: a.lighting || 'none', outsideCameras: !!a.outsideCameras, excludedFixtures: [...(a.excludedFixtures || [])] };
    this.flip = !!a.flip; this.climate = !!a.climate; this.rush = !!a.rush;
    this.planArgs = { a: { ...a.a }, b: { ...a.b }, axis: a.axis, dir: a.dir };
    this.projectProposal = saved.projectKey ? { sim: this.sim, key: saved.projectKey } : null;
    this.replan(); // Requote current conditions; never spend or auto-confirm.
    this.yardGuide = saved.yardGuide || null;
    if (this.yardGuide) { this.rend.lookAt(11, 3); this.frameOutline(); }
    return true;
  }
  previewYardInfill(key) {
    // Requote at the tap, including changes since this card was rendered.
    const choice = yardInfill(this.sim)?.choices.find(c => c.key === key);
    if (!choice || !toolUnlocked(this.sim, choice.args.tool)) { this.toast('That spot has changed. Review the yard again.', 'bad'); return false; }
    this.pauseForPopup('review');
    this.scMin = true; this.renderTut(true); this.setTab(null); this.select(null);
    this.setView('ext'); this.pickTool(choice.args.tool);
    this.flip = false; this.climate = false; this.rush = false;
    this.planArgs = structuredClone({ a: choice.args.a, b: choice.args.b, axis: choice.args.axis });
    this.replan();
    this.yardGuide = { sim: this.sim, args: structuredClone(this.plan.args) };
    this.rend.faceYardExtension?.();
    this.rend.lookAt(11, 3); this.frameOutline();
    return true; // Ordinary Confirm remains the only way to buy.
  }
  reserveOtherDecision() {
    return this.g.company?.props.find(p=>p.sim!==this.sim&&p.sim.s.convos.some(c=>!c.staffHandling));
  }
  startSandboxReserveWait() {
    const offer=sandboxReserveQuote(this.sim,this.plan?.args);
    if(!offer||this.title||this.sim.s.convos.some(c=>!c.staffHandling)||
      [...(this.popupBlocks||[])].some(k=>!['review','sandboxBuild','panel'].includes(k))){
      this.toast('Review a valid placement and outstanding decisions first.','bad');return false;
    }
    if(this.reserveOtherDecision()){this.toast('Another property has an owner decision. Review it in Properties first.','bad');return false;}
    if(this.reserveWait?.pending&&!this.reserveWait.matches(offer.args)){
      this.toast('Resume or end the selected investment wait before choosing another.','bad');return false;
    }
    // Explicit wait releases only its own build review; manual Pause is retained.
    this.notePause(0);this.pickTool(null);
    const key=JSON.stringify(offer.args);this.reserveOffers=new Map([[key,offer]]);
    return this.startReserveWait(key);
  }
  sandboxReserveHtml() {
    const active=this.reserveWait?.active,r=this.reserveWait?.review(this.sim);
    if(active)return `<b>Fast-forwarding · ${esc(active.size)}</b><small>${money(Math.max(0,-active.quote.position.available),true)} reserve shortfall</small><button class="btn sm" data-a="reserveStop">Stop waiting</button>`;
    if(r)return `<b>Waiting paused · ${esc(r.a.size)}</b><small>${esc(r.blocked?r.reason:r.ready?'Reserve covered. Review before purchasing.':`${money(Math.max(0,-r.quote.position.available),true)} reserve shortfall`)} · original limit Day ${dayOf(r.a.started+7*1440)}</small><button class="btn sm" data-a="${r.blocked?'reserveReview':'reserveResume'}">${r.blocked?'Review interruption':r.ready?'Preview investment':'Resume waiting'}</button><button class="btn sm" data-a="reserveStop">End wait</button>`;
    return `${this.reserveNotice?`<small>${esc(this.reserveNotice)}</small>`:''}${this.reserveResult?'<button class="btn sm" data-a="reservePreview">Preview investment</button>':''}`;
  }
  startReserveWait(key) {
    const offer=this.reserveOffers?.get(key);
    if(this.reserveOtherDecision()){this.toast('Another property has an owner decision. Review it in Properties first.','bad');return false;}
    if(!offer||this.title||this.tool||this.sim.s.convos.some(c=>!c.staffHandling)){
      this.toast('Review the proposal and outstanding decisions first.','bad');return false;
    }
    // Close our own proposal panel before arming; never dismiss another blocking pause.
    this.notePause(0);this.setTab(null);this.select(null);
    if(this.popupBlocks?.size){this.toast('Close the current review before waiting.','bad');return false;}
    this.reserveWait ||= new ReserveWait((reason,a)=>{
      this.notePause(0);this.g.acc=0;this.reserveResult=a.ready?structuredClone(a.args):null;
      this.reserveNotice=`Last wait · ${a.size}: ${reason}`;
      this.toast(this.reserveNotice);this.renderTut(true);
    });
    const result=this.reserveWait.start(this.sim,offer);
    if(result.ready){this.previewYardOpportunity(offer.size,offer.args);return false;}
    if(!result.ok){this.toast(result.msg,'bad');return false;}
    this.g.acc=0;this.reserveNotice=null;this.reserveResult=null;this.renderTut(true);return true;
  }
  resumeReserveWait() {
    if(!this.reserveWait?.pending||this.title)return false;
    if(this.tool){this.toast('Close the current build review before resuming the selected wait.','bad');return false;}
    if(this.reserveOtherDecision()){this.toast('Another property has an owner decision. Review it in Properties first.','bad');return false;}
    this.notePause(0);this.setTab(null);this.select(null);
    if(this.popupBlocks?.size){this.toast('Finish the current review before resuming waiting.','bad');return false;}
    const result=this.reserveWait.resume(this.sim);
    if(result.ready){this.previewYardOpportunity(null,result.args);return false;}
    if(!result.ok)this.toast(result.msg,'bad');
    this.g.acc=0;this.renderTut(true);return !!result.ok;
  }
  reviewReserveWait() {
    if(this.reserveOtherDecision()){this.setTab('growth',true);this.jumpSection('Acquisitions');this.toast('Another property has an owner decision. Select it in Properties to review.','bad');return;}
    const r=this.reserveWait?.review(this.sim);if(!r)return;
    if(r.kind==='decision'){this.showRequests();return;}
    if(r.kind==='financial'){this.showFinances();return;}
    this.setTab(r.kind==='work'?'operate':'growth',true);
    this.jumpSection(r.kind==='work'?'Work queue':'Your next improvement');
  }
  previewCareerDriveOpportunity() {
    // Recompute against the active property at click time; the visible card is never authority.
    const c = careerDriveOpportunity(this.sim, this.g.company);
    if (!c || !toolUnlocked(this.sim, c.args.tool)) {
      this.toast('That opportunity changed. Review Growth again.', 'bad');
      this.renderSheet(true);
      return false;
    }
    this.pauseForPopup('review');
    this.setTab(null); this.select(null); this.setView('ext');
    this.pickTool(c.args.tool); this.flip = false; this.climate = false; this.rush = false;
    this.buildRotation = null;
    this.upgradeOptions = {lighting:'none',outsideCameras:false,excludedFixtures:[]};
    this.planArgs = structuredClone({a:c.args.a,b:c.args.b,axis:c.args.axis});
    this.recoCompact = true; this.replan();
    const p = this.plan;
    if (!p || p.status !== 'valid' || p.warn?.length || p.missing?.length || p.creates?.length !== 1) {
      this.toast('The construction placement changed. Review the site again.', 'bad');
      return false;
    }
    const u = p.creates[0];
    this.rend.lookAt(u.x+u.w/2,u.y+u.h/2); this.frameRecommendation();
    return true;
  }
  // ------------------------------------------------------------ PX-02D4 development
  // One priority with a short why, cost, trade-off and review action; genuine alternatives behind a disclosure.
  developmentHtml(review = null) {
    const D = developmentOptions(this.sim, this.g.company); if (!D.scope.ok || !D.priority) return '';
    const p = D.priority, S = (s) => esc(String(s));
    const btn = (o, pri) => o.cta ? `<button class="btn${pri ? ' pri' : ''}${pri ? '' : ' sm'}" data-a="${o.cta.a}"${o.cta.v != null ? ` data-v="${S(o.cta.v)}"` : ''}>${S(o.cta.label)}</button>` : '';
    const fig = (o) => o.cost != null ? `Cost ${money(o.cost)} · available after bills &amp; cushion <span class="${o.availableAfter < 0 ? 'neg' : ''}">${money(o.availableAfter, true)}</span>` : '';
    const status = (o) => o.status === 'now' ? 'Can do now' : o.status === 'conditional' ? 'Not yet' : 'Note';
    const waits = review && ['restore', 'lease'].includes(p.kind);
    let h = `<h3>Develop this property</h3><section class="yard-loop development" data-development="${p.kind}">`;
    if (waits) h += `<p class="note"><b>Optional development waits:</b> ${S(review.title)} (above) comes first.</p>`;
    else h += `<small class="decision-kicker">Priority · ${S(D.name)} · evidence Days ${D.period.start}–${D.period.end}</small><b>${S(p.title)}</b><p class="note">${S(p.why)}</p>${p.figures ? `<p class="note">${S(p.figures)}</p>` : ''}${fig(p) ? `<p class="note">${fig(p)}</p>` : ''}${p.blocker ? `<p class="note"><b>${status(p)}:</b> ${S(p.blocker)}</p>` : ''}${p.tradeoff ? `<p class="note"><b>Trade-off:</b> ${S(p.tradeoff)}</p>` : ''}${btn(p, true)}`;
    if (D.gates.length) h += `<p class="note dev-gates"><b>First:</b> ${D.gates.map((g) => S(g.text)).join('; ')}.</p>`;
    for (const n of D.notes) h += `<p class="note dev-confounder">${S(n)}</p>`;
    const others = D.options.filter((o) => o !== p || waits);
    if (others.length) h += `<details class="explanation development-options" data-development-options><summary>Compare options (${others.length})</summary><div class="list">${others.map((o) => `<div class="item" data-development-option="${o.kind}"><div class="grow"><b>${S(o.title)}</b><small>${status(o)}${o.blocker ? ' · ' + S(o.blocker) : ''}</small><small>${S(o.why)}</small>${o.figures ? `<small>${S(o.figures)}</small>` : ''}${fig(o) ? `<small>${fig(o)}</small>` : ''}${o.tradeoff ? `<small><b>Trade-off:</b> ${S(o.tradeoff)}</small>` : ''}</div>${btn(o, false)}</div>`).join('')}</div></details>`;
    h += `<p class="note">Paid from ${S(D.name)}'s cash. Nothing is built or charged until you confirm a review; transfers and loans stay separate decisions.</p></section>`;
    return h;
  }
  developmentStagesHtml() {
    const D = developmentStages(this.sim, this.g.company);
    if (!D) return '';
    const section = (label, tab, heading) => `<button class="btn sm" data-a="officeSection" data-v="${tab}" data-section="${esc(heading)}">${esc(label)}</button>`;
    const floors = D.floors.map(f => {
      if (f.pending || f.blocked) return `<p class="note"><b>Building ${f.id} · Floor ${f.floor}</b> · ${esc(f.pending ? 'Wait for handover before adding another floor.' : f.blocked)}</p>`;
      const financing = f.position.available < 0 ? section('Review financing', 'business', 'Financing') : '';
      const margin = f.investment?.range && !f.hold ? `<p class="note">Modeled monthly contribution ${money(f.investment.lowNet, true)}–${money(f.investment.highNet, true)} before debt payments and unplanned repairs. ${esc(paybackText(f.investment))}</p>` : '';
      const capacity = f.investment?.rentCapacity;
      const operatingBreakEven = capacity > 0 ? Math.ceil(f.daily * 30 * 100 / capacity) : null;
      return `<div class="item"><div class="grow"><b>Building ${f.id} · Floor ${f.floor}</b><small>${f.copy ? `Copy ${f.n} units` : 'Structure only'} · ${money(f.cost)} · about ${f.days} days plus service testing · running costs +${money(f.daily, true)}/day</small>
        <small>Available after bills &amp; reserve ${money(f.position.available, true)}${f.copy && f.structureCost != null ? ` · structure-only cost ${money(f.structureCost)}` : ''}</small>
        ${operatingBreakEven == null ? '' : `<small>About ${operatingBreakEven}% of modeled rent at full occupancy pays the added running costs, before extra staff, debt or repairs.</small>`}
        ${f.hold ? `<p class="note">${esc(f.hold)}</p>` : ''}
        ${f.financing ? `<p class="note">A separate ${money(f.financing.amount)} expansion loan would add ${money(f.financing.payment, true)}/month for ${f.financing.months} months. Recheck the reserve and payment before borrowing.</p>` : ''}${margin}
        <div class="row wrap"><button class="btn sm" data-a="${f.copy ? 'verticalReview' : 'verticalStructureReview'}" data-v="${f.id}">Review Floor ${f.floor}</button>${financing}</div></div></div>`;
    }).join('');
    return `<details class="explanation" data-yard-detail="development-stages"><summary>Plan the next development stage</summary>
      <p class="note">${D.contracted}/${D.open} operating units leased · ${D.ready} ready vacancies. Fill or restore existing units first. Review a drive-up batch above, or build, fit out and stabilize one floor before committing the next.</p>
      <p class="note">Existing term payments ${money(D.debt, true)}/month${D.credit ? ` · credit line balance ${money(D.credit)}` : ''}. Ordinary expansion loan limit ${money(D.loanLimit)}. Reviews assume cash funding and do not borrow automatically.</p>
      ${D.reach ? `<p class="note">${D.reach.units} accessible operating units give this site a wider market reach. Shopper volume still depends on the size mix, competition, reputation and marketing. ${section('Review demand', 'business', 'Your market')}</p>` : ''}
      ${D.work.slice(0, 4).map(({role, status, count}) => {
        const why = {missing:'No local specialist', route:'Check the work route', capacity:'Today’s work hours are booked', policy:'Review the work policy', office:'An operating office is required', offshift:'Check again on shift', busy:'Staff are serving the existing queue', available:'Local staff can take the work'}[status];
        const action = status === 'missing' || status === 'capacity' ? `<button class="btn sm" data-a="staffHelp" data-v="${role}">Review ${ROLES[role].name} staffing</button>` : section('Review jobs', 'operate', 'Work queue');
        return `<p class="note">${ROLES[role].name} · ${count} unassigned job${count === 1 ? '' : 's'} waiting at least a day. ${why}. ${action}</p>`;
      }).join('')}
      ${D.checks.map(c => `<p class="note">${esc(c.text)} ${section(c.section, c.tab, c.section)}</p>`).join('')}
      ${floors || '<p class="note">No completed building can add another floor. Compare unused frontage or parcels before starting a new shell.</p>'}
      <p class="note">After handover, compare actual leases, operating result and access with the review before funding another stage.</p>
      </details>`;
  }
  // D4-05: what recorded renovations and equipment retrofits did since, observed, not attributed.
  developmentResultsHtml() {
    const R = developmentResults(this.sim); if (!R) return '';
    const S = (s) => esc(String(s));
    const rows = R.rows.map((r) => `<div class="item" data-development-result="${r.kind}"><div class="grow"><b>Day ${r.day} · ${S(r.title)}</b><small>${r.from ? `Was ${S(r.from)} · ` : ''}recorded cost ${money(r.cost)}${r.rent != null ? ` · rent collected from ${r.kind === 'split' ? 'these units' : 'this unit'} since: ${money(r.rent)}` : ''}</small><small>Now: ${S(r.state)}</small><small>Property then: ${money(r.before.roll)}/mo lease rent, ${r.before.occ}/${r.before.n} leased. Now: ${money(R.now.roll)}/mo, ${R.now.occ}/${R.now.n}.</small><small><b>Next:</b> ${S(r.next)}</small></div></div>`).join('');
    return `<h3>Development results</h3><div class="list development-results">${rows}</div><p class="note">Observed since each change, not caused by it: seasons, prices, staffing and other work also move these figures. Collected rent is gross cash received, not profit or return on investment.${this.sim.s.propertyInvestment ? ' At a purchased property, paid improvements that still exist count 75% toward the sale value cap (Investment &amp; Sale).' : ''}</p>`;
  }
  devReview(v, k = null) {
    const C = this.g.company;
    if (k != null && C?.props[k] && k !== C.active) this.g.switchProperty(k); // viewing never moves the Owner
    const sim = this.sim, [what, id, kind] = String(v || '').split(':');
    const changed = () => { this.toast('That option changed. Review Growth again.', 'bad'); this.renderSheet(true); };
    if (what === 'unit') { const o = sim.s.objects[+id]; if (!o) return changed(); if (!this.selectionOnActiveFloor(o.id)) this.setView(o.f || 0); this.select(o.id); this.sheetTall = true; this.renderSheet(true); }
    else if (what === 'prices') { (this.panelViews ||= {}).business = 'Prices'; this.select(null); this.setTab('business', true); this.renderSheet(true); }
    else if (what === 'rents' || what === 'market') { this.select(null); this.setTab('business', true); this.jumpSection(what === 'rents' ? 'New-tenant rents' : 'Your market'); }
    else if (what === 'renovate') this.showRenovation(+id, kind);
    else if (what === 'retrofit') {
      if (!upgradeEligible(sim, sim.s.objects[+id])) return changed();
      this.beginRetrofit(+id); if (this.retrofitReview) { Object.assign(this.retrofitReview.args, { lighting: 'outside', outsideCameras: true }); this.refreshRetrofit(); }
    }
    else if (what === 'careerBuild') this.previewCareerDriveOpportunity();
    else if (what === 'build') this.previewDevelopmentBuild(id);
    else return changed();
    this.sfx('click');
  }
  // Business sandbox build preview for the D4 site: recomputed at click time; the card is never authority.
  previewDevelopmentBuild(size) {
    const c = driveExpansion(this.sim, this.g.company);
    if (!c || c.size !== size || !toolUnlocked(this.sim, c.args.tool)) { this.toast('That opportunity changed. Review Growth again.', 'bad'); this.renderSheet(true); return false; }
    this.pauseForPopup('review');
    this.setTab(null); this.select(null); this.setView('ext');
    this.pickTool(c.args.tool); this.flip = false; this.climate = false; this.rush = false; this.buildRotation = null;
    this.upgradeOptions = { lighting: 'none', outsideCameras: false, excludedFixtures: [] };
    this.planArgs = structuredClone({ a: c.args.a, b: c.args.b, axis: c.args.axis });
    this.recoCompact = true; this.replan();
    const p = this.plan;
    if (!p || p.status !== 'valid' || p.warn?.length || p.missing?.length || p.creates?.length !== c.plan.creates.length) { this.toast('The construction placement changed. Review the site again.', 'bad'); return false; }
    const u = p.creates[0]; this.rend.lookAt(u.x + u.w / 2, u.y + u.h / 2); this.frameRecommendation();
    return true;
  }
  // D4-03 renovation review: current vs resulting mix, live quote, costs and cushion. Confirm rechecks everything.
  showRenovation(unitId, kind) {
    const q = renovationQuote(this.sim, unitId, kind);
    if (!q.ok && !q.unit) { this.toast(q.msg, 'bad'); this.renderSheet(true); return; }
    this.renovationReview = { sim: this.sim, token: this.propToken(this.sim), unit: unitId, kind, stamp: q.stamp, cost: q.cost };
    this.pauseForPopup('modal');
    const S = (s) => esc(String(s)), t = q.target, d = q.donor, P = q.position;
    const mix = kind === 'split' ? `One ${S(q.from.label)} unit (Unit ${S(q.num)}) becomes two 5x10 standard units on the same footprint: +1 unit.` : `Unit ${S(q.num)} stays the same size and place and becomes ${S(q.to.label)}: no added units.`;
    const asks = `Asking rents now: ${S(q.from.label)} ${money(q.asks.from || 0)}/mo · ${S(q.to.label)} ${q.asks.to != null ? money(q.asks.to) + '/mo' : 'not set'}${kind === 'split' ? ' each' : ''}. Asking rents are prices, not income.`;
    const demand = t ? `${S(t.label)} on Days ${q.period.start}–${q.period.end}: ${t.losses} matching ${t.losses === 1 ? 'turnaway' : 'turnaways'}, ${t.operatingStock ? Math.round(t.occupancy * 100) + '% contracted' : 'no operating comparables'}, ${t.readyVacancies} ready.` : `No ${S(q.to.label)} demand observed yet.`;
    const hv = q.hvac ? `<p class="note">HVAC load in this building ${q.hvac.load} → ${q.hvac.after} of ${q.hvac.cap} capacity.</p>` : '';
    const fx = q.fixtures && kind === 'split' ? `<p class="note">${q.fixtures} mounted fixture${q.fixtures > 1 ? 's move' : ' moves'} to the nearest new unit.</p>` : '';
    const warn = !q.ok ? `<div class="miss"><b>Cannot renovate now</b><br>${S(q.msg)}</div>` : q.short ? `<div class="miss"><b>Not enough cash</b><br>Needs ${money(q.cost - this.sim.s.cash)} more at this property.</div>` : q.belowCushion ? `<div class="miss"><b>Below the recommended cushion</b><br>After this, bills and the cushion, you would be short ${money(-P.available, true)}. You can still confirm.</div>` : '';
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal renovation-review" role="dialog" aria-modal="true" aria-labelledby="renovation-title" data-renovation="${kind}"><h2 id="renovation-title">${S(q.label)} · Unit ${S(q.num)}</h2>
      <p>${mix}</p><p class="note">${demand} Donor: ${S(d.text)}</p><p class="note">${asks}</p>${hv}${fx}
      <div class="kv"><span>Cost (charged once)</span><b>${money(q.cost)}</b><span>Running costs</span><b>+${money(q.daily, true)}/day</b><span>Timing</span><b>Done on confirm, then ${q.prepHours}h preparation</b><span>Cash after</span><b>${money(P.cash, true)}</b><span>Available after bills &amp; cushion</span><b class="${P.available < 0 ? 'neg' : ''}">${money(P.available, true)}</b></div>
      <p class="note">No payback is estimated for conversions. Existing leases, rents, staff and policies do not change.</p>${warn}
      <div class="row wrap"><button class="btn" data-a="modalClose">Cancel</button><button class="btn pri" data-a="renovateConfirm" ${q.ok && !q.short ? '' : 'disabled'}>Confirm · ${money(q.cost)}</button></div></div></div>`;
  }
  confirmRenovation() {
    const r = this.renovationReview; if (!r) return;
    const q = r.sim === this.sim && r.token === this.propToken(this.sim) ? renovationQuote(this.sim, r.unit, r.kind) : null;
    if (!q || !q.ok || q.stamp !== r.stamp) { this.toast('The unit or quote changed. Review it again.', 'bad'); if (q?.unit) this.showRenovation(r.unit, r.kind); else this.closeModal(); return; }
    const result = this.do({ type: 'renovate', unit: r.unit, kind: r.kind, expectCost: r.cost }, true);
    if (!result.ok) { this.toast(result.msg, 'bad'); this.showRenovation(r.unit, r.kind); return; }
    this.closeModal(); this.sim.poll();
    if (!this.sim.s.objects[this.sel]) { const nu = this.sim.objs('unit').filter((u) => u.id > r.unit).pop(); this.sel = nu ? nu.id : null; }
    this.renderSheet(true);
  }
  previewYardOpportunity(size, args=null) {
    const c=args?reserveQuote(this.sim,args):yardChoices(this.sim).find(c=>c.size===size);
    if(!c||!toolUnlocked(this.sim,c.args.tool)){this.toast('That opportunity changed. Review the yard again.','bad');return false;}
    this.pauseForPopup('review');this.scMin=true;this.renderTut(true);this.setTab(null);this.select(null);
    this.setView(c.args.f||'ext');this.pickTool(c.args.tool);this.upgradeOptions={lighting:c.args.lighting||'none',outsideCameras:!!c.args.outsideCameras,excludedFixtures:c.args.excludedFixtures||[]};this.flip=!!c.args.flip;this.climate=!!c.args.climate;this.rush=!!c.args.rush;
    this.buildRotation=c.args.rotation??null;
    this.planArgs=structuredClone({a:c.args.a,b:c.args.b,axis:c.args.axis,dir:c.args.dir});this.recoCompact=true;this.replan();
    const u=this.plan?.creates?.[0];if(u){this.rend.lookAt(u.x+u.w/2,u.y+u.h/2);this.frameRecommendation();}
    return true;
  }
  yardLoopHtml() {
    const sim=this.sim,s=sim.s,p=yardProgress(sim),ready=sim.objs('unit').filter(u=>unitInService(s,u)&&u.commercial==='ready');
    const groups=new Map();for(const u of ready){const key=productKey(u.size,u.env),g=groups.get(key)||{size:u.size,env:u.env,n:0,ask:s.market.ask[key]};g.n++;groups.set(key,g);}
    const active=p?.groups.some(g=>!g.changed&&g.completed==null);
    let h='<section class="yard-loop"><b>Your next win</b>';
    if(p){
      h+=`<p>${p.changed?'Some tracked spaces changed. Earlier leases remain recorded.':p.completed!=null?'Your spaces found tenants.':p.building?'Finish construction and readiness requirements.':p.commissioning?'Your new spaces open automatically when time advances.':'Put these spaces to work.'}</p><div class="yard-loop-progress"><b>${p.occupied}/${p.total} occupied</b><span>${p.reserved} reserved · ${p.ready} ready to rent</span></div><p class="note">${p.signed} signed since Day ${dayOf(s.yardLoop.started)} · ${money(p.activeRent,true)}/month in current contracts. ${p.completed!=null?'Current occupancy can change. ':''}Contracted rent, not profit.</p><div class="row wrap">${p.units.map(u=>`<button class="btn sm" data-a="yardUnit" data-v="${u.id}">${esc(u.name)} · ${u.cstate==='construction'?'building':u.cstate==='ready'?'opening':esc(u.commercial)}</button>`).join('')}</div>`;
      if(p.groups.length>1)h+=`<div class="list">${p.groups.map(g=>`<p class="note"><b>${esc(g.label)}</b> · ${g.occupied}/${g.total} occupied · ${g.reserved} reserved${g.changed?' · tracked layout changed':g.completed!=null?' · lease-up achieved':''}</p>`).join('')}</div>`;
    }
    if(ready.length){h+=`<p><b>${ready.length} existing spaces can earn next.</b></p><p class="note">${[...groups.values()].map(g=>`${g.n} × ${g.size} ${g.env==='climate'?'climate':'standard'} at ${money(g.ask,true)}/month`).join(' · ')}. Keep offering them at these rents, or review new-tenant rents.</p><div class="row wrap">${!active?'<button class="btn pri" data-a="yardWatch">Keep rents &amp; watch leasing</button>':''}<button class="btn" data-a="yardPrices">Review new-tenant rents</button></div>`;}
    if(!active&&!ready.length){
      const choices=yardChoices(sim);
      const inventory=yardInventory(sim);
      h+=`<p><b>${inventory.occupied}/${inventory.total} occupied · ${inventory.reserved} reserved. ${choices.length?'Inspect an opportunity.':'Keep the business working.'}</b></p>`;
      this.reserveOffers=new Map(choices.map(c=>[JSON.stringify(c.args),structuredClone(c)]));
      for(const c of choices)h+=`<article class="item yard-opportunity"><div class="grow"><b>Opportunity to inspect · one ${c.size} along an existing drive aisle</b><small>${c.losses} matching unmet standard requests · observed Days ${c.period.start}–${c.period.end}</small><small>Build: ${money(c.plan.cost)}</small><small>Added operating costs: +${money(c.daily,true)}/day</small><small>New-tenant rent: ${money(c.ask,true)}/month</small><small class="${c.position.available<0?'neg':''}">After build, bills &amp; reserve: ${money(c.position.available,true)}</small>${c.position.available<0?'<small class="neg">Keeping cash is sensible.</small>':''}<button class="btn" data-a="yardOpportunity" data-v="${c.size}">Show ${c.size} on property</button>${c.position.available<0?`<button class="btn" data-a="reserveStart" data-v="${esc(JSON.stringify(c.args))}">Fast-forward to reserve</button><small>Quickly runs normal time for up to 7 game days total, then pauses. Owner decisions and reviews stop fast-forwarding. Stop or Pause ends the wait. No purchase is made.</small>`:''}</div></article>`;
      h+=`<p class="note">${choices.length?'Requests do not establish supported payback or guarantee leases. These are missed requests, not waiting customers. Existing construction and leasing rules apply.':'No suitable rental-space proposal has enough recent evidence on the existing frontage. Ordinary building stays available.'}</p>`;
    }
    return h+'<div class="row wrap"><button class="btn" data-a="yardLater">Keep operating</button><button class="btn sm" data-a="yardDemand">Review demand</button></div></section>';
  }
  rescueOperationHtml() {
    const q=rescuePricing(this.sim),result=rescueResults(this.sim);
    if(!q&&!result)return '';
    const r=result?.record;
    return `<section class="rescue-operation"><b>Put your restored spaces to work</b>${q ? `<p class="note">${q.restored} restored 10×10 standard units ready to offer · new-tenant rent ${money(q.ask,true)}/mo · current market ${money(q.market,true)}/mo.</p><div class="row wrap"><button class="btn" data-a="rescuePricingReview" data-v="hold">Keep current new-tenant rent</button><button class="btn" data-a="rescuePricingReview" data-v="lower" ${q.lower>=q.ask?'disabled':''}>Review lower new-tenant rent</button></div><p class="note">Keep rent per new lease, or accept less rent to potentially improve conversion. Neither guarantees leases.</p><button class="btn sm" data-a="yardLater">Decide later</button>` : `<p class="note">${result.leased} new lease${result.leased===1?'':'s'} in tracked restored units since Day ${dayOf(r.started)} · ${result.reserved} reserved · ${result.occupied} occupied now.</p><p class="note">${r.approach==='lower'?'Lower new-tenant rent chosen':'Current new-tenant rent kept'}: ${money(r.selectedAsk,true)}/mo. ${result.priceChanged?'Pricing changed during this period. ':''}${result.changed?'Tracked targets changed; replacements are not silently adopted. ':''}Actual use is observed; the choice is not proven to have caused it. Profitability is separate.</p>`}<div class="row wrap"><button class="btn sm" data-a="yardDemand">Review demand, pricing &amp; advertising</button><button class="btn sm" data-a="comebackWork">Inspect operations</button></div></section>`;
  }
  showRescuePricing(approach) {
    const q=rescuePricing(this.sim);if(!q){this.toast('No eligible restored vacancies remain for this decision.','bad');return;}
    this.pricingReview={sim:this.sim,approach,ask:q.ask};this.pauseForPopup('modal');
    const lower=approach==='lower',selected=lower?q.lower:q.ask;
    this.$('modal').innerHTML=`<div class="modal-bg"><div class="modal"><h2>${lower?'Review lower new-tenant rent':'Keep current new-tenant rent'}</h2><p>10×10 standard · ${money(q.ask,true)} → ${money(selected,true)}/month.</p><p>${q.restored} restored vacancies are being tracked. ${lower?`This new-tenant price affects all ${q.matching} matching ready vacancies on this property. Existing signed lease rents stay unchanged. ${money(q.difference,true)} less monthly rent per new lease; ${q.restored} new leases would carry ${money(q.difference*q.restored,true)} less monthly rent than at the previous ask. Neither occupancy outcome is guaranteed.`:'No new-tenant rent changes. Measurement starts now; earlier leases are not counted.'}</p><div class="row wrap"><button class="btn" data-a="modalClose">Decide later</button><button class="btn pri" data-a="rescuePricingConfirm">${lower?'Apply '+money(selected,true)+' new-tenant rent':'Keep rent &amp; watch leasing'}</button></div></div></div>`;
  }
  showDevelopmentFunding(draft) {
    const C = this.g.company;
    if (!C?.props[C.active] || this.g.designer?.active) return;
    this.closeModal();
    const sources = developmentFundingSources(C, C.active);
    const maximum = cents(sources.reduce((sum, source) => sum + source.limit, 0));
    this.pauseForPopup('modal');
    this.investmentDialog('Fund the next development stage', `
      <p>Move a single amount to ${esc(C.props[C.active].name)}. Each sending property keeps its bills and recommended reserve.</p>
      ${sources.length ? `<label for="developmentFundingAmount">Amount to transfer ($)</label>
      <input id="developmentFundingAmount" type="number" value="${draft > 0 && draft <= maximum ? draft : ''}" min="0.01" max="${maximum}" step="0.01" inputmode="decimal" required>
      <p class="note">${money(maximum,true)} available across these properties.</p>
      <ul>${sources.map(source => `<li>${esc(source.name)} · ${money(source.limit,true)} available</li>`).join('')}</ul>` : '<p>No other property has available surplus.</p>'}
      <div class="row wrap"><button class="btn" data-a="modalClose">Cancel</button>
      ${sources.length ? '<button class="btn pri" data-a="developmentFundingReview">Review funding</button>' : ''}</div>`);
  }
  showDevelopmentFundingQuote(amount) {
    const C = this.g.company;
    if (!C?.props[C.active]) return;
    const quote = developmentFundingQuote(C, C.active, amount);
    if (!quote) { this.showDevelopmentFunding(); this.toast('Surplus changed. Choose an available amount.', 'bad'); return; }
    const token = String(this.developmentFundingSeq = (this.developmentFundingSeq || 0) + 1);
    this.developmentFundingReview = { company: C, token, quote,
      properties: C.props.map(property => ({ property, sim: property.sim })) };
    this.investmentDialog('Review development funding', `
      <p>${esc(quote.name)} receives ${money(quote.amount,true)}. Cash after funding: ${money(quote.after.cash,true)}.</p>
      <div class="list">${quote.donors.map(donor => `<div class="item"><div class="grow"><b>${esc(donor.name)}</b>
      <small>Move ${money(donor.debit,true)} · cash left ${money(donor.after.cash,true)} ·
      ${money(donor.after.available,true)} left after bills and reserve</small></div></div>`).join('')}</div>
      <p class="note">Funds become cash at the destination. Review and confirm each construction order separately.</p>
      <div class="row wrap"><button class="btn" data-a="developmentFunding" data-draft="${quote.amount}">Back</button>
      <button class="btn" data-a="modalClose">Cancel</button>
      <button class="btn pri" data-a="developmentFundingConfirm" data-v="${token}">Confirm funding · ${money(quote.amount,true)}</button></div>`);
  }
  confirmDevelopmentFunding(token) {
    const review = this.developmentFundingReview;
    if (!review || review.token !== token) return false;
    this.developmentFundingReview = null;
    if (!postDevelopmentFunding(this.g.company, review)) {
      this.closeModal();
      this.toast('Funding quote changed. Review the current accounts again.', 'bad');
      return false;
    }
    this.g.autosavePaused?.();
    this.closeModal();
    this.renderSheet(true);
    this.toast('Development funds transferred.', 'good');
    return true;
  }
  transferQuote(from, to, amount, mode) {
    const C=this.g.company,A=C?.props[from],B=C?.props[to];
    if(!C||!Number.isInteger(from)||!Number.isInteger(to)||from!==C.active||!A||!B||A.sim!==this.sim||from===to||!Number.isFinite(amount)||amount<=0)return {ok:false,msg:'Transfer is no longer available'};
    if (mode === 'reserve') {
      const support = reserveSupport(propertyFacts(C, from), propertyFacts(C, to));
      if (amount !== support) return { ok: false, msg: 'The reserve support amount changed' };
    } else if (mode === 'surplus') {
      if (cents(amount) !== amount || amount > transferableSurplus(A.sim)) return { ok: false, msg: 'Choose a cent amount within the available surplus' };
    } else if (amount !== 10000) return { ok: false, msg: 'Transfer is no longer available' };
    if(A.sim.s.cash<amount)return {ok:false,msg:'Not enough cash at the sending property'};
    return {ok:true,amount,fromName:A.name,toName:B.name,fromCash:A.sim.s.cash,toCash:B.sim.s.cash,
      position:A.sim.financialPosition({spend:amount}),toCashAfter:B.sim.financialPosition({spend:-amount}).cash};
  }
  investmentDialog(title, content) {
    this.requestPanel = false;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal property-investment" role="dialog" aria-modal="true" aria-labelledby="property-investment-title">
      <h2 id="property-investment-title">${esc(title)}</h2>${content}
    </div></div>`;
  }
  showPropertyInvestment(index) {
    this.propertySaleReview = null;
    const summary = investmentSummary(this.g.company, index);
    if (!summary) return;
    const v = summary.valuation;
    const valuation = v ? `<div class="kv">
      <span>Underlying acquisition cost</span><b>${money(v.basis,true)}</b>
      <span>Recognized paid improvements</span><b>${money(v.improvementCredit,true)}</b>
      <span>Acquisition condition</span><b>${pct(v.acquisitionCondition)}</b>
      <span>Current condition</span><b>${pct(v.currentCondition)}</b>
      <span>Trailing monthly operating income</span><b>${v.n ? money(v.noi,true) : 'No closed days'}</b>
      <span>Closed days used</span><b>${v.n} of 90</b>
      <span>Income weight</span><b>${pct(v.weight)}</b>
      <span>Indicative gross value</span><b>${money(v.gross,true)}</b>
      <span>Estimated net sale proceeds</span><b>${money(v.net,true)}</b>
    </div><p class="note">${v.n < 90 ? 'Through day 89, valuation is limited to basis plus recognized improvements. ' : ''}Existing property cash is separate from sale value.</p>${this.valuationExplainHtml(index)}` : `<p class="note">${esc(valuationStory(this.g.company, index)?.reason || 'No valuation is available.')}</p>`;
    this.investmentDialog('Investment & Sale', `<h3>${esc(summary.name)}</h3><div class="kv">
      <span>Days owned</span><b>${summary.age ?? 'Unrecorded'}</b>
      <span>Leased</span><b>${summary.occupancy.occ}/${summary.occupancy.n}</b>
      <span>Contracted lease rent</span><b>${money(summary.roll,true)}/mo</b>
    </div>${valuation}<p class="note">${summary.reason ? esc(summary.reason) : 'Eligible for sale.'}${summary.reason && saleWindow(this.g.company, index) ? ` ${esc(saleWindow(this.g.company, index))}` : ''}</p>
    <div class="row wrap"><button class="btn" data-a="modalClose">Close</button>
      ${summary.reason ? '' : `<button class="btn pri" data-a="propertySaleReview" data-v="${index}">Review sale</button>`}
    </div>`);
  }
  // D2-04: how the existing sale formula reaches this value (propertysales.js; no second appraisal).
  valuationExplainHtml(index) {
    const st = valuationStory(this.g.company, index); if (!st?.available) return '';
    const v = st.v;
    return `<details class="explanation valuation-explain"><summary>How this value is reached</summary>
      <p>Value starts from the purchase price minus the ${money(this.g.company.props[index].sim.s.propertyInvestment.workingCash)} opening cash (${money(v.basis, true)}), plus 75% of paid improvements that still exist (${money(v.improvementCredit, true)}), adjusted for condition (${pct(v.acquisitionCondition)} at purchase, ${pct(v.currentCondition)} now).</p>
      <p>Observed operating income gains weight over the first ${st.premiumFrom} closed days (now ${st.weightDay} of ${st.premiumFrom}, weight ${pct(v.weight)}, up to 50%). Any value above that limit phases in from closed day ${st.premiumFrom} to ${st.premiumFull} (now ${pct(st.premiumShare)})${this.g.company.props[index].sim.s.propertyInvestment.market === 'distressed' ? '' : ', and only for income above the purchase estimate'}.</p>
      <p>Selling expense is 5% of the gross price. The sale gain (${money(v.saleGain, true)}) compares net proceeds with basis and improvements. It excludes the property's own cash and rent collected while owned, so it is not the total return.</p>
      <p>${st.blocked ? `A value can be shown while a sale is not possible: ${esc(st.blocked)}` : 'Every sale is re-quoted when you confirm.'}</p></details>`;
  }
  showPropertySale(index, receiver = null) {
    const company = this.g.company;
    const summary = investmentSummary(company, index);
    if (!summary || summary.reason) { this.showPropertyInvestment(index); return; }
    const { valuation: v } = summary;
    const quote = receiver == null ? null : quotePropertySale(company, index, receiver);
    const token = String(this.propertySaleReviewSeq = (this.propertySaleReviewSeq || 0) + 1);
    this.propertySaleReview = quote?.ok ? { token, quote, company, source: company.props[index], receiver: company.props[receiver] } : null;
    const options = company.props.map((p, i) => i === index ? '' :
      `<option value="${i}" ${i === receiver ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
    this.investmentDialog('Review property sale', `<h3>${esc(summary.name)}</h3>
    <div class="kv"><span>Gross sale price</span><b>${money(v.gross,true)}</b>
      <span>Selling expense (5%)</span><b>${money(-v.fee,true)}</b>
      <span>Net sale proceeds</span><b>${money(v.net,true)}</b>
      <span>Existing cash transferred</span><b>${money(v.cash,true)}</b>
      <span>Total received</span><b>${money(v.received,true)}</b>
      <span>Sale gain / loss after basis and improvements</span><b>${money(v.saleGain,true)}</b>
    </div>
    <label>Receiving property <select data-property-sale-destination="${index}">
      <option value="">Choose a retained property</option>${options}
    </select></label>
    <p class="note">${company.ownerSite === index ? 'The Owner moves to the receiving property with the remaining daily capacity. ' : ''}
    Customers, employees, equipment and ordinary operating obligations leave with the business. Your company gives up future rent. The sale is permanent.</p>
    ${quote && !quote.ok ? `<p class="note neg">${esc(quote.msg)}</p>` : ''}
    <div class="row wrap"><button class="btn" data-a="modalClose">Cancel</button>
      <button class="btn danger" data-a="propertySaleConfirm" data-v="${token}" ${quote?.ok ? '' : 'disabled'}>Confirm sale</button>
    </div>`);
  }
  confirmPropertySale(token) {
    const review = this.propertySaleReview;
    if (!review || review.token !== token) return;
    this.propertySaleReview = null;
    const result = this.g.sellProperty(review);
    this.closeModal();
    this.toast(result.msg, result.ok ? 'good' : 'bad');
    this.renderSheet(true);
  }
  showPropertySaleHistory() {
    this.propertySaleReview = null;
    const archive = this.g.company?.propertySales?.archive || [];
    const rows = archive.slice().reverse().map(sale => `<section><h3>${esc(sale.name)} · Day ${sale.saleDay}</h3>
      <div class="kv"><span>Transaction</span><b>${esc(sale.id)}</b>
      <span>Acquired</span><b>Day ${sale.acquisitionDay}</b>
      <span>Underlying acquisition cost</span><b>${money(sale.basis,true)}</b>
      <span>Paid surviving improvements</span><b>${money(sale.improvements,true)}</b>
      <span>Trailing monthly operating income</span><b>${sale.n ? money(sale.noi,true) : 'No closed days'}</b>
      <span>Gross sale price</span><b>${money(sale.gross,true)}</b>
      <span>Selling expense</span><b>${money(-sale.fee,true)}</b>
      <span>Net sale proceeds</span><b>${money(sale.net,true)}</b>
      <span>Existing cash transferred</span><b>${money(sale.cash,true)}</b>
      <span>Received by ${esc(sale.receiver)}</span><b>${money(sale.received,true)}</b></div></section>`).join('');
    this.investmentDialog('Sale history', rows + '<button class="btn" data-a="modalClose">Close</button>');
  }
  showSurplusTransfer(from, to) {
    const C = this.g.company;
    const A = C?.props[from], B = C?.props[to];
    const max = A?.sim === this.sim ? transferableSurplus(this.sim) : 0;
    if (!max || from !== C.active || !B || A === B) return;
    this.transferInput = { company: C, from, to, source: A, destination: B };
    this.requestPanel = false;
    this.pauseForPopup('modal');
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="surplus-title">
      <h2 id="surplus-title">Move surplus cash</h2>
      <p>${esc(A.name)} → ${esc(B.name)}</p>
      <p class="note">Up to ${money(max, true)} after bills and the recommended cushion.</p>
      <label for="transferAmount">Amount to transfer ($)</label>
      <input id="transferAmount" type="number" inputmode="decimal" min="0.01" max="${max}" step="0.01" required>
      <div class="row wrap"><button class="btn" data-a="modalClose">Back</button><button class="btn pri" data-a="transferAmountReview">Review amount</button></div>
    </div></div>`;
  }
  reviewSurplusTransfer() {
    const r = this.transferInput, C = this.g.company, input = this.$('transferAmount');
    if (!r || !input) return;
    if (C !== r.company || C.active !== r.from || C.props[r.from] !== r.source || C.props[r.to] !== r.destination) {
      this.transferInput = null;
      this.closeModal();
      return;
    }
    if (!input.reportValidity()) return;
    this.transferInput = null;
    this.showTransferReview(r.from, r.to, input.valueAsNumber, 'surplus');
  }
  showTransferReview(from, to, amount, mode) {
    const q=this.transferQuote(from,to,amount,mode),C=this.g.company;
    this.acquisitionReview=null;this.creditReview=null;this.termLoanReview=null;
    const token=String(this.transferReviewSeq=(this.transferReviewSeq||0)+1);
    this.transferReview=q.ok?{company:C,sim:this.sim,source:C.props[from],destination:C.props[to],destinationSim:C.props[to].sim,from,to,amount,mode,token,quote:q}:null;
    this.requestPanel=false;this.pauseForPopup('modal');
    this.$('modal').innerHTML=`<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="transfer-title"><h2 id="transfer-title">Review property transfer</h2>${q.ok?`<div class="kv"><span>From</span><b>${esc(q.fromName)}</b><span>Source cash now</span><b>${money(q.fromCash,true)}</b><span>Source cash after transfer</span><b>${money(q.position.cash,true)}</b><span>To</span><b>${esc(q.toName)}</b><span>Destination cash now</span><b>${money(q.toCash,true)}</b><span>Destination cash after transfer</span><b>${money(q.toCashAfter,true)}</b><span>Transfer amount</span><b>${money(q.amount, mode === 'reserve' || mode === 'surplus')}</b></div>${this.financialContextHtml(q.position,q.fromName,'transfer')}<p class="note">Internal transfer: no fee, income or expense. Company total cash is unchanged. Debt stays with its current property.</p>`:`<p class="note">${esc(q.msg)}. Return to Properties to review the current accounts.</p>`}<div class="row wrap"><button class="btn" data-a="modalClose">Back</button>${q.ok?`<button class="btn pri" data-a="transferConfirm" data-v="${token}">Confirm ${money(q.amount, mode === 'reserve' || mode === 'surplus')} transfer</button>`:''}</div></div></div>`;
  }
  confirmTransferReview(token) {
    const r=this.transferReview,C=this.g.company;
    if(!r||token!==r.token)return;
    if(r.company!==C||r.sim!==this.sim||r.source!==C?.props[C.active]||r.source!==C?.props[r.from]||r.destination!==C?.props[r.to]||r.destinationSim!==C?.props[r.to]?.sim){this.transferReview=null;this.closeModal();return;}
    const q=this.transferQuote(r.from,r.to,r.amount,r.mode);
    if(!q.ok||JSON.stringify(q)!==JSON.stringify(r.quote)){
      this.toast('Transfer quote changed. Review before confirming.','bad');this.showTransferReview(r.from,r.to,r.amount,r.mode);return;
    }
    this.transferReview=null;
    const result=this.g.transfer(r.from,r.to,r.amount);this.toast(result.msg,result.ok?'good':'bad');
    if(!result.ok){this.showTransferReview(r.from,r.to,r.amount,r.mode);return;}
    this.closeModal();this.renderSheet(true);
  }
  financialContextHtml(position, name, action) {
    return `<div class="kv financial-context"><span>Bills owed, not yet paid</span><b>${money(position.committed,true)}</b><span>Recommended cash cushion (reserve)</span><b>${money(position.reserve,true)}</b><span>Available after bills &amp; reserve</span><b class="${position.available<0?'neg':''}">${money(position.available,true)}</b></div>${position.available<0?`<p class="note financial-warning">This leaves ${esc(name)} below its recommended cash cushion (reserve) after bills already owed. You can still ${action==='purchase'?'purchase':'transfer'}. Future rent is not guaranteed.</p>`:''}`;
  }
  acquisitionQuote(kind, market, site = null) {
    const C=this.g.company;
    if(!C)return {ok:false,msg:'No company'};
    if(C.props.length>=5)return {ok:false,msg:'Portfolio is limited to 5 properties'};
    const offer=this.g.offers().find(o=>o.kind===kind&&o.market===market&&(site==null||o.site===site));
    if(!offer)return {ok:false,msg:'Offer not available'};
    if(this.sim.s.cash<offer.price)return {ok:false,msg:'Not enough cash at this property'};
    const position=this.sim.financialPosition({spend:offer.price});
    const guidance=kind==='facility'&&this.g.facilityPreview?facilityGuidance(this.sim,this.g.facilityPreview(market,offer.site??null),offer.price,careerEligibility(this.sim.s).eligible):null;
    return {ok:true,offer,workingCash:ACQUISITION_OPENING_CASH,sourceName:C.props[C.active].name,cashAfter:position.cash,position,...(guidance?{guidance}:{})};
  }
  showAcquisitionReview(kind, market, site = null) {
    const q=this.acquisitionQuote(kind,market,site),C=this.g.company;
    this.creditReview=null;this.termLoanReview=null;this.transferReview=null; this.developmentFundingReview=null;
    this.acquisitionReview=q.ok?{sim:this.sim,company:C,source:C.props[C.active],kind,market,site:q.offer.site??null,quote:q}:null;
    this.requestPanel=false;this.pauseForPopup('modal');
    this.$('modal').innerHTML=`<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="acquisition-title"><h2 id="acquisition-title">Review property purchase</h2>${q.ok?`<h3>${esc(q.offer.name)}</h3><p>${esc(q.offer.desc)}</p><div class="kv"><span>Purchasing property</span><b>${esc(q.sourceName)}</b><span>Total price</span><b>${money(q.offer.price)}</b><span>Included opening working cash</span><b>${money(q.workingCash)}</b><span>Purchasing property's cash after purchase</span><b>${money(q.cashAfter,true)}</b></div>${q.guidance?`<h3>What comes with it</h3>${facilityGuidanceHtml(q.guidance, market === 'partner')}`:''}${this.financialContextHtml(q.position,q.sourceName,'purchase')}<p class="note">Opening working cash is included in the total price and goes into the new property's account. The remaining cash shown stays at ${esc(q.sourceName)}. The Owner stays at their current property. Future rent is not guaranteed.</p>`:`<p class="note">${esc(q.msg)}. Return to Acquisitions to review current offers.</p>`}<div class="row wrap"><button class="btn" data-a="modalClose">Back</button>${q.ok?`<button class="btn pri" data-a="acquisitionConfirm">Confirm ${money(q.offer.price)} purchase</button>`:''}</div></div></div>`;
  }
  confirmAcquisitionReview() {
    const r=this.acquisitionReview,C=this.g.company;
    if(!r)return;
    if(r.sim!==this.sim||r.company!==C||r.source!==C?.props[C.active]){this.acquisitionReview=null;return;}
    const q=this.acquisitionQuote(r.kind,r.market,r.site);
    if(!q.ok||JSON.stringify(q)!==JSON.stringify(r.quote)) {
      this.toast('Property quote changed. Review before confirming.','bad');this.showAcquisitionReview(r.kind,r.market,r.site);return;
    }
    // Consume the review before purchasing; queued/repeated confirmation taps cannot buy twice.
    this.acquisitionReview=null;
    const result=this.g.acquire(r.kind,r.market,r.site);this.toast(result.msg,result.ok?'good':'bad');
    if(!result.ok){this.showAcquisitionReview(r.kind,r.market,r.site);return;}
    this.closeModal();this.renderSheet(true);this.showArrival(C.props.at(-1),r.quote.offer);
  }
  // Graduation: the person you started with, where the property stands, and the first decision that is entirely yours.
  showGraduation() {
    const sim = this.sim, s = sim.s, O = planOffers(sim); if (!s.lg || !O.length || !this.$('modal')) return; const f = s.tut.first, tn = f && s.tenants[f.tenant], here = tn && s.leases[tn.lease], o = sim.occupancy();
    this.toasts = []; this.renderToasts?.(); this.setTab(null); this.select(null); this.pauseForPopup('modal');
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal arrival graduation" role="dialog" aria-modal="true" aria-labelledby="grad-title"><small>Day ${sim.day}</small><h2 id="grad-title">Maple Street is yours</h2>${here ? `<p>${esc(f.name)}, your first tenant, is still in Unit ${esc(f.unit)}. ${f.helped ? 'You carried half the kitchen in yourself.' : 'They wave when they drive in.'}</p>` : ''}<div class="kv"><span>In the bank</span><b>${money(s.cash)}</b><span>Leased</span><b>${o.occ} of ${o.n}</b><span>Lease rent</span><b>${money(sim.rentRoll())} a month</b></div><p>From tomorrow this is an ordinary business in an ordinary town: fewer shoppers, real taxes and insurance, and news that changes who needs you. <b>What should Maple be good at first?</b></p>${O.map((x) => `<button class="btn plan-pick" data-a="gradPlan" data-v="${x.id}"><b>${esc(x.P.name)}</b><small>${esc(x.P.goal(x))}</small></button>`).join('')}<button class="btn" data-a="closeModal">Look round first</button></div></div>`;
  }
  // Buying a property is a milestone: say so, and offer to go and stand in it.
  showArrival(p, offer) {
    if (!p) return; const o = p.sim.occupancy(), k = this.g.company.props.indexOf(p), c = p.sim.s.lg ? townView(p.sim).find((x) => x.phase !== 'gone') : null; this.sfx('milestone'); this.pauseForPopup('modal');
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal arrival" role="dialog" aria-modal="true" aria-labelledby="arrival-title"><small>Property ${this.g.company.props.length} of your company</small><h2 id="arrival-title">${esc(p.name)} is yours</h2><p>${o.n ? `${o.occ} of ${o.n} units are leased, bringing in ${money(p.sim.rentRoll())} a month. ${o.occ} household${o.occ === 1 ? '' : 's'} just got a new landlord.` : 'It is an empty lot with street access. What it becomes is up to you.'}</p>${c ? `<p class="note"><b>In town:</b> ${esc(c.title)}.</p>` : ''}<div class="row"><button class="btn pri" data-a="arriveGo" data-v="${k}">Go and look round</button><button class="btn" data-a="closeModal">Stay here</button></div></div></div>`;
  }
  creditContext() {
    if(this.fundingContext?.sim!==this.sim)return null;
    const args=this.fundingContext.args,p=this.sim.plan(args);
    if(p.status==='invalid'||!p.cost)return null;
    if(args.rush&&(this.sim.s.coTier||1)>=2&&!this.sim.instantOn())p.cost=Math.round(p.cost*1.25);
    return {spend:p.cost,extraDaily:this.sim.planDailyCost(p)};
  }
  creditChoicesHtml() {
    const room=Math.floor(this.sim.creditLimit()-this.sim.s.loan.bal),context=this.creditContext(),needed=creditNeeded(this.sim,context);
    const amounts=[...new Set([500,1000,1500,Math.min(room,5000),...(needed>0?[needed]:[])])].filter(n=>n>0&&n<=room);
    return `<div class="row wrap">${amounts.map(n=>`<button class="btn sm" data-a="creditReview" data-v="${n}">Review ${money(n)}${context&&n===needed?' · cover quote &amp; reserve':''}</button>`).join('')}</div>${context?`<p class="note">Current construction quote ${money(context.spend)}. ${needed===0?'Current funds already cover this quote and reserve.':needed==null?'Available credit cannot cover this quote with the recommended reserve.':'The suggested credit-line amount includes its extra interest in the reserve estimate.'} Borrowing and purchasing are separate decisions.</p>`:''}`;
  }
  returnOfferHtml(c){
    const s=this.sim.s,p=s.cr01?.pending;
    if(!p||c.actions[0]?.action?.requestId!==p.id)return '';
    const a=s.customerAccounts[p.accountId];
    const rentals=a?.leaseIds.map(id=>s.leases[id]).filter(Boolean);
    if(!rentals?.length)return '';
    const choices=this.sim.returnOptions().sort((a,b)=>b.chance-a.chance);
    const nearest=choices.slice().sort((a,b)=>a.distance-b.distance)[0];
    const shown=[...new Set([choices[0],nearest,choices[1]])].filter(Boolean).slice(0,2);
    const site=this.ptAttr(this.g.company.active);
    const existing=rentals.map(l=>esc(String(s.objects[l.unit].num))).join(', ');
    const last=a.events?.findLast(e=>e.kind==='return'||e.kind==='help')||a.bookmark?.memory?.return;
    const buttons=shown.map(x=>{
      const {u,near}=x;
      const place=x===nearest&&near!=null?'Closest on floor to '+esc(String(near)):'Floor '+(1+(u.f||0));
      return `<button class="btn" data-a="returnOffer" data-id="${c.id}" data-quote="${esc(x.quote)}"${site}>
        Offer ${esc(String(u.num))} · ${money(x.rent,true)}/mo
        <small>${place} · ${u.env==='climate'?'Climate':'Standard'} · ${Math.round(x.chance*100)}% chance</small></button>`;
    }).join('');
    return `<div class="return-offer"><b>Already renting · ${existing}</b>
      ${last?'<p>'+esc(last.note)+'</p>':''}
      ${a.bookmark?'<small>Following in Career Stories</small>':`<button class="btn sm" data-a="returnFollow" data-request="${esc(p.id)}"${site}>Follow in Career Stories</button>`}
      ${a.bookmark&&!a.bookmark.goal?`<button class="btn sm" data-a="returnGoal" data-request="${esc(p.id)}"${site}>Set goal · Sign another rental</button>`:''}
      ${a.bookmark?.goal?.kind==='lease_opened'&&!a.bookmark.goal.result?'<small>Goal · Sign another rental</small>':''}
      ${buttons?'<p>Choose one offer or let the office pick. Each rental has its own bill.</p>'+buttons:'<p>No suitable vacancy ready. An offer now will count as a turnaway.</p>'+
        (!p.prospect.climate&&this.canSurvey()?`<button class="btn sm" data-a="returnPlanSpace" data-request="${esc(p.id)}"${site}>Plan more space in the yard</button><small>Planning does not hold a unit or extend this request.</small>`:'' )}</div>`;
  }
  answerConversation(id, i, quote) {
    const c=this.sim.s.convos.find(c=>c.id===id), response=c?.actions[i];
    if(response?.action?.type==='loan') {
      if(this.sim.requestActionDisabled(response))return;
      this.showCreditReview(response.action.amt,{id,i,action:structuredClone(response.action)});
      return;
    }
    const lkSelf=response?.action?.type==='lostKeyBook'&&response.action.self; // MG-HUB-3: "Help them in myself now"
    if(quote!=null&&(c?.key!=='cr01'||response?.action?.decision!=='check'))return;
    this.do({type:'convo',id,i,...(quote!=null?{quote}:{})},true);this.renderFeed(true);
    if(lkSelf){const t=this.sim.s.tasks.find(t=>t.type==='lockout'&&t.obj===response.action.unit);if(t&&this.openLock(t.id))this.pauseForPopup('hub');} // held until the scene opens, so no one else starts the job meanwhile
    if(response?.action?.type==='maintSelf'){const t=this.sim.s.tasks.find(t=>t.id===response.action.task);if(t&&this.openMaint(t.id))this.pauseForPopup('hub');} // MG-HUB-4: Fix it myself now
    if(!this.sim.s.convos.length)this.resumePopup('convo');
  }
  showCreditReview(amount, bank=null) {
    const context=bank?null:this.creditContext(),q=amount>0?creditProjection(this.sim,amount,context||{}):null;
    this.acquisitionReview=null;this.termLoanReview=null;this.transferReview=null; this.developmentFundingReview=null;
    this.creditReview=q?.ok?{sim:this.sim,amount:q.amount,bank,quote:q}:null;
    // The request remains pending, but must not repaint over its borrowing review.
    this.requestPanel=false;this.pauseForPopup('modal');
    this.$('modal').innerHTML=`<div class="modal-bg"><div class="modal"><h2>Review credit line</h2>${bank?'<p class="note">Bank request remains pending until you confirm this draw. Back leaves it unanswered.</p>':this.creditChoicesHtml()}${!bank&&this.sim.loanLimit?.()>=5000?`<p class="note">For something that takes years to pay back, a term loan at ${(this.sim.loanTerms().rate*100).toFixed(1)}% a year usually costs less than the credit line. <button class="btn sm" data-a="termLoanReview" data-v="5000">Compare a $5,000 loan</button></p>`:''}${q?.ok?`<div class="kv"><span>Borrow</span><b>${money(q.amount)}</b><span>Credit debt after draw</span><b>${money(q.debt,true)}</b><span>Added interest</span><b>${money(q.dailyInterest,true)}/day · ~${money(q.dailyInterest*30,true)}/30 days</b><span>Cash after draw</span><b>${money(q.draw.cash,true)}</b><span>Available after bills &amp; reserve</span><b>${money(q.draw.available,true)}</b>${context?`<span>Cash after separate purchase</span><b>${money(q.purchase.cash,true)}</b><span>Available after purchase &amp; reserve</span><b>${money(q.purchase.available,true)}</b>`:''}</div><p class="note">Debt must be repaid. Borrowing creates no profit and does not purchase construction. Quotes hold current obligations constant; future rent is not guaranteed.</p>`:amount>0?`<p class="note">That amount is no longer available. ${bank?'Back leaves the bank request unanswered.':'Select a current credit quote.'}</p>`:''}<div class="row wrap"><button class="btn" data-a="modalClose">Back</button>${q?.ok?`<button class="btn pri" data-a="creditConfirm">Confirm ${money(q.amount)} draw</button>`:''}${!bank&&lessonAllowed(this.sim,lessonById('financing'))?'<button class="btn sm" data-a="financingHelp">Learn about financing</button>':''}</div></div></div>`;
  }
  confirmCreditReview() {
    const r=this.creditReview;if(r?.sim!==this.sim)return;
    if(r.bank) {
      const response=this.sim.s.convos.find(c=>c.id===r.bank.id)?.actions[r.bank.i];
      if(!response||this.sim.requestActionDisabled(response)||JSON.stringify(response.action)!==JSON.stringify(r.bank.action)) {
        this.toast('Bank response changed. Review the current request.','bad');this.closeModal();return;
      }
    }
    const q=creditProjection(this.sim,r.amount,r.bank?{}:this.creditContext()||{});
    if(!q.ok||(r.bank&&JSON.stringify(q)!==JSON.stringify(r.quote))) {
      this.toast('Credit quote changed. Review funding again.','bad');this.showCreditReview(r.amount,r.bank);return;
    }
    const action=r.bank?{type:'convo',id:r.bank.id,i:r.bank.i}:{type:'loan',amt:r.amount};
    if(!this.do(action,true).ok)return;
    if(this.sim.s.lesson?.id==='financing'){this.do({type:'tutFlag',flag:'finAck'});this.sim.poll();}
    this.closeModal();this.renderSheet(true);this.renderActionBar();
    if(r.bank){this.renderFeed(true);if(!this.sim.s.convos.length)this.resumePopup('convo');}
  }
  termLoanQuote(amount, purpose) {
    const sim=this.sim;amount=Number(amount);
    if (purpose !== 'acquisition') amount=Math.floor(amount);
    const limit=sim.loanLimit(purpose);
    if(!Number.isFinite(amount)||amount<5000||amount>limit||(purpose==='acquisition'&&(!sim.gpCareer()||amount%5000!==0)))return {ok:false,limit};
    const {rate,months}=sim.loanTerms(purpose),payment=sim.loanPmt(amount,rate,months);
    return {ok:true,amount,limit,rate,months,payment,...(purpose === 'acquisition' ? {purpose, interest: acquisitionLoanInterest(amount, rate, payment, months)} : {}),firstDay:sim.day+BILLING_CYCLE_DAYS,
      monthlyPayments:sim.s.debt.reduce((sum,d)=>sum+d.pmt,0)+payment,
      draw:sim.financialPosition({spend:-amount})};
  }
  showTermLoanReview(amount, purpose) {
    const q=this.termLoanQuote(amount,purpose);
    this.acquisitionReview=null;this.creditReview=null;this.transferReview=null; this.developmentFundingReview=null;this.termLoanReview=q.ok?{sim:this.sim,quote:q}:null;
    this.requestPanel=false;this.pauseForPopup('modal');
    this.$('modal').innerHTML=`<div class="modal-bg"><div class="modal"><h2>Review ${purpose === 'acquisition' ? 'acquisition' : 'expansion'} loan</h2>${q.ok?`<div class="kv"><span>Borrow</span><b>${money(q.amount)}</b><span>Annual interest rate</span><b>${(q.rate*100).toFixed(1)}%</b><span>Term</span><b>${q.months} months</b><span>New monthly payment</span><b>${money(q.payment,true)}</b><span>First payment</span><b>Day ${q.firstDay}</b>${q.purpose ? `<span>Total interest if held to term</span><b>${money(q.interest,true)}</b>` : ''}<span>Total term-loan payments</span><b>${money(q.monthlyPayments,true)}/month</b><span>Cash after borrowing</span><b>${money(q.draw.cash,true)}</b><span>Available after bills &amp; reserve</span><b>${money(q.draw.available,true)}</b></div><p class="note">Debt must be repaid. Borrowing creates no profit and buys no expansion. The existing 14-day reserve estimate excludes this new loan's first payment, due on Day ${q.firstDay}. Future rent is not guaranteed.</p>`:'<p class="note">That amount is no longer approved. Return to Financing to review current options.</p>'}<div class="row wrap"><button class="btn" data-a="modalClose">Back</button>${q.ok?`<button class="btn pri" data-a="termLoanConfirm">Confirm ${money(q.amount)} loan</button>`:''}</div></div></div>`;
  }
  confirmTermLoanReview() {
    const r=this.termLoanReview;if(r?.sim!==this.sim)return;
    const q=this.termLoanQuote(r.quote.amount,r.quote.purpose);
    if(!q.ok||JSON.stringify(q)!==JSON.stringify(r.quote)) {
      this.toast('Loan quote changed. Review before confirming.','bad');this.showTermLoanReview(r.quote.amount,r.quote.purpose);return;
    }
    if(!this.do({type:'borrow',amt:q.amount,...(q.purpose ? {purpose:q.purpose} : {})},true).ok)return;
    if(this.sim.s.lesson?.id==='financing'){this.do({type:'tutFlag',flag:'finAck'});this.sim.poll();this.renderTut(true);}
    this.closeModal();this.renderSheet(true);this.renderActionBar();
  }
  previewProject(key) {
    const c = projectOffers(this.sim).find(p => p.key === key);
    if (!c || !toolUnlocked(this.sim, c.args.tool)) { this.toast('That project has changed. Review the yard again.', 'bad'); return false; }
    this.pauseForPopup('review'); this.scMin = true; this.renderTut(true);
    this.setTab(null); this.select(null); this.setView('ext'); this.pickTool(c.args.tool);
    this.flip = false; this.climate = false; this.rush = false;
    this.planArgs = structuredClone({ a: c.args.a, b: c.args.b, axis: c.args.axis });
    this.projectProposal = { sim: this.sim, key }; this.replan();
    if (key !== 'cover') this.rend.faceYardExtension?.();
    this.rend.lookAt(c.bounds.x + c.bounds.w/2, c.bounds.y + c.bounds.h/2); this.frameOutline();
    return true;
  }
  viewProject(key) {
    const r = this.sim.s.propertyProjects;
    const p = [r?.active, ...(r?.history || [])].find(p => p?.key === key);
    if (!p) return;
    const d = PROJECTS[key], o = p.ids.map(id => this.sim.s.objects[id]).find(Boolean);
    this.setTab(null); this.select(null); this.setView('ext');
    this.rend.lookAt(d.bounds.x + d.bounds.w/2, d.bounds.y + d.bounds.h/2);
    this.rend.highlightProject?.(d.bounds);
    if (o) this.select(o.id);
  }
  projectProgressHtml() {
    const p = this.sim.s.propertyProjects?.active, st = projectStatus(this.sim);
    if (!p || !st) return '';
    return `<section class="property-project"><b>${esc(st.label)}</b><small>${esc(st.text)}${p.key === 'cover' ? ' · service improvement, no new units' : ` · ${st.leased}/${st.total} leased`}</small><div class="row wrap"><button class="btn sm" data-a="projectView" data-v="${p.key}">View project</button></div></section>`;
  }
  yardInfillHtml() {
    const c = this.sim.s.scenario;
    if(this.sim.s.mode==='sandbox'&&!c&&!this.sim.unlimited())return `<h3>Your next improvement</h3><section class="yard-loop">${this.sandboxReserveHtml()}<p class="note">Choose a placement in Build. If its cost would leave cash below bills and reserve, the build review offers Fast-forward to reserve. No purchase is made until you Confirm.</p></section>`;
    if (c?.id !== 'comeback' || c.status !== 'won' || !c.acknowledged) return '';
    const offers = projectOffers(this.sim), r = this.sim.s.propertyProjects;
    const cards = offers.map(p => {
      const explanation = p.key === 'small' ? 'Serve two smaller renters; higher cost and ongoing burden.' : p.key === 'large' ? 'Serve a larger-unit shopper; lower cost, one rental opportunity.' : 'Shelter existing loading bays. Helps affected customers in rain; adds no rental capacity.';
      const evidence = p.key === 'cover' ? 'Weather protection is optional. Customer use and financial return are separate.' : demandEvidenceText(p.evidence);
      const inv = p.investment;
      return `<div class="item yard-choice"><div class="grow"><b>${esc(p.label)}</b><small>${explanation}</small><small>${money(p.plan.cost)} build · +${money(p.daily,true)}/day estimated running costs · ~${Math.ceil(p.plan.dur/60)}h</small><small class="${p.position.available < 0 ? 'neg' : ''}">${money(p.position.available,true)} remaining after bills &amp; recommended reserve${p.position.available < 0 ? ' — below recommended buffer' : ''}</small><small>${evidence}</small><button class="btn" data-a="projectPreview" data-v="${p.key}">Preview ${esc(p.label.toLowerCase())}</button><details data-yard-detail="project-${p.key}"><summary>Costs &amp; evidence</summary><p class="note">After build: ${money(p.position.cash,true)} cash · ${money(p.position.committed,true)} bills owed · ${money(p.position.reserve,true)} reserve. ${this.sim.s.cash < p.plan.cost && !this.sim.unlimited() ? 'Not enough cash to confirm yet.' : ''}</p>${inv ? `<p class="note">${esc(paybackText(inv))} New leases and payment collection are not guaranteed.</p>` : ''}</details></div></div>`;
    }).join('');
    const history = (r?.history || []).map(p => `<div class="project-result"><b>${esc(PROJECTS[p.key].label)} · opened Day ${dayOf(p.completed)}</b><small>${p.key === 'cover' ? 'Loading shelter completed. Rainy-day customer use is separate from profitability.' : p.firstLease ? `First project lease: ${money(p.firstLease.rent,true)}/mo contracted. Customer use demonstrated; investment payback is not established.` : 'In service. No project lease recorded yet; customer use and profitability are separate.'}</small><button class="btn sm" data-a="projectView" data-v="${p.key}">View improvement</button></div>`).join('');
    return `<h3>Your next improvement</h3><div class="yard-infill">${this.yardLoopHtml()}${this.rescueOperationHtml()}<details data-yard-detail="optional-projects"><summary>Other property improvements</summary><p class="note">Optional projects. Keep your cash if the evidence or buffer is weak.</p>${this.projectProgressHtml()}${cards ? `<div class="list">${cards}</div>` : r?.active ? '' : '<p class="note">Ordinary building remains available.</p>'}</details>${history ? `<details data-yard-detail="project-history"><summary>Your completed projects</summary>${history}</details>` : ''}</div>`;
  }
  pickTool(k) {
    if(k)this.livingFeedback=null;
    this.lessonBuild = null;
    if(this.retrofitReview)this.endRetrofit();
    this.fundingContext = null;
    this.projectProposal = null;
    this.yardGuide = null;
    if (k) { this.growthProposal = null; this.growthPlanArgs = null; }
    if(k) {this.sheetTall=false;this.tutMin=true;this.resumePopup('tutorial');}
    if(k&&this.isLiving()&&!livingTool(this.sim,k)){this.toast('Exit your plan to use this tool directly.','bad');return;}
    this.livingEditIndex=null;this.livingTapAnchor=false;
    if (k && !toolUnlocked(this.sim, k)) { this.toast(this.sim.s.tut.on && (k === 'office' || k === 'gate') ? 'Maple Street already has this' : 'Unlocks when you finish the tutorial', 'bad'); this.sfx('refuse'); return; }
    // Capture the visible paused state before selecting a tool closes the Build panel.
    // Otherwise its remembered 1x can leak back into placement and Confirm.
    if (k && this.sim.s.mode === 'sandbox' && this.sim.s.speed === 0) {
      this.pauseForPopup('sandboxBuild'); this.notePause(0);
    }
    if (!k) this.resumePopup('sandboxBuild');
    this.buildPlacing = false; this.root?.classList.remove('is-placing'); this.tool = k; this.rowLane=null;this.drawnLane=null; this.traceMode=false; this.upgradeOptions={lighting:'none',outsideCameras:false,excludedFixtures:[]}; this.plan = null; this.planArgs = null; this.placementPeek = false; this.recoCompact = false; this.recoKey = null; this.flip = false; this.buildRotation = k === 'office' ? 2 : null; this.rend.setPreview(null);
    if(this.isLiving())this.livingPreview();
    if (k === 'shell2') this.shellFloors = 2;
    if (k) { this.sel = null; this.rend.setSelection(null); this.sfx('click'); }
    this.renderSheet(true); this.renderActionBar();
  }
  rotateBuild(step = 1) {
    if(this.planArgs?.trace)return;
    const T = TOOLS[this.tool];
    if (!T || !(T.unit || T.shape === 'rect' || this.tool === 'office')) return;
    const u = this.plan?.units?.[0], office = this.plan?.creates?.find(c=>c.type==='office');
    const dir = u?.dir || office?.door?.dir;
    const old = Number.isInteger(this.buildRotation) ? this.buildRotation : dir ? [[0,-1],[1,0],[0,1],[-1,0]].findIndex(d=>d[0]===dir[0]&&d[1]===dir[1]) : 0;
    this.buildRotation = (old + step + 4) % 4;
    this.flip = false;
    if (this.planArgs) {
      const a=this.planArgs.a,b=this.planArgs.b;
      const shapes = T.unit ? this.plan.units : office ? [office] : [];
      const x=shapes.length?Math.min(...shapes.map(u=>u.x)):Math.min(a.x,b.x);
      const y=shapes.length?Math.min(...shapes.map(u=>u.y)):Math.min(a.y,b.y);
      if(T.unit) { // keep the row anchored at the touched cell, growing the same way the finger dragged
        const axisX=dir ? dir[1] !== 0 : Math.abs(b.x-a.x)>=Math.abs(b.y-a.y);
        const span=SIZES[T.size].w*this.plan.count, sg=Math.sign(axisX?b.x-a.x:b.y-a.y)||1;
        this.planArgs={a:{...a},b:{x:a.x+(this.buildRotation%2?0:sg*(span-1)),y:a.y+(this.buildRotation%2?sg*(span-1):0)}};
      } else if(this.tool==='office') this.planArgs={a:{x,y},b:{x,y}};
      else {
        const w=Math.abs(b.x-a.x)+1,h=Math.abs(b.y-a.y)+1;
        this.planArgs={a:{x,y},b:{x:x+(step%2?h:w)-1,y:y+(step%2?w:h)-1}};
      }
    }
    this.replan();
  }
  // Find a nearby buildable footprint, retaining unit count and all readiness requirements.
  nearestValidPlacement() {
    const T=TOOLS[this.tool], pa=this.planArgs, R=this.plan; if(!T?.unit||!pa||!R?.count) return null;
    const key=JSON.stringify([R.args,R.count,this.buildRotation,this.toolFloor(),this.sim.s.objVer??this.sim.s.t]);
    if(this.nearSim===this.sim&&this.nearKey===key) return this.nearHit;
    this.nearSim=this.sim; this.nearKey=key; this.nearHit=null;
    const axisX=R.doorDir ? R.doorDir[1] !== 0 : Math.abs(pa.b.x-pa.a.x)>=Math.abs(pa.b.y-pa.a.y);
    const span=SIZES[T.size].w*R.count, sg=Math.sign(axisX?pa.b.x-pa.a.x:pa.b.y-pa.a.y)||1, base=R.args, cand=[];
    for(let dy=-6; dy<=6; dy++) for(let dx=-6; dx<=6; dx++) cand.push([dx,dy]);
    cand.sort((p,q)=>Math.abs(p[0])+Math.abs(p[1])-Math.abs(q[0])-Math.abs(q[1]));
    for(const [dx,dy] of cand) for(let r=0;r<4;r++) {
      if(!dx&&!dy&&r===this.buildRotation) continue;
      const a={x:pa.a.x+dx,y:pa.a.y+dy}, b={x:a.x+(r%2?0:sg*(span-1)),y:a.y+(r%2?sg*(span-1):0)};
      const P=this.sim.plan({...base,a,b,rotation:r,axis:undefined,dir:undefined});
      if(P.status!=='invalid'&&!P.missing?.includes(NO_AISLE)&&P.count===R.count){
        const side=['north-facing','east-facing','south-facing','west-facing'][r];
        const mv=[dy?`${Math.abs(dy)} ${dy<0?'north':'south'}`:'',dx?`${Math.abs(dx)} ${dx<0?'west':'east'}`:''].filter(Boolean).join(' + ');
        this.nearHit={a,b,rotation:r,label:`${mv?'shift '+mv+' · ':''}${side} doors`,missing:[...P.missing]};
        return this.nearHit;
      }
    }
    return null;
  }
  previewBank(lane,cell){
    if(!lane||this.drawnLane!==lane||lane.sim!==this.sim||this.tool!=='aisle'||
       !this.traceMode||this.plan||this.buildPlacing||!this.canTrace())return;
    const basis=this.isLiving()?this.livingProjection().shadow:this.sim;
    const row=lane.existing?existingBankRow(basis,cell,lane.size,lane.limit):bankRow(basis,lane.cells,cell,lane.size,lane.limit);
    if(!row){this.toast('No fit here. Try another spot or a smaller size.');return;}
    this.pickTool(row.tool);
    if(this.tool!==row.tool)return;
    this.rowLane=lane;this.wideFace=false;
    this.buildRotation=row.rotation;
    this.planArgs={a:row.a,b:row.b};
    this.replan();
  }
  canSurvey() {
    const s=this.sim.s;
    return (s.mode==='sandbox'||this.isLiving?.()) && !s.lesson && !s.tut?.on &&
      !this.g.designer?.active && !this.currentBlueprintPlan() && !this.projectProposal &&
      !this.reserveWait?.pending && !s.orders.some(o=>o.vertical&&o.st==='construction');
  }
  canTrace() { return (this.tool==='aisle'||this.tool==='walk')&&this.canSurvey(); }
  rotationHtml() {
    if(this.rowLane?.sim===this.sim&&!this.reserveWait?.pending)
      return '<button class="btn sm" data-a="backToLane">Back to aisle</button>'+this.unitRotationHtml();
    return this.unitRotationHtml();
  }
  unitRotationHtml() {
    if(this.planArgs?.trace)return '';
    if(!this.plan && this.canTrace())return `<button class="btn sm" data-a="traceLane" aria-pressed="${!!this.traceMode}">${this.traceMode?'Rectangle':'Draw path'}</button>${this.tool==='aisle'?'<button class="btn sm" data-a="surveyLane">Fit rows</button>':''}`;
    if (this.tool === 'shell2') return `<button class="btn sm" data-a="shellFloors">Floors · ${this.shellFloors ?? 2}</button>`;
    const T=TOOLS[this.tool];
    if(!T || this.tool==='secure' || !(T.unit || T.shape==='rect' || this.tool==='office'))return '';
    const d=this.plan?.units?.[0]?.dir || this.plan?.creates?.find(c=>c.type==='office')?.door?.dir;
    const side=d? d[0]>0?'East':d[0]<0?'West':d[1]>0?'South':'North':Number.isInteger(this.buildRotation)?['North','East','South','West'][this.buildRotation]:null;
    const size = this.officeSize || 0;
    const officeButton = this.tool === 'office' && this.sim?.s.secure && !this.sim.s.tut?.on
      ? `<button class="btn sm" data-a="officeSize">Office ${['5 × 4','2 × 3','3 × 4','8 × 5'][size]}</button>` : '';
    return officeButton + `<button class="btn sm build-rotate" data-a="rotateBuild" aria-label="Rotate placement clockwise">↻ Rotate${side?' · '+side:''}</button>`;
  }
  toolFloor() { const v = this.rend.view; return Number.isInteger(v)?v:0; }
  lessonDoorTarget(cell) {
    const door = this.tool === 'doorWide' && this.sim.s.lesson?.id === 'up' ? this.currentBlueprintPlan() : null;
    if (door?.tool !== 'doorWide') return null;
    const distance = Math.abs(cell.x - door.a.x) + Math.abs(cell.y - door.a.y);
    if (distance === 0) return door;
    if (distance !== 1) return null;
    // Keep valid manual wall placements. If the hold just missed the taught cell, review its entrance instead.
    const manual = this.sim.plan({ tool: this.tool, a: cell, b: cell, f: 0 });
    return manual.status === 'invalid' && this.sim.plan(door).status !== 'invalid' ? door : null;
  }
  placeStart(cell) {
    if (!this.tool || !cell) return;
    if (this.tool === 'secure') this.secureArea = null;
    const door = this.lessonDoorTarget(cell), target = door?.a || cell;
    this.placementPeek = false; this.recoCompact = false; this.recoKey = null; this.upgradeOptions={lighting:'none',outsideCameras:false,excludedFixtures:[]};
    this.livingTapAnchor=false;this.buildPlacing = true; this.root?.classList.add('is-placing');
    this.planArgs = { a: { ...target }, b: { ...target }, dir: door?.dir };
    if(this.traceMode&&this.canTrace())this.planArgs.trace=[{x:target.x,y:target.y}];
    this.replan(); this.sfx('place');
  }
  finishPlacement() { if (!this.buildPlacing) return; this.buildPlacing = false; this.root?.classList.remove('is-placing'); this.renderActionBar(); }
  cancelPlacement() { this.livingTapAnchor=false;this.buildPlacing = false; this.root?.classList.remove('is-placing'); this.plan = null; this.planArgs = null; this.placementPeek = false; this.recoCompact = false; this.recoKey = null; this.rend.setPreview(null); this.renderActionBar(); }
  placeMove(cell) {
    if (!this.tool || !this.planArgs || !cell) return; const T = TOOLS[this.tool]; if (T.shape === 'tap') { const door = this.lessonDoorTarget(cell); this.planArgs.a = this.planArgs.b = { ...(door?.a || cell) }; this.planArgs.dir = door?.dir; this.replan(); return; }
    if (this.planArgs.b.x === cell.x && this.planArgs.b.y === cell.y) return;
    if(this.planArgs.trace){
      traceTo(this.planArgs.trace,cell);
      this.planArgs.b={x:cell.x,y:cell.y};
      this.replan();return;
    }
    const hint=this.currentBlueprintPlan();
    if(hint?.tool===this.tool && Math.abs(cell.x-hint.b.x)<=1 && Math.abs(cell.y-hint.b.y)<=1 && Math.abs(this.planArgs.a.x-hint.a.x)<=1 && Math.abs(this.planArgs.a.y-hint.a.y)<=1) { this.planArgs.a={...hint.a}; this.planArgs.axis=hint.axis; this.planArgs.dir=hint.dir; cell=hint.b; }
    else { delete this.planArgs.axis; delete this.planArgs.dir; }
    this.planArgs.b = { x: cell.x, y: cell.y }; this.replan();
  }
  replan() {
    if (!this.tool || !this.planArgs) { this.renderActionBar(); return; }
    const T = TOOLS[this.tool];
    const a = { tool: this.tool, a: this.planArgs.a, b: T.shape === 'tap' ? this.planArgs.a : this.planArgs.b, axis:this.planArgs.axis, dir:this.planArgs.dir, rotation:this.buildRotation, f: this.toolFloor(), climate: this.climate, wideFace: !!this.wideFace, flip: this.flip, rush: this.canRush() && this.rush, targetId:this.planArgs.targetId };
    if (['doorStd', 'doorWide', 'doorAuto', 'elevator', 'office', 'gate', 'hvac', 'keypad', 'canopy', 'aisle', 'loading', 'parking', 'walk', 'shell1', 'shell2'].includes(this.tool) || T.floors || T.cat === 'site') a.f = 0;
    if (this.tool === 'shell2') a.shellFloors = this.shellFloors ?? 2;
    if (this.tool.startsWith('du')) a.f = 0;
    if (this.tool === 'demolish' && Number.isInteger(this.rend.view)) a.floorView = true;
    if (this.sim.s.secure && this.tool === 'secure') Object.assign(a,{paint:this.securePaint,area:this.secureArea,setback:this.secureSetback});
    if (this.sim.s.secure && this.tool === 'gate') Object.assign(a,{lanes:this.secureLanes,gateFeet:this.secureGateFeet,turn:this.secureTurn,inSide:this.secureSide,secureBehind:this.secureBehind});
    if (this.tool === 'office' && this.sim.s.secure && !this.sim.s.tut?.on && this.officeSize) {
      const turn = this.buildRotation || 0;
      const [w,h] = [[5,4],[2,3],[3,4],[8,5]][this.officeSize];
      a.officeFootprint = turn % 2 ? { w:h, h:w } : { w,h };
      a.dir = [[0,-1],[1,0],[0,1],[-1,0]][turn];
    }
    if(this.planArgs.trace)a.trace=this.planArgs.trace.slice();
    Object.assign(a,this.upgradeOptions||{});
    const draft=this.isLiving(), projection=draft?this.livingProjection(this.livingEditIndex??null):null;
    const planningSim=projection?.shadow||this.sim;
    this.plan = planningSim.plan(a); a.upgradeStamp=this.plan.upgradeStamp;
    if (this.tool === 'demolish' && this.plan.operation) { a.targetId = this.plan.target; a.quoteStamp = this.plan.operation?.stamp; a.removalTarget = this.plan.operation?.descriptor; }
    this.plan.args = a;
    if(this.rowLane?.sim===this.sim && this.plan.status==='valid' && T.access==='drive')
      this.plan.surveyFront=this.plan.units.flatMap(u=>this.sim.unitFront(u)).filter(c=>this.sim.groundAt(this.sim.idx(c.x,c.y))===G.ASPHALT);
    this.rend.setPreview(this.plan, this.planArgs.a,projection?.ghost); this.renderActionBar();
  }
  // D5: after a tutorial or lesson Confirm, is the coach's next step a category, or a different tool's card? Then the
  // finished tool is put away (as the player would with X). Free play and repeat building with the same tool keep it.
  tutorialWantsOtherTool() {
    const s = this.sim.s; if (!this.tool || !(s.tut?.on || s.lesson)) return false;
    const b = curBeat(this.sim), st = b?.steps?.[stepState(this.sim, this).cur], sel = st?.sel || '';
    if (/^\.cats \[data-v="\w+"\]$/.test(sel)) return true;
    if (st && !st.placement && !st.blueprint && !/#abar|actionbar/.test(sel) && !(b.flag && /tutNext/.test(sel))) return true; // the build is placed: put the tool away so a later tap on the map cannot build again
    const t = /^\[data-a="tool"\]\[data-v="(\w+)"\]$/.exec(sel); return !!t && t[1] !== this.tool;
  }
  advanceLessonTool() {
    const from = this.lessonBuild;
    if (!from || this.plan || this.pointerBusy || this.buildPlacing) return;
    if (this.sim !== from.sim || this.sim.s.lesson !== from.lesson) { this.lessonBuild = null; return; }
    const { b, cur } = stepState(this.sim, this);
    const next = b?.steps[cur];
    const to = this.currentBlueprintPlan();
    if (cur === from.step && (!to || (to.f || 0) === from.floor)) return;
    if (!to && next?.prereq?.(this.sim)) {
      if (this.tool) { this.pickTool(null); this.lessonBuild = from; }
      return;
    }
    this.pickTool(to?.tool || null);
    if (to && this.toolFloor() !== (to.f || 0)) {
      this.setView(to.f || 0);
      this.renderActionBar();
    }
  }
  canRush() { const s = this.sim.s; return !this.isLiving() && !s.creative && (s.coTier || 1) >= 2; }
  // PX-02A: a guided placement that builds climate units is not confirmed while the Climate toggle is off.
  climateGuideBlocks() { const T = TOOLS[this.tool], st = this.guideStep; return !!(T && T.unit && T.access === 'interior' && !this.climate && st && st.placement && st.placement.climate && st.placement.tool === this.tool); }
  confirmPlan() {
    if (!this.plan) return;
    if(this.isLiving()){
      if(this.plan.status==='invalid'){this.toast('Choose a valid placement first.','bad');return;}
      const r=editLivingPlan(this.sim,this.plan.args,this.livingEditIndex??null);
      this.toast(r.ok?'Added to your draft, no money spent':r.msg,r.ok?'good':'bad');
      if(r.ok)this.livingAction(()=>true);return;
    }
    const tutorialNeedsLiveFrontage = this.sim.s.tut && this.sim.s.tut.on && (curBeat(this.sim) || {}).id === 'expand' && this.plan.status !== 'valid';
    if (tutorialNeedsLiveFrontage) {
      this.sfx('refuse');
      this.toast('For this lesson, face the unit doors toward the connected drive aisle until the preview turns green.', 'bad');
      return;
    }
    if (this.climateGuideBlocks()) { this.sfx('refuse'); this.toast('This step builds climate units. Tap Climate off so it reads Climate on, then Confirm.', 'bad'); return; }
    const projectKey = this.projectProposal?.sim === this.sim && matchesProject(this.plan.args, this.projectProposal.key) ? this.projectProposal.key : null;
    const finishesWait=this.reserveWait?.pending&&this.reserveWait.matches(this.plan.args);
    const finishesResult=this.reserveResult&&this.reserveWait?.matches(this.plan.args,this.reserveResult);
    const guided = this.sim.s.lesson?.id === 'up' ? this.currentBlueprintPlan() : null;
    const lessonBuild = guided && guided.tool === this.tool && (guided.f || 0) === this.toolFloor()
      ? { sim: this.sim, lesson: this.sim.s.lesson, step: stepState(this.sim, this).cur, floor: this.toolFloor() } : null;
    const submittedTrace=this.plan.args.trace;
    const request=this.rowLane?.sim===this.sim&&this.rowLane.request;
    const pending=this.sim.s.cr01?.pending;
    const growthRequest=request&&pending?.id===request.id&&this.plan.status==='valid'&&
      this.plan.units?.length&&this.plan.creates.filter(u=>u.type==='unit').every(u=>u.size===pending.prospect.size&&u.env==='std')?request.id:null;
    const r = this.sim.dispatch({ type: 'build', ...this.plan.args, ...(projectKey ? { projectKey } : {}), ...(growthRequest?{growthRequest}:{}) });
    if (r.ok) this.g.autosavePaused?.();
    if(r.ok&&finishesWait)this.reserveWait.stop('Selected investment confirmed.');
    if(r.ok&&(finishesWait||finishesResult)){this.reserveResult=null;this.reserveNotice=null;this.renderTut(true);}
    if (r.ok) { this.projectProposal = null; this.sfx('confirm'); this.toast(r.msg + (this.sim.instantOn() ? '' : ' - construction started'), 'good'); this.plan = null; this.planArgs = null; this.placementPeek = false; this.recoCompact = false; this.recoKey = null; this.growthProposal = null; this.growthPlanArgs = null; this.rend.setPreview(null); }
    else { this.sfx('refuse'); this.toast(r.msg || 'Cannot build here', 'bad'); this.replan(); }
    if(r.ok && this.tool==='aisle' && submittedTrace)
      this.drawnLane={sim:this.sim,cells:submittedTrace};
    if (r.ok && lessonBuild) {
      this.lessonBuild = lessonBuild;
      this.advanceLessonTool();
    }
    if (r.ok && this.tutorialWantsOtherTool()) this.pickTool(null); // D5: put the finished tool away so the coached category row shows
    this.renderActionBar();
  }
  changeUpgrade(key,value) {
    if(this.retrofitReview){this.retrofitReview.args[key]=value;this.refreshRetrofit();}
    else {this.upgradeOptions||={lighting:'none',outsideCameras:false,excludedFixtures:[]};this.upgradeOptions[key]=value;this.replan();}
  }
  beginRetrofit(id) {
    if(!upgradeEligible(this.sim,this.sim.s.objects[id]))return;
    if(this.tool)this.pickTool(null);
    this.retrofitReview={sim:this.sim,args:{tool:'unitRetrofit',unit:id,lighting:'none',outsideCameras:false,excludedFixtures:[]}};this.refreshRetrofit();
  }
  refreshRetrofit() {
    const r=this.retrofitReview;if(!r)return;r.quote=this.sim.plan(r.args);r.quote.args=r.args;
    this.pauseForPopup('review');this.rend.setPreview(r.quote);this.renderActionBar();
  }
  endRetrofit() {this.retrofitReview=null;this.rend.setPreview(null);this.resumePopup('review');this.renderActionBar();}
  upgradeHtml(R,args={}) {
    if(!upgradesEnabled(this.sim))return '';const U=R.upgrades,retro=R.tool==='unitRetrofit',mode=args.lighting||'none';
    const modes=[['none','None'],['interior','Interior'],['outside','Outside wall'],['both','Both']];
    // UL-2/UL-3: choices first (lighting as one segmented row, cameras as one toggle), then one compact quote table that
    // separates what will be installed, why a requested type is left out, and what it costs.
    const why={covered:'Already covered',installed:'Already installed',pending:'Install pending',nomount:'No wall to mount on',off:'Turned off',occupied:'Needs the unit empty'};
    const rows=U?[['unitLight','Interior light'],['light','Wall light'],['camera','Outside camera']].filter(([t])=>U.asked?.[t]||U.counts[t]).map(([t,label])=>{const n=U.counts[t];return `<tr class="${n?'':'omit'}"><th>${label}</th><td>${n?'× '+n:'0'}</td><td>${n?money(n*UPGRADE[t][retro?'retrofit':'build']):esc(why[U.omit?.[t]]||'None')}</td></tr>`;}).join(''):'';
    const chip=o=>{const k=+String(o.key).split(':')[1];return `${o.fixture.type==='light'?'Wall light':'Camera'} · ${retro?'this unit':(R.count||1)>1?'unit '+(k+1):'new unit'}`;};
    const quote=!U?'':rows?`<table class="eq-quote">${rows}<tr class="tot"><th>Equipment</th><td></td><td>${money(U.cost)}</td></tr></table>${U.minutes?`<p class="note eq-meta">+${money(U.daily,true)}/day base · ${((R.power?.add)||0).toFixed(2)} kW · ${U.minutes} min install</p>`:''}`:'<p class="note eq-meta">No equipment chosen.</p>';
    const nomount=U&&Object.values(U.omit||{}).includes('nomount')?'<p class="note">Door faces the edge or a blocked cell. Place a pole light or camera from Build → Access &amp; Security.</p>':'';
    const cams=!!args.outsideCameras;
    return `<div class="eq-panel">${retro?'<h3>Lighting &amp; security</h3>':''}<div class="eq-group"><span class="eq-label">Lighting</span><div class="eq-seg" role="group" aria-label="Lighting">${modes.map(([v,label])=>`<button class="btn sm ${mode===v?'pri':''}" data-a="upgradeMode" data-v="${v}" aria-pressed="${mode===v}">${label}</button>`).join('')}</div></div><div class="eq-group"><span class="eq-label">Cameras</span><button class="btn sm eq-cam ${cams?'pri':''}" data-a="upgradeCamera" aria-pressed="${cams}">${cams?'✓ Cameras · added where needed':'○ No outside cameras'}</button></div>${quote}${U&&U.options.length?`<div class="row wrap eq-chips" aria-label="Suggested fixtures: tap to skip or add">${U.options.map(o=>`<button class="btn sm chip" data-a="upgradeFixture" data-v="${o.key}" aria-pressed="${o.selected}" aria-label="${o.selected?'Skip':'Add'} ${chip(o)}">${o.selected?'✓':'○'} ${chip(o)}</button>`).join('')}</div>`:''}${nomount}</div>`;
  }
  // CT-01: one compact, itemised construction quote. Every line is a term the planner already used for R.cost (R.price),
  // plus the rush premium from sim.payable(); if the lines ever fail to add up to the native total, only the total is shown.
  priceLines(R) {
    const L = (R?.price || []).map((p) => {
      const each = (n, x) => `${n} × ${money(x)}`;
      const eq = { unitLight: 'Interior light', light: 'Wall light', camera: 'Outside camera' };
      const name = TOOLS[R.tool]?.name || R.label;
      switch (p.k) {
        case 'units': return [`${p.n} × ${name}`, `${money(p.each)} base each`, p.amt];
        case 'climate': return ['Climate construction premium', `+${p.pct}% of the unit base price`, p.amt];
        case 'equip': return [`${eq[p.type] || p.type} × ${p.n}`, `${money(p.each)} each`, p.amt];
        case 'cells': return /^shell/.test(R.tool) ? ['Building shell', `${p.n} cells × ${money(p.each)} (${TOOLS[R.tool].floors}-floor price)`, p.amt] : [name, `${each(p.n, p.each)} per cell`, p.amt];
        case 'floors': return [`${p.floors} floors`, `${p.n} cells × +${money(p.each)} for ${p.extra} more floor${p.extra === 1 ? '' : 's'}`, p.amt];
        case 'office': return [`Office ${p.w} × ${p.h}`, p.custom ? `${p.w * p.h} tiles · ${money(p.std)} for the standard ${p.stdW} × ${p.stdH}, priced by area` : 'standard size', p.amt];
        case 'gate': return [`${p.feet} ft gate`, 'priced by opening width', p.amt];
        case 'base': return [name, 'base price', p.amt];
        case 'floorsAbove': return [`Serves ${p.n} more floor${p.n === 1 ? '' : 's'}`, `${money(p.each)} per floor above 2`, p.amt];
        case 'item': return [R.label || name, '', p.amt];
        default: return [name, '', p.amt];
      }
    });
    const native = R ? (R.rushPremium ? R.cost - R.rushPremium : R.cost) : 0;
    if (!L.length || L.reduce((n, l) => n + l[2], 0) !== native) return [[R?.label || 'Construction', '', native]];
    return L;
  }
  // CT-01: the header's one-line version of the same quote, e.g. "3 × $231 base + $243 climate" (units only).
  priceFormula(R) {
    const P = R?.price || [], u = P.find((p) => p.k === 'units'); if (!u) return '';
    const base = R.rushPremium ? R.cost - R.rushPremium : R.cost; if (P.reduce((n, p) => n + p.amt, 0) !== base) return '';
    const cl = P.find((p) => p.k === 'climate'), eq = P.filter((p) => p.k === 'equip').reduce((n, p) => n + p.amt, 0);
    return `${u.n} × ${money(u.each)} base${cl ? ` + ${money(cl.amt)} climate` : ''}${eq ? ` + ${money(eq)} equipment` : ''}${R.rushPremium ? ` + ${money(R.rushPremium)} rush` : ''}`;
  }
  priceHtml(R, { designing, daily, isUnit } = {}) {
    if (!R || !R.cost && !(R.price || []).length) return '';
    const rows = this.priceLines(R);
    if (R.rushPremium) rows.push(['Rush contractors', '+25%, builds twice as fast', R.rushPremium]);
    const total = designing || this.sim.s.creative ? 0 : R.cost;
    const tr = ([a, b, n]) => `<tr><th>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}</th><td>${money(n)}</td></tr>`;
    const show = rows.length > 1 || rows[0][1];
    return `<div class="price-quote" data-total="${total}"><table>${show ? rows.map(tr).join('') : ''}<tr class="tot"><th>${designing || this.sim.s.creative ? 'Payable on Confirm <small>Free in this mode</small>' : 'Total payable on Confirm'}</th><td>${money(total)}</td></tr></table>${daily ? `<p class="note price-run">Running costs, not part of this charge: about +${money(daily, true)}/day once ${isUnit ? 'the units are' : 'it is'} operating.</p>` : ''}</div>`;
  }
  upgradeSummary(R) {
    // UL-2: the always-visible line (sticky while the options scroll) states the choice and the resulting quote.
    if(!upgradesEnabled(this.sim))return 'Options &amp; guidance';
    const a=R.args||{},U=R.upgrades,names={interior:'Interior',outside:'Outside wall',both:'Both'},mode=a.lighting||'none';
    if(mode==='none'&&!a.outsideCameras)return 'Lighting &amp; cameras · none';
    const c=U?.counts||{},parts=[['unitLight','interior'],['light','wall'],['camera','camera']].filter(([t])=>U?.asked?.[t]).map(([t,l])=>`${c[t]||0} ${l}${t==='camera'&&c[t]!==1?'s':''}`);
    return `${mode==='none'?'Cameras':names[mode]+(a.outsideCameras?' + cameras':'')} · ${parts.join(' · ')} · ${money(U?.cost||0)}`;
  }
  secureControls() {
    const button=(action,value,label,selected=false)=>`<button class="btn sm ${selected?'pri':''}" data-a="${action}" data-v="${value}">${label}</button>`;
    if (!this.sim.s.secure) return '';
    if (this.tool === 'secure') return '<div class="row wrap fo-tools">'+
      button('secureMode','add','Add',this.securePaint!=='remove')+button('secureMode','remove','Remove',this.securePaint==='remove')+
      button('secureShortcut','whole','Secure whole lot')+button('secureShortcut','shallower','−')+
      button('secureShortcut','setback','Front setback '+(this.secureSetback ?? 6))+button('secureShortcut','deeper','+')+
      button('secureShortcut','clear','Clear all')+'</div>';
    if (this.tool !== 'gate') return '';
    const options=[['compact','10 ft',10],['two-way','15 ft',15],['split','30 ft dual',30],['in','15 ft entry',15],['out','15 ft exit',15]];
    return '<div class="row wrap fo-tools">'+options.map(([v,label,feet])=>button('secureGateType',v,label+' · '+money(GATE_BUILD_PRICES[feet]),(this.secureGateFeet === 10 ? 'compact' : this.secureLanes || 'two-way')===v)).join('')+
      (this.plan ? button('secureGateTurn','turn','Turn') : '')+
      (this.plan && this.secureLanes==='split'?button('secureGateSwap','swap','Swap lanes'):'')+
      (this.plan && !this.sim.s.secure.some(Boolean)?button('secureFirstGate','toggle','Secure behind gate',this.secureBehind!==false):'')+'</div>';
  }
  renderActionBar() {
    this.rend?.setBuildMode?.(!!this.tool || this.tab === 'build');
    if(this.retrofitReview){const r=this.retrofitReview;if(r.sim!==this.sim){this.retrofitReview=null;this.rend.setPreview(null);this.resumePopup('review');}else{
      // UL-3: retrofit review laid out like a construction review: name and total on top, choices and quote in the scroller,
      // the result (reason or rental hold) and one cash line beside the fixed Cancel/Confirm row.
      const R=r.quote,u=this.sim.s.objects[r.args.unit],daily=this.sim.planDailyCost(R),P=this.sim.financialPosition({spend:R.cost,extraDaily:daily});
      const why=[...R.reasons,...R.missing,...R.warn||[]].map(esc).join('; ');
      const result=R.creates.length?(R.occupied?`<p class="note eq-hold">Occupied: outside lights and cameras only. The tenant keeps normal access during installation (${R.dur} game minutes). Lease and rent are unchanged.${why?' '+why:''}</p>`:`<p class="note eq-hold">This unit cannot rent during installation (${R.dur} game minutes).${why?' '+why:''}</p>`):`<div class="status invalid eq-reason"><span class="ic">i</span><span>${why||'Nothing to install'}</span></div>`;
      const cash=!this.sim.s.creative&&R.cost?`<p class="note spending">Cash after install: <b>${money(P.cash)}</b><span class="spend-more"><span class="fin-sub">Bills owed ${money(P.committed)} · reserve ${money(P.reserve)} · +${money(daily,true)}/day after modifiers</span><span class="fin-k">Available after bills &amp; reserve</span><b class="fin-v ${P.available<0?'neg':''}">${money(P.available)}</b></span></p>`:'';
      this.$('abar').innerHTML=`<div class="actionbar unit-review retrofit-review"><div class="top"><div class="nm">${esc(u?this.sim.objName(u):'Unit')} · equipment<small>${R.occupied?'Occupied unit · outside only':'Vacant-unit retrofit'}</small><div class="cost">${money(R.cost)}<small>${R.creates.length?R.creates.length+' fixture'+(R.creates.length>1?'s':'')+' · ~'+R.dur+' min':'nothing to install'}</small></div></div></div><div class="review-body">${this.upgradeHtml(R,r.args)}</div><div class="review-commitment">${result}${cash}</div><div class="bot"><button class="btn" data-a="upgradeCancel">Cancel review</button><button class="btn pri" data-a="upgradeConfirm" ${R.status==='invalid'||(!this.sim.unlimited()&&this.sim.s.cash<R.cost)?'disabled':''}>Confirm · ${money(R.cost)}</button></div></div>`;return;}}
    if (!this.tool || !this.plan || this.buildPlacing) this.placementFrameKey = null;
    if(this.tool && this.plan && !this.buildPlacing) this.pauseForPopup('review'); else this.resumePopup('review');
    if (this.autoAccess && !['secure','gate'].includes(this.tool)) {
      if (this.rend.overlay === 'access') this.rend.setOverlay(null);
      this.autoAccess = false;
    }
    const box = this.$('abar'); if (this.verticalPreviewing && !this.tool) { const h = this.verticalBarHtml(); if (box.innerHTML !== h) box.innerHTML = h; return; } if (!this.tool) { box.innerHTML = ''; return; }
    if(this.isLiving()){
      const T=TOOLS[this.tool],R=this.plan,valid=R&&R.status!=='invalid';
      const hint=this.buildPlacing?'Release to review':this.livingTapAnchor?'Tap the end of the row, or add this placement':R?(R.status==='invalid'?(R.reasons?.[0]||'Invalid placement'):R.status==='incomplete'?'Requires supporting infrastructure':'Ready to add to draft'):'Tap start, then end · swipe to pan';
      box.innerHTML='<div class="actionbar living-placement'+(R?' unit-review':'')+'"><div class="top"><div class="nm">'+esc(T.name)+'<small>'+esc(hint)+'</small></div><button class="x" data-a="cancelTool" aria-label="Cancel placement">'+I.x+'</button></div><div class="bot">'+this.rotationHtml()+(T.access==='interior'&&T.unit?'<button class="btn sm" data-a="climate">Climate '+(this.climate?'on':'off')+'</button>':'')+(this.sim.s.secure&&T.access==='drive'&&['5x10','10x20'].includes(T.size)?'<button class="btn sm" data-a="wideFace">'+(this.wideFace?'Long-side door':'Short-side door')+'</button>':'')+(R?'<button class="btn pri" data-a="confirm" '+(!valid||this.buildPlacing?'disabled':'')+'>'+(this.livingEditIndex!=null?'Save edit':'Add to draft')+' · '+money(R.cost||0)+'</button>':'')+'</div></div>';
      return;
    }
    const designing = this.g.designer?.mode === 'build';
    const unitOptionsOpen = !!box.querySelector?.('.unit-options[open]');
    const secureControls = this.secureControls();
    if (secureControls && !this.rend.overlay) { this.rend.setOverlay('access'); this.autoAccess = true; }
    const T = TOOLS[this.tool], R0 = this.plan;
    const toolName = this.traceMode && this.canTrace() ? (this.tool==='walk'?'Walkway path':'Drive path') : this.tool === 'shell2' && this.shellFloors > 2 ? `Building Shell (${this.shellFloors} floors)` : T.name; const rush = this.canRush() && this.rush && R0 && R0.dur;
    // CT-01: the total comes from the simulation's own payable(), the same call Confirm charges through.
    const pay = R0 ? this.sim.payable(R0, { rush: !!rush }) : null;
    const R = R0 && pay.rush ? { ...R0, cost: pay.total, dur: R0.dur * 0.5, rushPremium: pay.premium } : R0;
    // Once a demolition review is open, retain its exact target across UI-only
    // requotes. Active pointer placement is intentionally left unpinned.
    if (!this.buildPlacing && this.tool === 'demolish' && this.planArgs && R?.operation?.target?.id != null) this.planArgs.targetId = R.operation.target.id;
    if (this.buildPlacing) {
      box.innerHTML = `<div class="actionbar placing" aria-live="polite"><b>${R?.count || 0}${T.unit ? ' units' : ' cells'} · ${designing ? 'Free' : money(R?.cost || 0)}</b><span>${R?.status === 'valid' ? 'Valid' : R?.status === 'incomplete' ? 'Needs setup' : 'Invalid'} · Lift finger to review</span></div>`;
      return;
    }
    const mm=curBeat(this.sim)?this.placementMismatch(curBeat(this.sim).steps[stepState(this.sim,this).cur]):null;
    if(!R && this.traceMode && this.drawnLane?.sim===this.sim && this.canTrace()){
      const {size='10x10',limit=6}=this.drawnLane;
      const {products,period}=investmentEvidence(this.sim);
      const stock=products.find(p=>p.key===size+'|std');
      const choices=['5x5','5x10','10x10','10x20'].map(k=>
        `<button class="btn sm" data-a="rowSize" data-v="${k}" aria-pressed="${k===size}">${k.replace('x','×')}</button>`).join('');
      box.innerHTML=`<div class="actionbar lane-mix">
        <div><b>${this.drawnLane.existing?'Tap beside a drive aisle':'Tap beside your aisle'}</b><button class="btn sm" data-a="traceLane">Rectangle</button><button class="x" data-a="cancelTool" aria-label="Stop building">${I.x}</button></div>
        <div>${choices}<button class="btn sm" data-a="rowLimit" aria-label="Cycle maximum row length, up to ${limit} units">Up to ${limit} ↻</button></div>
        <small>${this.drawnLane.request && this.sim.s.cr01?.pending?.id===this.drawnLane.request.id ? esc(this.drawnLane.request.name)+' asked for space · no reservation<br>' : ''}Standard ${size.replace('x','×')} · ${stock?.readyVacancies||0} ready · ${stock?.losses||0} turnaways (days ${period.start}–${period.end})</small>
      </div>`;
      return;
    }
    if(!R) { const step=this.tool==='office'&&!mm?openNeeds(this.sim).find(n=>n.key==='frontRow'):null; box.innerHTML=`<div class="actionbar ${secureControls?'fo-action':'idle-strip'}${mm?' mismatch':''}"><b>${toolName}</b><span>${step?`${esc(step.msg)}`:`${this.currentBlueprintPlan() ? '<button class="btn sm" data-a="suggestPlacement">Use suggested placement</button> ' : ''}${mm?`Hold places another ${toolName} on F${this.toolFloor()+1} · lesson needs ${TOOLS[mm.want.tool].name} on F${(mm.want.f||0)+1}`:`${this.traceMode&&this.canTrace()?(this.drawnLane?'Tap beside lane for a 10×10 row':'Hold & draw · retrace to undo'):'Hold to place · double-tap zooms'}${this.toolFloor()?` · F${this.toolFloor()+1}`:''}`}`}</span>${this.rotationHtml()}<button class="x" data-a="cancelTool" aria-label="Stop building">${I.x}</button>${secureControls}</div>`; return; }
    let status = `<div class="status idle"><span class="ic">i</span><span>${T.shape === 'tap' ? 'Press and hold the map to place. Double-tap still zooms.' : 'Press and hold, then drag to size it. A quick drag pans. Double-tap still zooms. Two fingers also pan and zoom.'}${this.toolFloor() ? ` Placing on Floor ${this.toolFloor()+1}.` : ''}</span></div>`;
    let demandSummary = '';
    if (R) {
      const projectMarker = this.projectProposal?.sim === this.sim ? `<p class="project-review">${matchesProject(R.args, this.projectProposal.key) ? esc(PROJECTS[this.projectProposal.key].label) + ' · project preview' : 'Placement changed · ordinary build, not a tracked project'}</p>` : '';
      const compareProjects = this.projectProposal?.sim === this.sim && this.projectProposal.key !== 'cover' ? '<div class="row wrap project-switch"><button class="btn sm" data-a="projectPreview" data-v="small">Two 5×10s</button><button class="btn sm" data-a="projectPreview" data-v="large">One 10×10</button></div>' : '';
      const ic = R.status === 'valid' ? '&#10003;' : R.status === 'incomplete' ? '!' : '&#215;';
      const more = R.reasons.length > 1 ? `<details class="note"><summary>+${R.reasons.length - 1} more placement blocker${R.reasons.length > 2 ? 's' : ''}</summary>${R.reasons.slice(1).map(esc).join('; ')}</details>` : '';
      const txt = R.status === 'valid' ? (this.tool === 'demolish' ? esc(R.label) : 'Correct — ready to build') : R.status === 'incomplete' ? (designing ? 'Opening check: ' : 'Will build, but not earn yet: ') + esc(R.missing.join('; ')) : esc(R.reasons[0] || '');
      const near = T.unit && (R.status === 'invalid' || R.missing?.includes(NO_AISLE)) ? this.nearestValidPlacement() : null;
      // The coach's recovery action sits directly under the main status line, ahead of optional guidance, so short phones
      // never scroll it under the cash lines. Same conditions and markup as before.
      const suggest = this.currentBlueprintPlan() ? `<button class="btn sm${this.recoCompact&&this.planIsSuggestion()?' suggest-match':''}" data-a="suggestPlacement">Use suggested placement</button>` : '';
      status = `<div class="status ${R.status}"><span class="ic">${ic}</span><span>${txt}</span></div>` + suggest + (R.status === 'invalid' ? more : '') + (near ? `<div class="status idle near-valid"><span class="ic">&#8599;</span><span>Nearest buildable spot: ${esc(near.label)}${near.missing.length ? ` <small>Still needs: ${esc(near.missing.join('; '))}</small>` : ''}</span><button class="btn sm" data-a="snapPlacement">Move there</button></div>` : '') + projectMarker + compareProjects;
      // CT-01: unit equipment options follow the itemised price (status, warnings, price, then options) on every screen.
      const unitOptions = T.unit?`<details class="build-details unit-options" ${unitOptionsOpen?'open':''}><summary>${this.upgradeSummary(R)}</summary>${this.upgradeHtml(R,R.args)}<p class="note access-side">Yellow edge = door/access side. Rotate to face your aisle or hallway.</p></details>`:'';
      if (R.warn && R.warn.length) status += `<div class="status incomplete"><span class="ic">!</span><span>${esc(R.warn.join('; '))}</span></div>`;
      if (this.tool === 'demolish' && R.operation?.target) {
        const O=R.operation,t=O.target;
        status += `<div class="operation-review"><p><b>Selected exact asset:</b> ${esc(O.name)}</p><p><b>Removal quote:</b> ${money(O.cost)} · cash after ${money(O.cashAfter,true)}</p>${O.effects.length?`<p><b>Consequences:</b> ${esc(O.effects.join(' '))}</p>`:''}${O.prerequisites.length?`<p><b>Required first:</b> ${esc(O.prerequisites.join(' '))}</p>`:''}</div>`;
      }
      if(this.tool==='office'&&R.status==='invalid'&&R.siteStep?.tool)status+=`<button class="btn sm" data-a="goTool" data-v="${R.siteStep.tool}">${R.siteStep.btn}</button>`;
      // Hard cash requirement (what the simulation enforces), kept separate from advisory reserve guidance.
      if (R.status !== 'invalid' && R.cost && !this.sim.unlimited() && this.sim.s.cash < R.cost) status += `<div class="status invalid shortfall"><span class="ic">$</span><span>Not enough cash: needs ${money(Math.ceil(R.cost - this.sim.s.cash))} more (${money(Math.floor(this.sim.s.cash))} available, ${money(R.cost)} required).</span></div>`;
      status += '<!--ct01-price-->' + unitOptions; // CT-01: the itemised quote follows the placement status and any cash shortfall
      if (R.status !== 'invalid' && !this.sim.s.creative && R.cost) {
        if(this.sim.financialPosition({spend:R.cost,extraDaily:this.sim.planDailyCost(R)}).available<0){
          status += '<button class="btn sm" data-a="fundingReview">Review funding · optional</button>';
          if(sandboxReserveQuote(this.sim,R.args))status += '<button class="btn sm" data-a="sandboxReserveStart">Fast-forward to reserve</button><p class="note">Runs normal time for up to 7 game days, then pauses. Owner decisions stop the wait. Stop or Pause ends it. Return to this placement and Confirm separately to buy.</p>';
        }
        const inv = this.sim.investment(R);
        const property = this.g.company?.props?.[this.g.company.active]?.name;
        if (property && inv?.evidence?.scope === 'selected' && !this.sim.s.tut?.on && !this.sim.s.lesson) {
          const { matchingLosses, period } = inv.evidence;
          demandSummary = `<p class="note placement-demand"><b>${esc(property)}</b> · ${matchingLosses} matching unmet request${matchingLosses === 1 ? '' : 's'} · ${esc(periodText(period))}</p>`;
        }
        if (inv) status += `<details class="build-details"><summary>Payback &amp; build terms</summary><div class="refund-note">${esc(paybackText(inv))}${paybackEvidenceNote(inv) ? ' ' + esc(paybackEvidenceNote(inv)) : ''} Selected construction only; add required infrastructure and staffing. Lease-up, future repairs and missed payments can extend payback.</div><p class="note">Undo within 30 min is a full refund; cancelling later refunds 60% of the unbuilt share.</p></details>`;
      }
      if (R.status !== 'invalid' && R.dur && !this.sim.instantOn() && (this.sim.s.creative || !R.cost)) status += `<div class="refund-note">Undo within 30 min is a full refund; cancelling later refunds 60% of the unbuilt share.</div>`;
    }
    const isUnit = T.unit; const isInterior = isUnit && T.access === 'interior';
    // One daily figure: the header shows the same complete planDailyCost as the added-cost line.
    const daily = this.sim.planDailyCost(R);
    const costTxt = designing ? 'Free<small>Instant in design mode</small>' : R && this.sim.s.creative ? `Free<small>Creative mode: Confirm charges nothing</small>` : R ? `${money(R.cost)}<small>${this.priceFormula(R) || (R.count ? R.count + (isUnit ? ' unit' + (R.count > 1 ? 's' : '') : T.shape === 'tap' ? '' : ' cells') : '')}${R.dur ? ' · ~' + Math.max(1, Math.round(R.dur / 60)) + 'h build' : ''}${daily ? ' · running +' + money(daily, true) + '/day' : ''}</small>` : '&nbsp;';
    // Keep the same financial calculation beside Confirm, outside optional review details.
    const P = this.sim.financialPosition({ spend: R.cost, extraDaily: daily });
    const authorization = this.isLiving() ? '<p class="note build-authorization">Draft only. No construction is ordered or charged.</p>' : !designing && T.unit && this.sim.autoOpenEnabled() ? '<p class="note build-authorization">Confirm authorizes construction. Units open automatically when ready. Opening the property remains your decision.</p>' : '';
    // PX-02A: explain the Interior Climate toggle where it is set. A guided step that builds climate units cannot be
    // confirmed with Climate off (the tutorial would otherwise wait forever for climate units that were never ordered).
    const climateNeeded = isInterior && this.climateGuideBlocks();
    const climateNote = !isInterior ? '' : climateNeeded
      ? `<p class="note climate-note warn"><b>Turn Climate on first.</b> This step builds climate units: tap <b>Climate off</b> so it reads <b>Climate on</b>, then Confirm.</p>`
      : `<p class="note climate-note">${this.climate ? '<b>Climate on:</b> climate-controlled units. They rent at a premium and need HVAC capacity serving the building.' : '<b>Climate off:</b> standard units. Tap <b>Climate off</b> to build climate-controlled units instead (premium rent; need HVAC capacity).'}</p>`;
    const priceTable = this.tool === 'demolish' ? '' : this.priceHtml(R, { designing, daily, isUnit });
    // CT-01 short screens: only what decides Confirm stays pinned beside it (a blocking climate step and the cash lines);
    // the climate explanation, matching-demand line and authorization sentence follow the itemised price in the
    // scrolling review body, so the placement status and the payable total stay in view on a 375 x 667 phone.
    if(this.rowLane?.sim===this.sim&&R.status==='valid'&&R.surveyFront?.length){
      const request=this.rowLane.request, active=request&&this.sim.s.cr01?.pending?.id===request.id&&R.creates.filter(u=>u.type==='unit').every(u=>u.size===this.sim.s.cr01.pending.prospect.size&&u.env==='std');
      demandSummary+=`<p class="note placement-demand">Doors face the aisle. Highlighted apron is existing or ordered pavement, not an extra purchase.${active?' Planned capacity for '+esc(request.name)+'’s inquiry, not a reservation.':''}</p>`;
    }
    const pinnedClimate = climateNeeded ? climateNote : '', bodyNotes = (climateNeeded ? '' : climateNote) + demandSummary + authorization;
    const commitment = this.isLiving() ? '' : `<div class="review-commitment">${pinnedClimate}${!this.sim.s.creative && R.cost ? `<p class="note spending">Cash after ${this.tool==='demolish'?'removal':'build'}: <b>${money(P.cash)}</b><span class="spend-more"><span class="fin-sub">Bills owed ${money(P.committed)} · reserve ${money(P.reserve)} · added costs ${money(daily, true)}/day when operating</span><span class="fin-k">Available after bills &amp; reserve</span><b class="fin-v ${P.available < 0 ? 'neg' : ''}">${money(P.available)}</b></span></p>` : ''}</div>`;
    const wasOpen = !!box.firstChild;
    const canPeek = isUnit || !!this.planArgs?.trace;
    const peek = canPeek && !!this.placementPeek;
    const peekState = R.status === 'invalid' ? 'Needs changes' : (R.warn?.length ? 'Review warning' : 'Preview only');
    if (peek) {
      box.innerHTML = `<div class="actionbar unit-review peek-review${wasOpen ? '' : ' enter'}"><div class="top"><div class="nm">${toolName}<small>${peekState} · show review to confirm</small></div><button class="btn sm peek-toggle" data-a="placementPeek">Show review</button><button class="x" data-a="cancelTool" aria-label="Stop building">${I.x}</button></div></div>`;
      return;
    }
    const reco = !!this.recoCompact;
    // CT-01: the payable total sits on the control that charges it (the same native total as the header and price table).
    const confirmLabel = this.isLiving() ? 'Add to draft' : R && R.cost > 0 && !designing && !this.sim.s.creative && this.tool !== 'demolish' ? `Confirm · ${money(R.cost)}` : 'Confirm';
    box.innerHTML = `<div class="actionbar${secureControls?' fo-action':''}${isUnit?' unit-review':''}${reco?' reco-review':''}${wasOpen ? '' : ' enter'}"><div class="top"><div class="nm">${toolName}<small>${T.desc}</small><div class="cost">${costTxt}</div></div>${canPeek?'<button class="btn sm peek-toggle" data-a="placementPeek">Peek</button>':''}<button class="x" data-a="cancelTool" aria-label="Stop building">${I.x}</button></div><div class="review-body">${status.includes('<!--ct01-price-->') ? status.replace('<!--ct01-price-->', secureControls + priceTable) : secureControls + status}${this.tool==='office' ? '<p class="note access-side">Yellow edge = door/access side. Rotate to face your aisle or hallway.</p>' : ''}${this.sim.s.tut?.on && curBeat(this.sim)?.id==='expand' && R.status!=='valid' ? '<p class="note">Confirm unlocks when the doors face a connected aisle. Try Rotate or move the row beside the aisle.</p>' : ''}${bodyNotes}</div>
      ${commitment}<div class="bot">
      ${secureControls?'<button class="btn" data-a="secureReviewBack">Back</button>':''}
      ${this.rotationHtml()}
      ${this.canRush() && T.cat !== 'site' && this.tool !== 'demolish' ? `<button class="btn sm ${this.rush ? 'pri' : ''}" data-a="rush" title="Rush contractors: +25% cost, twice as fast">Rush ${this.rush ? 'on' : 'off'}</button>` : ''}
      ${this.sim.s.secure && T.access==='drive' && ['5x10','10x20'].includes(T.size) ? `<button class="btn sm ${this.wideFace ? 'pri' : ''}" data-a="wideFace">${this.wideFace ? 'Long-side door' : 'Short-side door'}</button>` : ''}
      ${isInterior ? `<button class="btn sm ${this.climate ? 'pri' : ''}" data-a="climate">Climate ${this.climate ? 'on' : 'off'}</button>` : ''}
      ${this.tool==='demolish'?'<button class="btn" data-a="cancelTool">Cancel review</button>':''}
      ${reco?'<button class="btn sm reco-details" data-a="recoDetails">Details</button>':''}
      <button class="btn pri" data-a="confirm" ${!R || R.status === 'invalid' || (!this.isLiving() && R.cost && !this.sim.unlimited() && this.sim.s.cash < R.cost) || (this.sim.s.tut && this.sim.s.tut.on && (curBeat(this.sim) || {}).id === 'expand' && R.status !== 'valid') || climateNeeded ? 'disabled' : ''}>${confirmLabel}</button></div></div>`;
  }

  // Explicit framing helper; ordinary review/layout updates preserve the player's camera.
  schedulePlacementFrame(force = false) {
    if (typeof requestAnimationFrame !== 'function' || !this.root?.querySelector ||
        !this.tool || !this.plan || this.buildPlacing || this.title) return;
    // A modal postpones the request; it must not consume this placement's key.
    if (this.modalOpen()) { this.placementFrameKey = null; return; }
    const key = JSON.stringify([this.tool, this.plan.args]);
    if (!force && key === this.placementFrameKey) return;
    this.placementFrameKey = key;
    if (this.placementFramePending) return;
    this.placementFramePending = true;
    requestAnimationFrame(() => {
      this.placementFramePending = false;
      if (!this.tool || !this.plan || this.buildPlacing || this.title || this.modalOpen()) {
        this.placementFrameKey = null;
        return;
      }
      if (this.pointerBusy) { this.placementFrameKey = null; return; }
      // Keep an unsuccessful bounded attempt distinct from a successful fit.
      // Do not repeatedly fight the camera if its existing limits prevent a fit.
      this.placementFrameFits = this.framePlacementReview();
    });
  }
  framePlacementReview(minPx = 0) {
    if (!this.rend?.project || !this.rend?.pan || !this.rend?.zoomBy) return false;
    const args = this.plan?.args;
    if (!args?.a || !args?.b) return false;
    const shapes = [...(this.plan.units || []), ...(this.plan.creates || []).filter(c => c.w && c.h)];
    // Frame the access cells as well as the structure, so the highlighted side stays visible.
    for(const u of this.plan.units || []) if(u.dir) {
      shapes.push({x:u.dir[0]>0?u.x+u.w:u.dir[0]<0?u.x-1:u.x,
        y:u.dir[1]>0?u.y+u.h:u.dir[1]<0?u.y-1:u.y,
        w:u.dir[0]?1:u.w,h:u.dir[1]?1:u.h,f:u.f});
    }
    for(const c of this.plan.creates || []) if(c.type==='office'&&c.door)shapes.push({...c.door,w:1,h:1,f:0});
    if (!shapes.length) shapes.push({ x: Math.min(args.a.x,args.b.x), y: Math.min(args.a.y,args.b.y),
      w: Math.abs(args.a.x-args.b.x)+1, h: Math.abs(args.a.y-args.b.y)+1, f: args.f || 0 });
    const points = shapes.flatMap(s => [s.x,s.x+s.w].flatMap(x => [s.y,s.y+s.h].flatMap(y =>
      [s.f || 0,(s.f || 0)+(s.floors || 1)].map(f => [x,y,f*FLOOR_H]))));
    const r = this.safeRect(), margin = 12;
    if (r.right-r.left <= margin*2 || r.bottom-r.top <= margin*2) return false;
    const bounds = () => { const p=points.map(([x,y,z])=>this.rend.project(x,y,z));
      return { left:Math.min(...p.map(p=>p.x)),right:Math.max(...p.map(p=>p.x)),
        top:Math.min(...p.map(p=>p.y)),bottom:Math.max(...p.map(p=>p.y)) }; };
    let b=bounds();
    const scale=Math.min((r.right-r.left-margin*2)/Math.max(1,b.right-b.left),
      (r.bottom-r.top-margin*2)/Math.max(1,b.bottom-b.top));
    if(scale<1) { this.rend.zoomBy(scale*.97); b=bounds(); }
    const dx=b.left<r.left+margin ? r.left+margin-b.left : b.right>r.right-margin ? r.right-margin-b.right : 0;
    const dy=b.top<r.top+margin ? r.top+margin-b.top : b.bottom>r.bottom-margin ? r.bottom-margin-b.bottom : 0;
    if(dx||dy) this.rend.pan(dx,dy);
    if(minPx) { // recommendation previews: a single small unit is zoomed in until it reads as a building, never past the fit
      const own=[...(this.plan.units || []), ...(this.plan.creates || []).filter(c => c.w && c.h)];
      const op=own.flatMap(s => [s.x,s.x+s.w].flatMap(x => [s.y,s.y+s.h].flatMap(y =>
        [s.f || 0,(s.f || 0)+(s.floors || 1)].map(f => this.rend.project(x,y,f*FLOOR_H)))));
      if(op.length) {
        const short=Math.min(Math.max(...op.map(p=>p.x))-Math.min(...op.map(p=>p.x)),Math.max(...op.map(p=>p.y))-Math.min(...op.map(p=>p.y)));
        b=bounds();
        const room=Math.min((r.right-r.left-margin*2)/Math.max(1,b.right-b.left),(r.bottom-r.top-margin*2)/Math.max(1,b.bottom-b.top));
        const k=Math.min(minPx/Math.max(1,short),room*.97);
        if(k>1.02) { this.rend.zoomBy(k); b=bounds(); this.rend.pan((r.left+r.right)/2-(b.left+b.right)/2,(r.top+r.bottom)/2-(b.top+b.bottom)/2); }
      }
    }
    b=bounds(); // zoom and pan both have limits; requested movement is not proof of fit.
    return Number.isFinite(b.left+b.right+b.top+b.bottom) &&
      b.left>=r.left+margin-.01 && b.right<=r.right-margin+.01 &&
      b.top>=r.top+margin-.01 && b.bottom<=r.bottom-margin+.01;
  }
  // Recommendation previews only (Growth opportunity, yard opportunity, first gate, two-floor lesson): fit the suggested
  // build into the map area the review leaves uncovered, now and once more after the panels settle, unless the player
  // has moved the camera in between. Ordinary placement and the player's own camera are never reframed.
  frameRecommendation(outline = false) {
    this.recoKey = this.recoPlanKey(); // the recommended spot stays captioned until the player moves or cancels it
    if (typeof innerWidth === 'undefined' || typeof this.$ !== 'function' || !this.$('tabs')?.getBoundingClientRect || !this.rend?.project) return false; // headless
    const R = this.rend, fit = () => outline ? this.frameOutline() : this.framePlacementReview(RECO_MIN_PX);
    const cam = () => JSON.stringify([R.center?.x, R.center?.z, R.zoom, R.rot, R.view]), key = () => JSON.stringify([this.tool, this.plan?.args]);
    if (this.pointerBusy) return false;
    fit();
    const seenCam = cam(), seenKey = key();
    clearTimeout(this.recoFrameTimer);
    this.recoFrameTimer = setTimeout(() => {
      this.recoFrameTimer = null;
      if (this.pointerBusy || this.title || this.modalOpen() || !this.tool || !this.plan || this.buildPlacing || key() !== seenKey || cam() !== seenCam) return;
      fit();
    }, 260); // after the review's 0.2 s entry animation and the lesson card's collapse
    return true;
  }
  recoPlanKey() { const a=this.plan?.args; return this.tool && a?.a && a?.b ? JSON.stringify([this.tool,a.a,a.b,a.f||0]) : null; }
  recoActive() { return !!this.recoKey && !this.buildPlacing && this.recoKey === this.recoPlanKey(); }
  planIsSuggestion() { const s=this.currentBlueprintPlan(), a=this.plan?.args; if(!s||!a?.a||!a?.b||s.tool!==this.tool||(s.f||0)!==(a.f||0)) return false;
    if(Number.isInteger(s.rotation)&&a.rotation!==s.rotation)return false;
    const n=(p,q)=>[Math.min(p.x,q.x),Math.min(p.y,q.y),Math.max(p.x,q.x),Math.max(p.y,q.y)].join(); return n(s.a,s.b)===n(a.a,a.b); }
  syncControlLayout() {
    if (!this.root?.style || typeof innerWidth === 'undefined') return;
    let bottom=0;
    for(const el of this.root.querySelectorAll('.hud, #speed, .viewctl, .viewextra')) {
      const r=el.getBoundingClientRect(); if(r.width&&r.height) bottom=Math.max(bottom,r.bottom);
    }
    const value=Math.ceil(bottom+8)+'px';
    if(this.root.style.getPropertyValue('--controls-bottom')!==value) this.root.style.setProperty('--controls-bottom',value);
    const card=this.root.querySelector('#tut > .tut');
    const cr=card?.getBoundingClientRect();
    const reviewTop=Math.ceil(cr?.width && cr.height && cr.top < innerHeight/2 ? Math.max(bottom+8,cr.bottom+8) : bottom+8)+'px';
    if(this.root.style.getPropertyValue('--review-top')!==reviewTop) {
      this.root.style.setProperty('--review-top',reviewTop);
    }
  }

  // ------------------------------------------------------------ INSPECTOR
  condBar(c) { const cl = c < 0.2 ? 'r' : c < 0.45 ? 'a' : ''; return `<div class="row"><div class="bar"><i class="${cl}" style="width:${Math.round(c * 100)}%"></i></div><span class="pill ${c < 0.2 ? 'r' : c < 0.45 ? 'a' : 'g'}">${c < 0.2 ? 'Failed' : c < 0.45 ? 'Needs repair' : 'Good'} · ${pct(c)}</span></div>`; }
  delegationHtml(t, obj = null) {
    if (this.sim.s.tut?.on && !this.sim.s.tut.done) return '';
    const d = this.sim.taskDelegation(t); if (!d || d.status === 'assigned') return '';
    const name = ROLES[d.role].name;
    const action = obj != null ? { type: 'delegateTaskFor', obj } : { type: 'delegateTask', task: t.id };
    return `<p class="note">${esc(d.message)}</p>` + (d.status === 'available'
      ? this.cmdBtn(`Delegate to ${name}`, action, 'pri')
      : d.status === 'missing' ? `<button class="btn pri" data-a="staffHelp" data-v="${d.role}">Review ${name} hire · ${money(ROLES[d.role].wage, true)}/day</button>` : '');
  }
  jobWait(t, available = null) {
    if (t.vendor) { const h = Math.max(0, Math.ceil((t.vendor - this.sim.s.t) / 60)); return h ? `Vendor booked: response time ~${h}h; the repair is completed on arrival (no staff work hours).` : 'Vendor arriving now; the repair completes on arrival.'; }
    const st = this.sim.s.staff.find(x => x.id === t.assigned);
    if (!st) return 'Assigned worker is unavailable; review staffing.';
    if (t.unreachable != null) return 'Access blocked; fix the aisles and hallways.';
    if (!t.queued) return t.prog ? 'Work in progress; assignment stays with this worker.' : 'Travelling to the job; assignment stays with this worker.';
    if (st.role !== 'owner' && !this.sim.onShift()) return 'Queued for the next 7 AM staff shift.';
    const booked = t.workBooked === st.id && t.workBookedDay === this.sim.day;
    const left = available ?? this.sim.workRemaining(st);
    if (!booked && left < this.sim.taskHours(t)) return 'Queued; insufficient capacity today. Waiting for the daily reset.';
    return `Queued behind this worker’s current jobs; ${fmtHours(left)} available today${t.ownerOverride ? ' · explicit Owner choice' : ''}.`;
  }
  officeCoverageHtml() {
    const sim = this.sim, s = sim.s;
    if (!s.open || (s.tut?.on && !s.tut.done)) return '';
    const servers = sim.officeServerAgents();
    const clerk = s.staff.some(st => st.role === 'clerk');
    const serving = s.officeQ.filter(id => s.agents.some(a => a.id === id && a.serveT > 0)).length;
    const queue = `${Math.max(0, s.officeQ.length - serving)} waiting · ${serving} being served`;
    const message = servers.length ? `Office covered by ${servers.map(a => ROLES[a.role].name).join(' + ')} · ${queue}.` : `Office uncovered · ${queue}. ${clerk ? 'Clerk coverage is 8 AM–6 PM.' : 'The Owner is away or lacks office capacity.'}`;
    return `<p class="note"><b>${esc(message)}</b>${clerk ? ' Clerk coverage is 8 AM–6 PM.' : ' A Clerk covers 8 AM–6 PM for ' + money(ROLES.clerk.wage) + '/day.'}</p>` + (clerk ? '' : '<button class="btn sm" data-a="staffHelp" data-v="clerk">Review office coverage</button>');
  }
  officePanelHtml() {
    const sim = this.sim, s = sim.s, p = officePanelState(sim), sup = suppliesSummary(sim);
    p.decisions = p.decisions.filter((c) => !sim.reviewHeld(c)); // held owner reviews wait for the lesson/tutorial to end
    const jump = (label, tab, section) => `<button class="btn sm" data-a="officeSection" data-v="${tab}" data-section="${section}">${label}</button>`;
    const first = p.decisions[0];
    const reason = first?.sev === 'critical' ? 'Critical' : first?.ownerReview === 'failed' ? 'Staff response failed' :
      first?.ownerReview === 'coverage' ? 'Staff coverage ended' : first?.ownerReview === 'owner' ? 'You took over' : p.manual ? 'Manual review' : 'Owner decision';
    const pending = first ? `${reason} · ${first.who || 'Tenant'}: ${first.text}` : 'No decisions waiting for you.';
    const requestWait = p.delegatedRequests.filter(r => r.waiting).length;
    const blocked = p.delegatedJobs.filter(t => t.unreachable != null && !t.vendor).length;
    const queued = p.delegatedJobs.filter(t => t.queued && t.unreachable == null && !t.vendor).length;
    const vendor = p.delegatedJobs.filter(t => t.vendor).length;
    const blocker = p.delegatedJobs.find(t => t.unreachable != null || t.queued || t.vendor);
    const worker = blocker && s.staff.find(st => st.id === blocker.assigned);
    const workerLeft = worker ? Math.max(0, (ROLES[worker.role]?.workHours || 0) - (worker.workDay === sim.day ? worker.workUsed || 0 : 0)) : 0;
    const ownerDoing = !p.owner ? 'No Owner available' : !p.ownerAgent ? 'Owner needs an office' : p.ownerTask ? p.ownerTask.label :
      p.ownerAgent.st === 'office' ? 'At the office' : p.ownerAgent.st === 'home' ? 'Returning to office' : 'Between jobs';
    const authorityAlert = p.manager ? '<p class="office-authority-alert"><b>Manager authority active:</b> automatic new-tenant rent changes, vendor/cart spending and lien notices. Manual request review does not stop these.</p>' : '';
    return `${authorityAlert}<div class="office-rows">
      <section class="office-row" aria-label="Counter coverage"><b>Counter · ${esc(p.counter)}</b><small>8 AM–6 PM · ${p.waiting} waiting · ${p.serving} being served</small><button class="btn sm" data-a="staffHelp" data-v="clerk">Review coverage</button></section>
      ${shopRowHtml(sim, sup, money)}
      <section class="office-row" aria-label="Owner capacity"><b>Owner · ${fmtHours(p.remaining)} of ${p.capacity}h available today</b><small>Office charged ${fmtHours(p.officeCharged)} · Property charged/reserved ${fmtHours(p.propertyCharged)}</small><small>Admin charged ${fmtHours(p.adminCharged)}${p.afterHours > 0 ? ` · After hours ${fmtHours(p.afterHours)}` : ''}</small><small>${esc(ownerDoing)} · ${p.ownerQueued} queued · ${p.completedJobs} property jobs recorded complete today</small><div class="row wrap">${jump('Work queue', 'operate', 'Work queue')}<button class="btn sm" data-a="policy" data-v="ownerChores" aria-pressed="${!!s.policies.ownerChores}">Owner chores: ${s.policies.ownerChores ? 'On' : 'Off'}</button></div></section>
      <section class="office-row" aria-label="Owner decisions"><b>Your decisions · ${p.decisions.length}</b><small class="office-preview">${esc(pending)}</small><button class="btn sm" data-a="requests" ${p.decisions.length ? '' : 'disabled'}>Review decisions</button></section>
      <section class="office-row" aria-label="Delegated work"><b>Delegated · ${p.delegatedRequests.length} requests · ${p.delegatedJobs.length} property jobs</b><small>Requests: ${p.delegatedRequests.length - requestWait} handling · ${requestWait} waiting for hours/staff. Jobs: ${p.delegatedJobs.length - queued - vendor - blocked} active · ${queued} queued · ${vendor} vendor booked${blocked ? ` · ${blocked} access blocked` : ''}.</small>${blocker ? `<small>${esc(blocker.label)}: ${esc(this.jobWait(blocker, workerLeft))}</small>` : ''}<div class="row wrap"><button class="btn sm" data-a="requests" data-v="settings">Requests &amp; responses</button>${jump('Work queue', 'operate', 'Work queue')}</div></section>
    </div>
    <details class="office-authority" data-yard-detail="office-authority"><summary>Staff &amp; authority · ${money(p.payroll, true)}/day payroll</summary>
      <p>Capacity is charged or reserved when work is assigned; it is not elapsed labor or completed work. The completed count records finished property jobs only; office service and travel are excluded.</p>
      <p><b>Clerk ${money(ROLES.clerk.wage, true)}/day:</b> counter coverage 8 AM–6 PM, first before the Owner, plus eligible requests. Each customer served by the Owner charges the ${OFFICE_SERVE_MIN} minutes of service. <b>Porter ${money(ROLES.porter.wage, true)}/day:</b> unit preparation, cleaning and permitted cart recovery. <b>Tech ${money(ROLES.tech.wage, true)}/day:</b> repairs and enabled preventive maintenance. Owner, Porter and Tech each have 8 daily capacity hours.</p>
      <p><b>Manager ${money(ROLES.manager.wage, true)}/day:</b> does not serve the counter. Books qualifying delayed/urgent vendors ($250 simple / $650 complex), and buys $${CART_COST} carts for qualifying empty corrals (at most one per corral per game day). Finished eligible units open automatically for every player. Vendor/cart purchases check available cash after bills and recommended reserve; there is no separate approval or daily spending budget.</p>
      <p>Every 30 game days, the Manager adjusts eligible new-tenant rents at high/low occupancy, approximately +3% / −3% with rounding and market bounds. Existing lease rents are not raised by this automation. Retention is <b>${s.policies.retention ? 'On' : 'Off'}</b>: eligible staff may offer 10% off to price-driven move-outs; acceptance changes that tenant’s lease rent.</p>
      <p>Request mode: <b>${p.manual ? 'Owner reviews every request' : 'Staff handle eligible requests'}</b>. Critical requests and explicit Owner takeovers stay with you. Manual review controls requests only; it does not turn off Manager pricing, purchases or lien notices. Those Manager powers have no separate switches.</p>
      <p>Automatic lien notices: <b>${s.policies.autoNotice ? 'On' : 'Off'}</b>; a Manager sends them anyway. An unresolved lien-eligible account also advances to notice after 14 days. Late fee: <b>${money(s.policies.lateFee || 0)}</b>, once after 5 days late; 15-day overlock: <b>${s.policies.overlock ? 'On' : 'Off'}</b>. Resolution: <b>${s.policies.resolution === 'auction' ? 'Auction' : 'Clean-out/donation'}</b>. Scheduled resolution can charge $80 haul-away for a junk auction lot or $120 for clean-out/donation, without another approval. Payroll accrues at 7 AM; operating bills settle weekly and scheduled debt payments debit automatically.</p>
      ${p.lastAction ? `<p><b>Latest logged action · Day ${dayOf(p.lastAction.t)} ${fmtTime(p.lastAction.t)}:</b> ${esc(p.lastAction.msg)}</p>` : '<p>No staff actions logged yet.</p>'}
      <div class="row wrap">${jump('Staff', 'operate', 'Staff')}${jump('Policies', 'operate', 'Policies')}${jump('New-tenant rents', 'business', 'New-tenant rents')}${jump('Collections', 'business', 'Collections')}${p.manager || p.lastAction ? jump('Manager log', 'operate', 'Manager log') : ''}</div>
    </details>`;
  }
  // The one elevator responsible for a unit's elevator-outage or no-power block; null when none or more than one could be.
  blockingElevator(u) {
    const sim = this.sim, D = sim.D, f = u.f || 0;
    if (!u.blocked || u.accessHold != null || f < 1 || !(u.missing || []).some((m) => m === 'Elevator is out of service' || m === 'Elevator has no power')) return null;
    const sh = D.shellAt[sim.idx(u.x, u.y)];
    const els = sim.objs('elevator').filter((e) => e.cstate === 'operating' && D.shellAt[sim.idx(e.x, e.y)] === sh && served(sim, e).includes(f));
    const down = els.filter((e) => !sim.works(e));
    return down.length === 1 && down.length === els.length ? down[0] : null;
  }
  taskActions(o) {
    const s = this.sim.s; const t = s.tasks.find((x) => x.obj === o.id);
    const ownerCan = t ? this.sim.roleCan('owner', t) : !(o.type === 'elevator' || o.type === 'hvac');
    const owner = s.staff.find((x) => x.role === 'owner'), hrs = t ? this.sim.taskHours(t) : 0, ownerLeft = owner ? this.sim.workRemaining(owner) : 0;
    const delegate = t && !t.assigned ? this.sim.staffForTask(t) : null;
    const delegateSt = delegate && delegate.st;
    let h = '';
    if (t) {
      h += this.delegationHtml(t);
      const who = t.assigned === 'vendor' ? 'Vendor booked' : t.assigned ? (s.staff.find((x) => x.id === t.assigned) || {}).name || 'Assigned' : 'Waiting in queue';
      h += `<div class="item"><div class="grow"><b>${esc(t.label)}</b><small>${who}${t.prog ? ' · ' + pct(t.prog) : ''} · ${hrs}h on-site work (walking time extra)${t.type === 'repair' && !t.vendor ? ' · Vendor ' + money(t.need === 'repair_complex' ? 650 : 250) + ' cash now' : ''}</small>${t.assigned ? `<p class="note">${esc(this.jobWait(t))}</p>` : ''}</div></div><div class="row wrap" style="margin-top:6px">`;
      if (!t.assigned && delegateSt && this.sim.taskDelegation(t)?.status !== 'available') h += `<button class="btn pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerTask', task: t.id })}'>Queue ${ROLES[delegateSt.role].name} · ${hrs}h</button>`;
      if (!t.assigned && ownerCan) h += `<button class="btn" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerTask', task: t.id, forceOwner: true })}' ${hrs > ownerLeft ? 'disabled' : ''}>${t.type === 'repair' && this.sim.pressureOn() ? `Owner: quick fix · ${hrs}h` : `Send Owner · ${hrs}h`}</button>${hrs > ownerLeft ? `<p class="note">Needs ${hrs}h in one day and you have ${fmtHours(ownerLeft)} left today. It opens again at midnight.</p>` : ''}`;
      if (!t.assigned || (t.assigned !== 'vendor' && !ownerCan)) h += `<button class="btn" data-a="cmd" data-cmd='${JSON.stringify({ type: 'callVendor', task: t.id })}'>Call vendor (${money(t.need === 'repair_complex' ? 650 : 250)}) · arrives in ~${(this.sim.s.coTier || 1) >= 2 ? 5 : 10}h</button>`;
      if (t.type === 'repair') h += this.maintButton(t, ''); // MG-HUB-4: the hands-on Maintenance Service
      h += `</div>`;
      if (!t.assigned && ownerCan) h += this.officeCoverageHtml();
      if (t.type === 'repair' && this.sim.pressureOn()) h += `<p class="note">Owner quick fix restores at least 72% condition. A Tech or vendor restores 100%.</p>`;
      if (!t.vendor) h += this.spendingHtml(t.need === 'repair_complex' ? 650 : 250, 0, 'after vendor');
      if (!ownerCan) h += `<p class="note">The Owner can't service this equipment. Hire a Tech or call a vendor.</p>`;
      else if (!t.assigned && hrs > ownerLeft) h += `<p class="note">Owner has ${fmtHours(ownerLeft)} available today; this job needs ${hrs}h. Wait for tomorrow or delegate it.</p>`;
    } else if (o.cond != null && o.cond < 0.8 && ownerCan) {
      if (o.quickFix && this.sim.pressureOn() && o.cond >= 0.45) {
        h += `<p class="note">Temporary Owner repair · ${pct(o.cond)} condition. Another quick fix will not restore full condition. A Tech can restore it fully.</p>`;
        h += this.delegationHtml({ need: 'repair_simple', total: this.sim.repairWork(o), prog: 0 }, o.id);
        h += this.cmdBtn('Vendor: full service ($250)', { type: 'cv', op: 'vendorFor', obj: o.id });
        h += this.spendingHtml(250, 0, 'after vendor');
      } else h += `<button class="btn" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerTaskFor', obj: o.id, forceOwner: true })}'>Owner: service now</button>`;
    }
    return h;
  }
  inspector() {
    if (!this.selectionOnActiveFloor(this.sel)) return '';
    const sim = this.sim, s = sim.s, D = sim.D;
    if (typeof this.sel === 'object' && this.sel && this.sel.kind === 'cart') {
      const c = s.carts.find((x) => x.id === this.sel.id); if (!c) return '';
      const t = s.tasks.find((x) => x.type === 'carts' && x.cart === c.id);
      return this.sheet(c.st === 'damaged' ? 'Damaged cart' : 'Stranded cart', `Floor ${c.f + 1} · left ${Math.round((s.t - (c.since || s.t)) / 60)}h ago`,
        `<p class="note">Carts left away from a corral aren't available to the next customer. Porters recover them automatically when "Porters recover carts" is on.</p>
        ${t ? this.delegationHtml(t) : ''}${t ? `<div class="row wrap">${!t.assigned ? `<button class="btn pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerTask', task: t.id, forceOwner: true })}'>Owner: return it</button>` : `<span class="pill b">${t.assigned === 'vendor' ? 'Vendor' : 'Assigned'}</span>`}</div>` : '<p class="note">A recovery task will be created if it stays out.</p>'}`);
    }
    if (typeof this.sel === 'object' && this.sel && this.sel.kind === 'dirt') {
      const c = this.sel; const d = s.dirt[c.f][c.y * s.W + c.x];
      const t = s.tasks.find((x) => x.type === 'clean' && x.f === c.f && Math.abs(x.x - c.x) + Math.abs(x.y - c.y) < 6);
      return this.sheet('Dirty area', `Dirt ${pct(d)}`, `<p class="note">Customers notice dirty loading areas and hallways (Cleanliness).</p>${t ? this.delegationHtml(t) : ''}<div class="row wrap">${t ? (t.assigned ? `<span class="pill b">Cleaning assigned</span>` : `<button class="btn pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerTask', task: t.id, forceOwner: true })}'>Send Owner to clean</button>`) : `<button class="btn pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerClean', f: c.f, x: c.x, y: c.y, forceOwner: true })}'>Send Owner to clean</button>`}</div>`);
    }
    const o = s.objects[this.sel]; if (!o) { this.sel = null; return ''; }
    const nm = sim.objName(o);
    const area=livingLocal(sim,o);
    const areaHtml=area?.length?'<section class="living-item"><b>'+esc(o.livingArea||area[0].name)+'</b><p class="note">'+area.reduce((n,r)=>n+r.usable,0)+' operating · '+area.reduce((n,r)=>n+r.leased,0)+' leased · '+money(area.reduce((n,r)=>n+r.cost,0))+' committed'+(area.some(r=>r.refund!=null)?' · '+money(area.reduce((n,r)=>n+(r.refund||0),0))+' refunded':'')+'</p>'+area.filter(r=>r.visits?.count).map(r=>'<small>'+r.visits.count+' recorded visits · '+r.visits.failed+' access failures'+(r.visits.last?' · last: '+r.visits.last.walk+' walking effort, '+r.visits.last.cartWait+' cart wait, '+r.visits.last.elevatorWait+' elevator wait':'')+'</small>').join('')+area.filter(r=>r.rent!=null).map(r=>'<small>'+esc(r.label)+' · '+money(r.rent)+' received rent</small>').join('')+sim.s.agents.filter(a=>!a.hidden&&area.some(r=>r.objects.includes(a.unit)||r.objects.includes(sim.s.tasks.find(t=>t.id===a.task)?.obj))).slice(0,4).map(a=>'<button class="btn sm" data-a="livingVisit" data-v="'+a.id+'">Watch '+esc(a.kind==='staff'?'worker':sim.custName(a))+'</button>').join('')+'<button class="btn sm" data-a="livingReturn">Return to plan</button></section>':'';
    if (o.cstate === 'construction') {
      const ord = s.orders.find((q) => q.id === o.order);
      if (!ord) return this.sheet(nm, 'Under construction', '');
      const { undo, refund } = sim.cancelRefund(ord);
      const drive=o.type==='unit'&&o.access==='drive'&&(o.f||0)===0;
      const waiting=ord.waiting||sim.groundPredecessor(ord);
      const phase=DRIVE_BUILD_STAGES[driveBuildStage(ord,waiting)];
      const count=drive?ord.objs.filter(id=>s.objects[id]?.type==='unit').length:0;
      const site=drive?'<p class="note" data-qa="worksite-phase"><b>'+esc(waiting?'Awaiting earlier construction':phase.label)+'</b> · '+count+' unit'+(count===1?'':'s')+' · '+(waiting?'Work has not started on the next stage.':fmtHours(Math.max(0,Math.ceil((1-ord.prog)*ord.dur))/60)+' of construction remaining.')+' No rentals until units open.</p>':'';
      return this.sheet(nm, 'Under construction', `<div class="kv"><span>Order</span><span>${esc(ord.label)}</span><span>Progress</span><span>${waiting ? (sim.groundPredecessor(ord) ? 'Waiting for earlier paving' : 'Waiting for building shell') : pct(ord.prog)}</span><span>Cost</span><span>${money(ord.cost)}</span></div>
        <div class="bar"><i style="width:${Math.round(ord.prog * 100)}%"></i></div>${site}${areaHtml}
        <div class="danger-zone"><h3>Cancel construction</h3><p class="note">${undo ? 'Undo refunds everything within 30 game-minutes of committing.' : 'Cancelling mid-build refunds 60% of the unbuilt share.'} You will be asked to confirm.</p><button class="btn danger" data-qa="cancel-construction" data-a="cmd" data-cmd='${JSON.stringify({ type: 'cancelOrder', id: ord.id })}'>${undo ? 'Undo construction…' : 'Cancel construction…'} (refund ${money(refund)})</button></div>`);
    }
    const html = this.objSheet(o, nm).replace('<div class="body">', '<div class="body">' + areaHtml + this.diagnosticHtml(o.id));
    if (!o.unpowered) return html;
    const P = D.power; const warnBox = `<div class="status invalid" style="margin-bottom:10px"><span class="ic">!</span><span>No power - demand ${P ? P.demand.toFixed(1) + ' kW exceeds ' + P.cap + ' kW' : 'exceeds'} service. Add an Electrical Service Upgrade or remove other loads.</span></div>`;
    return html.replace('<div class="body">', '<div class="body">' + warnBox);
  }
  objSheet(o, nm) {
    const sim = this.sim, s = sim.s, D = sim.D;
    switch (o.type) {
      case 'stairs': return this.sheet('Stairwell', o.servedFloors?.length ? `Floors 1–${o.servedFloors.length}` : 'Floors 1–2', `<p class="note">People walk between floors here. Carts cannot use stairs, so upper-floor units still need a working elevator to rent. During an elevator outage, tenants without carts take the stairs.</p>`);
      case 'power': { const P = D.power; return this.sheet('Electrical Service', `+${TOOLS.power.kw} kW`, `<div class="kv"><span>Property capacity</span><span>${P.cap} kW</span><span>Demand</span><span>${P.demand.toFixed(1)} kW</span><span>Shut off</span><span>${P.shed.length}</span></div><p class="note">Utility capacity is shared by the whole property.</p>`); }
      case 'water': { const sh = s.objects[o.serves]; const n = sim.objs('restroom').concat(sim.objs('fountain')).filter((r) => D.shellAt[r.y * s.W + r.x] === o.serves).length; return this.sheet('Water Service', sh ? 'Serves adjacent building' : '', `<div class="kv"><span>Fixtures served</span><span>${n}</span></div><p class="note">Restrooms and fountains in this building run on this hookup.</p>`); }
      case 'restroom': {
        const ok = sim.amenityWorks(o), dirt = o.dirt || 0;
        return this.sheet('Restroom', ok ? (dirt > 0.6 ? 'Needs cleaning' : 'Open') : 'Closed', `<div class="kv"><span>Status</span><span>${ok ? 'Open' : !sim.hasWater(D.shellAt[o.y * s.W + o.x]) ? 'No water service' : 'No power'}</span><span>Cleanliness</span><span>${pct(1 - dirt)}</span><span>Uses</span><span>${o.uses || 0}</span><span>Comfort score</span><span>${pct(s.exp.comfort)}</span></div>
          ${dirt > 0.3 ? `<div class="row" style="margin-top:10px"><button class="btn pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerRoom', obj: o.id, forceOwner: true })}'>Owner: clean now</button></div>` : ''}
          <p class="note">Long visits (move-ins, move-outs, big loads) use it most. Porters clean it once it gets dirty; a dirty restroom hurts comfort.</p>`);
      }
      case 'fountain': return this.sheet('Water Fountain', sim.amenityWorks(o) ? 'Working' : 'Not working', `${this.condBar(o.cond)}${this.taskActions(o)}<p class="note">${sim.hasWater(D.shellAt[o.y * s.W + o.x]) ? 'A small comfort boost for tenants in this building.' : 'This building needs a Water Service hookup.'}</p>`);
      case 'unit': {
        const L = o.lease && s.leases[o.lease], tn = L && s.tenants[L.tenant];
        const state = o.cstate === 'built' ? '<span class="pill a">Built · not ready</span>' : o.cstate === 'ready' ? '<span class="pill b">Opening automatically</span>' :
          o.commercial === 'occupied' ? (L && L.status !== 'current' ? this.stagePill(L) + (o.overlock ? '<span class="pill r">Locked for unpaid rent</span>' : '') : '<span class="pill g">Occupied</span>') + (lockedOut(s, o.id) ? '<span class="pill a">Tenant locked out · lost key</span>' : '') + (doorJam(o) ? '<span class="pill r">Roll-up door jammed</span>' : '') : o.commercial === 'ready' ? (o.blocked ? `<span class="pill a">${o.accessHold != null ? 'Vacant · temporarily closed' : 'Vacant · no customer access'}</span>` : '<span class="pill g">Rent-ready</span>') : o.commercial === 'reserved' ? '<span class="pill b">Reserved · move-in pending</span>' : o.commercial === 'unready' ? '<span class="pill a">Needs preparation</span>' : '<span class="pill">—</span>';
        const ask = sim.askFor(o);
        let h = `<div class="row wrap">${state}<span class="pill">${o.access === 'drive' ? 'Drive-up' : 'Interior'}</span>${o.env === 'climate' ? '<span class="pill b">Climate</span>' : ''}${o.access === 'drive' ? '' : `<span class="pill">${floorName(o.f)}</span>`}${o.renovated && o.livingFinish ? `<span class="pill g">${esc(LIVING_FINISHES[o.livingFinish] || o.livingFinish)} finish</span>` : ''}</div>`;
        if (doorState(o)) h += `<p class="note">Roll-up door: ${doorJam(o) ? 'jammed since Day ' + doorJam(o).day + ' (the tenant can’t get in)' : pct(doorState(o).c) + ' condition' + (doorState(o).quickFix ? ' · temporary Owner fix' : '')}. Doors wear with every opening; worn doors jam more often.</p>${doorJam(o) ? this.taskActions(o) : ''}`; // MG-HUB-4
        h += `<div class="kv"><span>Size</span><span>${o.size} (${SIZES[o.size].sqft} sq ft)</span><span>New-tenant rent</span><span>${money(ask)}/mo</span><span>Market rent</span><span>${money(Math.round(sim.marketRent(o)))}/mo</span>${o.renovated && o.livingFinish ? `<span>Refurbishment</span><span>${esc(LIVING_FINISHES[o.livingFinish] || o.livingFinish)} finish (+${RENOVATION_RENT_PCT}% rent &amp; value)</span><span>Condition</span><span>${pct(o.cond ?? 1)}</span>` : (o.cond != null && o.cond < 0.995 ? `<span>Condition</span><span>${pct(o.cond)}</span>` : '')}`;
        if(o.access==='interior'&&o.cstate==='operating'&&!o.blocked&&D.courtUnits?.has(o.id))
          h+=`<span>Covered loading</span><span>${s.weather==='rain'?'Wet-day leasing advantage':'Within four extra steps'}</span>`;
        if (o.access === 'interior' && o.cstate === 'operating') h += `<span>Convenience</span><span>${pct(o.conv ?? 1)}</span>`;
        h += `<span>Security</span><span>${pct(sim.unitSecurity(o))}</span>`;
        // SI-1: the door line uses the same rule thieves use (every door cell lit or on camera).
        if (o.cstate === 'operating') { const dc = sim.doorCover(o); h += `<span>Door</span><span class="door-${dc.state}">${dc.state === 'full' ? '✓ Fully lit or watched' : dc.state === 'partial' ? `◐ Partly covered (${dc.total - dc.covered} of ${dc.total} door cells dark): thieves can still pick it` : dc.state === 'exposed' ? '✕ Dark and unwatched: thieves pick these' : '✕ Door faces the edge: nothing to light'}</span>`; }
        h += `</div>`;
        if (L) h += `<h3>Tenant</h3><div class="kv"><span>Name</span><span>${esc(tn ? tn.name : '—')}</span>${harborGroup(s, L) ? `<span>Customer</span><span>${esc(harborGroup(s, L))}</span>` : ''}<span>Rent</span><span>${money(L.rent)}/mo</span><span>Next bill</span><span>Day ${L.nextBill}</span><span>Satisfaction</span><span>${tn ? pct(tn.sat) : '—'}</span>${tn && tn.leaving ? '<span>Status</span><span>Moving out</span>' : ''}${L.status !== 'current' ? `<span>Owes</span><span>${money(sim.owed(L))} · ${sim.day - L.dueSince} days late</span>` : ''}${tn && tn.cramped ? '<span>Note</span><span>Feels cramped in this size</span>' : ''}</div>`;
        if (tn && L && s.tenantExperience===2) h+=this.personHtml(L,false);
        const build=localBuildOutcome(sim,o);
        if(build){
          const next=build.members.length>1?build.members[(build.members.findIndex(m=>m.id===o.id)+1)%build.members.length]:null;
          h+=`<div class="note" data-qa="local-build-outcome"><b>Your construction · Day ${build.record.day}</b><p>${build.leased} of ${build.members.length} retained units leased · ${money(build.rent)}/mo contracted rent · ${build.ready} ready and vacant${build.opening?' · '+build.opening+' not open yet':''}</p><small>${money(build.record.cost)} original construction cost · ${money(build.record.rent)} rent collected (not profit)${build.record.removed?' · '+build.record.removed+' removed':''}</small>${next?`<button class="btn sm" data-a="yardUnit" data-v="${next.id}">View Unit ${next.num} in this build</button>`:''}</div>`;
        }
        if (L?.rentNotice) {
          const billDay = nextRentNoticeBill(sim, L);
          const timing = L.status !== 'current' ? 'Suspended while rent is overdue'
            : billDay != null ? `Day ${billDay} at 7 AM` : 'No eligible bill before expiry';
          h += `<div class="kv tenant-rent-notice"><span>Proposed rent</span><span>${money(L.rentNotice.rent)}/mo</span><span>Increase starts</span><span>${timing}</span></div>`;
        }
        if (L && L.status !== 'current') { const b = []; const d = sim.day - L.dueSince;
          if (['pastdue', 'delinquent', 'lien'].includes(L.status) && d >= 30) b.push(this.cmdBtn('Send lien notice', { type: 'collect', op: 'notice', lease: L.id }, 'pri'));
          if (!L.planTried && L.status !== 'auction' && L.status !== 'plan') b.push(this.cmdBtn('Offer payment plan', { type: 'collect', op: 'plan', lease: L.id }));
          if (L.fees > 0) b.push(this.cmdBtn('Waive fees', { type: 'collect', op: 'waive', lease: L.id }));
          if (L.status === 'auction') b.push(this.cmdBtn('Pull from auction', { type: 'collect', op: 'hold', lease: L.id }));
          if (b.length) h += `<div class="row wrap" style="margin-top:6px">${b.join('')}</div>`; }
        if (o.blocked && o.accessHold != null) h += `<div class="miss"><b>Temporarily closed for freight handover</b><small>The freight elevator is paused for its ${floorName(o.f)} extension service test. Access is re-checked automatically when the package hands over.</small></div>`;
        else if (o.blocked) { const el = this.blockingElevator(o); h += `<div class="miss"><b>Customers can't reach this unit</b><ul>${(o.missing || []).map((m) => `<li>${esc(m)}</li>`).join('')}</ul><small>It won't rent until access is restored.</small>${el ? `<div class="row wrap" style="margin-top:6px"><button class="btn sm pri" data-a="inspectElevator" data-v="${el.id}">Inspect elevator</button></div>` : ''}</div>`; }
        if ((o.cstate === 'built' || o.cstate === 'ready') && o.missing && o.missing.length) h += `<div class="miss"><b>Why it can't open yet</b><ul>${o.missing.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>`;
        const acts = [];
        // UL-3: one equipment list per unit: each fixture's name and state opens its details; its own Remove… sits on the
        // same row (same removeObject review as before). Review unit upgrades follows the list when something can be added.
        const attachments=mountedOn(sim,o.id),eqName=f=>f.type==='unitLight'?'Interior light':f.type==='light'?'Wall light':'Outside camera';
        const eqRole={unitLight:'Lights this unit',light:'Lights the door front',camera:'Watches the door front'};
        const occ=unitOccupied(o),canAdd=upgradeEligible(sim,o),addable=occ?['light','camera']:['unitLight','light','camera'];
        if(attachments.length||canAdd)h+=`<h3>Unit equipment</h3>${attachments.length?`<div class="eq-list">${attachments.map(f=>`<div class="eq-item"><button class="eq-open" data-a="unitAttachment" data-v="${f.id}"><b>${eqName(f)}</b><small>${f.cstate==='construction'?'Installing':f.unpowered?'No power':'Installed'} · ${eqRole[f.type]}</small></button></div>`).join('')}</div>`:'<p class="note">No lights or cameras on this unit.</p>'}`;
        if(o.retrofitOrder){const ord=s.orders.find(q=>q.id===o.retrofitOrder);h+=ord?.tenantSafe?'<p class="note">Outside lights/cameras installing. The tenant keeps normal access.</p>':'<p class="note">Lighting/security installation: temporarily unavailable for rental.</p>';if(ord)acts.push(this.cmdBtn('Cancel installation…',{type:'cancelOrder',id:ord.id}));}
        if(canAdd&&addable.some(t=>!attachments.some(f=>f.type===t)))h+=`<button class="btn eq-upgrade" data-a="upgradeRetrofit" data-v="${o.id}">${occ?'Outside lights &amp; cameras…':'Lights &amp; cameras…'}</button>`+(occ?'<p class="note">Occupied: outside equipment only. The tenant keeps access; interior lights wait until the unit is empty.</p>':'');
        if (o.cstate === 'ready') h += '<p class="note">Construction is complete. This unit becomes rent-ready automatically when time advances.</p>';
        const mr = s.tasks.find((t) => t.type === 'makeready' && t.obj === o.id);
        if (mr && !mr.assigned) { h += this.delegationHtml(mr); const row = sim.staffForTask(mr); if (row && sim.taskDelegation(mr)?.status !== 'available') h += this.cmdBtn('Queue Porter', { type: 'ownerTask', task: mr.id }, 'pri'); }
        if (o.env === 'climate' && o.cstate === 'operating' && o.commercial === 'ready' && !o.lease && !o.blocked && sim.pressureOn()) h += climateHtml(sim, o);
        if (o.cstate === 'operating') h += `<details class="explanation" data-yard-detail="unit-security"><summary>What makes up the security score</summary><p>${esc(securityParts(sim, o))}</p></details>`;
        if (mr) acts.push(planButton(this, mr));
        if (mr) { const mh = sim.taskHours(mr), ow = s.staff.find((x) => x.role === 'owner'), left = ow ? sim.workRemaining(ow) : 0; acts.push(mr.assigned ? `<span class="pill b">Preparing ${mr.prog ? pct(mr.prog) : '· assigned'}</span>` : `<button class="btn pri ${this.tutFocus() && this.tutFocus().obj === o.id ? 'pulse' : ''}" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerMakeReady', unit: o.id, forceOwner: true })}' ${mh > left ? 'disabled' : ''}>Prepare it yourself · ${mh}h</button>`); if (mr.mg01Featured) acts.push(this.moveOutButton(mr, '')); }
        // PX-02D4: a renovation opens its review (before/after mix, cost, costs, cushion) instead of charging on one tap.
        for (const op of sim.renovateOptions ? sim.renovateOptions(o) : []) acts.push(op.ok ? `<button class="btn" data-a="renovateReview" data-v="${o.id}" data-kind="${op.kind}">${op.label} · ${money(op.cost)}…</button>` : `<button class="btn" disabled title="${esc(op.why)}">${op.label} · ${esc(op.why)}</button>`);
        if (acts.length) h += `<div class="row wrap" style="margin-top:8px">${acts.join('')}</div>`;
        return this.sheet(nm, `${o.access === 'drive' ? 'Drive-up' : 'Interior'} ${o.size}`, h);
      }
      case 'unitLight': return this.sheet('Interior light',o.unpowered?'No power':'Installed', '<p>Private unit illumination. $0.03/day base upkeep includes routine servicing. Does not replace shared hallway lighting.</p>');
      case 'light': case 'camera': {
        const inside = !!D.shellAt[o.y * s.W + o.x];
        return this.sheet(nm, inside ? 'Interior' : 'Exterior', `${this.condBar(o.cond)}<div class="kv"><span>Coverage radius</span><span>${TOOLS[o.type].radius} cells</span><span>Daily cost</span><span>${money(0.35, true)}</span></div>${this.taskActions(o)}<p class="note">${o.type === 'light' ? 'Dark hallways block new interior units and hurt security.' : 'Visible camera coverage lifts security quality.'}</p>`);
      }
      case 'gate': {
        const q = sim.gateQueue(o.id).length;
        const status = o.axis ? (o.obstructed ? 'Physically blocked' : sim.works(o) ? o.lanes : 'Motor offline · office assistance') : 'Keypad access';
        return this.sheet('Entrance Gate', status, `${this.condBar(o.cond)}<div class="kv"><span>Vehicles in line</span><span>${q}</span><span>Access hours</span><span>6 AM - 10 PM</span></div>${this.taskActions(o)}`);
      }
      case 'door': {
        const ord = o.keypad === 'pending' && s.orders.find(q => q.id === o.keypadOrder && q.keypadDoor === o.id && q.st === 'construction');
        return this.sheet(nm, o.keypad ? 'With keypad' : 'No keypad', `${o.kind === 'auto' ? this.condBar(o.cond) : ''}<div class="kv"><span>Cart speed</span><span>${o.kind === 'std' ? 'Slow' : o.kind === 'wide' ? 'Good' : 'Fast'}</span>${o.keypad ? `<span>Keypad</span><span>${o.keypad === 'operating' ? pct(o.kcond ?? 1) : 'Installing'}</span>` : ''}</div>${ord ? this.cmdBtn('Cancel keypad installation…', {type:'cancelOrder',id:ord.id}, 'danger') : ''}${o.kind === 'auto' ? this.taskActions(o) : ''}`);
      }
      case 'elevator': {
        const waiting = o.q.reduce((a, q) => a + q.length, 0);
        return this.sheet('Freight Elevator', o.cond < 0.2 ? 'Out of service' : `Floor ${Math.round(o.pos) + 1}`, `${this.condBar(o.cond)}<div class="kv"><span>Waiting</span><span>${waiting}</span><span>Riding</span><span>${o.riders.length}</span><span>Average wait</span><span>${Math.round(o.avgWait || 0)} min</span><span>Trips</span><span>${o.trips}</span><span>Capacity</span><span>4 people · a cart takes 2</span></div>${this.taskActions(o)}`);
      }
      case 'hvac': {
        const hv = D.hvac[o.serves];
        const repairOutlook = hvacRepairOutlookText(hvacRepairOutlook(sim, o, TOOLS.hvac.capacity));
        return this.sheet('HVAC Plant', 'Climate control', `${this.condBar(o.cond)}<div class="kv"><span>Zone capacity</span><span>${hv ? Math.round(hv.cap) : 0} cells</span><span>Climate load</span><span>${hv ? Math.round(hv.load) : 0} cells</span></div><p class="note">${esc(repairOutlook)}</p>${this.taskActions(o)}<p class="note">Each climate unit loads the plant by its area. Over capacity, climate customers are unhappy.</p>`);
      }
      case 'corral': {
        const q=this.cartStation(o);
        return this.sheet(o.name, `Floor ${(o.f || 0) + 1}`, `<div class="stats"><div class="stat"><small>Available here</small><b>${q.ready}</b></div><div class="stat"><small>Home carts in use</small><b>${q.inuse}</b></div><div class="stat"><small>Home carts to recover</small><b>${q.recovery}</b></div><div class="stat"><small>Arriving / waiting</small><b>${q.arriving} / ${q.waiting}</b></div></div>
          <div class="row wrap" style="margin-top:10px"><button class="btn pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'buyCarts', corral: o.id, n: 1 })}'>Buy 1 cart (${money(CART_COST)})</button><button class="btn" data-a="cmd" data-cmd='${JSON.stringify({ type: 'buyCarts', corral: o.id, n: 2 })}'>Buy 2 (${money(CART_COST * 2)})</button></div>
          <p class="note">Customers compare stocked stations along their full trip, including the cart return. Place corrals between loading and interior units; long or blocked routes can mean waiting or carrying by hand.</p>`);
      }
      case 'office': {
        const action = { type:'expandOffice', id:o.id };
        const quote = s.secure && !s.tut?.on ? expandOffice(sim, { ...action, preview:true }) : null;
        const expansion = quote?.ok ? this.cmdBtn(`Expand to ${quote.w} × ${quote.h} · ${money(s.creative ? 0 : quote.cost)}`, { ...action, expectedCost:quote.cost }) : '';
        return this.sheet('Office', `${o.w} × ${o.h} tiles`, this.officePanelHtml() + expansion);
      }
      case 'shell': {
        const units = sim.objs('unit').filter((u) => D.shellAt[u.y * s.W + u.x] === o.id);
        const hv = D.hvac[o.id];
        return this.sheet(nm, `${o.w}x${o.h} cells`, `<div class="kv"><span>Completed floors</span><span>${this.floorState(o).done}${this.floorState(o).ord ? ` · F${this.floorState(o).f + 1} ${this.floorState(o).pct}% (${this.floorState(o).stage})` : ''}</span><span>Units</span><span>${units.length}</span><span>Occupied</span><span>${units.filter((u) => u.lease).length}</span><span>HVAC</span><span>${hv && hv.cap ? Math.round(hv.load) + ' / ' + Math.round(hv.cap) : 'None'}</span></div>${this.floorState(o).ord?`<button class="btn" disabled>Plan next floor · after F${this.floorState(o).f+1} handover</button>`:`<button class="btn pri" data-a="verticalReview" data-v="${o.id}" ${o.floors >= 5 ? 'disabled' : ''}>${o.floors >= 5 ? 'Five floors complete' : 'Plan next floor'}</button>`}${s.orders.filter(q=>q.vertical?.shell===o.id&&q.st==='construction').map(q=>`<p class="note">${esc(q.label)} · ${this.floorState(o).pct}% · ${esc(this.floorState(o).stage)}</p>${q.vertical.phase<2?`<div class="danger-zone"><h3>Cancel construction</h3><p class="note">Stops the unfinished package. You will see the exact refund and what is retained before anything changes.</p><button class="btn danger" data-qa="cancel-construction" data-a="cmd" data-cmd='${JSON.stringify({type:'cancelOrder',id:q.id})}'>Cancel construction… (refund ${money(sim.cancelRefund(q).refund)})</button></div>`:'<p class="note">Structure is complete; this package must finish.</p>'}`).join('')}${this.buildingCommissionHtml(o)}<p class="note">Choose Floors to see inside. Upper-floor rentals require working freight access; stairs are optional.</p>`);
      }
      case 'canopy': {
        const {cells,parked,incoming,side}=this.loadingCourt(o);
        if(!cells.length)return this.sheet('Covered Canopy','', '<p class="note">Cover connected loading pavement beside a building to give customers a sheltered unloading spot.</p>');
        return this.sheet(side+' loading court',s.weather==='rain'?'Rain · shelter in demand':'Fair weather',
          `<p><b>${cells.length} sheltered loading cells</b> · ${parked} parked · ${incoming} approaching</p>
           <p class="note">In rain, customers will walk up to four extra steps for cover. Less dirt comes in with each trip. Staff clean these bays sooner among similar jobs.</p>`);
      }
      default: return this.sheet(nm, '', '');
    }
  }
  pickAt(cell) {
    const sim = this.sim, s = sim.s, D = sim.D; if (!cell || !sim.inb(cell.x, cell.y)) return null;
    const f = Number.isInteger(this.rend.view) ? this.rend.view : 0, i = cell.y * s.W + cell.x, WH = s.W * s.H;
    const at = (D.at.get(f * WH + i) || []).map((id) => s.objects[id]).filter(Boolean);
    const order = ['light', 'camera', 'elevator', 'corral', 'door', 'hvac', 'gate', 'unit', 'office', 'canopy'];
    at.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
    // A fixture mounted on a host at this cell is reached from the host's own panel (Unit equipment / Remove attached).
    { const here = new Set(at.map((o) => o.id)); for (let k = at.length - 1; k >= 0; k--) if (at[k].mount && here.has(at[k].mount.host)) at.splice(k, 1); }
    const cart = s.carts.find((c) => (c.st === 'stranded' || c.st === 'damaged') && (c.f || 0) === f && Math.floor(c.x) === cell.x && Math.floor(c.y) === cell.y);
    if (cart) return { kind: 'cart', id: cart.id };
    if (this.rend.view === 'ext') { // exterior: roofs hide interiors, pick the shell
      const ext = at.filter((o) => !D.shellAt[i] || o.type === 'shell');
      if (ext.length) return ext[0].id;
      if (D.shellAt[i]) return D.shellAt[i];
    }
    if (at.length) return at[0].id;
    if (D.unitAt[f][i]) return D.unitAt[f][i];
    if (s.dirt[f][i] > 0.3) return { kind: 'dirt', f, x: cell.x, y: cell.y };
    if (D.shellAt[i] && this.selectionOnActiveFloor(D.shellAt[i])) return D.shellAt[i];
    return null;
  }
  // PX-02A: visible height (above the viewed floor) of what is drawn on a cell, mirroring the renderer's boxes:
  // shells by floors (EXT only, roofs on), the office, and units by access type. Open ground is 0.
  // PX-02A: the height (above its floor) of the part of an object a player sees and taps, matching the renderer:
  // unit and office roofs, a building roof in EXT, a lamp or camera head (not its thin pole). Fixtures are a band.
  objTop(o) {
    if (!o) return 0; const D = this.sim.D, s = this.sim.s, inside = (o.f || 0) === 0 && this.sim.inb(o.x, o.y) && !!D.shellAt[o.y * s.W + o.x];
    switch (o.type) {
      case 'shell': return (o.floors || 1) * FLOOR_H;
      case 'office': return 1.8;
      case 'unit': {
        if(o.access==='drive'&&o.cstate==='construction'&&(o.f||0)===0){
          const ord=s.orders.find(q=>q.id===o.order);
          return DRIVE_BUILD_STAGES[driveBuildStage(ord,ord&&(ord.waiting||this.sim.groundPredecessor(ord)))].top;
        }
        return o.access === 'drive' ? 1.25 : 1.05;
      }
      case 'light': return inside ? 1.6 : D.unitAt[0] && D.unitAt[0][o.y * s.W + o.x] ? 1.55 : 2.6;
      case 'camera': return inside ? 1.55 : 2.3;
      case 'corral': return .75; case 'hvac': return 0.82; case 'gate': return 1.5; case 'canopy': return 1.6; case 'elevator': return 2 * FLOOR_H;
      default: return 0;
    }
  }
  // Is anything a tap can pick solid at height h (above the viewed floor) over cell x,y?
  tapSolidAt(x, y, h) {
    const sim = this.sim, s = sim.s, D = sim.D; if (!sim.inb(x, y)) return false;
    const i = y * s.W + x, ext = this.rend.view === 'ext', f = ext ? 0 : this.rend.view;
    if (ext && D.shellAt[i]) return h <= this.objTop(s.objects[D.shellAt[i]]);
    for (const id of D.at.get(f * s.W * s.H + i) || []) {
      const o = s.objects[id]; if (!o || o.mount) continue; const top = this.objTop(o); if (!top) continue;
      if (o.type === 'light' || o.type === 'camera' || o.type === 'canopy') { if (h <= top + 0.12 && h >= top - 0.35) return true; }
      else if (h <= top) return true;
    }
    const uid = D.unitAt[f] && D.unitAt[f][i]; return !!(uid && s.objects[uid] && h <= this.objTop(s.objects[uid]));
  }
  cellAtTap(sx, sy) {
    const R = this.rend, base = R.floorY ? R.floorY() : 0;
    if (!R.cellAtHeight || !Number.isFinite(sx) || !Number.isFinite(sy)) return R.cellAt(sx, sy);
    const top = Math.max(2.8, ...this.sim.objs('shell').map((o) => (o.floors || 1) * FLOOR_H));
    for (let h = top; h > 0.02; h -= 0.05) {
      const c = R.cellAtHeight(sx, sy, base + h);
      if (c && this.tapSolidAt(c.x, c.y, h)) return c;
    }
    return R.cellAt(sx, sy);
  }
  tapMap(cell, sx, sy) {
    // Pick the visible body, not a tenant record or a person on another floor.
    if(!this.lensVisit && this.rhythm?.available?.() && !this.rhythm.run && !this.rhythm.blocked() &&
       Number.isFinite(sx+sy) && this.rend.pool?.ppl){
      let hit=null,nearest=17;
      for(const a of this.sim.s.agents){
        if(a.hidden || a.inElev || !['staff','cust'].includes(a.kind) ||
           (a.f||0)!==this.toolFloor())continue;
        const m=this.rend.pool.ppl.get(a.id);
        if(!m || (!m.visible&&!this.rend.premium?.vehicles?.yard?.live?.get('person'+a.id)?.root.visible))continue;
        const p=m.position,screen=this.rend.project(p.x,p.z,p.y+.45);
        const d=Math.hypot(sx-screen.x,sy-screen.y);
        if(screen.vis&&d<nearest){hit=a;nearest=d;}
      }
      if(hit){this.visitLens(hit,true);this.sfx('click');return;}
    }
    if (Number.isFinite(sx) && Number.isFinite(sy)) cell = this.cellAtTap(sx, sy) || cell;
    const p = this.pickAt(cell);
    if (p == null) { if (this.sel != null) this.select(null); return; }
    this.sfx('click'); this.select(p);
  }

  // ------------------------------------------------------------ OPERATE
  resetFeedbackPointers() {
    this.feedbackPointers=new Set();
    this.feedbackGestureVersion=(this.feedbackGestureVersion||0)+1;
  }
  trackFeedbackPointer(e,phase) {
    this.feedbackPointers ||= new Set();
    if(phase==='down') {
      this.feedbackPointers.add(e.pointerId);
      if(this.feedbackPointers.size>1) this.feedbackGestureVersion=(this.feedbackGestureVersion||0)+1;
    } else {
      this.feedbackPointers.delete(e.pointerId);
      if(phase==='cancel') this.feedbackGestureVersion=(this.feedbackGestureVersion||0)+1;
    }
  }
  syncFeedbackProperty() {
    if(this.feedbackSim===this.sim) return;
    this.feedbackSim=this.sim; this.feedbackEpoch=(this.feedbackEpoch||0)+1; this.resetFeedbackPointers();
    for(const b of this.bubbles||[]) b.el.remove();
    this.bubbles=[]; this.bubbleSeen=new Map(); this.feedbackFocus=null; this.feedbackRequest=null;
  }
  viewReportedTarget(l) {
    const target=reportedTarget(this.sim,l); if(!target) return;
    this.select(null); this.setTab(null);
    const f=this.sim.objs('shell').some(o=>(o.floors||1)>target.f)?target.f:0; // stale floor (no building reaches it now): F1
    this.setView(f); this.rend.lookAt(target.x,target.y);
    const o=this.sim.s.objects[target.obj]; if(o && (o.f||0)===f) this.select(o.id);
  }
  complaintLocationButton(d) {
    return d.target ? `<button class="btn sm" data-a="complaintView" data-property="${this.feedbackEpoch}" data-target="${esc(JSON.stringify(d.target))}">View reported location</button>` : '<small>Reported location unavailable</small>';
  }
  climateUnitsHtml(d) {
    if(!d.climate)return '';
    const list=(r,label)=>!r ? '' : `<details class="explanation"><summary>${label} · ${r.total} matching climate units · ${r.counts.eligible} ready to offer</summary><p>Matching stock includes unavailable units. Ready to offer uses stored rental readiness; it does not guarantee a lease. Condition counts can overlap.</p>${r.units.map(u=>`<p><b>${esc(u.name)}</b> · F${u.f+1} (${u.x}, ${u.y}) · ${esc(u.conditions.map(k=>({occupied:'Occupied',reserved:'Reserved',makeReady:'Needs preparation',blocked:'Access blocked',unfinished:'Construction/readiness incomplete',eligible:'Ready to offer',other:'Review status'})[k]).join(', '))}${u.missing.length?' · Checklist: '+esc(u.missing.join('; ')):''}${u.accessHold!=null?' · Temporary freight-handover hold':''}</p>${reportedTarget(this.sim,{...u,obj:u.id})?`<button class="btn sm" data-a="complaintView" data-property="${this.feedbackEpoch}" data-target="${esc(JSON.stringify({obj:u.id,x:u.x,y:u.y,f:u.f,building:u.building}))}">${label==='At report time'?'View reported':'Inspect current'} ${esc(u.name)}</button>`:''}`).join('')}${r.omitted?`<p>${r.omitted} additional units omitted from this bounded list; counts include all matching stock.</p>`:''}</details>`;
    return list(d.climate.historical,'At report time')+list(d.climate.current,'Current inventory');
  }
  feedbackSheet() {
    this.syncFeedbackProperty();
    const thoughts=[...this.sim.s.thoughts];
    if(this.feedbackFocus) { const key=complaintKey(this.feedbackFocus),idx=thoughts.findIndex(t=>complaintKey(t)===key && t.t===this.feedbackFocus.t); const focused=idx>=0 ? thoughts.splice(idx,1)[0] : this.feedbackFocus; thoughts.push(focused); }
    const rows=thoughts.map(th=>({th,d:diagnoseComplaint(this.sim,th)})).filter(x=>x.d).reverse();
    const requests=this.sim.s.convos.filter(c=>!this.sim.reviewHeld(c)).sort((a,b)=>Number(b.id===this.feedbackRequest)-Number(a.id===this.feedbackRequest)).map(c=>({c,d:diagnoseRequest(this.sim,c)})).filter(x=>x.d).map(({c,d})=>{const copy=requestCopy(c,d);return `<article class="item"><div class="grow"><small>${c.staffHandling?'Staff handling now':'Decision needed now'}</small><b>${esc(c.text||'Customer request')}</b><small>${esc(d.category)} · ${esc(d.location)}</small><p><b>Why:</b> ${esc(copy.why)}</p><p><b>Next:</b> ${esc(copy.next)}</p><details class="explanation"><summary>Report context</summary><p>${esc(d.cause)}</p><p>${esc(d.remedy)}</p><small>Existing response choices retain their costs and consequences.</small></details><div class="row wrap">${this.complaintLocationButton(d)}<button class="btn sm" data-a="complaintReview" data-v="${d.tab}">Review ${esc(d.tab)}</button></div></div></article>`;}).join('');
    const requestFirst=this.feedbackRequest!=null;
    return this.sheet('Customer feedback', 'Recent reports · current property', `<p class="note">Reports record past events. Check current conditions before spending.</p>${requestFirst?requests:''}${rows.length ? rows.map(({th,d})=>{const copy=complaintCopy(th,d);return `<article class="item"><div class="grow"><b>${esc(copy.what)}${th.n>1?' ×'+th.n:''}</b><small>${th.requestedSize?'Requested '+esc(th.requestedSize)+(th.requestedClimate?' climate':'')+' · ':''}${esc(d.category)} · Day ${dayOf(th.t)} ${fmtTime(th.t)}</small><small>${esc(d.location)}${d.legacy?' · older save: exact target unavailable':''}</small><p><b>Why then:</b> ${esc(copy.why)}</p><p><b>Next:</b> ${esc(copy.next)}</p>${d.climate ? `<details class="explanation"><summary>Climate demand here now</summary>${climateHtml(this.sim, null, th.requestedSize || null)}</details>` : ''}<details class="explanation"><summary>Report context</summary><p>Customer report: ${esc(th.text)}${th.n>1?' ×'+th.n:''}</p><p>${esc(d.cause)}</p><p>${esc(d.remedy)}</p><small>The latest 40 thoughts are retained in the save.</small></details>${this.climateUnitsHtml(d)}<div class="row wrap">${this.complaintLocationButton(d)}<button class="btn sm" data-a="complaintReview" data-v="${d.tab}">Review ${esc(d.tab)}</button></div></div></article>`;}).join('') : requests ? '' : '<p>No recent customer complaints.</p>'}${requestFirst?'':requests}`);
  }
  bindComplaintBubble(el,th) {
    const sim=this.sim; let pointers=new Set(),start=null,eligible=false,pointerSeen=false,blocked=false,releasedVersion=0;
    const open=()=>{if(this.sim!==sim || this.tool || this.title) return; this.select(null); this.feedbackFocus=th; this.feedbackRequest=null; this.sheetKey=null; this.setTab('feedback',true);};
    el.tabIndex=0; el.setAttribute('role','button'); el.setAttribute('aria-label',th.text+' Review cause and remedy');
    el.addEventListener('pointerdown',e=>{
      el.setPointerCapture?.(e.pointerId);
      // Recover local bookkeeping after capture loss/backgrounding once a fresh solo touch begins.
      if(this.feedbackPointers?.size===1) pointers.clear();
      pointers.add(e.pointerId); eligible=false; pointerSeen=true; blocked=true;
      start=pointers.size===1 && (this.feedbackPointers?.size||1)<=1 && (e.button==null || e.button===0)
        ? {id:e.pointerId,x:e.clientX,y:e.clientY,version:this.feedbackGestureVersion||0} : null;
    });
    el.addEventListener('pointermove',e=>{if(start?.id===e.pointerId && Math.hypot(e.clientX-start.x,e.clientY-start.y)>8) start=null;});
    el.addEventListener('pointerup',e=>{
      eligible=!!start && start.id===e.pointerId && pointers.size===1 && start.version===(this.feedbackGestureVersion||0) && Math.hypot(e.clientX-start.x,e.clientY-start.y)<=8;
      blocked=!eligible; releasedVersion=this.feedbackGestureVersion||0;
      pointers.delete(e.pointerId); start=null;
    });
    el.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);start=null;eligible=false;blocked=true;});
    el.addEventListener('lostpointercapture',()=>{if(pointers.size){pointers.clear();start=null;eligible=false;blocked=true;}});
    el.addEventListener('click',e=>{
      const current=releasedVersion===(this.feedbackGestureVersion||0);
      const direct=e.detail===0 && !blocked && (!pointerSeen || current) && !this.feedbackPointers?.size;
      if(direct || (eligible && current)){eligible=false;open();}
    });
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();blocked=false;releasedVersion=this.feedbackGestureVersion||0;open();}});
  }
  statusLegendHtml() {
    const bays=loadingStatus(this.sim), counts=k=>bays.filter(b=>b.state===k).length;
    return '<details class="status-key"><summary>Map status · '+counts('free')+' free loading bays</summary><p class="note">Doors: '+Object.values(UNIT_STATUS).map(v=>v.mark+' '+v.label).join(' · ')+'</p><p class="note">Cyan outline: selection. Gold ring: tutorial target. Red pins: urgent problems. Occupied units show compact numbers; select one for its full status. Exceptions retain status labels.</p><p class="note">Loading: + free · — occupied or vehicle arriving · × inaccessible. '+counts('occupied')+' occupied · '+counts('inaccessible')+' inaccessible. Free means vehicle and pedestrian access at the bay; the route to a particular unit must also connect.</p>'+bays.map(b=>'<p class="note"><b>Bay ('+b.x+', '+b.y+'): '+b.state+'</b> · '+(b.state==='inaccessible'?'Reconnect this pavement to the gate and keep its pedestrian exit clear. Check the destination door, hall and floor access.':b.state==='occupied'?'Let this vehicle finish its visit. Repeated queues here may justify another connected bay near this building; hiring and canopies do not add bays.':'Available for an arriving vehicle. Preserve the route to the destination building.')+'</p>').join('')+'</details>';
  }
  workingYardHtml() {
    const R = workingYard(this.sim), P = R.position;
    const work = Object.entries(R.totals).map(([role,x]) => `<span>${esc(ROLES[role]?.name || (role === 'vendor' ? 'Vendors' : 'Other completions'))}</span><span>${x.jobs} job${x.jobs === 1 ? '' : 's'}${role !== 'vendor' && role !== 'unattributed' ? ` · ${x.hours}h` : ''}</span>`).join('');
    return `<section class="working-yard"><h3>Your working yard</h3><p class="note">Day ${R.first}–${R.today} · today so far${R.partialFirst ? ' · first day partial' : ''}</p><div class="kv">${work || '<span>Completed property work</span><span>None recorded yet</span>'}<span>Wages owed · this period</span><span>${money(R.payroll,true)}</span><span>Cash now</span><span>${money(P.cash,true)}</span><span>Bills owed, not yet paid</span><span>${money(P.committed,true)}</span><span>Recommended cash cushion (reserve)</span><span>${money(P.reserve,true)}</span><span>Available after bills &amp; reserve</span><span class="${P.available < 0 ? 'neg' : ''}">${money(P.available,true)}</span></div><details><summary>About this summary</summary><p class="note">Reporting began Day ${dayOf(R.fromT)} at ${fmtTime(R.fromT)}. Rolling 30 calendar days. No earlier completions or payroll are backfilled. Jobs are credited to the role that finished them. Hours show each completed job’s standard work requirement, not measured time saved. Office service and travel are excluded. Vendor completions carry no employee hours. Payroll accrues at 7:00 AM and is paid with weekly bills; it is not an extra cash charge. Staffing does not guarantee profit.</p></details><div class="yard-next"><small>${esc(R.next.detail)}</small><button class="btn" data-a="workingNext" data-v="${esc(R.next.tab)}">${esc(R.next.text)}</button></div></section>`;
  }
  // MI R2 Today: one-line yard status replaces the working-yard money block (its figures live in Business · Money).
  // GP-08 U1: today's priorities. Read-only; each row names its evidence and offers one existing action.
  briefActHtml(it) {
    const A = it.act; if (!A) return '';
    if (A.cmd) return this.cmdBtn(esc(A.label), A.cmd, 'pri');
    if (A.a === 'hubRetail') {
      const t = this.sim.s.tasks.find(x => x.id === it.task);
      const office = t && (this.sim.s.objects[t.office] || this.sim.objs('office').find(o => o.cstate === 'operating'));
      return (office ? `<button class="btn sm" data-a="focus" data-x="${office.x}" data-y="${office.y}" data-f="0">View office</button>` : '') +
        (t ? this.retailActivityButton(t) : '') + (t && !t.assigned ? this.cmdBtn('Assign', { type:'ownerTask', task:t.id }, '') : '');
    }
    if (A.a === 'yardPlan') return `<button class="btn sm pri" data-a="yardPlan" data-v="${esc(A.v)}">${esc(A.label)}</button>`;
    if (A.a === 'auctionShow') return `<button class="btn sm pri" data-a="auctionShow">${esc(A.label)}</button>`;
    if (A.a === 'requests') return `<button class="btn sm pri" data-a="requests">${esc(A.label)}</button>`;
    if (A.section) return `<button class="btn sm pri" data-a="officeSection" data-v="${A.section[0]}" data-section="${esc(A.section[1])}">${esc(A.label)}</button>`;
    if (A.view) return `<button class="btn sm pri" data-a="panelView" data-v="${esc(A.view)}">${esc(A.label)}</button>`;
    if (A.obj != null) return `<button class="btn sm pri" data-a="reviewObject" data-v="${esc(A.obj)}">${esc(A.label)}</button>`; // GP-11 C
    if (A.focus) return `<button class="btn sm pri" data-a="focus" data-x="${A.focus.x}" data-y="${A.focus.y}" data-f="${A.focus.f || 0}">${esc(A.label)}</button>`;
    return '';
  }
  dailyBriefHtml() {
    const sim = this.sim; if (!sim.pressureOn() || !sim.s.open) return '';
    const B = dailyBrief(sim), Y = B.yesterday;
    const row = (it) => `<div class="item brief-item${it.rank === 0 || it.rank === 2 ? ' urgent' : ''}" data-brief="${esc(it.key)}"><div class="grow"><b>${esc(it.title)}</b><small>${esc(it.why)}</small></div><div class="row wrap">${this.briefActHtml(it)}</div></div>`;
    const ylin = Y ? `<p class="note brief-yesterday">Yesterday: ${Y.leases} move-in${Y.leases === 1 ? '' : 's'} · ${Y.moveouts} move-out${Y.moveouts === 1 ? '' : 's'} · ${Y.lost} shopper${Y.lost === 1 ? '' : 's'} turned away · ${money(Y.rent)} rent collected</p>` : '';
    const top = B.items.slice(0, 3), rest = B.items.slice(3);
    const unassigned=sim.s.tasks.filter(t=>!t.assigned);
    const queue=unassigned.length?'<p class="note">'+unassigned.length+' unassigned · '+esc(unassigned[0].label||unassigned[0].type)+'</p>':
      sim.s.tasks.length?'<p class="note">All queued work has an assignment.</p>':'';
    const mgr = sim.hasManager() && roundOn(sim) ? `<p class="note">Your Manager runs a daily round at ${ROUND_HOURS.map((h) => h <= 12 ? `${h} AM` : `${h - 12} PM`).join(' and ')}: preparation that shoppers want goes first and worn gates, doors, elevators and HVAC get booked for service. Everything else stays with you.</p>` : '';
    const LV = leavingSummary(sim), left = LV.n ? `<p class="note brief-leaving">Move-outs in the last 30 days: ${esc(LV.text)}.</p>` : '';
    return `<h3>Today's priorities</h3><section class="daily-brief" aria-label="Today's priorities">${ylin}${todayByHand(sim)}${left}${queue}${top.length ? `<div class="list">${top.map(row).join('')}</div>` : '<p class="note brief-clear">No additional alerts.</p>'}${rest.length ? `<details class="explanation" data-yard-detail="brief-more"><summary>${rest.length} more</summary><div class="list">${rest.map(row).join('')}</div></details>` : ''}${mgr}</section>`;
  }
  // GP-08 U2: measured work against paid hours, per role, from the existing work report.
  teamLoadHtml() {
    const sim = this.sim, L = teamLoad(sim); if (!L.rows.length) return '';
    const rows = L.rows.map((r) => `<div class="item team-load"><div class="grow"><b>${esc(r.name)} · ${r.days ? `${fmtHours(r.perDay / 60)} a day of ${fmtHours(r.cap / 60)} (${Math.round(r.share * 100)}%)` : 'not measured yet'}</b><small>${r.top.length ? 'Mostly ' + esc(r.top.join(', ')) : 'No measured work yet'}${r.idle ? ' · mostly idle: standby capacity, or let go to save ' + money(r.wage * 30) + '/mo' : r.share > 0.85 ? ' · near capacity: jobs will start to wait' : ''}</small></div></div>`).join('');
    const last = sim.s.ops?.rounds?.at(-1);
    const round = sim.hasManager() ? `<p class="note">${roundOn(sim) ? (last && last.day === sim.day ? `Manager's ${last.h <= 12 ? last.h + ' AM' : last.h - 12 + ' PM'} round: ${last.did.length ? esc(last.did.join('; ')) : 'nothing to act on'}${last.left ? ` · ${last.left} left for you` : ''}.` : 'Manager daily round is on. The next round runs at the next scheduled hour.') : 'Manager daily round is off (Policies).'}</p>` : '';
    const lead = leadershipSummary(sim);
    const recentHtml = lead.recentHandled.length ? '<small>Recent delegated work: '+esc(lead.recentHandled.slice(-3).map(x => x.what).join('; '))+'.</small>' : '';
    const leadCard = `<div class="item leadership-card"><div class="grow"><b>${lead.mode === 'delegated' ? 'Manager-led operations' : 'Owner-operated property'}</b><small>${esc(lead.summary)}</small>${recentHtml}</div></div>`;
    return `<h3>Team load</h3>${leadCard}<p class="note">Average over the last ${L.days || 0} measured day${L.days === 1 ? '' : 's'}. Paid hours you do not use are standby capacity, not waste, but they cost the same.</p><div class="list">${rows}</div>${round}`;
  }
  yardStatusHtml() {
    const sim = this.sim, s = sim.s, R = workingYard(sim), un = operations(sim).unavailable.length;
    const waiting = s.tasks.filter((t) => !t.assigned).length;
    return `<section class="yard-status" aria-label="Yard status"><p class="note"><b>Yard:</b> ${waiting} job${waiting === 1 ? '' : 's'} waiting · ${un} unit${un === 1 ? '' : 's'} unavailable · office queue ${s.officeQ.length}</p><div class="row wrap"><button class="btn sm" data-a="officeSection" data-v="business" data-section="Bills &amp; reserve">Money</button><button class="btn sm" data-a="workingNext" data-v="${esc(R.next.tab)}">${esc(R.next.text)}</button></div><small class="note">${esc(R.next.detail)}</small></section>`;
  }
  // Diagnostics have one home (Growth · Progress); other views carry a link while one is active.
  diagnosticLinkHtml() {
    const n = this.sim.diagnostics().length; if (!n) return '';
    return `<p class="note diag-link"><b>${n} condition${n === 1 ? ' needs' : 's need'} attention.</b> <button class="btn sm" data-a="officeSection" data-v="growth" data-section="What needs attention">View in Progress</button></p>`;
  }
  feedbackCardHtml() {
    const s = this.sim.s, bad = s.thoughts.filter((t) => t.kind === 'bad').length, req = s.convos.filter((c) => !this.sim.reviewHeld(c)).length;
    return `<h3>Customer feedback</h3><section class="feedback-card"><p class="note">${bad} recent report${bad === 1 ? '' : 's'} · ${req} request${req === 1 ? '' : 's'}. Each report says what happened and where.</p><button class="btn" data-a="feedback">Feedback</button></section>`;
  }
  // Only disclose a visitor while physically present. The quiet alternative
  // is a lease record, never an invitation attributed to an absent person.
  flowOffer(actor, offers) {
    if(!actor || !this.careEnabled() || this.moveQuiet===this.sim.day ||
      !this.sim.s.agents.includes(actor) || actor.hidden)return null;
    return matchingOffer(offers||movingOffers(this.sim),actor,q=>this.rhythm.declined(q));
  }
  flowTargetValid(target) {
    const s=this.sim.s,o=target.object;
    return target.sim===this.sim && (target.person ?
      s.agents.includes(o)&&!o.hidden : s.objects[o.id]===o);
  }
  deskScene() {
    const s=this.sim.s;
    const visible=a=>!a.hidden && Number.isFinite(a.x+a.y);
    const guests=s.agents.filter(a=>a.kind==='cust' && visible(a) && s.objects[a.unit] && s.tenants[a.tenant] &&
      s.leases[s.tenants[a.tenant].lease]?.unit===a.unit);
    const selected=this.deskMemory?.get(s)?.lease;
    // A customer still walking back to the car must not eclipse someone
    // at their unit. Use the existing account and visit, never a name.
    const offers=this.careEnabled()&&this.moveQuiet!==this.sim.day?movingOffers(this.sim):[];
    const offeredActors=new Set(offers.filter(q=>!this.rhythm.declined(q)).map(q=>q.key.split('-')[0]));
    const rank=a=>{
      const t=s.tenants[a.tenant],l=s.leases[t.lease];
      return (offeredActors.has(String(a.id))?40:0)+(a.st==='atunit'?16:a.st==='back'?0:4)+(selected===l?3:0)+
        (s.customerAccounts?.[t.accountId]?.bookmark?2:0)+(l.connection?.last?.visit===a.id?1:0);
    };
    guests.sort((a,b)=>rank(b)-rank(a));
    const guest=guests[0];
    const job=s.tasks.find(t=>t.type==='makeready' && s.objects[t.obj]) ||
      s.tasks.find(t=>t.assigned && s.agents.some(a=>visible(a)&&a.task===t.id)) || s.tasks[0];
    const worker=job && s.staff.find(st=>st.id===job.assigned);
    const person=guest || (worker && s.agents.find(a=>visible(a)&&a.sid===worker.id&&a.task===job.id));
    const tenant=guest && s.tenants[guest.tenant];
    const title=tenant?.name || worker?.name || job?.label || 'Around the property';
    const sub=guest ? (guest.cart?'With a cart':guest.carry?'Carrying a load':'On site')+' · '+s.objects[guest.unit]?.num :
      worker ? job.label : job ? (job.assigned?'Review work':'Choose who handles it') : 'Tenants & available space';
    return {job,guest,guests,person,worker,title,sub,offer:matchingOffer(offers,guest,q=>this.rhythm.declined(q))};
  }
  visitLens(o,person) {
    const before=this.rend.camState(),view=this.rend.view;
    this.setView(o.f||0);
    this.rend.zoomBy(4/this.rend.zoom);
    this.rend.lookAt(o.x-.5+(person?0:(o.w||1)/2),o.y-.5+(person?0:(o.h||1)/2));
    // At the end of a corridor the entrance can hide the customer and cart.
    // Look back along the open aisle once, without steering subsequent movement.
    const r=this.rend;
    if(person && o.kind==='cust' && o.st==='atunit'){
      const dx=Math.round(Math.sin(r.azimuth)),dy=Math.round(Math.cos(r.azimuth));
      const x=Math.floor(o.x),y=Math.floor(o.y),f=o.f||0;
      if(dx*dx+dy*dy===1 && this.sim.objs('door').some(d=>
          (d.f||0)===f && d.x===x+dx && d.y===y+dy) &&
          this.sim.D.walk[f]?.[this.sim.idx(x-dx,y-dy)]){
        r.applyCamState({...r.camState(),rot:(r.rot+2)%4});
      }
    }
    this.lensVisit={sim:this.sim,before,view,actor:person?o:null,object:person?null:o,cam:this.rend.camState(),floor:this.rend.view};
    this.nextDeskPaint=0;
  }
  // A pin belongs to one physical visitor. Replacing the node invalidates
  // a touch held across a change of actor or offer.
  yardEncounter(scene){
    let pin=this.$('yardVisit');
    if(!pin)return;
    const actor=scene?.guest, q=scene?.offer,r=this.rend;
    const m=q&&actor&&r.pool?.ppl?.get(actor.id);
    const pt=q&&m&&!actor.hidden&&!actor.inElev&&(actor.f||0)===r.view&&this.selectionOnActiveFloor(actor.unit) &&
      r.project(m.position.x,m.position.z,m.position.y+.82);
    if(!pt?.vis || pt.y<195 || pt.y>innerHeight-160 || pt.x<52 || pt.x>innerWidth-52){
      pin.hidden=true;this.yardPin=null;return;
    }
    if(this.yardPin?.actor!==actor || this.yardPin.key!==q.key){
      const fresh=pin.cloneNode(false);pin.replaceWith(fresh);pin=fresh;
      this.yardPin={actor,key:q.key,sim:this.sim};
      pin.yardActor=actor;pin.textContent='Visit '+q.unit;
      pin.setAttribute('aria-label','Visit '+q.name+' at unit '+q.unit);
    }
    pin.hidden=false;
    pin.style.transform='translate('+Math.round(pt.x)+'px,'+Math.round(pt.y)+'px) translate(-50%,-100%)';
  }
  visitorLease(a){
    if(a?.kind!=='cust')return null;
    const s=this.sim.s,t=s.tenants[a.tenant],l=t&&s.leases[t.lease];
    return l&&l.tenant===a.tenant&&l.unit===a.unit&&accountFor(s,l.id)?l:null;
  }
  yardStory(actor){
    let b=this.$('yardStory');
    if(!b)return;
    const l=!actor?.inElev&&this.visitorLease(actor);
    if(!l){b.hidden=true;b.storyLens=null;return;}
    const s=this.sim.s,t=s.tenants[l.tenant],c=l.connection;
    // Rebuild only when the encounter, stored arrangement or visit changes.
    if(b.storyLens!==this.lensVisit||b.storyLease!==l||b.room!==c?.room||b.visit!==c?.visit||b.last!==c?.last){
      const fresh=b.cloneNode(false);
      b.replaceWith(fresh);b=fresh;
      Object.assign(b,{storyLens:this.lensVisit,storyLease:l,room:c?.room,visit:c?.visit,last:c?.last});
      const d=detail(s,l),n=c?.visit?.count||0;
      const line=d.location==='Move-in pending'?d.location:d.p.kit+' '+d.location;
      const age=Math.max(0,this.sim.day-l.start);
      b.innerHTML=`<span><b>${esc(t.name)} · ${age?age+(age===1?' day':' days'):'Day one'}</b>
        <small>${esc(line)}${n?' · '+n+(n===1?' unit visit':' unit visits'):''}</small></span><strong>Story ›</strong>`;
    }
    b.hidden=false;
  }
  yardWork(unit){
    const bar=this.$('yardPrep');
    if(!bar)return;
    const t=unit&&this.sim.s.tasks.find(x=>x.obj===unit.id&&x.type==='makeready');
    if(!t || !moveOutCheck(this.sim,t).ok){bar.hidden=true;bar.yardTask=null;return;}
    if(bar.yardTask!==t){
      bar.yardTask=t;
      bar.innerHTML=`<button data-a="yardPrep" data-v="clean">Clean it yourself</button><button data-a="yardPrep" data-v="owner">Send owner · ${fmtHours(this.sim.taskHours(t))}</button>`;
      for(const b of bar.children)b.yardTask=t;
    }
    bar.hidden=false;
  }
  paintDesk(hide) {
    const button=this.$('desk');
    if(!button)return;
    if(button.hidden!==hide)button.hidden=hide;
    const w=this.lensVisit,r=this.rend;
    if(w && (hide||w.sim!==this.sim||r.view!==w.floor||w.cam.zoom!==r.zoom||
      w.cam.x!==r.center.x||w.cam.z!==r.center.z||w.cam.rot!==r.rot))this.lensVisit=null;
    const see=this.$('liveLook'),action=this.$('flowAction');
    if(hide||!this.lensVisit){r.visitActor=null;this.yardWork(null);this.yardStory(null);}
    if(hide||this.lensVisit)this.yardEncounter(null);
    if(hide){this.flowActionTarget=null;action.hidden=true;if(!see.hidden)see.hidden=true;this.liveTarget=null;this.nextDeskPaint=0;return;}
    const now=performance.now();
    if(!this.lensVisit && this.lastDeskSim===this.sim && now<this.nextDeskPaint)return;
    this.nextDeskPaint=now+160;this.lastDeskSim=this.sim;
    let title,sub,canSee=false,actionVisible=false;
    if(this.lensVisit){
      const a=w.actor,s=this.sim.s;
      const present=a && s.agents.includes(a)&&!a.hidden&&(a.f||0)===r.view;
      if(present && s.speed && !matchMedia('(prefers-reduced-motion: reduce)').matches){
        const dx=a.x-r.center.x,dz=a.y-r.center.z;
        if(Math.hypot(dx,dz)>.35){
          r.lookAt(r.center.x-.5+dx*.28,r.center.z-.5+dz*.28);
          w.cam=r.camState();
        }
      }
      r.visitActor=present?a:null;
      this.yardStory(present?a:null);
      this.yardWork(!a?w.object:null);
      const offer=present&&this.flowOffer(a);
      const unit=present?s.objects[a.unit]:w.object;
      const inspect=unit?.type==='unit'&&s.objects[unit.id]===unit&&this.selectionOnActiveFloor(unit.id);
      actionVisible=!!(offer||inspect);
      this.flowActionTarget=actionVisible?{lens:w,key:offer?.key,unit:inspect?unit:null}:null;
      if(actionVisible){
        const label=offer?'Help':'Inspect',aria=offer?'Offer optional help to '+offer.name:'Inspect unit '+unit.num;
        if(action.textContent!==label)action.textContent=label;
        if(action.getAttribute('aria-label')!==aria)action.setAttribute('aria-label',aria);
      }
      this.liveTarget=null;
      title='Return to overview';
      sub=present?s.tenants[a.tenant]?.name||s.staff.find(x=>x.id===a.sid)?.name||'On site':a?'Out of view':'Unit view';
      const task=w.work|| (present&&s.tasks.find(t=>t.id===a.task));
      if(task && s.tasks.includes(task) && task.assigned===a.sid && (task.queued||a.task===task.id))sub=(task.unreachable!=null?'Route blocked':task.queued?'Queued':a.st==='work'?pct(task.prog||0)+' done':'On the way')+' · '+(s.objects[task.obj]?.num||task.label);
      else if(w.unit && s.objects[w.unit.id]===w.unit && w.unit.commercial==='ready')sub='Unit '+w.unit.num+' ready';
      else if(offer)sub=offer.name+' · '+(offer.id===6?'Cart load':offer.id===17?'Room change':'Unpacking');
      else if(present&&a.path?.length&&a.pi<a.path.length)sub+=' · '+(a.path.length-a.pi)+' route steps left'+(a.cart?' with cart':'');
      else if(!a&&unit?.num)sub='Unit '+unit.num+' · '+(unit.commercial==='ready'?'Ready':unit.lease?'Leased':'Inspect');
    }else{
      const scene=this.deskScene(),{guest,worker,job,person}=scene;
      this.yardEncounter(scene);
      title=scene.title;sub=scene.sub;
      const vacant=!job&&!person&&this.sim.objs('unit').find(o=>o.commercial==='ready'&&unitInService(this.sim.s,o));
      const object=person||this.sim.s.objects[job?.obj]||vacant;
      canSee=!!object;
      if(guest){
        const tenant=this.sim.s.tenants[guest.tenant],lease=this.sim.s.leases[tenant.lease];
        const last=lease?.connection?.last;
        if(scene.offer)sub='Optional help · '+this.sim.s.objects[guest.unit].num;
        else if(last && last.visit!==guest.id)sub='Back after service · '+this.sim.s.objects[guest.unit].num;
      }else if(worker&&job)sub=job.label+' · '+pct(job.prog||0);
      else if(vacant){title='Unit '+vacant.num+' ready';sub=money(this.sim.askFor(vacant),true)+'/mo · Review rent';}
      this.liveTarget=canSee?{sim:this.sim,object,person:!!person}:null;
      this.flowActionTarget=null;
      if(canSee){
        const label=person?'Visit':'Locate',aria=label+' '+title;
        if(see.textContent!==label)see.textContent=label;
        if(see.getAttribute('aria-label')!==aria)see.setAttribute('aria-label',aria);
      }
    }
    if(see.hidden===canSee)see.hidden=!canSee;
    if(action.hidden===actionVisible)action.hidden=!actionVisible;
    const popup=this.lensVisit?'false':'dialog';
    if(button.getAttribute('aria-haspopup')!==popup)button.setAttribute('aria-haspopup',popup);
    if(button.firstElementChild.textContent!==title)button.firstElementChild.textContent=title;
    if(button.lastElementChild.textContent!==sub)button.lastElementChild.textContent=sub;
  }
  openDesk(offset=0,section=null) {
    const advance=this.rhythm.available();
    if(!advance&&!this.rhythm.portfolioDesk())return;
    const sim=this.sim,s=sim.s,C=this.g.company,k=C.active;
    const {job,guests,worker}=this.deskScene();
    const leases=Object.values(s.leases).filter(l=>s.objects[l.unit]?.lease===l.id && s.tenants[l.tenant]);
    leases.sort((a,b)=>s.tenants[a.tenant].sat-s.tenants[b.tenant].sat || a.id-b.id);

    this.deskMemory ||= new WeakMap();
    const memory=this.deskMemory.get(s)||{};
    this.deskMemory.set(s,memory);
    // Session selection follows the rental. Bookmarks and recorded
    // service survive reload through the existing customer records.
    const followed=leases.find(x=>accountFor(s,x.id)?.bookmark);
    const recent=leases.filter(x=>x.connection?.last).sort((a,b)=>b.connection.last.day-a.connection.last.day)[0];
    if(!leases.includes(memory.lease))memory.lease=followed||recent;
    const byVisit=new Map(guests.map(a=>[s.tenants[a.tenant].lease,a]));
    const order=[...new Set([...byVisit.keys()].map(id=>s.leases[id]).filter(l=>leases.includes(l)).concat(leases))];
    const page=section||(guests.length?'people':job||sim.objs('unit').some(o=>o.commercial==='ready'&&unitInService(s,o))?'work':memory.page||'work');
    const previous=section&&this.deskContext?.s===s?this.deskContext.l:null;
    const chosen=order.indexOf(previous||(guests.length?order[0]:memory.lease));
    const l=order[(Math.max(0,chosen)+offset)%order.length], t=l&&s.tenants[l.tenant],p=t&&profile(t,l);
    const guest=l&&byVisit.get(l.id),live=!!guest;
    if(page==='people')memory.lease=l;
    const staff=worker&&s.agents.find(a=>!a.hidden&&a.sid===worker.id&&a.task===job.id);
    const person=page==='people'?guest:page==='work'?staff:null;
    const unit=job&&s.objects[job.obj],owner=s.staff.find(w=>w.role==='owner');
    const act=(a,v,label)=>`<button data-a="${a}" data-v="${v}"${this.ptAttr(k)}>${esc(label)}</button>`;
    let work='';
    if(job){
      const hours=sim.taskHours(job);
      const inspection=job.type==='makeready' && job.unreachable==null ? this.moveOutButton(job,'') : '';
      const own=job.unreachable==null&&!job.assigned&&owner&&sim.roleCan('owner',job)&&sim.workRemaining(owner)>=hours;
      work=`<article><h3>${esc(job.label)}</h3>
        ${job.assigned?`<p>${esc(worker?.name||(job.vendor||job.assigned==='vendor'?'Vendor':'Assigned worker'))} · ${pct(job.prog||0)} complete</p><small>${esc(this.jobWait(job))}</small>`:
        `<p>${fmtHours(hours)} on site${owner?' · '+fmtHours(sim.workRemaining(owner))+' left for you':''}</p>
        ${job.unreachable!=null?'<p>Access blocked. Check the route before assigning work.</p>'+act('portfolioJobs',k,'Review work queue'):
          (inspection&&own?'<p>Inspect the room yourself or send the owner while you manage.</p>':'')+
          inspection+(own?this.cmdBtn('Send owner · '+fmtHours(hours),{type:'ownerTask',task:job.id,forceOwner:true}):'')+
          this.delegationHtml(job)}`}
        </article>`;
    }
    if(job?.type==='makeready'&&unit)memory.preparing=unit;
    const available=u=>u?.commercial==='ready'&&unitInService(s,u);
    const done=memory.preparing&&s.objects[memory.preparing.id]===memory.preparing&&available(memory.preparing);
    const ready=!job && (done?memory.preparing:sim.objs('unit').find(available));
    if(ready)work=`<article><h3>Unit ${ready.num} · ${done?'Preparation complete':'Rent-ready'}</h3>
      <p>${money(sim.askFor(ready),true)}/month asking rent · vacant · mint door stripe</p>
      ${act('pricesFor',k,'Review asking rents')}</article>`;
    const target=page==='people'?(person||s.objects[l?.unit]):page==='work'?(person||unit||ready):null;
    const help=live && this.careEnabled() && this.moveQuiet!==sim.day &&
      movingOffers(sim).find(q=>q.lease===l.id&&!this.rhythm.declined(q));
    const last=l?.connection?.last;
    const account=l&&accountFor(s,l.id);
    const history=last?.returned?'Returned on day '+last.returned:live&&last&&guest.id!==last.visit?'Back on site':'';
    const memoryCard=page==='people'&&l&&detail(s,l);
    const arc=memoryCard&&account&&chapter(s,account);
    const record=memoryCard?`<article class="desk-record"><small>${live?'On site':'Tenant record'} · Unit ${s.objects[l.unit].num} · ${pct(t.sat)} satisfied</small>
      <h3>${esc(t.name)} · ${esc(p.life)}</h3><p>“${esc(t.cramped?'I could use more room.':l.rentNotice?'What will my next rate be?':p.voice)}”</p><p><small>${esc(p.personality)} · ${esc(p.ask)}</small></p>
      ${arc?'<p><strong>'+esc(arc.title)+'</strong> · '+esc(arc.line)+'</p>':''}
      <details><summary>Room · ${esc(p.kit)} · ${esc(memoryCard.location)}</summary>
      <p>${esc(memoryCard.visits)} · Priority: ${esc(p.preference)}</p>
      <p>${esc(memoryCard.items.join(' · '))}</p></details>
      ${l.connection?.last?.note?`<p>Day ${last.day} · ${esc(last.note)} · Blue door stripe</p>`:''}
      ${history?'<p>'+esc(history)+'</p>':''}
      ${help?act('moving',help.key,'Offer help'):''}
      ${advance&&account&&!live&&this.careEnabled()?act('watchPerson',l.id,this.rhythm.watch===account?'Stop watching':'Pause for '+t.name+'’s next moving request'):''}
      ${account?act('deskFollow',l.id,account.bookmark?'Stop following':'Follow in Career Stories'):''}
      ${act('personCard',l.id,'Service & history')}
      ${order.length>1?act('desk',1,byVisit.has(order[(order.indexOf(l)+1)%order.length].id)?'Next visitor':'Next tenant'):''}
      ${guests.length&&!live?act('desk',order.length-order.indexOf(l),'Back to visitors'):''}</article>`:'';
    const alert=advance&&!guests.length&&this.careEnabled()&&this.moveQuiet!==sim.day&&!this.rhythm.watch?.name?
      act('rhythm','watch',this.rhythm.watch?'Cancel visit alert':'Pause at the next moving request'):'';
    const count=sim.objs('unit').filter(o=>unitInService(s,o)&&o.commercial==='ready').length;
    const exceptions=C.props.map((site,i)=>({site,i,n:workSummary(site.sim.s.tasks)}))
      .filter(x=>x.n&&x.i!==k);
    const crew=s.staff.filter(st=>st.role!=='owner').map(st=>{
      const duties=s.tasks.filter(t=>t.assigned===st.id);
      const duty=duties.find(t=>!t.queued);
      const queue=duties.filter(t=>t.queued).length;
      return '<p><b>'+esc(st.name)+'</b> · '+esc(ROLES[st.role]?.name||st.role)+'<br>'+
        (duty?esc(duty.label)+' · '+pct(duty.prog||0) :queue?'Waiting':'No assigned job')+(queue?' · '+queue+' queued':'')+'</p>';
    });
    const recentJobs=(s.workReport?.days||[]).flatMap(d=>d.completed||[]).slice(-5).reverse();
    const plan=`<article><h3>${leases.length} leased · ${count} ready</h3>
      <p>${s.staff.length} on staff · ${workSummary(s.tasks)||'No blocked or unassigned jobs'}</p>
      ${recentJobs.length?'<details><summary>Recently completed</summary>'+recentJobs.map(j=>'<p>Day '+dayOf(j.minute)+' · '+fmtTime(j.minute)+' · '+esc(String(j.by))+'<br>'+esc(String(j.label))+'</p>').join('')+'</details>':''}
      ${crew.length?'<details><summary>Team assignments · '+crew.length+'</summary>'+crew.join('')+'</details>':''}
      ${act('portfolioJobs',k,'Work & staffing')}${act('pricesFor',k,'Review asking rents')}
      ${act('tabFromModal','build','Plan construction')}</article>
      ${exceptions.map(({site,i,n})=>`<article><h3>${esc(site.name)}</h3>${act('otherWork',i,n+' · View work')}</article>`).join('')}
      ${act('shiftReview',0,C.props.length>1?'All properties · '+C.props.length:'Shift review')}${act('careerStory',0,'Career Stories')}`;
    memory.page=page;
    const nav=['work','people','plan'].map((v,i)=>act('deskPage',v,['Work','People','Plan'][i])
      .replace('<button','<button aria-pressed="'+(page===v)+'"')).join('');
    const summary=l?act('deskPage','people',(live?'Here now · ':'Record · ')+t.name+' · '+s.objects[l.unit].num+' · '+p.life):'';
    const panel=page==='people'?(record||'<p>No current tenants</p>')+alert:
      page==='plan'?plan:(work||'<p>No jobs waiting. Explore the site or choose a tenant to watch.</p>')+summary+alert;
    this.deskContext={s,k,job,l,person,target,sites:C.props.slice()};
    this.pauseForPopup('modal');
    const root=this.$('modal');
    root.innerHTML=`<div class="modal-bg"><section class="modal move-panel desk-panel" role="dialog" aria-modal="true" aria-labelledby="desk-title">
      <h2 id="desk-title" tabindex="-1">${esc(C.props[k].name)}</h2>
      <nav aria-label="Property desk">${nav}</nav>
      <div class="move-body" tabindex="0" aria-label="Property details">
      ${!owner && C.props[C.ownerSite] && page!=='people'?`<p class="desk-owner">Owner at ${esc(C.props[C.ownerSite].name)} · Use Work Here in Portfolio to move.</p>`:''}
      ${panel}
      </div><footer>${act('modalClose',0,'Back')}${target?act('deskLook',target.id,person?(page==='people'?'See '+t.name:worker.role==='owner'?'Watch owner':'See '+worker.name):'View location'):''}
      ${this.hubEligible()?act('hubWalk',0,'Walk site'):''}</footer></section></div>`;
    root.querySelector(section?'[aria-pressed=true]':'h2').focus();
    root.querySelector('[data-a="deskLook"]')?.setAttribute('data-person',person?'1':'0');
  }
  showShift(){
    const C=this.g.company;
    this.pauseForPopup('modal');
    const cards=C.props.map(({name,sim},k)=>{
      const s=sim.s, requests=s.convos.filter(c=>!c.staffHandling);
      const held=s.tasks.filter(needsWorkReview);
      const shortage=sim.financialPosition().netLiquid<0;
      const visits=hubSettings().offers && (k!==C.active||this.moveQuiet!==sim.day) && s.tenantExperience===2?
        movingOffers(sim).filter(q=>k!==C.active||!this.rhythm?.declined(q)):[];
      const leases=Object.values(s.leases), risk=leases.filter(l=>s.tenants[l.tenant]?.sat<.72);
      const go=(v,label)=>`<button class="btn" data-a="shiftGo" data-v="${v}"${this.ptAttr(k)}>${label}</button>`;
      const team=s.staff.map(st=>{
        const ag=s.agents.find(a=>a.kind==='staff'&&a.sid===st.id);
        const job=ag&&s.tasks.find(t=>t.id===ag.task);
        const book=staffLedger(sim,st), queue=ag?.queue?.length||0;
        const doing=job?.label || (!ag?'No on-site agent':ag.st==='office'?'Office':ag.st==='home'?'Returning to office':'');
        const locate=ag&&!ag.hidden&&Number.isFinite(ag.x+ag.y)?
          `<button class="btn" data-a="locateWorker" data-v="${ag.id}" data-sid="${st.id}"${this.ptAttr(k)}>Locate ${esc(st.name||ROLES[st.role].name)} · F${(ag.f||0)+1}</button>`:'';
        return `<p><b>${esc(st.name||ROLES[st.role].name)}</b> · ${esc(ROLES[st.role].name)}
          ${doing?' · '+esc(doing):''}${queue?' · '+queue+' queued':''}<br>
          ${book.used}m used · ${book.reserved}m reserved · ${book.available}m free
          ${book.afterHours?' · '+book.afterHours+'m after hours':''}</p>${locate}`;
      }).join('');
      const free=s.staff.filter(st=>st.role==='porter').reduce((n,st)=>n+staffLedger(sim,st).available,0);
      const urgent=shortage||requests.length||visits.length||held.length||risk.length;
      const folded=!urgent && k!==C.active;
      return {urgent,rank:100*Number(shortage)+30*Number(!!visits.length)+50*Number(!!requests.length)+20*Number(!!held.length)+Number(!!risk.length),
        html:`<article class="chapter">
        ${folded?`<details><summary>${esc(name)} · ${leases.length} rentals · ${money(s.cash)}</summary>`:''}
        <small>${k===C.active?'Viewing · ':''}${money(s.cash)} · ${leases.length} rentals</small><h3>${esc(name)}</h3>
        ${shortage?go('money','Review uncovered obligations'):''}
        ${requests.length?go('decision',requests.length+' waiting for you'):''}
        ${held.length?'<p>'+esc(held[0].label)+(held[0].unreachable?' · No route':' · Needs review')+'</p>':''}
        ${visits.length?go('visit',esc(visits[0].name)+' · '+visits[0].wait+' min left'):''}
        ${free&&visits.length?'<small>Porter capacity · '+free+' min before new assignments</small>':''}
        ${go('jobs',s.tasks.length+' jobs · '+held.length+' to review')}
        ${risk.length?`<button class="btn" data-a="peopleSite" data-v="${k}"${this.ptAttr(k)}>${risk.length} below 72% satisfaction</button>`:''}
        <details><summary>Team · ${s.staff.length} listed</summary>${team}
        ${sim.objs('office')[0]?.cstate==='operating'&&s.agents.some(a=>a.kind==='staff'&&a.hidden&&a.st==='office')?
          go('office','View office · team inside'):''}</details>
        ${folded?'</details>':''}</article>`};
    }).sort((a,b)=>b.rank-a.rank);
    const root=this.$('modal');
    root.innerHTML=`<div class="modal-bg"><section class="modal move-panel" role="dialog" aria-modal="true" aria-label="Shift review">
      <h2 tabindex="-1">Shift review</h2><div class="move-body">Day ${this.sim.day} · Paused · ${cards.filter(x=>x.urgent).length} of ${cards.length} properties to review
      ${cards.map(x=>x.html).join('')}</div><footer><button data-a="modalClose">Back</button><button data-a="careerStory">Career Stories</button></footer></section></div>`;
    root.querySelector('h2').focus();
  }
  operateSheet() {
    const sim = this.sim, s = sim.s;
    const staffName = (id) => { const st = s.staff.find((x) => x.id === id); return st ? `${ROLES[st.role].name} ${st.role === 'owner' ? '' : esc(st.name)}` : ''; };
    const tasks = [...s.tasks].sort((a, b) => (b.pri - a.pri) || (a.created - b.created));
    const owner = s.staff.find((x) => x.role === 'owner'), ownerLeft = owner ? sim.workRemaining(owner) : 0;
    // MI R2 Operate: Today (yard status, work queue, requests, feedback), Team (staff, hire, manager), Property (overlays, carts, policies).
    const C = []; const chunk = (view, html) => { if (html) C.push({ view, html }); };
    if(s.tenantExperience===2 && this.g.company)chunk('Today','<div class="shift-links"><button class="btn" data-a="shiftReview">Shift review</button><button class="btn" data-a="careerStory">Career Stories</button></div>');
    if(s.tenantExperience===2 && this.careEnabled()) {
      const help=this.moveQuiet===sim.day?'':movingEntry(movingOffers(sim));
      const care=this.careButton();
      if(help||care)chunk('Today','<h3>People</h3>'+help+care);
    }
    chunk('Today', this.dailyBriefHtml() + this.yardStatusHtml() + this.diagnosticLinkHtml());
    let h = planCardHtml(this) + this.hubCardHtml() + `<h3>Work queue (${tasks.length})</h3>${this.statusLegendHtml()}<div class="list">`;
    if (!tasks.length) h += `<p class="note">Nothing waiting. Equipment wear, move-outs, dirt and stranded carts create work here.</p>`;
    for (const t of tasks.slice(0, 14)) {
      const ownerCan = sim.roleCan('owner', t), hrs = sim.taskHours(t);
      const delegate = !t.assigned ? sim.staffForTask(t) : null;
      const delegateSt = delegate && delegate.st;
      const who = t.assigned === 'vendor' ? 'Vendor booked' : t.assigned ? staffName(t.assigned) + (t.queued ? ' (queued)' : '') : t.unreachable ? 'Unreachable - check routes' : 'Unassigned';
      const loc = t.obj && s.objects[t.obj] ? s.objects[t.obj] : RETAIL_TASKS.includes(t.type) ? (s.objects[t.office] || sim.objs('office').find(o => o.cstate === 'operating')) : t.x != null ? t : null;
      h += `<div class="item job"><div class="grow"><b>${t.pri >= 2 ? '<span class="pill r">Urgent</span> ' : ''}${t.mg01Featured && !t.assigned ? '<span class="pill g">Featured</span> ' : ''}${esc(t.label)}</b><small>${who}${t.prog ? ' · ' + pct(t.prog) : ''} · ${hrs}h work</small>${t.mg01Featured && !t.assigned && moveOutCheck(sim, t).ok ? '<p class="note">Optional: turn it over yourself in first person (inspect, haul, sweep, mop). The unit is rent-ready the moment it passes.</p>' : ''}${t.assigned ? `<p class="note">${esc(this.jobWait(t))}</p>` : ''}${!t.assigned ? this.delegationHtml(t) : ''}${!t.assigned && (t.need === 'repair_complex' || t.need === 'repair_simple') ? this.spendingHtml(t.need === 'repair_complex' ? 650 : 250, 0, 'after vendor') : ''}</div><div class="row wrap">
        ${loc ? `<button class="btn sm" data-a="focus" data-x="${loc.x}" data-y="${loc.y}">View</button>` : ''}
        ${!t.assigned && delegateSt && sim.taskDelegation(t)?.status !== 'available' ? `<button class="btn sm pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerTask', task: t.id })}'>Queue ${ROLES[delegateSt.role].name} · ${hrs}h</button>` : ''}
        ${!t.assigned && ownerCan ? `<button class="btn sm" data-a="cmd" data-cmd='${JSON.stringify({ type: 'ownerTask', task: t.id, forceOwner: true })}' ${hrs > ownerLeft ? 'disabled' : ''}>Send Owner · ${hrs}h</button>` : ''}
        ${planButton(this, t, hrs > ownerLeft ? 'pri' : '')}
        ${t.type === 'makeready' ? this.moveOutButton(t) : ''}
        ${t.type === 'carts' ? this.cartButton(t) : ''}
        ${RETAIL_TASKS.includes(t.type) ? this.retailActivityButton(t) : ''}
        ${t.type === 'lockout' ? this.lockButton(t) : ''}
        ${t.type === 'repair' ? this.maintButton(t) : ''}
        ${!t.assigned && (t.need === 'repair_complex' || t.need === 'repair_simple') ? `<button class="btn sm" data-a="cmd" data-cmd='${JSON.stringify({ type: 'callVendor', task: t.id })}'>Vendor</button>` : ''}
        <button class="btn sm" data-a="cmd" data-cmd='${JSON.stringify({ type: 'taskPri', task: t.id, pri: t.pri >= 2 ? 0 : 2 })}'>${t.pri >= 2 ? 'Normal' : 'Urgent'}</button></div></div>`;
    }
    h += `</div>`;
    h += `<h3>Customer requests</h3><p class="note">${s.policies.manualRequests ? 'Owner reviews every request.' : 'Clerks and Managers handle eligible requests using existing policies.'} Owner decisions pause the game.</p><button class="btn" data-a="requests" data-v="settings">Requests &amp; staff responses</button>`;
    h += this.feedbackCardHtml();
    const todayDetails = this.projectProgressHtml() + this.officeCoverageHtml();
    if (todayDetails) h += `<details class="explanation today-details" data-yard-detail="today-details"><summary>Details · project and office coverage</summary>${todayDetails}</details>`;
    chunk('Today', h);
    const backlog = adminBacklog(sim), worked = staffWorkCategories(sim, 1);
    h = `${this.teamLoadHtml()}<h3>Staff</h3><p class="note">${backlog.pending.length} administrative items waiting · ${backlog.lapsed.length} automatic defaults applied, not done by staff.</p>
      ${backlog.pending.length ? `<details><summary>Waiting work</summary><ul>${backlog.pending.map(r => `<li>${esc(r.label || r.kind)} · ${Math.max(0, sim.day - r.day)} days waiting</li>`).join('')}</ul></details>` : ''}<div class="list">`;
    for (const st of s.staff) {
      const ag = s.agents.find((a) => a.sid === st.id); const t = ag && ag.task && s.tasks.find((x) => x.id === ag.task);
      const doing = !ag ? 'Needs an office' : t ? esc(t.label) : ag.st === 'office' ? 'At the office' : ag.st === 'home' ? 'Returning to office' : ag.st;
      const ledger = staffLedger(sim, st);
      const shared = st.role === 'owner' && sim.companyOwner;
      const capTxt = ` · ${shared ? 'Company day: ' : ''}${ledger.used}m used · ${ledger.reserved}m reserved · ${ledger.available}m available${ledger.afterHours ? ` · ${ledger.afterHours}m after hours${shared ? ' here' : ''}` : ''}`;
      h += `<div class="item"><div class="grow"><b>${ROLES[st.role].name} · ${esc(st.name)}</b><small>${doing}${ag && ag.queue && ag.queue.length ? ` · ${ag.queue.length} queued` : ''}${capTxt} · ${st.wage ? money(st.wage, !Number.isInteger(st.wage)) + '/day' : 'unpaid'}</small></div>${st.role !== 'owner' ? `<button class="btn sm danger" data-a="cmd" data-cmd='${JSON.stringify({ type: 'fire', id: st.id })}'>Let go</button>` : ''}</div>`;
    }
    if (Object.keys(worked).length) h += `<div class="item"><div class="grow"><b>Worked today by role</b>${Object.entries(worked).map(([r, row]) => `<small>${esc(ROLES[r]?.name || r)} · ${Object.entries(row).map(([k,m]) => `${esc(k)} ${m}m`).join(' · ')}</small>`).join('')}</div></div>`;
    const focus = this.tutFocus();
    const roleWhy = { porter: 'Adds another 8h/day for unit preparation, cleaning and carts.', tech: 'Adds another 8h/day for repairs, including elevators and HVAC.', clerk: `Handles office shoppers so those ${OFFICE_SERVE_MIN}-minute services stop consuming Owner capacity.`, manager: 'Eight hours per day for policies and delegated inspections.' };
    h += `</div><h3>Hire</h3><div class="list">${['porter', 'tech', 'clerk', 'manager'].sort((a, b) => Number(b === this.hireRoleFocus) - Number(a === this.hireRoleFocus)).map((r) => { const E = sim.staffingEvidence(r); return `<div class="item"><div class="grow"><b>${ROLES[r].name} · ${money(ROLES[r].wage, true)}/day</b><small>${roleWhy[r]} ${esc(E.evidence)} </small><small>Last 7 days (observed, not promised): ${Object.entries(E.categories).map(([k,m]) => `${esc(k)} ${m}m`).join(' · ')}. Payroll ${money(E.monthlyWages)} per 30 employed days.</small>${this.spendingHtml(0, ROLES[r].wage, 'after hire')}</div><button class="btn ${r === 'porter' && focus && focus.tab === 'operate' ? 'pri pulse' : ''}" data-a="cmd" data-cmd='${JSON.stringify({ type: 'hire', role: r })}'>Hire</button></div>`; }).join('')}</div>
      <p class="note">Owner, Porters, Techs and Managers each have 8 work hours per day. Clerks work office hours and serve customers first. Each in-person office shopper costs the Owner ${OFFICE_SERVE_MIN} minutes without a Clerk. Employed at 7:00 AM: one daily wage accrues. Hire after 7:00 AM: first wage tomorrow. Letting someone go still owes today's wage already earned. Routine bills settle weekly.</p>`;
    if (sim.hasManager() || s.mgrLog.length) h += `<h3>Manager’s decisions</h3><div class="kv">${s.mgrLog.length ? s.mgrLog.slice(0, 8).map((l) => `<span>Day ${dayOf(l.t)} ${fmtTime(l.t)}</span><span>${esc(l.msg)}</span>`).join('') : '<span>No decisions yet</span><span></span>'}</div>`;
    chunk('Team', h);
    h = `<h3>Overlays</h3><div class="row wrap">${[['security', 'Security'], ['carts', 'Carts'], ['hvac', 'HVAC'], ['clean', 'Cleanliness'], ['power', 'Power'], ...(s.secure ? [['access','Access']] : [])].map(([k, n]) => `<button class="btn sm ${this.rend.overlay === k ? 'pri' : ''}" data-a="overlay" data-v="${k}">${n}</button>`).join('')}</div>`;
    if (this.rend.overlay === 'security') h += `<p class="note legend">Each patch shows a mark as well as a color. <b>No mark</b> (green): lit and on camera. <b>Dot</b> (blue): camera only. <b>One stripe</b> (yellow): lit only. <b>Cross</b> (red): dark and unwatched.</p><p class="note legend">The bar at each unit door is what thieves check. <b>Check</b> (green): the whole door front is lit or watched. <b>Half</b> (amber): partly covered, still a target. <b>Cross</b> (red): dark door, a target.</p><p class="note legend">A built gate and building-door keypads raise the security score tenants give the property, which makes ordinary break-ins a little rarer. They never choose which unit is hit and do not protect a dark door.</p>`;
    if (this.rend.overlay === 'clean') h += `<p class="note legend"><b>No mark</b> (green): clean. <b>One stripe</b> (amber): getting dirty. <b>Cross</b> (red): dirty - customers notice.</p>`;
    if (this.rend.overlay === 'hvac') h += `<p class="note legend"><b>Blue, no mark</b>: building has climate capacity. <b>Cross</b> (red): HVAC overloaded. <b>One stripe</b> (grey): no HVAC. Outlined boxes are climate units; filled circles are HVAC plants.</p>`;
    if (this.rend.overlay === 'carts') h += `<p class="note legend">Circles are cart corrals. <b>Check</b> (green): stocked. <b>One stripe</b> (amber): running low. <b>Cross</b> (red): empty. Small rings mark stranded or damaged carts.</p>`;
    if (this.rend.overlay === 'power') h += `<p class="note legend"><b>No mark</b> (green): powered. <b>Cross</b> (red): shut off because demand exceeds electrical service. Yellow squares are electrical services.</p>`;
    h += `<h3>Carts</h3><div class="list">`;
    for (const q of sim.objs('corral')) h += `<div class="item"><div class="grow"><b>${esc(q.name)}</b><small>${sim.cartsAt(q.id).length} available · target ${q.target || 2}</small></div><button class="btn sm" data-a="sel" data-v="${q.id}">Inspect</button></div>`;
    const str = s.carts.filter((q) => q.st === 'stranded' || q.st === 'damaged').length;
    h += `</div><p class="note">${s.carts.length} carts total · ${str} stranded or damaged.</p>`;
    h += `<h3>Policies</h3><div class="list">
      <div class="item"><div class="grow"><b>Porters recover carts</b><small>Porters return stranded carts to their corral</small></div><button class="toggle ${s.policies.porterCarts ? 'on' : ''}" data-a="policy" data-v="porterCarts" aria-label="Toggle"></button></div>
      <div class="item"><div class="grow"><b>Owner handles chores</b><small>When the office is quiet, hired staff get routine work first. The Owner fills unit-preparation, cleaning, cart and simple-repair gaps using available daily hours. Owner repairs are quick fixes in normal business play; HVAC and elevator repairs still need a Tech or vendor. Jobs wait when the Owner is busy or out of hours.</small></div><button class="toggle ${s.policies.ownerChores ? 'on' : ''}" data-a="policy" data-v="ownerChores" aria-label="Toggle"></button></div>
      <div class="item"><div class="grow"><b>Preventive maintenance</b><small>Techs service equipment before it fails</small></div><button class="toggle ${s.policies.preventive ? 'on' : ''}" data-a="policy" data-v="preventive" aria-label="Toggle"></button></div>${this.moveoutRuleItem()}${this.walkPolicyItem()}${sim.hasManager() ? [['mgrRound','Daily round (priorities)'],['managerVendor','Vendor escalation'],['managerCarts','Cart purchases'],['managerBands','New-tenant pricing'],['managerNotices','Lien notice handling']].map(([key,label]) => `<div class="item"><div class="grow"><b>${label}</b></div>${this.cmdBtn(s.policies[key] === false ? 'Off' : 'Manager', {type:'policy',key,v:s.policies[key] === false})}</div>`).join('') : ''}</div>`;
    chunk('Property', h);
    return this.sheet('Operate', `${s.staff.length} staff · ${tasks.length} tasks`, panesHtml('operate', this.panelView('operate'), C));
  }

  // GP-11 D: how upstairs units are priced against the ground floor
  upperPricingHtml() {
    const U = upperPricingSummary(this.sim); if (!U) return '';
    return `<div class="item upper-pricing"><div class="grow"><b>Upstairs units · ${U.leased} of ${U.units} leased</b><small>Stairs and lifts make upstairs units less convenient, so fewer shoppers sign for them; the local market rents them for about ${U.pct}% less than the same unit on the ground floor. ${U.mode === 'market' ? `Your upstairs units ask ${U.pct}% less than the rents above: they fill faster, for less per lease.` : `Your upstairs units ask the ground-floor rent: more per lease, but they fill more slowly.`} Existing leases keep their rent.</small><div class="row wrap">${Object.entries(UPPER_MODES).map(([k, label]) => this.cmdBtn(esc(label), { type: 'upperPricing', v: k }, U.mode === k ? 'pri' : '')).join('')}</div></div></div>`;
  }
  // GP-11 E: the Owner's standing answer to routine move-out requests (only matters without a Clerk or Manager)
  moveoutRuleItem() {
    const s = this.sim.s, cur = moveoutRule(s), staffed = s.staff.some((x) => x.role === 'clerk') || this.sim.hasManager();
    const sz = sizeRule(s);
    return `<div class="item moveout-rule"><div class="grow"><b>Move-out requests</b><small>${esc(MOVEOUT_RULES[cur].text)}${staffed ? ' Your Clerk or Manager answers them while employed, using the retention policy.' : ''}</small><div class="row wrap">${Object.entries(MOVEOUT_RULES).map(([k, r]) => this.cmdBtn(esc(r.label), { type: 'policy', key: 'moveoutRule', v: k }, cur === k ? 'pri' : '')).join('')}</div></div></div>
      <div class="item size-rule"><div class="grow"><b>Sizing questions at the counter</b><small>${esc(SIZE_RULES[sz].text)}${staffed ? ' Your Clerk or Manager answers them while employed.' : ''}</small><div class="row wrap">${Object.entries(SIZE_RULES).map(([k, r]) => this.cmdBtn(esc(r.label), { type: 'policy', key: 'sizeRule', v: k }, sz === k ? 'pri' : '')).join('')}</div></div></div>`;
  }
  // ------------------------------------------------------------ BUSINESS
  // OCS-07B: the property walk policy and what the last walk found
  walkPolicyItem() {
    const sim = this.sim, w = walkSummary(sim); if (!w.on) return '';
    const next = WALK_FREQ[(WALK_FREQ.indexOf(w.freq) + 1) % WALK_FREQ.length], who = ROLES[w.who].name;
    const skipText = (L) => L.skipped.length ? ` · ${L.skipped.length} not checked (${[...new Set(L.skipped.map((x) => x.why))].join(', ')})` : '';
    const o = w.open, L = w.last;
    const status = o ? (o.state === 'waiting' ? `Today's walk is waiting${o.why ? ': ' + esc(o.why) : ''}` : `Walk ${o.state === 'paused' ? 'paused' : 'under way'}: ${o.i} of ${o.total} checked · ${o.min}m · ${o.found} found${o.state === 'paused' && o.why ? ' · ' + esc(o.why) : ''}`)
      : L ? (L.state === 'done' ? `Last walk, day ${L.day}: ${L.checked} of ${L.total} checked in ${L.min}m · ${L.found} found${esc(skipText(L))}` : `Last walk, day ${L.day}: not done (${esc(L.why || 'closed')})`)
      : (w.freq === 'off' ? 'Walks are off' : 'First walk at 8 AM');
    const help = w.freq === 'off' ? 'Walks are off. Worn equipment and dirt are found only when they fail outright or a customer complains.' : `The ${who} checks each light, camera, door, gate, HVAC unit, elevator, restroom and area at 8 AM when free: 1 minute each, plus 1 for each problem found. Failures below 20% are reported at once.`;
    const adv = walkAdvice(sim); // OPS-01: the designated walker can never walk here; say so and offer the walkers this property has
    const advice = adv ? `<div class="walk-advice" role="note"><small><b>${esc(adv.text)}</b> ${esc(adv.next)}</small>${adv.options.length ? `<div class="row wrap">${adv.options.map((r) => this.cmdBtn(`${ROLES[r].name} walks`, { type: 'policy', key: 'walker', v: r }, 'pri')).join('')}</div>` : ''}</div>` : '';
    return `<div class="item" aria-label="Property walk" data-walk-item><div class="grow"><b>Property walk</b><small>${help}</small><small style="display:block;margin-top:4px">${status}</small>${advice}</div><div class="row wrap">${this.cmdBtn(WALK_FREQ_LABEL[w.freq], { type: 'policy', key: 'walk', v: next })}${this.cmdBtn(who, { type: 'policy', key: 'walker', v: WALKERS[(WALKERS.indexOf(w.who) + 1) % WALKERS.length] })}</div></div>`;
  }
  cmdBtn(label, cmd, cls = '', dis = false) { return `<button class="btn sm ${cls}" data-a="cmd" data-cmd='${JSON.stringify(cmd).replace(/'/g, '&#39;')}' ${dis ? 'disabled' : ''}>${label}</button>`; }
  stagePill(L) {
    const st = this.sim.stageOf(L), cls = { current: 'g', pastdue: 'a', plan: 'b', delinquent: 'r', lien: 'r', notice: 'r', auction: 'r' }[L.status] || 'a';
    return `<span class="pill ${cls}">${st}</span>`;
  }
  shopReportHtml() { // Office Retail A1: display-only retail section beside the monthly report (live 30 days)
    const S = this.sim.s.shop && shopSummary(this.sim); if (!S) return '';
    return `<p class="note shop-report"><b>Shop, last 30 days:</b> ${fmtC(S.revC)} sales · ${fmtC(S.cogsC)} cost of goods · ${fmtC(S.marginC)} gross margin · ${fmtC(S.feeC)} delivery fees · ${S.units} items · ${fmtC(S.lostC)} lost at your prices · stock ${fmtC(S.invC)} at cost.</p>`;
  }
  reportHtml() {
    const sim = this.sim, s = sim.s, R = s.mkt && s.mkt.reports[s.mkt.reports.length - 1];
    if (!R) return sim.pressureOn() || s.mode !== 'tutorial' ? `<h3>Monthly report</h3><p class="note">Your first report card arrives on Day ${Math.max(31, Math.ceil((sim.day - 1) / 30) * 30 + 1)}: a grade, what changed, and the top things to fix.</p>` : '';
    const chg = (a, b, f) => b == null ? '' : ` <span class="${a >= b ? 'up' : 'down'}">${a >= b ? '▲' : '▼'} ${f(Math.abs(a - b))}</span>`;
    const L = R.lost || {}; const lostN = Object.values(L).reduce((a, b) => a + b, 0);
    const periods = monthlyReportPeriods(R);
    const reportDates = periods.legacy ? `Saved legacy report · generated ${Number.isInteger(R.day) ? `Day ${R.day}` : 'date not recorded'}. Financial dates were not recorded. Shopper counts: ${periodText(periods.shoppers)} (legacy window; original totals retained).` : `Saved report · completed ${periodText(periods.financial)} · generated Day ${R.day}. Shopper totals and operating result use this completed period; occupancy and monthly lease rent are snapshots at generation.`;
    return `<h3>Monthly report · Month ${R.month}</h3><p class="note">${esc(reportDates)}</p><div class="report"><div class="grade g${R.grade}">${R.grade}</div><div class="rgrow">
      <div class="kv"><span>Occupancy</span><span>${pct(R.occ)} (${R.occN}/${R.units})</span><span>Monthly lease rent</span><span>${money(R.roll)}${chg(R.roll, R.rollPrev, money)}</span><span>Operating result (rent minus running costs)</span><span class="${R.contrib < 0 ? 'neg' : ''}">${money(R.contrib)}</span><span>Reputation</span><span>${pct(R.rep)}${chg(R.rep, R.repPrev, pct)}</span><span>Reviews</span><span>${R.rating != null ? R.rating.toFixed(1) + ' ★' : 'Not enough yet'}</span><span>Leases / move-outs</span><span>${R.leases} / ${R.moveouts}</span>${R.upkeep != null ? `<span>Upkeep</span><span class="${R.upkeep < 6 ? 'neg' : ''}">${R.upkeep}/10</span><span>Growth</span><span>${R.growPts}/15</span>` : ''}<span>Unconverted shoppers</span><span>${lostN}</span></div>${R.stale ? `<p class="note">${R.stale} job${R.stale > 1 ? 's' : ''} waiting 2+ days.</p>` : ''}${R.upkeep != null ? `<p class="note">Monthly lease rent ${R.growth >= 0 ? '+' : ''}${Math.round(R.growth * 100)}% over 3 months.</p>` : ''}${(() => { const ti = this.g.tierInfo && careerEligibility(s).eligible && this.g.tierInfo(), nx = ti && ti.next; return nx ? `<p class="note goalnote"><b>Next goal: ${esc(nx.name)}.</b> Career lease rent ${money(ti.roll)} of ${money(nx.roll)}/mo (${Math.round(Math.min(1, ti.roll / nx.roll) * 100)}%)${nx.props > 1 ? `, career properties ${ti.n} of ${nx.props}` : ''}. Unlocks ${nx.perks.map(esc).join('; ')}.</p>` : ''; })()}
      <small class="note">${esc(R.season)}${R.comps.length ? ' · Competing with ' + esc(R.comps.join(', ')) : ''}</small></div></div>
      ${R.sug.length ? `<div class="list sug">${R.sug.map((t, i) => `<div class="item"><span class="num">${i + 1}</span><div class="grow">${esc(adviceToday(priceAdviceText(climateSuggestionText(t)), sim))}</div></div>`).join('')}</div>` : '<p class="note">Nothing urgent. Keep it up.</p>'}` + this.monthReviewHtml(R) + this.shopReportHtml();
  }
  // GP-11 B: the month in money (cash is not profit; available is what is left after bills and the reserve) and why rent changed.
  monthReviewHtml(R) {
    const X = R.gp11; if (!X) return '';
    const C = X.cash, P = X.pos, r = X.roll;
    const sgn = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + money(Math.abs(v));
    const extra = [C.build ? `${money(C.build)} construction` : '', C.debt ? `${money(C.debt)} loan payments and interest` : '', C.borrowed ? `${money(C.borrowed)} borrowed` : ''].filter(Boolean).join(' · ');
    const rollLine = r ? `${sgn(r.added)} from ${r.nIn} new lease${r.nIn === 1 ? '' : 's'} · ${sgn(-r.lost)} from ${r.nOut} move-out${r.nOut === 1 ? '' : 's'}${r.nChg ? ` · ${sgn(r.changed)} from ${r.nChg} rent change${r.nChg === 1 ? '' : 's'}` : ''}` : 'This is the first review: next month compares lease by lease.';
    return `<details class="explanation month-review" data-yard-detail="month-review" open><summary>The month in money</summary>
      <div class="kv"><span>Cash in</span><span>${money(C.in)}</span><span>Cash out</span><span>${money(C.out)}</span><span>Net cash change</span><span class="${C.net < 0 ? 'neg' : ''}">${sgn(C.net)}</span></div>
      ${extra ? `<p class="note">Cash out includes ${esc(extra)}. These change cash but not the operating result above.</p>` : '<p class="note">No construction, loan payments or borrowing this month: cash moved with the operating result and bill timing.</p>'}
      <div class="kv"><span>Cash at review</span><span>${money(P.cash)}</span><span>Bills already owed</span><span>${money(P.committed)}</span><span>Recommended reserve</span><span>${money(P.reserve)}</span><span>Available to spend</span><span class="${P.available < 0 ? 'neg' : ''}">${money(P.available)}</span>${X.debt ? `<span>Debt owed</span><span>${money(X.debt)}</span>` : ''}</div>
      <p class="note"><b>Why monthly lease rent changed:</b> ${esc(rollLine)}.${X.leaving ? ` Move-outs: ${esc(X.leaving)}.` : ''}</p></details>`;
  }
  // GP-11 A: optional decisions for an established property, each with both sides. Live, read-only.
  decisionsHtml() {
    // GP-12B: each decision can be set aside ("Not now") for REVIEW_DAYS days or until its numbers change a lot; acting on one
    // is recognised and the decision rests for the same interval.
    const L = decisionLifecycle(this.sim), D = L.open; if (!D.length && !L.deferred.length && !L.done.length) return '';
    const open = D.length ? `<div class="list mgmt-decisions">${D.map((d) => `<div class="item mgmt-decision" data-decision="${esc(d.key)}"><div class="grow"><b>${esc(d.title)}</b><small>${esc(d.why)}</small><small class="tradeoff"><b>Trade-off:</b> ${esc(d.tradeoff)}</small></div><div class="row wrap">${this.briefActHtml(d)}${this.cmdBtn('Not now', { type: 'decision', key: d.key, op: 'defer' })}</div></div>`).join('')}</div>` : '<p class="note">Nothing new to decide right now.</p>';
    const done = L.done.map((e) => `<div class="item mgmt-decision-done" data-decision="${esc(e.key)}"><div class="grow"><b>✓ ${esc(e.what)} on Day ${e.day}</b><small>${esc(e.name)} will not be raised again before Day ${e.untilDay}, and then only if it still applies.</small></div></div>`).join('');
    const later = L.deferred.map((e) => `<div class="item mgmt-decision-later" data-decision="${esc(e.key)}"><div class="grow"><b>${esc(e.name)} · set aside</b><small>Back on Day ${e.untilDay} if it still applies, or sooner if the numbers change a lot (it was ${esc(e.magTxt)}).</small></div><div class="row wrap">${this.cmdBtn('Bring back', { type: 'decision', key: e.key, op: 'restore' })}</div></div>`).join('');
    return `<h3>Decisions to consider</h3><p class="note">Optional. Each one is a real trade-off from your property's own numbers; doing nothing is always allowed. "Not now" sets one aside for ${REVIEW_DAYS} days.</p>${open}${done || later ? `<div class="list mgmt-decisions-rest">${done}${later}</div>` : ''}`;
  }
  advertisingHtml() {
    const sim = this.sim, s = sim.s, active = sim.activeAd();
    const recent = (s.mkt.adHistory || []).slice(-1)[0];
    const roi = (a) => a ? (a.revenue || 0) - (a.cost || 0) : 0;
    let h = '<h3>Advertising</h3>';
    if (active) {
      const net = roi(active), days = Math.max(0, active.until - sim.day + 1);
      h += '<div class="item"><div class="grow"><b>' + esc(active.label) + '</b><small>' + days + ' day' + (days === 1 ? '' : 's') + ' left · ' + (active.inquiries || 0) + ' ad-attributed shopper' + ((active.inquiries || 0) === 1 ? '' : 's') + ' · ' + (active.leases || 0) + ' attributed lease' + ((active.leases || 0) === 1 ? '' : 's') + ' · attributed first-month rent ' + money(active.revenue || 0) + ' vs ' + money(active.cost || 0) + ' spend</small></div><span class="pill ' + (net >= 0 ? 'g' : 'a') + '">' + (net >= 0 ? '+' : '') + money(net) + ' vs spend</span></div>';
      h += '<p class="note">' + AD_RESULT_SCOPE + ' A campaign cannot fix bad pricing, no vacancy, poor access or weak reviews.</p>';
    } else {
      const ready = sim.objs('unit').filter((u) => u.cstate === 'operating' && u.commercial === 'ready' && !u.blocked);
      const bySize = {};
      for (const u of ready) (bySize[u.size] ||= []).push(u);
      h += '<p class="note">Ads create more shoppers, not guaranteed leases. Focus on a size you actually have vacant and competitively priced. The simple break-even below is campaign cost ÷ the new-tenant rent of the units you have ready (standard or climate).</p><div class="list">';
      h += '<div class="item"><div class="grow"><b>Local search · 30 days</b><small>+45% shopper traffic across all sizes · $500. Best when several sizes have vacancy.</small>' + this.spendingHtml(500, 0, 'after campaign') + '</div>' + this.cmdBtn('Run $500', { type: 'ad', kind: 'local' }, '', !s.open) + '</div>';
      for (const sz of Object.keys(MARKETS[s.market.id].demand)) {
        const units = bySize[sz] || [];
        h += '<div class="item"><div class="grow"><b>Target ' + esc(sz) + ' · 30 days</b><small>+150% ' + esc(sz) + ' shopper traffic · $250 · ' + units.length + ' rent-ready now · ' + adBreakEvenText(s, sz, units, 250) + '</small>' + this.spendingHtml(250, 0, 'after campaign') + '</div>' + this.cmdBtn('Run $250', { type: 'ad', kind: 'size', target: sz }, '', !s.open) + '</div>';
      }
      h += '</div>';
      if (recent) {
        const net = roi(recent);
        h += '<p class="note"><b>Last campaign:</b> ' + esc(recent.label) + ' · ' + (recent.inquiries || 0) + ' ad-attributed shopper' + ((recent.inquiries || 0) === 1 ? '' : 's') + ' · ' + (recent.leases || 0) + ' attributed lease' + ((recent.leases || 0) === 1 ? '' : 's') + ' · ' + money(recent.revenue || 0) + ' attributed first-month rent against ' + money(recent.cost || 0) + ' spend (' + (net >= 0 ? '+' : '') + money(net) + '). ' + AD_RESULT_SCOPE + '</p>';
      }
    }
    return h;
  }

  marketHtml() {
    const sim = this.sim, s = sim.s; if (!sim.pressureOn()) return '';
    let h = `<h3>Your market</h3><div class="list">`;
    { const dn = demandNote(sim); if (dn) h += `<div class="item demand-note"><div class="grow"><b>Local demand</b><small>${esc(dn)}</small></div></div>`; } // GP-11 C
    const sv = sim.season(), cal = sim.calendar(), wv = activeWaves(sim.day)[0]; h += `<div class="item"><div class="grow"><b>${esc(cal.seasonLabel)} · ${esc(sim.seasonName())}${wv && sim.seasonShaped() ? ' · ' + esc(wv.label) : ''}</b><small>Shopper traffic is ${sv >= 1 ? 'up' : 'down'} ${Math.round(Math.abs(sv - 1) * 100)}% vs. an average month. Costs have risen ${Math.round((sim.costIdx() - 1) * 1000) / 10}% and market rents ${Math.round((sim.rentIdx() - 1) * 1000) / 10}% since Day 1.</small></div></div>`;
    for (const c of s.mkt.comp) {
      const open = sim.day >= c.opens;
      h += `<div class="item"><div class="grow"><b>${esc(c.name)} · ${c.dist} mi away</b><small>${open ? `Open since Day ${c.opens}. Charges about ${Math.round((1 - c.price) * 100)}% under market and is taking ~${Math.round(sim.compShare() * 100 / Math.max(1, sim.openComps().length))}% of local shoppers. A strong reputation limits that; tenants paying well above their price are more likely to leave.` : `Under construction, opens Day ${c.opens}. Expect it to undercut market rents by ~${Math.round((1 - c.price) * 100)}%.`}</small></div><span class="pill ${open ? 'r' : 'y'}">${open ? 'Open' : 'Coming'}</span></div>`;
    }
    if (!s.mkt.comp.length) h += `<div class="item"><div class="grow"><b>No direct competitors yet</b><small>Developers watch busy markets. A new facility nearby would take shoppers and push prices down.</small></div></div>`;
    h += `</div>`;
    return h;
  }
  // MI R2 Prices: why shoppers didn't sign sits beside the rent steppers; the all-time lost-demand figures fold in here.
  whyShoppersHtml() {
    const sim = this.sim, s = sim.s;
    let h = '';
    if (sim.pressureOn()) {
    const lost = sim.lostRecent(30); const tot = Object.values(lost).reduce((a, b) => a + b, 0);
    const WHY = { noReady: ['Nothing ready to rent', 'Review the requested size: occupied/reserved, unfinished, not-yet-prepared and blocked units are different causes. Check access and unit preparation before expanding.'], noSize: ['Size not offered', 'No suitable ready unit of the requested size was available. Review inventory and repeated size demand before building.'], noClimate: ['Needed climate control', 'Review ready climate inventory and existing HVAC capacity/eligibility before adding climate units.'], price: ['Too expensive', 'This shopper rejected the new-tenant rent. Compare market rents and quality; one refusal does not require a price cut.'], competitor: ['Went to a competitor', 'A cheaper facility nearby. Close the price gap or out-compete on quality.'], convenience: ['Inconvenient', 'Long walks, cart shortages or elevator waits.'], reputation: ['Put off by reputation', 'Low reputation and reviews. Fix what customers complain about.'], shopping: ['Kept shopping', 'Normal: some shoppers always compare.'], ownerDeferred: ['Owner deferred returning request', 'The customer asked about another unit. You chose not to pursue the existing prospect opportunity; no new lease was signed.'], ownerHeld: ['Unit was held (earlier test version)', 'Recorded by a test version that could hold the last suitable unit for a returning customer. Units are no longer held.'], approach: ['Could not reach the office in time', 'Check public parking, gate queues and the route to the office before advertising or adding more units.'], service: ['Gave up waiting at the office', 'Check office coverage, hours and Owner capacity. A Clerk serves during office hours; hiring does not recover departed shoppers.'] };
    h += `<h3>Why shoppers didn't sign · rolling 30-day window</h3><p class="note">${periodText(rollingShopperPeriod(sim.day))} · today so far. Recorded losses across all sizes and climate preferences; separate from the saved monthly report.</p>`;
    if (!tot) h += `<p class="note">No lost shoppers in the last 30 days.</p>`;
    else h += `<div class="list">${Object.entries(lost).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const w = WHY[k] || [k, '']; return `<div class="item"><div class="grow"><b>${w[0]}</b><small>${w[1]}</small></div><b class="num">${n}</b></div>`; }).join('')}</div>`;
    }
    const lostAll = Object.entries(s.lost).sort((a, b) => b[1] - a[1]);
    if (lostAll.length) h += `<details class="explanation lost-all" data-yard-detail="lost-all"><summary>All recorded lost demand · since Day 1</summary><div class="kv">${lostAll.map(([k, v]) => `<span>${LOST[k] || k}</span><span>${v}</span>`).join('')}</div></details>`;
    return h;
  }
  reviewsHtml() {
    const sim = this.sim, s = sim.s; if (!sim.pressureOn()) return '';
    let h = '';
    const rv = (s.mkt.reviews || []).slice(-3).reverse(); const r = sim.rating();
    h += `<h3>Reviews${r != null ? ` · ${r.toFixed(1)} ★` : ''}</h3>`;
    h += rv.length ? `<div class="list">${rv.map((x) => `<div class="item"><div class="grow"><b class="stars">${'★'.repeat(x.stars)}<i>${'★'.repeat(5 - x.stars)}</i></b><small>"${esc(x.text)}" · ${esc(x.name)}, Day ${dayOf(x.t)}</small>${reviewRemedy(x.dim) ? `<small>Property-wide feedback · ${esc(reviewRemedy(x.dim))} Exact complaint locations are in Customer feedback.</small>` : ''}</div></div>`).join('')}</div><p class="note">About 40% of shoppers look online first. Good reviews bring more of them in; bad ones turn them away.</p>` : `<p class="note">Tenants post reviews over time. Scores use tenant satisfaction and property-wide service measures; reviews do not record an exact fault location.</p>`;
    return h;
  }
  personHtml(l,links=true) {
    const s=this.sim.s,t=s.tenants[l.tenant],u=s.objects[l.unit];
    if(!t || !u) return '';
    const p=profile(t,l),last=l.connection?.last;
    const voice=t.cramped?'I could use more room.':l.rentNotice?'What will my next rate be?':p.voice;
    const notes=[voice,priorities(t,l)+(t.cramped?' · tight fit':''),...explain(l)];
    if(last)notes.push(last.note+(last.returned?' · Back day '+last.returned:''));
    return `<div class="tenant-story"><b>${esc(t.name)} · ${u.num} · ${pct(t.sat)} satisfied</b>
      <p>${p.personality} · ${p.life} · ${p.kit}</p>
      ${notes.map(x=>`<p>${esc(x)}</p>`).join('')}
      ${links?`<button class="btn sm" data-a="yardUnit" data-v="${u.id}">Inspect unit ${u.num}</button>`:''}</div>`;
  }
  personCard(id,back=false) {
    const sim=this.sim,s=sim.s,l=s.leases[id];
    if(!l || !s.tenants[l.tenant] || s.objects[l.unit]?.lease!==l.id)return;
    const u=s.objects[l.unit],t=s.tenants[l.tenant],d=detail(s,l),p=d.p;
    this.deskMemory ||= new WeakMap();
    this.deskMemory.set(s,{...this.deskMemory.get(s),lease:l,page:'people'});
    const account=accountFor(s,id),story=account&&chapter(s,account);
    const last=l.connection?.last;
    const log=account?.events||[];
    const events=log.concat(Object.values(account?.bookmark?.memory||{}).filter(m=>
      !log.some(e=>e.kind===m.kind&&e.leaseId===m.leaseId&&e.day===m.day&&e.note===m.note)))
      .filter(e=>e.leaseId===id).sort((a,b)=>b.day-a.day||(b.minute||0)-(a.minute||0));
    const moves=this.moveQuiet===sim.day||!this.careEnabled()?[]:movingOffers(sim).filter(q=>q.unit===u.num);
    const call=this.careEnabled()?tenantCalls(sim).find(q=>q.unit===u.num):null;
    const action=(a,v,text)=>`<button class="btn pri" data-a="${a}" data-v="${v}">${text}</button>`;
    const primary=call?action('careOpen',call.id,'Review call'):moves.length?action('moving',moves.length===1?moves[0].key:'list','Offer help'):
      t.sat<.72||l.reading?.low<.72||l.rentNotice?action('peopleInspect',u.id,'Inspect unit'):'<small>No action needed</small>';
    const bars=d.measurements.map(([k,v])=>{
      const measured=Number.isFinite(v), flag=k==='Space'||k==='Protection';
      const text=!measured?'—':k==='Space'?'Tight fit':k==='Protection'?(v?'Separated':'Together'):pct(v);
      return `<div class="measure"><span>${k}</span>${measured&&!flag?`<meter aria-label="${k}" min="0" max="1" value="${v}"></meter>`:'<span></span>'}<b>${text}</b></div>`;
    }).join('');
    this.pauseForPopup('modal');
    const box=this.$('modal');
    box.innerHTML=`<div class="modal-bg"><section class="modal move-panel tenant-card" role="dialog" aria-modal="true" aria-label="Tenant record">
      <h2 tabindex="-1">${esc(t.name)} · ${u.num}</h2><div class="move-body">
      ${story?`<article class="chapter"><small>${esc(this.g.company.props[this.g.company.active].name)} · F${1+(u.f||0)}</small>
      <h3>${esc(story.title)}</h3><p>${esc(story.line)}</p>
      <button class="btn" data-a="followAccount" data-on="${account.bookmark?0:1}" data-back="${+back}" data-v="${id}"${this.ptAttr(this.g.company.active)}>${account.bookmark?'Stop following':'Follow in Career Stories'}</button>
      ${this.rhythm?.available()? `<button class="btn" data-a="watchReturn" data-v="${id}"${this.ptAttr(this.g.company.active)}>${this.rhythm.watch?.rental===l?'Cancel return watch':'Pause at next storage visit · '+esc(String(u.num))}</button>`:''}
      ${this.rhythm?.available()&&this.careEnabled()&&!moves.length?`<button class="btn" data-a="watchPerson" data-v="${id}"${this.ptAttr(this.g.company.active)}>${this.rhythm.watch===account?'Stop watching this tenant':'Pause at their next moving offer here'}</button>`:''}
      ${ambitions(this,account,id,esc,back)}<button class="btn" data-a="careerStory">All stories</button></article>`:''}
      <h3>Who</h3><b>${p.personality} · ${p.life}</b><p>“${t.cramped?'I could use more room.':l.rentNotice?'What will my next rate be?':p.voice}”</p>
      <p>${u.size} · $${l.rent}/mo · $${Math.round(sim.marketRent(u))} market · ${Math.max(0,sim.day-l.start)} days</p>
      <p>Unit work & visits · ${d.visits}</p>
      <h3>Belongings</h3><p>${d.items.join(' · ')}</p><p>Room · ${esc(d.placement)} · ${p.kit} ${d.location}. Cart loading does not rearrange the room.</p>
      <h3>Satisfaction · ${pct(t.sat)}</h3><p>Extra weight · ${priorities(t,l)}</p>
      ${explain(l).map(x=>`<p>${esc(x)}</p>`).join('')}${bars}<small>Latest scored observations · — means unmeasured. Protection refers to room placement.</small>
      <h3>Memory</h3>${last?`<p>Day ${last.day} · ${esc(last.note)}${last.returned?' · Back day '+last.returned:''}</p>`:''}
      ${events.filter(e=>e.kind!=='help'||e.note!==last?.note).map(e=>`<p>Day ${e.day}${Number.isInteger(e.minute)?' · '+fmtTime(e.minute):''} · ${esc(e.note)}</p>`).join('')||(!last?'No recent entries for this rental.':'')}
      </div><footer><button data-a="${back?'careerStory':'modalClose'}">Back</button>${primary}</footer></section></div>`;
    box.querySelector('h2').focus({preventScroll:true});
  }
  peopleHtml() {
    const s=this.sim.s, mode=this.peopleMode||'recent';
    const active=Object.values(s.leases).filter(l=>s.tenants[l.tenant] && s.objects[l.unit]);
    if(!active.length)return '';
    const sat=l=>s.tenants[l.tenant].sat;
    const risk=l=>sat(l)<.72;
    const here=new Set(present(s).map(a=>a.tenant));
    const moves=this.moveQuiet===this.sim.day || !this.careEnabled()?[]:movingOffers(this.sim);
    const groups=[
      ['recent','Attention',active],
      ['risk','Below 72%',active.filter(risk)],
      ['here','On site',active.filter(l=>here.has(l.tenant))],
      ['back','Returned',active.filter(l=>l.connection?.last?.returned)],
      ['cost','Rent value',active.filter(l=>l.reading?.lowest==='value'||l.rentNotice)],
      ['site','Facility',active.filter(l=>l.reading?.low<.72 && l.reading.lowest!=='value')]
    ];
    const decisions=new Set((this.careEnabled()?tenantCalls(this.sim):[]).map(x=>x.unit));
    const service=new Set(moves.map(x=>x.unit));
    const rank=l=>decisions.has(s.objects[l.unit].num)||l.status!=='current'||l.rentNotice?0:
      l.connection?.last?.returned>=this.sim.day-6?1:risk(l)?2:service.has(s.objects[l.unit].num)?3:4;
    const counts=new Map();
    for(const l of active)if(l.reading)counts.set(l.reading.lowest,1+(counts.get(l.reading.lowest)||0));
    const list=(groups.find(g=>g[0]===mode)||groups[0])[2];
    const recent=l=>Math.max(l.reading?.day||0,l.outcome?.day||0,l.connection?.last?.returned||0);
    list.sort((a,b)=>mode==='risk'?sat(a)-sat(b):mode==='back'?b.connection.last.returned-a.connection.last.returned:rank(a)-rank(b)||(rank(a)===2?sat(a)-sat(b):recent(b)-recent(a))||sat(a)-sat(b));
    const start=Math.min(this.peoplePage||0,Math.floor(Math.max(0,list.length-1)/5)*5);
    const nav=(k,label)=>`<button class="btn sm" data-a="peoplePage" data-v="${k}">${label}</button>`;
    const sites=(this.g.company?.props||[]).map(({name,sim},i)=>{
      if(sim===this.sim)return '';
      const n=Object.values(sim.s.tenants).filter(t=>t.sat<.72 && sim.s.leases[t.lease]).length;
      return n?`<button class="btn sm" data-a="peopleSite" data-v="${i}"${this.ptAttr(i)}>${esc(name)} · ${n} below 72%</button>`:'';
    }).join('');
    return `<section class="tenant-focus"><h3>People behind the doors</h3>
      <p class="note">Below 72% satisfaction, moving out becomes more likely. A visit counts for 18%, a monthly rent and security check for 4%. Priorities give a reading extra weight.</p>
      <details data-yard-detail="people-trends"><summary>Property trends · ${active.length} rentals</summary>
      <p>Below 72% · ${groups[1][2].length} / 72–89% · ${active.filter(l=>sat(l)>=.72&&sat(l)<.90).length} / 90%+ · ${active.filter(l=>sat(l)>=.9).length}</p>
      <p>Weakest readings · ${[...counts].map(([k,n])=>k+' '+n).join(' · ')||'None yet'}</p>
      <p>Active rentals with a recorded service return in 30 days · ${active.filter(l=>(l.connection?.lastReturn||l.connection?.last?.returned)>this.sim.day-30).length}</p></details>
      ${movingEntry(moves)}
      <div class="row wrap">${groups.map(([id,label,rows])=>`<button class="btn sm ${mode===id?'pri':''}" aria-pressed="${mode===id}" data-a="peopleMode" data-v="${id}">${label} · ${rows.length}</button>`).join('')}</div>
      ${list.slice(start,start+5).map(l=>{
        const t=s.tenants[l.tenant],p=profile(t,l);
        const d=detail(s,l),m=l.connection?.last;
        const mark=decisions.has(s.objects[l.unit].num)?'Call · ':service.has(s.objects[l.unit].num)?'Moving help · ':l.rentNotice?'Rate notice · ':'';
        return `<button class="person-row" data-a="personCard" data-v="${l.id}"${this.ptAttr(this.g.company.active)}><b>${mark}${esc(t.name)} · ${s.objects[l.unit].num} · ${pct(t.sat)}</b>
          <span>${p.life} · ${d.weak==='awaiting review'?d.weak:'Weakest · '+d.weak}</span>
          <small>${m?'Day '+m.day+' · '+esc(m.note)+(m.returned?' · Back day '+m.returned:''):p.kit+' · '+d.location}</small></button>`;
      }).join('')||'<p>No matching rentals here.</p>'}
      <div class="row wrap">${start?nav(start-5,'Previous'):''}${start+5<list.length?nav(start+5,'Next rentals'):''}</div>
      ${sites?`<details data-yard-detail="people-sites"><summary>Other properties needing attention</summary>${sites}</details>`:''}</section>`;
  }
  collectionsHtml() { // GDD §36 · MI R2 Tenants: accounts and collections as one list, sorted by the action needed
    const sim = this.sim, s = sim.s, P = s.policies, day = sim.day;
    const need = (L) => ({ auction: 0, notice: 1 }[L.status] ?? (['pastdue', 'delinquent', 'lien'].includes(L.status) && day - L.dueSince >= 30 ? 2 : { delinquent: 3, lien: 3, pastdue: 4, plan: 5 }[L.status] ?? 6));
    const late = Object.values(s.leases).filter((L) => L.status !== 'current').sort((a, b) => need(a) - need(b) || a.dueSince - b.dueSince);
    const lateIds = new Set(late.map((L) => L.id));
    const order = ['pastdue', 'plan', 'delinquent', 'lien', 'notice', 'auction'];
    const accounts = Object.values(s.customerAccounts || {});
    const accountOf = new Map(); for (const a of accounts) for (const id of a.leaseIds || []) accountOf.set(id, a);
    const history = (a) => { const events = (a?.events || []).slice(-5).reverse(); return events.length ? `<details class="acct-history"><summary>Account history</summary><ul>${events.map(e => `<li>Day ${e.day}: ${esc(e.note)}</li>`).join('')}</ul></details>` : ''; };
    let h = `<h3>Collections and customer accounts</h3>`;
    const people=s.tenantExperience===2 && this.panelView('business')==='Tenants'?this.peopleHtml():'';
    if(!late.length)h+=people;
    h += `<div class="ladder">${order.map((k) => { const n = late.filter((L) => L.status === k).length; return `<div class="rung ${n ? 'on' : ''}"><b>${n}</b><small>${sim.stageOf({ status: k })}</small></div>`; }).join('')}</div>`;
    h += `<p class="note">Missed payments move through past due, behind on rent (unit locked at 15 days), lien-eligible (30 days), a 14-day lien notice (the legal notice for unpaid rent), then the Saturday auction.${late.length ? '' : ' Every tenant is current.'}</p>`;
    const rows = [];
    for (const L of late) {
      const u = s.objects[L.unit], tn = s.tenants[L.tenant]; if (!u) continue;
      const d = day - L.dueSince, acts = [];
      if (['pastdue', 'delinquent', 'lien'].includes(L.status) && d >= 30) acts.push(this.cmdBtn('Lien notice', { type: 'collect', op: 'notice', lease: L.id }, 'pri'));
      if (['pastdue', 'delinquent', 'lien', 'notice'].includes(L.status) && !L.planTried) acts.push(this.cmdBtn('Offer plan', { type: 'collect', op: 'plan', lease: L.id }));
      if (L.fees > 0) acts.push(this.cmdBtn('Waive fees', { type: 'collect', op: 'waive', lease: L.id }));
      if (u.overlock && L.status !== 'auction') acts.push(this.cmdBtn('Unlock unit', { type: 'collect', op: 'unlock', lease: L.id }));
      if (L.status === 'auction') acts.push(this.cmdBtn('Pull from auction', { type: 'collect', op: 'hold', lease: L.id }));
      const when = L.status === 'notice' ? ` · auction eligible Day ${L.noticeUntil}` : L.status === 'auction' ? ` · auction Day ${L.auctionDay}, 10 AM` : L.status === 'plan' ? ` · balance due Day ${L.planDue}` : '';
      let planDetails = '';
      if (L.status === 'plan') {
        const billDay = Math.max(L.nextBill, firstFinancialDay(sim));
        const projected = billDay <= L.planDue
          ? `<br>${money(L.rent)} rent bills on Day ${billDay}. Projected balance due Day ${L.planDue}: <strong>${money(sim.owed(L) + L.rent)}</strong>.`
          : '';
        planDetails = `<div class="plan-balance"><small>Regular rent still bills during the plan.${projected}</small></div>`;
      }
      // Consequence lines state the action's mechanical effect only (MI R2 §5).
      const acc = accountOf.get(L.id), others = (acc?.leaseIds || []).filter((id) => id !== L.id).map((id) => s.leases[id]).filter(Boolean);
      const accountLine = others.length ? `<small class="acct-units">Same customer account (${esc(acc.name)}): ${others.map((o) => `Unit ${esc(String(s.objects[o.unit]?.num ?? o.unit))} · ${lateIds.has(o.id) ? esc(sim.stageOf(o).toLowerCase()) : 'current'}`).join(', ')}. Each rental is billed and collected separately.</small>` : '';
      const effects = [d >= 30 && ['pastdue', 'delinquent', 'lien'].includes(L.status) ? 'Lien notice: sends the legal notice for unpaid rent; the account then shows its auction-eligible day.' : '', ['pastdue', 'delinquent', 'lien', 'notice'].includes(L.status) && !L.planTried ? 'Offer plan: sets a balance-due day; regular rent still bills during the plan.' : '', L.status === 'auction' ? 'Pull from auction: removes the lot from the next auction.' : ''].filter(Boolean);
      rows.push(`<div class="item stack" data-account-lease="${L.id}"><div class="grow"><div class="acct"><b>${esc(u.name)} · ${esc(tn ? tn.name : 'Tenant')}</b>${this.stagePill(L)}${u.overlock ? '<span class="pill r">Locked for unpaid rent</span>' : ''}</div><small>${d} days late · owes ${money(sim.owed(L))}${when}</small>${accountLine}${planDetails}${effects.length ? `<small class="effects">${effects.map(esc).join(' ')}</small>` : ''}${history(accountOf.get(L.id))}</div><div class="row wrap acts">${acts.join('')}<button class="btn sm" data-a="sel" data-v="${u.id}">View</button></div></div>`);
    }
    if(late.length && people)h=people+h;
    const behindN = (a) => (a.leaseIds || []).filter((id) => lateIds.has(id)).length; // accounts with a late rental first (action needed)
    accounts.sort((a,b) => behindN(b) - behindN(a) || (b.events?.at(-1)?.day ?? 0) - (a.events?.at(-1)?.day ?? 0) || (b.leaseIds?.length || 0) - (a.leaseIds?.length || 0) || String(a.id).localeCompare(String(b.id)));
    // Every account is listed with all of its rentals, including accounts with a late rental (the late row above carries the actions).
    const totalRows=rows.length+accounts.length;
    for (const a of accounts) {
      if(!this.accountListAll && rows.length>=Math.max(8,late.length))break;
      const active = (a.leaseIds || []).map(id => s.leases[id]).filter(Boolean), behind = active.filter((L) => lateIds.has(L.id)).length;
      const units = active.map(L => `${s.objects[L.unit]?.num ?? L.unit}${lateIds.has(L.id) ? ` (${sim.stageOf(L).toLowerCase()})` : ''}`).join(', ');
      const events = (a.events || []).slice(-5).reverse();
      rows.push(`<details class="item customer-account" data-account="${esc(String(a.id))}"><summary><b>${esc(a.name)}</b> · ${active.length} active rental${active.length === 1 ? '' : 's'}${behind ? ` · ${behind} behind` : ''}</summary><p class="note">${active.length ? `Units: ${esc(units)}` : 'Former customer · account retained'}</p>${active.map(L=>`<p class="note">${esc(rentalSummary(s,L))}</p>`).join('')}${events.length ? `<ul>${events.map(e => `<li>Day ${e.day}: ${esc(e.note)}</li>`).join('')}</ul>` : '<p class="note">No recorded history before account tracking.</p>'}</details>`);
    }
    if (accounts.length) h += `<p class="note">${accounts.length} property-specific customer accounts. Each rental has separate billing and collections. Most recent history is factual, not a loyalty score.</p>`;
    const cap = Math.max(8,late.length);
    if (rows.length) h += `<div class="list tenant-list">${(this.accountListAll ? rows : rows.slice(0, Math.max(cap, late.length))).join('')}</div>`;
    if (totalRows > Math.max(cap, late.length)) h += `<button class="btn sm" data-a="accountList">${this.accountListAll ? 'Show fewer' : `Show all ${totalRows} tenants and accounts`}</button>`;
    const A = s.auction; const res = A && (A.result || A.prev);
    if (A && !A.done) h += `<p class="note"><b>Next auction:</b> Day ${A.day}, 10 AM at the office · ${late.filter((L) => L.status === 'auction').length} lot(s)</p><button class="btn sm" data-a="auctionShow">View the lots</button>`;
    if (res && res.sold && res.sold.length) h += `<p class="note">Last ${res.mode === 'auction' ? 'auction' : 'clean-out'}: ${res.sold.map((x) => `Unit ${x.num}${res.mode === 'auction' ? ' ' + money(x.price) : ''}`).join(', ')}${res.mode === 'auction' ? ` · total ${money(res.total)}` : ''}</p>`;
    h += this.rentNoticesHtml();
    h += `<h3>Collections policies</h3><div class="list">
      <div class="item"><div class="grow"><b>Late fee</b><small>Added once, 5 days after a missed payment</small></div><div class="row">${[0, 20, 40].map((v) => this.cmdBtn(v ? money(v) : 'None', { type: 'policy', key: 'lateFee', v }, P.lateFee === v ? 'pri' : '')).join('')}</div></div>
      <div class="item"><div class="grow"><b>Lock unit at 15 days late</b><small>Tenants 15 or more days behind on rent can't access their unit until they pay</small></div><button class="toggle ${P.overlock ? 'on' : ''}" data-a="policy" data-v="overlock" aria-label="Toggle locking units for unpaid rent"></button></div>
      <div class="item"><div class="grow"><b>Automatic lien notices</b><small>Send the notice at 30 days without asking. A Manager does this anyway.</small></div><button class="toggle ${P.autoNotice ? 'on' : ''}" data-a="policy" data-v="autoNotice" aria-label="Toggle automatic notices"></button></div>
      <div class="item"><div class="grow"><b>Resolution</b><small>Auction recovers money; clean-out and donate costs $120 but is quieter</small></div><div class="row">${this.cmdBtn('Auction', { type: 'policy', key: 'resolution', v: 'auction' }, P.resolution === 'auction' ? 'pri' : '')}${this.cmdBtn('Clean-out', { type: 'policy', key: 'resolution', v: 'clearout' }, P.resolution === 'clearout' ? 'pri' : '')}</div></div>
      <div class="item"><div class="grow"><b>Retention offers</b><small>Staff offer 10% off to tenants leaving over price</small></div><button class="toggle ${P.retention ? 'on' : ''}" data-a="policy" data-v="retention" aria-label="Toggle retention offers"></button></div></div>`;
    return h;
  }
  rentNoticesHtml() {
    const sim = this.sim, s = sim.s, rentNotices = Object.values(s.leases).filter(L => L.rentNotice);
    if (!rentNotices.length) return '';
    return `<h3>Pending rent notices · ${rentNotices.length}</h3><div class="list">${rentNotices.slice(0, 12).map(L => {
        const N = L.rentNotice, u = s.objects[L.unit];
        return `<div class="item"><div class="grow"><b>Unit ${esc(u?.num ?? L.unit)}${harborGroup(s, L) ? ' · ' + esc(harborGroup(s, L)) : ''}</b><small>${money(L.rent)} now · ${money(N.rent)} proposed · originally Day ${N.effectiveDay} · expires after Day ${N.expiresDay}${L.status !== 'current' ? ' · suspended (' + esc(sim.stageOf(L)) + ')' : ''}</small></div></div>`;
      }).join('')}</div>${rentNotices.length > 12 ? `<p class="note">${rentNotices.length - 12} additional notices pending.</p>` : ''}<p class="note">Rent reviews are sent from Prices. <button class="btn sm" data-a="section" data-v="New-tenant rents">Open Prices</button></p>`;
  }
  financingHtml() { // GDD §37: a simple, readable loan model
    const sim = this.sim, s = sim.s, ox = sim.dailyOpex(), pay = s.staff.reduce((a, st) => a + st.wage, 0);
    const burn = ox.total + pay, lim = sim.loanLimit(), { rate, months } = sim.loanTerms();
    let h = `<h3>Financing</h3><div class="list">`;
    for (const d of s.debt) {
      h += `<div class="item"><div class="grow"><b>Term loan · ${money(d.bal)} left</b><small>${money(d.orig)} at ${(d.rate * 100).toFixed(1)}% · ${money(d.pmt)}/mo · ${d.months - d.paid} payments left · next Day ${d.next}</small></div>${this.cmdBtn('Pay off', { type: 'payoff', id: d.id }, '', s.cash < d.bal)}</div>`;
    }
    const tut = s.mode === 'tutorial' && !s.tut.done;
    const opts = LOAN_PRESETS.filter((v) => v <= lim);
    h += `<div class="item"><div class="grow"><b>Expansion loan</b><small>${tut ? 'Opens after the tutorial: early growth is cash-funded.' : lim ? `Approved up to ${money(lim)} · ${(rate * 100).toFixed(1)}% · ${months} months. Payments are capped at 45% of your monthly lease rent.` : 'Your monthly lease rent is too small to support loan payments yet.'}</small></div></div>`;
    if (opts.length) h += `<div class="loanopts">${opts.map((v) => { const pm = sim.loanPmt(v, rate, months); return `<button class="loanopt" data-a="termLoanReview" data-v="${v}"><b>Review ${money(v)}</b><small>${money(pm)}/mo · cash after ${money(s.cash + v)}</small></button>`; }).join('')}</div>`;
    if (sim.gpCareer()) {
      const limit = sim.loanLimit('acquisition');
      h += `<div class="item"><div class="grow"><b>Acquisition loan</b><small>120 months · for property purchases · approved up to ${money(limit)}</small></div></div>`;
      if (limit >= 5000) h += `<div class="row wrap"><label for="acquisition-loan-amount">Borrow amount</label><select id="acquisition-loan-amount">${Array.from({length:limit/5000},(_,i)=>`<option value="${(i+1)*5000}">${money((i+1)*5000)}</option>`).join('')}</select><button class="btn" data-a="acquisitionLoanReview">Review acquisition loan</button></div><p class="note">Aim for at least 25% equity, retain cash reserves and cover debt payments at least 1.5 times from operating income before interest. These are planning guidelines, not approval rules.</p>`;
    }
    const room = sim.creditLimit() - s.loan.bal;
    h += `<div class="item credit-line"><div class="grow"><b>Credit line · ${s.loan.bal > 0 ? money(s.loan.bal) + ' owed' : 'not in use'}</b><small>${money(room)} available · ~1.2%/month · for short cash gaps${burn > 0 ? ` · cash covers ~${Math.max(0, Math.floor(s.cash / burn))} days of costs` : ''}</small></div>
      ${this.creditChoicesHtml()}
      ${s.loan.bal > 0 ? this.cmdBtn(`Repay ${money(Math.min(s.loan.bal, 5000))}`, { type: 'repay', amt: Math.min(s.loan.bal, 5000) }, '', s.cash < Math.min(s.loan.bal, 5000)) : ''}</div></div>`;
    h += `<p class="note">Loans show exactly what you commit to each month. Nothing here forecasts future rent: build previews show cash before and after.</p>`;
    return h;
  }
  sandboxHtml() {
    const sim = this.sim, s = sim.s, B = s.sb, free = B.unlimited;
    const R = sim.opResult(30), P = sim.sbGoalProgress();
    const wear = s.opts.wear ?? 1, gl = (k, label) => { const on = (B.goal ? B.goal.k : null) === k; return `<button class="btn sm ${on ? 'pri' : ''}" aria-pressed="${on}" data-a="sbSet" data-k="goal" data-v='${JSON.stringify(k)}'>${label}</button>`; };
    const flags = [free ? 'Unlimited funds' : `Started with ${money(B.cash0 || 0)}`, `Demand ×${s.opts.demand ?? 1}`, `Costs ×${s.opts.costs ?? 1}`, wear ? `Wear ×${wear}` : 'Maintenance off', (B.tiers === 'all' ? 'All perks unlocked' : 'Perks earned'), B.instant ? 'Instant construction ON' : 'Normal build times'];
    let h = `<div class="sb-panel"><h3>${free ? 'Free Build' : 'Business sandbox'}${B.modified ? ' <span class="sb-mod">Modified</span>' : ''}</h3><p class="note">${flags.join(' · ')}</p>
      <div class="kv"><span>Operating result, last ${R.n || 0} days</span><span class="${R.amt < 0 ? 'neg' : ''}">${money(R.amt)}</span></div>
      <p class="note">Rent and fees minus operating costs, payroll, services and interest. Construction, loans and sandbox funds are not counted.</p>
      ${free ? `<div class="kv"><span>Free Build funds used</span><span>${money(B.subsidy || 0)}</span></div><p class="note">Spending beyond your cash. A business would have needed this money from somewhere.</p>` : `<div class="kv"><span>Sandbox funds added</span><span>${money(B.injected || 0)}</span></div>`}
      <h3>Goal</h3><p class="note">${P ? `${esc(B.goal.label)}: ${esc(P.text)}${B.goal.done ? ` · <b>Met on day ${B.goal.done}</b>` : ''}` : 'No goal. Pick one if you want a target.'}</p>
      <div class="row wrap">${gl(null, 'None')}${gl('occ', '90% leased')}${gl('profit', '$3k in 30 days')}${gl('units', '40 units')}${gl('backlog', 'No backlog')}</div>
      <h3>Sandbox controls</h3><div class="row wrap"><button class="btn sm" data-a="sbSet" data-k="instant" data-v="${!B.instant}">Instant construction: ${B.instant ? 'on' : 'off'}</button>
      ${free ? '' : `<button class="btn sm" data-a="sbFunds" data-v="10000">Add $10,000</button><button class="btn sm" data-a="sbFunds" data-v="50000">Add $50,000</button><button class="btn sm" data-a="sbSet" data-k="unlimited" data-v="true">Switch to Free Build</button>`}</div>
      <p class="note">${free ? 'Instant construction can be switched any time. It is recorded in the log.' : 'Added funds, Free Build and instant construction are recorded and mark this save as Modified. Switching to Free Build cannot be undone.'}</p>`;
    // cash shortage: what is driving it, what still earns, how to recover (Business only)
    const ox = sim.dailyOpex(), pay = s.staff.reduce((a, st) => a + st.wage, 0), debt = s.debt.reduce((a, d) => a + d.pmt, 0) / 30, burn = ox.total + pay + debt;
    if (!free && (s.cash < 0 || (burn > 0 && s.cash < burn * 14))) {
      const leased = sim.objs('unit').filter((u) => u.lease).length, vac = sim.objs('unit').filter((u) => u.cstate === 'operating' && !u.lease && !u.blocked).length;
      h += `<div class="sb-short"><b>${s.cash < 0 ? 'Cash is negative' : `Cash covers about ${Math.max(0, Math.floor(s.cash / burn))} days of costs`}</b>
        <div class="kv"><span>Operating costs / day</span><span>${money(ox.total)}</span><span>Payroll / day</span><span>${money(pay)}</span>${debt ? `<span>Loan payments / day</span><span>${money(debt)}</span>` : ''}</div>
        <p class="note">Still earning: ${leased} leased unit${leased === 1 ? '' : 's'} (${money(sim.rentRollPaying())}/mo from paying tenants)${vac ? `, plus ${vac} vacant unit${vac === 1 ? '' : 's'} ready to rent` : ''}. ${s.cash < 0 ? 'New construction and hiring need cash. ' : ''}Ways to recover: fill vacant units or adjust prices in Pricing, let staff go in Staff, draw on the credit line below if offered, or add sandbox funds.</p></div>`;
    }
    if (B.log && B.log.length) h += `<details class="sb-log"><summary>Sandbox log (${B.log.length})</summary>${B.log.slice(-8).reverse().map((e) => `<div>Day ${e.day}: ${esc(e.msg)}</div>`).join('')}</details>`;
    return h + '</div>';
  }
  // MI R2 §3: the reserve is a recommended cushion, never a lock; due amounts carry their date.
  positionParts() {
    const sim = this.sim, P = sim.financialPosition(), day = sim.nextSettlementDay();
    const whole = [P.cash, P.committed, P.reserve].every((v) => Number.isInteger(v)), m = (v) => money(v, !whole);
    return { P, day, m, gloss: `Cash ${m(P.cash)} − ${m(P.committed)} due Day ${day} − ${m(P.reserve)} recommended reserve (recommended cushion, not a spending limit)` };
  }
  positionStripHtml() {
    const sim = this.sim, s = sim.s, rcv = sim.receivables(), { P, m, gloss } = this.positionParts();
    return `<section class="position-strip" aria-label="Money position"><div class="ps-head"><small>Available after bills &amp; recommended reserve</small><b class="${P.available < 0 ? 'neg' : ''}">${m(P.available)}</b></div>${this.shortPhone() ? '' : `<p class="ps-gloss">${esc(gloss)}</p>`}<div class="ps-row"><span><small>Cash</small> <b class="${s.cash < 0 ? 'neg' : ''}">${money(s.cash)}</b> <small>Money you have now. Unpaid rent is not included.</small></span></div><div class="ps-row"><span><small>Owed to you</small> <b>${money(rcv.amt)}</b> <small>${rcv.n ? `${rcv.n} account${rcv.n > 1 ? 's' : ''} behind · not cash until paid` : 'Every tenant is paid up'}</small></span>${rcv.n ? '<button class="btn sm" data-a="section" data-v="Collections">Collect</button>' : ''}</div></section>`;
  }
  moneyBillsHtml() {
    const sim = this.sim, P = sim.financialPosition(), F = sim.scheduledOutlook(), sh = sim.s.shop && shopSummary(sim), { gloss } = this.positionParts();
    const W = [1, 7, 30].map((d) => [d, this.cashWindow(d)]), grouped = W[2][1].categories;
    const groupHtml = Object.entries(grouped).sort((a,b) => Math.abs(b[1]) - Math.abs(a[1])).map(([k,v]) => `<span>${esc(CASH_CATS[k] || k)}</span><span class="${v < 0 ? 'neg' : ''}">${v >= 0 ? '+' : ''}${money(v)}</span>`).join('');
    const R = workingYard(sim), work = Object.entries(R.totals).map(([role,x]) => `<span>${esc(ROLES[role]?.name || (role === 'vendor' ? 'Vendors' : 'Other completions'))}</span><span>${x.jobs} job${x.jobs === 1 ? '' : 's'}${role !== 'vendor' && role !== 'unattributed' ? ` · ${x.hours}h` : ''}</span>`).join('');
    return `${this.shortPhone() ? `<p class="note ps-gloss">${esc(gloss)}</p>` : ''}<h3>Bills &amp; reserve</h3><div class="kv"><span>Bills owed, not yet paid</span><span>${money(P.committed)} due Day ${sim.nextSettlementDay()}</span><span>Next weekly settlement</span><span>Day ${sim.nextSettlementDay()} · 7:00 AM</span><span>Recommended cash cushion (recommended reserve)</span><span>${money(P.reserve)}</span><span>Available after bills &amp; recommended reserve</span><span class="${P.available < 0 ? 'neg' : ''}">${money(P.available)}</span><span>Cash after unpaid bills and debt</span><span>${money(P.netLiquid)}</span></div>
      <p class="note">A cushion we recommend keeping. Spending below it is allowed; bills still settle first.</p>
      <details class="explanation" data-yard-detail="money-reserve"><summary>How the recommended reserve is calculated</summary><p class="note">Recommended reserve: $500 + 14 future financial days of predictable costs and scheduled loan payments. Bills already owed are separate. Cash after unpaid bills and debt subtracts those bills and any credit-line balance; it does not subtract the recommended reserve.</p></details>
      <details class="explanation" data-yard-detail="money-scheduled"><summary>Scheduled next 30 days</summary><div class="kv"><span>Current-tenant bills</span><span>${money(F.inflow)}</span><span>Weekly bills &amp; loan payments</span><span>${money(-F.outflow)}</span><span>Scheduled cash in minus out</span><span class="${F.net < 0 ? 'neg' : ''}">${money(F.net)}</span><span>Cash at end</span><span>${money(F.cashAfter)}</span><span>Bills still owed at end</span><span>${money(F.committedAfter)}</span><span>Unpaid rent owed to you</span><span>${money(F.atRisk)}</span></div><p class="note">${F.averageBill ? `If one average tenant misses a scheduled payment: ${money(F.downside)} scheduled cash in minus out, ${money(F.averageBill)} less cushion.` : 'No current-tenant bills scheduled; there is no payment cushion to model.'} Current leases only. New rentals, overdue collections and optional future spending excluded; existing staffing/assets held constant. Scheduled payments are not guaranteed collections.</p></details>
      <details class="explanation" data-yard-detail="money-movement"><summary>Actual cash movement</summary><div class="kv">${W.map(([d,w]) => `<span>${d} calendar day${d === 1 ? '' : 's'}${w.complete ? '' : ' (partial history)'}</span><span class="${w.net < 0 ? 'neg' : ''}">${w.net >= 0 ? '+' : ''}${money(w.net)} · in ${money(w.incoming)} / out ${money(w.outgoing)}</span>`).join('')}</div><p class="note">Rent arrives monthly. Routine expenses build up at 7:00 AM and are paid weekly. Construction, vendors and advertising spend cash immediately.</p></details>
      <details class="explanation" data-yard-detail="money-where"><summary>Where 30 calendar days of cash went</summary><div class="kv">${groupHtml || '<span>No transactions yet</span><span></span>'}</div></details>
      <details class="explanation" data-yard-detail="money-work"><summary>Work done &amp; wages · Day ${R.first}–${R.today}</summary><div class="kv">${work || '<span>Completed property work</span><span>None recorded yet</span>'}<span>Wages owed · this period</span><span>${money(R.payroll,true)}</span></div><p class="note">Reporting began Day ${dayOf(R.fromT)} at ${fmtTime(R.fromT)}. Rolling 30 calendar days. Jobs are credited to the role that finished them. Hours show each completed job’s standard work requirement, not measured time saved. Payroll accrues at 7:00 AM and is paid with weekly bills; it is not an extra cash charge.</p></details>`
      + (sh ? `<details class="explanation" data-yard-detail="money-shop"><summary>Shop stock &amp; orders</summary><div class="kv"><span>Shop stock at cost (not counted as cash)</span><span>${fmtC(sh.invC)}</span><span>Shop orders committed, not yet received</span><span>${fmtC(sh.commitC)}</span></div><p class="note">Shop orders are paid on delivery. Commitments are not a bill and do not change cash after bills and debt.</p></details>` : '');
  }
  businessSheet() {
    const sim = this.sim, s = sim.s; const occ = sim.occupancy(), roll = sim.rentRoll(), ox = sim.dailyOpex();
    const pay = s.staff.reduce((a, st) => a + st.wage, 0);
    const paying = sim.rentRollPaying();
    const last = s.days.slice(-29); const sum = (k) => last.reduce((a, d) => a + (d[k] || 0), 0) + (s.today[k] || 0);
    const collected = sum('rent'), costs = sum('opex') + sum('payroll');
    const C = []; const chunk = (view, html) => { if (html) C.push({ view, html }); };
    // Money: sandbox (unchanged), investment progress, bills & recommended reserve, financing, utilities.
    if (s.sb) chunk('Money', this.sandboxHtml()); // MI R2 §9: sandbox panel stays at the top of Money, unchanged
    chunk('Money', businessProgressHtml(sim, this.g && this.g.tierInfo && careerEligibility(s).eligible ? this.g.tierInfo() : null)); // read-only Investment Progress (graduated campaign only)
    chunk('Money', this.positionStripHtml());
    if(s.tenantExperience===2 && this.panelView('business')==='Money') {
      const first=Object.values(s.leases).filter(l=>s.tenants[l.tenant] && s.objects[l.unit]?.commercial==='occupied')
        .sort((a,b)=>s.tenants[a.tenant].sat-s.tenants[b.tenant].sat)[0];
      if(first) {
        const t=s.tenants[first.tenant],p=profile(t,first);
        chunk('Money',`<button class="btn" data-a="panelView" data-v="Tenants">Meet your tenants · ${esc(t.name)} · ${p.life} · ${pct(t.sat)}</button>`);
      }
    }
    chunk('Money', this.moneyBillsHtml() + this.diagnosticLinkHtml());
    if (!sim.unlimited()) chunk('Money', this.financingHtml());
    const PW = sim.D.power;
    if (PW) {
      const shells = sim.objs('shell').filter((o) => o.cstate === 'operating');
      chunk('Money', `<h3>Utilities</h3><div class="kv"><span>Electrical service</span><span class="${PW.demand > PW.cap ? 'neg' : ''}">${PW.demand.toFixed(1)} / ${PW.cap} kW${PW.shed.length ? ` · ${PW.shed.length} shut off` : PW.demand > PW.cap * 0.85 ? ' · near limit' : ''}</span>
        ${shells.map((sh, k) => `<span>Water · Building ${k + 1}</span><span>${sim.D.water.has(sh.id) ? 'Connected' : 'None'}</span>`).join('')}</div>
        <p class="note">Elevators and HVAC plants draw the most power. When demand exceeds service, amenities shut off first, then HVAC, then elevators.</p>`);
    }
    // Tenants: one list of accounts and collections, rent notices, collections policies.
    chunk('Tenants', this.collectionsHtml());
    // Prices: new-tenant rents first, why shoppers didn't sign beside them, rent review, market, reviews, advertising.
    let h = strategyCardHtml(this) + `<h3>New-tenant rents</h3><div class="list">`; // PX-02D3: empty outside career business play
    const M = MARKETS[s.market.id]; void M;
    const products = new Set(sim.objs('unit').map((u) => productKey(u.size, u.env)));
    for (const k of Object.keys(s.market.ask)) {
      if (!products.has(k) && !k.endsWith('std')) continue;
      const [sz, env] = k.split('|'); const mk = Math.round(sim.marketRent({ size: sz, env })); const ask = s.market.ask[k];
      const units = sim.objs('unit').filter((u) => productKey(u.size, u.env) === k && u.cstate === 'operating'); const vac = units.filter((u) => !u.lease).length;
      const d = ask / mk - 1;
      h += `<div class="item"><div class="grow"><b>${sz}${env === 'climate' ? ' climate' : ''}</b><small>Market ${money(mk)} · ${units.length} unit${units.length === 1 ? '' : 's'} · ${vac} vacant ${Math.abs(d) > 0.02 ? `· <span class="pill ${d > 0 ? 'a' : 'b'}">${d > 0 ? '+' : ''}${Math.round(d * 100)}%</span>` : ''}</small></div>
        <div class="stepper"><button data-a="rent" data-k="${k}" data-v="-5" aria-label="Lower rent">-</button><b class="num" style="min-width:48px;text-align:center">${money(ask)}</b><button data-a="rent" data-k="${k}" data-v="5" aria-label="Raise rent">+</button></div></div>`;
    }
    h += `</div><p class="note">New-tenant rent is the price for new rentals and affects how strongly shoppers respond. Existing leases keep their rent unless you run a rent review.</p>`;
    h += this.upperPricingHtml(); // GP-11 D
    h += pricingActivityHtml(sim);
    h += this.whyShoppersHtml();
    const rv = [...products].map((k) => ({ k, p5: sim.rentReviewPreview(k, 0.05), p10: sim.rentReviewPreview(k, 0.1) })).filter((r) => r.p5.n || r.p10.n);
    // PX-02D3: with a standing review instruction, a manual review above its cap is confirmed as a one-off override.
    const standing = s.pp && REVIEW_POLICIES[s.pp.review]?.cap != null && policyScope(sim).ok;
    const reviewBtn = (k, pct, text) => standing ? `<button class="btn sm" data-a="ppManualReview" data-k="${k}" data-pct="${pct}">${text}</button>` : this.reviewAsk === k + pct ? `<button class="btn sm pri" data-a="cmd" data-cmd='${JSON.stringify({ type: 'rentReview', key: k, pct })}'>Send these notices</button>` : `<button class="btn sm" data-a="reviewAsk" data-v="${k + pct}">${text}</button>`;
    h += `<h3>Existing-tenant rent review</h3>`;
    if (promiseLine(sim)) h += `<p class="note lg-promise"><b>${esc(promiseLine(sim))}</b></p>`;
    if (this.reviewAsk && rv.length) h += '<p class="note">Tap <b>Send these notices</b> to confirm. Notices cannot be taken back.</p>';
    if (!rv.length) h += `<p class="note">No tenants are eligible. Tenants qualify after 6 months without an increase, when they pay below your new-tenant rent.</p>`;
    else {
      h += `<div class="list">${rv.map(({ k, p5, p10 }) => { const [sz, env] = k.split('|'); return `<div class="item rent-review-card"><div class="grow"><b>${sz}${env === 'climate' ? ' climate' : ''}</b><small>${Math.max(p5.n, p10.n)} eligible tenant${Math.max(p5.n, p10.n) > 1 ? 's' : ''} for at least one increase</small></div>
        <div class="rent-review-actions">${p5.n ? reviewBtn(k, 0.05, `Notify +5% (+${money(p5.delta)}/mo)`) : ''}${p10.n ? reviewBtn(k, 0.1, `Notify +10% (+${money(p10.delta)}/mo)`) : ''}</div></div>`; }).join('')}</div>
        <p class="note">Notice requires 30 full game days; the increase starts on each lease’s next eligible bill. Rent never exceeds the new-tenant rent when notified. Satisfaction and 60-day departure pressure begin when the new rate takes effect.</p>`;
    }
    const noticeN = Object.values(s.leases).filter(L => L.rentNotice).length;
    if (noticeN) h += `<p class="note">${noticeN} rent notice${noticeN === 1 ? '' : 's'} pending. <button class="btn sm" data-a="section" data-v="Pending rent notices">View in Tenants</button></p>`;
    h += this.marketHtml() + this.reviewsHtml() + (sim.pressureOn() ? this.advertisingHtml() : '');
    chunk('Prices', h);
    // Performance: monthly report first, then the 30-day summary, result, cash in and out, chart, ledger.
    h = this.reportHtml() + this.decisionsHtml(); // GP-11
    h += `<div class="stats perf-summary" aria-label="Performance summary">
      <div class="stat"><small>Monthly lease rent</small><b>${money(roll)}</b><div class="n">${money(paying)} from paying tenants${roll - paying > 0 ? ` · ${money(roll - paying)}/mo from tenants behind` : ''} · ${occ.occ} of ${occ.n} units leased (${pct(occ.pct)})</div></div>
      <div class="stat"><small>Rent collected, last 30 days</small><b>${money(collected)}</b><div class="n">Received, already in cash</div></div>
      <div class="stat"><small>Operating cost / day</small><b>${money(ox.total + pay)}</b><div class="n">${money(ox.total, true)} ops${ox.tax ? ` (incl. ${money(ox.tax, true)} tax & insurance)` : ''} + ${money(pay)} payroll</div></div>
      </div>`;
    // GDD §63.1–63.2: operating contribution, with capital and financing shown separately
    const anc = sum('anc'), svc = sum('service'), marketing = sum('marketing');
    const retail = sum('retail'), cogs = sum('cogs'), retailExp = sum('retailExp'), shop = !!s.shop; // Office Retail §12
    const result = collected + anc - costs - svc - marketing - sum('interest') + retail - cogs - retailExp;
    const CW = sim.cashWindow(30);
    h += `<h3>Last 30 days: result · 30 calendar days</h3><div class="kv stmt">
      <span>Rent and fees collected</span><span>${money(collected + anc)}</span>${shop ? `
      <span>Retail sales</span><span>${money(retail, true)}</span>
      <span>Cost of goods sold</span><span>${money(-cogs, true)}</span>
      <span>Retail delivery fees</span><span>${money(-retailExp, true)}</span>` : ''}
      <span>Operating expenses incurred</span><span>${money(-sum('opex'))}</span>
      <span>Payroll incurred</span><span>${money(-sum('payroll'))}</span>
      <span>Vendors and advertising</span><span>${money(-svc - marketing)}</span>
      <span>Interest incurred</span><span>${money(-sum('interest'))}</span>
      <span class="tot">Operating result</span><span class="tot ${result < 0 ? 'neg' : ''}">${money(result)}</span></div>
      <p class="note">Collected rent and fees minus expenses incurred. Rent remains monthly and lumpy. Weekly payment does not record the same expense again. Construction, principal payments, loans and added funds are separate cash movements.</p>
      <h3>Cash in and out · 30 calendar days</h3><div class="kv"><span>Cash in</span><span>${money(CW.incoming)}</span><span>Cash out</span><span>${money(-CW.outgoing)}</span>${shop ? `<span>Inventory purchases (in cash out)</span><span>${money(CW.categories.inventory || 0, true)}</span>` : ''}<span>Net cash change${CW.complete ? '' : ' (retained history only)'}</span><span>${money(CW.net)}</span></div>`;
    h += `
      <h3>Last 14 days</h3><canvas class="chart" width="520" height="120"></canvas><p class="note">Bars above the line: rent collected (green). Below the line: operating + payroll (solid red), then construction (grey with stripes). A monthly-billing business looks lumpy day to day.</p>`;
    h += `<details class="explanation" data-yard-detail="recent-ledger"><summary>Recent ledger</summary><div class="kv">${s.ledger.slice(-8).reverse().map((l) => `<span>Day ${dayOf(l.t)} · ${esc(l.note || l.cat)}</span><span style="color:${l.info ? 'inherit' : l.amt < 0 ? 'var(--red)' : 'var(--green)'}">${l.info ? '— info' : money(l.amt)}</span>`).join('')}</div></details>`;
    chunk('Performance', h);
    return this.sheet('Business', `${MARKETS[s.market.id].name}`, panesHtml('business', this.panelView('business'), C));
  }
  drawChart(cv) {
    const s = this.sim.s, g = cv.getContext('2d'), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
    const days = [...s.days.slice(-13), s.today]; const n = 14;
    const max = Math.max(50, ...days.map((d) => Math.max(d.rent, d.opex + d.payroll + d.capex)));
    const mid = H * 0.55, bw = W / n;
    g.fillStyle = '#d6cfc0'; g.fillRect(0, mid, W, 1);
    days.forEach((d, k) => {
      const x = (n - days.length + k) * bw + bw * 0.18, w = bw * 0.64;
      const up = (d.rent / max) * (mid - 12); g.fillStyle = '#2f8f5b'; g.fillRect(x, mid - up, w, up);
      const c1 = ((d.opex + d.payroll) / max) * (H - mid - 14); g.fillStyle = '#c8412f'; g.fillRect(x, mid + 1, w, c1);
      const c2 = (d.capex / max) * (H - mid - 14); g.fillStyle = '#9aa1a8'; g.fillRect(x, mid + 1 + c1, w, c2);
      if (c2 > 2) { g.save(); g.beginPath(); g.rect(x, mid + 1 + c1, w, c2); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.5; for (let q = -c2; q < w + c2; q += 5) { g.beginPath(); g.moveTo(x + q, mid + 1 + c1); g.lineTo(x + q + c2, mid + 1 + c1 + c2); g.stroke(); } g.restore(); }
      g.fillStyle = '#6c737b'; g.font = '10px system-ui'; g.textAlign = 'center'; if (k % 2 === 0 || days.length < 8) g.fillText(String(d.day), x + w / 2, H - 2);
    });
    g.fillStyle = '#6c737b'; g.textAlign = 'left'; g.font = '10px system-ui'; g.fillText(money(Math.round(max)), 4, 11);
    g.textAlign = 'right'; g.fillText('Rent in \u2191', W - 4, 11); g.fillText('Costs out \u2193', W - 4, mid + 13);
  }

  // ------------------------------------------------------------ GROWTH
  growthSheet() {
    const sim = this.sim, s = sim.s;
    // MI R2 Growth: Next step (context, Review next, improvements, readiness), Progress (career, milestones, experience, lessons, diagnostics, tutorial), Portfolio.
    const C = []; const chunk = (view, html) => { if (html) C.push({ view, html }); };
    let h = '';
    // not open yet: the opening checklist comes first (the coach sends players here; on phones it used to sit below the fold)
    if (!s.open) {
      const iss = sim.openingIssues();
      const nReady = sim.objs('unit').filter((u) => u.cstate === 'ready').length, nUnits = sim.objs('unit').length;
      const steps = openingSteps(sim), needs = openNeeds(sim), need = (k) => needs.find((n) => n.key === k);
      const needBtn = (n) => n ? (n.tool ? this.issueBtn(n.btn, n.tool) : '') + (n.note ? `<small> (${esc(n.note)})</small>` : '') : '';
      const fix = (m) => /^Office needs customer Parking/.test(m) ? (needBtn(need('parking')) || this.issueBtn('Paint parking', 'parking')) : /^Office needs a staff route/.test(m) ? this.issueBtn('Pave a walkway', 'walk') : /^Main gate/.test(m) && need('gateDrive') ? needBtn(need('gateDrive')) : /^Provide a parking bay/.test(m) ? this.issueBtn('Paint parking', 'parking') : /^Connect the office entrance to parking/.test(m) ? this.issueBtn('Pave a walkway', 'walk') : /gate/i.test(m) ? (sim.objs('gate').length ? '' : this.issueBtn('Place a gate', 'gate')) : /No operating office/.test(m) ? (sim.objs('office').length ? '<small> (being built)</small>' : need('frontRow') ? `<small class="open-next">${esc(need('frontRow').msg)}</small>` : this.issueBtn('Place an office', 'office')) : /Office door/.test(m) ? this.issueBtn('Pave a walkway', 'walk') : /No operating rent-ready units/.test(m) ? (nReady ? '<small> (ready units open automatically when time advances)</small>' : nUnits ? '<small> (units under construction)</small>' : this.issueBtn('Build units', 'du5x10')) : '';
      // SL-1 §8: what is still needed to open (Category 3, any order), then the opening requirements.
      const stillNeeded = needs.length ? `<div class="open-needs"><b>Still needed to open</b><ul>${needs.map((n) => `<li data-need="${n.key}">${esc(n.msg)} ${needBtn(n)}</li>`).join('')}</ul><p class="note">Any order works; this list is only a suggestion.</p></div>` : '';
      h += `<h3>Open for business</h3>${stillNeeded}${iss.length ? `<div class="miss"><b>Before you can open</b><ul>${iss.map((m) => `<li>${esc(m)} ${fix(m)}</li>`).join('')}</ul></div>` : '<p class="note">Everything needed is in place.</p>'}<button class="btn go" data-a="cmd" data-cmd='${JSON.stringify({ type: 'open' })}' ${iss.length ? 'disabled' : ''}>Open property</button>`;
      if (steps) h += `<details class="open-steps" data-yard-detail="open-steps"><summary>All steps to open · ${steps.filter((t) => t.done).length}/${steps.length}</summary><ol>${steps.map((t) => `<li class="${t.done ? 'done' : ''}"><span>${t.done ? '&#10003;' : '&#9675;'}</span> ${esc(t.label)}</li>`).join('')}</ol><p class="note">${esc(openingStepsNote(sim))}</p></details>`;
    }
    if (s.scenario) { const prog = scenarioProgress(sim); h += `<h3>Scenario goals · ${esc(s.scenario.name)}</h3><div class="kv">${prog.map((g) => `<span>${g.met ? '&#10003; ' : ''}${esc(g.label)}</span><span>${this.fmtGoal(g, g.cur)}</span>`).join('')}<span>${isComeback(s)?'Pacing':'Deadline'}</span><span>${s.scenario.deadline == null?`No deadline (${s.scenario.status})`:`Day ${s.scenario.deadline} (${s.scenario.status})`}</span></div>`; }
    // Optional, derived Career-only expansion choice; no saved missions or automatic build.
    const careerOffer = careerDriveOpportunity(sim, this.g.company);
    const review = growthReview(sim, this.g.company, careerOffer);
    if (review) h += `<h3>Review next</h3><section class="yard-loop" data-growth-review><b>${esc(review.title)}</b><p class="note">${esc(review.why)}</p><button class="btn" data-a="${review.action}"${review.value != null ? ` data-v="${esc(String(review.value))}"` : ''}${review.heading ? ` data-section="${esc(review.heading)}"` : ''}>${esc(review.label)}</button></section>`;
    if (careerOffer) {
      const o = careerOffer, e = o.evidence, p = o.position;
      h += `<h3>Business Opportunity</h3><section class="yard-loop"><b>Investigate one ${esc(o.size)} standard drive-up unit</b><p class="note">${e.matchingLosses} matching shoppers turned away because nothing suitable was free (Days ${e.period.start}–${e.period.end}). Existing matching inventory checked. Requests are not guaranteed leases.</p><p class="note">Build ${money(o.plan.cost)} · added operating costs ${money(o.daily,true)}/day · available after bills and reserve ${money(p.available,true)}. Affordability does not establish payback.</p>${p.available < 0 ? `<div class="miss"><b>Funds after bills and reserve would be negative</b><br>After this build, bills and reserve, you would be short ${money(-p.available,true)}. Confirm still checks that you have enough cash.</div>` : ''}<button class="btn" data-a="careerDrivePreview">Explore build</button><p class="note">Optional. You can keep operating or build something else.</p></section>`;
    }
    h += this.yardInfillHtml();
    h += this.developmentHtml(review);
    h += this.developmentStagesHtml();
    h += investmentCheckinHtml(sim);
    h += this.developmentResultsHtml();
    const growthPlan = this.growthPlanArgs ? sim.plan(this.growthPlanArgs) : null;
    if (growthPlan && this.growthPlanArgs.rush && (s.coTier || 1) >= 2 && !sim.instantOn() && growthPlan.dur) {
      growthPlan.cost = Math.round(growthPlan.cost * 1.25); growthPlan.dur *= 0.5;
    }
    const readiness = sim.growthReadiness(growthPlan);
    const readyLink = { 'Product demand evidence': ['business', 'Your market', 'Review demand'], 'Demand observations': ['business', 'Your market', 'Review demand'], 'Operational stability': ['operate', 'Work queue', 'Review work queue'], 'Financial readiness': ['business', 'Bills &amp; reserve', 'Review money'], 'Capacity headroom': ['operate', 'Hire capacity', 'Review staffing'] };
    const readyBtn = (c) => { const L = readyLink[c.label]; return L ? `<button class="btn sm" data-a="officeSection" data-v="${L[0]}" data-section="${L[1]}">${L[2]}</button>` : c.label === 'Investment payback' ? '<button class="btn sm" data-a="tab" data-v="build">Open Build</button>' : ''; };
    h += `<h3>Ready to grow checklist</h3>${growthPlan ? `<p class="note">Selected proposal: ${esc(growthPlan.label)} · ${money(growthPlan.cost)}. Includes selected construction only.</p>${this.growthProposal?.sim === sim ? '<button class="btn" data-a="returnGrowthProposal">Return to placement</button>' : ''}` : ''}<p class="note"><b>${readiness.title}</b></p><div class="list">${readiness.checks.map((c) => `<div class="item"><div class="grow"><b>${c.ok ? '&#10003;' : '!'} ${c.label}</b><small>${esc(c.detail)}</small></div>${readyBtn(c)}</div>`).join('')}</div><p class="note">LAYOUT → OPERATIONS → ECONOMICS → GROWTH. Complete expansion packages aim for 12–18 months; reuse of existing infrastructure and spare capacity can pay back faster. Evidence is advisory, not a hidden score or build restriction.</p>`;
    chunk('Next step', h); h = '';
    if (this.g.tierInfo && careerEligibility(s).eligible) {
      const ti = this.g.tierInfo(), nx = ti.next;
      h += `<h3>Operator career</h3><div class="career"><div class="tier"><small>Level ${ti.cur.n} of ${TIERS.length}</small><b>${ti.cur.name}</b></div>`;
      if (nx) { const pr = Math.min(1, ti.roll / nx.roll), pp = Math.min(1, ti.n / nx.props);
        h += `<div class="goal"><span>Next: <b>${nx.name}</b></span><div class="bar"><i style="width:${Math.round(pr * 100)}%"></i></div><small>Career lease rent ${money(ti.roll)} of ${money(nx.roll)}/mo${nx.props > 1 ? ` · Career properties ${ti.n} of ${nx.props}` : ''}</small>${nx.props > 1 ? `<div class="bar"><i style="width:${Math.round(pp * 100)}%"></i></div>` : ''}<small class="perks">Unlocks: ${nx.perks.map(esc).join(' · ')}</small>${nx.props > ti.n && this.g.company ? '<button class="btn sm" data-a="seeAcquisitions">See Acquisitions</button>' : ''}</div>`; }
      if (ti.excluded?.length) h += `<details class="explanation"><summary>Career participation</summary><p>Only eligible properties count toward promotion.</p>${ti.excluded.map(p => `<p>${esc(p.name || 'Property')}: ${esc(careerEligibility(p.sim.s).reason)}</p>`).join('')}</details>`;
      h += `<small class="perks">Unlocked perks: ${TIERS.filter((T) => T.n <= ti.cur.n).flatMap((T) => T.perks).map(esc).join(' · ')}</small></div>`;
      if (this.g.company) h += `<button class="btn sm career-story-btn" data-a="careerStory">${ti.cur.n >= TIERS.length ? 'Career story · Magnate Summit' : 'Career story'}</button>`;
    } else h += `<h3>Career participation</h3><p class="note career-eligibility">${esc(careerExplanation(s).text)}</p>`;
    // PX-02C1: company goals in Progress, with the same claim count as the HUD button. Claims stay in the existing modal.
    const goalView = !this.title && this.g.refreshCompanyGoals?.();
    if (goalView) { const ready = claimableGoals(goalView).length;
      h += `<h3>Company goals</h3><div class="list"><div class="item progress-goals"><div class="grow"><b>${ready ? `${ready} reward${ready > 1 ? 's' : ''} ready to claim` : 'No rewards waiting'}</b>${ready ? (() => { const at = [...new Set(claimableGoals(goalView).map((row) => row.scope).filter((x) => x && x !== 'Company'))]; return at.length ? `<small>At ${at.map(esc).join(', ')}</small>` : ''; })() : ''}<small>${goalView.pins.map((row) => esc(row.label + ' ' + this.companyGoalProgress(row))).join(' · ')}</small></div><button class="btn sm${ready ? ' pri' : ''}" data-a="companyGoals">${ready ? 'Claim rewards' : 'View goals'}</button></div></div>`; }
    // Unearned milestones show what earns them (from the code that records them); earned ones keep their day.
    const mRow = (k, n, need) => `<div class="item"><div class="grow"><b>${esc(n)}</b>${s.milestones[k] != null ? `<small>Day ${dayOf(s.milestones[k])}</small>` : need ? `<small class="milestone-need">${esc(need)}</small>` : ''}</div><span class="pill ${s.milestones[k] != null ? 'g' : ''}">${s.milestones[k] != null ? 'Done' : '—'}</span></div>`;
    const scenarioRows = Object.keys(s.milestones).filter((k) => k.startsWith('scenario_')).map((k) => mRow(k, scenarioMilestoneLabel(k, s, Object.fromEntries(Object.entries(SCENARIOS).map(([id, S]) => [id, S.name]))), ''));
    h += `<h3>Milestones</h3><div class="list">${Object.entries(MILESTONES).map(([k, n]) => mRow(k, n, MILESTONE_REQUIREMENTS[k])).join('')}${scenarioRows.join('')}</div>`;
    h += `<h3>Customer experience</h3><div class="list">${Object.entries(EXP).map(([k, n]) => { const v = s.exp[k]; return `<div class="row" style="font-size:13px"><span style="width:92px;color:var(--muted)">${n}</span><div class="bar"><i class="${v < 0.5 ? 'r' : v < 0.7 ? 'a' : ''}" style="width:${Math.round(v * 100)}%"></i></div><b class="num" style="width:38px;text-align:right">${pct(v)}</b></div>`; }).join('')}</div>
      <p class="note">Reputation ${pct(sim.reputation())}. Built from what customers actually experienced on the property, not from what you built.</p>`;
    if (careerEligibility(s).eligible && !(s.tut && s.tut.on)) {
      const avail = LESSONS.filter((L) => lessonAllowed(sim, L)); const lessonsDone = s.lessonsDone || {};
      if (avail.length) h += `<h3>Lessons</h3><div class="list">${avail.map((L) => `<div class="item"><div class="grow"><b>${L.title}</b><small>${L.steps.length} steps${lessonsDone[L.id] ? ` · done Day ${lessonsDone[L.id]}` : ''}</small></div>${s.lesson && s.lesson.id === L.id ? '<span class="pill b">In progress</span>' : `<button class="btn sm ${lessonsDone[L.id] ? '' : 'pri'}" data-a="lessonStart" data-v="${L.id}" ${s.lesson ? 'disabled' : ''}>${lessonsDone[L.id] ? 'Replay' : 'Start'}</button>`}</div>`).join('')}</div>`;
    }
    h += this.diagnosticHtml();
    if (s.mode === 'tutorial') {
      const chapters = [...new Set(BEATS.map(beatGroup))];
      h += `<h3>Tutorial</h3><div class="list">${chapters.map((c) => { const idx = BEATS.map((b, i) => beatGroup(b) === c ? i : -1).filter((i) => i >= 0); const at = tutBeatIndex(s); const done = s.tut.done || idx.every((i) => i < at); const cur = !done && idx.includes(at); return `<div class="item"><div class="grow"><b>${c}</b></div><span class="pill ${done ? 'g' : cur ? 'a' : ''}">${done ? 'Done' : cur ? 'Now' : 'Later'}</span></div>`; }).join('')}</div>`;
    }
    chunk('Progress', h);
    chunk('Portfolio', this.portfolioHtml());
    chunk('Town', longevityHtml(sim, this.g.company));
    return this.sheet('Growth', `Reputation ${pct(sim.reputation())}`, panesHtml('growth', this.panelView('growth'), C));
  }

  // ------------------------------------------------------------ FEED / TOASTS / BUBBLES
  // VA-01 optional sound captions: a quiet visual line for meaningful non-speech sounds. Visual only (screen readers
  // already receive the game's own status text), deduplicated, never blocking touches.
  soundCaption(text) {
    let el = document.getElementById('sndcap');
    if (!el) { el = document.createElement('div'); el.id = 'sndcap'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
    const now = performance.now(); if (el.textContent === '[' + text + ']' && now - (this.capAt || 0) < 1200) return;
    this.capAt = now; el.textContent = '[' + text + ']'; el.classList.add('show');
    clearTimeout(this.capT); this.capT = setTimeout(() => el.classList.remove('show'), 1700);
  }
  toast(text, kind = '', keep = false) {
    // one message at a time on phones; a repeat of a visible message refreshes it instead of stacking.
    // A kept toast (held notice) is not pushed out by later toasts during its normal life; they show beside it instead.
    const now = performance.now();
    const dup = this.toasts.find((t) => t.text === text); if (dup) { dup.t = now; dup.el.classList.remove('out'); return; }
    const feed = this.$('feed'); const el = document.createElement('div'); el.className = 'toast ' + kind; el.innerHTML = `<span class="dot"></span><span>${esc(text)}</span>`;
    const item = { el, t: now, text, keep }; feed.appendChild(el); this.toasts.push(item);
    const kept = (o) => o !== item && o.keep && now - o.t <= 4600;
    const limit = (this.phone() ? 1 : 3) + this.toasts.filter(kept).length;
    while (this.toasts.length > limit) { const i = this.toasts.findIndex((o) => !kept(o)); const [o] = this.toasts.splice(i < 0 ? 0 : i, 1); o.el.remove(); }
  }
  // IFM-01A: a notice the player must be able to read (restored customer access) waits while a sheet, dialog or
  // celebration banner hides the toast area, then shows once as a kept toast. One slot, UI-only, never saved.
  holdNotice(text, kind = '') { this.heldNotice = { text, kind }; this.flushNotice(); }
  noticeClear() { return !this.title && !this.modalOpen() && !this.root.classList.contains('has-sheet') && !this.g.showcase?.bannerBusy?.(); }
  flushNotice() { const h = this.heldNotice; if (!h || !this.noticeClear()) return; this.heldNotice = null; this.toast(h.text, h.kind, true); }
  renderFeed(force = false) {
    const s = this.sim.s; this.sim.syncRequestHandling();
    const officeOpen = this.sim.hour >= OFFICE_HOURS[0] && this.sim.hour < OFFICE_HOURS[1];
    const moves = this.moveQuiet!==this.sim.day && this.careEnabled()
      ? movingOffers(this.sim).filter(q=>!this.rhythm?.declined(q)) : [];
    const badge=this.$('peopleBadge');
    if(badge)badge.hidden=!(moves.length || this.careEnabled() && tenantCalls(this.sim).length);
    const pending = !moves.length && this.welcomeQuiet!==this.sim.day && this.careEnabled() ? nextWelcome(this.sim) : null;
    // One featured reservation per property/day. The Hub keeps later arrivals available.
    this.welcomeSpotlights ||= new WeakMap();
    const feature = this.welcomeSpotlights.get(this.sim);
    if (pending && feature?.day !== this.sim.day) this.welcomeSpotlights.set(this.sim,{day:this.sim.day,id:pending.id});
    const arrival = pending && this.welcomeSpotlights.get(this.sim)?.id===pending.id ? pending : null;
    const worldOffers=!!this.rhythm?.available();
    const key = worldOffers+':'+(arrival?.id || 0) + ':' + moves.map(q=>q.key).join(',') + ':' + this.sim.day + ':' + hubSettings().offers + ':' + officeOpen + ':' + s.convos.map((c) => `${c.id}:${c.staffHandling}:${c.staffWaiting}:${c.ownerReview}:${this.sim.reviewHeld(c)}:${this.sim.requestOfferStatus(c)}`).join(',') + ':' + !!s.policies.manualRequests + ':' + (s.mgrLog[0]?.t ?? '') + ':' + (s.mgrLog[0]?.msg ?? '');
    if (!force && key === this.convoKey) return; this.convoKey = key;
    const feed = this.$('feed');
    for (const el of feed.querySelectorAll('.convo, .request-handling')) el.remove();
    const frag = document.createDocumentFragment(); this.requestCards=[]; this.ownerRequestCards=[];
    // phone declutter: one request at a time, most urgent first (critical, then soonest to expire)
    // Held owner reviews (a tutorial or lesson is teaching) are not shown and never pause time; they wait their turn.
    const urg = (c) => (c.sev === 'critical' ? 0 : 1e6) + (c.ttl ? Math.max(0, c.ttl - this.sim.convoAge(c)) : 5e5);
    const order = s.convos.filter((c) => !this.sim.reviewHeld(c)).sort((a, b) => urg(a) - urg(b)); const cap = this.convoAll ? 3 : 1;
    const ownerCount = order.filter((c) => !c.staffHandling).length, staffCount = order.length - ownerCount;
    if (ownerCount) this.pauseForPopup('convo'); else this.resumePopup('convo');
    if (false && order.length > cap) { const m = document.createElement('button'); m.className = 'convo more'; m.dataset.a = 'convoAll'; m.textContent = this.convoAll ? 'Show fewer' : `+${order.length - cap} more request${order.length - cap > 1 ? 's' : ''} waiting`; frag.appendChild(m); }
    else if (this.convoAll && order.length <= 1) this.convoAll = false;
    const nextCall = this.careQuiet !== this.sim.day && order.some(c => /^(mo|rate)\d+$/.test(c.key)) && this.careEnabled()
      ? tenantCalls(this.sim)[0] : null;
    for (const c of order) {
      const el = document.createElement('div'); el.className = 'convo ' + (c.sev || 'attention');
      // no countdowns (concept §9): say calmly what happens if the player leaves it; only collections keep a real-world date
      const due = c.ttl ? s.t + c.ttl - this.sim.convoAge(c) : null;
      const calm = c.staffHandling ? 'Pause or choose manual review whenever you want to intervene.' : c.key && String(c.key).startsWith('lien') && due ? `Lien decision due Day ${dayOf(due)}. Time stays paused while you review.` : 'No rush. Time stays paused until you choose.';
      const advice=diagnoseRequest(this.sim,c);
      const handling = c.staffHandling ? `${c.staffHandling} ${c.staffWaiting ? (!officeOpen ? "will handle this when the office opens" : "will handle this when staff are available") : "handling this"} · ${c.actions[c.auto].label}` : c.ownerReview === 'coverage' ? 'Staff coverage ended. Waiting for your decision.' : c.ownerReview === 'failed' ? 'Staff could not complete this. Waiting for your decision.' : 'Waiting for your decision · no rush';
      const shortcut = nextCall?.id === c.id ? this.careButton() : '';
      const movingAway = /^mo\d+$/.test(c.key) && c.text?.startsWith("I'm moving away,");
      el.innerHTML = `${shortcut}<p class="note request-status">${esc(handling)}</p>${c.staffHandling ? `<button class="btn sm" data-a="requestReview" data-id="${c.id}">I’ll handle this</button>` : ''}<div class="who"><span class="sev">${c.sev === 'critical' ? 'Critical' : 'Attention'}</span>${esc(c.who || 'Tenant')}</div><div class="tx">"${esc(c.text)}"</div>${c.key==='cr01'?this.returnOfferHtml(c):''}${this.sim.requestOfferStatus(c) ? `<p class="note">${esc(this.sim.requestOfferStatus(c))}</p>` : ''}${/^(mo|size)/.test(String(c.key || '')) ? this.moveoutHelpHtml(c) : ''}<div class="acts">${(c.actions || []).map((a, i) => movingAway && a.action?.op === 'retain' ? '' : `<button class="btn sm ${i === 0 ? 'pri' : ''}" data-a="convo" data-id="${c.id}" data-i="${i}" ${this.sim.requestActionDisabled(a) ? 'disabled aria-disabled="true"' : ''}>${esc(this.sim.requestActionDisabled(a) ? 'Retention unavailable' : a.action?.type==='loan' ? 'Review '+a.label : c.key==='cr01'&&i===0?'Office picks a unit':a.label)}</button>`).join('')}${c.obj && this.sim.s.objects[c.obj] ? `<button class="btn sm" data-a="focus" data-x="${this.sim.s.objects[c.obj].x}" data-y="${this.sim.s.objects[c.obj].y}" data-f="${this.sim.s.objects[c.obj].f||0}">View</button>` : ''}${c.overlay ? `<button class="btn sm" data-a="overlay" data-v="${c.overlay}">Show ${c.overlay} map</button>` : ''}</div>${advice ? `<button class="btn sm" data-a="requestHelp" data-id="${c.id}">Cause &amp; remedy</button>` : ''}${calm ? `<small class="calm">${esc(calm)}</small>` : ''}`;
      this.requestCards.push(el.outerHTML);
      if (!c.staffHandling) this.ownerRequestCards.push(el.outerHTML);
    }
    if(ownerCount) { const b=document.createElement('button'); b.className='convo inbox-chip decision-prompt';b.dataset.a='requests';b.textContent=`${ownerCount} owner request${ownerCount===1?'':'s'} · paused · Review`;frag.appendChild(b); }
    else if(staffCount) { const b=document.createElement('div'); b.className='request-handling inbox-chip';const handlers=[...new Set(order.map(c=>c.staffHandling))].join(' / ');b.textContent=`${handlers} ${order.every(c=>c.staffWaiting) ? (!officeOpen ? 'awaiting office hours for' : 'awaiting staff availability for') : 'handling'} ${staffCount} request${staffCount===1?'':'s'}`;
      // Inspect without taking ownership or changing the policy.
      if (nextCall) b.innerHTML = esc(b.textContent) + this.careButton();
      const review = document.createElement('button');
      review.className = 'btn sm'; review.dataset.a = 'requests'; review.dataset.v = 'settings';
      review.textContent = 'Review staff decisions'; b.appendChild(review);

      if(!moves.length&&!arrival)frag.appendChild(b); }
    if(moves.length || arrival) {
      const entry=arrival ? welcomeEntry(this.sim,arrival) : movingEntry(moves);
      this.requestCards.push(entry);
      if(ownerCount) this.ownerRequestCards.push(entry);
      else if(!worldOffers || !moves.length || staffCount) {
        const chip=document.createElement('div');
        chip.className='request-handling inbox-chip';
        chip.innerHTML=entry+(staffCount?'<button class="btn sm" data-a="requests" data-v="settings">Review '+staffCount+' staff decisions</button>':'');
        frag.appendChild(chip);
      }
    }
    feed.prepend(frag);
    if(this.requestPanel && this.modalOpen()) this.renderRequestPanel();
  }
  // GP-11 E: what the Owner needs to decide a move-out, and where to stop answering each one by hand.
  moveoutHelpHtml(c) {
    const mo = String(c.key || '').startsWith('mo'), ctx = mo ? moveoutContext(this.sim, c) : '', own = !c.staffHandling && (mo ? moveoutRule(this.sim.s) : sizeRule(this.sim.s)) === 'ask';
    return `${ctx ? `<p class="note moveout-context">${esc(ctx)}</p>` : ''}${own ? `<p class="note moveout-standing">Answering every ${mo ? 'move-out' : 'sizing question'} yourself? <button class="btn sm" data-a="requestStanding">Set a standing answer</button></p>` : ''}`;
  }
  // Cancelling destroys an active construction order, so it always takes a deliberate second tap, even for a full refund.
  confirmCancelOrder(id) {
    const ord = this.sim.s.orders.find((o) => o.id === id && o.st === 'construction'); if (!ord) return;
    const r = this.sim.cancelRefund(ord);
    if (r.locked) { this.toast('Structure is complete; this package must finish.', 'bad'); return; }
    this.pauseForPopup('modal');
    const lineNote = cancelLineNotice(cancelLineOutcome(this.sim, ord), 'before'); // SL-1 GAT-10c: say before confirming that the line stays
    const row = (k, v, cls = '') => `<span>${k}</span><b class="${cls}">${v}</b>`;
    let detail;
    if (ord.vertical) {
      const B = cancellationBreakdown(this.sim, ord), names = { reinforce: 'Reinforcement', structure: 'Structure', fitout: 'Fit-out', shaft: 'Freight extension', test: 'Service test' };
      detail = `<div class="kv cancel-kv">${row('Original package charge', money(B.original))}${B.completed.map((t) => row(`Completed: ${names[t.kind]}${B.retained.some((x) => x.kind === t.kind) ? ' (retained)' : ''}`, money(t.cost))).join('')}${B.inProgressBuilt > 0 ? row(`Work in progress: ${names[B.inProgressKind]}`, money(B.inProgressBuilt)) : ''}${row('Unbuilt work', money(B.unbuilt))}${row(B.undo ? 'Cancellation penalty' : 'Non-refundable share of unbuilt work (40%)', money(B.penalty))}${row('Exact refund', money(B.refund), 'good')}${row('Non-refundable in total', money(B.nonRefundable))}${row('Cash after cancelling', money(B.cashAfter))}</div><p class="note">${esc(B.requote)}</p>`;
    } else detail = `<div class="kv cancel-kv">${row('Original charge', money(ord.cost))}${row('Exact refund', money(r.refund), 'good')}${row('Non-refundable', money(ord.cost - r.refund))}${row('Cash after cancelling', money(this.sim.s.cash + (this.sim.s.creative ? 0 : r.refund)))}</div>`;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal confirm-cancel" role="alertdialog" aria-labelledby="cc-title"><h2 id="cc-title">Cancel this construction?</h2><p><b>${esc(ord.label)}</b> will be cancelled and its unfinished work removed. ${r.undo ? 'This is a full undo within the grace period.' : ''} This cannot be reversed.</p>${detail}${lineNote ? `<p class="note cc-line" data-qa="cc-line">${esc(lineNote)}</p>` : ''}
      <div class="row wrap cc-acts" style="margin-top:10px"><button class="btn pri" data-a="modalClose" data-qa="cc-keep">Keep building</button><span class="cc-gap"></span><button class="btn danger" data-qa="cc-confirm" data-a="cmd" data-confirmed="1" data-cmd='${JSON.stringify({ type: 'cancelOrder', id })}'>Cancel construction · ${money(r.refund)} back</button></div></div></div>`;
  }

  // Close Requests without resuming time: pending requests keep their own pause, and the destination decides the rest.
  leaveRequests(returnAfter) {
    this.syncPopupProperty(); this.popupBlocks?.delete('modal');
    this.requestPanel = false; this.$('modal').innerHTML = ''; this.returnToRequests = !!returnAfter;
  }
  showShop() { // Office Retail A1 Shop and Order screens
    if (!this.sim.s.shop) return;
    const box = this.$('modal'), keep = box.querySelector('.shop-modal')?.scrollTop || 0;
    box.innerHTML = shopModalHtml(this, this.sim, I.x);
    const m = box.querySelector('.shop-modal'); if (m) m.scrollTop = keep;
    const t = typeof m?.querySelector === 'function' ? m.querySelector('.shop-tabs [aria-pressed="true"]') : null, nav = t?.parentElement; // keep the open tab in view on a phone
    if (t && nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, t.offsetLeft - nav.offsetLeft - (nav.clientWidth - t.offsetWidth) / 2);
  }
  showRequests(settings = false) {
    this.renderFeed(true);
    // Stale Review taps must never open an empty decision window. Settings are explicitly opened by the player.
    if (!settings && !this.ownerRequestCards?.length) return;
    this.pauseForPopup('modal'); this.requestPanel = true; this.requestSettings = settings;
    this.renderRequestPanel();
  }
  renderRequestPanel() {
    const settings = !!this.requestSettings, manual = !!this.sim.s.policies.manualRequests;
    const cards = settings ? this.requestCards : this.ownerRequestCards;
    // The last owner decision has been answered (or removed): release only this window's temporary pause.
    if (!settings && !cards?.length) { this.closeModal(); return; }
    const history = settings ? this.sim.requestHistory() : [], keepPaused = this.popupResume === 0;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal"><div class="row${settings ? '' : ' request-decision-head'}"><h2 style="flex:1">${settings ? 'Request settings &amp; history' : 'Your decision'} · paused</h2><button class="x" data-a="modalClose" aria-label="Close requests">${I.x}</button>${settings ? '' : `<button class="btn${keepPaused ? ' pri' : ''}" data-a="requestPause" data-qa="request-keep-paused" aria-pressed="${keepPaused}">${keepPaused ? 'Will stay paused after answering' : 'Keep paused after answering'}</button>`}</div>
      ${settings ? `<div class="item"><div class="grow"><b>${manual ? 'Owner reviews every request' : 'Staff handle eligible requests'}</b><small>Staff use existing response and retention policies. Owner decisions always wait for you.</small></div></div>
      <button class="btn" data-a="requestMode" aria-pressed="${manual}">${manual ? 'Let staff handle eligible requests' : 'Review every request myself'}</button>
      <p class="note">Your choice is saved with this game. Manual Pause stops staff responses.</p>` : ''}
      ${(cards || []).join('') || '<p>No active requests.</p>'}
      ${settings ? `<h3>Recent staff responses</h3>${history.length ? `<div class="list">${history.map(l => `<div class="item"><div class="grow"><small>Day ${dayOf(l.t)} · ${fmtTime(l.t)}</small><b>${esc(l.msg)}</b></div></div>`).join('')}</div>` : '<p class="note">Staff responses will appear here.</p>'}` : ''}</div></div>`;
  }
  addBubble(th) {
    // Merge identical customer thoughts without letting rapid repeats pin a bubble on-screen forever.
    // On phones, routine shopper outcomes get a short real-time cooldown; Business still keeps the full lost-demand totals.
    this.syncFeedbackProperty();
    const routine = ['noReady', 'noClimate'].includes(th.complaint) || th.text === 'Nothing ready to rent today.' || th.text === 'I need climate control.' || th.text === "I'll keep shopping.";
    // Visual grouping only: history retains size/location-specific reports.
    const visualKey = t => t.complaint === 'noClimate' || t.text === 'I need climate control.' ? JSON.stringify(['climate', t.text, t.kind, t.availability ?? null]) : t.complaint === 'noReady' || t.text === 'Nothing ready to rent today.' ? 'availability:'+t.text : t.text === "I'll keep shopping." ? 'shopping' : complaintKey(t);
    const now = performance.now(), key=visualKey(th);
    const same = this.bubbles.find((b) => visualKey(b.th) === key);
    if (same) {
      same.n = (same.n || 1) + 1;
      same.el.innerHTML = `<span class="i">${th.kind === 'bad' ? '&#9888;' : th.kind === 'good' ? '&#9786;' : '&#8226;'}</span>${esc(th.text)} <b class="n">×${same.n}</b>`;
      return;
    }
    this.bubbleSeen ||= new Map();
    const seen = this.bubbleSeen.get(key);
    if (this.phone() && routine && seen != null && now - seen < 12000) return;
    if(routine) {
      this.bubbleSeen.set(key, now);
      if(this.bubbleSeen.size>128) this.bubbleSeen.delete(this.bubbleSeen.keys().next().value);
    }
    if (this.bubbles.length >= (this.phone() ? 2 : 7)) { const o = this.bubbles.shift(); o.el.remove(); }
    const el = document.createElement('div'); el.className = 'bub ' + th.kind;
    el.innerHTML = `<span class="i">${th.kind === 'bad' ? '&#9888;' : th.kind === 'good' ? '&#9786;' : '&#8226;'}</span>${esc(th.text)}`;
    if (diagnoseComplaint(this.sim,th)) this.bindComplaintBubble(el,th);
    this.bubRoot.appendChild(el); this.bubbles.push({ el, th, t: now, ag: th.ag });
  }
  updateBubbles() {
    this.syncFeedbackProperty();
    this.flushNotice();
    const now = performance.now(), s = this.sim.s; const placed = [];
    // A coached map tap (step flag clearMapTap) must reach its target: complaint bubbles stay visible but stop taking taps.
    const shield = this.bubbles.length > 0 && this.coachClearsMapTap();
    for (const b of [...this.bubbles].reverse()) {
      const age = (now - b.t) / 1000;
      if (age > 4.5) { b.el.remove(); this.bubbles = this.bubbles.filter((x) => x !== b); continue; }
      const ag = s.agents.find((a) => a.id === b.ag); const m = ag && this.rend.pool.ppl.get(ag.id);
      const x = m ? m.position.x : b.th.x, z = m ? m.position.z : b.th.y, y = m ? m.position.y : (b.th.f || 0) * 1.9;
      const p = this.rend.project(x, z, y + 1.1);
      const hide = (this.rend.view === 0 && y > 1) || (m && !m.visible && this.rend.view !== 'ext');
      let py = p.y; for (const q of placed) if (Math.abs(q.x - p.x) < 120 && Math.abs(q.y - py) < 26) py = q.y - 28;
      placed.push({ x: p.x, y: py });
      const half=Math.min(b.el.offsetWidth||220,innerWidth-16)/2; const px=Math.max(half+8,Math.min(innerWidth-half-8,p.x));
      b.el.style.pointerEvents = shield || hide || !p.vis || !this.mapPointClear({x:px,y:py}) || age>3.8 || !b.el.hasAttribute('role') ? 'none' : 'auto';
      b.el.style.left = px + 'px'; b.el.style.top = py + 'px'; b.el.style.opacity = hide || !p.vis || !this.mapPointClear({x:px,y:py}) ? 0 : age > 3.8 ? 0 : 1;
    }
    for (const t of [...this.toasts]) if (now - t.t > 4200) { t.el.classList.add('out'); if (now - t.t > 4600) { t.el.remove(); this.toasts = this.toasts.filter((x) => x !== t); } }
  }
  onEvent(e) {
    const s = this.sim.s;
    switch (e.type) {
      case 'yard_filled': {const u=s.objects[e.unit];this.toast(`${e.label}: ${e.count} ${e.count===1?'space':'spaces'} now occupied · ${money(e.rent,true)}/month in signed rent.`, 'good');if(u)this.rend.highlightProject?.({x:u.x,y:u.y,w:u.w,h:u.h});this.sfx('complete');break;}
      case 'rescue_operation_lease': this.toast(`${e.name} leased at ${money(e.rent,true)}/mo. Customer use; payback not established.`, 'good'); this.rend.highlightProject?.(e.bounds); break;
      case 'project_complete': this.toast(e.key === 'cover' ? 'Your loading area is covered.' : `Your new row is open: ${e.label.toLowerCase()}.`, 'good'); this.rend.highlightProject?.(e.bounds); this.sfx('complete'); break;
      case 'project_first_lease': this.toast(`${e.label}: first lease at ${money(e.rent,true)}/mo. Customer use, not proven payback.`, 'good'); break;
      case 'project_stopped': this.toast(`${e.label}: targets changed; tracking stopped. Existing refund rules apply.`, 'warn'); break;
      case 'thought': this.addBubble(e); break;
      case 'sale': this.sfx('kaching'); break; // A3: shop checkout
      case 'complete': {
        if(this.sim.autoOpenEnabled()&&e.units){
          const waiting=this.sim.objs('unit').filter(u=>u.order===e.order&&u.cstate==='built');
          if(waiting.length)this.toast(`${e.label} finished · waiting: ${waiting[0].missing?.join('; ')||'readiness requirements'}`, 'good');
        }else this.toast(completeText(e), 'good');
        this.sfx('complete');break;
      }
      case 'commissioned': if(e.automatic)this.toast(`${e.n} new unit${e.n===1?' is':'s are'} now rent-ready.${e.propertyOpen?' Available to rent.':' Property remains closed.'}`, 'good'); this.sfx('confirm'); break;
      case 'lease': { const u = s.objects[e.unit]; this.toast(`Lease signed: ${u ? u.name : 'unit'} at ${money(e.rent,true)}/mo · reserved for move-in`, 'good'); if(u&&s.yardLoop?.targets.some(t=>t.id===u.id))this.rend.highlightProject?.({x:u.x,y:u.y,w:u.w,h:u.h});this.sfx('lease'); break; }
      case 'tour': break; // MG-HUB-5R3: the leasing sheet frames the toured unit itself (leaseTour)
      case 'moveout': { const u = s.objects[e.unit], mr = u && s.tasks.find((t) => t.type === 'makeready' && t.obj === u.id); this.toast(`${u ? u.name : 'A unit'} moved out - needs preparation${mr && mr.mg01Featured && moveOutCheck(this.sim, mr).ok ? '. Featured: clean it yourself from Operate → Jobs' : ''}`); break; }
      case 'fault': { const o = s.objects[e.obj]; if (!o && s.carts.some((c) => c.id === e.obj)) { this.toast('A cart was damaged - it needs repair'); break; } this.toast(`${o ? this.sim.objName(o) : 'Equipment'} has failed`, 'bad'); this.sfx('fault'); break; }
      case 'repaired': this.sfx('repair'); break;
      case 'rentready': { const u = s.objects[e.unit]; this.toast(`${u ? u.name : 'Unit'} is rent-ready`, 'good'); this.sfx('complete'); break; }
      case 'rent': if (s.speed <= 2) this.sfx('rent'); break;
      case 'refuse': break;
      case 'gate': this.sfx('gate'); break;
      case 'keypad': this.sfx('keypad'); break;
      case 'rollup': {
        if (this.rend.view !== 'ext' || !(e.f > 0)) this.sfx('rollup');
        // The first genuine offer may be shorter than a regular HUD interval.
        // Only open on a running, unobstructed yard. Pass resumes normal time.
        if(e.open && !this.rhythm?.watch && s.tenantExperience===2 && !s.peopleIntro && s.speed>0 && !this.title &&
            !this.tab && !this.tool && !this.sel && !this.modalOpen() && !s.convos.length &&
            this.moveQuiet!==this.sim.day && this.careEnabled() && movingOffers(this.sim).length) {
          s.peopleIntro=true;
          this.renderFeed(true);
          if(!this.rhythm?.available())moveAction(this,'list');
        }
        break;
      }
      case 'cart_take': case 'cart_return': this.sfx('cart'); break;
      case 'elevator': this.sfx('chime'); break;
      case 'work_start': case 'work_tick': this.sfx('work'); break;
      case 'convo': this.sfx('attention'); this.renderFeed(true); break;
      case 'tut_skip': { const t = this.root.querySelector('#pname small'); if (t && this.sim.s.mode === 'tutorial') t.textContent = 'Career'; break; }
      case 'milestone': if (e.k === 'graduated') { this.g.startTowns?.(); this.showGraduation(); const t = this.root.querySelector('#pname small'); if (t) t.textContent = 'Career'; }
        // PX-02C1: one announcement per milestone identity; the showcase banner reads the same decision.
        e.fresh = this.progressNotices().milestone(e.k);
        if (MILESTONES[e.k] && e.fresh) { if (!this.g.showcase) this.toast('Milestone: ' + MILESTONES[e.k], 'good'); this.sfx('milestone'); } break;
      case 'hire': this.sfx('confirm'); break; // the command's own message names the person and the wage
      case 'lg_town': this.toast(`${e.phase === 'rumor' ? 'Heard in town: ' : 'In town: '}${e.title}. See Growth › Town.`, e.mood > 0 && e.phase !== 'gone' ? 'good' : ''); break;
      case 'lg_offer': this.toast('A few ideas for the season are ready in Growth › Town'); break;
      case 'lg_plan': this.toast(e.met ? `${e.name}: done. A tree is going in out front.` : `${e.name}: ${e.near ? 'close' : 'not this time'}`, e.met ? 'good' : ''); this.sfx(e.met ? 'milestone' : 'tab'); break;
      case 'lg_known': this.toast(`People have started calling you “${e.title.toLowerCase()}”`, 'good'); this.sfx('milestone'); break;
      case 'lg_rank': this.toast(`${e.name} is now ${e.rank.toLowerCase()}`, 'good'); break;
      case 'lg_left': this.toast(`${e.name} left for a job that paid more. The ${ROLES[e.role].name.toLowerCase()} position is open.`, 'bad'); break;
      case 'lg_promise': this.toast(`You broke the promise you made over ${e.name}. Tenants noticed.`, 'bad'); this.sfx('attention'); break;
      case 'lg_year': this.toast(`Year ${e.y} is done: ${money(e.roll)} a month, ${e.occ} of ${e.n} leased. The story is in Growth › Town.`, 'good'); this.sfx('milestone'); break;
      case 'weather': break; // GP-07: the daily rain flag; the sky notice below describes what players see
      case 'sky': { // GP-07: regional weather; quiet for routine changes
        const msg = { rain: e.prev && WEATHER[e.prev]?.wet ? null : 'Rain rolling in', storm: 'Storm moving in: walk-in shoppers will wait it out', snow: 'Snow falling: fewer visitors until it clears', heat: 'Heat building: shoppers ask about climate control' }[e.kind];
        if (msg) this.toast(msg); else if ((e.prev === 'storm' || e.prev === 'snow') && !WEATHER[e.kind].wet) this.toast('Skies clearing: shoppers who waited are on their way', 'good');
        break;
      }
      case 'season': { const w = nextWave(e.day); this.toast(`${SEASONS[e.season].icon} ${SEASONS[e.season].label} has arrived${w ? `. Next: ${w.label} in ${w.in} days` : ''}. See Calendar.`, 'good'); break; }
      case 'chatter': if (e.text && s.speed <= 2 && (!this.phone() || !this.bubbles.length)) this.addBubble({ t: s.t, text: e.text, kind: 'neutral', ag: e.ag, x: e.x, y: e.y, f: e.f || 0, chatter: true }); break;
      // PX-02C1: a property's tier sync is not a promotion. Only the company check in pollProgress announces (e.career).
      case 'tier_up': { const T = e.career && TIERS[e.tier - 1]; if (T) { this.toast(`Career: ${T.name}. Unlocked ${T.perks.join('; ')}`, 'good', true); this.sfx('milestone'); } break; }
      case 'lesson_offer': this.sfx('attention'); this.renderTut(true); break;
      case 'lesson_done': this.toast(`Lesson complete: ${e.title}`, 'good'); this.sfx('milestone'); this.renderTut(true); break;
      case 'tut_beat': { const b = curBeat(this.sim); this.tutMin = true; this.tutBrief = !!(b && !e.lesson && !b.pause && b.id !== 'welcome'); if (this.tutBrief) { this.tutMin = false; if (this.tool) this.pickTool(null); this.select(null); this.setTab(null); this.tutBrief = true; this.tutMin = false; if (this.g.showcase?.street?.on || this.g.showcase?.mode === 'follow') this.g.showcase.stopFollow?.(true); }
        /* each part opens with a short brief: time waits while it is read */ if (b && b.pause) { this.select(null); this.setTab(null); } // paused graduation: close panels so the full final card shows
        if (b && b.focus && !b.keepCamera) { const f = b.focus(this.sim); if (f && f.view != null && this.rend.view !== f.view) this.setView(f.view); if (f && (f.obj || f.cell)) { const o = f.obj && s.objects[f.obj]; const c = o || f.cell; if (c) this.rend.lookAt(c.x, c.y); } } this.autoPanKey = null; this.renderTut(true); break; }
      case 'tut_done': if (BEATS[e.beat]?.id === 'overlays' && this.rend.overlay === 'security') { this.rend.setOverlay ? this.rend.setOverlay(null) : (this.rend.overlay = null); } // the coverage marks come off by themselves
        this.sfx('milestone'); this.renderTut(true); break;
      case 'comp_announce': this.toast(`Competitor: ${e.name} is being built ${e.dist} mi away and opens Day ${e.opens}. See Business → Your market.`, 'bad'); this.sfx('attention'); break;
      case 'comp_open': this.toast(`${e.name} opened, pricing about ${Math.round((1 - e.price) * 100)}% under market`, 'bad'); break;
      case 'review': if (e.stars <= 2 || e.stars === 5) this.toast(`${e.stars}-star review: "${e.text}"`, e.stars <= 2 ? 'bad' : 'good'); break;
      case 'report': { const X = this.sim.s.mkt.reports.at(-1)?.gp11?.decisions, n = X ? X.fresh : 0; this.toast(`Month ${e.month} review: grade ${e.grade}${n ? ` · ${n} new decision${n === 1 ? '' : 's'} to consider` : ''}. Open Business › Performance to read it.`, e.grade <= 'B' ? 'good' : 'bad'); this.sfx('milestone'); break; } // GP-11
      case 'lost': break;
      case 'access_restored': this.holdNotice(`${e.equip} repaired: ${e.n > 1 ? e.n + ' units' : e.name} regained customer access`, 'good'); break;
      case 'access_lost': this.heldNotice = null; this.toast(`${e.n > 1 ? e.n + ' units' : e.name} lost customer access - ${e.why}`, 'bad'); this.sfx('fault'); break;
      case 'cash_warn': this.toast(e.msg, 'bad'); this.sfx('attention'); break;
      case 'power_shed': this.toast(`Power capacity exceeded - ${e.name} shut off`, 'bad'); this.sfx('attention'); break;
      case 'power_restored': break;
      case 'sb_goal': this.sfx('milestone'); this.toast(`Goal met: ${e.label}. Keep playing - the facility is still yours.`, 'good'); break;
      case 'comeback_goal': this.toast(e.label + ' · complete', 'good'); this.renderTut(true); break;
      case 'scenario_end': if (e.won) recordHouse(this.sim.s, true); if (e.comeback || this.sim?.s.scenario?.rules) this.scMin = false; this.sfx(e.won ? 'milestone' : 'attention'); this.toast(e.won ? 'Scenario complete' : 'Scenario failed', e.won ? 'good' : 'bad'); if (e.kit && !this.title) { this.renderTut(true); this.showKitEnd(); break; } if (!e.comeback && !this.title && this.sim?.s.scenario?.result) { this.renderTut(true); this.showScenarioEnd(); break; } this.renderTut(true); break;
      case 'scn_decision': this.sfx('attention'); this.toast('Decision: ' + e.title); this.renderTut(true); break;
      case 'scn_warn': this.toast('Coming up: ' + e.msg); break;
      case 'scn_check': this.toast(e.ok ? `${e.label}: passed` : `${e.label}: missed. Fix it by Day ${e.cure}`, e.ok ? 'good' : 'bad'); if (!e.ok) this.sfx('attention'); this.renderTut(true); break;
      case 'scn_project': this.toast('Project finished', 'good'); this.renderTut(true); break;
      case 'rent_review': this.sfx('rent'); break;
      case 'manager': if (!e.request && s.speed <= 2) this.toast(/^(Clerk|Manager) /.test(e.msg) ? e.msg : 'Manager: ' + e.msg); this.renderFeed(true); break;
      case 'pastdue': { const u = s.objects[e.unit]; if (s.speed <= 2) this.toast(`${u ? u.name : 'A unit'} missed its rent payment`); break; }
      case 'overlock': { const u = s.objects[e.unit]; this.toast(`${u ? u.name : 'A unit'} locked for unpaid rent`, 'bad'); break; }
      case 'lostkey': { const u = s.objects[e.unit]; this.toast(`${e.who || 'A tenant'} lost the key to ${u ? u.name : 'their unit'} and is locked out`); this.sfx('attention'); break; } // MG-HUB-3
      case 'doorjam': { const u = s.objects[e.unit]; this.toast(`${(e.who || 'A tenant').split(' ')[0]} can’t get into ${u ? u.name : 'their unit'}: the roll-up door is jammed`); this.sfx('attention'); break; } // MG-HUB-4
      case 'door_fixed': { const u = s.objects[e.unit]; if (!this.hub) this.toast(`${u ? u.name : 'A unit'}’s roll-up door works again${e.quick ? ' (quick fix)' : ''}`, 'good'); break; }
      case 'task_new': { const t = s.tasks.find((x) => x.id === e.task); if (t && t.type === 'repair' && !this.hub && hubSettings().offers && ['gate', 'light'].includes(maintKind(this.sim, t)) && maintJobCheck(this.sim, t).ok) this.toast(`${t.label}: you can fix it yourself (Jobs or the Activity Hub)`); break; } // MG-HUB-4: scope-local notice of the Owner opportunity
      case 'lock_service': { const u = s.objects[e.unit]; if (e.by !== 'owner' || !this.hub) this.toast(`${(e.who || 'The tenant').split(' ')[0]} is back into ${u ? u.name : 'their unit'} with a new lock`, 'good'); break; }
      case 'lien_notice': { const u = s.objects[e.unit]; this.toast(`Lien notice sent - ${u ? u.name : 'unit'}`); break; }
      case 'auction_scheduled': { const u = s.objects[e.unit]; this.toast(`${u ? u.name : 'A unit'} goes to auction on Day ${e.day} at 10 AM`, 'bad'); this.sfx('attention'); break; }
      case 'auction_start': this.toast(`Auction day: ${e.units.length} unit${e.units.length > 1 ? 's' : ''} up for bid`, 'good'); this.sfx('attention'); auctionStarted(this); break;
      case 'auction_sold': { const u = s.objects[e.unit]; this.toast(`${u ? u.name : 'Unit'}: ${e.what || 'contents'} sold for ${money(e.price)}${e.war ? ' after a bidding war' : ''}${e.tier === 'junk' ? ' ($80 haul-away)' : ''}`, e.tier === 'junk' ? '' : 'good'); this.sfx('rent'); break; }
      case 'drama': if (!this.g.showcase) this.toast(e.title + (e.sub ? ' - ' + e.sub : ''), 'bad'); this.sfx('attention'); break;
      case 'auction_end': if (e.mode !== 'auction') this.toast(`${e.n} unpaid unit${e.n > 1 ? 's' : ''} cleared out and donated`); break;
      case 'paid_up': { const u = s.objects[e.unit]; if (s.speed <= 2) this.toast(`${u ? u.name : 'A tenant'} paid ${money(e.amt)} and is current again`, 'good'); break; }
      case 'plan_broken': { const u = s.objects[e.unit]; this.toast(`${u ? u.name : 'A tenant'} missed their payment plan`, 'bad'); break; }
      case 'retained': { const u = s.objects[e.unit]; this.sfx('confirm'); break; }
      case 'loan': this.sfx('confirm'); break;
      case 'loan_paid': this.toast('A loan is paid off', 'good'); this.sfx('milestone'); break;
      case 'convo_expired': this.renderFeed(true); break;
    }
  }

  // ------------------------------------------------------------ TUTORIAL CARD
  // Time controls are inert while a non-tutorial popup (expanded panel, modal) holds the pause.
  timeLocked() { return [...(this.popupBlocks || [])].some((k) => k !== 'tutorial' && k !== 'scenario'); }
  // The actionable form of a tutorial step. The card text, the ring target and the accepted action always agree:
  // a step never points at a control that cannot respond in the current UI state.
  resolveStep(step) {
    if (!step) return step;
    // Prerequisites distinguish missing, ordered (needs construction time) and built; only built satisfies a step.
    const pre = step.prereq && step.prereq(this.sim);
    if (pre && pre.state === 'ordered') step = { ...step, redirect: 'wait', placement: undefined, blueprint: undefined, t: pre.t || (pre.committed ? `Elevator committed: let the F${pre.floor} hallway finish` : `F${pre.floor} hallway ordered: let construction finish`), d: pre.d || `${pre.committed ? 'The elevator is ordered. It' : 'The elevator'} needs a <b>finished</b> hallway beside the shaft on F1 and F2. F${pre.floor}'s hallway is ordered but still under construction. Close panels, then run time with <b>1x</b> or <b>4x</b>; this step continues when it is built.`, sel: '#speed [data-v="4"]', lbl: 'Run time' };
    else if (pre && pre.state === 'fix') step = { ...step, redirect: 'fix', placement: undefined, blueprint: undefined, t: pre.t, d: pre.d, sel: null, lbl: '' }; // VT-01: a named blocker, never a ring on a control that cannot fix it
    else if (pre && pre.state === 'missing') step = { ...step, redirect: 'prereq', placement: undefined, blueprint: undefined, t: pre.committed ? `Build the F${pre.floor} hallway beside the elevator` : `Build the F${pre.floor} hallway first`, d: pre.committed ? `The elevator needs a finished hallway beside its shaft on F1 and F2; F${pre.floor} has none there yet. Place the F${pre.floor} hallway so it touches the shaft, then let it finish.` : `The elevator needs a finished hallway beside the shaft on F1 and F2; F${pre.floor} has none there yet. Place the F${pre.floor} hallway along the outlined route, let it finish, then place the elevator.`, sel: null, lbl: '' };
    // A map step that needs the exterior view: inside a floor a tap picks what is inside the building, so point at EXT first.
    const view = this.rend?.view;
    if (step.view === 'ext' && view !== undefined && view !== 'ext') return { ...step, redirect: 'view', obj: undefined, placement: undefined, blueprint: undefined,
      t: 'Switch to <b>EXT</b>' + (((step.t || '').match(/\{verticalMoney\}| <span class="tut-money"[\s\S]*<\/span>/) || [''])[0]), d: 'You are looking inside a floor, so a tap on the building picks what is inside it. Tap <b>EXT</b> at the top to see the whole property, then tap the building.',
      sel: '#floors [data-v="ext"]', lbl: 'Exterior view' };
    const sel = step.sel || '';
    if (/^#speed /.test(sel) && this.timeLocked()) {
      if (this.tool && TOOLS[this.tool]) return { ...step, redirect: 'tool', t: 'Put away the build tool', d: `Time is held while the <b>${TOOLS[this.tool].name}</b> placement review is open. Tap <b>×</b> on the build bar, then use the time controls.`, sel: '#abar [data-a="cancelTool"]', lbl: 'Stop building' };
      if (this.sheetTall && this.$('sheet').firstChild) return { ...step, redirect: 'back', t: 'Tap <b>Back to map</b>', d: 'Time is held while this panel is expanded. Tap <b>Back to map</b> at the top of the panel; time resumes at the outlined speed, then you can tap <b>1x</b>.', sel: '.sheet [data-a="sheetGrow"][aria-expanded="true"]', lbl: 'Back to map' };
      if (this.modalOpen()) return { ...step, redirect: 'modal', t: 'Close this window', d: 'Time stays paused while this window is open. Close it with <b>×</b>; time returns to the speed it had before, then you can tap <b>1x</b>.', sel: '.modal [data-a="modalClose"]', lbl: 'Close' };
      if (this.popupBlocks?.has('convo')) return { ...step, redirect: 'requests', t: 'Answer the waiting request', d: 'A customer request is holding time. Open <b>Requests</b> and choose a response; then use the time controls.', sel: '[data-a="requests"]', lbl: 'Requests' };
      return { ...step, redirect: 'held', sel: null, lbl: '' }; // never ring a control that cannot respond
    }
    // A let-time-run step is satisfied by any running speed: never ring 1x while the game runs at 2x or 4x.
    if (step.run && this.sim.s.speed > 0) return { ...step, redirect: 'running', sel: null, lbl: '' };
    // The panels are split into named views: when the required control is not on screen yet, the instruction names its view.
    const section = sectionOfSel(sel);
    if (section && this.tab === section[0] && typeof document !== 'undefined' && this.root.querySelector) {
      const el = this.root.querySelector(sel), view = this.viewOfSection(section[1]), viewBtn = view && this.root.querySelector(`.sheet .view-switch [data-v="${view}"]`);
      // Section already chosen and its control rendered but below a short screen's fold: keep the real step (the ring scrolls it into view).
      // A control inside a hidden part of the panel (the compact panel hides its details) has no layout box and cannot be
      // scrolled into view, so it does not count as chosen: the coach asks to choose the section again.
      const laidOut = !!el && (typeof el.getClientRects !== 'function' || el.getClientRects().length > 0);
      const chosen = laidOut && !!view && this.sheetTall && this.panelViews?.[this.tab] === view;
      // MI R2: the section lives in a named view. An expanded panel opens that view by itself (revealGuideEl); a compact
      // panel shows the view switcher, so the coach names the view and rings its button.
      if (viewBtn && !this.sheetTall && !(el && (this.guideVisible(el) || chosen))) return { ...step, redirect: 'section', section, t: `Open <b>${view}</b>`, d: `The ${section[0] === 'operate' ? 'Operate' : 'Business'} panel is split into views. Tap <b>${view}</b> at the top of the panel; then ${step.t.replace(/<[^>]+>/g, '')}.`, sel: `.sheet .view-switch [data-v="${view}"]`, lbl: 'Open ' + view };
    }
    // An armed tool that differs from the step's tool, or the right tool on the wrong floor: following the map target
    // would quote the wrong thing, so point at the one-tap fix (it arms the right tool on the right floor).
    const mm = this.placementMismatch(step);
    if (mm) { const W = TOOLS[mm.want.tool].name, A = TOOLS[mm.armed].name, F = (mm.want.f || 0) + 1;
      return { ...step, redirect: 'switch', mismatch: mm, // blueprint kept: the card still offers Use suggested placement
        t: mm.kind === 'tool' ? `Switch to ${W}` : `Switch to F${F} for this ${W}`,
        d: mm.kind === 'tool' ? `<b>${A}</b> is still armed, so a hold would place another ${A}. Tap <b>Use suggested placement</b> for the ${W} on F${F}, or <b>×</b> to put the ${A} away.`
          : `This ${W} goes on F${F}; you are on F${mm.floor + 1}. Tap <b>Use suggested placement</b> to switch to F${F}.`,
        sel: '#tut [data-a="suggestPlacement"]', lbl: mm.kind === 'tool' ? `Switch to ${W}` : `Switch to F${F}`, alt: '#abar [data-a="cancelTool"]', altLbl: 'Stop building' }; }
    const buildStep = step.placement || step.blueprint || /#abar|data-a="tool"|^\.cats|data-v="build"|^#speed /.test(sel);
    if (this.tool && !buildStep && TOOLS[this.tool]) return { ...step, redirect: 'tool', t: 'Put away the build tool', d: `The <b>${TOOLS[this.tool].name}</b> tool is still armed, so map taps would place it. Tap <b>×</b> on the build bar first.`, sel: '#abar [data-a="cancelTool"]', lbl: 'Stop building' };
    return step;
  }
  pauseBeat() { return !this.title && !!curBeat(this.sim)?.pause; }
  tutKeepsCamera() { const s=this.sim.s; return !!(s.tut?.on && !s.lesson && ['II','III','IV'].includes(curBeat(this.sim)?.act)); }
  // The visitor this part of the tutorial is about, once they are on the property.
  visitorHere() { const s = this.sim.s, a = s.agents.find((x) => x.kind === 'cust' && x.tenant === s.tut?.visitor && !['leave', 'driveOut'].includes(x.st)); return a && this.g.showcase?.followAgent && !this.g.showcase.street?.on ? a : null; }
  walkWithVisitor() { const a = this.visitorHere(), sc = this.g.showcase; if (!a) return; this.setTab(null); this.select(null); this.tutBrief = false; this.tutMin = true; this.renderTut(true); if (sc.followAgent?.(a)) { if (this.sim.s.speed === 0) this.requestSpeed(1); this.sfx('confirm'); } }
  tutFocus() { const b = curBeat(this.sim); return b && b.focus ? b.focus(this.sim) : null; }
  renderTut(force = false) {
    const s = this.sim.s, box = this.$('tut');
    const hold = this.pauseBeat();
    if (hold) { this.tutMin = false; this.pauseForPopup('tutorial'); this.popupResume = 0; } // closing it never restores a run speed
    else if(!this.title && !this.tutMin && curBeat(this.sim)) this.pauseForPopup('tutorial'); else this.resumePopup('tutorial');
    if (s.scenario && !this.title && !(careerEligibility(s).eligible && (s.lesson || s.lessonOffer))) { this.renderScenario(force); return; }
    this.resumePopup('scenario');
    const b = this.title ? null : curBeat(this.sim);
    if(!this.title&&!b&&!s.scenario&&!s.lessonOffer&&s.mode==='sandbox'&&(this.reserveWait?.active||this.reserveWait?.pending||this.reserveNotice)){
      if((this.pointerBusy||this.menuTouch||performance.now()<(this.menuScrollUntil||0))&&!force)return;
      this.resumePopup('lessonOffer');
      const html=`<div class="tut"><div class="rescue-bridge reserve-wait-bridge">${this.sandboxReserveHtml()}</div></div>`;
      if(box.innerHTML!==html)box.innerHTML=html;
      this.tutKey=null;return;
    }
    if (!b) {
      this.guideStep = null; this.root?.classList?.remove('tut-review-compact');
      // one card at a time on phones: hold a new lesson offer while banners or notifications are up, but never longer than 12 s
      if (s.lessonOffer !== this.offerSeen) { this.offerSeen = s.lessonOffer; this.offerT = performance.now(); }
      const held = this.phone() && performance.now() - (this.offerT || 0) < 12000 && ((this.g.showcase && this.g.showcase.bannerBusy && this.g.showcase.bannerBusy()) || this.toasts.length > 0);
      // The stylesheet hides the offer chip while a panel or build bar is open; an offer nobody can see or dismiss must not
      // hold time, so it waits (unpaused) and appears, holding time as usual, once the panel closes.
      const covered = !!(this.$('sheet')?.firstChild || this.$('abar')?.firstChild);
      const off = !this.title && !held && !covered && s.lessonOffer && offerStands(this.sim, s.lessonOffer) && lessonById(s.lessonOffer);
      if (off) this.pauseForPopup('lessonOffer'); else this.resumePopup('lessonOffer');
      const key = 'offer:' + (off ? off.id : '');
      if (!force && key === this.tutKey) return; this.tutKey = key; this.rend.setFocus(null);
      box.innerHTML = off ? `<div class="tut offer"><button class="lesson-chip decision-prompt" data-a="lessonStart" data-v="${off.id}"><small>Optional lesson · paused</small><b>${off.title}</b></button><button class="x" data-a="lessonLater" data-v="${off.id}" aria-label="Dismiss optional lesson">${I.x}</button></div>` : '';
      return;
    }
    const isLesson = !!s.lesson;
    this.advanceLessonTool();
    const st = stepState(this.sim, this); const cur = st.cur, step = this.resolveStep(b.steps[cur]);
    const showBtn = !!b.button && (!b.buttonWhen || b.buttonWhen(this.sim, this));
    const bk = isLesson ? 'L' + s.lesson.id : tutBeatIndex(s);
    const heldN = this.sim.heldReviews().length;
    if (this.tutMin || isLesson || !b.steps) this.tutBrief = false;
    const brief = !!this.tutBrief, H = !isLesson && b.hold && b.hold.when(this.sim) ? b.hold : null, eta = !brief && !isLesson ? waitEta(this.sim, b.steps[cur]) : '', walk = !brief && step?.walk && this.visitorHere();
    const key = [brief, H?.flag, eta, walk, bk, this.tutMin, cur, st.done.join(''), showBtn, this.tutWhy, step?.redirect || '', heldN, ['vertical', 'collections'].includes(b.id) ? step?.t : ''].join(':'); // Beat 13 and 14 step text carries live figures
    this.guideStep = step; this.guideKey = bk + ':' + cur + (step?.redirect || '');
    // Build-status lesson: the review drops its optional sections so the footprint, cost and cash after show together.
    this.root?.classList?.toggle('tut-review-compact', !!(step?.compactReview && showBtn));
    if (!force && key === this.tutKey) return; this.tutKey = key;
    // map focus follows the current step
    const oid = step && step.obj ? step.obj(this.sim) : null;
    const bp=this.currentBlueprintPlan();
    const cell=bp ? bp.a : step?.cell;
    const f = oid ? { obj: oid } : cell ? { cell, f: bp?.f ?? step.f ?? 0 } : this.tutFocus();
    this.rend.setFocus(f);
    const n = b.steps.length, doneN = st.done.filter((x, i) => x || i < cur).length;
    // Keep the authored tutorial and step selectors intact. Use the HUD names in visible copy.
    const hudNames=text=>text.replace(/\bEXT\b/g,'EXT (Yard)').replace(/\bF1\b/g,'Floor 1').replace(/right-hand rail/g,'view controls');
    const li = (x, i, cls) => `<li class="${cls}"><span class="ck">${cls === 'done' ? '&#10003;' : i + 1}</span><span class="tx">${x.t}${cls === 'cur' && x.d ? `<details class="step-help"><summary>Instructions</summary><span class="how">${x.d}</span></details><span class="how-line">${x.d}</span>` : ''}</span></li>`;
    let items = '';
    b.steps.forEach((x, i) => { if (i === cur) items += li(step, i, 'cur');  });
    box.innerHTML = `<div class="tut ${this.tutMin ? 'min' : ''}${brief ? ' brief' : ''} ${showBtn ? 'has-btn' : ''}${b.pause ? ' final' : ''}${b.brk ? ' break' : ''}${step?.redirect === 'switch' ? ' switching' : ''}"><div class="ch"><span>${isLesson ? 'Lesson' : beatHeader(tutBeatIndex(s))}</span>${b.pause ? '' : `<button class="mini" aria-expanded="${!this.tutMin}" aria-label="${this.tutMin ? 'Expand tutorial details' : 'Collapse tutorial details'}" data-a="tutMin">${this.tutMin ? 'Details' : 'Less'}</button>`}</div>
      <div class="tut-body"><h4>${b.title}</h4><p class="intro">${b.body}</p>${brief ? `<div class="brief-row"><button class="btn pri" data-a="tutStart">${H ? 'Show me how' : 'Let\u2019s go'}</button>${H ? `<button class="btn" data-a="tutHold">${holdLabel(H, this.sim)}</button>` : ''}</div><p class="note">Time is waiting while you read.</p>` : ''}
      <div class="prog"><i style="width:${Math.round(100 * doneN / n)}%"></i><span>Step ${Math.min(cur + 1, n)} of ${n}</span></div>
      <ol class="steps">${hudNames(items)}</ol>${eta ? `<p class="tut-eta">${eta}</p>` : ''}
      ${heldN ? `<p class="note held-note">${heldN} owner request${heldN === 1 ? ' is' : 's are'} waiting. ${heldN === 1 ? 'It' : 'They'} will appear ${isLesson ? 'when this lesson ends' : b.brk ? 'after you tap Continue' : b.pause ? 'after you finish the tutorial' : 'at the next stopping point'}.</p>` : ''}
      ${b.why ? `<div class="why ${this.tutWhy ? 'open' : ''}"><button class="mini" data-a="tutWhy">${this.tutWhy ? 'Hide' : b.whyLabel || 'Why this matters'}</button>${this.tutWhy ? `<p>${b.why}</p>` : ''}</div>` : ''}
      </div><div class="row tut-actions">${walk ? '<button class="btn pri" data-a="tutWalk">Walk with them</button>' : ''}${H && !brief ? `<button class="btn sm${typeof H.label === 'function' && /while/.test(holdLabel(H, this.sim)) ? ' pri' : ''}" data-a="tutHold">${holdLabel(H, this.sim)}</button>` : ''}${(step?.blueprint || step?.placement) ? `<button class="btn sm${step.redirect === 'switch' ? ' pri' : ''}" data-a="suggestPlacement">Use suggested placement</button>` + '<button class="btn sm" data-a="showPlacement">Show me where</button>' + (b.id==='up' ? '<button class="skip" data-a="recheckLayout">Recheck my layout</button>' : '') : ''}${b.review === 'fin' ? `<button class="btn sm${s.tut.flags.finSeen ? '' : ' pri'}" data-a="finReview">Review the project</button>` : ''}${showBtn ? `<button class="btn pri${hold ? ' decision-prompt' : ''}" data-a="tutNext">${b.button}</button>` : (step?.placement||step?.blueprint ? '<span class="mini">Hold at Start, drag to End. Review, then Confirm.</span>' : '<span class="mini">Follow the steps - the ring shows where to tap</span>')}${isLesson ? '<button class="skip" data-a="lessonEnd">End lesson</button>' : b.pause ? '' : '<button class="skip" data-a="tutSkip">Skip tutorial</button>'}</div></div>`;
  }
  // The placement the current RESOLVED step asks for. A step that is waiting on, or missing, a prerequisite (e.g. an
  // elevator committed before its hallways finished) asks for no placement, so nothing invites placing again.
  currentBlueprintPlan() {
    const step=stepState(this.sim,this).cur, raw=curBeat(this.sim)?.steps[step];
    if(raw?.prereq && raw.prereq(this.sim)) return null; // the same condition resolveStep() uses to drop the placement
    return this.stepPlacement(raw);
  }
  // Authoritative placement (tool, floor, cells) for a lesson step. Side-effect free and independent of resolveStep(),
  // so resolveStep() can use it. Lights take two placements: F1 first, then F2.
  stepPlacement(st) {
    if(!st||!(st.blueprint||st.placement)) return null;
    if(this.sim.s.lesson?.id!=='up') return authoredPlacement(this.sim,st);
    const key=st.blueprint;
    const l=verticalLayout(this.sim); if(!l?.plans) return null;
    return l.plans[key==='lights' ? (this.sim.objs('light').some(o=>(o.f||0)===0&&o.x>=l.sh.x&&o.x<l.sh.x+l.sh.w&&o.y>=l.sh.y&&o.y<l.sh.y+l.sh.h&&this.sim.s.hall[0][this.sim.idx(o.x,o.y)]) ? 'light2' : 'light') : key] || null;
  }
  // The armed build tool cannot do what the step asks: a different tool, or the right tool on the wrong floor (a hold
  // there would quote the wrong thing). Null when nothing is armed, outside tutorials, or tool and floor both match.
  placementMismatch(st) {
    if(!this.tool||!TOOLS[this.tool]||!st||(st.prereq&&st.prereq(this.sim))) return null;
    const want=this.stepPlacement(st); if(!want||!TOOLS[want.tool]) return null;
    if(this.tool!==want.tool) return {kind:'tool',want,armed:this.tool};
    const f=want.f||0; if(this.toolFloor()!==f) return {kind:'floor',want,armed:this.tool,floor:this.toolFloor()};
    return null;
  }
  suggestPlacement() {
    const a=this.currentBlueprintPlan(); if(!a) { this.toast(this.sim.s.lesson?.id==='up' ? verticalCheck(this.sim) : 'The suggested spot is blocked. Choose another valid placement or clear the taught area.'); return; }
    // Act II keeps the player's camera: the floor changes only when the armed floor is wrong; no pan, zoom or framing.
    const keep=this.tutKeepsCamera();
    if(!keep||this.toolFloor()!==(a.f||0)) this.setView(a.f); this.pickTool(a.tool); this.flip=!!a.flip; this.climate=!!a.climate;
    if (Number.isInteger(a.rotation)) this.buildRotation=a.rotation;
    // Two-floor lesson on a phone: the review starts compact and the outline is refit once the panels settle.
    const up=!keep&&this.sim.s.lesson?.id==='up'; this.recoCompact=up;
    this.planArgs={a:{...a.a},b:{...a.b},axis:a.axis,dir:a.dir}; this.replan(); if(!keep) this.showBlueprintTarget(); if(up) this.frameRecommendation(true);
  }
  showBlueprintTarget() {
    const a=this.currentBlueprintPlan(); if(!a) return;
    this.rend.lookAt((a.a.x+a.b.x)/2,(a.a.y+a.b.y)/2);
    // Asked for by the player: frame the whole step outline (building + target) in the uncovered map area now.
    if(this.frameOutline()) this.autoPanKey=this.guideKey; else this.autoPanKey=null;
  }
  // Bring a required control into view inside its own scroller (e.g. a build card off-screen to the right on iPhone).
  revealGuideEl(el, sel = null) {
    // MI R2 §6.1: a tutorial target inside another view (or a compact panel's hidden details) opens that view first.
    const pane = el?.closest?.('.view-pane'), sheet = el?.closest?.('#sheet');
    if (sel && pane && sheet && PANEL_VIEWS[this.tab] && this.sel == null && pane.hidden && this.sheetTall) { // compact: the coach rings the view button instead
      (this.panelViews ||= {})[this.tab] = pane.dataset.view; this.attnList = null; this.renderSheet(true);
      const again = [...this.root.querySelectorAll(sel)].find((x) => !x.closest('.view-pane[hidden]')); if (again) this.revealGuideEl(again); return true;
    }
    if (!el || el.disabled || this.menuTouch || this.pointerBusy || (el.closest('details:not([open])') && !el.matches('summary'))) return false;
    let moved = false;
    for (let box = el.parentElement; box && box !== this.root; box = box.parentElement) {
      const cs = getComputedStyle(box), r = el.getBoundingClientRect(), br = box.getBoundingClientRect();
      if (/(auto|scroll)/.test(cs.overflowX) && box.scrollWidth > box.clientWidth + 1 && (r.left < br.left || r.right > br.right || r.right > innerWidth || r.left < 0)) { box.scrollLeft += (r.left + r.width / 2) - (br.left + br.width / 2); moved = true; }
      const inset = this.stickyInset(box);
      if (/(auto|scroll)/.test(cs.overflowY) && box.scrollHeight > box.clientHeight + 1 && (r.top < br.top + inset || r.bottom > br.bottom)) { box.scrollTop += r.top - br.top - 8 - inset; moved = true; }
    }
    return moved;
  }
  // Beat 14: the Collections ladder actually on screen in Business, with the returned-payment account on the books, counts as
  // the inspection (read-only flag, persisted with the tutorial). Opening Business alone, or tapping Got it, does not.
  noteAct4Seen() {
    const f = this.sim.s.tut?.on && this.sim.s.tut.beatId === 'collections' ? this.sim.s.tut.flags : null;
    if (!f || f.act4Account == null || f.act4Seen || this.title || this.tab !== 'business' || this.modalOpen()) return;
    if (this.guideVisible(this.root.querySelector('.ladder'))) { this.do({ type: 'tutFlag', flag: 'act4Seen' }); this.sim.poll(); this.renderTut(true); }
  }
  guideVisible(el) {
    if(!el || el.disabled || (el.closest('details:not([open])') && !el.matches('summary'))) return false; const r=el.getBoundingClientRect();
    if(r.width<2||r.height<2||r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth) return false;
    const body=el.closest('.body, .review-body, .tut-body');
    if(body) {const b=body.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2; if(cy<b.top||cy>b.bottom||cx<b.left||cx>b.right||r.bottom-b.bottom>r.height/3||b.top-r.top>r.height/3)return false;} // centre inside its scroller, at most a sliver clipped
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return !!hit && (el===hit||el.contains(hit));
  }
  mapPointClear(p) {
    // The point itself must be the map (canvas, its pins or blueprint), not any interface layer.
    if (p.x < 0 || p.y < 0 || p.x > innerWidth || p.y > innerHeight) return false;
    const hit = this.root.ownerDocument.elementFromPoint && this.root.ownerDocument.elementFromPoint(p.x, p.y);
    if (hit && !(hit.id === 'view' || (hit.closest && hit.closest('#pins, #blueprint, #bubbles')))) return false;
    return !['.tut','.sheet','.actionbar','.hud','.viewctl','.tabs','#feed .convo','.modal','#celebrate.on'].some(sel=>[...this.root.ownerDocument.querySelectorAll(sel)].some(el=>{const r=el.getBoundingClientRect();return r.width>0&&p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;}));
  }
  // True while the current tutorial step asks for a tap on a map object that bubbles must not intercept.
  coachClearsMapTap() { if(this.title||!curBeat(this.sim)) return false; const raw=curBeat(this.sim).steps?.[stepState(this.sim,this).cur]; return !!raw?.clearMapTap; }
  // The lesson prerequisite currently holding the step (waiting on or missing a hallway), or null.
  lessonPrereq() { const step=stepState(this.sim,this).cur, raw=curBeat(this.sim)?.steps[step]; return raw?.prereq ? raw.prereq(this.sim) : null; }
  // Interface rectangles captions must not cover (HUD, instruction, panels, navigation, toasts, the coach ring).
  captionObstacles() {
    const out=[]; if(typeof document==='undefined'||!this.root?.querySelectorAll) return out;
    for(const el of this.root.querySelectorAll('.hud > *, #speed, .viewctl, .viewextra, #tut .tut, #tabs, .sheet, .actionbar, #feed .toast, #feed .convo, #guide:not([hidden])')) {const r=el.getBoundingClientRect(); if(r.width>0&&r.height>0) out.push({l:r.left,t:r.top,r:r.right,b:r.bottom});}
    return out;
  }
  measureCaption(t,cls) {
    if(this.capCtx===undefined){try{this.capCtx=document.createElement('canvas').getContext('2d')||null;}catch(e){this.capCtx=null;}}
    const c=this.capCtx; if(!c) return t.length*(cls==='secondary'?6:7); c.font=`700 ${cls==='secondary'?10:12}px system-ui`; return c.measureText(t).width;
  }
  updateBlueprint() {
    const box=this.$('blueprint'); if(!box) return;
    const yard = this.yardGuide?.sim === this.sim && this.tool === this.yardGuide.args.tool && this.plan ? this.plan.args : null;
    // A recommended unit (Growth or yard opportunity) is outlined and captioned at its spot until the player moves it.
    const recoUnit = this.recoActive() && this.plan?.units?.length && this.sim.s.lesson?.id!=='up';
    if(this.title||this.modalOpen()||(!curBeat(this.sim)&&!yard&&!recoUnit)||this.menuTouch) {box.innerHTML='';this.capPrev=null;return;}
    const sim=this.sim,l=sim.s.lesson?.id==='up'?verticalLayout(sim):null,a=yard || this.currentBlueprintPlan(),pre=l?.plans?this.lessonPrereq():null; if(!a&&!l?.plans&&!recoUnit) {box.innerHTML='';return;}
    const project=(x,y,f=0)=>this.rend.project(x,y,f*FLOOR_H);
    const caps=[]; let shapes='';
    // Outline only; its caption (if any) joins the shared layout with its priority.
    const polygon=(a,b,f,color,label,prio,cls)=>{const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(b.x-a.x)+1,h=Math.abs(b.y-a.y)+1; const pts=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([x,y])=>project(x,y,f)); if(!pts.every(p=>p.vis))return;const c=project(x+w/2,y+h/2,f);shapes+=`<polygon points="${pts.map(p=>p.x+','+p.y).join(' ')}" fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width="2" stroke-dasharray="6 4"/>`; if(label) caps.push({t:label,ax:c.x,ay:c.y,prio,cls});};
    const done=(k)=>verticalDone(sim,k);
    if(l?.plans) {
      // Building context: the footprint, captioned only before it exists. Completed work is not re-advertised.
      polygon(l.plans.shell2.a,l.plans.shell2.b,0,'#7adbe8',l.proposed?`${l.sh.w} × ${l.sh.h} · 2 floors`:'',CP.context);
      if(!done('aisle')&&a?.tool!=='aisle') polygon(l.plans.aisle.a,l.plans.aisle.b,0,'#7adbe8','Drive aisle',CP.secondary,'secondary');
      // Waiting on / missing a hallway: show that hallway, never a placement cue for the step being held.
      if(pre) pre.states.forEach((st,f)=>{ if(st==='built') return; const hp=l.plans[f===0?'hall':'hall2']; if(hp) polygon(hp.a,hp.b,f,'#ffb648',st==='ordered'?`F${f+1} hallway · under construction`:`F${f+1} hallway needed`,CP.prerequisite); });
    }
    if(a) { const planned=this.sim.plan(a),items=planned.items||[], cells=items.filter(c=>c.x!=null&&c.y!=null); const start=cells.length?{x:Math.min(...cells.map(c=>c.x)),y:Math.min(...cells.map(c=>c.y))}:a.a,end=cells.length?{x:Math.max(...cells.map(c=>c.x)),y:Math.max(...cells.map(c=>c.y))}:a.b; const mm=this.placementMismatch(curBeat(sim)?.steps[stepState(sim,this).cur]); // wrong tool/floor armed: describe, never invite
      polygon(start,end,a.f,mm?'#9fb3c8':'#ffd23a',mm?`${TOOLS[a.tool].name} goes here · F${(a.f||0)+1}`:TOOLS[a.tool].name,CP.target); const uc=mm?'#9fb3c8':'#ffd23a'; for(const u of planned.units||[]) {polygon({x:u.x,y:u.y},{x:u.x+u.w-1,y:u.y+u.h-1},a.f,uc,'');const c=project(u.x+u.w/2+u.dir[0]*u.w/2,u.y+u.h/2+u.dir[1]*u.h/2,a.f),d=project(u.x+u.w/2+u.dir[0]*(u.w/2+.6),u.y+u.h/2+u.dir[1]*(u.h/2+.6),a.f);if(c.vis&&d.vis)shapes+=`<line x1="${c.x}" y1="${c.y}" x2="${d.x}" y2="${d.y}" stroke="${uc}" stroke-width="4"/><circle cx="${d.x}" cy="${d.y}" r="3" fill="${uc}"/>`; }
      const single=a.a.x===a.b.x&&a.a.y===a.b.y;
      if(!mm&&!yard) for(const [c,label] of [[a.a,single?'Place here':'Start here'],[a.b,single?'':'End here']]){const p=project(c.x+.5,c.y+.5,a.f);if(!p.vis)continue;shapes+=`<circle cx="${p.x}" cy="${p.y}" r="7" fill="#ffd23a"/>`;if(label)caps.push({t:label,ax:p.x,ay:p.y,prio:CP.target,dy:label==='End here'?23:-15});}}
    if(recoUnit&&!a) { const f=this.plan.args.f||0, n=this.plan.units.length, T=TOOLS[this.tool];
      for(const u of this.plan.units) { polygon({x:u.x,y:u.y},{x:u.x+u.w-1,y:u.y+u.h-1},f,'#ffd23a','');
        if(u.dir){const c=project(u.x+u.w/2+u.dir[0]*u.w/2,u.y+u.h/2+u.dir[1]*u.h/2,f),d=project(u.x+u.w/2+u.dir[0]*(u.w/2+.6),u.y+u.h/2+u.dir[1]*(u.h/2+.6),f);if(c.vis&&d.vis)shapes+=`<line x1="${c.x}" y1="${c.y}" x2="${d.x}" y2="${d.y}" stroke="#ffd23a" stroke-width="4"/><circle cx="${d.x}" cy="${d.y}" r="3" fill="#ffd23a"/>`;} }
      // Caption just above the outlined spot, so it names the spot without covering it.
      const pts=this.plan.units.flatMap(u=>[u.x,u.x+u.w].flatMap(x=>[u.y,u.y+u.h].map(y=>project(x,y,f)))).filter(p=>p.vis);
      if(pts.length) caps.push({t:`New ${n>1?n+' × ':''}${T.name} here`,ax:(Math.min(...pts.map(p=>p.x))+Math.max(...pts.map(p=>p.x)))/2,ay:Math.min(...pts.map(p=>p.y)),prio:CP.target,dy:-8});
    }
    if(l?.plans) { // secondary route context, only while that part is still to be placed
      for(const [c,label,k] of [[l.door,'Entrance','doorWide'],[l.outer,'Loading','loading'],[l.plans.elevator.a,'Elevator','elevator']]) {if(!c||done(k)||(k==='elevator'&&(pre||a?.tool==='elevator')))continue;const p=project(c.x+.5,c.y+.5,a?.f||0);if(p.vis)caps.push({t:label,ax:p.x,ay:p.y,prio:CP.secondary,cls:'secondary',dy:-9});} }
    const L=layoutCaptions(caps,{width:innerWidth,height:innerHeight,obstacles:this.captionObstacles(),measure:(t,c)=>this.measureCaption(t,c),prev:this.capPrev});
    this.capPrev=new Map(L.placed.map(c=>[c.t,c.pick])); this.capLayout=L;
    let html=shapes;
    for(const c of L.placed) { if(c.leader){const e=edgePoint(c.box,c.ax,c.ay);html+=`<line class="bp-leader" x1="${c.ax}" y1="${c.ay}" x2="${e.x}" y2="${e.y}"/>`;} html+=`<text x="${c.x}" y="${c.y}" class="bp-label${c.cls?' '+c.cls:''}${c.prio===CP.prerequisite?' prereq':''}" data-prio="${c.prio}">${esc(c.t)}</text>`; }
    box.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`); if(box.innerHTML!==html)box.innerHTML=html;
  }
  // Once per tutorial step (waiting states included): if the step's outline is not inside the uncovered map area,
  // pan it there (zooming out only if it cannot fit). Never during a drag or pinch; a step that changes mid-gesture is
  // left alone, and after framing the player's own camera movement is never undone.
  stepOutline() {
    if (this.projectProposal?.sim === this.sim && this.plan && matchesProject(this.plan.args, this.projectProposal.key)) { const b=PROJECTS[this.projectProposal.key].bounds; return [b.x,b.x+b.w].flatMap(x=>[b.y,b.y+b.h].flatMap(y=>[[x,y,0],[x,y,FLOOR_H]])); }
    if (this.yardGuide?.sim === this.sim && this.tool === this.yardGuide.args.tool && this.plan?.units?.length) {
      return this.plan.units.flatMap(u => [u.x,u.x+u.w].flatMap(x => [u.y,u.y+u.h].flatMap(y => [[x,y,0],[x,y,FLOOR_H]])));
    }
    const l=this.sim.s.lesson?.id==='up'?verticalLayout(this.sim):null; if(!l?.plans) return null;
    const rects=[[l.plans.shell2.a,l.plans.shell2.b,0,2]], a=this.currentBlueprintPlan(), pre=this.lessonPrereq();
    if(a) rects.push([a.a,a.b,a.f||0,1]);
    if(pre) pre.states.forEach((st,f)=>{const hp=st!=='built'&&l.plans[f===0?'hall':'hall2']; if(hp) rects.push([hp.a,hp.b,f,1]);});
    const pts=[]; for(const [p,q,f,fl] of rects){const x0=Math.min(p.x,q.x),x1=Math.max(p.x,q.x)+1,y0=Math.min(p.y,q.y),y1=Math.max(p.y,q.y)+1; for(const x of [x0,x1])for(const y of [y0,y1])for(const z of [f*FLOOR_H,(f+fl)*FLOOR_H])pts.push([x,y,z]);}
    return pts;
  }
  frameStep() {
    const key=this.guideKey; if(!key||key===this.frameKey||this.title||this.modalOpen()) return;
    this.frameKey=key; if(this.pointerBusy) return; // the player is mid-gesture: leave the camera to them
    if(this.frameOutline()) this.autoPanKey=key; // the ring's own once-per-step pan is now satisfied
  }
  // Fit the current step's outline inside the measured usable area. Returns false when there is nothing to frame.
  frameOutline() {
    if(typeof innerWidth==='undefined'||!this.$('tabs')?.getBoundingClientRect||!this.rend?.project) return false; // no page to measure (headless)
    const pts=this.stepOutline(); if(!pts) return false;
    const r=this.safeRect(), m=12, R=this.rend;
    const bb=()=>{let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const [x,y,z] of pts){const p=R.project(x,y,z);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}return {x0,x1,y0,y1};};
    let b=bb(); if(b.x0>=r.left+m&&b.x1<=r.right-m&&b.y0>=r.top+m&&b.y1<=r.bottom-m) return true;
    const k=Math.min((r.right-r.left-2*m)/(b.x1-b.x0),(r.bottom-r.top-2*m)/(b.y1-b.y0));
    if(k<1&&R.zoomBy){R.zoomBy(k*0.97);b=bb();} // zoom out only as far as needed; never zoom in on the player
    R.pan((r.left+r.right)/2-(b.x0+b.x1)/2,(r.top+r.bottom)/2-(b.y0+b.y1)/2);
    return true;
  }
  // Section step with the chooser open: the ring target is the step's own menu option (e.g. Pricing), not the selector.
  // `el` is what the step's selector currently resolves to: when that is the selector itself (a step that asks for a
  // section) or a control the open menu hides, the option is the real next tap. Null when the menu is not open.
  sectionMenuOption(step, el) {
    const sec = step.section || sectionOfSel(step.sel);
    if (!sec || this.tab !== sec[0] || !this.sectionMenuKey || this.sectionMenuKey !== this.tab) return null;
    if (el && !/data-section-picker/.test(step.sel || '')) return null; // the real control is on screen and tappable
    const opt = [...this.root.querySelectorAll('.sheet [data-section-menu] [data-a="section"]')].find((b) => b.dataset.v === sec[1]);
    if (!opt) return null;
    if (!this.guideVisible(opt)) this.revealGuideEl(opt); // a short sheet scrolls the menu: bring the option into view
    return this.guideVisible(opt) ? { el: opt, lbl: 'Tap ' + sec[2] } : null;
  }
  // Coach ring: points at the current step's DOM control, or the control that leads to it, or its map spot.
  guideTarget() {
    const step = this.guideStep; if (!step || this.title || this.modalOpen()) return null;
    const vis = (el) => this.guideVisible(el) ? el : null;
    // PX-02A: the first VISIBLE match, so a hidden duplicate (e.g. a collapsed panel's copy) never hides the ring.
    const q = (sel) => { const all = this.root.querySelectorAll ? this.root.querySelectorAll(sel) : null; if (all && all.length) { for (const e of all) if (vis(e)) return e; return null; } return vis(this.root.querySelector(sel)); };
    let sel = step.sel;
    if (sel) {
      let el = q(sel);
      if (!el && this.revealedKey !== this.guideKey) { const raw = this.root.querySelector(sel); if (raw) { this.revealedKey = this.guideKey; if (this.revealGuideEl(raw, sel)) el = q(sel); } }
      // The section menu is already open: the next tap is on its option, so the ring goes there, never back on the selector.
      const target = this.sectionMenuOption(step, el); if (target) return target;
      const tm = /data-a="tool"\]\[data-v="(\w+)"/.exec(sel);
      if (!el && tm) { // walk the menu path: Build tab -> category -> tool
        const T = TOOLS[tm[1]];
        if (this.tool === tm[1]) el = null; else if (this.tab !== 'build') el = q('#tabs [data-v="build"]'); else if (this.cat !== T.cat) el = q(`.cats [data-v="${T.cat}"]`);
        else { const raw = this.root.querySelector(sel); if (raw) { this.revealGuideEl(raw); el = q(sel); if (el) return { el, lbl: step.lbl || 'Tap here' }; } } // category already chosen: reveal the card, never re-point at the category
        if (el) return { el, lbl: this.tab !== 'build' ? 'Open Build' : 'Tap ' + CATEGORIES.find((c) => c.id === T.cat).name };
      }
      if (!el && /^\.cats/.test(sel) && this.tab !== 'build') { el = q('#tabs [data-v="build"]'); if (el) return { el, lbl: 'Open Build' }; }
      if (!el && /data-cmd\*='"role"/.test(sel) && this.tab !== 'operate') { el = q('#tabs [data-v="operate"]'); if (el) return { el, lbl: 'Open Operate' }; }
      if (!el && /overlay/.test(sel) && this.tab !== 'operate') { el = q('#tabs [data-v="operate"]'); if (el) return { el, lbl: 'Open Operate' }; }
      // The control sits in another view of this panel: point at that view's switcher button.
      const section = sectionOfSel(sel);
      if (!el && section && this.tab === section[0]) { const view = this.viewOfSection(section[1]); if (!(view && this.sheetTall && this.panelViews?.[this.tab] === view)) { el = view && q(`.sheet .view-switch [data-v="${view}"]`); if (el) return { el, lbl: 'Open ' + view }; } }
      // Any other control that sits in a view pane of this panel (another view, or the compact panel's hidden part): ring that view's button.
      if (!el && PANEL_VIEWS[this.tab] && this.sel == null && this.root.querySelectorAll) {
        const raw = [...this.root.querySelectorAll(sel)].find((e) => e.closest?.('#sheet .view-pane')), pane = raw?.closest('.view-pane'), view = pane?.dataset?.view;
        // Its view is already open in the expanded panel (the player just chose it): scroll the control into view and ring it.
        if (view && this.sheetTall && !pane.hidden) { this.revealGuideEl(raw); el = q(sel); if (el) return { el, lbl: step.lbl || 'Tap here' }; }
        else { el = view && q(`.sheet .view-switch [data-v="${view}"]`); if (el) return { el, lbl: 'Open ' + view }; }
      }
      if (el) return { el, lbl: step.lbl || (sel === '#speed [data-v="4"]' ? 'Speed up' : 'Tap here') };
    }
    // Never an actionable map ring while the armed tool/floor is wrong: the one-tap fix, else the build bar's ×, else nothing.
    if (step.redirect === 'switch') { const alt = step.alt && q(step.alt); return alt ? { el: alt, lbl: step.altLbl } : null; }
    const oid = step.obj && step.obj(this.sim); const o = oid && this.sim.s.objects[oid];
    const passive = /^(Watch|Let|Keep)\b/.test(step.t);
    // Prefer the object's own tappable pin (a real button that selects it) when it is visible and uncovered.
    if (o) { const pin = this.root.querySelector(`#pins .pin[data-k="obj"][data-id="${o.id}"]`); if (pin && !pin.dataset.n && this.guideVisible(pin)) return { el: pin, lbl: step.lbl || (passive ? 'Watch here' : 'Tap here'), passive }; }
    const bp=this.currentBlueprintPlan(); const sc=bp?.a||step.cell;
    // PX-02A: an object ring sits on the part of the object the player sees (roof, lamp head), where a tap picks it.
    const ringTop = (ob) => { const t = this.objTop(ob); return this.rend.view === 'ext' && (ob.f || 0) === 0 && ob.type !== 'shell' && this.sim.D.shellAt[ob.y * this.sim.s.W + ob.x] ? this.objTop(this.sim.s.objects[this.sim.D.shellAt[ob.y * this.sim.s.W + ob.x]]) : ob.type === 'light' || ob.type === 'camera' ? t - 0.1 : t * 0.9; };
    const c = o ? { x: o.x + (o.w || 1) / 2, y: o.y + (o.h || 1) / 2, f: o.f || 0, h: ringTop(o) } : sc ? { x: sc.x + 0.5, y: sc.y + 0.5, f: bp?.f ?? step.f ?? 0, h: 0 } : null;
    if (c) {
      let p = this.rend.project(c.x, c.y, c.f * FLOOR_H + c.h);
      if (this.autoPanKey !== this.guideKey && !this.pointerBusy) { this.autoPanKey = this.guideKey; if (this.panClear(p, c)) p = this.rend.project(c.x, c.y, c.f * FLOOR_H + c.h); }
      if (p.vis && this.mapPointClear(p)) return { x: p.x, y: p.y, lbl: step.lbl || (/^(Watch|Let|Keep)\b/.test(step.t) ? 'Watch here' : /drag/i.test(step.t) ? 'Drag here' : 'Tap here'), map: true, passive: /^(Watch|Let|Keep)\b/.test(step.t) };
    }
    return null;
  }
  // Once per step: if the map target sits under the tutorial card, a sheet or off-screen, pan it into the clear area.
  panClear(p, c) {
    const W = innerWidth, H = innerHeight;
    const els = [this.root.querySelector('.tut'), this.$('sheet').firstChild, this.$('abar').firstChild].filter(Boolean);
    const rs = els.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
    const hit = rs.some((r) => p.x > r.left - 24 && p.x < r.right + 24 && p.y > r.top - 40 && p.y < r.bottom + 24);
    const off = !p.vis || p.y < 70 || p.y > H - 100 || p.x < 20 || p.x > W - 70;
    if (!hit && !off) return false;
    const sr = this.safeRect(); let top = Math.max(64, sr.top), bot = Math.min(H - 96, sr.bottom), left = 8, right = W - 64; // measured HUD, not an assumed 64px
    for (const r of rs) {
      if (r.width > W * 0.6) { if ((r.top + r.bottom) / 2 > H / 2) bot = Math.min(bot, r.top); else top = Math.max(top, r.bottom); }
      else if (r.left < W / 2 && r.right < W * 0.6) left = Math.max(left, r.right);
      else if (r.bottom > H * 0.45 && r.top > H * 0.3) bot = Math.min(bot, r.top);
    }
    if (bot - top < 80) return false;
    if (!p.vis) { this.rend.lookAt(c.x - 0.5, c.y - 0.5); p = this.rend.project(c.x, c.y, c.f * FLOOR_H + (c.h || 0)); }
    this.rend.pan((left + right) / 2 - p.x, (top + bot) / 2 - p.y);
    return true;
  }
  updateGuide() {
    const g = this.$('guide'); if (!g) return;
    if (this.menuTouch || this.pointerBusy || performance.now() < (this.menuScrollUntil || 0)) { g.hidden = true; return; }
    const s = this.sim.s;
    if (s.tut && s.tut.on && tutBeatIndex(s) === 0 && !this.title) { const sig = [this.rend.zoom.toFixed(3), this.rend.rot, this.rend.center.x.toFixed(2), this.rend.center.z.toFixed(2)].join(','); if (this.lookSig == null) this.lookSig = sig; else if (performance.now() - (this.lookT0 || (this.lookT0 = performance.now())) < 2500) this.lookSig = sig; else if (sig !== this.lookSig) this.tutLooked = true; }
    this.noteAct4Seen();
    const t = curBeat(this.sim) ? this.guideTarget() : null;
    if (!t) { if (!g.hidden) g.hidden = true; this.guidePos = null; return; }
    let x, y, w, h;
    if (t.el) {
      if (this.guideScrolled !== this.guideKey) {
        this.guideScrolled = this.guideKey;
        const body = t.el.closest('.sheet .body');
        if (body) { const r = t.el.getBoundingClientRect(), br = body.getBoundingClientRect(); if (r.top < br.top || r.bottom > br.bottom) body.scrollTop += r.top - br.top - 8; }
      }
      const body = t.el.closest('.sheet .body');
      if (body) { const r = t.el.getBoundingClientRect(), br = body.getBoundingClientRect(); if (br.top - r.top > r.height / 3 || r.bottom - br.bottom > r.height / 3) { g.hidden = true; return; } }
      const r = t.el.getBoundingClientRect(); x = r.left - 4; y = r.top - 4; w = r.width + 8; h = r.height + 8;
    } else { w = h = 46; x = t.x - 23; y = t.y - 23; }
    // A ring never slides across the interface between distant targets (it would point at the wrong control mid-flight).
    const jump = this.guidePos && Math.hypot(this.guidePos[0] - x, this.guidePos[1] - y) > 120; this.guidePos = [x, y];
    g.style.transition = jump || g.hidden ? 'none' : '';
    g.hidden = false; g.classList.toggle('map', !!t.map);
    g.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; g.style.width = Math.round(w) + 'px'; g.style.height = Math.round(h) + 'px';
    const lb = g.lastChild; if (lb.textContent !== t.lbl) lb.textContent = t.lbl;
    // The label must not hide the instruction, HUD, status text or toasts: use the clear side, else drop the label.
    g.classList.remove('nolabel'); // measure the actual font and caption, including after a hidden step
    const label = lb.getBoundingClientRect();
    const blockers = [...this.root.querySelectorAll('#tut .tut, .hud > *, #speed, .viewctl, .viewextra, #feed .toast, #feed .convo, .sheet, .actionbar, #tabs, #blueprint text')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
    const place = guideLabelPlacement({left:x, top:y, bottom:y+h, width:w}, label, innerWidth, innerHeight, blockers);
    // A ring on the instruction card's own button needs no label: the card title and the button already say it.
    const inCard = !!(t.el && t.el.closest && t.el.closest('#tut'));
    if (place) lb.style.left = `${place.center - x}px`;
    g.classList.toggle('below', !!place?.below); g.classList.toggle('nolabel', inCard || !place); g.classList.toggle('passive', !!t.passive);
  }

  fmtGoal(g, v) { if (g.fmt === 'x' || g.k === 'stormOpen') return kitFmt(g, v); return g.fmt === 'pct' ? (g.k === 'elevUptime30' && v === -1 ? 'needs 7 days' : pct(v)) : g.fmt === 'money' ? (v === -1 ? 'needs 30 days' : money(Math.round(v))) : g.fmt === 'min' ? (g.k === 'elevWait' ? this.sim.elevWaitStatus().note || v.toFixed(1) + ' min' : v >= 99 ? 'no elevator' : v.toFixed(1) + ' min') : String(Math.round(v)); }
  renderScenario(force) {
    const sim = this.sim, s = sim.s, sc = s.scenario, box = this.$('tut');
    if (isComeback(s)) { this.renderComeback(force); return; }
    if (isKit(s)) { this.renderKit(force); return; }
    if(this.scMin==null) this.scMin=true;
    if(this.scMin) this.resumePopup('scenario'); else this.pauseForPopup('scenario');
    const prog = scenarioProgress(sim);
    const key = JSON.stringify([sc.status, this.scMin, sim.day, prog.map((g) => [g.met, this.fmtGoal(g, g.cur)]), sc.badDays, sc.held, sc.downDays, s.staff.length]);
    if (!force && key === this.scKey) return; this.scKey = key; this.rend.setFocus(null);
    const left = sc.deadline - sim.day + 1;
    const again = this.scShown === sc.id + sc.status; this.scShown = sc.id + sc.status;
    box.innerHTML = `<div class="tut scen ${this.scMin ? 'min' : ''} ${again && box.firstChild ? 'noanim' : ''}"><div class="ch"><span>Scenario · ${esc(sc.name)}</span><button class="mini" data-a="scenMin">${this.scMin ? 'Show' : 'Hide'}</button></div>
      <h4>${sc.status === 'won' ? 'Scenario complete' : sc.status === 'lost' ? 'Scenario failed' : sc.deadline == null ? `Day ${sim.day} · no deadline` : `Day ${sim.day} of ${sc.deadline} · ${left} left`}</h4>
      <ul class="goals">${prog.map((g) => `<li class="${g.met ? 'met st-done' : 'st-out'}"><span class="ck" role="img" aria-label="${g.met ? 'met' : 'not yet met'}">${g.met ? '&#10003;' : ''}</span><span>${esc(g.label)}</span><b>${unmetText(g, this.fmtGoal(g, g.cur))}</b></li>`).join('')}</ul>
      ${sc.fail?.cashBelow != null ? `<p class="fail ${sc.badDays ? 'on' : ''} ${sc.badDays && sc.fail.cashDays && sc.badDays >= sc.fail.cashDays - 1 ? 'crit' : ''}">${sc.badDays ? `<span class="st-ic" aria-hidden="true">${sc.fail.cashDays && sc.badDays >= sc.fail.cashDays - 1 ? '&#10005;' : '!'}</span> ` : ''}Fail: cash after bills and debt (cash minus unpaid bills and credit-line balance) below ${money(sc.fail.cashBelow)} for ${sc.fail.cashDays} days${sc.badDays ? ` · ${sc.badDays} so far` : ''}${sc.deadline == null ? '' : ', or the deadline passes'}. Reserve is advisory.</p>` : ''}
      ${sc.rules ? scenarioRulesHtml(sim, esc) : ''}
      ${sc.status !== 'active' ? `<p>${sc.status === 'won' ? `Finished on day ${sc.endDay}. Keep playing this property as a sandbox if you like.` : esc(sc.why || '')}</p><p class="note career-eligibility">${esc(careerExplanation(s).text)}</p><div class="row wrap"><button class="btn pri" data-a="scnResults">See results</button><button class="btn" data-a="scenarios">Scenarios</button></div>` : ''}</div>`;
    if (sc.status !== 'active' && sc.result) recordScenarioResult(sc.result); // records count each ending once (seen list)
  }
  renderKit(force) { // SK-01 scenarios: a new decision opens the card (time pauses while it is open)
    const sim = this.sim, s = sim.s, sc = s.scenario, k = sc.kit, box = this.$('tut');
    if (this.scMin == null) this.scMin = true;
    const pend = sc.status === 'active' && k.pending ? k.pending.id : null;
    if (pend && this.kitOpened !== pend) { this.kitOpened = pend; this.scMin = false; }
    if (this.scMin) this.resumePopup('scenario'); else this.pauseForPopup('scenario');
    const key = kitCardKey(sim, this.scMin);
    if (!force && key === this.scKey) return; this.scKey = key; this.rend.setFocus(null);
    const again = this.scShown === sc.id + sc.status; this.scShown = sc.id + sc.status;
    box.innerHTML = kitCardHtml(sim, this.scMin, again && box.firstChild);
  }
  showScenarioEnd() { // PX-02C2: every family's results; kit keeps its own screen and record
    const s = this.sim.s; if (!s.scenario || s.scenario.status === 'active' || s.scenario.status === 'unavailable') return;
    if (isKit(s)) { this.showKitEnd(); return; }
    const r = s.scenario.result; if (r) recordScenarioResult(r);
    this.$('modal').innerHTML = r ? scenarioEndHtml(this.sim, undefined, nextChallengeHtml(r.id, r.won)) : noResultHtml(this.sim); this.pauseForPopup('modal');
  }
  showKitEnd() {
    const s = this.sim.s; if (!isKit(s) || !s.scenario.kit.result) return;
    recordKitResult(s.scenario.kit.result);
    this.$('modal').innerHTML = kitEndHtml(this.sim, nextChallengeHtml(s.scenario.id, s.scenario.kit.result.won)); this.pauseForPopup('modal');
  }
  renderComeback(force = false) {
    if (this.pointerBusy && !force) return;
    if (this.sim.s.scenario.v === 2) { this.renderCedar(force); return; }
    const box = this.$('tut'), previous = box.querySelector?.('.comeback'), detailOpen = !!previous?.querySelector('.comeback-details')?.open, scroll = previous?.scrollTop || 0;
    const sim = this.sim, s = sim.s, c = s.scenario, p = comebackProgress(sim);
    if (c.status === 'won' && !c.acknowledged) this.scMin = false;
    if (this.scMin) this.resumePopup('scenario'); else this.pauseForPopup('scenario');
    const owner = s.staff.find(st => st.role === 'owner'), left = owner ? sim.workRemaining(owner) : 0;
    const porter = s.staff.find(st => st.role === 'porter'), pay = ROLES.porter.wage;
    const next = p.goals.find(g => !g.met);
    const loop=yardProgress(sim),readyNow=sim.objs('unit').filter(u=>unitInService(s,u)&&u.commercial==='ready').length;
    const waiting=this.reserveWait?.active;
    const retained=this.reserveWait?.review(sim);
    const waitText=waiting?`Waiting for ${waiting.size} · ${money(Math.max(0,-waiting.quote.position.available),true)} reserve shortfall`:retained?`Waiting paused · ${retained.a.size}. ${retained.blocked?retained.reason:retained.ready?'Reserve is covered. Preview when ready.':`${money(Math.max(0,-retained.quote.position.available),true)} reserve shortfall. Resume when ready.`}`:this.reserveNotice;
    const nextText=waitText || (loop&&!loop.changed?`${loop.occupied}/${loop.total} occupied · ${loop.reserved} reserved`:readyNow?`${readyNow} ready spaces · keep rents or review pricing`:'Review demand before your next investment');
    const key = JSON.stringify([c.status, c.acknowledged, s.rescueOperation, nextText, this.scMin, p, left, !!porter, sim.financialPosition(), s.tasks.map(t=>[t.obj,t.assigned,t.queued])]);
    if (!force && key === this.scKey) return; this.scKey = key; this.rend.setFocus(null);
    const won = c.status === 'won', unavailable = c.status === 'unavailable';
    const careerLine = unavailable || won ? `<p class="note career-eligibility">${esc(careerExplanation(s).text)}</p>` : '';
    const detail = unavailable ? `<p>${esc(c.notice)}</p>${careerLine}` : `
      <h4>${won ? 'You brought the yard back.' : esc(next?.label || 'Keep improving the yard')}</h4>
      <p>${won ? 'Yard rescued. Keep it working and lease ready vacancies. Review demand and cash before investing.' : 'Use your work hours, or pay a Porter to share the workload. No deadline. You can change your approach anytime.'}</p>${careerLine}
      <div class="comeback-current">${p.restored}/6 spaces usable now · ${p.ready} vacant ready · ${p.occupied} occupied${p.reserved ? ` · ${p.reserved} reserved` : ''}</div>
      <div class="row wrap"><button class="btn" data-a="comebackWork">${won ? 'Review operations' : 'Review work'}</button>${won?`<button class="btn pri${!c.acknowledged ? ' decision-prompt' : ''}" data-a="rescueLeasing">Review leasing</button>`:''}${won && c.acknowledged ? '<button class="btn" data-a="yardExplore">Explore a row extension</button><button class="btn" data-a="comebackReadiness">Review investment readiness</button><button class="btn" data-a="comebackCareer">View career</button>' : won?'':'<button class="btn" data-a="comebackHire">Review Porter hire</button>'}</div>
      <details class="comeback-details" ${detailOpen?'open':''}><summary>${won && c.acknowledged ? 'Rescue history' : 'Goals and recovery choices'}</summary>
        <ul class="goals">${p.goals.map(g => `<li class="${g.met?'met':''}"><span class="ck">${g.met?'&#10003;':''}</span><span>${esc(g.label)}</span><b>${g.k==='comebackWing'?`${p.restored}/6`:g.met?'Done':'Pending'}</b></li>`).join('')}</ul>
        <p>Plan goal: complete two distinct restoration spaces through Owner work, or one target unit-preparation job through employed staff. Hiring alone does not complete it.</p>
        <p><b>Owner-led:</b> no direct preparation fee · ${sim.taskHours({total:WORK.makeready})}h per job · ${fmtHours(left)} of ${ROLES.owner.workHours}h available today. Office work also uses your capacity; you leave the desk while working on units.</p>
        <p><b>Staff-led:</b> Porter ${money(pay,true)}/employed day · ${ROLES.porter.workHours} work hours/day · ${money(pay*30)} over 30 employed days. No upfront hiring fee. Payroll accrues by employment at 7 AM and settles weekly. ${porter?'A Porter is employed.':'Hiring preserves Owner capacity when staff handle the job.'}</p>
        ${this.spendingHtml(0, porter?0:pay, porter?'with current staff':'after one Porter hire')}
        <p>No lease or profit streak is needed to finish. Usable occupied units count; they are not vacant inventory. Goal achievements remain earned if conditions later change.</p>
        <div class="row wrap">${c.targets.map(t => `<button class="btn sm" data-a="comebackUnit" data-v="${t.id}" ${targetUnits(s,t).length?'':'disabled'}>${targetInService(s,t)?'✓ ':''}Space ${t.num}</button>`).join('')}</div>
        ${p.missing.length?`<p class="note">Missing original spaces: ${p.missing.join(', ')}. Rebuild the original footprint and door direction to reconnect a target; splitting a target maps both replacement units. Deletion never counts as restoration.</p>`:''}
      </details>`;
    const reviewLabel=retained&&({decision:'Review decision',financial:'Review cash',work:'Review work',vacancy:'Review leasing'}[retained.kind]||'Review investment');
    const bridge=retained?`<div class="rescue-bridge reserve-wait-bridge"><small>${esc(nextText)}</small><small>Original limit: Day ${dayOf(retained.a.started+7*1440)} · ${fmtTime(retained.a.started+7*1440)}</small><div class="row"><button class="btn sm" data-a="${retained.blocked?'reserveReview':'reserveResume'}">${retained.blocked?reviewLabel:retained.ready?'Preview investment':'Resume waiting'}</button><button class="btn sm" data-a="reserveStop">End wait</button></div></div>`:`<div class="rescue-bridge"><button class="btn sm" data-a="${waiting?'reserveStop':this.reserveResult?'reservePreview':'rescueLeasing'}">${waiting?'Stop waiting':this.reserveResult?'Preview investment':readyNow?'Review leasing':'Your next move'}</button><small>${esc(nextText)}</small></div>`;
    box.innerHTML = `<div class="tut scen comeback ${this.scMin?'min':''}"><div class="ch"><span>Comeback · ${unavailable?'progress unavailable':won?`rescued · ${readyNow} ready vacancies`: `${p.restored}/6 restored`}</span><button class="mini" data-a="${this.scMin?'scenMin':'comebackClose'}" aria-label="${this.scMin?'Show Comeback goals':'Close Comeback panel'}">${this.scMin?'Show':'Close'}</button></div>${won&&c.acknowledged&&this.scMin?bridge:''}${detail}${won&&!this.scMin?'<button class="btn pri" data-a="comebackClose">Keep operating this property</button>':''}</div>`;
    if (box.firstElementChild) box.firstElementChild.scrollTop = scroll;
  }
  // Cedar Creek Storage Yard (Comeback record v2): three goals that must hold together.
  cedarUnitLine(t, k) {
    const s = this.sim.s, u = targetUnits(s, t)[0], task = u && s.tasks.find(x => x.type === 'makeready' && x.obj === u.id);
    if (!u) return 'Original space changed';
    if (u.missing?.length) { const d = this.cedarDriveway(k); return d ? (d.building ? 'Damaged Driveway · repair under way' : 'Damaged Driveway · 2 cells in front of the door') : esc(u.missing[0]); }
    if (targetLeased(s, t)) { const L = s.leases[u.lease]; return `Leased · ${money(L.rent, true)}/mo (market ${money(this.sim.marketRent(u), true)})`; }
    if (targetInService(s, t)) return `Ready to rent · new-tenant rent ${money(this.sim.askFor(u), true)}/mo`;
    if (task) { const who = task.assigned ? (s.staff.find(st => st.id === task.assigned)?.role === 'owner' ? 'Owner' : 'Porter') : null;
      return `Prepare unit ${this.sim.taskHours(task)}h${task.prog ? ` · ${Math.round(100 * task.prog / task.total)}% done` : ''}${who ? ' · ' + who : ' · not started'}`; }
    return 'Not in service';
  }
  // Cedar Damaged Driveway (the authored apron): the two cells in front of a rear unit's door, while that unit still
  // lacks frontage. Read-only: the quote comes from the ordinary build planner, so cost and rules stay the planner's.
  cedarDriveway(k) {
    const s = this.sim.s, t = s.scenario?.v === 2 ? s.scenario.targets?.[k] : null, cells = CEDAR_TARGETS[k]?.apron;
    if (!t || !cells?.length || s.scenario.status === 'unavailable') return null;
    const u = targetUnits(s, t)[0]; if (!u?.missing?.length) return null;
    const xs = cells.map(c => c[0]), y = cells[0][1], a = { x: Math.min(...xs), y }, b = { x: Math.max(...xs), y };
    const building = (s.orders || []).some(o => o.st === 'construction' && o.cells?.some(c => (c.f || 0) === 0 && cells.some(([x, yy]) => c.x === x && c.y === yy)));
    const plan = building ? null : this.sim.plan({ tool: 'aisle', a, b, f: 0 });
    return { k, a, b, building, cost: plan?.status === 'valid' ? plan.cost : null };
  }
  // "Review driveway repair": open the existing Drive Aisle review on exactly those two cells. Nothing is charged or
  // built until the player taps Confirm in that review; ✕ backs out as with any build.
  reviewCedarDriveway(k) {
    const d = this.cedarDriveway(k); if (!d || d.cost == null) return;
    this.scMin = true; this.renderTut(true); this.select(null); this.setView(0);
    this.cat = 'roads'; this.setTab('build'); this.pickTool('aisle');
    if (this.tool !== 'aisle') return;
    this.placeStart(d.a); this.placeMove(d.b); this.finishPlacement();
    const R = this.rend, w = d.b.x - d.a.x + 1;
    R.lookAt?.(d.a.x + (w - 1) / 2, d.a.y); if (R.zoom < 1.2) R.zoomBy?.(1.2 / R.zoom);
    R.highlightProject?.({ x: d.a.x, y: d.a.y, w, h: 1 });
    // Once the review card is laid out, centre the two cells in the open map above it.
    if (typeof document !== 'undefined' && typeof requestAnimationFrame === 'function' && R.project && R.pan) requestAnimationFrame(() => {
      const args = this.plan?.args; if (this.tool !== 'aisle' || args?.a?.x !== d.a.x || args?.a?.y !== d.a.y) return;
      const sr = this.safeRect(), box = document.querySelector('#abar')?.getBoundingClientRect?.();
      const bottom = box && box.height ? Math.min(sr.bottom, box.top) : sr.bottom, p = R.project(d.a.x + w / 2, d.a.y + 0.5, 0);
      R.pan((sr.left + sr.right) / 2 - p.x, (sr.top + bottom) / 2 - p.y);
    });
  }
  renderCedar(force = false) {
    const box = this.$('tut'), previous = box.querySelector?.('.comeback'), detailOpen = !!previous?.querySelector('.comeback-details')?.open, scroll = previous?.scrollTop || 0;
    const sim = this.sim, s = sim.s, c = s.scenario, p = comebackProgress(sim);
    if (c.status === 'won' && !c.acknowledged) this.scMin = false;
    if (this.scMin) this.resumePopup('scenario'); else this.pauseForPopup('scenario');
    const owner = s.staff.find(st => st.role === 'owner'), left = owner ? sim.workRemaining(owner) : 0;
    const porter = s.staff.find(st => st.role === 'porter'), pay = ROLES.porter.wage; // a day's wage, as payroll charges it
    const D = cedarDemand(sim), won = c.status === 'won', goalCash = p.liquidGoal ?? p.cash0;
    const lines = c.targets.map((t, k) => this.cedarUnitLine(t, k)), drive = won ? [] : c.targets.map((t, k) => this.cedarDriveway(k));
    // Financial-recovery stage: restore and lease goals both met, the net-liquid goal not yet. Display only, from the goal's own value.
    const finishing = !won && p.liquidGoal != null && p.goals[0].met && p.goals[1].met && !p.goals[2].met, nlNow = Math.round(p.cash); // same rounding as the goal row
    // GP-09 U3 (playtest C1): every unit that can be restored without the driveway is back, so only the Damaged
    // Driveway stands between the player and the finish. Say so on the card and on its minimized header.
    const roads = drive.map((d, k) => d?.cost != null ? c.targets[k] : null).filter(Boolean);
    const stalled = !won && roads.length > 0 && c.targets.every((t, k) => drive[k]?.cost != null || targetInService(s, t));
    const key = JSON.stringify([c.status, c.acknowledged, this.scMin, p.goals.map(g => [g.met, Math.round(g.cur)]), finishing ? nlNow : null, stalled, lines, drive.map(d => d?.cost ?? null), left, !!porter, D, sim.day, planned(sim).length, prepWaiting(sim).length]);
    if (!force && key === this.scKey) return; this.scKey = key; this.rend.setFocus(null);
    const goalValue = (g) => g.k === 'cedarCash' ? (p.liquidGoal != null ? `${money(Math.round(g.cur))} of ${money(goalCash)}` : `${money(Math.round(g.cur))} · start ${money(p.cash0)}`) : `${Math.round(g.cur)}/${g.v}`;
    const goals = `<ul class="goals">${p.goals.map(g => `<li class="${g.met ? 'met' : ''}"><span class="ck">${g.met ? '&#10003;' : ''}</span><span>${esc(g.label)}</span><b>${goalValue(g)}</b></li>`).join('')}</ul>`;
    const units = `<div class="cedar-units">${c.targets.map((t, k) => drive[k]?.cost != null
      ? `<button class="btn sm cedar-unit driveway" data-a="cedarDriveway" data-v="${k}"><b>Unit ${t.num}</b><small>${lines[k]}</small><span class="cedar-act">Review driveway repair · ${money(drive[k].cost)}</span></button>`
      : `<button class="btn sm cedar-unit" data-a="comebackUnit" data-v="${t.id}" ${targetUnits(s, t).length ? '' : 'disabled'}><b>${targetLeased(s, t) ? '&#10003; ' : ''}Unit ${t.num}</b><small>${lines[k]}</small></button>`).join('')}</div>`;
    const lostTxt = [D.lost.price && `${D.lost.price} said your rent was too high`, D.lost.competitor && `${D.lost.competitor} chose a cheaper competitor`, D.lost.noReady && `${D.lost.noReady} found nothing ready`, D.lost.service && `${D.lost.service} left unserved at the counter`, D.lost.other && `${D.lost.other} kept shopping`].filter(Boolean);
    const rivalTxt = D.rival ? ` ${esc(D.rival.name)} is open nearby at about ${Math.round(D.rival.price * 100)}% of market rent; asking more than that loses some shoppers to them.` : D.coming ? ` ${esc(D.coming.name)} opens nearby on Day ${D.coming.opens} at about ${Math.round(D.coming.price * 100)}% of market rent.` : ' No competitor is open nearby yet.';
    const demand = `<p class="note"><b>10×10 shoppers, last ${D.days} days:</b> ${D.leased} signed${lostTxt.length ? ' · ' + lostTxt.join(' · ') : ''}. Shopper results are kept by unit size, not for each unit.${rivalTxt}</p>`;
    const briefing = `<p>Cedar Creek has seen better decades. Six units out back need cleaning and inspection before anyone will rent them, and two units have a Damaged Driveway. You have ${money(p.cash0)}. Restore the units, lease ${c.leaseGoal} of them, and ${p.liquidGoal != null ? `grow your cash after unpaid bills and debt to ${money(p.liquidGoal)}` : 'get your cash after unpaid bills and debt back above what you started with'}.</p>`;
    let detail;
    if (won) {
      const leasedT = c.targets.filter(t => targetLeased(s, t));
      detail = `<h4>Cedar Creek is back.</h4>
      <p>Finished on Day ${c.endDay} with all six rear units restored, ${leasedT.length} leased and ${money(Math.round(c.endCash))} cash after unpaid bills and debt${p.liquidGoal != null ? ` against the ${money(p.liquidGoal)} goal. You started with ${money(p.cash0)}` : ` against your ${money(p.cash0)} start`}.</p>
      <ul class="cedar-results">${c.targets.map((t, k) => `<li>Unit ${t.num}: ${lines[k]}</li>`).join('')}</ul>
      <p class="note career-eligibility">${esc(careerExplanation(s).text)}</p>
      <p><b>What next:</b> the back pads are yours to develop. The rear pad takes a row facing the service aisle, and the east pad takes units facing the east lane. Build them in your own time.</p>
      <div class="row wrap"><button class="btn" data-a="scnResults">See results</button>${c.acknowledged ? '<button class="btn" data-a="comebackWork">Review operations</button><button class="btn" data-a="comebackReadiness">Review investment readiness</button><button class="btn" data-a="comebackCareer">View career</button>' : '<button class="btn" data-a="rescueLeasing">Review leasing</button>'}</div>`;
    } else {
      const recovery = finishing ? `<div class="cedar-recovery"><b>Units done. One goal left: financial recovery.</b>
        <div class="rec-row"><span>Cash after bills and debt</span><b>${money(nlNow)} of ${money(p.liquidGoal)}</b></div>
        <div class="rec-bar" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, Math.floor(100 * p.cash / p.liquidGoal)))}%"></i></div>
        <p>${money(Math.ceil(p.liquidGoal - p.cash))} to go. All six units are restored and ${p.leased} are leased. Rent comes in as tenants pay; wages, bills already owed and any credit-line balance count against it. The yard is yours the moment cash after bills and debt reaches ${money(p.liquidGoal)} while the units stay restored and leased.</p></div>${cedarEstimateHtml(sim)}` : '';
      const roadNote = stalled ? `<div class="cedar-recovery cedar-stalled"><b>Only the Damaged Driveway is left.</b><p>Unit${roads.length > 1 ? 's' : ''} ${roads.map(t => t.num).join(' and ')} can't be restored or rented until the driveway in front ${roads.length > 1 ? 'of them is' : 'of it is'} repaired. More rent or leasing elsewhere can't finish the yard. Use Review driveway repair on ${roads.length > 1 ? 'each unit' : 'the unit'} below.</p></div>` : '';
      detail = `${sim.day <= 1 && !p.restored ? briefing : ''}${roadNote}${recovery}${goals}
      <p class="note">All three must be true at the same time. Cash after bills and debt is your cash minus bills already owed (wages and operating costs, paid at the weekly settlement) and any credit-line balance. The top bar shows cash before those bills and debt, so borrowing raises it but not this goal; Business › Bills &amp; reserve shows cash after unpaid bills and debt. No deadline: the yard is yours the moment all three hold.</p>
      ${units}
      <div class="row wrap">${prepWaiting(sim).length ? this.cmdBtn('Plan the preparation', { type: 'ownerPlan', op: 'prep' }, 'pri') : ''}<button class="btn" data-a="comebackWork">Review work</button><button class="btn" data-a="comebackHire">Review Porter hire</button></div>
      ${planned(sim).length ? `<p class="note">Owner’s plan: ${planned(sim).length} unit${planned(sim).length === 1 ? '' : 's'} to prepare, worked around the counter.</p>` : ''}
      <details class="comeback-details" ${detailOpen ? 'open' : ''}><summary>Demand, staffing and the yard</summary>
        ${demand}
        <p><b>Owner:</b> no wage · ${fmtHours(left)} of ${ROLES.owner.workHours}h left today. Field work takes you away from the counter, and shoppers who arrive then may leave.</p>
        <p><b>Porter</b> (cleaning and unit-preparation worker): ${money(pay, true)}/employed day. Wages are paid at the weekly settlement but count against cash after bills and debt as they build up. Unit preparation is picked up automatically. ${porter ? 'A Porter is employed; you can let them go once the wing is done.' : 'Hire to free your hours; let go when the work is done.'}</p>
        <p><b>Outside contractor (vendor):</b> any unit preparation can go to a vendor from Review work for $250, paid from cash when booked. It takes about 10 hours and none of your time.</p>
        <p><b>Damaged Driveway:</b> two units need a Drive Aisle on the two damaged driveway cells in front of their doors ($45 a cell, paid from cash when you confirm the order). Use Review driveway repair on the unit to see the cells. The through lane stays open for everyone else.</p>
        ${sim.day > 1 || p.restored ? briefing : ''}
      </details>`;
    }
    const head = won ? 'Cedar Creek · complete' : finishing ? `Cedar Creek · recovery ${money(nlNow)} of ${money(p.liquidGoal)}` : stalled ? `Cedar Creek · ${p.restored}/6 restored · driveway repair needed` : `Cedar Creek · ${p.restored}/6 restored · ${p.leased}/${c.leaseGoal} leased`;
    box.innerHTML = `<div class="tut scen comeback cedar ${this.scMin ? 'min' : ''}"><div class="ch"><span>${head}</span><button class="mini" data-a="${this.scMin ? 'scenMin' : 'comebackClose'}" aria-label="${this.scMin ? 'Show Cedar Creek goals' : 'Close Cedar Creek panel'}">${this.scMin ? 'Show' : 'Close'}</button></div>${detail}${won && !this.scMin ? '<button class="btn pri" data-a="comebackClose">Keep operating this property</button>' : ''}</div>`;
    if (box.firstElementChild) box.firstElementChild.scrollTop = scroll;
    if (won && c.result) recordScenarioResult(c.result); // PX-02C2: counted once per rescue (seen list)
  }
  // PX-02C3: grouped compact list -> detail sheet with a fixed Start. Opening either adds no clock rule of its own.
  scenarioClose() { return `<button class="x" data-a="${this.title ? 'showTitleBack' : 'modalClose'}" aria-label="Close">${I.x}</button>`; }
  bindTitleBack() { const x = this.root.querySelector('[data-a="showTitleBack"]'); if (x) x.onclick = () => this.showTitle(); }
  showScenarios(back = false) {
    this.$('modal').innerHTML = scenarioListHtml(allRecords(), this.scenarioClose());
    this.bindTitleBack();
    const m = this.$('modal').querySelector?.('.modal'); if (m && back && this.scnScroll) m.scrollTop = this.scnScroll;
  }
  showScenarioDetail(id) {
    const m = this.$('modal').querySelector?.('.modal.scn-sel'); if (m) this.scnScroll = m.scrollTop;
    const html = scenarioDetailHtml(id, allRecords(), this.scenarioClose(), this.houseRule?.id === id ? this.houseRule.rule : null); if (!html) return;
    this.$('modal').innerHTML = html; this.bindTitleBack();
  }
  showSandbox() {
    this.sb ||= sbDefaults('business');
    const b = this.sb, free = b.kind === 'free';
    const opt = (k, v, label) => `<button class="btn sm ${JSON.stringify(b[k]) === JSON.stringify(v) ? 'pri' : ''}" data-a="sbOpt" data-k="${k}" data-v='${JSON.stringify(v)}'>${label}</button>`;
    const card = (k, v, title, text) => `<button class="sb-card ${JSON.stringify(b[k]) === JSON.stringify(v) ? 'on' : ''}" data-a="sbOpt" data-k="${k}" data-v='${JSON.stringify(v)}'><b>${title}</b><span>${text}</span></button>`;
    const wearTxt = { 0: 'Off: nothing new wears out. Damage that already exists stays until repaired, and repairs still work.', 0.5: 'Gentle: equipment wears at half speed.', 1: 'Normal wear and repair work.', 1.5: 'Harsh: equipment wears 50% faster.' }[b.wear] || '';
    const goals = { occ: 'Lease 90% of rentable units (at least 5 units open).', profit: 'Reach a $3,000 operating result over 30 days. Counts rent and fees minus operating costs, payroll, services and interest. Construction, loans and sandbox funds are excluded.', units: 'Build and open 40 units.', backlog: 'Go 7 days in a row with no repair or cleaning jobs open.' };
    const adv = this.sbAdv ? `<div class="sb-adv">
        ${b.start === 'empty' ? `<h3>Buildable parcel</h3><div class="row wrap"><label>Width <input type="number" min="8" max="80" step="1" required data-parcel-dimension="parcelWidth" value="${b.parcelWidth ?? 40}"></label><label>Depth <input type="number" min="8" max="80" step="1" required data-parcel-dimension="parcelDepth" value="${b.parcelDepth ?? 28}"></label></div>
        <h3>Market</h3><div class="row wrap">${opt('market', 'blank', 'Suburban')}${opt('market', 'urban', 'Urban infill')}${opt('market', 'rural', 'Rural highway')}</div>
        <p class="note">${esc(MARKETS[b.market].name)}: ${Object.entries(MARKETS[b.market].rent).map(([k, v]) => `${k} ${money(v)}`).join(' · ')}. Suburban is the best-tested lot.</p>` : ''}
        ${free ? '' : `<h3>Starting cash</h3><div class="row wrap">${opt('cash', 35000, '$35,000')}${opt('cash', 60000, '$60,000')}${opt('cash', 120000, '$120,000')}${opt('cash', 250000, '$250,000')}</div>`}
        <h3>Customer demand</h3><div class="row wrap">${opt('demand', 0.75, 'Low')}${opt('demand', 1, 'Normal')}${opt('demand', 1.3, 'High')}</div>
        <h3>Operating costs</h3><div class="row wrap">${opt('costs', 0.8, 'Low (-20%)')}${opt('costs', 1, 'Normal')}${opt('costs', 1.25, 'High (+25%)')}</div>
        <h3>Maintenance</h3><div class="row wrap">${opt('wear', 0, 'Off')}${opt('wear', 0.5, 'Gentle')}${opt('wear', 1, 'Normal')}${opt('wear', 1.5, 'Harsh')}</div><p class="note">${wearTxt}</p>
        <h3>Starting staff</h3><div class="row wrap">${opt('staff', 'owner', 'Owner only')}${b.start === 'starter' ? opt('staff', 'basic', `Owner + porter (${money(ROLES.porter.wage, true)}/day)`) : ''}</div>${b.start === 'empty' ? '<p class="note">Staff work from an office. On an empty lot, build one and then hire.</p>' : ''}
        <h3>Company perks</h3><div class="row wrap">${opt('tiers', 'earn', 'Earn by growing')}${opt('tiers', 'all', 'All unlocked')}</div><p class="note">Perks: rush construction, priority vendors, better loan rates, a demand bonus. Every building tool is available either way.</p>
        <h3>Instant construction</h3><div class="row wrap">${opt('instant', false, 'Off')}${opt('instant', true, 'On')}</div><p class="note">On: valid builds finish the moment you confirm. Costs are still charged and recorded. Shown on the HUD while on.</p>
      </div>` : '';
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal sb-setup"><div class="row"><h2 style="flex:1">Sandbox</h2><button class="x" data-a="${this.title ? 'showTitleBack' : 'modalClose'}" aria-label="Close">${I.x}</button></div>
      <p class="note">Choose your rules and property. Scroll for staff, difficulty and goals.</p>
      <div class="sb-cards">${card('kind', 'business', 'Business sandbox', 'Run a company with Desk and Advance. Pay for construction and staff.')}${card('kind', 'free', 'Free Build', 'Unlimited funds, optional instant building. Costs and rent are tracked.')}</div>
      <h3>Property</h3><div class="sb-cards">${card('start', 'empty', 'Empty lot', 'Bare land with a street entrance. Build everything yourself.')}${card('start', 'starter', 'Starter facility', 'Maple Street · 22 of 23 leased. Prepare the vacant unit.')}</div>
      ${free ? `<h3>Maintenance</h3><div class="row wrap">${opt('wear', 0, 'Off')}${opt('wear', 1, 'Normal')}</div><p class="note">${wearTxt}</p>` : `<h3>Difficulty</h3><div class="row wrap">${Object.entries(SB_PRESETS).map(([k, P]) => opt('preset', k, P.label)).join('')}</div>
      <p class="note">${b.preset === 'custom' ? `Custom: ${money(b.cash)} to start, demand ×${b.demand}, costs ×${b.costs}, wear ×${b.wear}.` : esc(SB_PRESETS[b.preset].blurb)}</p>`}
      <h3>Optional goal</h3><div class="row wrap">${opt('goal', null, 'None')}${opt('goal', 'occ', '90% leased')}${opt('goal', 'profit', '$3k in 30 days')}${opt('goal', 'units', '40 units')}${opt('goal', 'backlog', 'No backlog')}</div>
      <p class="note">${b.goal ? esc(goals[b.goal]) + ' After the goal is met, keep playing.' : 'Play for whatever you want. You can set a goal later in Business.'}</p>
      <button class="btn sm" data-a="sbAdv" style="margin-top:6px">${this.sbAdv ? 'Hide' : 'Show'} advanced settings</button>${adv}
      <details class="fo-demos"><summary>Demonstration facilities (finished layouts to try)</summary>
      <button class="btn" data-a="new" data-v="fo:maple">Maple Street tutorial</button>
      <button class="btn" data-a="new" data-v="fo:ratereset">Harborview Rate Reset</button>
      <button class="btn" data-a="new" data-v="fo:chainnextdoor">Chain Next Door</button>
      <button class="btn" data-a="new" data-v="fo:starter">Sandbox Starter</button></details>
      <div class="row sb-launch"><button class="btn pri" data-a="sbStart">Start ${free ? 'Free Build' : 'Business sandbox'}</button><span class="note" style="margin:0 0 0 10px">${b.start==='starter'?'Starter facility':'Empty lot'} · Paused until 1×</span></div></div></div>`;
    for (const input of this.root.querySelectorAll('[data-parcel-dimension]')) {
      input.addEventListener('change', () => { if (input.checkValidity()) b[input.dataset.parcelDimension] = input.valueAsNumber; });
    }
    const x = this.root.querySelector('[data-a="showTitleBack"]'); if (x) x.onclick = () => this.showTitle();
  }

  portfolioAttention(sim) {
    const diagnostic = sim.diagnostics()[0];
    if (!diagnostic) return null;
    const object = sim.s.objects[diagnostic.obj];
    if (object && diagnostic.section !== 'Overlays') {
      const equipment = { gate: 'gate', elevator: 'elevator', hvac: 'HVAC' }[object.type];
      const repair = sim.s.tasks.some(t => t.obj === object.id && t.type === 'repair');
      return { cause: diagnostic.cause, object, label: repair ? 'Review repair' : `Inspect ${equipment}` };
    }
    const labels = { Overlays: 'Review power', Staff: 'Review staffing', Carts: 'Review carts',
      'Growth Readiness': 'Review growth readiness', 'Work queue': 'Review work queue' };
    return { cause: diagnostic.cause, tab: diagnostic.tab, section: diagnostic.section, label: labels[diagnostic.section] };
  }
  openPortfolioAttention(site) {
    const property = this.g.company?.props[site];
    const priority = property && this.portfolioAttention(property.sim);
    if (!priority) { this.renderSheet(true); return; }
    this.g.switchProperty(site);
    if (priority.object) {
      if (!this.selectionOnActiveFloor(priority.object.id)) this.setView(priority.object.f || 0);
      this.select(priority.object.id);
      this.sheetTall = true;
      this.renderSheet(true);
    } else {
      this.setTab(priority.tab, true);
      if (priority.section === 'Overlays') {
        this.rend.setOverlay('power');
        this.renderSheet(true);
      }
      this.jumpSection(priority.section, { recordTutorial: false });
    }
    this.sfx('click');
  }
  // PX-02D2: a stable per-session identity for each property, so a button rendered for one property can
  // never act on another after a sale shifts the list. UI-only; never saved.
  propToken(sim) { this.propTokens ??= new WeakMap(); if (!this.propTokens.has(sim)) this.propTokens.set(sim, String(this.propTokenSeq = (this.propTokenSeq || 0) + 1)); return this.propTokens.get(sim); }
  propIndex(token) { const C = this.g.company; const k = C?.props.findIndex(p => this.propToken(p.sim) === token); return k >= 0 ? k : null; }
  ptAttr(k) { const p = this.g.company?.props[k]; return p ? ` data-pt="${this.propToken(p.sim)}" data-ptk="${k}"` : ''; }
  portfolioHtml() {
    const C = this.g.company; if (!C) return '';
    const cur = C.active, ownerSite = C.ownerSite ?? 0;
    const ownerSim = C.props[ownerSite].sim, owner = ownerSim.s.staff.find(st => st.role === 'owner');
    const acqOpen = !this.sim.s.creative && (this.sim.s.mode !== 'tutorial' || this.sim.s.tut.done);
    const pv = acqOpen && this.g.facilityPreview ? this.g.facilityPreview() : null; // one read-only preview, shared below
    const D = this.g.offers ? capitalOptions(this.g, { attention: f => this.portfolioAttention(f.sim), preview: pv }) : null;
    const leadDigest = companyLeadershipDigest(C);
    const leadHtml = leadDigest && leadDigest.n >= 1 ? `<section class="company-leadership" aria-label="Company leadership"><div class="cl-head"><b>${esc(leadDigest.headline)}</b><span class="pill ${leadDigest.urgentProps ? 'r' : leadDigest.attentionProps ? 'a' : 'g'}">${leadDigest.managerLed}/${leadDigest.n} manager-led</span></div><p class="note">Available to reinvest: <b>${money(leadDigest.availableReinvest, true)}</b>${leadDigest.occupancy != null ? ` · ${pct(leadDigest.occupancy)} company occupancy` : ''}${leadDigest.roll ? ` · ${money(leadDigest.roll)}/mo rent roll` : ''}.</p>${leadDigest.focusIndex != null ? `<button class="btn sm pri" data-a="switchProp" data-portfolio="1" data-v="${leadDigest.focusIndex}"${this.ptAttr(leadDigest.focusIndex)}>Jump to ${esc(leadDigest.focusLabel)}</button>` : ''}</section>` : '';
    let h = leadHtml + (D ? this.portfolioPositionHtml(D) + this.portfolioDecisionHtml(D) + (this.portfolioCareerLine || '') : '');
    h += `<h3>Portfolio</h3>`;
    const goals = this.sim.gpCareer?.() ? this.g.refreshCompanyGoals?.() : null;
    if (D && goals && !D.excluded) {
      const plan = sustainableGrowth(C, goals, D.position.units);
      const recurring = D.position.facts.map(f => ({ f, estimate: recurringPosition(f.sim) }));
      const margin = recurring.reduce((sum, row) => sum + row.estimate.margin, 0);
      const downside = recurring.reduce((sum, row) => sum + row.estimate.downside, 0);
      h += `<details class="explanation" data-sustainable-growth><summary>Plan sustainable growth</summary>
        <p class="note">Next 30 days · ${money(margin, true)} from scheduled current rent after running costs, recent service and marketing, and term payments. With 10% less rent collected: ${money(downside, true)}. Neither estimate assumes new leases or acquisition income.</p>
        <p class="note">${plan.builtGap} more newly built units and ${plan.activeGap} more active leases. At 85% leased, plan for ${plan.required} operating units, ${plan.capacityGap} more than you have.</p>
        <p class="note">${plan.slots} open property slots. At 275 units per large new site, those slots could add ${plan.reference} units. ${plan.improveOwned ? `Find about ${plan.improveOwned} more units through existing sites or better use of a slot under that assumption.` : 'Check land, layout, funding and lease demand before relying on that capacity.'}</p>
        <div class="list">${recurring.map(({ f, estimate }) => `<div class="item"><div class="grow"><b>${esc(f.name)}</b><small>${money(estimate.margin, true)} at scheduled rent · ${money(estimate.downside, true)} with 10% less rent · ${money(estimate.available, true)} after bills and reserve</small></div></div>`).join('')}</div>
        <p class="note">Address a weak downside or reserve shortfall before committing to another stage. Compare recent repair costs and available staff at the property doing the work.</p>
        ${C.props.length > 1 ? '<button class="btn sm" data-a="developmentFunding">Fund next development stage</button>' : ''}
      </details>`;
    }

    if (C.props.length > 1 && owner) {
      const used = owner.workDay === ownerSim.day ? owner.workUsed || 0 : 0;
      const left = Math.max(0, ownerSim.workCapacity(owner) - used);
      h += `<p class="note">Owner at ${esc(C.props[ownerSite].name)} · ${fmtHours(left)} left in the company workday. Viewing a property never moves the Owner.</p>`;
    }
    const facts = D ? D.position.facts : C.props.map((p, k) => ({ k, name: p.name, sim: p.sim }));
    const key = SORTS[this.portfolioSort] ? this.portfolioSort : 'attention';
    if (D && C.props.length > 1) h += `<div class="row wrap portfolio-sort" role="group" aria-label="Sort properties">${Object.entries(SORTS).map(([k, label]) => `<button class="btn sm${k === key ? ' pri' : ''}" data-a="portfolioSort" data-v="${k}" aria-pressed="${k === key}">${label}</button>`).join('')}</div>`;
    const order = D ? sortOrder(facts, key, f => this.portfolioAttention(f.sim)) : facts.map(f => f.k);
    h += '<div class="list">' + order.map(k => this.portfolioCardHtml(C, facts[k], cur, ownerSite, D)).join('') + '</div>';
    if (!D) { const total = C.props.reduce((a, p) => a + p.sim.s.cash, 0), roll = C.props.reduce((a, p) => a + p.sim.rentRoll(), 0);
      h += `<p class="note">Company: ${C.props.length} propert${C.props.length > 1 ? 'ies' : 'y'} · ${money(total)} total cash · ${money(roll)}/mo lease rent. All properties run on the same clock; each keeps its own books.</p>`; }
    else h += `<p class="note">All properties run on the same clock; each keeps its own books.</p>`;
    if (C.propertySales?.archive.length) h += '<div class="row"><button class="btn sm" data-a="propertySaleHistory">Sale history</button></div>';
    if (C.feed.length) h += `<h3>Company attention</h3><div class="list">${C.feed.slice(0, 6).map((e) => `<div class="item"><div class="grow"><b>${esc(e.prop)}</b><small>Day ${dayOf(e.t)} · ${esc(e.msg)}</small></div>${C.props[e.k] && e.k !== cur ? `<button class="btn sm" data-a="switchProp" data-v="${e.k}"${this.ptAttr(e.k)}>Go</button>` : ''}</div>`).join('')}</div>`;
    if (!this.sim.s.creative && (this.sim.s.mode !== 'tutorial' || this.sim.s.tut.done)) {
      const offers = this.g.offers(), eligible = careerEligibility(this.sim.s).eligible;
      // GP-09 U2: each ordinary listing is its own choice, with its own facts and its own review.
      const guide = (of) => of.kind === 'facility' && (of.market === 'maple' || of.market === 'distressed') && this.g.facilityPreview ? facilityGuidance(this.sim, of.market === 'maple' && pv && pv.name === of.fac ? pv : this.g.facilityPreview(of.market, of.site ?? null), of.price, eligible) : null;
      const listings = offers.filter(of => of.kind === 'facility' && of.market === 'maple').length;
      h += `<h3>Acquisitions</h3>${listings > 1 ? `<p class="note acquisition-compare">${listings} operating facilities are for sale. Each has its own price, tenants, rents and condition: compare them before you buy.</p>` : ''}<div class="list">${offers.map((of) => { const g = guide(of), L = g?.pv.listing; return `<div class="item${g ? ' acq-facility' : ''}" data-acquisition-offer="${of.kind}:${of.market}"${of.site ? ` data-acquisition-site="${esc(of.site)}"` : ''}><div class="grow"><b>${esc(of.name)}</b>${of.label ? ` <span class="pill acq-label">${esc(of.label)}</span>` : ''}<small>${esc(of.desc)}</small>${L?.site ? `<small class="acq-facts">${g.pv.leased}/${g.pv.units} leased · ${money(g.pv.roll)}/mo rent now · ${money(L.marketRoll)}/mo if full at market</small>` : ''}${this.sim.s.cash < of.price ? `<p class="note acquisition-shortfall">Need <strong>${money(of.price-this.sim.s.cash,true)}</strong> more at this property.</p><button class="btn sm" data-a="acquisitionFinancing" aria-label="View Financing for ${esc(of.name)}">View Financing</button>` : ''}</div><button class="btn sm ${this.sim.s.cash >= of.price ? 'pri' : ''}" data-a="acquire" data-v="${of.kind}" data-m="${of.market}"${of.site ? ` data-s="${esc(of.site)}"` : ''} ${this.sim.s.cash >= of.price ? '' : 'disabled'}>Review ${money(of.price)}</button>${this.acquisitionFundsHtml(of, D)}${g ? `<details class="explanation facility-details"><summary>What comes with it</summary>${facilityGuidanceHtml(g)}</details>` : ''}</div>`; }).join('')}</div>
        <p class="note">Paid from this property's cash. Prices include ${money(ACQUISITION_OPENING_CASH)} of opening working cash. The Owner stays at their current property. You can move them or hire staff after purchase.</p>`;
    } else if (this.sim.s.mode === 'tutorial' && !this.sim.s.tut.done) h += `<p class="note">Finish the tutorial to unlock acquisitions and a multi-property company.</p>`;
    return h;
  }
  // D2-01 Company position: one completed company minute. Aggregates are labeled; per-property books stay separate.
  acquisitionFundsHtml(offer, D) {
    if (!D || D.excluded || D.position.facts.length < 2) return '';
    const buying = D.funding;
    const gap = cents(offer.price - buying.available);
    if (gap <= 0) return '';
    const donors = D.position.facts.filter(f => f.k !== buying.k && f.available > 0);
    const total = cents(donors.reduce((sum, f) => sum + f.available, 0));
    if (!total) return '';
    return `<details class="explanation"><summary>Check cash at other properties</summary>
      <p class="note">${money(gap, true)} needed at ${esc(buying.name)} to cover the purchase and keep its cushion. Other properties have ${money(total, true)} in combined surplus.</p>
      ${donors.map(f => `<div class="row wrap"><small>${esc(f.name)} · ${money(f.available, true)} surplus</small>
        <button class="btn sm" data-a="switchProp" data-portfolio="1" data-v="${f.k}"${this.ptAttr(f.k)}>View ${esc(f.name)} in Portfolio</button></div>`).join('')}
      <p class="note">To fund this property, view the sending property and use Move surplus cash in Portfolio.</p></details>`;
  }
  portfolioPositionHtml(D) {
    const P = D.position, F = D.funding, multi = P.n > 1;
    const kv = (a, b, cls = '') => `<span>${a}</span><b class="${cls}">${b}</b>`;
    const tile = (label, value, cls = '') => `<div class="cp-tile"><small>${label}</small><b class="${cls}">${value}</b></div>`;
    const owed = cents(P.credit + P.term);
    let h = `<h3>Company position</h3><section class="company-position" data-company-position><div class="cp-tiles">`;
    h += multi ? tile(`Cash · ${P.n} properties`, money(P.cash), P.cash < 0 ? 'neg' : '') + tile('Lease rent', money(P.roll) + '/mo') + tile('Leased', P.units ? `${P.leased}/${P.units} · ${pct(P.occupancy)}` : 'No units') + tile('Debt owed', money(owed))
      : tile('Cash', money(F.cash), F.cash < 0 ? 'neg' : '') + tile('Available after bills', money(F.available), F.available < 0 ? 'neg' : '') + tile('Lease rent', money(F.roll) + '/mo') + tile('Debt owed', money(owed));
    h += '</div>';
    const ti = P.career;
    const career = D.excluded ? `<p class="note career-eligibility">${esc(careerExplanation(this.sim.s).text)}</p>`
      : ti.cur && ti.next ? `<p class="note company-career"><b>Career:</b> ${esc(ti.cur.name)} · next ${esc(ti.next.name)}: lease rent ${money(ti.roll)} of ${money(ti.next.roll)}/mo · properties ${ti.n} of ${ti.next.props}${ti.excluded.length ? ` (${ti.excluded.length} not counted)` : ''}.</p>`
      : ti.cur ? `<p class="note company-career"><b>Career:</b> ${esc(ti.cur.name)}, the top level.</p>` : '';
    const op = P.op.comparable ? `${money(P.op.amt)} <small>(30 days, every property)</small>` : `${money(P.op.amt)} <small>(partial: ${P.op.minDays}–${P.op.maxDays} days by property)</small>`;
    h += `<details class="explanation company-figures"><summary>All company figures</summary><div class="kv">${multi ? kv(`Cash across ${P.n} properties`, money(P.cash, true), P.cash < 0 ? 'neg' : '') + kv('Monthly lease rent', money(P.roll) + '/mo') : ''}${kv('Bills owed, not yet paid', money(P.committed, true))}${kv(multi ? 'Recommended cushions (sum)' : 'Recommended cushion', money(P.reserve, true))}${kv('Available after bills &amp; cushion' + (multi ? 's' : ''), money(P.available, true), P.available < 0 ? 'neg' : '')}${kv('Credit line owed', money(P.credit, true))}${kv('Term loans owed', money(P.term, true) + (P.termPayment ? ` <small>(${money(P.termPayment, true)}/mo)</small>` : ''))}${kv('Operating result', multi ? op : F.op.days ? `${money(F.op.amt)} <small>(${F.op.days} days)</small>` : 'No completed days', (multi ? P.op.amt : F.op.amt) < 0 ? 'neg' : '')}</div>`;
    if (P.op.comparable) h += `<div class="kv">${kv('Operating result less principal · 30 days', money(P.op.afterPrincipal, true), P.op.afterPrincipal < 0 ? 'neg' : '')}</div><p class="note">Principal includes voluntary repayments. This figure excludes construction, borrowing and transfers.</p>`;
    h += multi ? `<p class="note">A company total, not one account: each property pays from its own cash, and transfers between properties do not change it.${P.short.length ? ` Below its cushion: ${P.short.map(esc).join(', ')}.` : ''}${P.late ? ` ${P.late} lease${P.late > 1 ? 's are' : ' is'} behind on rent (still counted as leased).` : ''}</p>` : '';
    h += `<p class="note">The recommended cushion covers 14 days of costs and loan payments plus $500. It is guidance, not a spending limit.</p></details>`;
    this.portfolioCareerLine = career; // shown after the decision so the decision fits the first screen on phones
    return h + '</section>';
  }
  // D2-03 + D2-05: one recommended move, the monthly report rechecked, and the other supported options.
  showOwnership() {
    const C = this.g.company, review = ownershipReview(C);
    if (!review) return;
    const { site:f, options, mix, other, period, window, hold, sale, timing } = review;
    const pt = this.ptAttr(f.k), cash = x => money(x, true);
    const route = (action, value, label) =>
      `<button class="btn" data-a="ownershipRoute" data-v="${esc(value)}" data-route="${action}"${pt}>${esc(label)}</button>`;
    const signal = mix.find(r => r.losses && r.state === 'restore') || mix.find(r => r.losses);
    const checkpoint = f.available < 0 ? 'Recheck after covering the ' + cash(-f.available) + ' shortfall.'
      : signal?.state === 'restore' ? 'Check ' + signal.label + ' access and preparation before building.'
      : signal?.readyVacancies ? 'Watch whether the next ' + signal.label + ' request fills a ready unit.'
      : window < EVIDENCE_MIN.window ? 'Recheck on Day ' + (this.sim.day + EVIDENCE_MIN.window - window) + ' for a full ' + EVIDENCE_MIN.window + ' days of observations. Demand still matters.'
      : signal?.state === 'thin' ? 'Check matching ' + signal.label + ' turnaways and occupancy in Unit mix after the next inquiry.'
      : 'Recheck when vacancies or matching turnaways change.';
    const reasons = { lease:'Ready space', restore:'Restore first', pending:'Work underway', absent:'No stock to compare',
      supported:'Demand supported', lowOccupancy:'Low occupancy', thin:'Limited sample', none:'No matching loss' };
    const rows = mix.map(r => `<div class="own-stock"><b>${esc(r.label)}</b> · ${r.losses} turned away
      <br>${r.contractedStock}/${r.operatingStock} leased · ${r.readyVacancies} ready · ${r.unavailableStock} unavailable
      <br>${reasons[r.state]}${r.observedRent == null ? '' : ' · ' + cash(r.observedRent) + '/mo average lease'}</div>`).join('');
    // The door count depicts the quoted conversion only. Text carries the complete comparison.
    const doors = (n, cold) => Array.from({length:n}, () =>
      `<i class="own-door${cold ? ' cold' : ''}"></i>`).join('');
    const cards = options.map(o => {
      const action = o.status === 'now' && o.cta?.a === 'devReview'
        ? route('work',o.cta.v,o.cta.label) : '';
      const rent = o.delta == null ? '' : `<div class="own-yard" aria-hidden="true"><span>${doors(1,false)}</span>→<span>${doors(o.count,o.count===1)}</span></div>
        <p>At full lease, ${o.count} × ${cash(o.newAsk)} replaces ${cash(o.oldAsk)}.
        <b>${o.delta > 0 ? '+' : ''}${cash(o.delta)}/mo</b> change in gross asking rent before vacancy and costs. This assumes every unit rents at the asking price.</p>`;
      return `<details><summary>${esc(o.title)}${o.cost == null ? '' : ' · '+cash(o.cost)}
        <small>${o.status === 'info' ? 'Evidence only' : o.blocker ? 'Wait · '+esc(o.blocker) : 'Review now'}
        ${o.availableAfter == null ? '' : ' · '+cash(o.availableAfter)+' after work, bills &amp; cushion'}</small></summary>
        <p>${esc(o.why)}</p>${rent}${o.figures ? '<p>'+esc(o.figures)+'</p>' : ''}
        <p>${esc(o.tradeoff)}</p>${action}</details>`;
    }).join('');
    const v = sale.valuation;
    const exit = `<details><summary>Sale outlook<small>${esc(sale.reason || 'Eligible for review')}
      ${timing ? esc(' '+timing)+' Other obligations must still clear.' : ''}</small></summary>
      ${v ? `<p>Indicative value ${cash(v.gross)} less ${cash(v.fee)} selling fee = ${cash(v.net)} net.
        With ${cash(v.cash)} property cash, the receiving site gets ${cash(v.received)} at these terms.</p>
        <p>Sale gain ${cash(v.saleGain)}. You give up ${cash(f.roll)}/mo in scheduled rent and this site’s capacity.</p>
        ${route('sale','sale','Investment & sale')}` : 'No verified sale valuation.'}</details>`;
    this.pauseForPopup('modal');
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal ownership" role="dialog" aria-modal="true" aria-labelledby="own-title">
      <div class="row"><div class="grow"><small>Capital choices · Day ${this.sim.day}</small><h2 id="own-title">${esc(f.name)}</h2></div>
      <button class="btn" data-a="modalClose">Back</button></div>
      <section><b>Hold cash · ${cash(f.available)} after bills &amp; cushion</b>
      <p>${esc(hold)} ${esc(checkpoint)}</p>
      <details><summary>Property finances</summary>
      <p>${cash(f.cash)} cash − ${cash(f.committed)} bills − ${cash(f.reserve)} cushion.</p>
      <p>Credit line owed ${cash(f.credit)} · term debt ${cash(f.term)} · ${cash(f.roll)}/mo lease rent.</p>
      ${route('finance','finance','Review financing')}</details></section>
      <details><summary>Unit mix · ${period.start === period.end ? 'Day '+period.end : 'Days '+period.start+'–'+period.end}
      <small>${window ? 'Includes today so far' : 'No prior day observed yet'} · ${mix.reduce((n,r)=>n+r.losses,0)} space turnaways</small></summary>
      <p>Requests through today can repeat. A missing size, no ready unit or missing climate service counts here. Zero losses cannot establish zero demand.</p>
      ${rows}<p>Other losses across the site · price ${other.price}, competitor ${other.competitor}, convenience ${other.convenience}, service ${other.service}, reputation ${other.reputation}.</p>
      ${route('work','market','Review market')}</details>
      ${options.some(o => o.delta != null) && options.some(o => o.kind === 'expand') ?
        '<p class="note"><b>Two different estimates</b> · Conversion shows the change in gross asking rent at full occupancy before costs. Expansion models contribution after vacancy and operating costs, before debt and unplanned repairs. Compare the cash each leaves above reserve.</p>' : ''}
      ${cards || '<p>No supported changes yet. Check the unit mix as requests arrive.</p>'}
      ${exit}<button class="btn pri" data-a="modalClose">Keep operating</button></div></div>`;
  }
  portfolioDecisionHtml(D) {
    const r = D.recommended; if (!r) return '';
    const fig = o => [o.cost != null ? `Cost ${money(o.cost, o.kind === 'repay')}` : '', o.cashAfter != null ? `cash after ${money(o.cashAfter, true)}` : '', o.availableAfter != null ? `<span class="${o.availableAfter < 0 ? 'neg' : ''}">available after bills &amp; cushion ${money(o.availableAfter, true)}</span>` : ''].filter(Boolean).join(' · ');
    const site = o => this.g.company.props[o.site]?.name || '';
    const cta = (o, pri) => o.cta ? `<button class="btn sm${pri ? ' pri' : ''}" data-a="${o.cta.a}"${o.cta.v != null ? ` data-v="${esc(String(o.cta.v))}"` : ''}${o.cta.m ? ` data-m="${o.cta.m}"` : ''}${o.cta.s ? ` data-s="${esc(o.cta.s)}"` : ''}${o.cta.section ? ` data-section="${o.cta.section}"` : ''}${['portfolioAttention', 'propertyInvestment', 'switchProp', 'devReview'].includes(o.cta.a) ? this.ptAttr(o.site) : ''}>${o.cta.label}</button>` : '';
    const status = o => o.status === 'now' ? 'Can do now' : o.status === 'conditional' ? 'Not yet' : 'Locked';
    // The recommended move is paid by its own property: another property's work uses that property's cash.
    const F0 = D.position.facts[r.site] || D.funding, away = F0 !== D.funding;
    const paying = `<p class="note funding-site" data-funding-site="${F0.k}"><b>Spending from ${esc(F0.name)}${away ? '</b> (not the property you are viewing)<b>' : ''}:</b> ${money(F0.cash)} cash · ${money(F0.available)} after bills and cushion. ${away ? "Each property pays for its own work; purchases use the viewed property's cash." : "Purchases and builds use the viewed property's cash."}</p>`;
    let h = `<h3>Capital decision</h3><section class="yard-loop capital-decision" data-capital-decision="${r.kind}"><small class="decision-kicker">Recommended now · ${esc(site(r))}</small><b>${esc(r.title)}</b><p class="note">${esc(r.why)}</p>${fig(r) ? `<p class="note">${fig(r)}</p>` : ''}${r.figures ? `<p class="note">${esc(r.figures)}</p>` : ''}${r.blocker ? `<p class="note"><b>${status(r)}:</b> ${esc(r.blocker)}</p>` : ''}<p class="note"><b>Trade-off:</b> ${esc(r.tradeoff)}</p>${cta(r, true)}${paying}</section>`;
    if (developmentScope(this.sim, this.g.company).ok)
      h = `<button class="btn own-open" data-a="ownership" data-v="${D.funding.k}"${this.ptAttr(D.funding.k)}>Compare investments · ${esc(D.funding.name)}</button>` + h;
    const F = D.focus;
    if (F) {
      const live = F.items.find(i => i.current), done = F.items.filter(i => i.current === false);
      const route = i => i.route ? `<button class="btn sm" data-a="officeSection" data-v="${i.route[0]}" data-section="${esc(i.route[1])}">${i.route[2]}</button>` : '';
      h += `<section class="monthly-focus" data-monthly-focus><small>Month ${F.month} report · Day ${F.day}${F.age > 0 ? ` · ${F.age} day${F.age > 1 ? 's' : ''} ago` : ''} · rechecked now</small>`;
      if (r.kind === 'restore' && r.priority === 0) h += `<p class="note">A live problem outranks the report's advice.</p>`;
      h += live ? `<p class="note"><b>Still applies:</b> ${esc(live.text)} <i>${esc(live.now)}.</i></p>${route(live)}` : F.items.length ? `<p class="note">The report's advice no longer applies to current conditions.</p>` : `<p class="note">The report had no suggestions.</p>`;
      if (done.length) h += `<details class="explanation"><summary>Resolved since the report (${done.length})</summary>${done.map(i => `<p>${esc(i.text)} <i>Now: ${esc(i.now)}.</i></p>`).join('')}</details>`;
      if (F.roll != null) { const p = D.funding; h += `<p class="note">Since that report: lease rent ${money(F.roll)} → ${money(p.roll)}/mo · leased ${F.occN}/${F.units} → ${p.leased}/${p.units}. Changes are observed, not attributed to one decision.</p>`; }
      h += `</section>`;
    }
    const others = D.others.filter(o => o.kind !== 'hold' || o.status !== 'now' || r.kind !== 'hold');
    if (others.length) h += `<details class="explanation capital-options" data-capital-options><summary>Other options (${others.length})</summary><div class="list">${others.map(o => `<div class="item" data-capital-option="${o.kind}"><div class="grow"><b>${esc(o.title)}</b><small>${status(o)} · ${esc(site(o))}${o.blocker ? ' · ' + esc(o.blocker) : ''}</small><small>${esc(o.why)}</small>${fig(o) ? `<small>${fig(o)}</small>` : ''}${o.figures ? `<small>${esc(o.figures)}</small>` : ''}${o.tradeoff ? `<small><b>Trade-off:</b> ${esc(o.tradeoff)}</small>` : ''}</div>${cta(o, false)}</div>`).join('')}</div></details>`;
    return h;
  }
  // D2-02 + D2-04: compact card, secondary figures behind a disclosure, existing actions kept.
  portfolioCardHtml(C, f, cur, ownerSite, D) {
    const k = f.k, p = C.props[k], sm = p.sim, multi = C.props.length > 1;
    const priority = this.portfolioAttention(sm);
    const waiting = k === cur ? 0 : sm.s.convos.filter(c => !c.staffHandling && !sm.reviewHeld(c)).length;
    const pt = this.ptAttr(k);
    const surplus = D && !D.excluded && k !== cur ? transferableSurplus(this.sim) : 0;
    const support = D && k !== cur ? reserveSupport(D.position.facts[cur], f) : 0;
    const op = D ? (f.op.days ? `${money(f.op.amt)} op. result (${f.op.days} day${f.op.days > 1 ? 's' : ''}${f.op.days < 30 ? ', partial' : ''})` : 'No completed days yet') : '';
    let h = `<div class="item portfolio-property" data-portfolio-property="${pt ? this.propToken(sm) : ''}"><div class="grow"><b>${esc(p.name)}${k === cur ? ' <span class="pill b">Viewing</span>' : ''}${k === ownerSite && multi ? ' <span class="pill">Owner here</span>' : ''}</b>`;
    h += D ? `<small>${f.units ? `${f.leased}/${f.units} leased · ${pct(f.leased / f.units)}` : 'No operating units'} · ${money(f.roll)}/mo · ${money(f.cash)} cash</small><small class="${f.op.amt < 0 ? 'neg' : ''}">${op}</small>` : `<small>${money(sm.s.cash)} cash · ${sm.occupancy().occ}/${sm.occupancy().n} leased · ${money(sm.rentRoll())}/mo · rep ${pct(sm.reputation())}</small>`;
    if (D && f.available < 0) h += `<small class="neg">${money(-f.available, true)} below cushion after bills</small>`;
    if (D && f.op.days === 30 && f.op.afterPrincipal < 0 && f.op.amt >= 0) h += '<small class="neg">Operating result did not cover principal repayments</small>';
    if (D && (f.operations.openJobs || f.operations.waitingForFreight)) {
      h += `<small>${f.operations.openJobs} unassigned job${f.operations.openJobs===1?'':'s'} · ${f.operations.waitingForFreight} waiting for freight</small>`;
    }
    if (waiting) h += `<small>${waiting} request${waiting === 1 ? '' : 's'} to review</small>`;
    if (priority) h += `<small class="portfolio-attention">Needs Attention · ${esc(priority.cause)}</small>`;
    if (multi && sm.pressureOn() && sm.s.open) { const pulse = propertyPulse(sm); h += `<small class="portfolio-pulse ${pulse.status}">Today · ${esc(pulse.text)}</small>`; } // GP-08 U4
    if (multi && sm.s.open) h += siteCoverHtml(sm);
    const ppl = policyLine(sm); if (ppl) h += `<small class="portfolio-pricing">${esc(ppl)}</small>`; // PX-02D3
    if (D) h += this.portfolioDetailHtml(C, f);
    h += `</div><div class="row wrap portfolio-actions">
        ${priority ? `<button class="btn sm" data-a="portfolioAttention" data-v="${k}"${pt} aria-label="${esc(priority.label)} at ${esc(p.name)}">${esc(priority.label)}</button>` : ''}
        ${k !== cur ? `<button class="btn sm" data-a="switchProp" data-v="${k}"${pt} aria-label="View ${esc(p.name)}">View</button>` : ''}
        ${D && f.operations.openJobs && !priority ? `<button class="btn sm" data-a="portfolioJobs" data-v="${k}"${pt}>Review jobs</button>` : ''}
        ${ppl ? `<button class="btn sm" data-a="pricesFor" data-v="${k}"${pt} aria-label="Pricing for ${esc(p.name)}">Pricing</button>` : ''}
        ${k !== ownerSite ? `<button class="btn sm pri" data-a="ownerWorkHere" data-v="${k}"${pt} aria-label="Work Here at ${esc(p.name)}">Work Here · keep view</button>` : ''}
        ${multi ? `<button class="btn sm" data-a="propertyInvestment" data-v="${k}"${pt} aria-label="Investment &amp; Sale for ${esc(p.name)}">Investment &amp; Sale</button>` : ''}
        ${support > 0 ? `<button class="btn sm" data-a="transfer" data-m="reserve" data-from="${cur}" data-to="${k}" data-v="${support}"${pt}>Review ${money(support, true)} reserve support</button>` : ''}
        ${surplus > 0 ? `<button class="btn sm" data-a="transferSurplus" data-from="${cur}" data-to="${k}"${pt} aria-label="Move surplus cash to ${esc(p.name)}">Move surplus cash</button>` : ''}
        ${k !== cur && this.sim.s.cash >= 10000 ? `<button class="btn sm" data-a="transfer" data-from="${cur}" data-to="${k}" data-v="10000"${pt}>Review $10k transfer</button>` : ''}</div></div>`;
    return h;
  }
  portfolioDetailHtml(C, f) {
    const kv = (a, b, cls = '') => `<span>${a}</span><b class="${cls}">${b}</b>`;
    const story = valuationStory(C, f.k);
    const val = !story ? '' : !story.available ? kv('Valuation', 'Unavailable') : kv('Indicative net sale proceeds', money(story.v.net, true)) + kv('Sale', story.blocked ? 'Not available now' : 'Eligible to review');
    return `<details class="explanation portfolio-detail"><summary>Details</summary><div class="kv">${kv('Bills owed, not yet paid', money(f.committed, true))}${kv('Recommended cushion', money(f.reserve, true))}${kv('Available after bills &amp; cushion', money(f.available, true), f.available < 0 ? 'neg' : '')}${kv('Credit line owed', money(f.credit, true))}${kv('Term loans owed', money(f.term, true))}${f.op.days === 30 ? kv('Operating result less principal · 30 days', money(f.op.afterPrincipal, true), f.op.afterPrincipal < 0 ? 'neg' : '') : ''}${kv('Preventive service', f.operations.preventive ? 'Tech assigned to policy' : 'Requires a Tech and policy enabled')}${kv('Condition', f.condition == null ? 'Not rated' : pct(f.condition))}${f.acquired ? kv('Owned since', `Day ${f.acquired.day} · ${f.acquired.observed} closed day${f.acquired.observed === 1 ? '' : 's'} observed`) : ''}${val}</div>${story && !story.available ? `<p class="note">${esc(story.reason)}</p>` : story?.blocked ? `<p class="note">${esc(story.blocked)}</p>` : ''}${f.late ? `<p class="note">${f.late} lease${f.late > 1 ? 's are' : ' is'} behind on rent and still counted as leased.</p>` : ''}</details>`;
  }

  // ------------------------------------------------------------ HUD (per frame, cheap)
  careerGoalKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
  }
  companyGoalProgress(row) {
    if (row.id === 'regional') return row.earned == null ? 'Reach Regional operator' : 'Regional operator reached';
    if (row.current == null) return 'Waiting for 30 completed days';
    const format = row.money ? value => money(Math.round(value)) : value => value.toLocaleString();
    return `${format(row.current)} / ${format(row.target)}`;
  }
  showBoardSwap(target) {
    const view = this.g.refreshCompanyGoals();
    if (!view?.resolvePin(target)) return;
    const name = key => {
      const row = view.resolvePin(key);
      return row ? esc(row.label + ' · ' + row.target + ' · ' + row.scope) : esc(key);
    };
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal company-goals-modal" role="dialog" aria-modal="true" aria-label="Replace a pin"><h2>Pin ${name(target)}</h2><p>Choose the focus to replace.</p>
      ${view.state.pins.map(key => `<button class="btn" data-a="boardSwap" data-goal="${esc(target)}" data-v="${esc(key)}">Replace ${name(key)}</button>`).join('')}
      <button class="btn" data-a="companyGoals">Cancel</button></div></div>`;
  }
  showChapter(tier, all = false, swapping = null) {
    const company = this.g.company, view = this.g.refreshCompanyGoals();
    const info = tier === 5 ? view?.state.summit : view?.state.chapters?.[tier];
    if (!info) return;
    const T = TIERS[tier - 1];
    const button = (action, label, attrs = '') => `<button class="btn" data-a="${action}" ${attrs}>${esc(label)}</button>`;
    const options = focusOptions(company, tier, all);
    const label = r => r.label + ' · ' + r.target + (r.id.includes(':') ? ' · ' + r.scope : '');
    let content = `<p>Day ${info.day} · ${info.properties} properties · ${money(info.roll)}/mo rent roll · ${money(info.cash)} cash · ${info.earned} goals earned</p>`;
    if (tier === 5) {
      const choices = Object.values(info.choices).filter(c => c.outcome !== 'none');
      content += `<div class="kit-tiles"><p>${info.name ? esc(info.name) + ' · ' : ''}${info.days} days since founding</p><p>Highest earned rung · built ${info.built ? 'at least '+info.built : 'none'} · leased ${info.leased ? 'at least '+info.leased : 'none'}</p></div>
        <p>Best retained report grade · ${info.grade ?? 'none'} (last 12 per property)</p><p>At crossing · ${info.earned}/${info.rows} goals · ${money(info.awarded)} recorded credits awarded</p>
        <p>${Object.entries(info.kinds).map(([k,n]) => esc(k)+' × '+n).join(' · ') || 'No reward claims'}${info.juniper ? ' · Juniper acquired' : ''}</p>
        <p>${choices.map(c => 'Tier '+c.tier+' · '+esc(c.outcome)+' '+esc(c.id)).join(' · ') || 'No chapter focus chosen'}</p>
        <p>Current board · ${view.rows.filter(r => r.earned != null).length}/${view.rows.length} earned</p>`;
      const nextAmbitions = ['built', 'leased'].map(view.resolvePin).filter(r => r.earned == null);
      if (nextAmbitions.length) content += `<p>Fill and stabilize existing stock, then compare a build with the other properties’ reserves. The 750-unit and 750-lease goals are optional.</p><p>${nextAmbitions.map(r => `${esc(r.label)} · ${r.current}/${r.target}`).join(' · ')}</p>`;
      else content += '<p><b>Both 750 ambitions earned.</b> Your record stands even if you sell a property or leases end.</p>';
      content += this.stewardshipHtml(company) + button('chapterDevelopment','Review development stages','data-v="Develop this property"') +
        button('chapterCapital','Compare portfolio investments');
    } else {
      const guide = {2:'Run one facility well. Review the Operate work queue, vendor repairs and new-tenant rents.',3:'Become a company. Compare Growth acquisitions and 6.5% loans.',4:'Run the portfolio as one business. Compare property valuations, capital options and pricing reviews.'};
      content += `<p>${guide[tier]}</p><p>${esc(T.perks.join(' · '))}</p>`;
      if (tier === 2) content += button('chapterWork','Work queue and repairs')+button('chapterPrices','Review new-tenant rents');
      if (tier === 3 || tier === 4) content += button('chapterPortfolio','Compare acquisitions');
      if (tier === 3 && view.opportunity) content += '<p>Juniper Storage · $110,000 for 23 mostly leased units. Compare buying with financing a new parcel.</p>'+button('companyGoals','Review company goals and acquisitions');
      if (tier !== 3 && developmentOptions(this.sim, company).priority) content += button('chapterDevelopment','Develop this property','data-v="Develop this property"');
      if (tier !== 3 && developmentResults(this.sim)) content += button('chapterDevelopment','Development results','data-v="Development results"');
    }
    if (swapping) {
      content += '<h3>Choose a pin to replace</h3>'+view.state.pins.map(key => button('chapterSwap','Replace '+(view.resolvePin(key) ? label(view.resolvePin(key)) : key+' (unavailable)'),`data-tier="${tier}" data-goal="${esc(swapping)}" data-v="${esc(key)}"`)).join('');
    } else {
      if (options.length) content += '<h3>Optional focus</h3>'+options.map(r => button('chapterSelect',label(r),`data-tier="${tier}" data-v="${esc(r.id)}"`)).join('');
      if (!all && (tier < 5 || focusOptions(company, tier, true).length > options.length)) content += button('chapterAll','Choose a different goal',`data-v="${tier}"`);
    }
    this.pauseForPopup('modal');
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal company-goals-modal" role="dialog" aria-modal="true" aria-label="${esc(T.name)}"><div class="row"><h2 class="grow">${esc(T.name)}</h2>${button('modalClose','Close')}</div>${content}${button('modalClose',swapping ? 'Cancel' : 'Continue playing')}</div></div>`;
  }
  // GP-MILESTONE-01: career recognition. Acknowledgement only: reads the immutable career record and existing data.
  // The existing promotion banner plays first; the card opens when it has finished (never on top of it).
  careerMomentWaits() { return !!(this.g.company && pendingCareerMoment(this.g.company) && this.g.showcase?.bannerBusy?.()); }
  showPendingCareerMoment() {
    const company = this.g.company, e = company && pendingCareerMoment(company);
    if (!e) return false;
    markCareerMomentSeen(company, e.tier); // exactly once: saved with the next autosave
    this.showCareerMoment(e.tier, true);
    return true;
  }
  showCareerMoment(tier, fresh = false) {
    const company = this.g.company, m = company && careerMoment(company, tier);
    if (!m) return false;
    const T = TIERS[tier - 1], founder = company.props[0]?.name || 'Your company';
    const goals = this.g.refreshCompanyGoals?.() || null;
    const button = (a, label, v = '', cls = '') => '<button class="btn' + (cls ? ' ' + cls : '') + '" data-a="' + a + '"' + (v !== '' ? ' data-v="' + esc(String(v)) + '"' : '') + '>' + esc(label) + '</button>';
    const day = (t) => 'Day ' + dayOf(t);
    const multi = company.props.length > 1;
    let h = '<p class="cm-eyebrow">' + (m.magnate ? 'Magnate Summit' : 'Career milestone') + ' · ' + (m.day != null ? 'Day ' + m.day : 'earned before this save kept a career record') + '</p>';
    h += '<div class="row"><h2 class="grow" id="career-moment-title">' + esc(T.name) + '</h2><button class="x" data-a="modalClose" aria-label="Close">' + I.x + '</button></div>';
    const others = (m.props?.length || company.props.length) - 1;
    h += '<p class="cm-who">' + esc(founder) + (others > 0 ? ' and ' + others + ' more propert' + (others > 1 ? 'ies' : 'y') : '') + '</p>';
    if (m.magnate) h += '<p class="cm-lead">You reached the top of the operator career: Storage magnate, the highest of the ' + TIERS.length + ' tiers.</p>';
    else h += '<p class="cm-lead">Promoted to ' + esc(T.name) + ', level ' + tier + ' of ' + TIERS.length + ' in the operator career.</p>';
    if (m.joint?.length || m.hostTier !== tier) {
      const also = m.hostTier !== tier ? [m.hostTier] : m.joint;
      h += '<p class="note">' + (m.hostTier !== tier ? 'Reached together with ' : 'Also passed at the same moment: ') + also.map((n) => esc(TIERS[n - 1].name)).join(', ') + '.</p>';
    }
    if (m.origin === 'crossing') {
      h += '<div class="cm-tiles">' +
        '<div><small>Lease rent</small><b>' + money(m.roll) + '/mo</b></div>' +
        '<div><small>Career properties</small><b>' + m.n + '</b></div>' +
        '<div><small>Leased units</small><b>' + m.leases + ' of ' + m.units + '</b></div>' +
        '<div><small>Cash on hand</small><b>' + money(m.cash) + '</b></div></div>';
      h += '<p class="note">Figures recorded at the moment of promotion.</p>';
      const S = m.since || {}, rows = [];
      for (const x of S.acquired || []) rows.push('Acquired ' + esc(x.name) + ' · Day ' + x.day);
      for (const x of S.milestones || []) rows.push(esc(MILESTONES[x.k] || x.k) + ' · ' + day(x.t) + (multi ? ' · ' + esc(x.prop) : ''));
      for (const x of S.goals || []) { const row = goals?.rows.find((r) => r.id === x.id); rows.push('Company goal: ' + esc(row ? row.label + ' ' + (row.money ? money(row.target) : row.target) + (row.id.includes(':') ? ' · ' + row.scope : '') : x.id) + ' · Day ' + x.day); }
      if (S.grade) rows.push('Best monthly report grade · ' + esc(S.grade));
      h += '<h3>What got you here</h3>' + (rows.length ? '<ul class="cm-list">' + rows.map((r) => '<li>' + r + '</li>').join('') + '</ul>' : '<p class="note">Steady operation: career lease rent reached ' + money(m.roll) + '/mo.</p>');
      if (m.magnate && m.props?.length) h += '<h3>Your portfolio at the summit</h3><ul class="cm-list">' + m.props.map((p) => '<li>' + esc(p.name) + ' · ' + p.leased + ' of ' + p.units + ' units leased</li>').join('') + '</ul>';
    } else {
      if (m.roll != null) h += '<div class="cm-tiles"><div><small>Lease rent</small><b>' + money(m.roll) + '/mo</b></div>' + (m.n != null ? '<div><small>Properties</small><b>' + m.n + '</b></div>' : '') + (m.cash != null ? '<div><small>Cash on hand</small><b>' + money(m.cash) + '</b></div>' : '') + '</div>';
      h += '<p class="note">' + (m.origin === 'granted' ? 'This tier was unlocked by the sandbox setup, not earned.' : 'This tier was earned before this save kept a career record' + (m.roll != null ? '; figures come from the career chapter recorded then.' : ', so no figures were recorded.')) + '</p>';
    }
    if (m.magnate) {
      h += '<h3>Your journey</h3><ol class="cm-journey">' + careerJourney(company).map((j) => '<li><b>' + esc(j.name) + '</b> · ' + (j.origin === 'start' ? 'start' : j.day != null ? 'Day ' + j.day : j.origin === 'granted' ? 'sandbox setup' : 'before records') + '</li>').join('') + '</ol>';
      h += '<p class="cm-keep">Nothing resets. Every property, tenant and job keeps running. Choose what to improve next.</p>';
    } else h += '<p class="note">Career perks now in effect: ' + T.perks.map(esc).join(' · ') + '</p>';
    const chapter = goals && (tier === 5 ? goals.state.summit : goals.state.chapters?.[tier]);
    h += '<div class="cm-actions">' + button('modalClose', 'Keep playing', '', 'pri') + (chapter ? button('careerFocus', tier === 5 ? 'Summit details and next focus' : 'Choose an optional focus', tier) : '') + button('careerStory', 'Career story') + '</div>';
    this.pauseForPopup('modal');
    this.$('modal').innerHTML = '<div class="modal-bg"><div class="modal career-moment' + (m.magnate ? ' summit' : '') + '" role="dialog" aria-modal="true" aria-labelledby="career-moment-title">' + h + '</div></div>';
    if (fresh) this.sfx('milestone');
    return true;
  }
  // Read live balances without awarding another milestone or changing the summit snapshot.
  stewardshipHtml(company) {
    const sites = company.props.map((_, k) => propertyFacts(company, k));
    const weakest = sites.reduce((a,b) => a.available <= b.available ? a : b);
    const debt = sites.reduce((sum,f) => sum + f.credit + f.term, 0);
    const pressure = sites.filter(f => f.available < 0).length;
    const reserve = pressure ? esc(weakest.name) + ' needs ' + money(-weakest.available,true) + ' to cover bills and its cushion.'
      : 'All properties cover bills and cushions. Compare 30-day operating results before reinvesting.';
    const choice = debt > 0 ? 'Company debt ' + money(debt,true) + '. Weigh repayment against keeping cash for repairs.'
      : 'No outstanding credit line or term loans. Can each property fund its own upkeep without transfers?';
    return '<h3>Run the portfolio your way</h3><p>' + reserve + '</p><p>' + choice + '</p>';
  }
  showCareerStory() {
    const company = this.g.company;
    if (!company) return;
    const ti = this.g.tierInfo?.();
    if (ti?.cur && ti.cur.n > 1) this.g.backfillCareerRecord?.(company, ti.cur.n);
    const rec = careerRecord(company), journey = careerJourney(company);
    let h = '<div class="row"><h2 class="grow" id="career-story-title">Career story</h2><button class="x" data-a="modalClose" aria-label="Close">' + I.x + '</button></div>';
    h += '<p class="note">' + esc(company.props[0]?.name || 'Your company') + ' · operator career tiers you have reached, with the day each was earned.</p><div class="list">';
    for (const j of journey) {
      const view = j.tier > 1 && rec?.entries.some((e) => e.tier === j.tier);
      h += '<div class="item"><div class="grow"><b>' + esc(j.name) + (j.tier === TIERS.length ? ' · Magnate Summit' : '') + '</b><small>' + (j.origin === 'start' ? 'Where every company starts' : j.day != null ? 'Day ' + j.day : j.origin === 'granted' ? 'Unlocked by sandbox setup' : 'Earned before this save kept a career record') + '</small></div>' + (view ? '<button class="btn sm" data-a="careerMoment" data-v="' + j.tier + '">View</button>' : '') + '</div>';
    }
    h += '</div>';
    if (ti?.next) h += '<p class="note">Next: ' + esc(ti.next.name) + ' · career lease rent ' + money(ti.roll) + ' of ' + money(ti.next.roll) + '/mo' + (ti.next.props > 1 ? ' · ' + ti.n + ' of ' + ti.next.props + ' career properties' : '') + '.</p>';
    else if (ti?.cur?.n === TIERS.length) {
      h += '<p class="note">Storage magnate is the top tier. The game continues at your pace.</p>';
      h += this.stewardshipHtml(company) + '<button class="btn" data-a="chapterCapital">Review portfolio</button>';
      if (company.props[0].sim.s.companyGoals?.summit) h += '<button class="btn" data-a="careerFocus" data-v="5">Summit and optional goals</button>';
    }
    if(this.sim.s.tenantExperience===2){
      const step=progressInfo(ti);
      if(step){
        const {gap,sites,rows,total}=step;
        h+=`<article class="chapter"><h3>Paths to ${esc(ti.next.name)}</h3>
          <progress aria-label="Monthly rent target" max="${ti.next.roll}" value="${Math.min(ti.roll,ti.next.roll)}"></progress>
          <p>${gap?money(gap/100)+'/mo more in lease rent':'Rent target met'} · ${sites?sites+' more eligible sites':'Property target met'}</p>
          <p>${gap>total?'Filling every ready space at today’s asking rents would still leave '+money((gap-total)/100)+'/mo to go. Consider preparing idle units before building.':gap?'The ready spaces could cover the rent gap at current asking rents. Check demand before expanding.':'Keep an eye on renewals as you grow.'}</p>
          <details><summary>Ready space by property</summary>${rows.map((p,i)=>`<button class="btn" data-a="shiftGo" data-v="capacity"${this.ptAttr(company.props.findIndex(site=>site.sim===ti.eligible[i].sim))}>${esc(p.name)} · ${p.ready} ready · ${money(p.potential/100)}/mo asking · Business</button>`).join('')}
          Capacity only. Leasing and collection are not guaranteed.</details></article>`;
      }
      h+=journal(this,esc);
    }
    h += '<button class="btn" data-a="modalClose">Close</button>';
    this.pauseForPopup('modal');
    this.$('modal').innerHTML = '<div class="modal-bg"><div class="modal career-moment career-story" role="dialog" aria-modal="true" aria-labelledby="career-story-title">' + h + '</div></div>';
  }
  showCompanyGoals() {
    const view = this.g.refreshCompanyGoals?.();
    if (!view) return;
    const modal = this.$('modal');
    const scroll = modal.querySelector('.company-goals-modal')?.scrollTop || 0;
    const expanded = new Set([...modal.querySelectorAll('details[data-ladder][open]')].map(el => el.dataset.ladder));
    this.pauseForPopup('modal');
    const { rows, state } = view;
    const credit = this.sim.s.companyGoalCredits ?? {};
    const credits = Object.entries(credit).filter(([,amount]) => amount > 0)
      .map(([kind,amount]) => `${esc(kind)} ${money(amount)}`).join(' · ');
    const render = row => {
      const key = /^(built|leased)-[0-9]+$/.test(row.id) ? row.id.split('-')[0] : row.id;
      const pinned = state.pins.includes(key) || state.pins.includes(row.id);
      const reward = row.claimed ? `<p class="note">Claimed ${row.claimed.amount != null ? money(row.claimed.amount) + ' ' : ''}${esc(row.claimed.kind)} credit${row.claimed.day != null ? ' · Day ' + row.claimed.day : ''}</p>` : row.rewards.length ? `<p class="note">Reward: ${row.rewards.map(r => esc(r.label)).join(' or ')} · credited to ${esc(row.id.includes(':') ? row.scope : this.g.company.props[this.g.company.active].name)}</p>` : '';
      const claims = row.earned != null && !row.claimed ? row.rewards.map(r => `<button class="btn sm" data-a="goalClaim" data-v="${row.id}" data-reward="${r.kind}">Claim ${esc(r.label)}</button>`).join('') : '';
      return `<div class="company-goal-row"><div><b>${esc(row.label)}${row.earned != null ? ' ✓' : ''}</b><small>${esc(row.scope)} · ${esc(this.companyGoalProgress(row))}${row.earned != null ? ' · Earned Day ' + row.earned : ''}</small></div>
        <button class="btn sm" data-a="goalPin" data-v="${state.pins.includes(row.id) ? row.id : key}" aria-pressed="${pinned}" aria-label="${pinned ? 'Unpin' : 'Pin'} ${esc(row.label)}">${pinned ? 'Unpin' : 'Pin'}</button>${reward}<div class="company-goal-claims">${claims}</div></div>`;
    };
    const ladder = prefix => rows.filter(row => new RegExp('^' + prefix + '-[0-9]+$').test(row.id)).map(render).join('');
    const other = rows.filter(row => !/^(built|leased)-[0-9]+$/.test(row.id));
    const built = rows.find(row => row.id === 'built-750');
    const leased = rows.find(row => row.id === 'leased-750');
    const nextBuilt = view.resolvePin('built'), nextLeased = view.resolvePin('leased');
    const operating = this.g.company.props.reduce((sum, p) => sum + p.sim.occupancy().n, 0);
    const capacity = capacityNeeded(leased.target, 0.85);
    // Property rows are keyed by the property's goal slot, which stays put when another property is sold.
    const activeSim = this.g.company.props[this.g.company.active]?.sim, slot = activeSim?.s.propertyGoalSlot ?? this.g.company.active;
    const local = other.filter(row => row.id.includes(':') && row.id.endsWith(':' + slot));
    // A reward earned at another property is claimable from here (it is credited to that property); list it so the
    // HUD and Progress count always has a visible claim button.
    const away = claimableGoals(view).filter(row => row.id.includes(':') && !row.id.endsWith(':' + slot));
    modal.innerHTML = `<div class="modal-bg"><div class="modal company-goals-modal" role="dialog" aria-modal="true" aria-labelledby="company-goals-title">
      <div class="row"><h2 id="company-goals-title" class="grow">Company goals</h2><button class="x" data-a="modalClose" aria-label="Close company goals">${I.x}</button></div>
      <p class="note">${state.pins.length} / 3 pinned · Company debt ${money(view.debt)}. Construction goals count completed units built since graduation that you still own.</p>
      <p class="note"><b>750 ambitions</b> · ${built.current.toLocaleString()} units built · ${leased.current.toLocaleString()} active leases. Purchased leases count toward active leases. Purchased units do not count as construction.</p>
      <p class="note">${operating.toLocaleString()} operating units now. At 85% occupancy, ${leased.target} leases would need ${capacity.toLocaleString()} operating units. This is a capacity scenario.</p>
      <p class="note">${nextBuilt.earned == null ? `Next construction milestone · ${nextBuilt.target} built. ` : ''}${nextLeased.earned == null ? `Next leasing milestone · ${nextLeased.target} active leases.` : ''}</p>
      ${credits ? `<p class="note">Credits at this property: ${credits}. Pay the full price up front. Credits reimburse eligible work.</p>` : ''}
      <p>Recorded credits awarded · ${money(recordedCredits(state))}</p>${state.summit ? '<button class="btn" data-a="chapterSummit">View Magnate summit</button>' : ''}<h3>This property</h3>${local.map(render).join('')}
      ${away.length ? `<h3>Rewards at other properties</h3>${away.map(render).join('')}` : ''}
      <h3>Company milestones</h3>${other.filter(row => !row.id.includes(':')).map(render).join('')}
      <details data-ladder="built" ${expanded.has('built') ? 'open' : ''}><summary>Construction ladder · 50 to 750</summary>${ladder('built')}</details>
      <details data-ladder="leased" ${expanded.has('leased') ? 'open' : ''}><summary>Active lease ladder · 150 to 750</summary>${ladder('leased')}</details>
      <p class="note">Regional operator unlocks a chance to buy Juniper Storage, an operating facility with serviced equipment.</p>
      <div class="row wrap"><button class="btn sm" data-a="goalCareer">Operator career</button>${view.opportunity ? '<button class="btn sm" data-a="goalAcquisitions">View acquisitions</button>' : ''}</div>
      </div></div>`;
    modal.querySelector('.company-goals-modal').scrollTop = scroll;
  }
  // PX-02C1 notices: identities live only in this UI session and are re-seeded on new game, load and property switch.
  progressNotices() { return this.progress ||= new ProgressNotices(); }
  careerProps() { return this.g?.company ? this.g.company.props : this.sim ? [{ sim: this.sim }] : []; }
  // Seeds every identity synchronously at the session boundary (new game, load, property switch, sale).
  // Within the same company, notices already due but not yet shown are kept, so a quick switch cannot swallow them.
  hydrateProgress() {
    const company = this.g?.company || null, same = !!company && this.progressCompany === company && !!this.progress;
    const carried = same ? this.progress.poll({ goals: this.g.refreshCompanyGoals?.() || null, props: this.careerProps() }) : [];
    this.progressPending = same ? [...(this.progressPending || []), ...carried] : [];
    this.progressQ = same ? this.progressQ || [] : []; this.progressT = -Infinity;
    this.progressCompany = company;
    if (this.sim?.s) this.progressNotices().hydrate({ props: this.careerProps(), s: this.sim.s, goals: this.g?.refreshCompanyGoals?.() || null });
  }
  pollProgress(goals) {
    if (this.title || !this.sim?.s) return;
    const notices = [...(this.progressPending || []), ...this.progressNotices().poll({ goals: goals || null, props: this.careerProps() })];
    this.progressPending = [];
    for (const n of notices) {
      if (n.kind === 'career') this.onEvent({ type: 'tier_up', tier: n.tier, career: true }); // toast + banner, once
      else (this.progressQ ||= []).push(n.text);
    }
    this.flushProgress();
  }
  // Goal notices queue so simultaneous ones show one after another (a phone shows one toast at a time).
  flushProgress() {
    const now = performance.now();
    if (!this.progressQ?.length || now - (this.progressT ?? -Infinity) < 4700) return;
    // Kept: a later routine toast (such as the save notice after a property switch) shows beside it, not over it.
    this.progressT = now; this.toast(this.progressQ.shift(), 'good', true); this.sfx('milestone');
  }
  renderCareerGoal() {
    const eligible = this.g.tierInfo && !this.title && careerEligibility(this.sim.s).eligible;
    const goal = eligible ? careerGoalPresentation(this.g.tierInfo()) : null;
    const bar = this.$('goalbar'), button = this.$('careerGoal');
    bar.hidden = !goal || goal.progress == null;
    button.hidden = !goal;
    const goals = !this.title && this.g.refreshCompanyGoals?.();
    if (goals) {
      button.hidden = false;
      // PX-02C1: the one persistent reminder that an earned reward is still waiting to be claimed.
      const ready = claimableGoals(goals).length;
      this.$('careerGoalTitle').textContent = ready ? 'Company goals · unclaimed rewards →' : 'Company goals →';
      this.$('careerGoalDetail').textContent = goals.pins.map(row => row.label + ' ' + this.companyGoalProgress(row)).join(' · ');
      button.classList?.toggle('has-claim', ready > 0);
      button.setAttribute('aria-label', `Company goals.${ready ? ` ${ready} unclaimed reward${ready > 1 ? 's' : ''}.` : ''} Open Company goals.`);
      if (goal?.progress != null) bar.firstChild.style.width = Math.round(goal.progress * 100) + '%';
      return goals;
    }
    button.classList?.toggle('has-claim', false);
    if (!goal) return;
    if (goal.progress != null) bar.firstChild.style.width = Math.round(goal.progress * 100) + '%';
    // The decorative bar is explained by a separate native button, never a nested Finance action.
    bar.title = goal.accessible;
    this.$('careerGoalTitle').textContent = goal.title + ' →';
    this.$('careerGoalDetail').textContent = this.g?.rend?.premium?.starterFront
      ? goal.detail.replace(' · Property count met',' · Sites ✓') : goal.detail;
    button.setAttribute('aria-label', goal.accessible);
  }
  update(dt) {
    const s = this.sim.s; const now = performance.now();
    { const oq = s.officeQ.join(','); if (oq !== this.leaseOQ) { this.leaseOQ = oq; this.leaseOffer(); } } // MG-HUB-5R3: catch a counter customer the moment they arrive
    if (!this.title && this.modalOpen()) this.pauseForPopup('modal');
    else this.resumePopup('modal');
    const cash = Math.round(s.cash);
    const sub = this.cashSub; if (cash !== this.hCash || sub !== this.hSub) { this.hCash = cash; this.hSub = sub; const el = this.$('cash'); el.innerHTML = `${money(cash)}<small title="Cash movement excluding borrowing and principal repayments; includes construction and transfers. Not profit.">${sub || (s.creative ? 'Creative' : 'Cash')}</small>`; el.classList.toggle('neg', cash < 0); }
    if (now - (this.goalT || 0) > 1000) { // next career goal, always visible as a thin bar under the cash
      this.goalT = now; const goals = this.renderCareerGoal(); this.pollProgress(goals || null);
      const pending = goals?.state.pendingChapter;
      if (pending && !this.title && !this.modalOpen() && !this.requestPanel && !this.tool && !this.careerMomentWaits()) {
        delete goals.state.pendingChapter;
        if (pending.tier < 5) (goals.state.chapters ??= {})[pending.tier] = {...pending, outcome:'none'};
        if (!this.showPendingCareerMoment()) this.showChapter(pending.tier);
        this.g.autosavePaused?.();
      } else if (!this.title && !this.modalOpen() && !this.requestPanel && !this.tool && !this.hub && !this.mg01 && !this.careerMomentWaits() && this.showPendingCareerMoment()) this.g.autosavePaused?.();
    } else this.flushProgress();
    const tm = fmtTime(s.t); if (tm !== this.hTime || s.t !== this.hT) { this.hTime = tm; this.hT = s.t; this.$('clock').textContent = tm; const d = dayOf(s.t); this.renderDate(d); } // GP-07: a load or property switch on the same minute of another day still refreshes the date
    // PX-02A: a temporary hold is shown as held (resume speed outlined), never as the player's own Pause.
    const held = this.heldSpeed(), spKey = s.speed + ':' + held + (held ? this.holdReason().what : '');
    if (spKey !== this.hSpeed) {
      this.hSpeed = spKey; const chip = this.$('speed');
      for (const b of this.root.querySelectorAll('#speed button')) { b.classList.toggle('on', !held && +b.dataset.v === s.speed); b.classList.toggle('next', !!held && +b.dataset.v === held); }
      chip.classList.toggle('held', !!held);
      if (held) { const why = this.holdReason(); chip.title = `Time held ${why.what}; it resumes at ${held}× when you ${why.close}.`; } else chip.removeAttribute('title');
      const pz = chip.querySelector('[data-v="0"]'); if (pz) pz.setAttribute('aria-label', held ? `Time held; resumes at ${held}×` : 'Pause');
    }
    const maxFloor=Math.max(this.verticalQuote?this.verticalQuote.f+1:1,...this.sim.objs('shell').map(o=>o.floors));if(Number.isInteger(this.rend.view)&&this.rend.view>=maxFloor)this.setView(0);this.syncFloorUi();
    if (now - (this.attnT || 0) > 400 || this.attnSim !== this.sim) { this.attnT = now; this.attnSim = this.sim; this.renderBadges(); }
    this.root.classList.toggle('has-sheet', !!(this.$('sheet').firstChild || this.$('abar').firstChild));
    document.body.classList.toggle('sheet-open', this.root.classList.contains('has-sheet')); // lets the milestone banner move clear of the sheet
    if (now - this.lastSheet > 400) { this.lastSheet = now; this.syncHubWalk(); if (!this.pointerBusy && !this.menuTouch && now >= (this.menuScrollUntil || 0)) this.renderSheet(); this.renderFeed(); this.renderTut(); if (this.tool && this.plan && s.structV !== this.planV) { this.planV = s.structV; this.replan(); } }
    if (now - (this.lastTutR || 0) > 150) { this.lastTutR = now; this.syncOrientation(); this.renderTut(); if (this.floorsOpen) this.refreshFloors(); }
    if (now - (this.lastCoach || 0) > 450) { this.lastCoach = now; this.slowHud(); this.renderCoach(); this.computePins(); }
    const inspectionNotice = this.$('inspectionNotice');
    const inspectionText = this.inspectionPresentation.update(this.sim, now);
    const showInspection = !this.title && !this.modalOpen() && !this.root.classList.contains('has-sheet') && !this.g.showcase?.photo && !this.g.showcase?.mode;
    const visibleText = showInspection ? inspectionText : '';
    if (inspectionNotice.textContent !== visibleText) inspectionNotice.textContent = visibleText;
    inspectionNotice.hidden = !visibleText;
    const pulseEl = this.$('propPulse');
    if (pulseEl) {
      const showPulse = showInspection && !this.tab && !this.tool && !s.tut?.on && !s.lesson && this.sim.pressureOn() && s.open && !visibleText;
      if (showPulse) {
        if (now - (this.pulseT || 0) > 650 || this.pulseSim !== this.sim) {
          this.pulseT = now; this.pulseSim = this.sim;
          const pulse = propertyPulse(this.sim);
          const lead = leadershipSummary(this.sim);
          const text = pulse.status === 'clear' ? lead.summary : pulse.text;
          const span = this.$('propPulseText');
          if (span && span.textContent !== text) span.textContent = text;
          pulseEl.dataset.status = pulse.status;
        }
        pulseEl.hidden = false;
      } else {
        pulseEl.hidden = true;
      }
    }
    this.syncControlLayout();
    this.updateBubbles(); this.updatePins(); this.frameStep(); this.updateGuide(); this.updateBlueprint();
  }
  // MI R2 §4: each tab badge counts the same list its Needs You strip and full list show.
  renderBadges() {
    const n = this.title ? { operate: 0, business: 0, growth: 0 } : { operate: this.attnFor('operate').length, business: this.attnFor('business').length, growth: this.attnFor('growth').length };
    const key = `${n.operate}:${n.business}:${n.growth}`; if (key === this.hAttn) return; this.hAttn = key;
    for (const [tab, id] of [['operate', 'taskBadge'], ['business', 'businessBadge'], ['growth', 'growthBadge']]) { const b = this.$(id); if (!b) continue; b.hidden = !n[tab]; b.textContent = n[tab]; b.setAttribute('aria-label', `${n[tab]} item${n[tab] === 1 ? '' : 's'} waiting`); }
  }
  setMeta(name, mode) {
    this.$('pname').innerHTML = `${esc(name)}<small>${esc(mode)}</small>`;
    const property=this.$('activeProperty');property.textContent=name;
    property.closest?.('[data-a="finances"]')?.setAttribute('aria-label',`Open finances for ${name}`);
    // overrides stay visible on phones too, where the name chip is hidden
    const B = this.sim && this.sim.s.sb, f = this.$('sbflag'); if (!f) return;
    const t = !B ? '' : [B.unlimited ? 'Free Build' : '', B.instant ? 'Instant' : '', !B.unlimited && B.injected ? 'Funds added' : ''].filter(Boolean).join(' · ');
    const sh = !B ? '' : [B.unlimited ? 'Free' : '', B.instant ? 'Inst' : '', !B.unlimited && B.injected ? '+Funds' : ''].filter(Boolean).join('·');
    f.innerHTML = `<span class="l">${esc(t)}</span><span class="s">${esc(sh)}</span>`; f.hidden = !t; f.title = t ? 'Sandbox overrides in effect: ' + mode : ''; f.setAttribute('aria-label', t);
  }

  // ------------------------------------------------------------ PHONE-FIRST HUD: coach line, pins, labels, fit
  phone() { return innerWidth <= 700 || innerHeight <= 520; }
  safeRect() { // screen area not covered by HUD, tabs, open sheet
    const W = innerWidth, H = innerHeight, land = innerHeight <= 520 && innerWidth > innerHeight;
    const tabs = this.$('tabs').getBoundingClientRect();
    let top = 8, bottom = tabs.top - 8, left = 8, right = W - 8;
    for (const selector of ['.hud', '.speed', '.viewctl', '.viewextra', '#coach', '#feed']) {
      const el = this.root.querySelector(selector); if (!el || el.hidden) continue;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      // A tall, narrow control column at a side (desktop view controls) narrows the width; it does not push the top down.
      if (r.height > r.width * 1.5 && r.left > W / 2) right = Math.min(right, r.left - 8);
      else if (r.height > r.width * 1.5 && r.right < W / 2) left = Math.max(left, r.right + 8);
      else top = Math.max(top, r.bottom + 8);
    }
    for (const id of ['sheet', 'abar', 'tut']) {
      const el = this.$(id).firstElementChild; if (!el) continue;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (land && id !== 'tut') right = Math.min(right, r.left - 8);
      else if (id === 'tut' && (r.top + r.bottom) / 2 < H / 2) top = Math.max(top, r.bottom + 8); // instruction strip docked at the top
      else bottom = Math.min(bottom, r.top - 8);
    }
    // Keep framing usable even when a paused workspace occupies most of a short viewport.
    top = Math.min(top, bottom - 80); right = Math.max(left + 80, right);
    return { top, bottom, left, right };
  }
  keepSelVisible() {
    const sl = this.sel; const o = typeof sl === 'number' ? this.sim.s.objects[sl] : sl && sl.kind === 'cart' ? this.sim.s.carts.find((c) => c.id === sl.id) : sl; if (!o || o.x == null) return;
    const r = this.safeRect(), p = this.rend.project(o.x + (o.w || 1) / 2, o.y + (o.h || 1) / 2, (o.f || 0) * 1.9 + 1);
    let dx = 0, dy = 0; const mx = (r.left + r.right) / 2, my = (r.top + r.bottom) / 2;
    if (p.y > r.bottom - 20 || p.y < r.top + 20) dy = my - p.y; if (p.x > r.right - 20 || p.x < r.left + 20) dx = mx - p.x;
    if (dx || dy) this.rend.pan(dx, dy);
  }
  applySheetSize() { if (!this.sheetTall) this.sectionMenuKey = null; this.renderSheet(true); }
  slowHud() {
    const sim = this.sim, s = sim.s; const oc = sim.occupancy();
    if (!oc.n || s.creative) { this.cashSub = null; return; }
    const actual = sim.cashWindow(1), n = Math.round(operatingNet(actual));
    this.cashSub = `${oc.occ}/${oc.n} · cash today${actual.complete ? '' : ' (partial)'} ${n >= 0 ? '+' : '-'}${Math.abs(n).toLocaleString()}`;
  }
  ownerStatus() {
    const s = this.sim.s, owner = s.staff.find((x) => x.role === 'owner'); if (!owner) return '';
    const ag = s.agents.find((g) => g.sid === owner.id), left = this.sim.workRemaining(owner);
    const busy = ag && (ag.task || (ag.queue && ag.queue.length));
    return `Owner: ${busy ? 'working' : 'free'} · ${fmtHours(left)} available`;
  }
  coachHint() {
    const sim = this.sim, s = sim.s, D = sim.D; const objs = Object.values(s.objects);
    const T = (text, act, kind = 'warn') => ({ text, act, kind });
    if (!D) return null;
    if (D.power && D.power.shed && D.power.shed.length) return T(`Power overloaded: ${D.power.shed.length} ${D.power.shed.length === 1 ? 'thing is' : 'things are'} shut off. Add an Electrical Service.`, { tab: 'build', cat: 'utilities' }, 'bad');
    const blocked = objs.filter((o) => o.type === 'unit' && o.blocked && o.accessHold == null);
    const held = objs.filter((o) => o.type === 'unit' && o.blocked && o.accessHold != null);
    if (!blocked.length && held.length) return T(`Freight handover test: ${held.length} upper ${held.length === 1 ? 'unit is' : 'units are'} briefly closed until the package hands over.`, { sel: held[0].id }, 'warn');
    if (blocked.length) return T(`${blocked.length > 1 ? blocked.length + ' units' : sim.objName(blocked[0])} can't be reached by customers. Tap to see why.`, { sel: blocked[0].id }, 'bad');
    const el = objs.find((o) => o.type === 'elevator' && o.cstate === 'operating' && o.cond < 0.2);
    if (el) return T('The freight elevator is out of service. Upper units cannot rent.', { sel: el.id }, 'bad');
    const waiting=sim.autoOpenEnabled()&&objs.filter(o=>o.type==='unit'&&o.cstate==='built'&&o.missing?.length);
    if(waiting?.length)return T(`${waiting.length} finished unit${waiting.length===1?' is':'s are'} waiting: ${waiting[0].missing.join('; ')}.`,{sel:waiting[0].id},'warn');
    const ready = objs.filter((o) => o.type === 'unit' && o.cstate === 'ready');
    if(ready.length&&sim.autoOpenEnabled())return T(`${ready.length} finished units become rent-ready when time advances.`,{sel:ready[0].id},'good');
    if (ready.length) return T(`${ready.length} finished ${ready.length === 1 ? 'unit opens' : 'units open'} automatically when time advances.`, { sel: ready[0].id }, 'good');
    const open = s.tasks.filter((t) => !t.assigned);
    const rep = open.filter((t) => (t.type === 'repair') && s.objects[t.obj]).sort((a, b) => b.pri - a.pri)[0];
    if (rep) { const d = sim.taskDelegation(rep); return T(`${sim.objName(s.objects[rep.obj])} needs repair. ${d && d.status === 'missing' ? 'A Tech can handle repairs for you.' : d ? d.message : 'Review repair options.'}`, { sel: rep.obj }); }
    const mr = open.find((t) => t.type === 'makeready' && s.objects[t.obj]);
    if (mr && this.g?.rend?.premium?.starterFront && mr.obj===s.unitRoles.mapleTurnover)
      return T('Unit 1007 · Inspect & clean to rent again', { sel: mr.obj });
    if (mr) return T(`${sim.objName(s.objects[mr.obj])} needs preparing (cleaning and inspection) before it can rent again.`, { sel: mr.obj });
    if (!s.open && s.mode !== 'tutorial') { const iss = sim.openingIssues(), step = /^(Main gate|No operating office)/.test(iss[0] || '') && officeSiteStep(sim); return T(step ? `Still needed to open: ${step.short}. Tap for the checklist.` : iss.length ? `Not open yet: ${iss[0].charAt(0).toLowerCase() + iss[0].slice(1)}${iss.length > 1 ? ` (+${iss.length - 1} more)` : ''}. Tap for the checklist.` : 'Ready to open. Tap to open for business.', { tab: 'growth' }); }
    const late = Object.values(s.leases).filter((L) => L.status !== 'current');
    if (late.length) { const u = objs.find((o) => o.lease === late[0].id); return T(`${late.length} ${late.length === 1 ? 'tenant is' : 'tenants are'} past due on rent.`, u ? { sel: u.id } : { tab: 'business' }); }
    const room = open.find((t) => t.type === 'cleanroom' && s.objects[t.obj]); if (room) return T('A restroom needs cleaning.', { sel: room.obj });
    const cl = open.find((t) => t.type === 'clean'); if (cl) return T(`The ${cl.label.replace(/^Clean /, '').toLowerCase()} needs cleaning.`, { dirt: { kind: 'dirt', f: cl.f || 0, x: cl.x, y: cl.y } });
    const cart = open.find((t) => t.type === 'carts'); if (cart) return T('A cart was left away from its corral.', { sel: { kind: 'cart', id: cart.cart } });
    if (s.cash < 0 && !s.creative) return T('Cash is negative. Check Business for the credit line and costs.', { tab: 'business' }, 'bad');
    const project = projectStatus(sim);
    if (project?.intact) return T(`${project.label}: ${project.text}. View your project.`, { project: sim.s.propertyProjects.active.key }, 'ok');
    const oc = sim.occupancy();
    const vacancies = sim.operations().ready.length;
    if (oc.n >= 4 && oc.pct >= 0.95) {
      if (oc.occ === oc.n) return T(`All ${oc.n} operating units are leased. Check demand and Growth Readiness before adding units.`, { tab: 'growth', section: 'Growth Readiness' }, 'good');
      if (vacancies) return T(`Nearly full: ${oc.occ}/${oc.n} leased · ${vacancies} rent-ready ${vacancies === 1 ? 'vacancy' : 'vacancies'}. Check new-tenant rents before expanding.`, { tab: 'business', section: 'New-tenant rents' }, 'ok');
      return T(`Nearly full: ${oc.occ}/${oc.n} leased. Remaining units need preparation, completed construction or customer access before renting.`, { tab: 'operate', section: 'Jobs' }, 'warn');
    }
    if (vacancies && s.open) return T(`${vacancies} rent-ready units vacant. Check demand and new-tenant rents before expanding.`, { tab: 'business', section: 'New-tenant rents' }, 'ok');
    return T('All caught up.', null, 'ok');
  }
  coachLabel(text) {
    const vacant = text.match(/^(\d+) rent-ready units vacant\./) || text.match(/^Nearly full:.*? · (\d+) rent-ready vacanc/);
    if (vacant) return `${vacant[1]} vacant · Review demand & rents →`;
    if (/^All .* operating units are leased/.test(text)) return yardInventory(this.sim).reserved ? 'Fully leased · Move-ins pending' : 'Fully leased · Review growth';
    if (/ needs repair\./.test(text)) return text.split(' needs repair.')[0] + ' · Repair';
    return text.split('. ')[0].replace(/\.$/, '');
  }
  renderCoach() {
    const s = this.sim.s, el = this.$('coach');
    const hide = !!this.root.querySelector?.('.viewctl.open') || this.title || this.modalOpen() || (s.tut && s.tut.on && !s.tut.done) || !!s.lesson || !!s.lessonOffer || this.root.classList.contains('has-sheet') || !!this.toasts?.length;
    let h = hide ? null : this.coachHint(); if((/^(Nearly full:|Unit 1007 · Inspect)/.test(h?.text)) && this.$('desk')?.hidden===false && !this.$('rhythm')?.hidden)h=null; this.coachAct = h && h.act;
    if (!h) { if (!el.hidden) { el.hidden = true; this.root.classList.remove('has-coach'); } return; }
    if(h.kind==='ok' && !h.act) { el.hidden=true; this.root.classList.remove('has-coach'); return; }
    const key = h.text + '|' + h.kind + '|' + this.ownerStatus();
    if (key !== this.coachKey || el.hidden) { this.coachKey = key; el.className = 'coach ' + h.kind + (h.act ? ' act' : ''); this.$('coachT').textContent = this.coachLabel(h.text); el.title = h.text; el.setAttribute('aria-label', h.text); this.$('coachO').textContent = this.ownerStatus(); }
    if (el.hidden) { el.hidden = false; this.root.classList.add('has-coach'); }
  }
  issueBtn(label, tool) { return `<button class="btn sm" data-a="goTool" data-v="${tool}">${label}</button>`; }
  runCoach() {
    const a = this.coachAct; if (!a) return; this.sfx('click');
    if (a.project) { this.viewProject(a.project); return; }
    if (a.tab) { if (a.cat) this.cat = a.cat; this.select(null); this.setTab(a.tab); if (a.section) this.jumpSection(a.section); return; }
    const sel = a.sel ?? a.dirt;
    const o = typeof sel === 'number' ? this.sim.s.objects[sel] : sel?.kind === 'cart' ? this.sim.s.carts.find((c) => c.id === sel.id) : sel;
    const f = o?.f || 0;
    if(o&&this.rend.view!==f&&(f===0||this.sim.objs('shell').some(x=>x.floors>f)))this.setView(f);
    this.select(sel);
  }
  computePins() {
    const sim = this.sim, s = sim.s, pins = [], seen = new Set();
    const add = (k, o, extra = {}) => { const key = k + ':' + (extra.key || o.id); if (seen.has(key)) return; seen.add(key); pins.push({ k, key, x: o.x + (o.w || 1) / 2, y: o.y + (o.h || 1) / 2, f: o.f || 0, id: o.id, ...extra }); };
    for (const t of s.tasks) {
      const o = t.obj != null && s.objects[t.obj];
      const who = t.assigned ? 1 : 0;
      if (t.type === 'repair' || t.type === 'pm') { if (o) add('repair', o, { who }); }
      else if (t.type === 'makeready') { if (o) add('makeready', o, { who }); }
      else if (t.type === 'cleanroom') { if (o) add('clean', o, { who }); }
      else if (t.type === 'clean') add('clean', { x: t.x, y: t.y, f: t.f || 0, id: 'd' + t.id }, { who, dirt: 1, key: 'c' + t.id });
      else if (t.type === 'carts') { const c = s.carts.find((q) => q.id === t.cart); if (c) add('cart', { x: Math.floor(c.x), y: Math.floor(c.y), f: c.f || 0, id: c.id }, { who, cart: 1 }); }
    }
    for (const o of Object.values(s.objects)) {
      if (o.type === 'unit') {
        if (o.blocked && o.accessHold == null) add('blocked', o); // held for a freight handover test: no fault pin
        else if (o.cstate === 'ready') add('ready', o);
        else if (o.lease && s.leases[o.lease] && s.leases[o.lease].status === 'auction') add('auction', o);
        else if (o.overlock) add('lock', o);
        else if (o.lease && s.leases[o.lease] && s.leases[o.lease].status !== 'current') add('late', o);
      }
      if (o.unpowered) add('power', o);
    }
    const r=sim.returnReceipt;
    if(r && s.objects[r.unit]?.lease===r.lease && s.t-r.at<1440 && !this.title && !this.modalOpen() &&
        !this.toasts?.length && !s.convos.length && hubSettings().offers && !this.$('feed')?.querySelector?.('.inbox-chip')) {
      sim.returnReceipt=null;
      this.reunion={sim,r,end:performance.now()+2500};
      this.toast(r.text,'good');
    }
    const pulse=this.reunion;
    if(pulse?.sim===sim && performance.now()<pulse.end && s.objects[pulse.r.unit]?.lease===pulse.r.lease)
      add('reunion',s.objects[pulse.r.unit],{key:pulse.r.id});
    this.pinList = pins.slice(0, 40);
  }
  // PX-02A: roof height of a pin's object (in EXT view a unit under a building roof uses that roof).
  pinBase(p) {
    if (p.cart || p.dirt) return 0.3;
    const sim = this.sim, s = sim.s, o = s.objects[p.id]; if (!o) return 1.25;
    if (this.rend.view === 'ext' && (o.f || 0) === 0 && o.type !== 'shell' && sim.inb(o.x, o.y)) { const sh = s.objects[sim.D.shellAt[sim.idx(o.x, o.y)]]; if (sh) return this.objTop(sh); }
    return this.objTop(o) || 1.25;
  }
  updatePins() {
    const root = this.$('pins'); if (!root) return;
    const R = this.rend, list = this.title ? [] : (this.pinList || []); const pool = (this.pinPool ||= new Map()); const live = new Set();
    const placed = [];
    const viewOk = (f) => R.view === 'ext' || f === R.view;
    for (const p of list) {
      if (!viewOk(p.f)) continue;
      // PX-02A: the pin tip rests just above its own object's roof, not at one fixed height, so it covers its own object rather than a neighbour.
      const ph = p.f * 1.9 + this.pinBase(p) + 0.35, pr = R.project(p.x, p.y, ph); if (!pr.vis || pr.x < -20 || pr.y < -20 || pr.x > innerWidth + 20 || pr.y > innerHeight + 20) continue;
      const pick = p.cart ? { kind: 'cart', id: p.id } : p.dirt ? { kind: 'dirt', f: p.f, x: p.x - 0.5, y: p.y - 0.5 } : p.id;
      // cluster: pins whose screen positions overlap fold into the first one as a count badge
      const cl = placed.find((q) => q.pin && Math.abs(q.x + 17 - pr.x) < 28 && Math.abs(q.y + 40 - pr.y) < 30);
      if (cl) { cl.n++; cl.members.push(pick); cl.pts.push([p.x, p.y, ph]); continue; }
      let el = pool.get(p.key);
      if (!el) { el = document.createElement('button'); el.className = 'pin'; el.dataset.a = 'pin'; pool.set(p.key, el); root.appendChild(el); }
      const sig = p.k + p.who; if (el.dataset.sig !== sig) { el.dataset.sig = sig; el.className = 'pin ' + p.k; el.innerHTML = PIN[p.k] + (p.who ? `<span class="who">${PIN.person}</span>` : ''); el.setAttribute('aria-label', { repair: 'Needs repair', makeready: 'Needs preparation', clean: 'Needs cleaning', late: 'Rent past due', lock: 'Locked for unpaid rent', auction: 'Scheduled for auction', blocked: 'No customer access', power: 'No power', cart: 'Stranded cart', ready: 'Opening automatically' }[p.k]); }
      el.dataset.k = p.cart ? 'cart' : p.dirt ? 'dirt' : 'obj'; el.dataset.id = p.cart ? p.id : p.id; if (p.dirt) { el.dataset.f = p.f; el.dataset.x = p.x - 0.5; el.dataset.y = p.y - 0.5; }
      el.style.transform = `translate(${Math.round(pr.x - 17)}px, ${Math.round(pr.y - 40)}px)`; live.add(p.key); placed.push({ x: pr.x - 17, y: pr.y - 40, w: 34, h: 40, pin: true, n: 1, el, members: [pick], pts: [[p.x, p.y, ph]] });
    }
    for (const q of placed) { q.el.pinMembers = q.members; q.el.pinPts = q.pts; let c = q.el.querySelector('.cnt'); if (q.n > 1) { if (!c) { c = document.createElement('span'); c.className = 'cnt'; q.el.appendChild(c); } c.textContent = q.n; q.el.dataset.n = q.n; } else if (c) { c.remove(); delete q.el.dataset.n; } }
    for (const [k, el] of pool) if (!live.has(k)) { el.remove(); pool.delete(k); }
    if (!this.title && this.sim.s.secure && R.overlay === 'access') {
      if (this.accessNoticeSim !== this.sim || this.accessNoticeVersion !== this.sim.s.structV) {
        this.accessNoticeSim = this.sim; this.accessNoticeVersion = this.sim.s.structV;
        this.accessNotices = this.sim.accessNotices();
      }
      const accessPins = this.foPins ||= new Map(), seen = new Set();
      for (const issue of this.accessNotices.slice(0,40)) {
        const p = R.project(issue.x+.5,issue.y+.5,1.7);
        if (!p.vis || p.x<0 || p.y<0 || p.x>innerWidth || p.y>innerHeight) continue;
        let pin = accessPins.get(issue.key);
        if (!pin) {
          pin = document.createElement('button');
          pin.className='pin fo-access-pin'; pin.dataset.a='secureStatus'; pin.textContent='!';
          root.appendChild(pin); accessPins.set(issue.key,pin);
        }
        pin.dataset.note=issue.text; pin.setAttribute('aria-label',issue.text);
        pin.style.transform=`translate(${Math.round(p.x-17)}px,${Math.round(p.y-34)}px)`;
        seen.add(issue.key);
      }
      for (const [key,pin] of accessPins) if (!seen.has(key)) { pin.remove(); accessPins.delete(key); }
    } else if (this.foPins) {
      for (const pin of this.foPins.values()) pin.remove();
      this.foPins.clear();
    }
    this.updateLabels(placed);
  }
  updateLabels(placed) {
    const root = this.$('pins'), R = this.rend, s = this.sim.s;
    const pool = (this.lblPool ||= []); let n = 0;
    const px = (R.canvas.clientHeight || 800) / (R.frustum / R.zoom); // screen px per world unit
    const show = !this.title && px >= 24 && !this.tool;
    if (show) {
      for (const o of Object.values(s.objects).sort((a,b)=>Number(b.id===this.sel)-Number(a.id===this.sel))) {
        if (o.type !== 'unit' || o.cstate === 'construction' || n >= 90) continue;
        const f = o.f || 0; if (!(R.view === 'ext' ? (o.access === 'drive' && f === 0) : R.view === f)) continue;
        const w0 = o.w || 1, h0 = o.h || 1, dr = o.dir || [0, 0]; const cx = o.x + w0 / 2 + dr[0] * (w0 / 2 + 0.15), cy = o.y + h0 / 2 + dr[1] * (h0 / 2 + 0.15);
        const pr = R.project(cx, cy, f * 1.9 + 0.95); if (!pr.vis || pr.x < 0 || pr.y < 0 || pr.x > innerWidth || pr.y > innerHeight) continue;
        // Align exterior number plates to the lane, keeping the door face clear.
        if (R.premium && R.view === 'ext' && px < 38 && o.access === 'drive') {
          const lane=R.project(cx+dr[0]*1.08,cy+dr[1]*1.08,0.88);
          if (lane.vis && lane.x>23 && lane.x<innerWidth-23) {
            pr.x=lane.x; pr.y=dr[0] && !R.rot ? pr.y : lane.y;
          }
          if (pr.y<178 && innerWidth<=410 && o.id!==this.sel) continue;
        }
        const status=unitStatus(o), cue=UNIT_STATUS[status]; const id=String(o.num ?? String(o.name || '').replace(/^Unit\s*/, '')); const selected=o.id===this.sel; const txt=selected || (status!=='occupied' && px>=38) ? `${id} · ${cue.label}` : status==='occupied' ? id : `${cue.mark} ${id}`; const w = 8 + txt.length * 7.5, r = { x: pr.x - w / 2, y: pr.y - 9, w, h: 18 };
        // At street scale let the shutters carry occupancy. Keep exceptions and selection.
        if (R.premium?.starterFront && R.view==='ext' && px<38 && !selected && status==='occupied' && o.access==='drive' && !this.overlay) continue;
        if (placed.some((q) => r.x < q.x + q.w + 2 && r.x + r.w + 2 > q.x && r.y < q.y + q.h + 1 && r.y + r.h + 1 > q.y)) continue;
        placed.push(r);
        let el = pool[n]; if (!el) { el = document.createElement('span'); el.className = 'ulbl'; pool.push(el); root.appendChild(el); }
        if (el.textContent !== txt) el.textContent = txt;
        el.setAttribute('aria-label', `Unit ${id}: ${cue.label}`); const st = status; if (el.dataset.st !== st) { el.dataset.st = st; el.className = 'ulbl ' + st; }
        el.style.transform = `translate(${Math.round(r.x)}px, ${Math.round(r.y)}px)`; el.hidden = false; n++;
      }
    }
    for (let k = n; k < pool.length; k++) if (!pool[k].hidden) pool[k].hidden = true;
  }

  // ------------------------------------------------------------ TITLE / MENU / SAVE
  guardNew(run) { // New game never silently replaces a game the player has (pre-merge fix 1)
    const g = this.g, meta = g.playing() ? g.saveMeta() : this.contSave && this.contSave.meta;
    if (!meta) return run();
    this.pendingNew = run; const keep = g.localsave.ok;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal confirm-new"><h2>Start a new game?</h2>
      <p>Your current game: <b>${esc(meta.name || 'Saved game')}</b> · Day ${+meta.day || 1} · ${money(+meta.cash || 0)}.</p>
      <p class="note">${keep ? 'It will be kept as your <b>previous game</b>. You can restore it from the title screen or the menu.' : 'This browser cannot store a second game, so the new game will replace it. Make a save code first if you want to keep it.'}</p>
      ${(() => { const P = this.importPlan(); return keep && P.displaced ? `<p class="note">The existing previous game (${this.metaLine(P.displaced)}) moves to <b>Older saved games</b>; it is not deleted.${dropText(P.dropped, this)}</p>` : ''; })()}
      <div class="row wrap" style="margin-top:10px"><button class="btn pri" data-a="replaceYes">Start new game</button>${keep ? '' : '<button class="btn" data-a="saveCode">Make a save code</button>'}<button class="btn" data-a="replaceNo">Cancel</button></div></div></div>`;
  }
  archiveLabel() { const n = this.g.savearchive ? this.g.savearchive.list().length : 0; return n ? `<button class="btn" data-a="archiveOpen">Older saved games <small>${n} kept</small></button>` : ''; }
  keptLabel() { const k = this.g.localsave && this.g.localsave.getKept(); if (!k) return ''; const m = k.meta || {}; return `${esc(m.name || 'Saved game')} · Day ${+m.day || 1} · ${money(+m.cash || 0)}`; }
  showTitle() {
    this.title = true;
    if (this.g.saveStartup) { this.$('modal').innerHTML = '<div class="title"><h1>Self Storage Tycoon</h1><p role="status">Checking saved progress…</p></div>'; return; }
    this.$('modal').innerHTML = `<div class="title">${I.logo.replace('<svg', '<svg class="logo"')}<h1>Self Storage Tycoon</h1><p>Build, operate and grow a self-storage property. Every unit, cart, door and customer is simulated.</p>
      <div class="choices">${this.contSave ? `<button class="btn go" data-a="continue">Continue <small>${esc(this.contSave.meta.name || 'Saved game')}${this.contSave.meta.mode ? ' · ' + esc(this.contSave.meta.mode) : ''} · Day ${+this.contSave.meta.day || 1} · ${money(+this.contSave.meta.cash || 0)} · ${this.ago(this.contSave.at * 1000)}</small></button>` : ''}${this.keptLabel() ? `<button class="btn" data-a="restoreKept">Restore previous game <small>${this.keptLabel()}</small></button>` : ''}${this.archiveLabel()}<button class="btn ${this.contSave ? '' : 'pri'}" data-a="new" data-v="maple-public">Maple Street <small>Tutorial · take over a small facility</small></button>
      <button class="btn" data-a="scenarios">Scenarios <small>${Object.keys(PLAYABLE_SCENARIOS).length} challenges · build, recover or compete</small></button>
      <button class="btn" data-a="sandboxSetup">Sandbox <small>Business or Free Build, on your terms</small></button>
      <button class="btn" data-a="designerHome">Scenario Designer <small>Build, test and save your own scenarios</small></button>
      <button class="btn" data-a="loadOpen">Load a save <small>Paste code or open file</small></button></div>
      <div class="title-live"><i></i>Live · Maple Street Storage, operating in real time</div><div class="title-build">Build ${esc(this.g.BUILD ? this.g.BUILD.name : 'dev')}</div></div>`;
  }
  ago(ms) { const d = Math.max(0, (Date.now() - ms) / 1000); return d < 60 ? 'saved just now' : d < 3600 ? `saved ${Math.round(d / 60)} min ago` : d < 86400 ? `saved ${Math.round(d / 3600)} h ago` : `saved ${Math.round(d / 86400)} d ago`; }
  renderSaveStatus() {
    const D = this.g.durable; if (!D || !this.root) return;
    const backup = this.backupSaved();
    const label = this.g.saveWriterError ? 'Save not confirmed' : D.status === 'pending' ? 'Saving progress' : D.status === 'saved' ? 'Progress saved' : backup ? 'Progress saved (browser backup storage)' : D.status === 'error' || D.status === 'unavailable' ? 'Save not confirmed' : 'Autosave ready';
    const menu = this.root.querySelector('[data-a=menu]');
    if (menu) { menu.dataset.saveState = backup ? 'backup' : D.status; menu.setAttribute('aria-label', 'Menu · ' + label); menu.title = label; }
    const note = this.root.querySelector('#autosaveNote'); if (note) note.textContent = this.autosaveNote();
    if (!this.g.playing()) return;
    if (this.g.saveWriterError) {
      if (this.saveError !== this.g.saveWriterError) { this.saveError = this.g.saveWriterError; this.toast(this.autosaveNote(), 'bad'); }
      return;
    }
    if (D.status === 'saved' && D.latest === this.g.saveNotice && this.saveToastRevision !== D.latest) { this.saveToastRevision = D.latest; this.toast('Progress saved', 'good'); }
    if (backup) { if (this.saveError !== 'backup:' + D.lastErr) { this.saveError = 'backup:' + D.lastErr; this.toast('Progress saved in browser backup storage. The main save store did not confirm, so keep a save code or file too.'); } return; }
    if ((D.status === 'error' || D.status === 'unavailable') && this.saveError !== D.lastErr) { this.saveError = D.lastErr; this.toast('Save not confirmed. Keep a save file or code before leaving.', 'bad'); }
  }
  // PX-02A: the main (IndexedDB) store failed but the latest autosave did reach this browser's localStorage, which
  // Continue reads. That is a saved game with a weaker guarantee, not an unconfirmed one. Both failing stays a failure.
  backupSaved() {
    const D = this.g.durable, L = this.g.localsave, S = this.g.localSaved;
    return !!(D && !this.g.saveWriterError && !this.g.exitJournal && (D.status === 'error' || D.status === 'unavailable') && S && S.ok && S.revision >= (D.latest || 0) && L && !L.lastErr);
  }
  autosaveNote() {
    if (this.g.saveWriterError) return this.g.saveWriterError + ' Export a save code or file to keep your progress.';
    const D = this.g.durable;
    if (D?.status === 'pending') return 'Saving progress… Wait for saving to finish before leaving.';
    if (this.backupSaved()) return `Progress saved in this browser's backup storage (${this.ago(this.g.localsave.lastAt).replace('saved ', 'last saved ')}); Continue uses it. The main save store did not confirm${D.lastErr ? ' (' + D.lastErr.replace(/\.$/, '') + ')' : ''}, so also export a code or file before clearing browser data or switching devices.`;
    if (D && (D.status === 'error' || D.status === 'unavailable')) return 'This browser could not confirm the latest save. Export a fresh-generation code or file before leaving. FS-01 never uses the legacy save server.';
    if (D?.status === 'saved') return 'Progress saved in this browser. Codes and files remain separate backups you can move between devices.';
    const L = this.g.localsave;
    if (L?.lastErr === 'storage full') return 'Latest autosave failed: browser storage is full. Export a save code or file now to keep your progress.';
    if (L && L.ok) return L.lastAt ? `Autosave is on in this browser (${this.ago(L.lastAt).replace('saved ', 'last saved ')}). It saves each in-game day and when you leave, and keeps the previous save as a backup.${L.lastErr ? ' Note: ' + L.lastErr + '.' : ''} Codes and files move a game between devices.` : 'Autosave is on in this browser. It saves each in-game day and when you leave, and keeps the previous save as a backup. Codes and files move a game between devices.';
    return 'Browser autosave is unavailable. Export a fresh-generation code or file before leaving. The legacy save server is disabled in FS-01.';
  }
  spendingHtml(spend, extraDaily = 0, label = 'after action') {
    const P = this.sim.financialPosition({ spend, extraDaily });
    return `<p class="note spending">Cash ${label}: <b>${money(P.cash)}</b> · bills owed ${money(P.committed)} · recommended reserve ${money(P.reserve)} · <b class="${P.available < 0 ? 'neg' : ''}">Available after bills &amp; recommended reserve: ${money(P.available)}</b>${extraDaily ? ' (includes added daily obligations once operating/employed)' : ''}.</p>`;
  }
  diagnosticHtml(obj = null) {
    const rows = this.sim.diagnostics().filter((d) => obj == null || d.obj === obj).slice(0, obj == null ? Infinity : 2);
    if (!rows.length) return '';
    // MI R2 §6.3: in the panel home each diagnostic links to the place that explains or fixes it.
    const link = (d) => { if (obj != null) return ''; const o = d.obj != null && this.sim.s.objects[d.obj]; if (o && d.section !== 'Overlays') return `<button class="btn sm" data-a="reviewObject" data-v="${o.id}">Inspect</button>`; return d.tab && d.section ? `<button class="btn sm" data-a="officeSection" data-v="${esc(d.tab)}" data-section="${esc(d.section)}">${esc({ Overlays: 'Review power', Staff: 'Review staffing', Carts: 'Review carts', 'Growth Readiness': 'Review readiness', 'Work queue': 'Review work queue' }[d.section] || 'Review')}</button>` : ''; };
    return `<h3>What needs attention</h3><p class="note">Current conditions now. Shopper losses: rolling 30-day window · ${periodText(rollingShopperPeriod(this.sim.day))}, today so far. Availability counts separate standard and climate requests; saved monthly size advice combines them and lists climate losses separately.</p><div class="list">${rows.map((d) => `<div class="item"><div class="grow"><b>${esc(d.cause)}</b><small>${esc(d.effect)} → ${esc(d.consequence)}</small><small><b>Action:</b> ${esc(d.action)}</small></div>${link(d)}</div>`).join('')}</div>`;
  }
  customerAccountsHtml() {
    const s = this.sim.s, accounts = Object.values(s.customerAccounts || {});
    if (!accounts.length) return '';
    accounts.sort((a,b) => (b.events?.at(-1)?.day ?? 0) - (a.events?.at(-1)?.day ?? 0) || (b.leaseIds?.length || 0) - (a.leaseIds?.length || 0) || String(a.id).localeCompare(String(b.id)));
    const shown = this.accountListAll ? accounts : accounts.slice(0, 8);
    const item = a => {
      const active = (a.leaseIds || []).map(id => s.leases[id]).filter(Boolean);
      const units = active.map(L => s.objects[L.unit]?.num ?? L.unit).join(', ');
      const events = (a.events || []).slice(-5).reverse();
      return `<details class="item customer-account"><summary><b>${esc(a.name)}</b> · ${active.length} active rental${active.length === 1 ? '' : 's'}</summary><p class="note">${active.length ? `Units: ${esc(units)}` : 'Former customer · account retained'}</p>${active.map(L=>`<p class="note">${esc(rentalSummary(s,L))}</p>`).join('')}${events.length ? `<ul>${events.map(e => `<li>Day ${e.day}: ${esc(e.note)}</li>`).join('')}</ul>` : '<p class="note">No recorded history before account tracking.</p>'}</details>`;
    };
    return `<h3>Customer relationships</h3><p class="note">${accounts.length} property-specific customer accounts. Each rental has separate billing and collections. Most recent history is factual, not a loyalty score.</p><div class="list">${shown.map(item).join('')}</div>${accounts.length > 8 ? `<button class="btn sm" data-a="accountList">${this.accountListAll ? 'Show recent customers' : `Show all ${accounts.length} customers`}</button>` : ''}`;
  }
  financialHtml() {
    const sim = this.sim, P = sim.financialPosition(), F = sim.scheduledOutlook();
    const sh = sim.s.shop && shopSummary(sim);
    return `<h3>Bills &amp; reserve</h3><div class="kv"><span>Bills owed, not yet paid</span><span>${money(P.committed)}</span><span>Next weekly settlement</span><span>Day ${sim.nextSettlementDay()} · 7:00 AM</span><span>Recommended cash cushion (reserve)</span><span>${money(P.reserve)}</span><span>Available after bills &amp; reserve</span><span class="${P.available < 0 ? 'neg' : ''}">${money(P.available)}</span><span>Cash after unpaid bills and debt</span><span>${money(P.netLiquid)}</span></div>
      <details class="explanation"><summary>How reserve is calculated</summary><p class="note">Reserve: $500 + 14 future financial days of predictable costs and scheduled loan payments. Bills already owed are separate. Cash after unpaid bills and debt subtracts those bills and any credit-line balance; it does not subtract the reserve.</p></details>
      <h3>Scheduled next 30 days</h3><div class="kv"><span>Current-tenant bills</span><span>${money(F.inflow)}</span><span>Weekly bills &amp; loan payments</span><span>${money(-F.outflow)}</span><span>Scheduled cash in minus out</span><span class="${F.net < 0 ? 'neg' : ''}">${money(F.net)}</span><span>Cash at end</span><span>${money(F.cashAfter)}</span><span>Bills still owed at end</span><span>${money(F.committedAfter)}</span><span>Unpaid rent owed to you</span><span>${money(F.atRisk)}</span></div>
      <details class="explanation"><summary>Forecast assumptions &amp; payment risk</summary><p class="note">${F.averageBill ? `If one average tenant misses a scheduled payment: ${money(F.downside)} scheduled cash in minus out, ${money(F.averageBill)} less cushion.` : 'No current-tenant bills scheduled; there is no payment cushion to model.'} Current leases only. New rentals, overdue collections and optional future spending excluded; existing staffing/assets held constant. Scheduled payments are not guaranteed collections.</p></details>` + (sh ? `<h3>Shop stock &amp; orders</h3><div class="kv"><span>Shop stock at cost (not counted as cash)</span><span>${fmtC(sh.invC)}</span><span>Shop orders committed, not yet received</span><span>${fmtC(sh.commitC)}</span></div><p class="note">Shop orders are paid on delivery. Commitments are not a bill and do not change cash after bills and debt.</p>` : '');
  }
  cashWindow(days) { return this.sim.cashWindow(days); }
  // MP-1: every removal for the selected object, rendered only inside the header More menu. Each button names the exact
  // object or fixture (with its host) and opens the existing paused review; nothing here changes state by itself.
  removalActions() {
    const sim=this.sim,o=typeof this.sel==='number'&&sim.s.objects[this.sel];
    const btn=(a,v,text,target,cls='btn')=>`<button class="${cls}" data-a="${a}" data-v="${v}">${text}<small class="more-target">${esc(target)}</small></button>`;
    if(o&&o.type==='gate')return `<div class="removal-actions">${btn('gateRemove',o.id,'Remove gate…',`Entrance gate #${o.id}`,'btn danger')}</div>`;
    if(o&&o.cstate!=='construction'){
      const name=sim.objName(o)||assetTypeName(o),fx=Object.values(sim.s.objects).filter(f=>f.mount?.host===o.id);
      const where=f=>o.type==='unit'?(f.type==='unitLight'?`Inside ${name}`:`${name} door front`):`On ${name}`;
      return `<div class="removal-actions">${btn('removeObject',o.id,`Remove ${esc(o.type==='unit'?'unit':assetTypeName(o).toLowerCase())}…`,name,'btn danger')}${fx.map(f=>btn('removeObject',f.id,`Remove ${esc(assetTypeName(f).toLowerCase())} #${f.id}…`,where(f))).join('')}${o.type==='corral'?idleCorralCarts(sim.s,o.id).map(c=>btn('removeCart',c.id,`Dispose of idle cart #${c.id}…`,`Parked at ${name}`)).join(''):''}${o.type==='door'&&o.keypad?btn('removeKeypad',o.id,'Remove keypad…',`Keypad on ${name}`):''}${o.type==='shell'&&o.floors>1?btn('removeFloor',o.id,`Remove top Floor ${o.floors}…`,`${name}, Floor ${o.floors} only`):''}</div>`;
    }
    if(this.sel?.kind==='cart')return `<div class="removal-actions">${btn('removeCart',this.sel.id,'Dispose of cart…',`Cart #${this.sel.id}`,'btn danger')}</div>`;
    return '';
  }
  showRemoval(target, notice='') {
    this.moreOpen=false;
    this.pauseForPopup('modal');
    const q=this.sim.placeableRemoval(target);
    this.removalReview={sim:this.sim,target:q.descriptor,stamp:q.stamp};
    this.rend.setPreview({items:q.items,status:q.classification==='blocked'?'invalid':'valid'});
    const allowed=q.classification!=='blocked'&&(this.sim.unlimited()||this.sim.s.cash>=q.cost);
    this.$('modal').innerHTML=`<div class="modal-bg"><div class="modal removal-review" role="alertdialog" aria-labelledby="remove-title"><h2 id="remove-title">Remove ${esc(q.name)}</h2><div class="remove-body">${notice?`<p class="note">${esc(notice)}</p>`:''}<p>Paused · exact highlighted target and listed dependents only.</p><div class="kv"><span>Removal charge</span><b>${money(q.cost)}</b><span>Cash after</span><b>${money(q.cashAfter)}</b><span>Salvage</span><b>$0</b></div>${q.prerequisites.length?`<div class="miss"><b>Can’t remove yet</b><ul>${q.prerequisites.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div>`:''}${q.charges.map(c=>`<p>${esc(c.label)} · ${money(c.cost)}</p>`).join('')}${q.prerequisites.length&&q.effects.length?'<p class="note">Once those are resolved, removal would:</p>':''}${q.effects.map(e=>`<p>${esc(e)}</p>`).join('')}${!this.sim.unlimited()&&this.sim.s.cash<q.cost?'<p class="note">Not enough cash. Cancel or obtain funds through existing gameplay.</p>':''}</div><div class="row wrap remove-buttons"><button class="btn" data-a="modalClose">Cancel</button><button class="btn danger" data-a="removeConfirm" ${allowed?'':'disabled'}>${q.mutation.closeProperty?'Close property and remove':'Confirm removal'} · ${money(q.cost)}</button></div></div></div>`;
  }
  confirmRemoval() {
    const r=this.removalReview;if(!r)return;
    if(r.sim!==this.sim){this.closeModal();this.toast('Property changed. Select the asset again.','bad');return;}
    const cart=r.target?.kind==='cart'&&this.sim.s.carts.find(c=>c.id===r.target.id),back=cart&&this.sim.s.objects[cart.corral??cart.home]?.id;
    const result=this.do({type:'remove',target:r.target,stamp:r.stamp});
    if(!result.ok){this.showRemoval(r.target,result.msg);return;}
    this.closeModal();this.select(back??null);this.rend.view=this.validView(this.rend.view);this.syncFloorUi();this.toast(result.msg,'good',true);
  }
  showGateRemoval(id, notice = '') {
    this.moreOpen = false;
    const o = this.sim.s.objects[id];
    if (!o || o.type !== 'gate') { this.closeModal(); this.toast('That gate no longer exists. Select a gate again.', 'bad'); return; }
    this.pauseForPopup('modal');
    const args = {tool:'demolish',targetId:id,a:{x:o.x,y:o.y},b:{x:o.x,y:o.y},f:o.f||0};
    const q = this.sim.plan(args), operation = q.operation;
    this.gateRemovalReview = {sim:this.sim,args:{...args,quoteStamp:operation?.stamp}};
    const blockers = operation?.prerequisites || q.reasons || [];
    const affordable = this.sim.unlimited() || this.sim.s.cash >= q.cost;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal"><div class="row"><h2 style="flex:1">Remove Gate #${id}</h2><button class="x" data-a="modalClose" aria-label="Cancel gate removal">${I.x}</button></div><p>Paused · review removal before confirming.</p>${notice?`<p class="note">${esc(notice)}</p>`:''}<div class="kv"><span>Removal charge</span><b>${money(q.cost)}</b><span>Cash after removal</span><b>${money(operation?.cashAfter ?? this.sim.s.cash-q.cost)}</b><span>Salvage refund</span><b>$0</b></div><p>Immediate removal.</p>${this.sim.s.sb?.unlimited && this.sim.s.cash<q.cost?`<p>Free Build funds cover ${money(q.cost-this.sim.s.cash)}.</p>`:''}<div class="list">${(operation?.effects||[]).map(t=>`<p>${esc(t)}</p>`).join('')}${blockers.map(t=>`<p class="note">${esc(t)}</p>`).join('')}${!affordable?'<p class="note">Not enough cash for removal.</p>':''}</div><div class="row wrap"><button class="btn" data-a="modalClose">Keep gate</button><button class="btn danger" data-a="gateRemoveConfirm" ${q.status==='invalid'||!affordable?'disabled':''}>Confirm removal · ${money(q.cost)}</button></div></div></div>`;
  }
  confirmGateRemoval() {
    const review = this.gateRemovalReview;
    if (!review) return;
    if (review.sim !== this.sim) { this.closeModal(); this.toast('Property changed. Select the gate again.', 'bad'); return; }
    const result = this.do({type:'build',...review.args});
    if (!result.ok) { this.showGateRemoval(review.args.targetId,result.msg || 'Review changed. Check the updated conditions.'); return; }
    this.gateRemovalReview = null;
    this.closeModal(); this.select(null); this.toast('Gate removed. Fence crossing closed; paving retained.', 'good');
  }
  showFinances() {
    const sim = this.sim, s = sim.s, rcv = sim.receivables();
    const W = [1, 7, 30].map((d) => [d, this.cashWindow(d)]);
    const cats = { rent: 'Rent collected', anc: 'Late fees & auctions', opex: 'Operating costs', payroll: 'Payroll', service: 'Vendors / service', marketing: 'Advertising', capex: 'Construction / capital', debt: 'Loan principal', interest: 'Interest', loan: 'Loan proceeds', inject: 'Added funds', subsidy: 'Sandbox funds', insurance: 'Insurance recoveries', retail: 'Retail sales', retailExp: 'Retail delivery fees', inventory: 'Inventory purchases', other: 'Other', property_sale: 'Gross property sale', property_sale_fee: 'Property selling expense', property_sale_transfer: 'Cash transferred from sold property', settle_opex: 'Weekly operating bills', settle_payroll: 'Weekly payroll', settle_interest: 'Weekly credit interest' };
    const w30 = W[2][1], grouped = w30.categories;
    const groupHtml = Object.entries(grouped).sort((a,b) => Math.abs(b[1]) - Math.abs(a[1])).map(([k,v]) => '<span>' + esc(cats[k] || k) + '</span><span class="' + (v < 0 ? 'neg' : '') + '">' + (v >= 0 ? '+' : '') + money(v) + '</span>').join('');
    const recent = s.ledger.slice(-16).reverse().map((x) => '<div class="item"><div class="grow"><b>' + esc(x.note || cats[x.cat] || 'Cash movement') + '</b><small>Day ' + dayOf(x.t) + ' · ' + fmtTime(x.t) + ' · ' + esc(x.info ? 'Information only · no cash moved' : cats[x.cat] || x.cat || 'Other') + '</small></div><b class="' + (x.amt < 0 ? 'neg' : '') + '">' + (x.info ? '— info' : (x.amt >= 0 ? '+' : '') + money(x.amt)) + '</b></div>').join('');
    this.$('modal').innerHTML = '<div class="modal-bg"><div class="modal"><div class="row"><h2 style="flex:1">Finances</h2><button class="x" data-a="modalClose" aria-label="Close">' + I.x + '</button></div>' +
      '<div class="stats"><div class="stat"><small>Cash now</small><b>' + money(s.cash) + '</b><div class="n">What is actually in the account.</div></div><div class="stat"><small>Owed to you</small><b>' + money(rcv.amt) + '</b><div class="n">' + rcv.n + ' account' + (rcv.n === 1 ? '' : 's') + ' behind; not cash until collected.</div></div></div>' + this.financialHtml() +
      '<h3>Actual cash movement</h3><div class="kv">' + W.map(([d,w]) => '<span>' + d + ' calendar day' + (d === 1 ? '' : 's') + (w.complete ? '' : ' (partial history)') + '</span><span class="' + (w.net < 0 ? 'neg' : '') + '">' + (w.net >= 0 ? '+' : '') + money(w.net) + ' · in ' + money(w.incoming) + ' / out ' + money(w.outgoing) + '</span>').join('') + '</div>' +
      '<p class="note">Rent arrives monthly. Routine expenses build up at 7:00 AM and are paid weekly. Construction, vendors and advertising spend cash immediately.</p>' +
      '<h3>Where 30 calendar days of cash went</h3><div class="kv">' + (groupHtml || '<span>No transactions yet</span><span></span>') + '</div>' +
      '<details class="finance-details"><summary>Recent transactions</summary><div class="list">' + (recent || '<p class="note">No cash movement recorded yet.</p>') + '</div></details>' +
      '<div class="row" style="margin-top:10px"><button class="btn" data-a="tabFromModal" data-v="business">Open full Business statement</button></div></div></div>';
  }
  // GP-07: the HUD keeps "Day N" (deadlines use it) and adds the calendar date and current weather.
  renderDate(d) {
    const sim = this.sim, c = sim.calendar(d), kind = sim.weatherNow(), W = sim.weatherToday(d), X = WEATHER[kind];
    this.hWx = kind;
    this.$('date').textContent = `Day ${d} · ${c.label}`; const icon=this.$('wxicon');
    icon.textContent=kind==='fog'?'≋':kind==='clear'&&(sim.hour<6||sim.hour>=19)?'☾':X.icon;
    icon.setAttribute('aria-label',X.label);
    this.$('date').title = `Day ${d} · ${DOW[(d - 1) % 7]} · ${c.long} · ${c.seasonLabel} · ${X.label}, ${W.lo}–${W.hi}°F`;
    this.$('date').dataset.season = c.season; this.$('date').dataset.weather = kind;
  }
  weatherSummary(W) {
    const parts = []; let last = null;
    for (const [h, k] of W.segs) { if (k === last) continue; last = k; parts.push(h ? `${WEATHER[k].label.toLowerCase()} from ${fmtTime(h * 60)}` : WEATHER[k].label); }
    return parts.join(', then ');
  }
  seasonHtml() {
    const sim = this.sim, s = sim.s, day = sim.day, c = sim.calendar(day), reg = REGIONS[sim.region()], F = sim.forecast(5, day);
    const shaped = sim.seasonShaped(), waves = activeWaves(day), next = nextWave(day);
    const C = s.wxCarry && s.wxCarry.day === day ? s.wxCarry : null;
    const today = !shaped || !C ? '' : C.stormToday ? 'Walk-ins wait for a break' : '';
    const fc = F.map((W, i) => { const chance = i && W.chance >= 15 ? `${W.chance}% chance of ${WEATHER[W.ifWet].label.toLowerCase()}` : '';
      return `<div class="wx-day" data-wx="${W.kind}" role="listitem"><small>${i ? (i === 1 ? 'Tomorrow' : DOW[(W.day - 1) % 7]) : 'Today'}</small><b aria-hidden="true">${WEATHER[W.kind].icon}</b><span>${W.hi}° / ${W.lo}°</span><small>${esc(chance || WEATHER[W.kind].label)}${!i && today ? '<br>' + today : ''}</small></div>`; }).join('');
    const pct = (v) => (v >= 1 ? '+' : '−') + Math.round(Math.abs(v - 1) * 100) + '%';
    const mix = shaped ? ['5x5', '5x10', '10x10', '10x20'].map((sz) => { const v = sizeMix(sz, day) * sim.season(day); return `<span>${sz.replace('x', '×')} shoppers</span><span class="${v >= 1.05 ? 'up' : v <= 0.95 ? 'down' : ''}">${Math.abs(v - 1) < 0.05 ? 'About average' : pct(v) + ' vs. average'}</span>`; }).join('') : '';
    const wavesTxt = waves.length ? waves.map((w) => `<b>${esc(w.label)}</b> · ${esc(w.who)}`).join('<br>') : 'No seasonal wave right now.';
    const nextTxt = next ? `<br><small>Next: ${esc(next.label)} in ${next.in} day${next.in === 1 ? '' : 's'} (${esc(Object.keys(next.sizes).map((z) => z.replace('x', '×')).join(', '))} units).</small>` : '';
    return `<section class="season-panel" data-season="${c.season}"><h3>${SEASONS[c.season].icon} ${esc(c.seasonLabel)} · ${esc(c.long)}</h3>
      <p class="note">${esc(reg.name)}: ${esc(reg.note)} Today: ${esc(this.weatherSummary(F[0]))}.</p>
      <div class="wx-row" role="list" aria-label="Five-day forecast">${fc}</div>
      ${shaped ? `<p class="note">${wavesTxt}${nextTxt}</p><div class="kv">${mix}</div><details class="explanation"><summary>How seasons and weather affect customers</summary><p class="note">Each size keeps its usual yearly number of shoppers, but waves move them through the year: students want small units in late spring and late summer, families want large units in summer, and the holidays bring small-unit storage. Weather does not change how many shoppers or tenants come: a walk-in who planned to arrive in a storm waits until it clears, so plan pricing, staffing and openings around the waves rather than single days.</p></details>` : '<p class="note">Seasonal customer waves begin once your business is open to the full market.</p>'}</section>`;
  }
  calendarEvents() {
    const s = this.sim.s, now = s.t, day = dayOf(now), E = [];
    const add = (t, label, detail, kind='') => { if (Number.isFinite(t) && t >= now - 1) E.push({ t, label, detail, kind }); };
    if (s.scenario && s.scenario.status === 'active' && Number.isFinite(s.scenario.deadline)) add((s.scenario.deadline - 1) * 1440 + 7 * 60, 'Final scenario goal checkpoint', s.scenario.name || 'Scenario');
    const bills = new Map();
    for (const L of Object.values(s.leases)) {
      if (L.nextBill >= day && L.status === 'current') { const x = bills.get(L.nextBill) || { n:0, amt:0 }; x.n++; x.amt += scheduledLeaseBillAmount(L, L.nextBill); bills.set(L.nextBill, x); }
      if (L.planDue) add((L.planDue - 1) * 1440 + 7 * 60, 'Payment plan due', (s.objects[L.unit] || {}).name || 'Tenant account');
      if (L.noticeUntil) add((L.noticeUntil - 1) * 1440 + 7 * 60, 'Lien notice period ends', (s.objects[L.unit] || {}).name || 'Tenant account');
      if (L.auctionDay) add((L.auctionDay - 1) * 1440 + 10 * 60, 'Lien auction', (s.objects[L.unit] || {}).name || 'Scheduled unit', 'important');
    }
    for (const [d,x] of bills) add((d - 1) * 1440 + 7 * 60, 'Tenant billing day', x.n + ' tenant' + (x.n===1?'':'s') + ' · ' + money(x.amt) + ' current-tenant bills; collection not guaranteed');
    add(financialTime(this.sim.nextSettlementDay()), 'Weekly expense settlement', money(this.sim.committedBills()) + ' accrued so far; more accrues before settlement');
    for (const d of s.debt || []) if (d.next) add((d.next - 1) * 1440 + 7 * 60, 'Term-loan payment', money(d.pmt) + ' scheduled');
    for (const o of s.orders.filter((x) => x.st === 'construction')) if (!o.waiting) add(now + Math.max(1, Math.ceil((1 - (o.prog || 0)) * o.dur)), 'Estimated construction finish', o.label || 'Construction');
    for (const cp of (s.mkt && s.mkt.comp || [])) if (cp.opens >= day) add((cp.opens - 1) * 1440 + 8 * 60, 'Competitor opens', cp.name);
    if (this.sim.seasonShaped()) { const w = nextWave(day); if (w) add((day + w.in - 1) * 1440 + 8 * 60, w.label + ' begins', `${w.who}: more ${Object.keys(w.sizes).map((z) => z.replace('x', '×')).join(', ')} shoppers`); }
    { const T = this.sim.forecast(2, day)[1]; if (T && T.chance >= 40 && (T.ifWet === 'storm' || T.ifWet === 'snow')) add((T.day - 1) * 1440 + 7 * 60, `Forecast: ${T.chance}% chance of ${WEATHER[T.ifWet].label.toLowerCase()}`, 'A wet day keeps walk-in shoppers and visits away; many return on the next fair day', 'important'); }
    return E.sort((a,b) => a.t - b.t).slice(0, 40);
  }
  showCalendar() {
    const E = this.calendarEvents(), now = this.sim.s.t;
    const rows = E.map((e) => { const d=dayOf(e.t), same=d===dayOf(now); return '<div class="item"><div class="grow"><b>' + esc(e.label) + '</b><small>' + esc(e.detail || '') + '</small></div><span class="pill ' + (e.kind==='important'?'r':same?'a':'b') + '">Day ' + d + '<br>' + fmtTime(e.t) + '</span></div>'; }).join('');
    this.$('modal').innerHTML = '<div class="modal-bg"><div class="modal"><div class="row"><h2 style="flex:1">Calendar</h2><button class="x" data-a="modalClose" aria-label="Close">' + I.x + '</button></div>' +
      '<p class="note">Day ' + dayOf(now) + ' · ' + fmtTime(now) + '</p>' + this.seasonHtml() + '<h3>Scheduled</h3><details class="explanation"><summary>How scheduled dates work</summary><p class="note">Dates below come from current leases, collections, loans, construction, competitors and scenario state; estimated construction dates can move if prerequisites block work.</p></details>' +
      '<div class="list">' + (rows || '<p class="note">No important scheduled dates yet.</p>') + '</div></div></div>';
  }
  // Finished eligible units open automatically; this method retains a non-actionable status for existing callers.
  buildingCommissionHtml(sh) {
    const ready = this.sim.objs('unit').filter((u) => u.cstate === 'ready' && this.sim.D.shellAt[this.sim.idx(u.x, u.y)] === sh.id).length;
    return ready ? `<p class="note">${ready} finished unit${ready === 1 ? '' : 's'} will open automatically when time advances.</p>` : '';
  }
  // Live floor state per building: completed (handed over) floors, and any vertical order in progress.
  floorState(sh) {
    const ord = this.sim.s.orders.find((o) => o.st === 'construction' && o.vertical && o.vertical.shell === sh.id), V = ord && ord.vertical;
    if (!V) return { done: sh.floors, ord: null };
    const stage = V.stages[V.phase], names = { reinforce: 'reinforcement', structure: 'structure', fitout: 'fit-out', shaft: 'freight extension', test: 'service test' };
    // The structure stage raises the shell's height before handover; that floor is not complete or rentable yet.
    return { done: Math.min(sh.floors, V.f), ord, f: V.f, pct: Math.floor((ord.prog || 0) * 100), stage: ord.waiting ? 'waiting for the elevator to clear' : names[stage && stage.kind] || 'handover', viewable: sh.floors > V.f };
  }
  floorsHtml() {
    const shells = this.sim.objs('shell'), units = this.sim.objs('unit'), view = this.rend.view;
    const pick = (o, f, detail, pending = false) => {
      const selected = view === f && (this.floorBuilding === o.id || (!this.floorBuilding && shells.length === 1));
      return `<button class="btn floor-choice${selected ? ' selected' : ''}${pending ? ' inprog' : ''}" data-a="floorPick" data-building="${o.id}" data-v="${f}" aria-pressed="${selected}"><b>Floor ${f + 1}${selected ? ' · Viewing' : ''}</b><small>${detail}</small></button>`;
    };
    return `<div class="modal-bg"><div class="modal floors"><div class="row"><h2 style="flex:1">View a floor</h2><button class="x" data-a="modalClose" data-qa="floors-close" aria-label="Close floor chooser">${I.x}</button></div><p class="note">Inspect the selected floor. Lower buildings remain visible as roofed context. Choose Exterior to see the whole property.</p><button class="btn floor-choice${view === 'ext' ? ' selected' : ''}" data-a="floorPick" data-v="ext" aria-pressed="${view === 'ext'}"><b>Exterior${view === 'ext' ? ' · Viewing' : ''}</b><small>Whole property · roofs and yard</small></button>${shells.map((o, index) => {
      const F = this.floorState(o);
      const choices = Array.from({length:F.done}, (_, f) => {
        const count = units.filter(u => u.access === 'interior' && (u.f || 0) === f && u.x >= o.x && u.x < o.x + o.w && u.y >= o.y && u.y < o.y + o.h).length;
        return pick(o, f, count ? `${count} unit${count === 1 ? '' : 's'}` : 'Structure built · No units fitted out');
      }).join('');
      const progress = F.ord ? `Under construction · ${F.pct}% · ${F.stage}` : '';
      return `<section class="floor-building"><b>Building ${index + 1}</b><small class="note">${o.w} × ${o.h} · ${F.done} completed floor${F.done === 1 ? '' : 's'}</small>${choices}${F.ord ? (F.viewable ? pick(o, F.f, progress, true) : `<p class="note" role="status">Floor ${F.f + 1} · ${progress}</p>`) : o.floors === 1 ? '<p class="note">Floor 2 not built yet</p>' : ''}<details class="floor-growth"><summary>Expand this building</summary>${o.floors >= 5 && !F.ord ? '<p class="note">Five floors complete.</p>' : F.ord ? '<p class="note">Plan the next floor after this floor is handed over.</p>' : `<button class="btn" data-a="verticalReview" data-v="${o.id}">Plan next floor</button>`}</details></section>`;
    }).join('') || '<p>No interior building yet. Choose a one- to five-floor shell.</p>'}</div></div>`;
  }
  showFloors() {
    this.pauseForPopup('modal'); this.floorsOpen = true;
    this.floorsKey = null; this.refreshFloors();
  }
  refreshFloors() { // live while open: progress and stage changes appear without reload
    if (!this.floorsOpen) return; const m = this.$('modal');
    if (this.floorsKey && !(m.querySelector && m.querySelector('.modal.floors'))) { this.floorsOpen = false; return; } // replaced by another dialog
    const h = this.floorsHtml(); if (h === this.floorsKey) return; this.floorsKey = h; m.innerHTML = h;
  }
  // Act IV Beat 15: read-only financing review of the unbuilt upper-floor route (D3 Option 2, P1 inspection-only). Opening it
  // counts as the inspection; it offers no build, draw or loan, only Continue without borrowing and Close.
  showFinancingReview() {
    const sim = this.sim, t = sim.s.tut, b = curBeat(sim); if (!t?.on || b?.id !== 'financing') return;
    if (!t.flags.finSeen) this.do({ type: 'tutFlag', flag: 'finSeen' });
    this.pauseForPopup('modal');
    const R = financingReview(sim), kv = (a, v, cls = '') => `<span>${a}</span><b class="${cls}">${v}</b>`, pct = (v) => (v * 100).toFixed(1).replace(/\.0$/, '') + '%';
    const st = stepState(sim, this), header = `${beatHeader(tutBeatIndex(sim.s))} · Step ${Math.min(st.cur + 1, b.steps.length)} of ${b.steps.length}`;
    let body = '';
    if (!R.ok) body = `<p class="vr-verdict unsupported">${esc(R.reason)}</p><p class="note">There is no upper-floor route to price right now, so there is nothing to finance. Continue without borrowing.</p>`;
    else {
      const q = R.q, labels = { aisle: 'Drive aisle to the new building', shell2: 'Two-floor building shell', hall: 'F1 hallway', doorWide: 'Wide entrance door', loading: 'Loading zone', hall2: 'F2 hallway', elevator: 'Freight elevator', light: 'F1 hallway light', light2: 'F2 hallway light', units: 'Upstairs units' };
      const mix = Object.entries(q.units.reduce((m, u) => { const k = `${u.size}${u.env === 'climate' ? ' climate' : ''}`; m[k] = (m[k] || 0) + 1; return m; }, {})).map(([k, n]) => `${n} × ${k}`).join(', ');
      body += `<h3>The project</h3><p class="note">A second building with an upstairs floor at the suggested plot on Maple’s open land, priced at today’s costs. Nothing is ordered or charged.</p><div class="kv" data-qa="fin-rows">${q.rows.map((r) => kv(esc(labels[r.step] || r.label), money(r.cost))).join('')}${kv('<b>Total</b>', money(q.total))}</div>`;
      body += `<p class="note">Adds ${mix || 'no units'} upstairs and about ${money(q.dailyCost, true)} a day in running costs. Their new-tenant rents total ${money(q.askRoll)} a month only if every one rents.</p>`;
      body += `<h3>Maple’s money</h3><div class="kv" data-qa="fin-money">${kv('Cash now', money(R.now.cash))}${kv('Bills owed, not yet paid', money(R.now.committed))}${kv('Recommended cash cushion (reserve)', money(R.now.reserve))}${kv('Available now', money(R.now.available))}${kv('Available after this project', money(R.after.available), R.after.available < 0 ? 'neg' : '')}</div>`;
      body += `<p class="note" data-qa="fin-gap">${R.gap ? `Building it from cash would leave Maple ${money(R.gap)} short of its reserve.` : 'Maple could pay for it from cash and keep its reserve.'}</p>`;
      body += `<h3>Demand</h3><p class="note" data-qa="fin-demand">${esc(R.demand.text)}</p><p class="note">This is observed evidence, not a forecast. Nothing here shows the new units would rent, or how soon.</p>`;
      const C = R.credit, L = R.loan;
      const creditTxt = C.needed === 0 ? 'Not needed: cash already covers this with the reserve.' : C.needed == null ? `It cannot cover this. The line has ${money(C.room)} of ${money(C.limit)} unused, short of what the project needs.` : `A ${money(C.needed)} draw would cover it, adding about ${money(C.projection.dailyInterest, true)} a day in interest and ${money(C.projection.debt)} of debt.`;
      const loanTxt = !L.amount ? 'Not needed for this project.' : !L.approved ? `A ${money(L.amount)} loan is more than the bank would approve at this monthly lease rent (${money(L.limit)}).` : `${money(L.amount)} over ${L.months} months at ${pct(L.rate)}: ${money(L.pmt, true)} a month, ${L.share != null ? pct(L.share) + ' of the ' + money(R.roll) + ' monthly lease rent' : ''}, ${money(L.totalPaid)} repaid in total (${money(L.interest)} interest).${L.after ? ` After borrowing and building, available would be ${money(L.after.available)}.` : ''}`;
      const sv = R.saving;
      body += `<h3>Ways to pay</h3><div class="list fin-ways">
        <div class="item" data-qa="fin-credit"><div class="grow"><b>Credit line</b><small>For short gaps in cash, not long projects. ${esc(creditTxt)}</small></div></div>
        <div class="item" data-qa="fin-loan"><div class="grow"><b>Term loan (quote only)</b><small>Long-term capital, repaid every month whether or not the units rent. ${esc(loanTxt)}${L.lockedHere ? ' Term loans open after the tutorial; nothing can be borrowed here.' : ''}</small></div></div>
        <div class="item" data-qa="fin-saving"><div class="grow"><b>Save up</b><small>Today’s schedule for the next 30 days: ${money(sv.inflow)} of current-tenant rent in, ${money(sv.outflow)} of bills and payments out, ${sv.net >= 0 ? '+' : ''}${money(sv.net)} net. This is a schedule, not a promise.</small></div></div>
        <div class="item" data-qa="fin-decline"><div class="grow"><b>Decline for now</b><small>Nothing is charged and nothing is owed. You can build up later, when the money and the demand support it.</small></div></div>
      </div>`;
    }
    const G = `<div class="vr-coach" data-qa="fin-coach" role="status"><small>${esc(header)}</small><b>Financing being available does not make a project worth doing</b><span>Compare the cost, the money, the demand and the payments. Borrowing is not required, and declining has no penalty.</span></div>`;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal vreview freview" role="dialog" aria-modal="true" aria-labelledby="fin-title"><div class="row"><h2 id="fin-title" style="flex:1">Upper-floor project · financing review<small class="vr-paused">Paused while you review · nothing is ordered, charged or borrowed</small></h2><button class="x" data-a="modalClose" aria-label="Close review" title="Close review">${I.x}</button></div>${G}<div class="vr-body">${body}</div><div class="row wrap vr-acts"><button class="btn pri vr-guide" data-a="finDecline" data-qa="fin-decline-btn">Continue without borrowing</button><button class="btn" data-a="modalClose" data-qa="fin-close">Close review</button></div></div></div>`;
  }
  showVertical(id, options={fitout:true,stairs:false}) {
    if(!this.verticalReview)this.verticalPreviousView=this.rend.view;
    // Optional stairs stay optional: with no stairwell in this building the option is disabled (and reverted if it was
    // requested), so it can never replace a valid package or change its price.
    const stairsHere=this.sim.objs('stairs').some(o=>o.cstate==='operating'&&this.sim.D.shellAt[this.sim.idx(o.x,o.y)]===id), stairsReverted=!!options.stairs&&!stairsHere;
    this.verticalReview={shell:id,fitout:options.fitout!==false,stairs:!!options.stairs&&stairsHere};const R=this.sim.verticalPlan(id,this.verticalReview);this.verticalQuote=R.ok?R:null;this.verticalPreviewing=false;this.popupBlocks?.delete('vpreview');this.rend.setPreview(null);this.pauseForPopup('modal');this.renderActionBar();
    const sh=this.sim.s.objects[id], designing=this.g.designer?.mode==='build';
    if(R.ok){this.rend.setView(R.f);this.rend.setPreview({...R,status:'valid',proposed:true,units:R.unitCreates,items:[{x:sh.x,y:sh.y,f:R.f,ok:true},...R.tiles.map(t=>({x:t.i%this.sim.s.W,y:Math.floor(t.i/this.sim.s.W),f:t.f,ok:true}))],creates:[{type:'shell',x:sh.x,y:sh.y,w:sh.w,h:sh.h,f:R.f},...R.creates]});}
    this.syncFloorUi();
    const inv=R.ok?this.sim.investment({...R,status:'valid',missing:[],warn:[]},{completePackage:true,leaseUpMonths:2}):null;
    const row=r=>`<div class="kv"><span>${esc(r.label)}</span><b>${money(r.cost)}</b></div>`;
    const isReq=r=>/^(Structural reinforcement|F\d structure|Required freight)/.test(r.label), isOpt=r=>/^Optional/.test(r.label);
    const G=verticalReviewGuide(this.sim,this); // Beat 13 only: the current step, shown inside the review (the coach card is hidden by the modal)
    const opt=(k,label,note,disabled=false)=>`<label class="vr-opt${disabled?' off':''}${G&&G.target===k?' vr-guide':''}"><input type="checkbox" data-vertical-option="${k}" data-qa="vr-opt-${k}" aria-describedby="vr-note-${k}" ${this.verticalReview[k]?'checked':''} ${disabled?'disabled':''}><span><b>${label}</b><small id="vr-note-${k}">${note}</small></span></label>`;
    let body=`<h3>Required</h3><p class="note">Freight elevator access to the new floor is required and always included. It is separate from stairs.</p>${R.ok?R.rows.filter(isReq).map(row).join(''):''}
      <h3>Options</h3>${opt('fitout','Copy this floor’s unit layout and lighting','Fit-out. Leave unchecked for structure only and choose units later.')}${stairsHere?opt('stairs','Extend existing stairs','Optional redundancy for people; carts still need the freight elevator.'):opt('stairs','Extend existing stairs','Not available: this building has no stairwell. Stairs are optional; build a Stairwell separately (Build → Interior) if you want redundancy. The package below is unaffected.',true)}${stairsReverted?'<p class="note vr-reverted" role="status">Stairs option turned off: there is no stairwell to extend. The package and price are unchanged.</p>':''}<p class="note">A second elevator is optional redundancy; build it separately after handover.</p>`;
    if(R.ok){
      const fit=R.rows.filter(r=>!isReq(r)&&!isOpt(r)),optional=R.rows.filter(isOpt);
      const grouped=[];for(const r of fit){const g=grouped.find(x=>x.label===r.label);if(g){g.n++;g.cost+=r.cost;}else grouped.push({label:r.label,n:1,cost:r.cost});}
      if(fit.length)body+=`<h3>Fit-out</h3>${grouped.map(g=>row({label:g.n>1?`${g.label} × ${g.n}`:g.label,cost:g.cost})).join('')}`;
      if(optional.length)body+=`<h3>Optional redundancy</h3>${optional.map(row).join('')}`;
      const E=expansionEvidence(this.sim,R);
      body+=`<h3>Unit mix &amp; demand evidence</h3>${E.n?`<div class="kv vr-ev"><span><b>Copied product</b></span><span><b>New · vacant · unmet · leased</b></span>${E.rows.map(r=>`<span>${esc(r.product)}</span><span>${r.n} · ${r.vacant} · ${r.unmet} · ${r.recentLeases}</span>`).join('')}</div>`:''}
        <p class="vr-verdict ${E.verdict}">${esc(E.why)}</p>${E.elsewhere.length?`<p class="note">Other recently unmet requests: ${E.elsewhere.slice(0,3).map(e=>`${esc(e.product)} (${e.unmet})`).join(', ')}.</p>`:''}
        <p class="note">Vacant = matching rent-ready vacancies now; unmet and leased = matching shopper outcomes in the last 30 days. This is observed evidence, not a revenue promise. Structure only lets you choose a different fit-out later.</p>`;
      if (designing) body+=`<h3>Free in design mode</h3><p>F${R.from} → F${R.f+1}. Applies instantly to the draft. ${esc(R.warning)}</p>`;
      else body+=`<h3>Complete package ${money(R.cost)}</h3>${this.spendingHtml(R.cost,this.sim.planDailyCost(R),'after full package')}<p>F${R.from} → F${R.f+1}. ~${Math.ceil(R.dur/1440)} financial days, plus time to clear and test the elevator: reinforce → structure → fit-out → freight extension → service test → automatic opening. Existing leases and units stay in service; the freight elevator pauses briefly for its service test.</p><p class="note">${esc(R.warning)}</p><p class="note">${esc(paybackText(inv))} Prices are provisional prototype values.</p><p class="note">Cancellation: full undo within 30 minutes before any stage finishes; otherwise 60% of unbuilt work until the structure is complete. After that the package must finish.</p>`;
    }else body+=`<p class="vr-verdict unsupported">${esc(R.msg)}</p>`;
    const acts=R.ok?`<button class="btn" data-a="verticalPreview" data-qa="vr-preview">Preview on map</button><button class="btn pri${G&&G.target==='confirm'?' vr-guide':''}" data-a="verticalConfirm" data-qa="vr-confirm" ${!this.sim.unlimited()&&this.sim.s.cash<R.cost?'disabled':''}>${designing ? 'Add floor' : 'Confirm · ' + money(R.cost)}</button>`:'';
    this.$('modal').innerHTML=`<div class="modal-bg"><div class="modal vreview" role="dialog" aria-modal="true" aria-labelledby="vr-title"><div class="row"><h2 id="vr-title" style="flex:1">Building ${id} · ${R.ok?`F${R.f+1} expansion review`:'vertical expansion'}<small class="vr-paused">${designing ? 'Design mode · free and instant' : 'Paused while you review · nothing is charged until Confirm'}</small></h2><button class="x" data-a="modalClose" data-qa="vr-close" aria-label="Close review" title="Close review">${I.x}</button></div>${G?`<div class="vr-coach" data-qa="vr-coach" role="status"><small>${G.header}</small><b>${G.t}</b><span>${G.d}</span></div>`:''}<div class="vr-body">${body}</div><div class="row wrap vr-acts">${acts}<button class="btn" data-a="modalClose" data-qa="vr-close-review">Close review</button></div></div></div>`;
    if(G){const el=this.$('modal').querySelector?.('.vr-body .vr-guide');if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest'});} // short screens: the ringed option starts in view
  }
  // Hide the review sheet so the proposed floor can be inspected; the quote and ghost stay, time stays paused.
  previewVertical() {
    const R=this.verticalQuote; if(!R||!this.verticalReview) return;
    this.pauseForPopup('vpreview'); this.popupBlocks.delete('modal'); this.$('modal').innerHTML='';
    this.verticalPreviewing=true; const sh=this.sim.s.objects[R.shell]; if(sh) this.rend.lookAt(sh.x+sh.w/2,sh.y+sh.h/2);
    this.select(null); this.setTab(null); this.renderActionBar(); this.syncFloorUi();
  }
  endVerticalReview() {
    this.rend.setPreview(null);const max=Math.max(1,...this.sim.objs('shell').map(o=>o.floors));if(Number.isInteger(this.rend.view)&&this.rend.view>=max)this.rend.setView(this.verticalPreviousView??0);
    this.verticalQuote=null;this.verticalReview=null;this.verticalPreviousView=null;this.verticalPreviewing=false;this.hFloorKey=null;this.syncFloorUi();
  }
  verticalBarHtml() {
    const R=this.verticalQuote; if(!R) return '';
    const designing=this.g.designer?.mode==='build';
    return `<div class="actionbar vpreview"><div class="top"><div class="nm">Proposed F${R.f+1} · Building ${R.shell}<small>Preview only — not built · ${designing ? 'Free in design mode' : money(R.cost) + ' complete package'}</small></div></div><div class="bot"><button class="btn" data-a="verticalBack" data-qa="vp-back">Back to review</button><button class="btn pri" data-a="verticalConfirm" data-qa="vp-confirm" ${!this.sim.unlimited()&&this.sim.s.cash<R.cost?'disabled':''}>${designing ? 'Add floor' : 'Confirm · ' + money(R.cost)}</button><button class="btn" data-a="verticalCancel" data-qa="vp-discard">Discard preview</button></div></div>`;
  }
  // MG-01 Move-Out Turnaround: optional personal sweep-and-mop for one available make-ready job.
  moveOutButton(t, size = 'sm') {
    const c = moveOutCheck(this.sim, t); if (!c.ok && c.why !== 'hours') return '';
    return `<button class="btn ${size} ${c.featured ? 'pri' : ''}" data-a="mg01" data-v="${t.id}" ${c.ok ? '' : 'disabled'}>Clean it yourself · ${this.sim.taskHours(t)}h</button>`;
  }
  // MG-HUB-2: the Immersive Move-Out Turnaround (first person, js/moveoutfp.js). The original MG-01 screen stays
  // available as Classic, and is used if the first-person layer cannot load.
  openMoveOut(id) {
    const sim = this.sim, t = sim.s.tasks.find((x) => x.id === id);
    if (!t || !moveOutCheck(sim, t).ok) { this.toast('This unit-preparation job is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; }
    return this.openHub('moveout', id);
  }
  openMoveOutClassic(id) {
    if (this.mg01 || this.hub || this.title) return false;
    const sim = this.sim, t = sim.s.tasks.find((x) => x.id === id);
    if (!t || !moveOutCheck(sim, t).ok) { this.toast('This unit-preparation job is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; }
    this.pauseForPopup('mg01');
    const r = this.do({ type: 'mg01Start', task: id });
    if (!r.ok) { this.resumePopup('mg01'); this.toast(r.msg, 'bad'); this.sfx('refuse'); return false; }
    const u = sim.s.objects[r.unit], a = this.g.audio, token = r.token;
    const session = this.mg01 = { sim, token, task: id, unit: r.unit };
    session.play = playMoveOut({
      unitName: u ? u.name : 'Unit', hours: sim.taskHours(t), audio: a && a.ctx && a.sfx ? { ctx: a.ctx, dest: a.sfx } : null,
      onFinish: () => { const res = sim.dispatch({ type: 'mg01Finish', token }); if (res.ok) this.g.autosavePaused?.(); return res; },
      onLeave: () => { sim.dispatch({ type: 'mg01Leave', token }); this.g.autosavePaused?.(); },
      onClose: (fin) => {
        if (this.mg01 === session) this.mg01 = null;
        if (this.sim === sim) this.resumePopup('mg01');
        this.toast(fin && fin.ok ? fin.msg : fin ? fin.msg || 'The job could not be completed.' : 'Unit preparation returned to the work queue. No Owner hours used.', fin && fin.ok ? 'good' : fin ? 'bad' : '');
        this.renderSheet(true);
      },
    });
    return true;
  }
  // ---------------------------------------------------------------- MG-HUB-1 Activity Hub
  retailActivityButton(t) {
    if (!hubSettings().offers) return '';
    const c = retailJobCheck(this.sim, t); if (!c.ok && c.why !== 'hours') return '';
    return `<button class="btn sm" data-a="hubRetail" data-v="${t.id}" ${c.ok?'':'disabled'}>${t.type==='retail_receive'?'Receive yourself':'Restock yourself'} · ${this.sim.taskHours(t)}h</button>`;
  }
  openRetailActivity(id) {
    if (this.retailActivity || this.hub || this.mg01 || this.lease || this.care || this.title) return false;
    const sim = this.sim;
    this.pauseForPopup('modal');
    const r = sim.dispatch({type:'hubRetailStart',task:id});
    if (!r.ok) { this.closeModal(); this.toast(r.msg,'bad'); return false; }
    this.retailActivity = { ...r, sim, checked: new Set(), placed: new Set(), sel: null };
    this.renderRetailActivity(); return true;
  }
  renderRetailActivity() {
    if (!this.retailActivity) return;
    const open = this.$('modal').querySelector('.supply-activity'); // update in place: rebuilding the backdrop replayed its fade on every tap
    if (open) open.innerHTML = retailActivityBody(this.retailActivity, I.x); else this.$('modal').innerHTML = retailActivityHtml(this.retailActivity, I.x);
  }
  leaveRetailActivity() {
    const R = this.retailActivity; if (!R) return;
    this.retailActivity = null;
    R.sim.dispatch({type:'hubRetailLeave',token:R.token});
  }
  finishRetailActivity() {
    const R = this.retailActivity; if (!R || R.sim !== this.sim || R.checked.size !== R.rows.length) return;
    const r = R.sim.dispatch({type:'hubRetailFinish',token:R.token,checked:[...R.checked]});
    this.retailActivity = null;
    this.g.autosavePaused?.();
    this.renderSheet(true);
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal" role="dialog" aria-label="Supply work result"><h2>${r.ok?'Supplies put away':'Supplies changed'}</h2><p>${esc(r.msg)}</p><button class="btn pri" data-a="modalClose">Done</button></div></div>`;
    this.sfx(r.ok?'click':'refuse');
  }
  cartButton(t) {
    if (!hubSettings().offers) return '';
    const c = cartJobCheck(this.sim, t); if (!c.ok && c.why !== 'hours') return '';
    return `<button class="btn sm" data-a="hubCart" data-v="${t.id}" ${c.ok ? '' : 'disabled'}>Return it yourself · ${this.sim.taskHours(t)}h</button>`;
  }
  // MG-HUB-3: the Lost-Key Service in first person (js/lockfp.js), for one genuine lockout job.
  lockButton(t) {
    const c = lockJobCheck(this.sim, t); if (!c.ok && c.why !== 'hours') return '';
    return `<button class="btn sm" data-a="hubLock" data-v="${t.id}" ${c.ok ? '' : 'disabled'}>Do it yourself · ${this.sim.taskHours(t)}h</button>`;
  }
  openLock(id) {
    const sim = this.sim, t = sim.s.tasks.find((x) => x.id === id);
    if (!t || !lockJobCheck(sim, t).ok) { this.toast('This lock service is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; }
    return this.openHub('lock', id);
  }
  // MG-HUB-4: the shared Maintenance Service (js/maintfp.js) for one genuine roll-up door, gate keypad or light repair job; elevator
  // jobs open as diagnosis and professional coordination (no Owner repair).
  maintButton(t, sm = 'sm') {
    const k = maintKind(this.sim, t); if (!k) return '';
    if (k === 'elevator') { const c = elevatorCheck(this.sim, t); return c.ok ? `<button class="btn ${sm}" data-a="hubMaint" data-v="${t.id}">${c.booked ? 'Check the elevator' : 'Diagnose it yourself'}</button>` : ''; }
    const c = maintJobCheck(this.sim, t);
    if (c.ok || c.why === 'hours') return `<button class="btn ${sm}" data-a="hubMaint" data-v="${t.id}" ${c.ok ? '' : 'disabled'}>Fix it yourself · ${this.sim.taskHours(t)}h</button>`;
    if (c.why === 'power') return `<button class="btn ${sm}" disabled title="${esc(maintWhyText(c))}">No power · a repair can’t help</button>`;
    return '';
  }
  openMaint(id) {
    const sim = this.sim, t = sim.s.tasks.find((x) => x.id === id), k = t && maintKind(sim, t);
    const c = !k ? { ok: false } : k === 'elevator' ? elevatorCheck(sim, t) : maintJobCheck(sim, t);
    if (!c.ok) { this.toast(maintWhyText(c) || 'This repair is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; }
    return this.openHub('maint', id);
  }
  // The Hub is offered whenever the Owner is on site and no tutorial or lesson is guiding the player.
  hubEligible() {
    const s = this.sim.s, guided = !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson;
    const owner = s.staff.find((x) => x.role === 'owner');
    return !guided && !!owner && s.agents.some((a) => a.sid === owner.id);
  }
  // MG-HUB-1R1 discoverability: a Walk button sits with the map's view controls whenever the Hub is available, with a
  // dot linking to the Hub when work is available; the first stray cart of a session (before any cart is returned by hand)
  // gets one short tip pointing at it. Presentation only.
  syncHubWalk() {
    if (this.retailActivity && !this.$('modal').querySelector('.supply-activity')) this.leaveRetailActivity();
    if (this.lease && !this.$('modal').querySelector('.lease-modal')) this.leaseRelease(); // MG-HUB-5R3: never leave a customer held
    if (!this.leaseTipShown && !this.lease && !this.title && !this.hub && !this.mg01 && this.hubEligible() && hubSettings().offers && leaseConsults(this.sim).length) { this.leaseTipShown = true; this.toast('A customer is at the counter. Help them choose a unit yourself from Operate → Activity Hub.'); }
    const b = this.$('hubWalkBtn'); if (!b) return;
    if (!document.getElementById('hubwalk-style')) { const st = document.createElement('style'); st.id = 'hubwalk-style'; st.textContent = HUBWALK_CSS; document.head.appendChild(st); }
    const on = !this.title && !this.hub && !this.mg01 && this.hubEligible();
    const sim = this.sim, offers = on && hubSettings().offers;
    const carts = on ? cartJobs(sim).length : 0;
    const counts = on ? [
      [offers && this.careQuiet !== sim.day && tenantCalls(sim).length, 'tenant calls'],
      [offers && this.moveQuiet !== sim.day && movingOffers(sim).length, 'moving options'],
      [offers && this.welcomeQuiet !== sim.day && nextWelcome(sim) ? 1 : 0, 'welcome'],
      [offers && this.leaseQuietDay !== sim.day && leaseConsults(sim).length, 'counter'],
      [carts, 'carts'], [lockJobs(sim).length, 'lockouts'], [offers && retailJobs(sim).length, 'shop supplies'], [offers && timedOffers(sim).length, 'storm work'], [auctionLive(sim) ? 1 : 0, 'auction'],
      [sim.s.tasks.filter(t => t.type === 'makeready' && moveOutCheck(sim,t).ok).length, 'turnovers'],
      [maintJobs(sim).length + elevatorJobs(sim).length, 'maintenance']
    ].filter(([count]) => count) : [];
    const n = counts.reduce((sum,[count]) => sum + count, 0);
    const label = n ? 'Activity Hub · ' + counts.map(([count,name]) => name + ' ' + count).join(', ') + ' · Walk the facility' : 'Walk the facility in first person';
    const key = on + '|' + label;
    if (this.hWalkKey === key) return;
    this.hWalkKey = key;
    b.hidden = !on;
    b.dataset.a = n ? 'hubSheet' : 'hubWalk';
    b.title = label;
    b.setAttribute('aria-label', label);
    const dot = b.querySelector('.hubdot');
    if (dot) { dot.hidden = !n; dot.textContent = n > 9 ? '9+' : String(n); }
    if (on && carts && !this.hubTipShown && hubSettings().offers && hubRecords().carts === 0) { this.hubTipShown = true; this.toast('A cart is loose. Tap the walking figure by the floor buttons and choose Cart Roundup.'); }
  }
  // MG-HUB-5R3 The Art of Leasing: the Owner takes over one customer's counter service (MG-03 consultation, MG-04 tour and
  // sales conversation). The sheet holds the clock like any modal; the sim holds that customer's service while it is open.
  // MG-HUB-5R3 takeover timing: the counter service lasts only 25 game minutes (seconds of real time), so the moment a
  // customer the Owner could help reaches the counter, offer it, holding the clock like any request. Presentation only:
  // nothing is saved and the sim is untouched unless the player says Help. "Not now" quiets offers for the rest of the
  // game day; the Hub's "Offer to help counter customers" switch turns them off.
  leaseOffer() {
    if (this.lease || this.title || this.hub || this.mg01 || this.tool || this.modalOpen() || !hubSettings().counter || !this.hubEligible()) return;
    const sim = this.sim; if (this.leaseQuietDay === sim.day) return;
    // Agent IDs are local to a property. Revisiting a site must not repeat an offer.
    this.leaseOfferedBySite ||= new WeakMap();
    const seen = this.leaseOfferedBySite.get(sim) || new Set();
    this.leaseOfferedBySite.set(sim, seen);
    const ag = leaseConsults(sim).find((a) => !seen.has(a.id)); if (!ag) return;
    seen.add(ag.id); if (seen.size > 200) this.leaseOfferedBySite.set(sim, new Set([ag.id]));
    if (!document.getElementById('lease-style')) { const st = document.createElement('style'); st.id = 'lease-style'; st.textContent = LEASE_CSS; document.head.appendChild(st); }
    this.pauseForPopup('modal');
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal lease-modal lease-offer" role="dialog" aria-label="Customer at the counter"><div class="row"><h2 style="flex:1">Customer at the counter</h2><button class="x" data-a="modalClose" aria-label="Not now">${I.x}</button></div>
      <p>A customer is asking about a ${esc(ag.size)}${ag.climate ? ' climate-controlled unit' : ''}. Help them choose a unit yourself, or let the counter serve them as usual.</p><p class="note">Uses the Owner's ${OFFICE_SERVE_MIN} counter minutes, as serving the counter does. The clock is held while you decide.</p>
      <div class="row wrap"><button class="btn pri" data-a="leaseOfferHelp" data-v="${ag.id}">Help them</button><button class="btn" data-a="leaseOfferQuiet">Not now</button><button class="btn" data-a="leaseOfferOff">Don't offer again</button></div></div></div>`;
  }
  leaseOpen(agId) {
    if (this.hub || this.mg01 || this.title) return false;
    const r = this.do({ type: 'leaseStart', ag: agId });
    if (!r.ok) { this.toast(r.msg || 'This customer cannot be helped right now.', 'bad'); this.sfx('refuse'); return false; }
    if (!document.getElementById('lease-style')) { const st = document.createElement('style'); st.id = 'lease-style'; st.textContent = LEASE_CSS; document.head.appendChild(st); }
    this.lease = { ag: agId, token: r.token, needs: r.needs, step: 'consult', unit: null, rent: null, note: '', view: this.rend.view };
    this.pauseForPopup('modal'); this.leaseRender(); return true;
  }
  leaseStep(type, unit = null) {
    const L = this.lease; if (!L) return;
    const r = this.do({ type, ag: L.ag, token: L.token, ...(unit != null ? { unit } : {}) });
    if (type === 'leaseFinish' && r.ok) { this.lease = null; this.rend.setSelection(null); this.rend.setFocus(null); this.leaseResult(r); this.sfx(r.signed ? 'lease' : 'refuse'); return; }
    if (!r.ok) {
      if (r.msg === 'This consultation has ended') { this.lease = null; this.closeModal(); this.toast(r.msg, 'bad'); return; }
      L.note = r.msg || 'That did not work.'; if (r.reason === 'priceChanged') { L.step = 'tour'; if (L.unit && r.rent != null) L.unit = { ...L.unit, rent: r.rent }; } else if (type !== 'leaseQuote' || r.reason) L.step = 'consult';
      this.sfx('refuse'); this.leaseRender(); return;
    }
    L.note = '';
    if (type === 'leaseTour') { L.step = 'tour'; L.unit = r.unit; L.fit = r.fit; const u = this.sim.s.objects[unit]; if (u) { this.setTab(null); this.setView(u.access === 'drive' ? 'ext' : u.f || 0); this.rend.lookAt(u.x + u.w / 2, u.y + u.h / 2); this.rend.setSelection(u.id); this.rend.setFocus({ obj: u.id }); } }
    if (type === 'leaseQuote') { L.step = 'quote'; L.rent = r.rent; L.unit = r.unit; L.fit = r.fit; }
    this.leaseRender();
  }
  leaseRelease() { const L = this.lease; this.lease = null; if (!L) return; const r = this.sim.dispatch({ type: 'leaseLeave', ag: L.ag, token: L.token }); this.rend.setSelection(null); this.rend.setFocus(null); if (r && r.ok) this.toast(r.msg); }
  leaseFitHtml(f) { return `<span class="lease-fit ${f && f.exact ? 'good' : 'warn'}">${esc(f ? f.label : '')}</span>`; }
  leaseNeedText(N) { return `They are storing <b>${esc(N.items)}</b> and asked for a <b>${N.requested}</b>${N.climate ? ' climate-controlled unit' : ''}.${N.size !== N.requested ? ` That really needs a <b>${N.size}</b>.` : ''}`; }
  leaseRender() {
    const L = this.lease; if (!L) return;
    const N = L.needs, note = L.note ? `<p class="lease-note" role="status">${esc(L.note)}</p>` : '';
    const head = (t) => `<div class="row"><h2 style="flex:1">${t}</h2><button class="x" data-a="leaseLeave" aria-label="Hand back to the counter">${I.x}</button></div>`;
    if (L.step === 'consult') {
      const opts = leaseOptions(this.sim, { ag: L.ag, token: L.token });
      this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal lease-modal" role="dialog" aria-label="Leasing consultation">${head('Leasing consultation')}
        <p class="note">${this.leaseNeedText(N)} Show them a unit, quote it, then ask them to sign. The clock is held while you help.</p>${note}
        <h3>Units to show</h3><div class="list">${opts.length ? opts.map((o) => `<div class="item lease-opt"><div class="grow"><b>Unit ${esc(String(o.num))} · ${o.size} ${o.env === 'climate' ? 'climate' : 'standard'}</b><small>${o.floor ? 'Floor ' + (o.floor + 1) : 'Ground floor'} · ${money(o.rent)}/mo · ${this.leaseFitHtml(o.fit)}</small></div><button class="btn sm pri" data-a="leaseTour" data-v="${o.id}">Show</button></div>`).join('') : '<p class="note">No suitable unit is ready to show any more.</p>'}</div>
        <div class="row wrap"><button class="btn" data-a="leaseLeave">Hand back to the counter</button></div></div></div>`;
      return;
    }
    const U = L.unit, f = L.fit, quoted = L.step === 'quote';
    this.$('modal').innerHTML = `<div class="modal-bg lease-tour-bg"><div class="modal lease-modal lease-tour" role="dialog" aria-label="Unit tour">${head(`Tour: unit ${esc(String(U.num))}`)}
      ${note}<div class="kv"><span>Size</span><b>${U.size} (they need ${N.size})</b><span>Climate</span><b>${U.env === 'climate' ? 'Climate-controlled' : 'Standard'}${N.climate && U.env !== 'climate' ? ' (they wanted climate)' : ''}</b><span>Where</span><b>${U.floor ? 'Floor ' + (U.floor + 1) : 'Ground floor'} · ${U.access === 'drive' ? 'drive-up' : 'walk-in'}</b><span>Asking rent</span><b>${money(quoted ? L.rent : U.rent)}/mo</b><span>Fit</span><b>${this.leaseFitHtml(f)}</b></div>
      ${quoted ? `<p class="note">You quoted unit ${esc(String(U.num))} at ${money(L.rent)}/mo. Ask them to sign; if they say no, they keep shopping.</p>` : ''}
      <div class="row wrap">${quoted ? `<button class="btn pri" data-a="leaseAsk">Ask them to sign</button>` : `<button class="btn pri" data-a="leaseQuote" data-v="${U.id}">Quote ${money(U.rent)}/mo</button>`}<button class="btn" data-a="leaseBack">Other units</button></div></div></div>`;
  }
  leaseResult(r) {
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal lease-modal" role="dialog" aria-label="Leasing result"><div class="row"><h2 style="flex:1">${r.signed ? 'Lease signed' : 'No lease today'}</h2><button class="x" data-a="modalClose" aria-label="Close">${I.x}</button></div>
      <p>${esc(r.msg)}</p><div class="row wrap"><button class="btn pri" data-a="modalClose">Done</button></div></div></div>`;
  }
  careEnabled() {
    return hubSettings().offers && this.hubEligible();
  }
  careButton() {
    if (!this.careEnabled()) return '';
    const calls = tenantCalls(this.sim), q = calls[0];
    return q ? `<button class="btn pri care-entry" data-a="careOpen" data-v="${q.id}">${q.kind} · Unit ${esc(String(q.unit))}${calls.length > 1 ? ' · +' + (calls.length-1) : ''}</button>` : '';
  }
  leaveCare() {
    if (this.care) releaseCall(this.care.sim,this.care.token);
    this.care = null;
  }
  startCare(id) {
    if (this.care || !this.careEnabled()) return;
    this.pauseForPopup('modal');
    const claim = openCall(this.sim,id);
    this.requestPanel = false;
    if (!claim) { this.closeModal(); this.toast('That call is no longer available.'); return; }
    this.care = { ...claim, sim:this.sim };
    this.careSheet(false);
  }
  careSheet(listen, choice) {
    if (!this.care) return;
    const q = this.care.card, selected = choice && q.choices[choice];
    this.care.choice = selected ? choice : null;
    const button = (a,label,v='',primary=false) => `<button class="btn ${primary?'pri':''}" data-a="${a}" data-v="${v}">${esc(label)}</button>`;
    const facts = `<div class="care-prices"><span>Current/mo<b>${money(q.rent)}</b></span><span>Market/mo<b>${money(q.market)}</b></span><span>New ask/mo<b>${money(q.ask)}</b></span></div>`;
    const lease=Object.values(this.sim.s.leases).find(l=>this.sim.s.objects[l.unit]?.num===q.unit);
    const tenant=lease && this.sim.s.tenants[lease.tenant], persona=tenant && profile(tenant,lease);
    const bio=persona?`<small>${persona.life} · ${persona.kit} · ${priorities(tenant,lease)}</small>`:'';
    const record = q.history.map(t=>`<small>${esc(t)}</small>`).join('');
    const box = this.$('modal');
    box.innerHTML = `<div class="modal-bg"><div class="modal care" role="dialog" aria-modal="true" aria-label="${q.kind}">
      <div class="row"><h2 style="flex:1">${q.kind}</h2><button class="x" data-a="modalClose" aria-label="Return to normal handling">${I.x}</button></div>
      <div class="care-site">${esc(this.g.metaName() || 'Property')} · Unit ${esc(String(q.unit))}<br><b>${esc(q.name)}</b> · ${q.days} days here${bio}</div>
      ${selected ? `<h3>Confirm with tenant</h3><b>${esc(selected[0])}</b><p>${esc(selected[1])}</p>${facts}
        ${button('careConfirm','Confirm response','',true)}${button('careListen','Compare options')}` :
        listen ? `${facts}<p>${esc(q.insight)}</p><small>A month vacant costs about ${money(q.ask)} in missed asking rent. A replacement may take longer.</small>
        ${Object.entries(q.choices).map(([k,[label]])=>button('careChoice',label,k)).join('')}` :
        `<blockquote>“${esc(q.text)}”</blockquote>${record}
        <p class="note">Clock held · One response. Answering uses 5 minutes of Owner time when play resumes.</p>
        ${button('careListen','Listen & compare','',true)}
        ${button('careLater',q.staff?'Leave with '+q.staff+' · quiet today':'Not now · quiet calls today')}
        <small>Closing returns the original request. Owner decisions still wait in Requests.</small>`}
      </div></div>`;
    box.querySelector('.care .x')?.focus({preventScroll:true});
  }
  settleCare() {
    const call = this.care;
    if (!call?.choice || call.sim !== this.sim) return;
    const r = this.do({ type:'tenantCall', token:call.token, choice:call.choice });
    this.leaveCare();
    this.renderFeed(true);
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal care" role="dialog" aria-label="Call outcome"><h2>${r.ok ? 'Call complete' : 'Review needed'}</h2><p>${esc(r.msg)}</p><button class="btn pri" data-a="modalClose">Done</button></div></div>`;
    this.sfx(r.ok ? 'click' : 'refuse');
  }
  hubCardHtml() {
    const sim = this.sim, s = sim.s;
    if (!this.hubEligible()) return '';
    const carts = cartJobs(sim).length, clean = s.tasks.filter((t) => t.type === 'makeready' && moveOutCheck(sim, t).ok).length, locks = lockJobs(sim), fixes = maintJobs(sim), leasing = leaseConsults(sim), supplies = retailJobs(sim);
    const jobs = [carts ? `${carts} stray cart${carts === 1 ? '' : 's'} to return` : '', clean ? `${clean} unit${clean === 1 ? '' : 's'} to clean` : '', locks.length ? `${locks.length} lockout${locks.length === 1 ? '' : 's'} to help with` : '', fixes.length ? `${fixes.length} repair${fixes.length === 1 ? '' : 's'} to fix` : '', supplies.length ? `${supplies.length} shop supply job${supplies.length===1?'':'s'}` : '', leasing.length ? `${leasing.length} customer${leasing.length === 1 ? '' : 's'} at the counter` : ''].filter(Boolean).join(' · ');
    return `<h3>Activity Hub</h3><section class="hub-card">${welcomeEntry(this.sim)}${movingEntry(movingOffers(this.sim))}${this.careButton()}<p class="note">Step into your facility at eye level. ${jobs ? 'Hands-on jobs now: ' + jobs + '.' : 'You can also walk around without taking a job.'} The clock is held while you walk.</p>
      <div class="row wrap"><button class="btn pri" data-a="hubWalk">Walk the facility</button>${carts ? `<button class="btn" data-a="hubCart" data-v="${cartJobs(sim)[0].id}">Return a cart</button>` : ''}${clean ? `<button class="btn" data-a="mg01" data-v="${s.tasks.find((t) => t.type === 'makeready' && moveOutCheck(sim, t).ok).id}">Turn over a unit</button>` : ''}${locks.length ? `<button class="btn" data-a="hubLock" data-v="${locks[0].id}">Help a locked-out tenant</button>` : ''}${fixes.length ? `<button class="btn" data-a="hubMaint" data-v="${fixes[0].id}">Fix it yourself: ${esc(fixes[0].label.replace(/^Repair /, ''))}</button>` : ''}${leasing.length ? `<button class="btn" data-a="leaseOpen" data-v="${leasing[0].id}">Help a customer choose a unit</button>` : ''}${supplies.length ? this.retailActivityButton(supplies[0]) : ''}<button class="btn" data-a="hubSheet">Hub</button></div></section>`;
  }
  showHub() {
    if (!this.hubEligible()) return;
    this.pauseForPopup('modal');
    const sim = this.sim, st = hubSettings(), r = hubRecords(), carts = cartJobs(sim), clean = sim.s.tasks.filter((t) => t.type === 'makeready' && moveOutCheck(sim, t).ok), locks = lockJobs(sim), fixes = maintJobs(sim), lifts = elevatorJobs(sim), leasing = leaseConsults(sim), supplies = retailJobs(sim);
    const tog = (k, on, label) => `<button class="btn sm ${on ? 'pri' : ''}" data-a="hubSet" data-k="${k}" aria-pressed="${on}">${label}: ${on ? 'On' : 'Off'}</button>`;
    const pick = (k, val, cur, label) => `<button class="btn sm ${cur === val ? 'pri' : ''}" data-a="hubSet" data-k="${k}" data-v="${val}" aria-pressed="${cur === val}">${label}</button>`;
    const secs = (x) => x == null ? 'none yet' : x >= 60 ? `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}` : `${x.toFixed(1)} s`;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal hub-modal"><div class="row"><h2 style="flex:1">Activity Hub</h2><button class="x" data-a="modalClose" aria-label="Close">${I.x}</button></div>
      <h3>Activities</h3><div class="list">
        <div class="item"><div class="grow"><b>New rental preparation</b><small>Welcome the next signed tenant before arrival. Standard move-ins need no extra work.</small>${welcomeEntry(this.sim)}</div></div>
        <div class="item"><div class="grow"><b>Moving help</b><small>Watch for cart and bulky visits. Load, transfer to a ready drive-up or organize with permission.</small>${movingEntry(movingOffers(this.sim))}</div></div>
        <div class="item"><div class="grow"><b>Tenant calls</b><small>Take a move-out or rent question from Requests. The highest priority appears first. Staff keep their usual policies.</small>${this.careButton()}</div></div>
        <div class="item"><div class="grow"><b>Walk the facility</b><small>First person, any time. Walk up to a stray cart to take on its real job.</small></div><button class="btn sm pri" data-a="hubWalk">Walk</button></div>
        <div class="item"><div class="grow"><b>Cart Roundup</b><small>${carts.length ? `${carts.length} stray cart${carts.length === 1 ? '' : 's'} waiting. Uses the job's Owner hours, like Send Owner.` : 'No stray carts right now.'}</small></div>${carts.length ? `<button class="btn sm" data-a="hubCart" data-v="${carts[0].id}">Start</button>` : ''}</div>
        <div class="item"><div class="grow"><b>Move-Out Turnaround</b><small>${clean.length ? `${clean.length} unit${clean.length === 1 ? '' : 's'} to turn over. First person: inspect, haul leftovers, sweep, mop, patch. Classic is the original sweep-and-mop screen.` : 'Appears when a tenant moves out and the unit needs preparing. Uses the job\'s Owner hours, like Send Owner.'}</small></div>${clean.length ? `<div class="row"><button class="btn sm pri" data-a="mg01" data-v="${clean[0].id}">Unit ${esc(String(sim.s.objects[clean[0].obj].num))}</button><button class="btn sm" data-a="mg01c" data-v="${clean[0].id}">Classic</button></div>` : ''}</div>
        <div class="item"><div class="grow"><b>Lost-Key Service</b><small>${locks.length ? `${locks.length} tenant${locks.length === 1 ? ' is' : 's are'} locked out. First person: check ID against the lease, remove the old lock, hand over. Uses the job's Owner hours, like Send Owner.` : 'Appears when a tenant loses their key and you book a lock service. The Owner or a Tech can also do it.'}</small></div>${locks.length ? `<button class="btn sm" data-a="hubLock" data-v="${locks[0].id}">Start</button>` : ''}</div>
        <div class="item"><div class="grow"><b>Maintenance Service</b><small>${fixes.length ? `${fixes.length} repair${fixes.length === 1 ? '' : 's'} you can do: ${esc(fixes.slice(0, 3).map((t) => t.label.replace(/^Repair /, '')).join(', '))}. First person: diagnose, fix, test. Uses the job's Owner hours, like Send Owner; your quick fix lasts less than a Tech or vendor's full repair.` : 'Jammed roll-up doors, worn or failed gate keypads and hallway lights appear here when they really break. Power problems are not repairs.'}${lifts.length ? ` Elevator: ${lifts.length} job${lifts.length === 1 ? '' : 's'} to diagnose and send to a Tech or vendor.` : ''}</small></div>${fixes.length ? `<button class="btn sm" data-a="hubMaint" data-v="${fixes[0].id}">Fix ${esc(fixes[0].label.replace(/^Repair /, ''))}</button>` : lifts.length ? `<button class="btn sm" data-a="hubMaint" data-v="${lifts[0].id}">Diagnose</button>` : ''}</div>
        <div class="item"><div class="grow"><b>Leasing Consultation &amp; Tour</b><small>${leasing.length ? `${leasing.length} customer${leasing.length === 1 ? ' is' : 's are'} at the counter. Learn what they store, show a suitable unit, quote it and ask them to sign. Uses the Owner's counter time, like serving the counter.` : 'Appears when a customer is waiting at the office counter and a suitable unit is ready.'}</small></div>${leasing.length ? `<button class="btn sm" data-a="leaseOpen" data-v="${leasing[0].id}">Start</button>` : ''}</div>
        <div class="item"><div class="grow"><b>Supply delivery &amp; restocking</b><small>${supplies.length ? esc(supplies[0].label) + ' · Review actual stock and put it away.' : 'Available when a real delivery or restock job is waiting.'}</small></div>${supplies.length ? `<button class="btn sm" data-a="hubRetail" data-v="${supplies[0].id}">Start</button>` : ''}</div>
        ${roundsHubHtml(sim)}
        <div class="item"><div class="grow"><b>Practice cart push</b><small>A practice cart on your own lot. Never changes the property, hours or jobs.</small></div><button class="btn sm" data-a="hubPractice">Practice</button></div>
      </div>
      <h3>Controls</h3><div class="row wrap">${tog('stick', st.stick, 'Stick')}${pick('turn', 'steer', st.turn, 'Stick turns')}${pick('turn', 'strafe', st.turn, 'Stick strafes')}</div>
      <div class="row wrap">${pick('hand', 'right', st.hand, 'Stick on left')}${pick('hand', 'left', st.hand, 'Stick on right')}${tog('reduce', st.reduce, 'Reduced motion')}${typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? tog('haptics', st.haptics, 'Vibration on bumps') : ''}</div>${typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? '' : '<p class="note">This device can’t vibrate (iPhone Safari doesn’t allow it), so bumps shake the view and thud instead.</p>'}
      <div class="row wrap">${[0.6, 1, 1.5].map((x) => pick('sens', String(x), String(st.sens), x === 1 ? 'Look speed: normal' : x < 1 ? 'Look speed: slow' : 'Look speed: fast')).join('')}</div>
      <div class="row wrap">${tog('offers', st.offers, 'Activity shortcuts')}${tog('counter', st.counter, 'Offer to help counter customers')}</div>
      <h3>Records (this device)</h3><p class="note">Carts returned: ${r.carts} · best ${secs(r.best)} · without a bump: ${r.smooth} · practice runs: ${r.practice} (best ${secs(r.practiceBest)}) · units turned over: ${r.units} (best ${secs(r.unitBest)}) · lockouts helped: ${r.locks} (best ${secs(r.lockBest)}) · repairs by hand: ${r.fixes} (best ${secs(r.fixBest)})</p>
    </div></div>`;
    // Keep real customer decisions ahead of practice and unavailable activities.
    const list = this.$('modal').querySelector('.hub-modal .list');
    const live = ['careOpen','leaseOpen','moving','welcome','hubLock','hubMaint','auctionShow','yardPlan','hubRetail','mg01','hubCart']
      .flatMap(action => [...list.querySelectorAll('[data-a="' + action + '"]:not([disabled])')].map(b => b.closest('.item'))).filter((x, i, all) => x && all.indexOf(x) === i);
    if (live.length) list.prepend(...live);
  }
  openHub(mode, taskId = null) {
    if (this.hub || this.mg01 || this.title) return false;
    this.hub = { loading: true };
    Promise.all([import('./hubplay.js'), import('./moveoutfp.js'), import('./lockfp.js'), import('./maintfp.js')]).then(([m, mo, lk, mt]) => { this.hub = null; this.startHub(m.enterFirstPerson, mode, taskId, mo.moveOutActivity, lk.lockActivity, mt.maintActivity); }, () => { this.hub = null; if (mode === 'moveout') this.openMoveOutClassic(taskId); else this.toast('The facility walk could not load.', 'bad'); });
    return true;
  }
  startHub(enterFirstPerson, mode, taskId, moveOutActivity = null, lockActivity = null, maintActivity = null) {
    if (this.hub || this.mg01 || this.title) return false;
    const sim = this.sim, s = sim.s;
    let r = null;
    // MG-HUB-2: claim a genuine make-ready job (mg01Start, exactly as MG-01) and build its first-person turnaround
    const makeMO = (id) => {
      const t = s.tasks.find((x) => x.id === id), plan = t && moveOutPlan(sim, t);
      if (!t || !plan || !moveOutActivity || !moveOutCheck(sim, t).ok) return { ok: false, msg: 'This unit is not available to turn over right now.' };
      const hours = sim.taskHours(t), st = sim.dispatch({ type: 'mg01Start', task: id }); if (!st.ok) return st;
      const token = st.token;
      return { ok: true, activity: moveOutActivity({ sim, task: id, token, plan, hours,
        onFinish: () => { const res = sim.dispatch({ type: 'mg01Finish', token }); if (res.ok) { this.g.autosavePaused?.(); this.toast(res.msg, 'good'); } return res; },
        onLeave: () => { sim.dispatch({ type: 'mg01Leave', token }); this.g.autosavePaused?.(); this.toast('Unit preparation returned to the work queue. No Owner hours used.'); },
        onHandoff: () => { const res = sim.dispatch({ type: 'mg01Handoff', token }); this.g.autosavePaused?.(); this.toast(res.msg, res.delegated ? 'good' : ''); return res; },
        handoffStatus: () => moveOutHandoffCheck(sim, t) }) };
    };
    // MG-HUB-3: claim a genuine lockout job (hubLockStart) and build its first-person lock service
    const makeLK = (id) => {
      const t = s.tasks.find((x) => x.id === id), plan = t && lockJobPlan(sim, t);
      if (!t || !plan || !lockActivity || !lockJobCheck(sim, t).ok) return { ok: false, msg: 'This lock service is not available to do yourself right now.' };
      const hours = sim.taskHours(t), st = sim.dispatch({ type: 'hubLockStart', task: id }); if (!st.ok) return st;
      const token = st.token;
      return { ok: true, activity: lockActivity({ sim, task: id, token, plan, hours,
        onFinish: () => { const res = sim.dispatch({ type: 'hubLockFinish', token }); if (res.ok) { this.g.autosavePaused?.(); this.toast(res.msg, 'good'); } return res; },
        onLeave: () => { sim.dispatch({ type: 'hubLockLeave', token }); this.g.autosavePaused?.(); this.toast('Lock service returned to the work queue. No Owner hours used.'); } }) };
    };
    // MG-HUB-4: claim a genuine repair job (hubMaintStart) and build its first-person Maintenance Service; an elevator job opens as
    // diagnosis and professional coordination with no claim and no Owner hours (the clock is held while you look).
    const makeMT = (id) => {
      const t = s.tasks.find((x) => x.id === id), k = t && maintKind(sim, t);
      if (!t || !k || !maintActivity) return { ok: false, msg: 'This repair is not available to do yourself right now.' };
      if (k === 'elevator') {
        const c = elevatorCheck(sim, t); if (!c.ok) return { ok: false, msg: maintWhyText(c) };
        return { ok: true, activity: maintActivity({ sim, task: id, token: null, plan: maintPlan(sim, t), hours: 0,
          options: () => { const x = s.tasks.find((y) => y.id === id); return x ? elevatorOptions(sim, x) : null; },
          onDispatch: (via) => { const x = s.tasks.find((y) => y.id === id); if (!x) return { ok: false, msg: 'This elevator job is gone.' };
            const d = sim.taskDelegation(x);
            const res = via === 'vendor' ? sim.dispatch({ type: 'callVendor', task: id }) : d && d.status === 'available' ? sim.dispatch({ type: 'delegateTask', task: id }) : sim.dispatch({ type: 'ownerTask', task: id });
            if (res.ok) { this.g.autosavePaused?.(); this.toast(res.msg || (via === 'vendor' ? 'Elevator vendor booked.' : 'Tech assigned to the elevator.'), 'good'); } return res; },
          onLeave: () => {} }) };
      }
      const c = maintJobCheck(sim, t); if (!c.ok) return { ok: false, msg: maintWhyText(c) };
      const hours = sim.taskHours(t), st = sim.dispatch({ type: 'hubMaintStart', task: id }); if (!st.ok) return st;
      const token = st.token;
      return { ok: true, activity: maintActivity({ sim, task: id, token, plan: st.plan, hours,
        onFinish: () => { const res = sim.dispatch({ type: 'hubMaintFinish', token }); if (res.ok) { this.g.autosavePaused?.(); this.toast(res.msg, 'good'); } return res; },
        onLeave: () => { sim.dispatch({ type: 'hubMaintLeave', token }); this.g.autosavePaused?.(); this.toast('Repair returned to the work queue. No Owner hours used.'); } }) };
    };
    const unitJobFor = (P) => {
      for (const t of s.tasks) {
        if (t.type === 'repair' && maintActivity && maintKind(sim, t) && maintKind(sim, t) !== 'elevator' && maintJobCheck(sim, t).ok) { const c = sim.taskCell(t); if (c && c.f === P.f && Math.hypot(c.x + 0.5 - P.x, c.y + 0.5 - P.z) < 0.8) return { task: t.id, label: `Fix: ${t.label.replace(/^Repair /, '')} · ${sim.taskHours(t)}h` }; continue; }
        if (t.type === 'lockout' && lockActivity && lockJobCheck(sim, t).ok) { const u = s.objects[t.obj], pl = lockJobPlan(sim, t); if (u && pl && (u.f || 0) === P.f && sim.unitFront(u).some((c) => Math.hypot(c.x + 0.5 - P.x, c.y + 0.5 - P.z) < 0.8)) return { task: t.id, label: `Help ${pl.tenant.split(' ')[0]} in · ${sim.taskHours(t)}h` }; continue; }
        if (t.type !== 'makeready' || !moveOutCheck(sim, t).ok) continue;
        const u = s.objects[t.obj]; if (!u || (u.f || 0) !== P.f) continue;
        if (sim.unitFront(u).some((c) => Math.hypot(c.x + 0.5 - P.x, c.y + 0.5 - P.z) < 0.8)) return { task: t.id, label: `Turn over ${u.name} · ${sim.taskHours(t)}h` };
      }
      return null;
    };
    if (mode === 'maint') { const t = s.tasks.find((x) => x.id === taskId), k = t && maintKind(sim, t), c = !k ? { ok: false } : k === 'elevator' ? elevatorCheck(sim, t) : maintJobCheck(sim, t); if (!c.ok) { this.toast(maintWhyText(c) || 'This repair is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; } }
    if (mode === 'lock') { const t = s.tasks.find((x) => x.id === taskId); if (!t || !lockJobCheck(sim, t).ok) { this.toast('This lock service is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; } }
    if (mode === 'moveout') { const t = s.tasks.find((x) => x.id === taskId); if (!t || !moveOutCheck(sim, t).ok) { this.toast('This unit-preparation job is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; } }
    if (mode === 'cart') {
      const t = s.tasks.find((x) => x.id === taskId);
      if (!t || !cartJobCheck(sim, t).ok) { this.toast('This cart job is not available to do yourself right now.', 'bad'); this.sfx('refuse'); return false; }
    }
    if (this.modalOpen()) this.closeModal();
    this.pauseForPopup('hub');
    if (mode === 'cart') { r = this.do({ type: 'hubCartStart', task: taskId }); if (!r.ok) { this.resumePopup('hub'); this.toast(r.msg, 'bad'); this.sfx('refuse'); return false; } }
    let activity = null;
    if (mode === 'moveout') { const m = makeMO(taskId); if (!m.ok) { this.resumePopup('hub'); this.toast(m.msg, 'bad'); this.sfx('refuse'); return false; } activity = m.activity; }
    if (mode === 'lock') { const m = makeLK(taskId); if (!m.ok) { this.resumePopup('hub'); this.toast(m.msg, 'bad'); this.sfx('refuse'); return false; } activity = m.activity; }
    if (mode === 'maint') { const m = makeMT(taskId); if (!m.ok) { this.resumePopup('hub'); this.toast(m.msg, 'bad'); this.sfx('refuse'); return false; } activity = m.activity; }
    const session = this.hub = { sim, mode };
    const jobFor = (cartId) => { const t = s.tasks.find((x) => x.type === 'carts' && x.cart === cartId); return t && cartJobCheck(sim, t).ok ? t : null; };
    // R1 stall fix: say why a stray cart you walked up to has no "Return this cart" button (it was silent before)
    const whyNot = (cartId) => {
      const t = s.tasks.find((x) => x.type === 'carts' && x.cart === cartId); if (!t) return 'No job is open for this cart yet.';
      const c = cartJobCheck(sim, t); if (c.ok) return null;
      if (c.why === 'claimed') { if (c.by === 'vendor') return 'A vendor is booked for this cart.'; const st = s.staff.find((x) => x.id === c.by); return st ? `Your ${st.role === 'porter' ? 'Porter' : st.role} is already on this cart.` : 'Someone is already on this cart.'; }
      if (c.why === 'hours') return `This cart needs ${c.need}h of Owner time; ${fmtHours(c.left)} is left today.`;
      if (c.why === 'guided') return 'Finish the lesson first.';
      if (c.why === 'route' || c.why === 'corral') return 'This cart can’t be pushed home right now: no working corral route.';
      return 'This cart can’t be returned by hand right now.';
    };
    session.play = enterFirstPerson({
      game: this.g, sim, mode, task: taskId, token: r && r.token, cart: r && r.cart, corral: r && r.corral, jobFor, whyNot, activity,
      unitJobFor: moveOutActivity || lockActivity || maintActivity ? unitJobFor : null, startMoveOut: (id) => { const t = s.tasks.find((x) => x.id === id); return t && t.type === 'lockout' ? makeLK(id) : t && t.type === 'repair' ? makeMT(id) : makeMO(id); },
      startJob: (id) => sim.dispatch({ type: 'hubCartStart', task: id }),
      onFinish: (token) => { const res = sim.dispatch({ type: 'hubCartFinish', token }); if (res.ok) { this.g.autosavePaused?.(); this.toast(res.msg, 'good'); } return res; },
      onLeave: (token) => { sim.dispatch({ type: 'hubCartLeave', token }); this.g.autosavePaused?.(); this.toast('Cart job returned to the work queue. No Owner hours used.'); },
      onClose: () => { if (this.hub === session) this.hub = null; if (this.sim === sim) this.resumePopup('hub'); this.renderSheet(true); this.hWalkKey = null; this.syncHubWalk(); },
    });
    this.hWalkKey = null; this.syncHubWalk();
    return true;
  }
  modalOpen() { return !!this.$('modal').firstChild; }
  closeModal() { this.yardPlan = null; this.auctionRoom = null; cancelWelcome(this); cancelMoving(this); this.leaveCare(); this.leaveRetailActivity(); if (this.lease) this.leaseRelease(); if(this.removalReview){this.removalReview=null;this.rend.setPreview(null);} this.gateRemovalReview=null; this.acquisitionReview=null; this.creditReview=null; this.termLoanReview=null; this.transferReview=null; this.developmentFundingReview=null; this.transferInput=null; this.propertySaleReview=null; this.ppReview=null; this.renovationReview=null; this.floorsOpen=false; if(this.verticalReview)this.endVerticalReview(); this.requestPanel=false; this.$('modal').innerHTML = ''; this.title = false; this.resumePopup('modal'); this.renderTut(true); }
  showMenu() {
    if (this.g.designer?.active) { this.g.designer.panel(); return; }
    this.acquisitionReview = null; this.creditReview = null; this.termLoanReview = null; this.transferReview = null; this.developmentFundingReview = null;
    const a = this.g.audio;
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal"><div class="row"><h2 style="flex:1">Menu</h2><button class="x" data-a="modalClose" aria-label="Close">${I.x}</button></div>
      <div class="menu-list"><button class="btn" data-a="requests" data-v="settings">Customer requests <small>Staff responses and saved handling settings</small></button><button class="btn" data-a="handbook">Builder\'s handbook <small>How, why and when to use every build item</small></button><button class="btn" data-a="saveCode">Save game (copy code)</button><button class="btn" data-a="saveFile">Save game (download file)</button><button class="btn" data-a="loadOpen">Load game</button>${this.keptLabel() ? `<button class="btn" data-a="restoreKept">Restore previous game <small>${this.keptLabel()}</small></button>` : ''}${this.archiveLabel()}</div>
      ${this.numberingInfo()}
      <details class="settings"><summary>Audio &amp; performance</summary><h3>Audio</h3><p class="note">Saved on this device. Every sound also has an on-screen cue.</p>${['master', 'sfx', 'music', 'amb'].map((k) => `<label class="slider"><span>${{ master: 'Master', sfx: 'Effects', music: 'Music', amb: 'Ambience' }[k]}</span><input type="range" min="0" max="1" step="0.05" value="${a.vol[k]}" data-vol="${k}"></label>`).join('')}
      <div class="row wrap"><button class="btn sm" data-a="mute" aria-pressed="${a.muted ? 'true' : 'false'}">Sound ${a.muted ? 'muted' : 'on'}</button><button class="btn sm" data-a="music">Music ${a.musicOn ? 'on' : 'off'}</button><button class="btn sm" data-a="captions" aria-pressed="${a.captions ? 'true' : 'false'}">Sound captions ${a.captions ? 'on' : 'off'}</button><button class="btn sm" data-a="fps">Performance stats ${this.g.showFps ? 'on' : 'off'}</button></div>
      ${this.g.showFps ? `<details class="performance-panel"><summary>Performance samples</summary><pre id="fps">${esc(this.g.performanceText ? this.g.performanceText() : 'Collecting samples…')}</pre><p class="note">CPU submission is not GPU time. Resource counts are not memory bytes. Samples remain separate while this menu is open.</p></details>` : ''}
      </details><details class="settings"><summary>Graphics</summary><h3>Graphics</h3><div class="row wrap"><button class="btn sm" data-a="gfx">Quality: ${this.g.autoQ ? 'Auto (' : ''}${['Low', 'Medium', 'High'][this.g.rend.quality]}${this.g.autoQ ? ')' : ''}</button><button class="btn sm" data-a="battery">Battery saver ${this.g.battery ? 'on' : 'off'}</button><button class="btn sm" data-a="lens">Miniature lens ${this.g.showcase && this.g.showcase.lensPref ? 'on' : 'off'}</button>${this.g.rend && this.g.rend.premium ? `<button class="btn sm" data-a="camangle">View angle: ${this.g.rend.premium.angle === 'corner' ? 'Corner (45°)' : 'Street-facing'}</button>` : ''}</div>
      </details><details class="settings"><summary>Showcase</summary><h3>Showcase</h3><div class="menu-list"><button class="btn" data-a="photo">Photo mode <small>Light, looks, lens and a shutter (P)</small></button><button class="btn" data-a="tour">Cinematic tour <small>The camera wanders your property. Tap to stop.</small></button></div>
      <p class="note">Tip: tap any customer, car or staff member to follow them and read their story.</p>
      </details><details class="settings"><summary>Start a new game</summary><h3>New game</h3><div class="menu-list"><button class="btn" data-a="new" data-v="maple-public">Maple Street tutorial</button><button class="btn" data-a="scenarios">Scenarios</button><button class="btn" data-a="sandboxSetup">Sandbox</button></div>
      </details><details class="settings"><summary>Controls</summary><h3>Controls</h3><p class="note">Drag to pan; double-tap, pinch or scroll to zoom; rotate with the side buttons (Q/E). Double-tap still zooms while a build tool is armed. On touch, press and hold then drag to place a build; a quick drag pans. Two fingers pan/zoom. Space pauses, 1-3 set speed, Esc cancels.</p>
      </details><p class="note" id="autosaveNote">${this.autosaveNote()}</p>
      <p class="note build">Build ${esc(this.g.BUILD ? this.g.BUILD.name : 'dev')} · ${esc(this.g.BUILD ? this.g.BUILD.date : '')}. Mention this when you send feedback.</p></div></div>`;
  }
  showHandbook() {
    const cost = (t) => t === TOOLS.gate && this.sim.s.secure ? gatePriceRange() : t.cost != null ? money(t.cost) : t.costPerCell != null ? money(t.costPerCell) + ' / cell' : 'No build price';
    const place = (t) => t.shape === 'tap' ? 'Press-and-hold placement' : t.shape === 'row' ? 'Press-hold-drag row' : 'Press-hold-drag area';
    const groups = CATEGORIES.map((cat) => {
      const rows = Object.entries(TOOLS).filter(([, t]) => t.cat === cat.id);
      if (!rows.length) return '';
      const items = rows.map(([k, t]) => {
        const g = guideFor(k, t);
        return '<details class="handbook-item"><summary><span><b>' + esc(t.name) + '</b><small>' + esc(cost(t)) + ' · ' + esc(place(t)) + '</small></span><span aria-hidden="true">›</span></summary>' +
          '<div class="handbook-copy"><p><b>What it does</b><br>' + esc(t.desc) + '</p><p><b>How to use it</b><br>' + esc(g.how) + '</p><p><b>Why it matters</b><br>' + esc(g.why) + '</p><p><b>When to use it</b><br>' + esc(g.when) + '</p></div></details>';
      }).join('');
      return '<section class="handbook-section"><h3>' + esc(cat.name) + '</h3>' + items + '</section>';
    }).join('');
    this.$('modal').innerHTML = '<div class="modal-bg"><div class="modal handbook"><div class="row"><h2 style="flex:1">Builder\'s handbook</h2><button class="x" data-a="modalClose" aria-label="Close">' + I.x + '</button></div>' +
      '<p class="note">Every item in the Build menu is listed here. The handbook explains the current game rules; build previews remain the final authority for whether a specific placement is valid.</p>' + groups + '</div></div>';
  }

  numberingInfo() {
    return '<p class="note">Unit numbers start with their floor, from 1xxx on F1 through 5xxx on F5.</p>';
  }
  async showSave() {
    const code = await this.g.saveCode();
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal"><div class="row"><h2 style="flex:1">Save code</h2><button class="x" data-a="modalClose" aria-label="Close">${I.x}</button></div>
      <p class="note">Use this code with this build to resume on Day ${dayOf(this.sim.s.t)} at ${fmtTime(this.sim.s.t)}.</p><textarea id="saveTa" readonly>${code}</textarea><div class="row" style="margin-top:8px"><button class="btn pri" data-a="copy">Copy</button><button class="btn" data-a="saveFile">Download file</button></div></div></div>`;
  }
  // Import: validate fully first; only a valid save reaches the confirmation, and only confirmation touches slots.
  async importSave(text, source) {
    const prep = await this.g.prepareLoad(text, { requireUnified: true });
    if (!prep.ok) {
      this.pendingImport = null;
      const message = ['save-generation','unknown-layout','retired-geometry'].includes(prep.reason) ? prep.msg
        : source === 'file' ? 'That file is not a valid save. Nothing was changed.'
        : 'That save code could not be read. Nothing was changed.';
      this.showImportError(message, source);
      return false;
    }
    this.pendingImport = prep; this.showImportConfirm(prep); return true;
  }
  showImportError(message, source) {
    const error = this.root.querySelector('#loadError');
    if (!error) { this.toast(message, 'bad'); return; }
    error.textContent = message;
    if (source === 'code') {
      const input = this.root.querySelector('#loadTa');
      input.classList.add('err');
      input.setAttribute('aria-invalid', 'true');
    }
  }
  metaLine(m) { return m ? `<b>${esc(m.name || 'Saved game')}</b> · Day ${+m.day || 1} · ${money(+m.cash || 0)}${+m.props > 1 ? ` · ${+m.props} properties` : ''}` : ''; }
  importPlan() { // exactly what the slots will hold if the import is confirmed
    const g = this.g, running = g.playing() ? g.saveMeta() : null, outgoing = g.outgoingMeta(this.contSave), kept = g.localsave.getKept();
    const keptRec = kept && kept.meta, displaced = outgoing && keptRec ? keptRec : null;
    return { running, outgoing, displaced, dropped: (displaced && g.savearchive.wouldDrop(kept)) || [], canKeep: g.localsave.ok };
  }
  showImportConfirm(prep) {
    const P = this.importPlan();
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal confirm-import"><h2>Load this save?</h2>
      <p>Incoming: ${this.metaLine(prep.meta)}.</p>
      <p>Currently running: ${P.running ? this.metaLine(P.running) : 'no game (title screen)'}.</p>
      ${!P.canKeep ? '<p class="note bad">This browser cannot store a previous game. The running game will be replaced. Make a save code first if you want to keep it.</p>'
        : P.outgoing ? `<p>Stored as your <b>previous game</b>: ${this.metaLine(P.outgoing)}.</p>` : '<p class="note">There is no current game to store.</p>'}
      ${P.canKeep && P.displaced ? `<p class="note">The existing previous game (${this.metaLine(P.displaced)}) moves to <b>Older saved games</b> in the menu; it is not deleted.${dropText(P.dropped, this)}</p>` : ''}
      <p class="note">The loaded game starts paused.</p>
      <div class="row wrap" style="margin-top:10px"><button class="btn pri" data-a="importYes">Load ${esc(prep.meta.name || 'save')}</button>${P.canKeep ? '' : '<button class="btn" data-a="saveCode">Make a save code</button>'}<button class="btn" data-a="importNo">Cancel</button></div></div></div>`;
  }
  async confirmImport() {
    const prep = this.pendingImport; this.pendingImport = null; if (!prep) return;
    if (this.g.localsave.ok) { const r = await this.g.keepCurrent(this.contSave); if (!stored(r)) { this.toast(storeFailText(r, 'nothing was loaded'), 'bad'); this.showLoad(); return; } }
    this.g.applyLoad(prep); this.closeModal(); this.sfx('confirm');
    this.toast(`Save loaded: ${prep.meta.name}, Day ${prep.meta.day}. Paused.`, 'good'); this.g.autosave();
  }
  showArchive() {
    const list = this.g.savearchive.list(), kept = this.g.localsave.getKept();
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal"><div class="row"><h2 style="flex:1">Older saved games</h2><button class="x" data-a="modalClose" aria-label="Close">${I.x}</button></div>
      <p class="note">Previous games that were replaced by a newer previous game. Restoring one keeps your current game as the previous game.</p>
      ${list.map((r, i) => `<div class="item"><div class="grow">${this.metaLine(r.meta)}${kept && kept.code === r.code ? '<br><small>Extra copy of your previous game</small>' : list.findIndex((x) => x.code === r.code) !== i ? '<br><small>Extra copy</small>' : ''}</div><button class="btn" data-a="archiveRestore" data-v="${i}">Restore</button></div>`).join('') || '<p>No older saved games.</p>'}</div></div>`;
  }
  // Restore previous game: validate, then store the outgoing game as the previous game while the game being restored
  // keeps an archive copy; only after the restored game is autosaved is that copy removed. Nothing loads if the
  // store fails, and the failure message reports what storage actually holds afterwards.
  async restoreKept() {
    const g = this.g, k = g.localsave.getKept(); if (!k) return false;
    const prep = await g.prepareLoad(k.code, { requireUnified: true }); if (!prep.ok) { this.toast('The previous game could not be loaded. Nothing was changed.', 'bad'); return false; }
    const cur = await g.outgoingRecord(this.contSave);
    if (cur) { const r = g.keepRecord(cur, true); if (!r.ok) { this.toast(storeFailText(r, 'the previous game was not restored'), 'bad'); return false; } }
    g.applyLoad(prep); this.closeModal(); this.sfx('confirm'); const m = k.meta || {};
    const msg = `Restored your previous game: ${m.name || 'Saved game'}, Day ${+m.day || 1}, ${money(+m.cash || 0)} cash.${cur ? ' The game you left is now the previous game.' : ''}`;
    this.toast(msg + (cur ? await this.settleRestore(k.code, m.name) : ''), 'good'); if (!cur) g.autosave(); return true;
  }
  // Archive restore: the displaced previous game is archived and the outgoing game kept before anything is removed;
  // the restored entry stays in Older saved games until the restored game has been autosaved.
  async restoreArchived(i) {
    const g = this.g, rec = g.savearchive.list()[i]; if (!rec) return false;
    const prep = await g.prepareLoad(rec.code, { requireUnified: true }); if (!prep.ok) { this.toast('That saved game could not be loaded. It was left in place.', 'bad'); return false; }
    if (g.savearchive.list()[i]?.code !== rec.code) { this.toast('Older saved games changed. Nothing was restored.', 'bad'); return false; }
    const cur = await g.outgoingRecord(this.contSave);
    if (cur) { const r = g.keepRecord(cur, true); if (!r.ok) { this.toast(storeFailText(r, 'nothing was restored'), 'bad'); return false; } }
    g.applyLoad(prep); this.closeModal(); this.sfx('confirm');
    this.toast(`Restored ${prep.meta.name}, Day ${prep.meta.day}.${cur ? ' Your previous game is kept.' : ''}` + await this.settleRestore(rec.code, rec.meta && rec.meta.name), 'good'); return true;
  }
  // Save the restored game, then drop its now-redundant archive copy. Says so when the copy has to stay.
  async settleRestore(code, name) {
    const g = this.g;
    if (!(await g.persistLoaded())) return ` This game could not be saved yet, so ${name || 'its earlier copy'} also stays in Older saved games.`;
    return g.savearchive.settle(code) ? '' : ` ${name || 'It'} also still appears in Older saved games as an extra copy.`;
  }
  showLoad() {
    this.$('modal').innerHTML = `<div class="modal-bg"><div class="modal"><div class="row"><h2 style="flex:1">Load game</h2><button class="x" data-a="${this.title ? 'showTitle' : 'modalClose'}" aria-label="Close">${I.x}</button></div>
      <p class="note">Paste a save code or open a .sst file made in this build.</p><textarea id="loadTa" placeholder="Paste save code" aria-describedby="loadError"></textarea><p id="loadError" class="note bad" role="alert"></p>
      <div class="row" style="margin-top:8px"><button class="btn pri" data-a="loadCode">Load code</button><button class="btn" data-a="loadFile">Open file</button><input type="file" id="loadFile" hidden></div></div></div>`;
    const x = this.root.querySelector('[data-a="showTitle"]'); if (x) x.onclick = () => this.showTitle();
  }
}
applyBorrowSettle(UI);
