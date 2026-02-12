function renderInitiativeForm(container, { existingData, onSubmit, onCancel }) {
  const isEdit = !!existingData;
  container.innerHTML = `
    <h2 class="text-lg font-bold mb-4">${isEdit ? 'Editar Iniciativa' : 'Nova Iniciativa'}</h2>
    <form id="init-form" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Título</label>
        <textarea id="init-title" maxlength="500" required rows="3"
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Descreva a iniciativa...">${isEdit ? (existingData.title || '') : ''}</textarea>
        <p class="text-xs text-gray-400 mt-1"><span id="init-title-count">${isEdit ? (existingData.title || '').length : 0}</span>/500</p>
      </div>
      <div class="flex gap-3 justify-end pt-2">
        <button type="button" id="btn-init-cancel"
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

  const titleInput = container.querySelector('#init-title');
  const titleCount = container.querySelector('#init-title-count');
  titleInput.addEventListener('input', () => {
    titleCount.textContent = titleInput.value.length;
  });

  container.querySelector('#btn-init-cancel').addEventListener('click', onCancel);
  container.querySelector('#init-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    if (!title) return;
    try {
      await onSubmit({ title });
    } catch (err) {
      // error handled by caller
    }
  });
}
