function createExpandState() {
  const expandedObjectives = new Set();
  const expandedKeyResults = new Set();

  return {
    expandObjective(id) { expandedObjectives.add(id); },
    collapseObjective(id) { expandedObjectives.delete(id); },
    isObjectiveExpanded(id) { return expandedObjectives.has(id); },

    expandKeyResult(id) { expandedKeyResults.add(id); },
    collapseKeyResult(id) { expandedKeyResults.delete(id); },
    isKeyResultExpanded(id) { return expandedKeyResults.has(id); },

    clear() {
      expandedObjectives.clear();
      expandedKeyResults.clear();
    },
  };
}
