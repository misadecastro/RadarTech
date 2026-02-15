# Feature Specification: Sincronização de Progresso do Objetivo

**Feature Branch**: `005-objective-progress-sync`
**Created**: 2026-02-14
**Status**: Draft
**Input**: User description: "atualizar o progresso do objetivo ao atualizar as iniciativas"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Progresso atualizado automaticamente na árvore OKR (Priority: P1)

Como tech lead, ao atualizar o progresso de uma iniciativa, quero ver o progresso do resultado chave e do objetivo recalculado imediatamente na interface, para acompanhar o avanço real dos OKRs sem precisar recarregar a página ou navegar para outro lugar.

**Why this priority**: Esta é a funcionalidade central do pedido. Atualmente, ao atualizar uma iniciativa, o progresso dos níveis superiores (key result e objetivo) não reflete a mudança até que o usuário recarregue manualmente. Isso causa confusão e uma experiência desconexa.

**Independent Test**: Pode ser testado abrindo a árvore OKR, arrastando o slider de progresso de uma iniciativa, e verificando que as barras de progresso do resultado chave pai e do objetivo avô são atualizadas instantaneamente.

**Acceptance Scenarios**:

1. **Given** um objetivo com 1 resultado chave contendo 2 iniciativas (progresso 0% e 50%), **When** o usuário altera o progresso da primeira iniciativa para 100%, **Then** a barra de progresso do resultado chave atualiza para 75% e a do objetivo para 75%.
2. **Given** um objetivo expandido na árvore, **When** o usuário muda o status de uma iniciativa para "Concluído", **Then** o progresso da iniciativa vai para 100% e as barras dos níveis superiores recalculam imediatamente.
3. **Given** um objetivo expandido, **When** o usuário muda o status de uma iniciativa para "Cancelado", **Then** as barras de progresso dos níveis superiores recalculam considerando o progresso atual da iniciativa cancelada.

---

### User Story 2 - Progresso visível na listagem de objetivos (Priority: P2)

Como tech lead, quero ver o progresso de cada objetivo na listagem principal (antes de expandir), para ter uma visão geral do avanço dos OKRs sem precisar abrir cada objetivo individualmente.

**Why this priority**: Complementa a US1 ao garantir que a listagem de objetivos exiba progresso. Atualmente, a listagem retorna objetivos sem o campo de progresso calculado, mostrando sempre 0%.

**Independent Test**: Pode ser testado criando objetivos com iniciativas em diferentes estágios de progresso e verificando que a listagem exibe o progresso correto para cada objetivo.

**Acceptance Scenarios**:

1. **Given** 3 objetivos com diferentes níveis de progresso nas iniciativas, **When** o usuário acessa a listagem de OKRs, **Then** cada card de objetivo exibe a barra de progresso correta calculada a partir das iniciativas.
2. **Given** um objetivo sem resultados chave, **When** exibido na listagem, **Then** o progresso aparece como 0%.

---

### Edge Cases

- O que acontece quando um resultado chave não tem nenhuma iniciativa? O progresso é 0%.
- O que acontece quando um objetivo não tem nenhum resultado chave? O progresso é 0%.
- O que acontece quando todas as iniciativas estão canceladas? O progresso reflete os valores atuais das iniciativas canceladas (elas mantêm seu progresso).
- O que acontece quando o usuário atualiza o progresso de uma iniciativa em um objetivo que está colapsado? O progresso do card do objetivo na listagem é atualizado mesmo sem o objetivo estar expandido.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE recalcular o progresso do resultado chave e do objetivo sempre que o progresso ou status de uma iniciativa for atualizado.
- **FR-002**: O progresso de um resultado chave DEVE ser a média aritmética do progresso de todas as suas iniciativas, arredondado para o inteiro mais próximo.
- **FR-003**: O progresso de um objetivo DEVE ser a média aritmética do progresso de todos os seus resultados chave, arredondado para o inteiro mais próximo.
- **FR-004**: A listagem de objetivos DEVE retornar o progresso calculado de cada objetivo.
- **FR-005**: Ao atualizar uma iniciativa, a interface DEVE atualizar as barras de progresso dos níveis superiores (resultado chave e objetivo) sem exigir recarga da página.
- **FR-006**: A atualização de progresso DEVE funcionar tanto ao alterar o slider de progresso quanto ao alterar o status da iniciativa.
- **FR-007**: Quando uma iniciativa mudar para status "Concluído", seu progresso DEVE ser automaticamente definido como 100% e os níveis superiores recalculados.
- **FR-008**: O cálculo de progresso DEVE manter a mesma fórmula já existente (média aritmética simples).

### Key Entities

- **Initiative**: Entidade com progresso armazenado (0-100) e status. Fonte primária de progresso.
- **Key Result**: Progresso calculado como média das iniciativas vinculadas.
- **Objective**: Progresso calculado como média dos resultados chave vinculados. Exibido tanto na listagem quanto no detalhe.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Ao atualizar o progresso de uma iniciativa, as barras de progresso do resultado chave e do objetivo refletem o novo valor em menos de 2 segundos.
- **SC-002**: A listagem de objetivos exibe o progresso correto para 100% dos objetivos, consistente com a fórmula de média aritmética.
- **SC-003**: Todas as funcionalidades existentes de CRUD de OKRs continuam funcionando sem regressões.
- **SC-004**: Cobertura de testes mantida acima de 80% em statements, branches e linhas.

## Assumptions

- A fórmula de cálculo de progresso permanece como média aritmética simples (sem pesos).
- Não é necessário armazenar progresso persistente nos níveis de resultado chave e objetivo — o cálculo pode ser feito sob demanda.
- A atualização visual no frontend pode ser feita refrescando os dados via API após a atualização da iniciativa (não requer WebSocket ou real-time push).
- Não há necessidade de histórico de progresso; apenas o valor atual importa.
