const API_BASE = '/api/evaluations';

async function handleResponse(response) {
  if (response.status === 204) return null;
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.message || 'Erro inesperado no servidor.');
  }
  return body;
}

async function createEvaluation(data) {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

async function listEvaluations() {
  const response = await fetch(API_BASE);
  return handleResponse(response);
}

async function getEvaluation(id) {
  const response = await fetch(`${API_BASE}/${id}`);
  return handleResponse(response);
}

async function updateEvaluation(id, data) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

async function deleteEvaluation(id) {
  const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
  return handleResponse(response);
}
