function calculateKeyResultProgress(initiatives) {
  if (!initiatives || initiatives.length === 0) return 0;
  return Math.round(
    initiatives.reduce((sum, i) => sum + i.progress, 0) / initiatives.length
  );
}

function calculateObjectiveProgress(keyResults) {
  if (!keyResults || keyResults.length === 0) return 0;
  return Math.round(
    keyResults.reduce((sum, kr) => sum + kr.progress, 0) / keyResults.length
  );
}

module.exports = { calculateKeyResultProgress, calculateObjectiveProgress };
