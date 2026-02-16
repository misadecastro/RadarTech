let evolutionChartInstance = null;

function escapeHtmlDash(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

async function loadDashboard() {
  try {
    const data = await fetchDashboard();
    renderEvalSummary(data.evaluationSummary);
    renderEvolutionChart(data.evolution);
    renderOkrIndicators(data.okrIndicators);
  } catch (err) {
    console.error('Dashboard error:', err);
  }
}

// ============ US1: Evaluation Summary ============

function renderEvalSummary(summary) {
  const container = document.getElementById('dashboard-eval-summary');
  if (!summary || summary.total === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-xl shadow p-6 text-center">
        <p class="text-gray-400 text-lg mb-2">Nenhuma avaliação registrada</p>
        <p class="text-gray-400 text-sm">Acesse a aba "Avaliação Mensal" para criar sua primeira avaliação.</p>
      </div>`;
    return;
  }

  const latest = summary.latest;
  const avg = summary.averages;
  const MONTH_NAMES = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  container.innerHTML = `
    <div class="bg-white rounded-xl shadow p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-800">Última Avaliação</h3>
        <span class="text-sm text-gray-500">${MONTH_NAMES[latest.month]}/${latest.year}</span>
      </div>
      <div class="grid grid-cols-3 gap-4 mb-6">
        ${renderScoreCard('Pessoas', latest.peopleCareScore, latest.ratings.peopleCare)}
        ${renderScoreCard('Custos', latest.costReductionScore, latest.ratings.costReduction)}
        ${renderScoreCard('Inovação', latest.innovationScore, latest.ratings.innovation)}
      </div>
      <div class="border-t pt-4">
        <h4 class="text-sm font-semibold text-gray-600 mb-3">Médias Gerais (${summary.total} avaliações)</h4>
        <div class="grid grid-cols-3 gap-4">
          ${renderAvgCard('Pessoas', avg.peopleCare)}
          ${renderAvgCard('Custos', avg.costReduction)}
          ${renderAvgCard('Inovação', avg.innovation)}
        </div>
      </div>
    </div>`;
}

function renderScoreCard(label, score, rating) {
  return `
    <div class="text-center">
      <p class="text-sm text-gray-500 mb-1">${escapeHtmlDash(label)}</p>
      <p class="text-3xl font-bold" style="color: ${rating.color}">${score}</p>
      <span class="inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium"
        style="background-color: ${rating.color}20; color: ${rating.color}">
        ${escapeHtmlDash(rating.label)}
      </span>
    </div>`;
}

function renderAvgCard(label, value) {
  return `
    <div class="text-center">
      <p class="text-sm text-gray-500">${escapeHtmlDash(label)}</p>
      <p class="text-xl font-semibold text-gray-800">${value}</p>
    </div>`;
}

// ============ US2: Evolution Chart ============

function renderEvolutionChart(evolution) {
  const canvas = document.getElementById('evolution-chart');
  const wrapper = document.getElementById('chart-wrapper');
  const emptyMsg = document.getElementById('chart-empty-message');

  if (evolutionChartInstance) {
    evolutionChartInstance.destroy();
    evolutionChartInstance = null;
  }

  if (!evolution || evolution.length === 0) {
    wrapper.classList.add('hidden');
    emptyMsg.classList.remove('hidden');
    return;
  }

  wrapper.classList.remove('hidden');
  emptyMsg.classList.add('hidden');

  const labels = evolution.map(e => e.label);

  evolutionChartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Pessoas',
          data: evolution.map(e => e.peopleCareScore),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
          fill: false,
          pointRadius: evolution.length === 1 ? 6 : 4,
        },
        {
          label: 'Custos',
          data: evolution.map(e => e.costReductionScore),
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.3,
          fill: false,
          pointRadius: evolution.length === 1 ? 6 : 4,
        },
        {
          label: 'Inovação',
          data: evolution.map(e => e.innovationScore),
          borderColor: '#22C55E',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.3,
          fill: false,
          pointRadius: evolution.length === 1 ? 6 : 4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 10,
          ticks: { stepSize: 2 },
        },
      },
    },
  });
}

// ============ US3: OKR Indicators ============

function renderOkrIndicators(indicators) {
  const container = document.getElementById('dashboard-okr-indicators');

  if (!indicators || indicators.counters.objectives === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-xl shadow p-6 text-center">
        <p class="text-gray-400 text-lg mb-2">Nenhum objetivo cadastrado</p>
        <p class="text-gray-400 text-sm">Acesse a aba "OKRs" para criar seu primeiro objetivo.</p>
      </div>`;
    return;
  }

  const cls = indicators.progressClassification;
  const dist = indicators.initiativeDistribution;

  container.innerHTML = `
    <div class="bg-white rounded-xl shadow p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Indicadores OKR</h3>

      <!-- Overall Progress -->
      <div class="mb-6">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-600">Progresso Geral</span>
          <span class="text-sm font-medium px-2 py-0.5 rounded-full"
            style="background-color: ${cls.color}20; color: ${cls.color}">
            ${escapeHtmlDash(cls.label)}
          </span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-3">
          <div class="h-3 rounded-full transition-all duration-300"
            style="width: ${indicators.overallProgress}%; background-color: ${cls.color}"></div>
        </div>
        <p class="text-right text-sm text-gray-500 mt-1">${indicators.overallProgress}%</p>
      </div>

      <!-- By Pillar -->
      ${indicators.byPillar.length > 0 ? `
        <div class="mb-6">
          <h4 class="text-sm font-semibold text-gray-600 mb-3">Progresso por Pilar</h4>
          <div class="space-y-3">
            ${indicators.byPillar.map(p => `
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-700">${escapeHtmlDash(p.label)} <span class="text-gray-400">(${p.objectiveCount} obj.)</span></span>
                  <span class="text-sm font-medium" style="color: ${p.classification.color}">${p.progress}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="h-2 rounded-full" style="width: ${p.progress}%; background-color: ${p.classification.color}"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Counters -->
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-indigo-700">${indicators.counters.objectives}</p>
          <p class="text-xs text-gray-500">Objetivos</p>
        </div>
        <div class="text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-indigo-700">${indicators.counters.keyResults}</p>
          <p class="text-xs text-gray-500">Key Results</p>
        </div>
        <div class="text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-indigo-700">${indicators.counters.initiatives}</p>
          <p class="text-xs text-gray-500">Iniciativas</p>
        </div>
      </div>

      <!-- Initiative Distribution -->
      ${indicators.counters.initiatives > 0 ? `
        <div>
          <h4 class="text-sm font-semibold text-gray-600 mb-3">Distribuição de Iniciativas</h4>
          <div class="flex gap-3">
            <div class="flex-1 text-center p-2 rounded-lg" style="background-color: #3B82F620">
              <p class="text-lg font-bold text-blue-600">${dist.inProgress.count}</p>
              <p class="text-xs text-gray-500">Em Andamento</p>
              <p class="text-xs text-gray-400">${dist.inProgress.percentage}%</p>
            </div>
            <div class="flex-1 text-center p-2 rounded-lg" style="background-color: #22C55E20">
              <p class="text-lg font-bold text-green-600">${dist.completed.count}</p>
              <p class="text-xs text-gray-500">Concluídas</p>
              <p class="text-xs text-gray-400">${dist.completed.percentage}%</p>
            </div>
            <div class="flex-1 text-center p-2 rounded-lg" style="background-color: #EF444420">
              <p class="text-lg font-bold text-red-500">${dist.cancelled.count}</p>
              <p class="text-xs text-gray-500">Canceladas</p>
              <p class="text-xs text-gray-400">${dist.cancelled.percentage}%</p>
            </div>
          </div>
        </div>
      ` : ''}
    </div>`;
}
