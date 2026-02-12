const KeyResult = require('../../../src/domain/entities/KeyResult');
const { ValidationError } = require('../../../src/domain/errors');

describe('KeyResult Entity', () => {
  test('creates a valid key result with title and objectiveId', () => {
    const kr = new KeyResult({ title: 'Migrar 3 serviços', objectiveId: 'abc123' });
    expect(kr.title).toBe('Migrar 3 serviços');
    expect(kr.objectiveId).toBe('abc123');
  });

  test('trims whitespace from title', () => {
    const kr = new KeyResult({ title: '  Título  ', objectiveId: 'abc123' });
    expect(kr.title).toBe('Título');
  });

  test('throws ValidationError when title is missing', () => {
    expect(() => new KeyResult({ objectiveId: 'abc123' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title is empty', () => {
    expect(() => new KeyResult({ title: '', objectiveId: 'abc123' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title is whitespace only', () => {
    expect(() => new KeyResult({ title: '   ', objectiveId: 'abc123' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title exceeds 200 characters', () => {
    const longTitle = 'a'.repeat(201);
    expect(() => new KeyResult({ title: longTitle, objectiveId: 'abc123' })).toThrow(ValidationError);
  });

  test('accepts title with exactly 200 characters', () => {
    const title = 'a'.repeat(200);
    const kr = new KeyResult({ title, objectiveId: 'abc123' });
    expect(kr.title).toBe(title);
  });

  test('throws ValidationError when objectiveId is missing', () => {
    expect(() => new KeyResult({ title: 'Valid title' })).toThrow(ValidationError);
  });

  test('toJSON returns correct output', () => {
    const kr = new KeyResult({ title: 'Test', objectiveId: 'abc123' });
    const json = kr.toJSON();
    expect(json).toEqual({ title: 'Test', objectiveId: 'abc123' });
  });
});
