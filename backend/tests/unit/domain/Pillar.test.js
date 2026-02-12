const Pillar = require('../../../src/domain/value-objects/Pillar');

describe('Pillar Value Object', () => {
  test('COST_REDUCTION is a valid pillar', () => {
    expect(Pillar.isValid('COST_REDUCTION')).toBe(true);
  });

  test('INNOVATION is a valid pillar', () => {
    expect(Pillar.isValid('INNOVATION')).toBe(true);
  });

  test('PEOPLE_CARE is a valid pillar', () => {
    expect(Pillar.isValid('PEOPLE_CARE')).toBe(true);
  });

  test('invalid pillar returns false', () => {
    expect(Pillar.isValid('INVALID')).toBe(false);
    expect(Pillar.isValid('')).toBe(false);
    expect(Pillar.isValid(null)).toBe(false);
    expect(Pillar.isValid(undefined)).toBe(false);
  });

  test('getLabel returns correct Portuguese labels', () => {
    expect(Pillar.getLabel('COST_REDUCTION')).toBe('Redução de Custo');
    expect(Pillar.getLabel('INNOVATION')).toBe('Inovação');
    expect(Pillar.getLabel('PEOPLE_CARE')).toBe('Cuidamos das Pessoas');
  });

  test('getLabel returns null for invalid pillar', () => {
    expect(Pillar.getLabel('INVALID')).toBeNull();
  });

  test('values returns all valid pillars', () => {
    expect(Pillar.values()).toEqual(['COST_REDUCTION', 'INNOVATION', 'PEOPLE_CARE']);
  });
});
