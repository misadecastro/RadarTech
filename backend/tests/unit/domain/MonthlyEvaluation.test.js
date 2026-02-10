const MonthlyEvaluation = require('../../../src/domain/entities/MonthlyEvaluation');

describe('MonthlyEvaluation', () => {
  const validData = {
    month: 1,
    year: 2026,
    costReductionScore: 8,
    peopleCareScore: 6,
    innovationScore: 3,
    positivePoints: 'Good teamwork',
    negativePoints: 'Needs documentation',
  };

  describe('valid creation', () => {
    test('creates entity with all valid fields', () => {
      const evaluation = new MonthlyEvaluation(validData);
      expect(evaluation.month).toBe(1);
      expect(evaluation.year).toBe(2026);
      expect(evaluation.costReductionScore).toBe(8);
      expect(evaluation.peopleCareScore).toBe(6);
      expect(evaluation.innovationScore).toBe(3);
      expect(evaluation.positivePoints).toBe('Good teamwork');
      expect(evaluation.negativePoints).toBe('Needs documentation');
    });

    test('creates entity with empty text fields', () => {
      const data = { ...validData, positivePoints: '', negativePoints: '' };
      const evaluation = new MonthlyEvaluation(data);
      expect(evaluation.positivePoints).toBe('');
      expect(evaluation.negativePoints).toBe('');
    });

    test('creates entity with undefined text fields', () => {
      const { positivePoints, negativePoints, ...data } = validData;
      const evaluation = new MonthlyEvaluation(data);
      expect(evaluation.positivePoints).toBe('');
      expect(evaluation.negativePoints).toBe('');
    });

    test('creates entity with score 0', () => {
      const data = { ...validData, costReductionScore: 0 };
      const evaluation = new MonthlyEvaluation(data);
      expect(evaluation.costReductionScore).toBe(0);
    });

    test('creates entity with score 10', () => {
      const data = { ...validData, innovationScore: 10 };
      const evaluation = new MonthlyEvaluation(data);
      expect(evaluation.innovationScore).toBe(10);
    });
  });

  describe('month validation', () => {
    test('rejects month 0', () => {
      expect(() => new MonthlyEvaluation({ ...validData, month: 0 })).toThrow();
    });

    test('rejects month 13', () => {
      expect(() => new MonthlyEvaluation({ ...validData, month: 13 })).toThrow();
    });

    test('rejects missing month', () => {
      const { month, ...data } = validData;
      expect(() => new MonthlyEvaluation(data)).toThrow();
    });

    test('accepts month 1', () => {
      expect(() => new MonthlyEvaluation({ ...validData, month: 1 })).not.toThrow();
    });

    test('accepts month 12', () => {
      expect(() => new MonthlyEvaluation({ ...validData, month: 12 })).not.toThrow();
    });
  });

  describe('year validation', () => {
    test('rejects year 2019', () => {
      expect(() => new MonthlyEvaluation({ ...validData, year: 2019 })).toThrow();
    });

    test('rejects year 2101', () => {
      expect(() => new MonthlyEvaluation({ ...validData, year: 2101 })).toThrow();
    });

    test('rejects missing year', () => {
      const { year, ...data } = validData;
      expect(() => new MonthlyEvaluation(data)).toThrow();
    });

    test('accepts year 2020', () => {
      expect(() => new MonthlyEvaluation({ ...validData, year: 2020 })).not.toThrow();
    });

    test('accepts year 2100', () => {
      expect(() => new MonthlyEvaluation({ ...validData, year: 2100 })).not.toThrow();
    });
  });

  describe('score validation', () => {
    test.each(['costReductionScore', 'peopleCareScore', 'innovationScore'])(
      'rejects %s below 0',
      (field) => {
        expect(() => new MonthlyEvaluation({ ...validData, [field]: -1 })).toThrow();
      }
    );

    test.each(['costReductionScore', 'peopleCareScore', 'innovationScore'])(
      'rejects %s above 10',
      (field) => {
        expect(() => new MonthlyEvaluation({ ...validData, [field]: 11 })).toThrow();
      }
    );

    test.each(['costReductionScore', 'peopleCareScore', 'innovationScore'])(
      'rejects decimal %s',
      (field) => {
        expect(() => new MonthlyEvaluation({ ...validData, [field]: 3.5 })).toThrow();
      }
    );

    test.each(['costReductionScore', 'peopleCareScore', 'innovationScore'])(
      'rejects non-number %s',
      (field) => {
        expect(() => new MonthlyEvaluation({ ...validData, [field]: 'abc' })).toThrow();
      }
    );
  });

  describe('text fields validation', () => {
    test('rejects positivePoints exceeding 5000 characters', () => {
      const longText = 'a'.repeat(5001);
      expect(() => new MonthlyEvaluation({ ...validData, positivePoints: longText })).toThrow();
    });

    test('accepts positivePoints with exactly 5000 characters', () => {
      const maxText = 'a'.repeat(5000);
      expect(() => new MonthlyEvaluation({ ...validData, positivePoints: maxText })).not.toThrow();
    });

    test('rejects negativePoints exceeding 5000 characters', () => {
      const longText = 'a'.repeat(5001);
      expect(() => new MonthlyEvaluation({ ...validData, negativePoints: longText })).toThrow();
    });
  });

  describe('toJSON', () => {
    test('returns plain object representation', () => {
      const evaluation = new MonthlyEvaluation(validData);
      const json = evaluation.toJSON();
      expect(json).toEqual({
        month: 1,
        year: 2026,
        costReductionScore: 8,
        peopleCareScore: 6,
        innovationScore: 3,
        positivePoints: 'Good teamwork',
        negativePoints: 'Needs documentation',
      });
    });
  });
});
