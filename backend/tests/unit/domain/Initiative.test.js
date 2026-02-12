const Initiative = require('../../../src/domain/entities/Initiative');
const { ValidationError } = require('../../../src/domain/errors');

describe('Initiative Entity', () => {
  test('creates a valid initiative with defaults', () => {
    const init = new Initiative({ title: 'Migrar auth', keyResultId: 'kr123' });
    expect(init.title).toBe('Migrar auth');
    expect(init.keyResultId).toBe('kr123');
    expect(init.status).toBe('IN_PROGRESS');
    expect(init.progress).toBe(0);
  });

  test('trims whitespace from title', () => {
    const init = new Initiative({ title: '  Título  ', keyResultId: 'kr123' });
    expect(init.title).toBe('Título');
  });

  test('throws ValidationError when title is missing', () => {
    expect(() => new Initiative({ keyResultId: 'kr123' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title is empty', () => {
    expect(() => new Initiative({ title: '', keyResultId: 'kr123' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title is whitespace only', () => {
    expect(() => new Initiative({ title: '   ', keyResultId: 'kr123' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title exceeds 500 characters', () => {
    const longTitle = 'a'.repeat(501);
    expect(() => new Initiative({ title: longTitle, keyResultId: 'kr123' })).toThrow(ValidationError);
  });

  test('accepts title with exactly 500 characters', () => {
    const title = 'a'.repeat(500);
    const init = new Initiative({ title, keyResultId: 'kr123' });
    expect(init.title).toBe(title);
  });

  test('throws ValidationError when keyResultId is missing', () => {
    expect(() => new Initiative({ title: 'Valid' })).toThrow(ValidationError);
  });

  test('throws ValidationError for progress out of range', () => {
    expect(() => new Initiative({ title: 'T', keyResultId: 'kr1', progress: -1 })).toThrow(ValidationError);
    expect(() => new Initiative({ title: 'T', keyResultId: 'kr1', progress: 101 })).toThrow(ValidationError);
  });

  test('throws ValidationError for non-integer progress', () => {
    expect(() => new Initiative({ title: 'T', keyResultId: 'kr1', progress: 50.5 })).toThrow(ValidationError);
  });

  test('throws ValidationError for invalid status', () => {
    expect(() => new Initiative({ title: 'T', keyResultId: 'kr1', status: 'INVALID' })).toThrow(ValidationError);
  });

  test('COMPLETED status forces progress to 100', () => {
    const init = new Initiative({ title: 'T', keyResultId: 'kr1', status: 'COMPLETED', progress: 50 });
    expect(init.progress).toBe(100);
  });

  test('COMPLETED status with no progress specified sets to 100', () => {
    const init = new Initiative({ title: 'T', keyResultId: 'kr1', status: 'COMPLETED' });
    expect(init.progress).toBe(100);
  });

  test('CANCELLED status preserves progress', () => {
    const init = new Initiative({ title: 'T', keyResultId: 'kr1', status: 'CANCELLED', progress: 40 });
    expect(init.progress).toBe(40);
    expect(init.status).toBe('CANCELLED');
  });

  test('accepts all valid statuses', () => {
    expect(new Initiative({ title: 'T', keyResultId: 'kr1', status: 'IN_PROGRESS' }).status).toBe('IN_PROGRESS');
    expect(new Initiative({ title: 'T', keyResultId: 'kr1', status: 'COMPLETED' }).status).toBe('COMPLETED');
    expect(new Initiative({ title: 'T', keyResultId: 'kr1', status: 'CANCELLED' }).status).toBe('CANCELLED');
  });

  test('accepts progress 0 and 100 as valid boundaries', () => {
    expect(new Initiative({ title: 'T', keyResultId: 'kr1', progress: 0 }).progress).toBe(0);
    expect(new Initiative({ title: 'T', keyResultId: 'kr1', progress: 100 }).progress).toBe(100);
  });

  test('toJSON returns correct output', () => {
    const init = new Initiative({ title: 'Test', keyResultId: 'kr123', status: 'IN_PROGRESS', progress: 50 });
    const json = init.toJSON();
    expect(json).toEqual({
      title: 'Test',
      keyResultId: 'kr123',
      status: 'IN_PROGRESS',
      progress: 50,
    });
  });
});
