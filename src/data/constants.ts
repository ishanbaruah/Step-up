// Activity type factors for computing steps and calories
// steps ≈ distanceKm × stepsPerKm
// calories ≈ durationMin × caloriesPerMin

export const ACTIVITY_FACTORS: Record<string, { stepsPerKm: number; caloriesPerMin: number }> = {
  run: { stepsPerKm: 1300, caloriesPerMin: 10 },
  cycle: { stepsPerKm: 0, caloriesPerMin: 8 },
  trek: { stepsPerKm: 1400, caloriesPerMin: 7 },
  hike: { stepsPerKm: 1500, caloriesPerMin: 6 },
  walk: { stepsPerKm: 1350, caloriesPerMin: 4 },
};
