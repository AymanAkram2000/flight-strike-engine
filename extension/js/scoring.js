// Dynamic queue ranking and weighted-average database merge.

export function computeRouteScore(route, detectedBaselineAlliances = []) {
  const testCount = Math.max(route.test_count || 1, route.success_count || 1);
  const successRate = (route.success_count || 0) / testCount; // 0.0 to 1.0
  const discountWeight = Math.min((route.avg_discount_usd || 0) / 100, 30); // Up to 30 pts
  const manualWeight = (route.priority || 5) * 2; // Up to 20 pts
  const allianceBonus = route.supported_alliances?.some(a => detectedBaselineAlliances.includes(a)) ? 15 : 0;

  return Math.round((successRate * 50) + discountWeight + manualWeight + allianceBonus);
}

export function smartMergeDatabases(localRoutes = [], importedRoutes = []) {
  const map = new Map();
  for (const r of localRoutes) {
    map.set(r.route.toUpperCase(), { ...r });
  }

  for (const inc of importedRoutes) {
    if (!inc?.route) continue;
    const key = inc.route.toUpperCase();
    const existing = map.get(key);

    if (!existing) {
      map.set(key, {
        ...inc,
        route: key,
        priority: inc.priority ?? 5,
        success_count: inc.success_count ?? 0,
        test_count: inc.test_count ?? Math.max(inc.success_count ?? 0, 1),
        avg_discount_usd: inc.avg_discount_usd ?? 0,
        status: inc.status || 'active'
      });
    } else {
      const localSucc = existing.success_count || 0;
      const impSucc = inc.success_count || 0;
      const totalSucc = localSucc + impSucc;

      const weightedAvgDiscount = totalSucc > 0
        ? Math.round(((existing.avg_discount_usd || 0) * localSucc + (inc.avg_discount_usd || 0) * impSucc) / totalSucc)
        : Math.max(existing.avg_discount_usd || 0, inc.avg_discount_usd || 0);

      map.set(key, {
        ...existing,
        ...inc,
        route: key,
        supported_alliances: Array.from(new Set([...(existing.supported_alliances || []), ...(inc.supported_alliances || [])])),
        explicit_carriers: Array.from(new Set([...(existing.explicit_carriers || []), ...(inc.explicit_carriers || [])])),
        priority: Math.max(existing.priority || 1, inc.priority || 1),
        success_count: Math.max(localSucc, impSucc),
        test_count: Math.max(existing.test_count || 1, inc.test_count || 1, Math.max(localSucc, impSucc)),
        avg_discount_usd: weightedAvgDiscount,
        status: (existing.status === 'active' || inc.status === 'active') ? 'active' : 'inactive',
        last_tested: [existing.last_tested, inc.last_tested].filter(Boolean).sort().pop() || existing.last_tested
      });
    }
  }

  return Array.from(map.values());
}
