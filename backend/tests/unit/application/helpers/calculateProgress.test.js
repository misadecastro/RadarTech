const { calculateKeyResultProgress, calculateObjectiveProgress } = require('../../../../src/application/helpers/calculateProgress');

describe('calculateKeyResultProgress', () => {
  test('returns average of initiative progress values', () => {
    const initiatives = [
      { progress: 0 },
      { progress: 50 },
      { progress: 100 },
    ];
    expect(calculateKeyResultProgress(initiatives)).toBe(50);
  });

  test('returns 0 when no initiatives', () => {
    expect(calculateKeyResultProgress([])).toBe(0);
  });

  test('rounds to nearest integer', () => {
    const initiatives = [{ progress: 33 }, { progress: 33 }, { progress: 34 }];
    // (33 + 33 + 34) / 3 = 33.333... → 33
    expect(calculateKeyResultProgress(initiatives)).toBe(33);
  });

  test('rounds up when >= 0.5', () => {
    const initiatives = [{ progress: 0 }, { progress: 100 }];
    // (0 + 100) / 2 = 50.0 → 50
    expect(calculateKeyResultProgress(initiatives)).toBe(50);
  });

  test('handles single initiative', () => {
    expect(calculateKeyResultProgress([{ progress: 75 }])).toBe(75);
  });
});

describe('calculateObjectiveProgress', () => {
  test('returns average of key result progress values', () => {
    const keyResults = [{ progress: 40 }, { progress: 80 }];
    expect(calculateObjectiveProgress(keyResults)).toBe(60);
  });

  test('returns 0 when no key results', () => {
    expect(calculateObjectiveProgress([])).toBe(0);
  });

  test('rounds to nearest integer', () => {
    const keyResults = [{ progress: 33 }, { progress: 33 }];
    // (33 + 33) / 2 = 33 → 33
    expect(calculateObjectiveProgress(keyResults)).toBe(33);
  });

  test('handles single key result', () => {
    expect(calculateObjectiveProgress([{ progress: 70 }])).toBe(70);
  });

  test('handles mix of 0 and non-zero progress', () => {
    const keyResults = [{ progress: 0 }, { progress: 0 }, { progress: 75 }];
    // (0 + 0 + 75) / 3 = 25
    expect(calculateObjectiveProgress(keyResults)).toBe(25);
  });
});
