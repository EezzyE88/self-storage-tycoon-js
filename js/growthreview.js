// Read-only decision for an operating career property. The caller shares its already
// validated opportunity with the existing Business Opportunity card and preview.
import {careerDriveEligible} from './careeropportunity.js';
import {investmentEvidence} from './economics.js';

export function growthReview(sim, company, offer) {
  if (!careerDriveEligible(sim, company)) return null;
  const units = sim.objs('unit');
  if (!units.some(u => u.lease)) return null;
  const section = (title, why, label, tab, heading) =>
    ({title, why, label, action: 'officeSection', value: tab, heading});
  const inspect = (title, why, obj) =>
    ({title, why, label: 'Inspect ' + (obj.type === 'unit' ? 'unit' : obj.type === 'hvac' ? 'HVAC' : obj.type), action:'reviewObject', value:obj.id});

  // A live failure takes priority over historical losses. Reuse the same
  // equipment and works() checks as the existing operating diagnostics.
  for (const type of ['gate','elevator','hvac']) {
    const obj = sim.objs(type).find(o => o.cstate === 'operating' && !sim.works(o));
    if (obj) {
      const name = {gate:'Gate', elevator:'Elevator', hvac:'HVAC'}[type];
      return obj.unpowered ? section('Check power', name + ' is without power.', 'Review power', 'operate', 'Overlays')
        : inspect('Review repair', name + ' is out of service.', obj);
    }
  }
  const unit = units.find(u => u.cstate !== 'construction' && (u.blocked || u.missing?.length || u.commercial === 'unready'));
  if (unit) {
    const product = unit.size + (unit.env === 'climate' ? ' climate-controlled' : ' standard');
    return inspect('Restore existing stock', 'Unit ' + unit.num + ' (' + product + ') ' +
      (unit.blocked || unit.missing?.length ? 'has an access or operating requirement to resolve.' : 'needs preparation before it can rent again.'), unit);
  }
  if (offer) {
    const e = offer.evidence;
    return {title:'Consider one ' + offer.size + ' standard unit', why:e.matchingLosses +
      ' matching turnaways on days ' + e.period.start + '–' + e.period.end +
      '. No matching vacancy. Future rentals are uncertain.', label:'Preview build', action:'careerDrivePreview'};
  }
  const e = investmentEvidence(sim);
  const vacant = e.products.filter(p => p.readyVacancies && p.losses).sort((a,b) => b.losses-a.losses)[0];
  if (vacant) return section('Lease existing space first', vacant.readyVacancies + ' ready now (' + vacant.size +
    (vacant.env === 'climate' ? ' climate-controlled' : ' standard') + '). ' + vacant.losses +
    ' matching turnaways on days ' + e.period.start + '–' + e.period.end + '.', 'Review asking rents','business','New-tenant rents');
  const siteMissing = e.products.some(p => ['5x5','5x10','10x10'].includes(p.size) && p.env === 'std' && p.supported && p.demandSupported && !p.unavailableStock);
  return section('Hold cash', siteMissing ? 'Recent demand supports a unit, but no suitable drive-up placement was found.'
    : 'No supported drive-up addition from observations on days ' + e.period.start + '–' + e.period.end + '. Check again as shoppers visit.',
    'Review demand','business','Your market');
}
