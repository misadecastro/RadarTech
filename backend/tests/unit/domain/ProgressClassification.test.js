const ProgressClassification = require('../../../src/domain/value-objects/ProgressClassification');
const { ValidationError } = require('../../../src/domain/errors');

describe('ProgressClassification Value Object', () => {
  test('0-39% returns LOW with red color', () => {
    expect(ProgressClassification.classify(0)).toEqual({ level: 'LOW', label: 'Baixo Progresso', color: '#EF4444' });
    expect(ProgressClassification.classify(20)).toEqual({ level: 'LOW', label: 'Baixo Progresso', color: '#EF4444' });
    expect(ProgressClassification.classify(39)).toEqual({ level: 'LOW', label: 'Baixo Progresso', color: '#EF4444' });
  });

  test('40-69% returns MEDIUM with yellow color', () => {
    expect(ProgressClassification.classify(40)).toEqual({ level: 'MEDIUM', label: 'Progresso Moderado', color: '#EAB308' });
    expect(ProgressClassification.classify(55)).toEqual({ level: 'MEDIUM', label: 'Progresso Moderado', color: '#EAB308' });
    expect(ProgressClassification.classify(69)).toEqual({ level: 'MEDIUM', label: 'Progresso Moderado', color: '#EAB308' });
  });

  test('70-100% returns HIGH with green color', () => {
    expect(ProgressClassification.classify(70)).toEqual({ level: 'HIGH', label: 'Bom Progresso', color: '#22C55E' });
    expect(ProgressClassification.classify(85)).toEqual({ level: 'HIGH', label: 'Bom Progresso', color: '#22C55E' });
    expect(ProgressClassification.classify(100)).toEqual({ level: 'HIGH', label: 'Bom Progresso', color: '#22C55E' });
  });

  test('boundary value 39 is LOW', () => {
    expect(ProgressClassification.classify(39).level).toBe('LOW');
  });

  test('boundary value 40 is MEDIUM', () => {
    expect(ProgressClassification.classify(40).level).toBe('MEDIUM');
  });

  test('boundary value 69 is MEDIUM', () => {
    expect(ProgressClassification.classify(69).level).toBe('MEDIUM');
  });

  test('boundary value 70 is HIGH', () => {
    expect(ProgressClassification.classify(70).level).toBe('HIGH');
  });

  test('negative values throw ValidationError', () => {
    expect(() => ProgressClassification.classify(-1)).toThrow(ValidationError);
  });

  test('values above 100 throw ValidationError', () => {
    expect(() => ProgressClassification.classify(101)).toThrow(ValidationError);
  });

  test('non-integer values throw ValidationError', () => {
    expect(() => ProgressClassification.classify(50.5)).toThrow(ValidationError);
  });

  test('non-number values throw ValidationError', () => {
    expect(() => ProgressClassification.classify('50')).toThrow(ValidationError);
    expect(() => ProgressClassification.classify(null)).toThrow(ValidationError);
  });
});
