const OKR_API = '/api';

async function handleOkrResponse(response) {
  if (response.status === 204) return null;
  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.message || 'Erro inesperado no servidor.');
    error.status = response.status;
    error.body = body;
    throw error;
  }
  return body;
}

// Objectives
async function createObjective(data) {
  const response = await fetch(`${OKR_API}/objectives`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleOkrResponse(response);
}

async function listObjectives() {
  const response = await fetch(`${OKR_API}/objectives`);
  return handleOkrResponse(response);
}

async function getObjective(id) {
  const response = await fetch(`${OKR_API}/objectives/${id}`);
  return handleOkrResponse(response);
}

async function updateObjective(id, data) {
  const response = await fetch(`${OKR_API}/objectives/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleOkrResponse(response);
}

async function deleteObjective(id) {
  const response = await fetch(`${OKR_API}/objectives/${id}`, { method: 'DELETE' });
  return handleOkrResponse(response);
}

// Key Results
async function createKeyResult(objectiveId, data) {
  const response = await fetch(`${OKR_API}/objectives/${objectiveId}/key-results`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleOkrResponse(response);
}

async function listKeyResults(objectiveId) {
  const response = await fetch(`${OKR_API}/objectives/${objectiveId}/key-results`);
  return handleOkrResponse(response);
}

async function getKeyResult(id) {
  const response = await fetch(`${OKR_API}/key-results/${id}`);
  return handleOkrResponse(response);
}

async function updateKeyResult(id, data) {
  const response = await fetch(`${OKR_API}/key-results/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleOkrResponse(response);
}

async function deleteKeyResult(id) {
  const response = await fetch(`${OKR_API}/key-results/${id}`, { method: 'DELETE' });
  return handleOkrResponse(response);
}

// Initiatives
async function createInitiative(keyResultId, data) {
  const response = await fetch(`${OKR_API}/key-results/${keyResultId}/initiatives`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleOkrResponse(response);
}

async function listInitiatives(keyResultId) {
  const response = await fetch(`${OKR_API}/key-results/${keyResultId}/initiatives`);
  return handleOkrResponse(response);
}

async function getInitiative(id) {
  const response = await fetch(`${OKR_API}/initiatives/${id}`);
  return handleOkrResponse(response);
}

async function updateInitiative(id, data) {
  const response = await fetch(`${OKR_API}/initiatives/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleOkrResponse(response);
}

async function deleteInitiative(id) {
  const response = await fetch(`${OKR_API}/initiatives/${id}`, { method: 'DELETE' });
  return handleOkrResponse(response);
}
