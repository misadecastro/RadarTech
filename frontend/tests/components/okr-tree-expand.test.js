/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

// Load dependencies in order (same as index.html script tags)
const progressBarCode = fs.readFileSync(
  path.join(__dirname, '../../public/js/components/progress-bar.js'),
  'utf-8'
);
eval(progressBarCode);

const expandStateCode = fs.readFileSync(
  path.join(__dirname, '../../public/js/components/expand-state.js'),
  'utf-8'
);
eval(expandStateCode);

const okrTreeCode = fs.readFileSync(
  path.join(__dirname, '../../public/js/components/okr-tree.js'),
  'utf-8'
);
eval(okrTreeCode);

// ============ Test Helpers ============

function createMockObjectives() {
  return [
    { id: 'obj-1', title: 'Objective 1', pillar: 'INNOVATION', progress: 50 },
    { id: 'obj-2', title: 'Objective 2', pillar: 'COST_REDUCTION', progress: 30 },
    { id: 'obj-3', title: 'Objective 3', pillar: 'PEOPLE_CARE', progress: 80 },
  ];
}

function createMockKeyResults() {
  return [
    { id: 'kr-1', title: 'Key Result 1', progress: 40 },
    { id: 'kr-2', title: 'Key Result 2', progress: 70 },
  ];
}

function createMockHandlers() {
  return {
    onExpandObjective: jest.fn(),
    onExpandKeyResult: jest.fn(),
    onEditObjective: jest.fn(),
    onDeleteObjective: jest.fn(),
    onAddKeyResult: jest.fn(),
    onEditKeyResult: jest.fn(),
    onDeleteKeyResult: jest.fn(),
    onAddInitiative: jest.fn(),
    onUpdateInitiative: jest.fn(),
    onEditInitiative: jest.fn(),
    onDeleteInitiative: jest.fn(),
  };
}

// ============ T004: Objective expand state rendering ============

describe('renderOkrTree with expandState', () => {
  let container;
  let handlers;
  let expandState;

  beforeEach(() => {
    container = document.createElement('div');
    handlers = createMockHandlers();
    expandState = createExpandState();
  });

  test('expanded objective renders body without hidden class', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');

    renderOkrTree(container, objectives, handlers, expandState);

    const card1 = container.querySelector('[data-objective-id="obj-1"]');
    const body1 = card1.querySelector('.objective-body');
    expect(body1.classList.contains('hidden')).toBe(false);
  });

  test('expanded objective shows down arrow toggle', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');

    renderOkrTree(container, objectives, handlers, expandState);

    const card1 = container.querySelector('[data-objective-id="obj-1"]');
    const toggle = card1.querySelector('.objective-toggle');
    expect(toggle.innerHTML).toBe('▼');
  });

  test('non-expanded objectives render body with hidden class', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');

    renderOkrTree(container, objectives, handlers, expandState);

    const card2 = container.querySelector('[data-objective-id="obj-2"]');
    const body2 = card2.querySelector('.objective-body');
    expect(body2.classList.contains('hidden')).toBe(true);
  });

  test('non-expanded objectives show right arrow toggle', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');

    renderOkrTree(container, objectives, handlers, expandState);

    const card2 = container.querySelector('[data-objective-id="obj-2"]');
    const toggle = card2.querySelector('.objective-toggle');
    expect(toggle.innerHTML).toBe('▶');
  });

  test('calls onExpandObjective for expanded objectives to lazy-load KRs', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');
    expandState.expandObjective('obj-3');

    renderOkrTree(container, objectives, handlers, expandState);

    expect(handlers.onExpandObjective).toHaveBeenCalledTimes(2);
    expect(handlers.onExpandObjective).toHaveBeenCalledWith(
      'obj-1',
      expect.any(HTMLElement),
      expandState
    );
    expect(handlers.onExpandObjective).toHaveBeenCalledWith(
      'obj-3',
      expect.any(HTMLElement),
      expandState
    );
  });

  test('does not call onExpandObjective for collapsed objectives', () => {
    const objectives = createMockObjectives();

    renderOkrTree(container, objectives, handlers, expandState);

    expect(handlers.onExpandObjective).not.toHaveBeenCalled();
  });

  test('renders correctly without expandState (backward compatible)', () => {
    const objectives = createMockObjectives();

    renderOkrTree(container, objectives, handlers);

    const cards = container.querySelectorAll('[data-objective-id]');
    expect(cards.length).toBe(3);
    cards.forEach(card => {
      const body = card.querySelector('.objective-body');
      expect(body.classList.contains('hidden')).toBe(true);
    });
  });

  test('multiple objectives can be expanded simultaneously', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');
    expandState.expandObjective('obj-2');
    expandState.expandObjective('obj-3');

    renderOkrTree(container, objectives, handlers, expandState);

    objectives.forEach(obj => {
      const card = container.querySelector(`[data-objective-id="${obj.id}"]`);
      const body = card.querySelector('.objective-body');
      expect(body.classList.contains('hidden')).toBe(false);
    });
  });
});

// ============ T005: Key result expand state rendering ============

describe('renderKeyResults with expandState', () => {
  let container;
  let handlers;
  let expandState;

  beforeEach(() => {
    container = document.createElement('div');
    handlers = createMockHandlers();
    expandState = createExpandState();
  });

  test('expanded key result renders body without hidden class', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-1');

    renderKeyResults(container, keyResults, handlers, expandState);

    const kr1 = container.querySelector('[data-key-result-id="kr-1"]');
    const body = kr1.querySelector('.kr-body');
    expect(body.classList.contains('hidden')).toBe(false);
  });

  test('expanded key result shows add-initiative button', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-1');

    renderKeyResults(container, keyResults, handlers, expandState);

    const kr1 = container.querySelector('[data-key-result-id="kr-1"]');
    const addInit = kr1.querySelector('.kr-add-init');
    expect(addInit.classList.contains('hidden')).toBe(false);
  });

  test('expanded key result shows down arrow toggle', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-1');

    renderKeyResults(container, keyResults, handlers, expandState);

    const kr1 = container.querySelector('[data-key-result-id="kr-1"]');
    const toggle = kr1.querySelector('.kr-toggle');
    expect(toggle.innerHTML).toBe('▼');
  });

  test('non-expanded key results render body with hidden class', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-1');

    renderKeyResults(container, keyResults, handlers, expandState);

    const kr2 = container.querySelector('[data-key-result-id="kr-2"]');
    const body = kr2.querySelector('.kr-body');
    expect(body.classList.contains('hidden')).toBe(true);
  });

  test('calls onExpandKeyResult for expanded key results', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-1');

    renderKeyResults(container, keyResults, handlers, expandState);

    expect(handlers.onExpandKeyResult).toHaveBeenCalledTimes(1);
    expect(handlers.onExpandKeyResult).toHaveBeenCalledWith(
      'kr-1',
      expect.any(HTMLElement)
    );
  });

  test('renders correctly without expandState (backward compatible)', () => {
    const keyResults = createMockKeyResults();

    renderKeyResults(container, keyResults, handlers);

    const krs = container.querySelectorAll('[data-key-result-id]');
    expect(krs.length).toBe(2);
    krs.forEach(kr => {
      const body = kr.querySelector('.kr-body');
      expect(body.classList.contains('hidden')).toBe(true);
    });
  });
});

// ============ T006: Toggle updates expandState ============

describe('toggle click updates expandState', () => {
  let container;
  let handlers;
  let expandState;

  beforeEach(() => {
    container = document.createElement('div');
    handlers = createMockHandlers();
    expandState = createExpandState();
  });

  test('clicking objective header to expand calls expandObjective', () => {
    const objectives = createMockObjectives();
    renderOkrTree(container, objectives, handlers, expandState);

    const card = container.querySelector('[data-objective-id="obj-1"]');
    const header = card.querySelector('.objective-header');
    header.click();

    expect(expandState.isObjectiveExpanded('obj-1')).toBe(true);
  });

  test('clicking objective header to collapse calls collapseObjective', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');
    renderOkrTree(container, objectives, handlers, expandState);

    const card = container.querySelector('[data-objective-id="obj-1"]');
    const header = card.querySelector('.objective-header');
    header.click();

    expect(expandState.isObjectiveExpanded('obj-1')).toBe(false);
  });

  test('clicking KR header to expand calls expandKeyResult', () => {
    const keyResults = createMockKeyResults();
    renderKeyResults(container, keyResults, handlers, expandState);

    const kr = container.querySelector('[data-key-result-id="kr-1"]');
    const header = kr.querySelector('.kr-header');
    header.click();

    expect(expandState.isKeyResultExpanded('kr-1')).toBe(true);
  });

  test('clicking KR header to collapse calls collapseKeyResult', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-1');
    renderKeyResults(container, keyResults, handlers, expandState);

    const kr = container.querySelector('[data-key-result-id="kr-1"]');
    const header = kr.querySelector('.kr-header');
    header.click();

    expect(expandState.isKeyResultExpanded('kr-1')).toBe(false);
  });

  test('toggling one objective does not affect other objectives in expandState', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-2');
    renderOkrTree(container, objectives, handlers, expandState);

    const card1 = container.querySelector('[data-objective-id="obj-1"]');
    card1.querySelector('.objective-header').click();

    expect(expandState.isObjectiveExpanded('obj-1')).toBe(true);
    expect(expandState.isObjectiveExpanded('obj-2')).toBe(true);
  });
});

// ============ T013: Re-render preserves state (US2) ============

describe('re-render preserves expand state', () => {
  let container;
  let handlers;
  let expandState;

  beforeEach(() => {
    container = document.createElement('div');
    handlers = createMockHandlers();
    expandState = createExpandState();
  });

  test('expand state survives full re-render cycle', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');
    expandState.expandObjective('obj-3');

    // First render
    renderOkrTree(container, objectives, handlers, expandState);

    // Simulate loadOkrTree() re-render (what happens after CRUD)
    renderOkrTree(container, objectives, handlers, expandState);

    const card1 = container.querySelector('[data-objective-id="obj-1"]');
    const card2 = container.querySelector('[data-objective-id="obj-2"]');
    const card3 = container.querySelector('[data-objective-id="obj-3"]');

    expect(card1.querySelector('.objective-body').classList.contains('hidden')).toBe(false);
    expect(card2.querySelector('.objective-body').classList.contains('hidden')).toBe(true);
    expect(card3.querySelector('.objective-body').classList.contains('hidden')).toBe(false);
  });

  test('key result expand state survives re-render', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-2');

    // First render
    renderKeyResults(container, keyResults, handlers, expandState);
    // Re-render
    renderKeyResults(container, keyResults, handlers, expandState);

    const kr1 = container.querySelector('[data-key-result-id="kr-1"]');
    const kr2 = container.querySelector('[data-key-result-id="kr-2"]');

    expect(kr1.querySelector('.kr-body').classList.contains('hidden')).toBe(true);
    expect(kr2.querySelector('.kr-body').classList.contains('hidden')).toBe(false);
  });
});

// ============ T015: Edit/delete re-render preserves state (US3) ============

describe('edit/delete preserves expand state for remaining elements', () => {
  let container;
  let handlers;
  let expandState;

  beforeEach(() => {
    container = document.createElement('div');
    handlers = createMockHandlers();
    expandState = createExpandState();
  });

  test('after removing an objective, remaining objectives keep their state', () => {
    const objectives = createMockObjectives();
    expandState.expandObjective('obj-1');
    expandState.expandObjective('obj-2');

    // Simulate deletion of obj-2: re-render with remaining objectives
    const remainingObjectives = objectives.filter(o => o.id !== 'obj-2');
    expandState.collapseObjective('obj-2');

    renderOkrTree(container, remainingObjectives, handlers, expandState);

    const card1 = container.querySelector('[data-objective-id="obj-1"]');
    expect(card1.querySelector('.objective-body').classList.contains('hidden')).toBe(false);

    const card3 = container.querySelector('[data-objective-id="obj-3"]');
    expect(card3.querySelector('.objective-body').classList.contains('hidden')).toBe(true);
  });

  test('after removing a key result, remaining key results keep their state', () => {
    const keyResults = createMockKeyResults();
    expandState.expandKeyResult('kr-1');
    expandState.expandKeyResult('kr-2');

    const remainingKRs = keyResults.filter(kr => kr.id !== 'kr-1');
    expandState.collapseKeyResult('kr-1');

    renderKeyResults(container, remainingKRs, handlers, expandState);

    const kr2 = container.querySelector('[data-key-result-id="kr-2"]');
    expect(kr2.querySelector('.kr-body').classList.contains('hidden')).toBe(false);
  });
});
