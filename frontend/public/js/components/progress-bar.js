function classifyProgress(percentage) {
  if (percentage <= 39) {
    return { level: 'LOW', label: 'Baixo Progresso', color: '#EF4444' };
  }
  if (percentage <= 69) {
    return { level: 'MEDIUM', label: 'Progresso Moderado', color: '#EAB308' };
  }
  return { level: 'HIGH', label: 'Bom Progresso', color: '#22C55E' };
}

function createProgressBar(percentage) {
  const p = Math.max(0, Math.min(100, Math.round(percentage)));
  const classification = classifyProgress(p);

  const container = document.createElement('div');
  container.className = 'flex items-center gap-2 w-full';

  const barBg = document.createElement('div');
  barBg.className = 'flex-1 bg-gray-200 rounded-full h-2.5';

  const barFill = document.createElement('div');
  barFill.className = 'h-2.5 rounded-full transition-all duration-300';
  barFill.style.width = `${p}%`;
  barFill.style.backgroundColor = classification.color;
  barBg.appendChild(barFill);

  const label = document.createElement('span');
  label.className = 'text-sm font-medium text-gray-600 min-w-[3rem] text-right';
  label.textContent = `${p}%`;

  container.appendChild(barBg);
  container.appendChild(label);

  return container;
}
