function renderEvaluationList(container, evaluations, { onView, onEdit, onDelete }) {
  if (!evaluations || evaluations.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12">
        <div class="text-gray-400 text-5xl mb-4">📋</div>
        <h2 class="text-xl font-semibold text-gray-600 mb-2">Nenhuma avaliação registrada</h2>
        <p class="text-gray-500 mb-4">Clique em "Nova Avaliação" para criar a primeira.</p>
      </div>
    `;
    return;
  }

  const monthNames = [
    '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  const cards = evaluations.map((ev) => {
    const pillars = [
      { label: 'Redução de Custos', score: ev.costReductionScore },
      { label: 'Cuidamos das Pessoas', score: ev.peopleCareScore },
      { label: 'Inovação', score: ev.innovationScore },
    ];

    const pillarBadges = pillars.map((p) => {
      const cls = classifyScore(p.score);
      return `
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-600">${p.label}</span>
          <div class="flex items-center gap-2">
            <span class="font-bold" style="color: ${cls.color}">${p.score}</span>
            <span class="px-2 py-0.5 rounded-full text-xs font-medium ${cls.bgClass}">${cls.label}</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition cursor-pointer"
           data-id="${ev.id}">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-lg font-semibold text-indigo-700">${monthNames[ev.month]} / ${ev.year}</h3>
          <div class="flex gap-2">
            <button class="btn-edit text-sm px-3 py-1 rounded-lg border border-indigo-300 text-indigo-600 hover:bg-indigo-50"
                    data-id="${ev.id}">Editar</button>
            <button class="btn-delete text-sm px-3 py-1 rounded-lg border border-red-300 text-red-600 hover:bg-red-50"
                    data-id="${ev.id}">Excluir</button>
          </div>
        </div>
        <div class="space-y-2">${pillarBadges}</div>
        ${ev.positivePoints ? `<p class="mt-3 text-sm text-green-700 line-clamp-2"><strong>+</strong> ${escapeHtml(ev.positivePoints)}</p>` : ''}
        ${ev.negativePoints ? `<p class="mt-1 text-sm text-red-700 line-clamp-2"><strong>-</strong> ${escapeHtml(ev.negativePoints)}</p>` : ''}
      </div>
    `;
  }).join('');

  container.innerHTML = `<div class="space-y-4">${cards}</div>`;

  container.querySelectorAll('[data-id]').forEach((card) => {
    if (card.classList.contains('btn-edit') || card.classList.contains('btn-delete')) return;
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-edit') || e.target.closest('.btn-delete')) return;
      onView(card.dataset.id);
    });
  });

  container.querySelectorAll('.btn-edit').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onEdit(btn.dataset.id);
    });
  });

  container.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onDelete(btn.dataset.id);
    });
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderEvaluationDetail(container, evaluation, { onEdit, onDelete, onClose }) {
  const monthNames = [
    '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  const pillars = [
    { label: 'Redução de Custos', score: evaluation.costReductionScore },
    { label: 'Cuidamos das Pessoas', score: evaluation.peopleCareScore },
    { label: 'Inovação', score: evaluation.innovationScore },
  ];

  const pillarRows = pillars.map((p) => {
    const cls = classifyScore(p.score);
    return `
      <div class="flex items-center justify-between py-2 border-b border-gray-100">
        <span class="text-gray-700">${p.label}</span>
        <div class="flex items-center gap-2">
          <span class="text-xl font-bold" style="color: ${cls.color}">${p.score}</span>
          <span class="px-2 py-0.5 rounded-full text-xs font-medium ${cls.bgClass}">${cls.label}</span>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold text-indigo-700">${monthNames[evaluation.month]} / ${evaluation.year}</h2>
      <button id="btn-close-detail" class="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
    </div>
    <div class="space-y-0 mb-4">${pillarRows}</div>
    ${evaluation.positivePoints ? `
      <div class="mb-3">
        <h4 class="text-sm font-semibold text-green-700 mb-1">Pontos Positivos</h4>
        <p class="text-sm text-gray-700 bg-green-50 rounded-lg p-3">${escapeHtml(evaluation.positivePoints)}</p>
      </div>
    ` : ''}
    ${evaluation.negativePoints ? `
      <div class="mb-3">
        <h4 class="text-sm font-semibold text-red-700 mb-1">Pontos Negativos</h4>
        <p class="text-sm text-gray-700 bg-red-50 rounded-lg p-3">${escapeHtml(evaluation.negativePoints)}</p>
      </div>
    ` : ''}
    <div class="flex gap-3 justify-end pt-2 border-t border-gray-100">
      <button id="btn-detail-edit" class="px-4 py-2 rounded-lg border border-indigo-300 text-indigo-600 hover:bg-indigo-50 font-medium">Editar</button>
      <button id="btn-detail-delete" class="px-4 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 font-medium">Excluir</button>
    </div>
  `;

  container.querySelector('#btn-close-detail').addEventListener('click', onClose);
  container.querySelector('#btn-detail-edit').addEventListener('click', () => onEdit(evaluation.id));
  container.querySelector('#btn-detail-delete').addEventListener('click', () => onDelete(evaluation.id));
}
