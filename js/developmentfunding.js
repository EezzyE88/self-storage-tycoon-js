import { cents } from './finance.js';
import { transferableSurplus } from './portfolio.js';

export function developmentFundingSources(company, site) {
  const target = company?.props[site];
  if (!target?.sim.gpCareer() || target.sim.unlimited()) return [];
  return company.props.flatMap((property, index) => {
    if (index === site || !property.sim.gpCareer() || property.sim.unlimited() || property.sim.s.t !== target.sim.s.t) return [];
    const limit = transferableSurplus(property.sim);
    return limit > 0 ? [{ index, name: property.name, limit }] : [];
  });
}

export function developmentFundingQuote(company, site, amount) {
  const target = company?.props[site];
  if (!Number.isSafeInteger(Math.round(amount * 100)) || amount <= 0 || cents(amount) !== amount) return null;
  const sources = developmentFundingSources(company, site);
  if (cents(sources.reduce((sum, source) => sum + source.limit, 0)) < amount) return null;
  let remaining = amount;
  const donors = [];
  for (const { index, name, limit } of sources) {
    if (remaining <= 0) break;
    const property = company.props[index];
    const debit = Math.min(limit, remaining);
    const after = property.sim.financialPosition({ spend: debit });
    if (after.available < 0 || after.cash < 0) return null;
    donors.push({ index, name, debit, after });
    remaining = cents(remaining - debit);
  }
  return { site, name: target.name, amount, before: target.sim.financialPosition(),
    after: target.sim.financialPosition({ spend: -amount }), donors };
}

export function postDevelopmentFunding(company, review) {
  if (!review || review.company !== company || review.quote.site !== company.active ||
      review.properties.length !== company.props.length ||
      review.properties.some((entry, index) => entry.property !== company.props[index] ||
        entry.sim !== company.props[index].sim)) return false;
  const { site, amount } = review.quote;
  const current = developmentFundingQuote(company, site, amount);
  if (!current || JSON.stringify(current) !== JSON.stringify(review.quote)) return false;

  // Validate every account before posting. Both sides use the existing internal transfer ledger category.
  const target = company.props[site].sim;
  for (const donor of current.donors) {
    company.props[donor.index].sim.money(-donor.debit, 'other', 'Transfer to ' + current.name);
    target.money(donor.debit, 'other', 'Transfer from ' + donor.name);
  }
  return true;
}
