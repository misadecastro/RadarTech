document.addEventListener('DOMContentLoaded', () => {
  // ============ Shared Elements ============
  const formModal = document.getElementById('form-modal');
  const formContent = document.getElementById('form-content');
  const detailModal = document.getElementById('detail-modal');
  const detailContent = document.getElementById('detail-content');
  const deleteModal = document.getElementById('delete-modal');
  const deleteModalTitle = document.getElementById('delete-modal-title');
  const deleteModalMessage = document.getElementById('delete-modal-message');
  const btnCancelDelete = document.getElementById('btn-cancel-delete');
  const btnConfirmDelete = document.getElementById('btn-confirm-delete');
  const toastContainer = document.getElementById('toast-container');

  let pendingDeleteCallback = null;

  function showToast(message, type = 'success') {
    const colors = { success: 'bg-green-600', error: 'bg-red-600', info: 'bg-indigo-600' };
    const toast = document.createElement('div');
    toast.className = `${colors[type]} text-white px-4 py-2 rounded-lg shadow-lg text-sm`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function showFormModal() { formModal.classList.remove('hidden'); }
  function hideFormModal() { formModal.classList.add('hidden'); }
  function showDetailModal() { detailModal.classList.remove('hidden'); }
  function hideDetailModal() { detailModal.classList.add('hidden'); }
  function showDeleteConfirm(title, message, onConfirm) {
    deleteModalTitle.textContent = title;
    deleteModalMessage.textContent = message;
    pendingDeleteCallback = onConfirm;
    deleteModal.classList.remove('hidden');
  }
  function hideDeleteModal() { deleteModal.classList.add('hidden'); pendingDeleteCallback = null; }

  btnCancelDelete.addEventListener('click', hideDeleteModal);
  btnConfirmDelete.addEventListener('click', async () => {
    if (pendingDeleteCallback) {
      try { await pendingDeleteCallback(); } catch (err) { showToast('Erro ao excluir.', 'error'); }
    }
    hideDeleteModal();
  });

  detailModal.addEventListener('click', (e) => { if (e.target === detailModal) hideDetailModal(); });
  formModal.addEventListener('click', (e) => { if (e.target === formModal) hideFormModal(); });
  deleteModal.addEventListener('click', (e) => { if (e.target === deleteModal) hideDeleteModal(); });

  // ============ Tab Navigation ============
  const tabDashboard = document.getElementById('tab-dashboard');
  const tabEvaluations = document.getElementById('tab-evaluations');
  const tabOkrs = document.getElementById('tab-okrs');
  const sectionDashboard = document.getElementById('section-dashboard');
  const sectionEvaluations = document.getElementById('section-evaluations');
  const sectionOkrs = document.getElementById('section-okrs');

  const activeTabClass = 'bg-white text-indigo-700';
  const inactiveTabClass = 'bg-indigo-600 text-indigo-200 hover:bg-indigo-500';

  function switchTab(tab) {
    const tabs = [tabDashboard, tabEvaluations, tabOkrs];
    const sections = [sectionDashboard, sectionEvaluations, sectionOkrs];

    tabs.forEach(t => { t.className = `tab-btn px-4 py-2 rounded-t-lg font-semibold ${inactiveTabClass}`; });
    sections.forEach(s => s.classList.add('hidden'));

    if (tab === 'dashboard') {
      tabDashboard.className = `tab-btn px-4 py-2 rounded-t-lg font-semibold ${activeTabClass}`;
      sectionDashboard.classList.remove('hidden');
      loadDashboard();
    } else if (tab === 'evaluations') {
      tabEvaluations.className = `tab-btn px-4 py-2 rounded-t-lg font-semibold ${activeTabClass}`;
      sectionEvaluations.classList.remove('hidden');
      loadEvaluations();
    } else {
      tabOkrs.className = `tab-btn px-4 py-2 rounded-t-lg font-semibold ${activeTabClass}`;
      sectionOkrs.classList.remove('hidden');
      loadOkrTree();
    }
  }

  tabDashboard.addEventListener('click', () => switchTab('dashboard'));
  tabEvaluations.addEventListener('click', () => switchTab('evaluations'));
  tabOkrs.addEventListener('click', () => switchTab('okrs'));

  // ============ Evaluation Section ============
  const listContainer = document.getElementById('evaluation-list');
  const btnNewEval = document.getElementById('btn-new-evaluation');
  let evaluationsCache = [];

  async function loadEvaluations() {
    try {
      const result = await listEvaluations();
      evaluationsCache = result.data;
      renderEvaluationList(listContainer, evaluationsCache, {
        onView: handleView,
        onEdit: handleEdit,
        onDelete: handleEvalDeleteRequest,
      });
    } catch (err) {
      showToast('Erro ao carregar avaliações.', 'error');
    }
  }

  async function handleView(id) {
    try {
      const evaluation = await getEvaluation(id);
      renderEvaluationDetail(detailContent, evaluation, {
        onEdit: (evId) => { hideDetailModal(); handleEdit(evId); },
        onDelete: (evId) => { hideDetailModal(); handleEvalDeleteRequest(evId); },
        onClose: hideDetailModal,
      });
      showDetailModal();
    } catch (err) {
      showToast('Erro ao carregar detalhes.', 'error');
    }
  }

  function handleCreate() {
    renderEvaluationForm(formContent, {
      onSubmit: async (data) => {
        await createEvaluation(data);
        hideFormModal();
        showToast('Avaliação criada com sucesso!');
        loadEvaluations();
      },
      onCancel: hideFormModal,
    });
    showFormModal();
  }

  async function handleEdit(id) {
    try {
      const evaluation = await getEvaluation(id);
      renderEvaluationForm(formContent, {
        existingData: evaluation,
        onSubmit: async (data) => {
          await updateEvaluation(id, data);
          hideFormModal();
          showToast('Avaliação atualizada com sucesso!');
          loadEvaluations();
        },
        onCancel: hideFormModal,
      });
      showFormModal();
    } catch (err) {
      showToast('Erro ao carregar avaliação para edição.', 'error');
    }
  }

  function handleEvalDeleteRequest(id) {
    showDeleteConfirm('Confirmar Exclusão', 'Tem certeza que deseja excluir esta avaliação?', async () => {
      await deleteEvaluation(id);
      showToast('Avaliação excluída com sucesso!');
      loadEvaluations();
    });
  }

  btnNewEval.addEventListener('click', handleCreate);

  // ============ OKR Section ============
  const okrTreeContainer = document.getElementById('okr-tree');
  const btnNewObjective = document.getElementById('btn-new-objective');
  const expandState = createExpandState();

  async function loadOkrTree() {
    try {
      const result = await listObjectives();
      renderOkrTree(okrTreeContainer, result.data, okrHandlers, expandState);
    } catch (err) {
      showToast('Erro ao carregar OKRs.', 'error');
    }
  }

  const okrHandlers = {
    onExpandObjective: async (objectiveId, krListContainer, expState) => {
      try {
        const obj = await getObjective(objectiveId);
        renderKeyResults(krListContainer, obj.keyResults || [], okrHandlers, expState || expandState);
      } catch (err) {
        krListContainer.innerHTML = '<p class="text-sm text-red-500">Erro ao carregar resultados chave.</p>';
      }
    },
    onExpandKeyResult: async (keyResultId, initListContainer) => {
      try {
        const kr = await getKeyResult(keyResultId);
        renderInitiatives(initListContainer, kr.initiatives || [], okrHandlers);
      } catch (err) {
        initListContainer.innerHTML = '<p class="text-xs text-red-500">Erro ao carregar iniciativas.</p>';
      }
    },
    onEditObjective: (obj) => {
      renderObjectiveForm(formContent, {
        existingData: obj,
        onSubmit: async (data) => {
          await updateObjective(obj.id, data);
          hideFormModal();
          showToast('Objetivo atualizado com sucesso!');
          loadOkrTree();
        },
        onCancel: hideFormModal,
      });
      showFormModal();
    },
    onDeleteObjective: (obj) => {
      showDeleteConfirm(
        'Excluir Objetivo',
        `Tem certeza que deseja excluir "${obj.title}"? Todos os resultados chave e iniciativas vinculados serão removidos.`,
        async () => {
          await deleteObjective(obj.id);
          expandState.collapseObjective(obj.id);
          showToast('Objetivo excluído com sucesso!');
          loadOkrTree();
        }
      );
    },
    onAddKeyResult: (objectiveId) => {
      renderKeyResultForm(formContent, {
        onSubmit: async (data) => {
          await createKeyResult(objectiveId, data);
          hideFormModal();
          showToast('Resultado Chave criado com sucesso!');
          loadOkrTree();
        },
        onCancel: hideFormModal,
      });
      showFormModal();
    },
    onEditKeyResult: (kr) => {
      renderKeyResultForm(formContent, {
        existingData: kr,
        onSubmit: async (data) => {
          await updateKeyResult(kr.id, data);
          hideFormModal();
          showToast('Resultado Chave atualizado com sucesso!');
          loadOkrTree();
        },
        onCancel: hideFormModal,
      });
      showFormModal();
    },
    onDeleteKeyResult: (kr) => {
      showDeleteConfirm(
        'Excluir Resultado Chave',
        `Tem certeza que deseja excluir "${kr.title}"? Todas as iniciativas vinculadas serão removidas.`,
        async () => {
          await deleteKeyResult(kr.id);
          expandState.collapseKeyResult(kr.id);
          showToast('Resultado Chave excluído com sucesso!');
          loadOkrTree();
        }
      );
    },
    onAddInitiative: (keyResultId) => {
      renderInitiativeForm(formContent, {
        onSubmit: async (data) => {
          await createInitiative(keyResultId, data);
          hideFormModal();
          showToast('Iniciativa criada com sucesso!');
          loadOkrTree();
        },
        onCancel: hideFormModal,
      });
      showFormModal();
    },
    onEditInitiative: (init) => {
      renderInitiativeForm(formContent, {
        existingData: init,
        onSubmit: async (data) => {
          await updateInitiative(init.id, data);
          hideFormModal();
          showToast('Iniciativa atualizada com sucesso!');
          loadOkrTree();
        },
        onCancel: hideFormModal,
      });
      showFormModal();
    },
    onDeleteInitiative: (init) => {
      showDeleteConfirm(
        'Excluir Iniciativa',
        `Tem certeza que deseja excluir "${init.title}"?`,
        async () => {
          await deleteInitiative(init.id);
          showToast('Iniciativa excluída com sucesso!');
          loadOkrTree();
        }
      );
    },
    onUpdateInitiative: async (id, data) => {
      try {
        await updateInitiative(id, data);
        loadOkrTree();
      } catch (err) {
        showToast(err.message || 'Erro ao atualizar iniciativa.', 'error');
      }
    },
  };

  btnNewObjective.addEventListener('click', () => {
    renderObjectiveForm(formContent, {
      onSubmit: async (data) => {
        await createObjective(data);
        hideFormModal();
        showToast('Objetivo criado com sucesso!');
        loadOkrTree();
      },
      onCancel: hideFormModal,
    });
    showFormModal();
  });

  // ============ Initialize ============
  switchTab('dashboard');
});
