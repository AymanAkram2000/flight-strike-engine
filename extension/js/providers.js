// Provider adapters with concrete Multi-City deep-link builders.
// Every builder pre-selects the cabin class, 1 adult and the active currency.

export class BaseFlightProvider {
  constructor(id, name, options = {}) {
    this.id = id;
    this.name = name;
    this.enabled = options.enabled ?? true;
    this.rateLimitDelay = options.rateLimitDelay || 4000;
  }

  /**
   * @param {Array<{from: string, to: string, date: string}>} legs - 2 legs (baseline) or 3 legs (3X dump)
   * @param {'business'|'economy'} cabinClass
   * @param {'USD'|'GBP'} currency
   */
  buildMultiCityUrl(legs, cabinClass = 'business', currency = 'USD') {
    throw new Error('buildMultiCityUrl must be implemented by subclass');
  }
}

export class KayakProvider extends BaseFlightProvider {
  constructor() {
    super('kayak', 'Kayak', { rateLimitDelay: 4200 });
  }

  buildMultiCityUrl(legs, cabinClass = 'business', currency = 'USD') {
    const domain = currency === 'GBP' ? 'www.kayak.co.uk' : 'www.kayak.com';
    const cabinSlug = cabinClass === 'business' ? 'business' : 'economy';
    const legPath = legs
      .map(l => `${l.from.toUpperCase()}-${l.to.toUpperCase()}/${l.date}`)
      .join('/');
    return `https://${domain}/flights/${legPath}/${cabinSlug}/1adults?sort=price_a`;
  }
}

export class MomondoProvider extends BaseFlightProvider {
  constructor() {
    super('momondo', 'Momondo', { rateLimitDelay: 4500 });
  }

  buildMultiCityUrl(legs, cabinClass = 'business', currency = 'USD') {
    const domain = currency === 'GBP' ? 'www.momondo.co.uk' : 'www.momondo.com';
    const cabinSlug = cabinClass === 'business' ? 'business' : 'economy';
    const legPath = legs
      .map(l => `${l.from.toUpperCase()}-${l.to.toUpperCase()}/${l.date}`)
      .join('/');
    return `https://${domain}/flight-search/${legPath}/${cabinSlug}/1adults?sort=price_a`;
  }
}

export class GoogleFlightsProvider extends BaseFlightProvider {
  constructor() {
    super('google', 'Google Flights', { rateLimitDelay: 3500 });
  }

  buildMultiCityUrl(legs, cabinClass = 'business', currency = 'USD') {
    const hl = 'en';
    const gl = currency === 'GBP' ? 'uk' : 'us';
    const cabinText = cabinClass === 'business' ? 'business+class' : 'economy';
    const segmentsQuery = legs
      .map(l => `${l.from.toUpperCase()}+to+${l.to.toUpperCase()}+on+${l.date}`)
      .join('+then+');
    return `https://www.google.com/travel/flights?q=multi+city+${segmentsQuery}+in+${cabinText}&curr=${currency}&hl=${hl}&gl=${gl}`;
  }
}

export function getEnabledProviders() {
  return [new KayakProvider(), new MomondoProvider(), new GoogleFlightsProvider()]
    .filter(p => p.enabled);
}

export function getProviderById(id) {
  return getEnabledProviders().find(p => p.id === id) || null;
}
