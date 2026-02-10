function classifyScore(score) {
  if (score <= 4) {
    return { rating: 'BELOW_EXPECTED', label: 'Abaixo do Esperado', color: '#EF4444', bgClass: 'bg-red-100 text-red-700' };
  }
  if (score <= 7) {
    return { rating: 'WITHIN_EXPECTED', label: 'Dentro do Esperado', color: '#EAB308', bgClass: 'bg-yellow-100 text-yellow-700' };
  }
  return { rating: 'ABOVE_EXPECTED', label: 'Acima do Esperado', color: '#22C55E', bgClass: 'bg-green-100 text-green-700' };
}

function createSlider(name, label, initialValue = 0) {
  const id = `slider-${name}`;
  const classification = classifyScore(initialValue);

  const container = document.createElement('div');
  container.className = 'mb-4';
  container.innerHTML = `
    <label class="block text-sm font-medium text-gray-700 mb-1" for="${id}">${label}</label>
    <div class="flex items-center gap-4">
      <input type="range" id="${id}" name="${name}" min="0" max="10" step="1" value="${initialValue}"
        class="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
      <span id="${id}-value" class="text-2xl font-bold w-8 text-center" style="color: ${classification.color}">${initialValue}</span>
    </div>
    <div class="mt-1">
      <span id="${id}-badge" class="inline-block px-2 py-0.5 rounded-full text-xs font-medium ${classification.bgClass}">
        ${classification.label}
      </span>
    </div>
  `;

  const slider = container.querySelector(`#${id}`);
  const valueDisplay = container.querySelector(`#${id}-value`);
  const badge = container.querySelector(`#${id}-badge`);

  slider.addEventListener('input', () => {
    const score = parseInt(slider.value, 10);
    const cls = classifyScore(score);
    valueDisplay.textContent = score;
    valueDisplay.style.color = cls.color;
    badge.textContent = cls.label;
    badge.className = `inline-block px-2 py-0.5 rounded-full text-xs font-medium ${cls.bgClass}`;
  });

  return container;
}
