const PerformanceRating = require('../../../src/domain/value-objects/PerformanceRating');

describe('PerformanceRating', () => {
  describe('classify', () => {
    test.each([
      [0, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
      [1, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
      [2, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
      [3, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
      [4, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
      [5, 'WITHIN_EXPECTED', 'Dentro do Esperado', '#EAB308'],
      [6, 'WITHIN_EXPECTED', 'Dentro do Esperado', '#EAB308'],
      [7, 'WITHIN_EXPECTED', 'Dentro do Esperado', '#EAB308'],
      [8, 'ABOVE_EXPECTED', 'Acima do Esperado', '#22C55E'],
      [9, 'ABOVE_EXPECTED', 'Acima do Esperado', '#22C55E'],
      [10, 'ABOVE_EXPECTED', 'Acima do Esperado', '#22C55E'],
    ])('score %i returns rating=%s, label=%s, color=%s', (score, rating, label, color) => {
      const result = PerformanceRating.classify(score);
      expect(result.rating).toBe(rating);
      expect(result.label).toBe(label);
      expect(result.color).toBe(color);
    });

    test('boundary: 4 is BELOW_EXPECTED', () => {
      expect(PerformanceRating.classify(4).rating).toBe('BELOW_EXPECTED');
    });

    test('boundary: 5 is WITHIN_EXPECTED', () => {
      expect(PerformanceRating.classify(5).rating).toBe('WITHIN_EXPECTED');
    });

    test('boundary: 7 is WITHIN_EXPECTED', () => {
      expect(PerformanceRating.classify(7).rating).toBe('WITHIN_EXPECTED');
    });

    test('boundary: 8 is ABOVE_EXPECTED', () => {
      expect(PerformanceRating.classify(8).rating).toBe('ABOVE_EXPECTED');
    });

    test('throws error for score below 0', () => {
      expect(() => PerformanceRating.classify(-1)).toThrow();
    });

    test('throws error for score above 10', () => {
      expect(() => PerformanceRating.classify(11)).toThrow();
    });

    test('throws error for decimal score', () => {
      expect(() => PerformanceRating.classify(3.5)).toThrow();
    });

    test('throws error for non-number', () => {
      expect(() => PerformanceRating.classify('abc')).toThrow();
    });
  });
});
