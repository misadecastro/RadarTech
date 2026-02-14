/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

const expandStateCode = fs.readFileSync(
  path.join(__dirname, '../../public/js/components/expand-state.js'),
  'utf-8'
);
eval(expandStateCode);

describe('createExpandState', () => {
  let state;

  beforeEach(() => {
    state = createExpandState();
  });

  describe('objective expand/collapse', () => {
    test('isObjectiveExpanded returns false for unknown ID', () => {
      expect(state.isObjectiveExpanded('obj-1')).toBe(false);
    });

    test('expandObjective marks objective as expanded', () => {
      state.expandObjective('obj-1');
      expect(state.isObjectiveExpanded('obj-1')).toBe(true);
    });

    test('collapseObjective marks objective as collapsed', () => {
      state.expandObjective('obj-1');
      state.collapseObjective('obj-1');
      expect(state.isObjectiveExpanded('obj-1')).toBe(false);
    });

    test('expandObjective is idempotent (expand twice)', () => {
      state.expandObjective('obj-1');
      state.expandObjective('obj-1');
      expect(state.isObjectiveExpanded('obj-1')).toBe(true);
    });

    test('collapseObjective is idempotent (collapse non-expanded)', () => {
      state.collapseObjective('obj-1');
      expect(state.isObjectiveExpanded('obj-1')).toBe(false);
    });

    test('tracks multiple objectives independently', () => {
      state.expandObjective('obj-1');
      state.expandObjective('obj-3');

      expect(state.isObjectiveExpanded('obj-1')).toBe(true);
      expect(state.isObjectiveExpanded('obj-2')).toBe(false);
      expect(state.isObjectiveExpanded('obj-3')).toBe(true);
    });

    test('collapsing one objective does not affect others', () => {
      state.expandObjective('obj-1');
      state.expandObjective('obj-2');
      state.collapseObjective('obj-1');

      expect(state.isObjectiveExpanded('obj-1')).toBe(false);
      expect(state.isObjectiveExpanded('obj-2')).toBe(true);
    });
  });

  describe('key result expand/collapse', () => {
    test('isKeyResultExpanded returns false for unknown ID', () => {
      expect(state.isKeyResultExpanded('kr-1')).toBe(false);
    });

    test('expandKeyResult marks key result as expanded', () => {
      state.expandKeyResult('kr-1');
      expect(state.isKeyResultExpanded('kr-1')).toBe(true);
    });

    test('collapseKeyResult marks key result as collapsed', () => {
      state.expandKeyResult('kr-1');
      state.collapseKeyResult('kr-1');
      expect(state.isKeyResultExpanded('kr-1')).toBe(false);
    });

    test('expandKeyResult is idempotent', () => {
      state.expandKeyResult('kr-1');
      state.expandKeyResult('kr-1');
      expect(state.isKeyResultExpanded('kr-1')).toBe(true);
    });

    test('collapseKeyResult is idempotent (collapse non-expanded)', () => {
      state.collapseKeyResult('kr-1');
      expect(state.isKeyResultExpanded('kr-1')).toBe(false);
    });

    test('tracks multiple key results independently', () => {
      state.expandKeyResult('kr-1');
      state.expandKeyResult('kr-3');

      expect(state.isKeyResultExpanded('kr-1')).toBe(true);
      expect(state.isKeyResultExpanded('kr-2')).toBe(false);
      expect(state.isKeyResultExpanded('kr-3')).toBe(true);
    });

    test('collapsing one key result does not affect others', () => {
      state.expandKeyResult('kr-1');
      state.expandKeyResult('kr-2');
      state.collapseKeyResult('kr-1');

      expect(state.isKeyResultExpanded('kr-1')).toBe(false);
      expect(state.isKeyResultExpanded('kr-2')).toBe(true);
    });
  });

  describe('clear', () => {
    test('clears all expanded objectives and key results', () => {
      state.expandObjective('obj-1');
      state.expandObjective('obj-2');
      state.expandKeyResult('kr-1');
      state.expandKeyResult('kr-2');

      state.clear();

      expect(state.isObjectiveExpanded('obj-1')).toBe(false);
      expect(state.isObjectiveExpanded('obj-2')).toBe(false);
      expect(state.isKeyResultExpanded('kr-1')).toBe(false);
      expect(state.isKeyResultExpanded('kr-2')).toBe(false);
    });

    test('can add items after clear', () => {
      state.expandObjective('obj-1');
      state.clear();
      state.expandObjective('obj-2');

      expect(state.isObjectiveExpanded('obj-1')).toBe(false);
      expect(state.isObjectiveExpanded('obj-2')).toBe(true);
    });
  });

  describe('independence between objectives and key results', () => {
    test('objective and key result state are independent', () => {
      state.expandObjective('id-1');

      expect(state.isObjectiveExpanded('id-1')).toBe(true);
      expect(state.isKeyResultExpanded('id-1')).toBe(false);
    });

    test('clearing objectives does not affect key results and vice versa', () => {
      state.expandObjective('obj-1');
      state.expandKeyResult('kr-1');
      state.collapseObjective('obj-1');

      expect(state.isObjectiveExpanded('obj-1')).toBe(false);
      expect(state.isKeyResultExpanded('kr-1')).toBe(true);
    });
  });
});
