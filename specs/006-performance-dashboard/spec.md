# Feature Specification: Dashboard de Performance

**Feature Branch**: `006-performance-dashboard`
**Created**: 2026-02-14
**Status**: Draft
**Input**: User description: "nessa feature vamos fazer um dashboard, deve trazer um resumo das avaliações, depois um grafico com a evolução, e mais alguns indicadores que julgar interressante"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Resumo das Avaliações (Priority: P1)

Como tech lead, ao acessar a aba "Dashboard", quero ver um resumo consolidado das minhas avaliações mensais: a avaliação mais recente com os três scores (Pessoas, Custos, Inovação) e suas classificações de desempenho, além das médias gerais por pilar ao longo de todas as avaliações registradas. Isso me permite ter uma visão rápida do meu desempenho atual e histórico sem precisar navegar por cada avaliação individualmente.

**Why this priority**: O resumo das avaliações é o coração do dashboard — entrega valor imediato ao consolidar dados que hoje o usuário precisa consultar um a um. É a funcionalidade mínima viável que justifica a existência da aba Dashboard.

**Independent Test**: Criar 3 avaliações mensais com scores variados → acessar a aba Dashboard → verificar que a avaliação mais recente aparece com scores e classificações coloridas, e que as médias por pilar são calculadas corretamente.

**Acceptance Scenarios**:

1. **Given** existem 3 avaliações registradas (Jan, Fev, Mar), **When** o usuário acessa a aba Dashboard, **Then** o sistema exibe a avaliação mais recente (Mar) com os três scores e suas classificações de desempenho (cores verde/amarelo/vermelho conforme faixa).
2. **Given** existem 5 avaliações registradas, **When** o usuário acessa a aba Dashboard, **Then** o sistema exibe a média de cada pilar (Pessoas, Custos, Inovação) calculada sobre todas as avaliações.
3. **Given** não existem avaliações registradas, **When** o usuário acessa a aba Dashboard, **Then** o sistema exibe uma mensagem indicando que não há avaliações e sugere criar a primeira.

---

### User Story 2 - Gráfico de Evolução (Priority: P2)

Como tech lead, quero ver um gráfico de linhas mostrando a evolução dos meus scores nos três pilares ao longo dos meses. Cada pilar é representado por uma linha colorida distinta, com o eixo X mostrando os meses/anos e o eixo Y os scores (0-10). Isso me permite identificar tendências de melhoria ou queda em cada área.

**Why this priority**: A visualização gráfica transforma dados tabulares em insights visuais imediatos. É o segundo recurso mais valioso do dashboard, mas depende de haver avaliações registradas (como US1).

**Independent Test**: Criar 4+ avaliações mensais em meses consecutivos → acessar a aba Dashboard → verificar que o gráfico renderiza 3 linhas (uma por pilar) com pontos nos meses corretos e valores correspondentes.

**Acceptance Scenarios**:

1. **Given** existem 4 avaliações (Jan-Abr 2026), **When** o usuário acessa o Dashboard, **Then** um gráfico de linhas exibe 3 linhas (Pessoas, Custos, Inovação) com 4 pontos cada, ordenados cronologicamente.
2. **Given** existe apenas 1 avaliação, **When** o usuário acessa o Dashboard, **Then** o gráfico exibe um único ponto por pilar (sem linhas conectando).
3. **Given** não existem avaliações, **When** o usuário acessa o Dashboard, **Then** o gráfico não é renderizado e uma mensagem indica que dados são necessários.

---

### User Story 3 - Indicadores OKR (Priority: P3)

Como tech lead, quero ver indicadores consolidados dos meus OKRs no dashboard: o progresso geral (média de todos os objetivos), o progresso por pilar, a quantidade de objetivos/key results/iniciativas, e a distribuição de status das iniciativas (em progresso, concluídas, canceladas). Isso me dá uma visão geral do andamento das minhas metas sem precisar expandir cada objetivo na aba OKRs.

**Why this priority**: Complementa o dashboard com dados de execução (OKRs) além dos dados de avaliação. É independente das avaliações mensais e agrega valor ao conectar planejamento (OKRs) com acompanhamento (avaliações).

**Independent Test**: Criar 2 objetivos com key results e iniciativas em diferentes status e progresso → acessar a aba Dashboard → verificar que os indicadores OKR refletem os valores corretos.

**Acceptance Scenarios**:

1. **Given** existem 3 objetivos com progresso calculado (40%, 70%, 90%), **When** o usuário acessa o Dashboard, **Then** o progresso geral exibido é 67% (média arredondada).
2. **Given** existem objetivos nos 3 pilares com progressos diferentes, **When** o usuário acessa o Dashboard, **Then** o progresso é exibido separadamente por pilar com barras de progresso classificadas por cor (vermelho/amarelo/verde).
3. **Given** existem 10 iniciativas (5 em progresso, 3 concluídas, 2 canceladas), **When** o usuário acessa o Dashboard, **Then** o sistema exibe a contagem e distribuição percentual de cada status.
4. **Given** não existem objetivos, **When** o usuário acessa o Dashboard, **Then** a seção OKR exibe uma mensagem indicando que não há objetivos cadastrados.

---

### Edge Cases

- Quando não há nenhuma avaliação nem objetivo cadastrado, o dashboard exibe estado vazio com orientações para começar.
- Quando avaliações existem em meses não consecutivos (ex: Jan, Mar, Jun), o gráfico de evolução exibe os pontos nas posições corretas sem interpolar meses ausentes.
- Quando uma avaliação tem todos os scores zerados, ela é incluída nos cálculos de média normalmente (0 é um valor válido).
- Quando há muitas avaliações (ex: 24 meses), o gráfico continua legível e navegável.
- Quando há objetivos sem key results, o progresso do objetivo é considerado 0% nos indicadores.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE fornecer um endpoint que retorne dados consolidados do dashboard (resumo de avaliações, dados para gráfico de evolução, indicadores OKR) em uma única chamada.
- **FR-002**: O resumo de avaliações DEVE incluir a avaliação mais recente (por ano/mês) com seus três scores e classificações de desempenho correspondentes.
- **FR-003**: O resumo de avaliações DEVE incluir a média de cada pilar calculada sobre todas as avaliações registradas, arredondada para uma casa decimal.
- **FR-004**: Os dados de evolução DEVEM retornar todas as avaliações ordenadas cronologicamente (ano, mês) com os três scores de cada uma, prontos para renderização em gráfico de linhas.
- **FR-005**: Os indicadores OKR DEVEM incluir o progresso geral (média de todos os objetivos), utilizando a mesma lógica de cálculo já existente (calculateProgress helper).
- **FR-006**: Os indicadores OKR DEVEM incluir o progresso agrupado por pilar (Custos, Pessoas, Inovação), com classificação de progresso (baixo/moderado/bom).
- **FR-007**: Os indicadores OKR DEVEM incluir contadores totais (objetivos, key results, iniciativas) e distribuição de status das iniciativas (em progresso, concluídas, canceladas).
- **FR-008**: A interface DEVE adicionar uma terceira aba "Dashboard" na navegação principal, exibida como a primeira aba (antes de "Avaliação Mensal" e "OKRs").
- **FR-009**: Quando não houver dados (sem avaliações ou sem objetivos), cada seção do dashboard DEVE exibir um estado vazio orientativo em vez de valores zerados.
- **FR-010**: Os dados do dashboard DEVEM ser calculados em tempo real (não armazenados), utilizando os dados existentes das avaliações e OKRs.

### Key Entities

- **DashboardSummary**: Representação consolidada dos dados do dashboard. Composto por três seções: resumo de avaliações (última avaliação + médias por pilar), dados de evolução (série temporal dos scores), e indicadores OKR (progresso geral, por pilar, contadores e distribuição de status). Não é persistido — é calculado sob demanda a partir das entidades existentes (MonthlyEvaluation, Objective, KeyResult, Initiative).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O usuário consegue visualizar o resumo completo do seu desempenho (avaliações + OKRs) em menos de 5 segundos após acessar a aba Dashboard.
- **SC-002**: As médias e indicadores exibidos no dashboard são consistentes com os dados das avaliações e OKRs individuais (100% de acurácia nos cálculos).
- **SC-003**: O gráfico de evolução exibe corretamente os dados de até 24 meses de avaliações sem degradação visual.
- **SC-004**: O dashboard funciona corretamente em cenário de dados vazios, parciais (só avaliações, só OKRs) e completos.

## Assumptions

- O dashboard será uma aba adicional no layout existente, não uma página separada.
- O gráfico de evolução utilizará uma biblioteca JavaScript leve para renderização (decisão técnica a ser feita no planejamento).
- Os dados do dashboard são somente leitura — não há ações de criação/edição a partir do dashboard.
- A ordem dos meses no gráfico segue a ordem cronológica natural (ano + mês).
- O cálculo de progresso OKR reutiliza o helper calculateProgress já existente.
- A classificação de desempenho das avaliações usa o PerformanceRating já existente (0-4 Abaixo, 5-7 Dentro, 8-10 Acima).
- A classificação de progresso OKR usa o ProgressClassification já existente (0-39% Baixo, 40-69% Moderado, 70-100% Bom).
