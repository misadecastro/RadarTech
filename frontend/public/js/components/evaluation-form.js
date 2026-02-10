const MONTH_NAMES = [
  '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function renderEvaluationForm(container, { onSubmit, onCancel, existingData = null }) {
  const isEdit = existingData !== null;
  const title = isEdit ? 'Editar Avaliação' : 'Nova Avaliação';
  const currentYear = new Date().getFullYear();

  container.innerHTML = `
    <h2 class="text-lg font-bold mb-4">${title}</h2>
    <form id="evaluation-form" class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1" for="form-month">Mês</label>
          <select id="form-month" name="month" required
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
            <option value="">Selecione...</option>
            ${MONTH_NAMES.slice(1).map((name, i) =>
              `<option value="${i + 1}" ${existingData && existingData.month === i + 1 ? 'selected' : ''}>${name}</option>`
            ).join('')}
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1" for="form-year">Ano</label>
          <select id="form-year" name="year" required
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
            <option value="">Selecione...</option>
            ${Array.from({ length: 10 }, (_, i) => currentYear - 2 + i).map(y =>
              `<option value="${y}" ${existingData && existingData.year === y ? 'selected' : ''}>${y}</option>`
            ).join('')}
          </select>
        </div>
      </div>
      <div id="sliders-container"></div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1" for="form-positive">Pontos Positivos</label>
        <textarea id="form-positive" name="positivePoints" rows="3"
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Descreva os pontos positivos do período...">${existingData ? existingData.positivePoints || '' : ''}</textarea>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1" for="form-negative">Pontos Negativos</label>
        <textarea id="form-negative" name="negativePoints" rows="3"
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Descreva os pontos negativos do período...">${existingData ? existingData.negativePoints || '' : ''}</textarea>
      </div>
      <div id="form-error" class="hidden text-red-600 text-sm"></div>
      <div class="flex gap-3 justify-end pt-2">
        <button type="button" id="btn-form-cancel"
          class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
          Cancelar
        </button>
        <button type="submit"
          class="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-semibold">
          Salvar
        </button>
      </div>
    </form>
  `;

  const slidersContainer = container.querySelector('#sliders-container');
  slidersContainer.appendChild(createSlider('costReductionScore', 'Redução de Custos', existingData ? existingData.costReductionScore : 0));
  slidersContainer.appendChild(createSlider('peopleCareScore', 'Cuidamos das Pessoas', existingData ? existingData.peopleCareScore : 0));
  slidersContainer.appendChild(createSlider('innovationScore', 'Inovação', existingData ? existingData.innovationScore : 0));

  const form = container.querySelector('#evaluation-form');
  const errorDiv = container.querySelector('#form-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorDiv.classList.add('hidden');

    const month = parseInt(form.querySelector('#form-month').value, 10);
    const year = parseInt(form.querySelector('#form-year').value, 10);

    if (!month || !year) {
      errorDiv.textContent = 'A competência (mês/ano) é obrigatória.';
      errorDiv.classList.remove('hidden');
      return;
    }

    const data = {
      month,
      year,
      costReductionScore: parseInt(form.querySelector('[name="costReductionScore"]').value, 10),
      peopleCareScore: parseInt(form.querySelector('[name="peopleCareScore"]').value, 10),
      innovationScore: parseInt(form.querySelector('[name="innovationScore"]').value, 10),
      positivePoints: form.querySelector('#form-positive').value,
      negativePoints: form.querySelector('#form-negative').value,
    };

    try {
      await onSubmit(data);
    } catch (err) {
      errorDiv.textContent = err.message || 'Erro ao salvar avaliação.';
      errorDiv.classList.remove('hidden');
    }
  });

  container.querySelector('#btn-form-cancel').addEventListener('click', onCancel);
}
