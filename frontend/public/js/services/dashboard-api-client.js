async function fetchDashboard() {
  const response = await fetch('/api/dashboard');
  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.message || 'Erro ao carregar dashboard.');
  }
  return response.json();
}
