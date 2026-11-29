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

  // Google Flights ignores free-text multi-city queries (?q=...). It opens a
  // multi-city itinerary only from the encoded `tfs` protobuf parameter, so we
  // encode the legs, the cabin (1 economy, 3 business) and 1 adult ourselves.
  buildMultiCityUrl(legs, cabinClass = 'business', currency = 'USD') {
    const hl = 'en';
    const gl = currency === 'GBP' ? 'uk' : 'us';
    const cabinCode = cabinClass === 'business' ? 3 : 1;
    const varint = (n) => {
      let big = BigInt.asUintN(64, BigInt(n));
      const out = [];
      do {
        let byte = Number(big & 0x7fn);
        big >>= 7n;
        if (big) byte |= 0x80;
        out.push(byte);
      } while (big);
      return out;
    };
    const num = (field, n) => [...varint(field << 3), ...varint(n)];
    const bytes = (field, data) => [...varint((field << 3) | 2), ...varint(data.length), ...data];
    const text = (field, str) => bytes(field, Array.from(new TextEncoder().encode(str)));
    const airport = (code) => [...num(1, 1), ...text(2, code.toUpperCase())];
    const flights = legs.map(l =>
      bytes(3, [...text(2, l.date), ...bytes(13, airport(l.from)), ...bytes(14, airport(l.to))])
    );
    const proto = [
      ...num(1, 28), ...num(2, 2),
      ...flights.flat(),
      ...num(8, 1), ...num(9, cabinCode), ...num(14, 1),
      ...bytes(16, num(1, -1)), ...num(19, 3)
    ];
    const tfs = btoa(String.fromCharCode(...proto))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    return `https://www.google.com/travel/flights/search?tfs=${tfs}&curr=${currency}&hl=${hl}&gl=${gl}`;
  }
}

export function getEnabledProviders() {
  return [new KayakProvider(), new MomondoProvider(), new GoogleFlightsProvider()]
    .filter(p => p.enabled);
}

export function getProviderById(id) {
  return getEnabledProviders().find(p => p.id === id) || null;
}
