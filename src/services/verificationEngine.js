/**
 * Dynamic Verification Engine for auditing AI research accuracy against official documentation.
 * Computes all metrics dynamically from the current uploaded dataset.
 */

export function calculateVerificationMetrics(appsList = []) {
  if (!appsList || appsList.length === 0) {
    return {
      totalSampled: 0,
      matchCount: 0,
      mismatchCount: 0,
      initialAccuracy: 0,
      postVerificationAccuracy: 0,
      correctedCount: 0,
      averageConfidence: 0,
      verificationSummary: "No uploaded dataset available for verification auditing."
    };
  }

  let matchCount = 0;
  let mismatchCount = 0;
  let correctedCount = 0;
  let totalConfidenceSum = 0;

  appsList.forEach(app => {
    const v = app.verification || {};
    totalConfidenceSum += (v.confidence !== undefined ? v.confidence : 0.95);

    if (v.matchStatus === 'Match') {
      matchCount++;
    } else {
      mismatchCount++;
      if (v.isUserCorrected || v.correctedAnswer) {
        correctedCount++;
      }
    }
  });

  const total = appsList.length;
  const initialAccuracy = Math.round((matchCount / total) * 1000) / 10;
  const postCorrectedTotal = matchCount + correctedCount;
  const postVerificationAccuracy = Math.round((postCorrectedTotal / total) * 1000) / 10;
  const averageConfidence = Math.round((totalConfidenceSum / total) * 100);

  const verificationSummary = `Audited ${total} applications from current dataset: ${matchCount} initial matches (${initialAccuracy}%), ${mismatchCount} initial mismatches, and ${correctedCount} applied corrections yielding ${postVerificationAccuracy}% verified post-audit accuracy.`;

  return {
    totalSampled: total,
    matchCount,
    mismatchCount,
    initialAccuracy,
    postVerificationAccuracy,
    correctedCount,
    averageConfidence,
    verificationSummary
  };
}

export function getRandomVerificationSample(appsList = [], sampleSize = 5) {
  if (!appsList || appsList.length === 0) return [];
  const shuffled = [...appsList].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(sampleSize, appsList.length));
}
