const PILLAR_COLORS = {
  COST_REDUCTION: { bg: 'bg-red-100', text: 'text-red-800', label: 'Redução de Custo' },
  INNOVATION: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Inovação' },
  PEOPLE_CARE: { bg: 'bg-green-100', text: 'text-green-800', label: 'Cuidamos das Pessoas' },
};

const STATUS_STYLES = {
  IN_PROGRESS: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Em Andamento' },
  COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Concluído' },
  CANCELLED: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Cancelado' },
};

function renderOkrTree(container, objectives, handlers, expandState) {
  container.innerHTML = '';

  if (!objectives || objectives.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 text-gray-400">
        <p class="text-lg mb-2">Nenhum objetivo cadastrado</p>
        <p class="text-sm">Clique em "+ Novo Objetivo" para começar</p>
      </div>
    `;
    return;
  }

  objectives.forEach(obj => {
    const pillar = PILLAR_COLORS[obj.pillar] || PILLAR_COLORS.COST_REDUCTION;
    const progress = obj.progress || 0;
    const isExpanded = expandState && expandState.isObjectiveExpanded(obj.id);
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl shadow-sm border border-gray-200 mb-4 overflow-hidden';
    card.dataset.objectiveId = obj.id;

    card.innerHTML = `
      <div class="objective-header p-4 cursor-pointer hover:bg-gray-50 transition">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-2">
              <span class="inline-block px-2 py-0.5 rounded-full text-xs font-medium ${pillar.bg} ${pillar.text}">
                ${pillar.label}
              </span>
              <span class="text-xs text-gray-400 objective-toggle">${isExpanded ? '&#9660;' : '&#9654;'}</span>
            </div>
            <h3 class="font-semibold text-gray-800">${escapeHtml(obj.title)}</h3>
            ${obj.description ? `<p class="text-sm text-gray-500 mt-1" style="white-space: pre-line">${escapeHtml(obj.description)}</p>` : ''}
          </div>
          <div class="flex items-center gap-2 ml-4">
            <button class="btn-edit-obj p-1 text-gray-400 hover:text-indigo-600" title="Editar">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
            </button>
            <button class="btn-delete-obj p-1 text-gray-400 hover:text-red-600" title="Excluir">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </div>
        <div class="mt-2" id="progress-obj-${obj.id}"></div>
      </div>
      <div class="objective-body ${isExpanded ? '' : 'hidden'} border-t border-gray-100">
        <div class="p-4 pl-8 space-y-3" id="kr-list-${obj.id}">
          <p class="text-sm text-gray-400">Carregando resultados chave...</p>
        </div>
        <div class="px-4 pb-4 pl-8">
          <button class="btn-add-kr text-sm text-indigo-600 hover:text-indigo-800 font-medium">
            + Adicionar Resultado Chave
          </button>
        </div>
      </div>
    `;

    // Progress bar
    const progressContainer = card.querySelector(`#progress-obj-${obj.id}`);
    progressContainer.appendChild(createProgressBar(progress));

    // Toggle expand/collapse
    const header = card.querySelector('.objective-header');
    const body = card.querySelector('.objective-body');
    const toggle = card.querySelector('.objective-toggle');
    header.addEventListener('click', async (e) => {
      if (e.target.closest('.btn-edit-obj') || e.target.closest('.btn-delete-obj')) return;
      body.classList.toggle('hidden');
      toggle.innerHTML = body.classList.contains('hidden') ? '&#9654;' : '&#9660;';
      if (expandState) {
        if (body.classList.contains('hidden')) {
          expandState.collapseObjective(obj.id);
        } else {
          expandState.expandObjective(obj.id);
        }
      }
      if (!body.classList.contains('hidden') && handlers.onExpandObjective) {
        await handlers.onExpandObjective(obj.id, card.querySelector(`#kr-list-${obj.id}`), expandState);
      }
    });

    // Edit/Delete buttons
    card.querySelector('.btn-edit-obj').addEventListener('click', (e) => {
      e.stopPropagation();
      if (handlers.onEditObjective) handlers.onEditObjective(obj);
    });
    card.querySelector('.btn-delete-obj').addEventListener('click', (e) => {
      e.stopPropagation();
      if (handlers.onDeleteObjective) handlers.onDeleteObjective(obj);
    });

    // Add Key Result button
    card.querySelector('.btn-add-kr').addEventListener('click', () => {
      if (handlers.onAddKeyResult) handlers.onAddKeyResult(obj.id);
    });

    container.appendChild(card);

    // Auto-expand: lazy-load key results for restored expanded objectives
    if (isExpanded && handlers.onExpandObjective) {
      handlers.onExpandObjective(obj.id, card.querySelector(`#kr-list-${obj.id}`), expandState);
    }
  });
}

function renderKeyResults(container, keyResults, handlers, expandState) {
  container.innerHTML = '';

  if (!keyResults || keyResults.length === 0) {
    container.innerHTML = '<p class="text-sm text-gray-400 italic">Nenhum resultado chave. Adicione um para definir metas mensuráveis.</p>';
    return;
  }

  keyResults.forEach(kr => {
    const progress = kr.progress || 0;
    const isExpanded = expandState && expandState.isKeyResultExpanded(kr.id);
    const krEl = document.createElement('div');
    krEl.className = 'bg-gray-50 rounded-lg p-3 border border-gray-200';
    krEl.dataset.keyResultId = kr.id;

    krEl.innerHTML = `
      <div class="kr-header cursor-pointer">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-400 kr-toggle">${isExpanded ? '&#9660;' : '&#9654;'}</span>
              <span class="font-medium text-sm text-gray-700">${escapeHtml(kr.title)}</span>
            </div>
          </div>
          <div class="flex items-center gap-1 ml-2">
            <button class="btn-edit-kr p-1 text-gray-400 hover:text-indigo-600" title="Editar">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
            </button>
            <button class="btn-delete-kr p-1 text-gray-400 hover:text-red-600" title="Excluir">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </div>
        <div class="mt-1 ml-5" id="progress-kr-${kr.id}"></div>
      </div>
      <div class="kr-body ${isExpanded ? '' : 'hidden'} mt-2 ml-5 space-y-2" id="init-list-${kr.id}">
        <p class="text-xs text-gray-400">Carregando iniciativas...</p>
      </div>
      <div class="kr-add-init ${isExpanded ? '' : 'hidden'} mt-2 ml-5">
        <button class="btn-add-init text-xs text-indigo-600 hover:text-indigo-800 font-medium">
          + Adicionar Iniciativa
        </button>
      </div>
    `;

    // Progress bar
    const progressContainer = krEl.querySelector(`#progress-kr-${kr.id}`);
    progressContainer.appendChild(createProgressBar(progress));

    // Toggle
    const krHeader = krEl.querySelector('.kr-header');
    const krBody = krEl.querySelector('.kr-body');
    const krAddInit = krEl.querySelector('.kr-add-init');
    const krToggle = krEl.querySelector('.kr-toggle');
    krHeader.addEventListener('click', async (e) => {
      if (e.target.closest('.btn-edit-kr') || e.target.closest('.btn-delete-kr')) return;
      krBody.classList.toggle('hidden');
      krAddInit.classList.toggle('hidden');
      krToggle.innerHTML = krBody.classList.contains('hidden') ? '&#9654;' : '&#9660;';
      if (expandState) {
        if (krBody.classList.contains('hidden')) {
          expandState.collapseKeyResult(kr.id);
        } else {
          expandState.expandKeyResult(kr.id);
        }
      }
      if (!krBody.classList.contains('hidden') && handlers.onExpandKeyResult) {
        await handlers.onExpandKeyResult(kr.id, krEl.querySelector(`#init-list-${kr.id}`));
      }
    });

    // Edit/Delete
    krEl.querySelector('.btn-edit-kr').addEventListener('click', (e) => {
      e.stopPropagation();
      if (handlers.onEditKeyResult) handlers.onEditKeyResult(kr);
    });
    krEl.querySelector('.btn-delete-kr').addEventListener('click', (e) => {
      e.stopPropagation();
      if (handlers.onDeleteKeyResult) handlers.onDeleteKeyResult(kr);
    });

    // Add Initiative
    krEl.querySelector('.btn-add-init').addEventListener('click', () => {
      if (handlers.onAddInitiative) handlers.onAddInitiative(kr.id);
    });

    container.appendChild(krEl);

    // Auto-expand: lazy-load initiatives for restored expanded key results
    if (isExpanded && handlers.onExpandKeyResult) {
      handlers.onExpandKeyResult(kr.id, krEl.querySelector(`#init-list-${kr.id}`));
    }
  });
}

function renderInitiatives(container, initiatives, handlers) {
  container.innerHTML = '';

  if (!initiatives || initiatives.length === 0) {
    container.innerHTML = '<p class="text-xs text-gray-400 italic">Nenhuma iniciativa. Adicione uma para definir ações concretas.</p>';
    return;
  }

  initiatives.forEach(init => {
    const statusStyle = STATUS_STYLES[init.status] || STATUS_STYLES.IN_PROGRESS;
    const initEl = document.createElement('div');
    initEl.className = 'bg-white rounded p-2 border border-gray-200 text-sm';
    initEl.dataset.initiativeId = init.id;

    const isCompleted = init.status === 'COMPLETED';
    const isCancelled = init.status === 'CANCELLED';
    const progressDisabled = isCompleted || isCancelled;

    initEl.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="flex-1">
          <p class="text-gray-700">${escapeHtml(init.title)}</p>
          <div class="flex items-center gap-2 mt-1">
            <select class="init-status text-xs border border-gray-300 rounded px-1 py-0.5 ${statusStyle.bg} ${statusStyle.text}">
              <option value="IN_PROGRESS" ${init.status === 'IN_PROGRESS' ? 'selected' : ''}>Em Andamento</option>
              <option value="COMPLETED" ${init.status === 'COMPLETED' ? 'selected' : ''}>Concluído</option>
              <option value="CANCELLED" ${init.status === 'CANCELLED' ? 'selected' : ''}>Cancelado</option>
            </select>
            <input type="range" class="init-progress flex-1 h-1.5 accent-indigo-600" min="0" max="100" step="1"
              value="${init.progress}" ${progressDisabled ? 'disabled' : ''}>
            <span class="init-progress-label text-xs text-gray-500 min-w-[2.5rem] text-right">${init.progress}%</span>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button class="btn-edit-init p-1 text-gray-400 hover:text-indigo-600" title="Editar">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
          </button>
          <button class="btn-delete-init p-1 text-gray-400 hover:text-red-600" title="Excluir">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
          </button>
        </div>
      </div>
    `;

    // Status change
    const statusSelect = initEl.querySelector('.init-status');
    const progressSlider = initEl.querySelector('.init-progress');
    const progressLabel = initEl.querySelector('.init-progress-label');

    statusSelect.addEventListener('change', async () => {
      if (handlers.onUpdateInitiative) {
        await handlers.onUpdateInitiative(init.id, { status: statusSelect.value });
      }
    });

    // Progress change (debounced)
    let progressTimeout;
    progressSlider.addEventListener('input', () => {
      progressLabel.textContent = `${progressSlider.value}%`;
    });
    progressSlider.addEventListener('change', async () => {
      clearTimeout(progressTimeout);
      progressTimeout = setTimeout(async () => {
        if (handlers.onUpdateInitiative) {
          await handlers.onUpdateInitiative(init.id, { progress: parseInt(progressSlider.value) });
        }
      }, 300);
    });

    // Edit/Delete
    initEl.querySelector('.btn-edit-init').addEventListener('click', () => {
      if (handlers.onEditInitiative) handlers.onEditInitiative(init);
    });
    initEl.querySelector('.btn-delete-init').addEventListener('click', () => {
      if (handlers.onDeleteInitiative) handlers.onDeleteInitiative(init);
    });

    container.appendChild(initEl);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
