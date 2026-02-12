const Objective = require('../../../src/domain/entities/Objective');
const { ValidationError } = require('../../../src/domain/errors');

describe('Objective Entity', () => {
  test('creates a valid objective with title and pillar', () => {
    const obj = new Objective({ title: 'Reduzir custos em 20%', pillar: 'COST_REDUCTION' });
    expect(obj.title).toBe('Reduzir custos em 20%');
    expect(obj.pillar).toBe('COST_REDUCTION');
  });

  test('trims whitespace from title', () => {
    const obj = new Objective({ title: '  Título com espaços  ', pillar: 'INNOVATION' });
    expect(obj.title).toBe('Título com espaços');
  });

  test('throws ValidationError when title is missing', () => {
    expect(() => new Objective({ pillar: 'COST_REDUCTION' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title is empty', () => {
    expect(() => new Objective({ title: '', pillar: 'COST_REDUCTION' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title is whitespace only', () => {
    expect(() => new Objective({ title: '   ', pillar: 'COST_REDUCTION' })).toThrow(ValidationError);
  });

  test('throws ValidationError when title exceeds 200 characters', () => {
    const longTitle = 'a'.repeat(201);
    expect(() => new Objective({ title: longTitle, pillar: 'COST_REDUCTION' })).toThrow(ValidationError);
  });

  test('accepts title with exactly 200 characters', () => {
    const title = 'a'.repeat(200);
    const obj = new Objective({ title, pillar: 'COST_REDUCTION' });
    expect(obj.title).toBe(title);
  });

  test('throws ValidationError when pillar is missing', () => {
    expect(() => new Objective({ title: 'Valid title' })).toThrow(ValidationError);
  });

  test('throws ValidationError when pillar is invalid', () => {
    expect(() => new Objective({ title: 'Valid title', pillar: 'INVALID' })).toThrow(ValidationError);
  });

  test('accepts all valid pillars', () => {
    expect(new Objective({ title: 'T1', pillar: 'COST_REDUCTION' }).pillar).toBe('COST_REDUCTION');
    expect(new Objective({ title: 'T2', pillar: 'INNOVATION' }).pillar).toBe('INNOVATION');
    expect(new Objective({ title: 'T3', pillar: 'PEOPLE_CARE' }).pillar).toBe('PEOPLE_CARE');
  });

  test('toJSON returns correct output', () => {
    const obj = new Objective({ title: 'Test', pillar: 'INNOVATION' });
    const json = obj.toJSON();
    expect(json).toEqual({ title: 'Test', pillar: 'INNOVATION', description: null });
  });

  // ==================== DESCRIPTION FIELD ====================
  describe('description field', () => {
    test('creates objective with description', () => {
      const obj = new Objective({ title: 'Obj', pillar: 'COST_REDUCTION', description: 'Detalhes do objetivo.' });
      expect(obj.description).toBe('Detalhes do objetivo.');
    });

    test('description is optional (no description works)', () => {
      const obj = new Objective({ title: 'Obj', pillar: 'COST_REDUCTION' });
      expect(obj.description).toBeUndefined();
    });

    test('description trims whitespace', () => {
      const obj = new Objective({ title: 'Obj', pillar: 'COST_REDUCTION', description: '  Texto com espaços  ' });
      expect(obj.description).toBe('Texto com espaços');
    });

    test('whitespace-only description treated as empty', () => {
      const obj = new Objective({ title: 'Obj', pillar: 'COST_REDUCTION', description: '   ' });
      expect(obj.description).toBeUndefined();
    });

    test('empty string description treated as empty', () => {
      const obj = new Objective({ title: 'Obj', pillar: 'COST_REDUCTION', description: '' });
      expect(obj.description).toBeUndefined();
    });

    test('accepts description with exactly 1000 characters', () => {
      const desc = 'a'.repeat(1000);
      const obj = new Objective({ title: 'Obj', pillar: 'COST_REDUCTION', description: desc });
      expect(obj.description).toBe(desc);
    });

    test('throws ValidationError when description exceeds 1000 characters', () => {
      const desc = 'a'.repeat(1001);
      expect(() => new Objective({ title: 'Obj', pillar: 'COST_REDUCTION', description: desc })).toThrow(ValidationError);
    });

    test('toJSON includes description when set', () => {
      const obj = new Objective({ title: 'Obj', pillar: 'INNOVATION', description: 'Test desc' });
      expect(obj.toJSON()).toEqual({ title: 'Obj', pillar: 'INNOVATION', description: 'Test desc' });
    });

    test('toJSON returns null description when not set', () => {
      const obj = new Objective({ title: 'Obj', pillar: 'INNOVATION' });
      const json = obj.toJSON();
      expect(json.description).toBeNull();
    });
  });
});
