const PLANS = {
  silver: {
    key: 'silver',
    name: 'Silver',
    maxProperties: 2,
    canShowcase: false,
    canAdvertise: false,
    allowHostel: true,
    prices: { month: 13500, year: 149900 }, // amounts in paise (INR)
    displayPrices: { month: 135, year: 1499 }
  },
  gold: {
    key: 'gold',
    name: 'Gold',
    maxProperties: 5,
    canShowcase: true,
    canAdvertise: true,
    allowHostel: true,
    prices: { month: 29900, year: 299900 },
    displayPrices: { month: 299, year: 2999 }
  },
  diamond: {
    key: 'diamond',
    name: 'Diamond',
    maxProperties: 12,
    canShowcase: true,
    canAdvertise: true,
    allowHostel: true,
    prices: { month: 49900, year: 499900 },
    displayPrices: { month: 499, year: 4999 }
  }
};

function getPlan(key) {
  const k = String(key || '').toLowerCase();
  return PLANS[k] || null;
}

function listPlans() {
  return Object.values(PLANS).map(p => ({
    key: p.key,
    name: p.name,
    maxProperties: p.maxProperties,
    canShowcase: p.canShowcase,
    canAdvertise: p.canAdvertise,
    prices: p.displayPrices
  }));
}

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

module.exports = { PLANS, getPlan, listPlans, addMonths };