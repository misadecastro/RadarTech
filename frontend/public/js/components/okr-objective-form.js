const PILLAR_OPTIONS = [
  { value: 'COST_REDUCTION', label: 'Redução de Custo' },
  { value: 'INNOVATION', label: 'Inovação' },
  { value: 'PEOPLE_CARE', label: 'Cuidamos das Pessoas' },
];

function renderObjectiveForm(container, { existingData, onSubmit, onCancel }) {
  const isEdit = !!existingData;
  container.innerHTML = `
    <h2 class="text-lg font-bold mb-4">${isEdit ? 'Editar Objetivo' : 'Novo Objetivo'}</h2>
    <form id="objective-form" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Título</label>
        <input type="text" id="obj-title" maxlength="200" required
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          value="${isEdit ? (existingData.title || '').replace(/"/g, '&quot;') : ''}"
          placeholder="Descreva o objetivo...">
        <p class="text-xs text-gray-400 mt-1"><span id="obj-title-count">${isEdit ? (existingData.title || '').length : 0}</span>/200</p>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Pilar</label>
        <select id="obj-pillar" required
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
          <option value="">Selecione um pilar...</option>
          ${PILLAR_OPTIONS.map(p => `<option value="${p.value}" ${isEdit && existingData.pillar === p.value ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Descrição (opcional)</label>
        <textarea id="obj-description" maxlength="1000" rows="3"
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Adicione contexto sobre o objetivo...">${isEdit ? (existingData.description || '').replace(/</g, '&lt;') : ''}</textarea>
        <p class="text-xs text-gray-400 mt-1"><span id="obj-desc-count">${isEdit ? (existingData.description || '').length : 0}</span>/1000</p>
      </div>
      <div class="flex gap-3 justify-end pt-2">
        <button type="button" id="btn-obj-cancel"
          class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
          Cancelar
        </button>
        <button type="submit"
          class="px-4 py-2 rounded-lg bg-indigo-700 text-white font-semibold hover:bg-indigo-800">
          ${isEdit ? 'Salvar' : 'Criar'}
        </button>
      </div>
    </form>
  `;

  const titleInput = container.querySelector('#obj-title');
  const titleCount = container.querySelector('#obj-title-count');
  titleInput.addEventListener('input', () => {
    titleCount.textContent = titleInput.value.length;
  });

  const descInput = container.querySelector('#obj-description');
  const descCount = container.querySelector('#obj-desc-count');
  descInput.addEventListener('input', () => {
    descCount.textContent = descInput.value.length;
  });

  container.querySelector('#btn-obj-cancel').addEventListener('click', onCancel);
  container.querySelector('#objective-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const descValue = descInput.value.trim();
    const data = {
      title: titleInput.value.trim(),
      pillar: container.querySelector('#obj-pillar').value,
    };
    if (descValue) {
      data.description = descValue;
    }
    if (!data.title || !data.pillar) return;
    try {
      await onSubmit(data);
    } catch (err) {
      // error handled by caller
    }
  });
}
