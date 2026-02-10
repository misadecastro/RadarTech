document.addEventListener('DOMContentLoaded', () => {
  const listContainer = document.getElementById('evaluation-list');
  const formModal = document.getElementById('form-modal');
  const formContent = document.getElementById('form-content');
  const detailModal = document.getElementById('detail-modal');
  const detailContent = document.getElementById('detail-content');
  const deleteModal = document.getElementById('delete-modal');
  const btnNew = document.getElementById('btn-new-evaluation');
  const btnCancelDelete = document.getElementById('btn-cancel-delete');
  const btnConfirmDelete = document.getElementById('btn-confirm-delete');
  const toastContainer = document.getElementById('toast-container');

  let evaluationsCache = [];
  let pendingDeleteId = null;

  function showToast(message, type = 'success') {
    const colors = {
      success: 'bg-green-600',
      error: 'bg-red-600',
      info: 'bg-indigo-600',
    };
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
  function showDeleteModal() { deleteModal.classList.remove('hidden'); }
  function hideDeleteModal() { deleteModal.classList.add('hidden'); pendingDeleteId = null; }

  async function loadEvaluations() {
    try {
      const result = await listEvaluations();
      evaluationsCache = result.data;
      renderEvaluationList(listContainer, evaluationsCache, {
        onView: handleView,
        onEdit: handleEdit,
        onDelete: handleDeleteRequest,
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
        onDelete: (evId) => { hideDetailModal(); handleDeleteRequest(evId); },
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

  function handleDeleteRequest(id) {
    pendingDeleteId = id;
    showDeleteModal();
  }

  async function handleConfirmDelete() {
    if (!pendingDeleteId) return;
    try {
      await deleteEvaluation(pendingDeleteId);
      hideDeleteModal();
      showToast('Avaliação excluída com sucesso!');
      loadEvaluations();
    } catch (err) {
      hideDeleteModal();
      showToast('Erro ao excluir avaliação.', 'error');
    }
  }

  btnNew.addEventListener('click', handleCreate);
  btnCancelDelete.addEventListener('click', hideDeleteModal);
  btnConfirmDelete.addEventListener('click', handleConfirmDelete);

  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) hideDetailModal();
  });
  formModal.addEventListener('click', (e) => {
    if (e.target === formModal) hideFormModal();
  });
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) hideDeleteModal();
  });

  loadEvaluations();
});
