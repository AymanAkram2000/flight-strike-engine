// Compact IATA airport dataset for instant origin/destination autocomplete.
// Covers the major long-haul premium gateways plus every airport used in the
// seed 3X database.

export const AIRPORTS = [
  { iata: 'JFK', city: 'New York', name: 'John F. Kennedy Intl' },
  { iata: 'EWR', city: 'New York', name: 'Newark Liberty Intl' },
  { iata: 'LGA', city: 'New York', name: 'LaGuardia' },
  { iata: 'BOS', city: 'Boston', name: 'Logan Intl' },
  { iata: 'IAD', city: 'Washington', name: 'Dulles Intl' },
  { iata: 'DCA', city: 'Washington', name: 'Ronald Reagan National' },
  { iata: 'MIA', city: 'Miami', name: 'Miami Intl' },
  { iata: 'ORD', city: 'Chicago', name: "O'Hare Intl" },
  { iata: 'DFW', city: 'Dallas', name: 'Dallas/Fort Worth Intl' },
  { iata: 'ATL', city: 'Atlanta', name: 'Hartsfield-Jackson Intl' },
  { iata: 'LAX', city: 'Los Angeles', name: 'Los Angeles Intl' },
  { iata: 'SFO', city: 'San Francisco', name: 'San Francisco Intl' },
  { iata: 'SEA', city: 'Seattle', name: 'Seattle-Tacoma Intl' },
  { iata: 'DEN', city: 'Denver', name: 'Denver Intl' },
  { iata: 'IAH', city: 'Houston', name: 'George Bush Intercontinental' },
  { iata: 'YYZ', city: 'Toronto', name: 'Toronto Pearson Intl' },
  { iata: 'YOW', city: 'Ottawa', name: 'Ottawa Macdonald-Cartier Intl' },
  { iata: 'YVR', city: 'Vancouver', name: 'Vancouver Intl' },
  { iata: 'YYJ', city: 'Victoria', name: 'Victoria Intl' },
  { iata: 'YUL', city: 'Montreal', name: 'Montreal-Trudeau Intl' },
  { iata: 'LHR', city: 'London', name: 'Heathrow' },
  { iata: 'LGW', city: 'London', name: 'Gatwick' },
  { iata: 'LCY', city: 'London', name: 'London City' },
  { iata: 'MAN', city: 'Manchester', name: 'Manchester' },
  { iata: 'EDI', city: 'Edinburgh', name: 'Edinburgh' },
  { iata: 'DUB', city: 'Dublin', name: 'Dublin' },
  { iata: 'CDG', city: 'Paris', name: 'Charles de Gaulle' },
  { iata: 'ORY', city: 'Paris', name: 'Orly' },
  { iata: 'FRA', city: 'Frankfurt', name: 'Frankfurt am Main' },
  { iata: 'MUC', city: 'Munich', name: 'Munich' },
  { iata: 'ZRH', city: 'Zurich', name: 'Zurich' },
  { iata: 'GVA', city: 'Geneva', name: 'Geneva' },
  { iata: 'AMS', city: 'Amsterdam', name: 'Schiphol' },
  { iata: 'BRU', city: 'Brussels', name: 'Brussels' },
  { iata: 'MAD', city: 'Madrid', name: 'Madrid-Barajas' },
  { iata: 'BCN', city: 'Barcelona', name: 'Barcelona-El Prat' },
  { iata: 'VLC', city: 'Valencia', name: 'Valencia' },
  { iata: 'PMI', city: 'Palma de Mallorca', name: 'Palma de Mallorca' },
  { iata: 'IBZ', city: 'Ibiza', name: 'Ibiza' },
  { iata: 'LIS', city: 'Lisbon', name: 'Humberto Delgado' },
  { iata: 'OPO', city: 'Porto', name: 'Francisco Sa Carneiro' },
  { iata: 'FCO', city: 'Rome', name: 'Fiumicino' },
  { iata: 'MXP', city: 'Milan', name: 'Malpensa' },
  { iata: 'VIE', city: 'Vienna', name: 'Vienna Intl' },
  { iata: 'CPH', city: 'Copenhagen', name: 'Copenhagen Kastrup' },
  { iata: 'OSL', city: 'Oslo', name: 'Oslo Gardermoen' },
  { iata: 'ARN', city: 'Stockholm', name: 'Stockholm Arlanda' },
  { iata: 'HEL', city: 'Helsinki', name: 'Helsinki-Vantaa' },
  { iata: 'IST', city: 'Istanbul', name: 'Istanbul' },
  { iata: 'ATH', city: 'Athens', name: 'Athens Intl' },
  { iata: 'CAI', city: 'Cairo', name: 'Cairo Intl' },
  { iata: 'DXB', city: 'Dubai', name: 'Dubai Intl' },
  { iata: 'AUH', city: 'Abu Dhabi', name: 'Zayed Intl' },
  { iata: 'DOH', city: 'Doha', name: 'Hamad Intl' },
  { iata: 'SIN', city: 'Singapore', name: 'Changi' },
  { iata: 'KUL', city: 'Kuala Lumpur', name: 'Kuala Lumpur Intl' },
  { iata: 'PEN', city: 'Penang', name: 'Penang Intl' },
  { iata: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi' },
  { iata: 'CNX', city: 'Chiang Mai', name: 'Chiang Mai Intl' },
  { iata: 'HKG', city: 'Hong Kong', name: 'Hong Kong Intl' },
  { iata: 'NRT', city: 'Tokyo', name: 'Narita Intl' },
  { iata: 'HND', city: 'Tokyo', name: 'Haneda' },
  { iata: 'ITM', city: 'Osaka', name: 'Osaka Itami' },
  { iata: 'KIX', city: 'Osaka', name: 'Kansai Intl' },
  { iata: 'CTS', city: 'Sapporo', name: 'New Chitose' },
  { iata: 'FUK', city: 'Fukuoka', name: 'Fukuoka' },
  { iata: 'OKA', city: 'Okinawa', name: 'Naha' },
  { iata: 'ICN', city: 'Seoul', name: 'Incheon Intl' },
  { iata: 'MNL', city: 'Manila', name: 'Ninoy Aquino Intl' },
  { iata: 'CEB', city: 'Cebu', name: 'Mactan-Cebu Intl' },
  { iata: 'DVO', city: 'Davao', name: 'Francisco Bangoy Intl' },
  { iata: 'GRU', city: 'Sao Paulo', name: 'Guarulhos Intl' },
  { iata: 'CGH', city: 'Sao Paulo', name: 'Congonhas' },
  { iata: 'SDU', city: 'Rio de Janeiro', name: 'Santos Dumont' },
  { iata: 'GIG', city: 'Rio de Janeiro', name: 'Galeao Intl' },
  { iata: 'EZE', city: 'Buenos Aires', name: 'Ministro Pistarini Intl' },
  { iata: 'SCL', city: 'Santiago', name: 'Arturo Merino Benitez' },
  { iata: 'BOG', city: 'Bogota', name: 'El Dorado Intl' },
  { iata: 'MEX', city: 'Mexico City', name: 'Benito Juarez Intl' },
  { iata: 'SYD', city: 'Sydney', name: 'Kingsford Smith' },
  { iata: 'MEL', city: 'Melbourne', name: 'Melbourne' },
  { iata: 'AKL', city: 'Auckland', name: 'Auckland' }
];

export function resolveAirport(input) {
  const q = (input || '').trim().toUpperCase();
  if (!q) return null;
  const exact = AIRPORTS.find(a => a.iata === q);
  if (exact) return exact.iata;
  const qLower = q.toLowerCase();
  const byCity = AIRPORTS.find(a => a.city.toLowerCase() === qLower);
  if (byCity) return byCity.iata;
  const partial = AIRPORTS.find(a =>
    a.city.toLowerCase().startsWith(qLower) || a.iata.startsWith(q)
  );
  return partial ? partial.iata : (/^[A-Z]{3}$/.test(q) ? q : null);
}
