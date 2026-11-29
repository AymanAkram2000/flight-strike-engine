// Pre-seeded Golden 3X strike route database (cold start eliminator).

export const DEFAULT_SEED_ROUTES = [
  { route: "VLC-BCN", from: "VLC", to: "BCN", country: "Spain", supported_alliances: ["STAR_ALLIANCE", "ONEWORLD", "SKYTEAM"], explicit_carriers: ["LH", "LX", "BA", "IB", "AF", "KL"], success_count: 12, test_count: 20, avg_discount_usd: 1180, priority: 10, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "MAD-BCN", from: "MAD", to: "BCN", country: "Spain", supported_alliances: ["ONEWORLD", "SKYTEAM"], explicit_carriers: ["IB", "BA", "AA", "UX", "AF"], success_count: 10, test_count: 18, avg_discount_usd: 1050, priority: 10, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "PMI-IBZ", from: "PMI", to: "IBZ", country: "Spain", supported_alliances: ["ONEWORLD", "STAR_ALLIANCE"], explicit_carriers: ["IB", "BA", "LH", "OS"], success_count: 9, test_count: 16, avg_discount_usd: 980, priority: 9, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "FUK-OKA", from: "FUK", to: "OKA", country: "Japan", supported_alliances: ["STAR_ALLIANCE", "ONEWORLD"], explicit_carriers: ["NH", "UA", "LH", "JL", "AA"], success_count: 11, test_count: 19, avg_discount_usd: 1340, priority: 10, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "ITM-CTS", from: "ITM", to: "CTS", country: "Japan", supported_alliances: ["STAR_ALLIANCE", "ONEWORLD"], explicit_carriers: ["NH", "JL", "UA", "BA"], success_count: 8, test_count: 15, avg_discount_usd: 1120, priority: 9, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "CEB-DVO", from: "CEB", to: "DVO", country: "Philippines", supported_alliances: ["STAR_ALLIANCE", "SKYTEAM"], explicit_carriers: ["SQ", "TK", "NH", "KE"], success_count: 7, test_count: 14, avg_discount_usd: 890, priority: 8, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "YVR-YYJ", from: "YVR", to: "YYJ", country: "Canada", supported_alliances: ["STAR_ALLIANCE", "ONEWORLD"], explicit_carriers: ["AC", "UA", "LH", "BA"], success_count: 9, test_count: 17, avg_discount_usd: 1090, priority: 9, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "YYZ-YOW", from: "YYZ", to: "YOW", country: "Canada", supported_alliances: ["STAR_ALLIANCE", "SKYTEAM"], explicit_carriers: ["AC", "UA", "DL", "AF", "KL"], success_count: 8, test_count: 16, avg_discount_usd: 940, priority: 8, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "CGH-SDU", from: "CGH", to: "SDU", country: "Brazil", supported_alliances: ["ONEWORLD", "SKYTEAM", "STAR_ALLIANCE"], explicit_carriers: ["LA", "BA", "AA", "AF", "TAP"], success_count: 7, test_count: 15, avg_discount_usd: 1150, priority: 8, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "KUL-PEN", from: "KUL", to: "PEN", country: "Malaysia", supported_alliances: ["ONEWORLD", "SKYTEAM"], explicit_carriers: ["MH", "QR", "BA", "KL", "AF"], success_count: 8, test_count: 15, avg_discount_usd: 1020, priority: 8, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "BKK-CNX", from: "BKK", to: "CNX", country: "Thailand", supported_alliances: ["STAR_ALLIANCE"], explicit_carriers: ["TG", "LH", "OS", "LX", "TK"], success_count: 7, test_count: 14, avg_discount_usd: 960, priority: 8, status: "active", cabin_class: "business", last_tested: "2026-10-28" },
  { route: "LIS-OPO", from: "LIS", to: "OPO", country: "Portugal", supported_alliances: ["STAR_ALLIANCE"], explicit_carriers: ["TP", "LH", "UA", "AC", "LX"], success_count: 9, test_count: 16, avg_discount_usd: 1080, priority: 9, status: "active", cabin_class: "business", last_tested: "2026-10-28" }
];

// Carrier code -> alliance, used for per-alliance baselines and deal tags.
export const CARRIER_ALLIANCES = {
  BA: 'ONEWORLD', IB: 'ONEWORLD', AA: 'ONEWORLD', QR: 'ONEWORLD',
  MH: 'ONEWORLD', JL: 'ONEWORLD', LA: 'ONEWORLD', AY: 'ONEWORLD',
  LH: 'STAR_ALLIANCE', LX: 'STAR_ALLIANCE', OS: 'STAR_ALLIANCE', UA: 'STAR_ALLIANCE',
  AC: 'STAR_ALLIANCE', NH: 'STAR_ALLIANCE', SQ: 'STAR_ALLIANCE', TG: 'STAR_ALLIANCE',
  TK: 'STAR_ALLIANCE', TP: 'STAR_ALLIANCE', SN: 'STAR_ALLIANCE', LO: 'STAR_ALLIANCE',
  AF: 'SKYTEAM', KL: 'SKYTEAM', DL: 'SKYTEAM', KE: 'SKYTEAM', UX: 'SKYTEAM'
};

export const ALLIANCE_LABELS = {
  STAR_ALLIANCE: 'Star Alliance',
  ONEWORLD: 'Oneworld',
  SKYTEAM: 'SkyTeam'
};

export const CARRIER_NAMES = {
  BA: 'British Airways', IB: 'Iberia', AA: 'American Airlines', QR: 'Qatar Airways',
  MH: 'Malaysia Airlines', JL: 'Japan Airlines', LA: 'LATAM', AY: 'Finnair',
  LH: 'Lufthansa', LX: 'SWISS', OS: 'Austrian', UA: 'United', AC: 'Air Canada',
  NH: 'ANA', SQ: 'Singapore Airlines', TG: 'Thai Airways', TK: 'Turkish Airlines',
  TP: 'TAP Portugal', SN: 'Brussels Airlines', LO: 'LOT Polish',
  AF: 'Air France', KL: 'KLM', DL: 'Delta', KE: 'Korean Air', UX: 'Air Europa'
};
