# Module inventory and import graph

**DOC-02 | December 12, 2026 | released source `e29da8cceb7f4d9ab7af3e31590b46da569cb589` (MG-HUB-2 released and closed; tree `19c71efe7be6461d2492efeece498852e96d4da1`) | generated reference, read-only extraction.**

All 127 files under `js/` at the exact released source, with lines, blob id, imported-by and import counts, direct test-file imports, and exported names. Regenerated for DOC-02 by read-only source extraction. This is a structural inventory: it proves which files exist and how they connect, not what every function does. Modules changed after DOC-01 source `cef8ccb` are marked `post-DOC-01`.

Totals: 127 modules, 31,902 lines, 418 internal import edges. Entry point: `index.html` loads `js/main.js`.

| Module | Lines | Blob | Imported by | Imports | Test files | Exports (first 12) |
|---|---:|---|---:|---:|---:|---|
| [js/adminwork.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/adminwork.js) | 153 | `965a78e203` | 7 | 2 | 3 | ADMIN_MINUTES, ADMIN_PRUNE_DAYS, ADMIN_STATES, CONVO_WORK_OPS, adminState, adminActor, asActor, adminSeq, adminRecord, pendingAdmin, closePendingAdmin, adminBacklog (+6) |
| [js/audio.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/audio.js) | 231 | `47f27e63c9` | 1 | 0 | 2 | Audio |
| [js/bannerplace.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/bannerplace.js) | 11 | `1d47a037d6` | 1 | 0 | 2 | BANNER_GAP, bannerTop |
| [js/blueprint.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/blueprint.js) | 158 | `9ceb80b007` | 2 | 1 | 10 | lessonShell, verticalLayout, shaftHallState, verticalDone, verticalCheck, authoredPlacement, UP_ROUTE_STEPS, upRouteQuote |
| [js/borrowsettle.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/borrowsettle.js) | 74 | `3876f391e6` | 1 | 0 | 2 | BORROW_SETTLE_MS, BORROW_SETTLE_EVENTS, BORROW_SETTLE_METHODS, HUD_FINANCING_CATS, operatingNet, armBorrowSettle, borrowSettleSwallow, installBorrowSettleInput, applyBorrowSettle |
| [js/build-stamp.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/build-stamp.js) | 4 | `0616b56c53` | 1 | 0 | 1 | STAMP |
| [js/captions.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/captions.js) | 50 | `a26cfcb38e` | 1 | 0 | 1 | CAPTION_PRIORITY, layoutCaptions, edgePoint |
| [js/career.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/career.js) | 23 | `5c0b08dfc3` | 6 | 3 | 32 | careerEligibility, portfolioCareer |
| [js/careerhud.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/careerhud.js) | 17 | `98f0e0662b` | 1 | 0 | 1 | careerGoalPresentation |
| [js/careeropportunity.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/careeropportunity.js) | 102 | `fe08f8bfc0` | 4 | 2 | 4 | careerDriveEligible, reachable, driveSiteSearch, careerDriveOpportunity |
| [js/careerscale.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/careerscale.js) | 45 | `cd8611ce96` | 4 | 0 | 1 | marketReach, shopperReach, scaleWork, capacityNeeded |
| [js/cedarcreek.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/cedarcreek.js) | 110 | `3bff5a645c` | 3 | 1 | 6 | CEDAR_LAYOUT, CEDAR_SITE, CEDAR_FRONTAGE, CEDAR_AISLES, CEDAR_CORE, CEDAR_TARGETS, CEDAR_START, CEDAR_PADS, CEDAR, cedarTargetShape, cedarSiteOk, cedarApron |
| [js/climateavailability.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/climateavailability.js) | 59 | `6ec05872b1` | 3 | 0 | 3 | CLIMATE_SNAPSHOT_LIMIT, climateInventory, climateCauseKey, climateInventoryText, climateRemedy, validClimateSnapshot, climateSuggestion, climateSuggestionText |
| [js/cloud.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/cloud.js) | 40 | `7d1194adf5` | 1 | 0 | 1 | cloud |
| [js/comeback.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/comeback.js) | 154 | `e93d019c8f` | 12 | 1 | 9 | COMEBACK_GOALS, isComeback, isCedar, cedarGoals, cedarCashMet, targetUnits, unitInService, targetInService, targetLeased, cedarCash, cedarDemand, comebackProgress (+5) |
| [js/companygoals.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/companygoals.js) | 247 | `88b032b87a` | 3 | 0 | 14 | companyGoalsEnabled, companyGoalLevelOffer, companyGoals, toggleCompanyGoalPin, claimCompanyGoal, spendCompanyGoalCredit, recordedCredits, recordCareerCrossing, focusOptions, chooseFocus |
| [js/complaints.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/complaints.js) | 129 | `3157551345` | 2 | 2 | 9 | COMPLAINTS, complaintKey, canonComplaintKey, supportedFloor, reportedTarget, complaintType, complaintContext, diagnoseComplaint, diagnoseRequest, reviewRemedy |
| [js/customeraccounts.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/customeraccounts.js) post-DOC-01 | 76 | `f7b18605f1` | 7 | 0 | 6 | HISTORY_LIMIT, customerHistory, ensureCustomerAccounts, returningAccount |
| [js/dailyops.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/dailyops.js) post-DOC-01 | 296 | `91cf32fab8` | 4 | 6 | 2 | ROUND_HOURS, ROUND_MIN, SERVICE_WEAR, opsState, validOps, turnedAway, dailyBrief, teamLoad, roundOn, managerRound, serviceable, bookService (+9) |
| [js/data.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/data.js) | 168 | `284e245bef` | 59 | 1 | 145 | MIN_PER_DAY, TICKS_PER_SEC_1X, BILLING_CYCLE_DAYS, OFFICE_HOURS, ACCESS_HOURS, ROUTINE_VISIT_CHANCE, FLOOR_H, G, VEH_GROUND, PED_GROUND, SIZES, SIZE_KEYS (+13) |
| [js/delegation.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/delegation.js) | 21 | `232168d160` | 5 | 2 | 0 | DELEGATED_HOURS, POLICY_MINUTES, availableDelegate, chargeStaffMinutes |
| [js/designer.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/designer.js) | 64 | `408f037230` | 1 | 3 | 3 | Designer |
| [js/developmentfunding.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/developmentfunding.js) | 50 | `b06a151f85` | 1 | 2 | 1 | developmentFundingSources, developmentFundingQuote, postDevelopmentFunding |
| [js/developmentstages.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/developmentstages.js) | 67 | `a737cb2772` | 1 | 5 | 1 | developmentStages |
| [js/durablesave.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/durablesave.js) | 198 | `dbadaa03a5` | 2 | 1 | 2 | checkpointRecord, checkpointOrder, recoverCheckpoints, recoverExitJournal, indexedCheckpointStore, createDurableSave |
| [js/economics.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/economics.js) | 316 | `0800096f15` | 11 | 6 | 7 | EVIDENCE_MIN, staffLedger, ownerLedger, staffWorkCategories, operations, diagnostics, staffingEvidence, planDailyCost, investmentEvidence, demandEvidenceText, investment, paybackEvidenceNote (+2) |
| [js/feedbackcopy.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/feedbackcopy.js) | 80 | `5f6a79cd00` | 1 | 0 | 1 | complaintCopy, requestCopy |
| [js/finance.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/finance.js) | 132 | `56a3dd4823` | 12 | 1 | 46 | FINANCIAL_MINUTE, cents, financialTime, financeState, committed, firstFinancialDay, routine, termBalanceFloor, termInstallment, acquisitionLoanInterest, termPayments, reserve (+8) |
| [js/fo1catalogue.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/fo1catalogue.js) | 19 | `b62a6ea661` | 3 | 4 | 35 | catalogueScenario, catalogueMaple, catalogueStarter, cataloguePurchase |
| [js/fo1demos.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/fo1demos.js) | 14 | `2c09200317` | 1 | 2 | 8 | foDemo, foOakRidge |
| [js/fo1openings-data.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/fo1openings-data.js) | 976 | `8cebe47e9a` | 1 | 0 | 0 | openings |
| [js/fo1openings.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/fo1openings.js) | 73 | `3a73abf33c` | 4 | 5 | 0 | installOpening, finishOpening, seedTurnaroundDirt |
| [js/fo1replay.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/fo1replay.js) | 74 | `373edd5b2c` | 1 | 2 | 2 | replayFacility |
| [js/frontage.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/frontage.js) | 221 | `01ca3edae0` | 5 | 0 | 4 | MAPLE_PUBLIC, publicDrive, registerFrontage, frontageOf, knownLayout, layoutIds, validateFrontage, MAPLE_FRONTAGE |
| [js/fx.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/fx.js) | 104 | `326dc49d8e` | 1 | 1 | 0 | WorldFX |
| [js/gateaccess.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/gateaccess.js) | 128 | `190030a733` | 3 | 2 | 7 | normalizeGateAccess, registerGateAccess, unregisterGateAccess, primaryGateId, gateConnection, gateQueue, gateServing, enqueueGate, shiftGate, setGateServing, removeGateAgent, gateStatus |
| [js/gp11mgmt.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/gp11mgmt.js) post-DOC-01 | 231 | `749aa5b565` | 2 | 4 | 2 | rollSnapshot, monthReviewExtras, REVIEW_DAYS, DECISION_NAMES, managementDecisions, decisionLifecycle, act_decision, decisionBefore, decisionAfter, decisionDigest, demandNote, MOVEOUT_RULES (+6) |
| [js/growthreview.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/growthreview.js) | 46 | `7bf5bb7b70` | 2 | 2 | 1 | growthReview |
| [js/handbook.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/handbook.js) | 51 | `d1dc060097` | 1 | 0 | 0 | BUILD_GUIDE, guideFor |
| [js/harborview.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/harborview.js) | 238 | `c7334b9dc2` | 3 | 3 | 2 | HV_GROUPS, HV_CREWS, HV_RUSH, HV_WINTER, HV_BAYS, isHarborview, harborGroup, harborviewSetup, HARBORVIEW_KIT |
| [js/harborviewsite.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/harborviewsite.js) | 50 | `9f7f5aa668` | 1 | 2 | 1 | HV_SITE_LAYOUT, HARBORVIEW_SITE |
| [js/hub.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/hub.js) post-DOC-01 | 142 | `ac62a0a3a2` | 2 | 3 | 1 | HUB_CATALOGUE, HUB_ACTIVITIES, hubActivityFor, recoverHub, hubClaimed, cartForJob, cartHome, cartJobCheck, cartJobs, startCartJob, leaveCartJob, finishCartJob |
| [js/hubplay.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/hubplay.js) post-DOC-01 | 784 | `f3f9bac765` | 1 | 2 | 0 | enterFirstPerson, hubSettings, saveHubSettings, hubRecords |
| [js/hubprefs.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/hubprefs.js) post-DOC-01 | 24 | `268a5f7a31` | 3 | 0 | 1 | hubSettings, saveHubSettings, hubRecords, noteRecord |
| [js/hvacdecision.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/hvacdecision.js) | 39 | `42449a2f3d` | 1 | 0 | 1 | hvacRepairOutlook, hvacRepairOutlookText |
| [js/inspectionpresentation.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/inspectionpresentation.js) | 36 | `56675a9e62` | 1 | 1 | 1 | InspectionPresentation |
| [js/investmentprogress.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/investmentprogress.js) | 177 | `ff37bd6ce1` | 2 | 2 | 4 | investmentProgress, actIIProgress, investmentText, GRAD_TRANSITION, gradProgress, REMINDER_DAYS, STATEMENT_POINTER, businessProgressHtml, investmentCheckin, investmentCheckinHtml |
| [js/investmentresults.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/investmentresults.js) | 99 | `9136aeda82` | 4 | 1 | 1 | recordUnitBuild, latestCompletedGroup, dropUnitBuild, noteUnitRent, noteUnitsRemoved, noteBuildCredit, unitBuildRecord |
| [js/kitscenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/kitscenarios.js) | 564 | `477ae7a6a8` | 2 | 6 | 5 | addTenant, KIT_SCENARIOS, makeKitScenario |
| [js/kitsites.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/kitsites.js) | 185 | `0b7f16f453` | 2 | 3 | 1 | GO_SITE_LAYOUT, SS_SITE_LAYOUT, CN_SITE_LAYOUT, KIT_SITES, paintSite, fitOutSite |
| [js/kitui.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/kitui.js) | 108 | `a80973feb1` | 2 | 5 | 4 | kitFmt, kitCardKey, kitCardHtml, kitEndHtml, readKitRecords, recordKitResult, kitRecordLine, kitMenuCard |
| [js/localsave.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/localsave.js) | 78 | `2c36702fc7` | 1 | 2 | 35 | claimCheckpointWriter, createExitJournal, exitJournalRecords, localsave |
| [js/main.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/main.js) | 909 | `4b70608971` | 0 | 25 | 0 | modeLabel |
| [js/maple.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/maple.js) | 138 | `293a91641a` | 3 | 5 | 216 | makeMaple, makePublicMaple, makeEmptyLot |
| [js/mapleaccess.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/mapleaccess.js) | 194 | `e45a011ae2` | 9 | 2 | 14 | recessed, pocket, publicBay, staffLanding, pedestrianEdge, vehicleEdge, accessState, lostMapleAccess, classicOfficeWalkingField, classicOfficeParking, classicOfficeAccess, classicOfficeGates (+8) |
| [js/mgmtviews.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/mgmtviews.js) | 128 | `2e154fea32` | 1 | 3 | 3 | PANEL_VIEWS, PANEL_OF_TITLE, attentionItems, stripHtml, fullListHtml, switcherHtml, panesHtml |
| [js/moveout.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/moveout.js) post-DOC-01 | 257 | `899367ce92` | 3 | 2 | 7 | MG01_CADENCE, recoverMoveOut, noteMoveOutJob, moveOutClaimed, moveOutCheck, startMoveOut, leaveMoveOut, finishMoveOut, MOVEOUT_DEBRIS, moveOutVacated, MG01_REWARD, moveOutRewardBasis (+4) |
| [js/moveoutfp.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/moveoutfp.js) post-DOC-01 | 427 | `d5e7743491` | 1 | 1 | 0 | moveOutActivity |
| [js/moveoutplay.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/moveoutplay.js) | 137 | `f6dd6f45e8` | 1 | 0 | 0 | playMoveOut |
| [js/newscenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/newscenarios.js) | 167 | `b1d7d05cc4` | 1 | 8 | 0 | RATE_RESET_VARIANTS, makeRateReset, FREIGHT_VARIANTS, makeFreightLift, CAMPUS_VARIANTS, RUSH_DAYS, makeCampus |
| [js/newscenarioui.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/newscenarioui.js) | 41 | `0208246d11` | 1 | 1 | 3 | holdLine, rushLine, scenarioRulesHtml |
| [js/officeexpansion.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/officeexpansion.js) | 53 | `d509194d18` | 2 | 0 | 0 | expandOffice |
| [js/officepanel.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/officepanel.js) | 44 | `918ca1ce0d` | 1 | 3 | 3 | officePanelState |
| [js/openhouse.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/openhouse.js) | 195 | `24bea6e7f8` | 1 | 1 | 0 | OPEN_HOUSE_SOURCE, OpenHousePresentation |
| [js/openingguide.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/openingguide.js) | 194 | `7d3867ddeb` | 2 | 3 | 4 | OFFICE_LANDING_HINT, openNeeds, officeSiteStep, explainOfficeRefusal, openingSteps, openingStepsNote |
| [js/performance.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/performance.js) | 34 | `f394e915e8` | 1 | 0 | 2 | PerformanceStats |
| [js/placeableops.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/placeableops.js) | 77 | `74968452f6` | 1 | 4 | 0 | analyzePlaceableRemoval |
| [js/portfolio.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/portfolio.js) | 315 | `95b01d1555` | 2 | 8 | 5 | liveIssue, propertyFacts, companyPosition, transferableSurplus, reserveSupport, SORTS, sortOrder, monthlyFocus, UNDERPERFORM, propertyNeeds, needsAttention, capitalOptions (+3) |
| [js/post.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/post.js) | 106 | `9583257d75` | 1 | 0 | 0 | PostFX, LOOK_NAMES |
| [js/pricingguidance.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/pricingguidance.js) | 44 | `0ceaeff2fd` | 1 | 2 | 1 | priceAdviceText, pricingActivity, pricingActivityHtml |
| [js/pricingpolicy.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/pricingpolicy.js) post-DOC-01 | 292 | `21d7de7ee7` | 5 | 5 | 2 | STEP, STRATEGIES, STRATEGY_IDS, REVIEW_POLICIES, REVIEW_IDS, policyScope, normalizePP, ensurePP, activeStrategy, bandsOn, ppNote, qualityIssues (+12) |
| [js/pricingpolicyui.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/pricingpolicyui.js) | 163 | `bca3ef6445` | 1 | 1 | 1 | ppPreviewMode, strategyCardHtml, showPlanReview, showDelegateReview, showReviewPolicyReview, showManualOverride, confirmPP, ppAction |
| [js/progression.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/progression.js) | 101 | `407dab4443` | 3 | 2 | 2 | MILESTONE_REQUIREMENTS, scenarioMilestoneLabel, claimableGoals, goalNoticeName, careerSnapshot, careerExplanation, ProgressNotices |
| [js/propertyprojects.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/propertyprojects.js) | 83 | `972d888d37` | 4 | 2 | 5 | PROJECTS, normalizeProjects, authoredYard, projectStatus, projectOffers, matchesProject, startProject, reconcileProject, projectLease |
| [js/propertysales.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/propertysales.js) | 259 | `c7dc02ad38` | 4 | 2 | 6 | propertyCondition, recordAcquiredFacility, closeInvestmentDay, recordFinishedImprovement, recordUnitRenovation, eligibleImprovementCost, calculateSale, saleBlock, investmentSummary, quotePropertySale, settlePropertySale, validPropertySales |
| [js/redevelopment-buildout.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/redevelopment-buildout.js) | 199 | `ce026ec8e9` | 2 | 3 | 1 | REDEVELOPMENT_BUILDOUT_SCENARIOS, BUILDOUT_VARIANTS, buildoutVariant, makeRedevelopmentBuildout |
| [js/redevelopment-frontage.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/redevelopment-frontage.js) | 72 | `196f3aede0` | 1 | 1 | 0 | frontageLayouts |
| [js/redevelopment-portfolio.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/redevelopment-portfolio.js) | 181 | `7ceb53fe0d` | 1 | 1 | 0 | portfolioDesigns, portfolioLayouts |
| [js/redevelopment-yards.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/redevelopment-yards.js) | 80 | `8c7c24a06d` | 1 | 1 | 0 | yardLayouts |
| [js/regulations.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/regulations.js) | 154 | `15fe0396b6` | 0 | 0 | 1 | LIMITATION_REVIEW, REGULATIONS, regulationFor |
| [js/reinvestment.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/reinvestment.js) | 361 | `4e0c90d89a` | 5 | 7 | 2 | SECURITY_RISK, DONOR_VACANT_DAYS, developmentScope, productStates, confounders, renovationQuote, driveExpansion, developmentOptions, normalizeDevLog, recordDevelopment, noteDevRent, noteDevCancelled (+1) |
| [js/releaseguard.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/releaseguard.js) | 30 | `42f038d383` | 1 | 0 | 1 | RELEASE_GUARD_MS, createReleaseGuard |
| [js/removal.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/removal.js) | 145 | `44582f156b` | 3 | 3 | 1 | assetTypeName, assetLabel, idleCorralCarts, removalTarget, applyRemovalState, analyzeRemoval |
| [js/render.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/render.js) post-DOC-01 | 1994 | `4e3d3029f3` | 1 | 9 | 2 | Renderer |
| [js/reporting.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/reporting.js) | 22 | `07c486e921` | 8 | 0 | 1 | rollingShopperPeriod, validPeriod, periodText, lossesInPeriod, monthlyReportPeriods |
| [js/rescueoperations.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/rescueoperations.js) | 40 | `bc92824828` | 2 | 2 | 2 | normalizeRescueOperation, rescueVacancies, rescuePricing, chooseRescuePricing, recordRescueLease, rescueResults |
| [js/reservewait.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/reservewait.js) | 125 | `ff93eb18a2` | 1 | 3 | 7 | sandboxReserveQuote, reserveQuote, ReserveWait |
| [js/retail.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/retail.js) | 1024 | `cbad1bb8bc` | 6 | 6 | 6 | RETAIL, LINES, LINE_IDS, roomText, KIT_TEMPLATES, unitsLabel, fmtC, retailBlocked, shopOpen, retailRand, defaultReserve, newShop (+69) |
| [js/retailvisits.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/retailvisits.js) | 200 | `abcb6d49f0` | 3 | 2 | 2 | VISITS, RETAIL_KINDS, isRetailKind, officeBound, eventLabel, visitStops, publicShop, retailOn, retailVisitDay, retailTenantEvent, retailLoss, shopTripStart (+10) |
| [js/savearchive.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/savearchive.js) | 77 | `bbb9ef7b20` | 1 | 1 | 35 | ARCHIVE_MAX, savearchive |
| [js/savegeneration.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/savegeneration.js) | 9 | `3ac8405c3b` | 4 | 0 | 4 | SAVE_GENERATION, SAVE_KEYS |
| [js/scenariocatalog.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenariocatalog.js) post-DOC-01 | 164 | `65a5133b50` | 2 | 0 | 3 | ORDER, GROUPS, LEVELS, LEVEL_NOTE, VARIETY, EACH_RUN, eachRunLine, CATALOG, NEXT, WARMUP, maxStars, nextChallenge (+3) |
| [js/scenariokit.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenariokit.js) | 203 | `5e9cc58dcf` | 7 | 1 | 2 | registerKit, kitDef, isKit, KIT_VERSION, kitRand, seedRand, runSeed, kitState, kitMetric, addMod, applyMods, modsFor (+11) |
| [js/scenarioresults.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenarioresults.js) post-DOC-01 | 128 | `33cfd7e8ed` | 6 | 2 | 4 | RESULT_VERSION, stampScenarioStart, SCORE, scoreCount, resultCheck, validScenarioResult, ensureScenarioResult, CLASSIC_REC_KEY, readClassicRecords, resultKey, recordScenarioResult, WIN_TITLE (+6) |
| [js/scenarioresultsui.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenarioresultsui.js) | 76 | `9891359345` | 1 | 2 | 1 | starRow, goalValue, finalGoalsHtml, daysTile, scenarioEndHtml, noResultHtml, classicMenuRecord |
| [js/scenariorules.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenariorules.js) | 95 | `f010260db5` | 2 | 1 | 4 | scenarioRules, demandFactor, turnWorkFactor, turnoverWork, makeReadyCapMin, elevatorCabs, elevatorInService, cashText, hourlyTick, closeDay, crewSummary, scenarioMetric (+3) |
| [js/scenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenarios.js) | 298 | `3167e12628` | 7 | 12 | 156 | SCENARIOS, PLAYABLE_SCENARIOS, makeScenario, makeComeback, makeCedarCreek, SB_PRESETS, sbDefaults, makeSandbox, scenarioProgress, modeLabel, sandboxName |
| [js/scenarioselectui.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenarioselectui.js) | 99 | `f348af2760` | 1 | 4 | 1 | allRecords, ruleLines, holdLines, scenarioListHtml, scenarioDetailHtml, nextChallengeHtml |
| [js/sdk-frontage.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sdk-frontage.js) | 15 | `75436ddd8c` | 1 | 1 | 0 | frontagePackages, frontageSurface |
| [js/sdk-layout.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sdk-layout.js) | 158 | `53bf8c9ed9` | 2 | 4 | 8 | build, driveRow, interiorWing, designerAction, replayLayout, auditLayout, exampleLayout, mixedLayout, catalogueLayout, fiveFloorLayout |
| [js/sdk-scenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sdk-scenarios.js) | 146 | `320691a25e` | 2 | 7 | 9 | catalogueIds, openCatalogue, composeScenario, simulateScenario |
| [js/seasons.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/seasons.js) | 295 | `cd60862bc6` | 3 | 0 | 1 | YEAR, SEASONS, doyOf, calendar, seasonStart, REGIONS, regionOf, WEATHER, LEGACY_WET, wetChance, weatherDay, kindAt (+17) |
| [js/security.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/security.js) | 454 | `134e9dc380` | 4 | 3 | 35 | GATE_BUILD_PRICES, STEPS, gateGeom, validGate, validSecurity, buildSecurity, driveStep, boundaryLane, planArea, planGate, laneNear, updatePanels (+9) |
| [js/securityline.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/securityline.js) | 183 | `6540697727` | 6 | 1 | 1 | lineRow, fenceRow, publicRows, yardRows, isGateLane, linePolyline, currentLine, lineState, splitAt, hasPublicLot, sideFor, secureSide (+15) |
| [js/shopfloor.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/shopfloor.js) | 128 | `b63a2d994f` | 3 | 0 | 1 | HALF, FX_SIZE, WALL_KINDS, officeFrame, cellU, cellV, fixedCells, fxCells, checkLayout, autoPlace |
| [js/shopui.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/shopui.js) | 246 | `2bbd2efab5` | 1 | 6 | 6 | SHOP_TABS, shopRowHtml, shopModalHtml, shopClick |
| [js/shopview.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/shopview.js) | 228 | `ab8faf786e` | 1 | 2 | 0 | ShopPresentation |
| [js/showcase.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/showcase.js) | 481 | `3d23ed6ef4` | 1 | 8 | 0 | installShowcase, SHOW_ICONS |
| [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sim.js) post-DOC-01 | 4779 | `1c8db9c3f2` | 12 | 48 | 219 | LIFT_WAIT, productKey, fmtTime, dayOf, newState, Sim |
| [js/simulation-worker.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/simulation-worker.js) | 11 | `23578370ef` | 0 | 1 | 0 | (none; side-effect or default) |
| [js/startup.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/startup.js) | 23 | `e23a376f07` | 1 | 0 | 1 | createStartupRenderer |
| [js/status.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/status.js) | 27 | `21ea353232` | 3 | 1 | 5 | unitStatus, UNIT_STATUS, loadingStatus |
| [js/supplies.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/supplies.js) | 52 | `41edaa1c88` | 2 | 2 | 1 | SUPPLIES, normalizeSupplies, suppliesBlocked, suppliesActive, basketTerms, sellAtCounter, suppliesSummary |
| [js/sustainablegrowth.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sustainablegrowth.js) | 36 | `fc5b80cccd` | 1 | 2 | 1 | recurringPosition, sustainableGrowth |
| [js/tutorial.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/tutorial.js) | 811 | `c0f791dd5a` | 5 | 9 | 74 | ctx, upstairsReady, act4Eligible, authorAct4Account, financingReview, BEATS, BEAT_ALIASES, LEGACY_BEATS, beatIndex, tutBeatIndex, syncTutBeat, beatOwnsRequest (+17) |
| [js/ui.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/ui.js) post-DOC-01 | 5186 | `3f2da8a8ef` | 2 | 74 | 149 | guideLabelPlacement, storeFailText, AD_RESULT_SCOPE, adBreakEvenText, floorName, completeText, MILESTONES, UI |
| [js/unitnumbering.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/unitnumbering.js) | 107 | `168be8a112` | 6 | 0 | 4 | NUMBERING_VERSION, floorStart, freshNumbering, numberCapacity, allocateNumber, reserveNumbers, nameUnit, tutorialUnit, currentUnitLabel, validateNumbering, normalizeNumbering |
| [js/unitupgrades.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/unitupgrades.js) | 160 | `94c9a1ed62` | 4 | 1 | 9 | LIGHTING, UPGRADE, upgradesEnabled, retrofitEligible, unitOccupied, exteriorRetrofitEligible, upgradeEligible, mountedOn, mountFor, attachmentCoverage, upgradeStamp, addUpgrades (+2) |
| [js/upperfloor.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/upperfloor.js) post-DOC-01 | 35 | `1b5936a516` | 3 | 1 | 1 | UPPER_MODES, upperMode, upperFloorDiscount, isUpper, upperAsk, upperPricingSummary |
| [js/vehiclegeometry.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/vehiclegeometry.js) | 27 | `eea10b825f` | 2 | 0 | 6 | vehicleDimensions, vehicleFootprint, overlaps, overlapArea |
| [js/version.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/version.js) | 49 | `f6c9eb119a` | 1 | 1 | 2 | UNVERIFIED_NAME, parseSourceIdentity, BUILD |
| [js/vertical.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/vertical.js) | 173 | `9de4ffc1e3` | 4 | 3 | 14 | MAX_FLOORS, floorCount, ensureFloors, served, verticalPlan, beginVertical, tickVertical, verticalRefund, cancelVertical, sweepElevator, freightPath, EVIDENCE_MIN (+2) |
| [js/walks.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/walks.js) | 201 | `68d971fefe` | 5 | 4 | 4 | WALK_FREQ, WALK_FREQ_LABEL, WALKERS, WALK_ITEM_TYPES, WALK_START_MIN, walkFreq, walkWho, walkDue, walkOpen, walkWorker, walkCheckpoints, walkReach (+5) |
| [js/workreport.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/workreport.js) | 55 | `41ddccd1af` | 4 | 2 | 2 | ensureWorkReport, recordWorkCategory, recordTaskMinutes, recordWork, recordPayroll, workingYard |
| [js/worktime.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/worktime.js) | 14 | `6513698e79` | 13 | 0 | 9 | OFFICE_SERVE_MIN, toMin, fromMin, fmtHours |
| [js/yardinfill.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/yardinfill.js) | 32 | `ad4b8e30e0` | 1 | 1 | 2 | yardInfill |
| [js/yardloop.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/yardloop.js) | 120 | `48d742fdfd` | 4 | 4 | 9 | normalizeYardLoop, yardFocus, yardLease, yardProgress, updateYardLoop, yardInventory, yardQuote, yardChoices |

## Import graph

adminwork.js -> delegation.js, worktime.js
blueprint.js -> data.js
career.js -> comeback.js, data.js, finance.js
careeropportunity.js -> data.js, economics.js
cedarcreek.js -> frontage.js
comeback.js -> cedarcreek.js
complaints.js -> climateavailability.js, vertical.js
dailyops.js -> data.js, delegation.js, economics.js, pricingpolicy.js, workreport.js, worktime.js
data.js -> vehiclegeometry.js
delegation.js -> data.js, worktime.js
designer.js -> data.js, sdk-layout.js, sdk-scenarios.js
developmentfunding.js -> finance.js, portfolio.js
developmentstages.js -> careerscale.js, data.js, economics.js, reinvestment.js, vertical.js
durablesave.js -> savegeneration.js
economics.js -> adminwork.js, data.js, finance.js, reporting.js, retail.js, worktime.js
finance.js -> data.js
fo1catalogue.js -> maple.js, redevelopment-buildout.js, scenarioresults.js, scenarios.js
fo1demos.js -> fo1catalogue.js, scenarios.js
fo1openings.js -> fo1openings-data.js, redevelopment-frontage.js, redevelopment-portfolio.js, redevelopment-yards.js, sdk-frontage.js
fo1replay.js -> data.js, sim.js
fx.js -> data.js
gateaccess.js -> mapleaccess.js, securityline.js
gp11mgmt.js -> dailyops.js, data.js, pricingpolicy.js, upperfloor.js
growthreview.js -> careeropportunity.js, economics.js
harborview.js -> customeraccounts.js, data.js, scenariokit.js
harborviewsite.js -> data.js, frontage.js
hub.js -> data.js, moveout.js, worktime.js
hubplay.js -> data.js, hubprefs.js
inspectionpresentation.js -> walks.js
investmentprogress.js -> investmentresults.js, status.js
investmentresults.js -> reinvestment.js
kitscenarios.js -> customeraccounts.js, data.js, fo1openings.js, kitsites.js, scenariokit.js, sim.js
kitsites.js -> data.js, frontage.js, unitnumbering.js
kitui.js -> progression.js, scenariocatalog.js, scenariokit.js, scenarioresults.js, scenarios.js
localsave.js -> durablesave.js, savegeneration.js
main.js -> audio.js, career.js, cloud.js, companygoals.js, data.js, designer.js, durablesave.js, finance.js, fo1catalogue.js, fo1demos.js, localsave.js, maple.js, performance.js, propertysales.js, releaseguard.js, render.js, savearchive.js, scenarios.js, security.js, showcase.js, sim.js, startup.js, tutorial.js, ui.js, version.js
maple.js -> data.js, fo1openings.js, mapleaccess.js, sim.js, unitnumbering.js
mapleaccess.js -> data.js, frontage.js
mgmtviews.js -> dailyops.js, sim.js, walks.js
moveout.js -> data.js, worktime.js
moveoutfp.js -> hubprefs.js
newscenarios.js -> customeraccounts.js, data.js, fo1openings.js, harborview.js, harborviewsite.js, kitsites.js, scenariokit.js, sim.js
newscenarioui.js -> scenariorules.js
officepanel.js -> adminwork.js, data.js, worktime.js
openhouse.js -> data.js
openingguide.js -> data.js, mapleaccess.js, securityline.js
placeableops.js -> gateaccess.js, mapleaccess.js, removal.js, securityline.js
portfolio.js -> career.js, careeropportunity.js, economics.js, finance.js, growthreview.js, propertysales.js, reinvestment.js, reporting.js
pricingguidance.js -> data.js, reporting.js
pricingpolicy.js -> adminwork.js, career.js, data.js, delegation.js, reporting.js
pricingpolicyui.js -> pricingpolicy.js
progression.js -> career.js, comeback.js
propertyprojects.js -> comeback.js, economics.js
propertysales.js -> adminwork.js, finance.js
redevelopment-buildout.js -> customeraccounts.js, data.js, sim.js
redevelopment-frontage.js -> data.js
redevelopment-portfolio.js -> data.js
redevelopment-yards.js -> data.js
reinvestment.js -> careeropportunity.js, data.js, economics.js, finance.js, reporting.js, tutorial.js, unitupgrades.js
removal.js -> data.js, gateaccess.js, mapleaccess.js
render.js -> comeback.js, data.js, mapleaccess.js, openhouse.js, seasons.js, shopview.js, status.js, unitupgrades.js, walks.js
rescueoperations.js -> comeback.js, propertyprojects.js
reservewait.js -> comeback.js, data.js, yardloop.js
retail.js -> adminwork.js, data.js, delegation.js, retailvisits.js, shopfloor.js, worktime.js
retailvisits.js -> data.js, retail.js
savearchive.js -> savegeneration.js
scenariokit.js -> data.js
scenarioresults.js -> comeback.js, scenariokit.js
scenarioresultsui.js -> progression.js, scenarioresults.js
scenariorules.js -> data.js
scenarios.js -> cedarcreek.js, comeback.js, customeraccounts.js, data.js, fo1openings.js, harborview.js, kitscenarios.js, maple.js, newscenarios.js, redevelopment-buildout.js, sim.js, unitnumbering.js
scenarioselectui.js -> kitui.js, scenariocatalog.js, scenarioresults.js, scenarios.js
sdk-frontage.js -> data.js
sdk-layout.js -> data.js, fo1replay.js, security.js, sim.js
sdk-scenarios.js -> customeraccounts.js, data.js, fo1catalogue.js, kitscenarios.js, scenarios.js, sdk-layout.js, sim.js
security.js -> data.js, securityline.js, vehiclegeometry.js
securityline.js -> data.js
shopui.js -> data.js, economics.js, retail.js, retailvisits.js, shopfloor.js, worktime.js
shopview.js -> retail.js, shopfloor.js
showcase.js -> bannerplace.js, data.js, fx.js, post.js, sim.js, tutorial.js, ui.js, yardloop.js
sim.js -> adminwork.js, careerscale.js, climateavailability.js, comeback.js, companygoals.js, complaints.js, customeraccounts.js, dailyops.js, data.js, delegation.js, economics.js, finance.js, frontage.js, gateaccess.js, gp11mgmt.js, hub.js, investmentresults.js, mapleaccess.js, moveout.js, officeexpansion.js, openingguide.js, placeableops.js, pricingpolicy.js, propertyprojects.js, propertysales.js, reinvestment.js, removal.js, reporting.js, rescueoperations.js, retail.js, retailvisits.js, savegeneration.js, scenariokit.js, scenarioresults.js, scenariorules.js, seasons.js, security.js, securityline.js, supplies.js, tutorial.js, unitnumbering.js, unitupgrades.js, upperfloor.js, vertical.js, walks.js, workreport.js, worktime.js, yardloop.js
simulation-worker.js -> sdk-scenarios.js
status.js -> data.js
supplies.js -> data.js, finance.js
sustainablegrowth.js -> careerscale.js, finance.js
tutorial.js -> blueprint.js, career.js, data.js, economics.js, finance.js, investmentprogress.js, investmentresults.js, mapleaccess.js, unitnumbering.js
ui.js -> adminwork.js, blueprint.js, borrowsettle.js, captions.js, career.js, careerhud.js, careeropportunity.js, careerscale.js, cedarcreek.js, climateavailability.js, comeback.js, companygoals.js, complaints.js, dailyops.js, data.js, developmentfunding.js, developmentstages.js, economics.js, feedbackcopy.js, finance.js, gp11mgmt.js, growthreview.js, handbook.js, harborview.js, hub.js, hubplay.js, hubprefs.js, hvacdecision.js, inspectionpresentation.js, investmentprogress.js, kitui.js, mgmtviews.js, moveout.js, moveoutfp.js, moveoutplay.js, newscenarioui.js, officeexpansion.js, officepanel.js, openingguide.js, portfolio.js, pricingguidance.js, pricingpolicy.js, pricingpolicyui.js, progression.js, propertyprojects.js, propertysales.js, reinvestment.js, removal.js, reporting.js, rescueoperations.js, reservewait.js, retail.js, scenariokit.js, scenarioresults.js, scenarioresultsui.js, scenarios.js, scenarioselectui.js, seasons.js, security.js, securityline.js, shopui.js, sim.js, status.js, supplies.js, sustainablegrowth.js, tutorial.js, unitupgrades.js, upperfloor.js, vertical.js, walks.js, workreport.js, worktime.js, yardinfill.js, yardloop.js
unitupgrades.js -> data.js
upperfloor.js -> data.js
version.js -> build-stamp.js
vertical.js -> data.js, investmentresults.js, unitnumbering.js
walks.js -> data.js, mapleaccess.js, workreport.js, worktime.js
workreport.js -> data.js, worktime.js
yardinfill.js -> comeback.js
yardloop.js -> comeback.js, data.js, propertyprojects.js, reporting.js

## Unreferenced by other modules

Modules no other `js/` module imports (entry points, workers, deploy stamp, or modules used only by tests/tools). Not a dead-code finding: workers and HTML entries load by URL.

`js/main.js`, `js/regulations.js`, `js/simulation-worker.js`
