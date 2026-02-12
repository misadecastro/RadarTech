const InitiativeStatus = require('../../../src/domain/value-objects/InitiativeStatus');

describe('InitiativeStatus Value Object', () => {
  test('IN_PROGRESS is a valid status', () => {
    expect(InitiativeStatus.isValid('IN_PROGRESS')).toBe(true);
  });

  test('COMPLETED is a valid status', () => {
    expect(InitiativeStatus.isValid('COMPLETED')).toBe(true);
  });

  test('CANCELLED is a valid status', () => {
    expect(InitiativeStatus.isValid('CANCELLED')).toBe(true);
  });

  test('invalid status returns false', () => {
    expect(InitiativeStatus.isValid('INVALID')).toBe(false);
    expect(InitiativeStatus.isValid('')).toBe(false);
    expect(InitiativeStatus.isValid(null)).toBe(false);
    expect(InitiativeStatus.isValid(undefined)).toBe(false);
  });

  test('getLabel returns correct Portuguese labels', () => {
    expect(InitiativeStatus.getLabel('IN_PROGRESS')).toBe('Em Andamento');
    expect(InitiativeStatus.getLabel('COMPLETED')).toBe('Concluído');
    expect(InitiativeStatus.getLabel('CANCELLED')).toBe('Cancelado');
  });

  test('getLabel returns null for invalid status', () => {
    expect(InitiativeStatus.getLabel('INVALID')).toBeNull();
  });

  test('values returns all valid statuses', () => {
    expect(InitiativeStatus.values()).toEqual(['IN_PROGRESS', 'COMPLETED', 'CANCELLED']);
  });
});
