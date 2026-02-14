# Feature Specification: Manter Estado Expandido da Árvore OKR

**Feature Branch**: `004-keep-okr-expanded`
**Created**: 2026-02-14
**Status**: Draft
**Input**: User description: "em okrs ao lançar uma iniciativa eu desejo manter os indicadores e objetivos expandidos"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Preservar expansão ao criar iniciativa (Priority: P1)

Como tech lead, ao criar uma nova iniciativa dentro de um resultado-chave, quero que o objetivo e o resultado-chave pai permaneçam expandidos após a criação, para que eu possa ver imediatamente a iniciativa recém-criada no contexto da árvore OKR sem precisar re-expandir manualmente os itens.

**Why this priority**: Este é o cenário principal descrito pelo usuário. Atualmente, ao criar uma iniciativa, toda a árvore é re-renderizada e todos os nós colapsam, forçando o usuário a navegar novamente até o ponto onde estava. Isso interrompe o fluxo de trabalho e causa frustração.

**Independent Test**: Pode ser testado expandindo um objetivo e um resultado-chave, criando uma iniciativa, e verificando que ambos permanecem expandidos com a nova iniciativa visível.

**Acceptance Scenarios**:

1. **Given** um objetivo expandido com um resultado-chave expandido, **When** o usuário cria uma nova iniciativa nesse resultado-chave, **Then** o objetivo permanece expandido, o resultado-chave permanece expandido e a nova iniciativa aparece na lista visível.
2. **Given** múltiplos objetivos onde apenas um está expandido, **When** o usuário cria uma iniciativa no objetivo expandido, **Then** somente aquele objetivo permanece expandido e os demais permanecem colapsados.
3. **Given** um objetivo expandido com múltiplos resultados-chave onde apenas um está expandido, **When** o usuário cria uma iniciativa, **Then** o estado de expansão de cada resultado-chave individual é preservado.

---

### User Story 2 - Preservar expansão ao atualizar iniciativa (Priority: P2)

Como tech lead, ao atualizar o status ou o progresso de uma iniciativa existente, quero que o estado de expansão da árvore OKR seja mantido, para que eu possa continuar editando outras iniciativas sem perder minha posição na navegação.

**Why this priority**: Complementa o cenário principal. Atualizações de status e progresso de iniciativas também provocam re-renderização da árvore e perda do estado de expansão, impactando a produtividade do usuário.

**Independent Test**: Pode ser testado expandindo objetivos e resultados-chave, alterando o status ou progresso de uma iniciativa, e verificando que todos os nós mantêm seu estado de expansão.

**Acceptance Scenarios**:

1. **Given** uma iniciativa visível em um resultado-chave expandido, **When** o usuário altera o status da iniciativa (ex: "Em Andamento" para "Concluído"), **Then** todos os objetivos e resultados-chave que estavam expandidos permanecem expandidos.
2. **Given** uma iniciativa visível em um resultado-chave expandido, **When** o usuário ajusta o progresso da iniciativa via slider, **Then** o estado de expansão da árvore é preservado.

---

### User Story 3 - Preservar expansão ao editar/excluir elementos (Priority: P3)

Como tech lead, ao editar ou excluir um objetivo, resultado-chave ou iniciativa, quero que o estado de expansão dos demais elementos da árvore seja preservado, para manter consistência de navegação em todas as operações.

**Why this priority**: Garante consistência de comportamento em todas as operações CRUD da árvore OKR, não apenas na criação de iniciativas. Melhora a experiência geral.

**Independent Test**: Pode ser testado expandindo vários nós, editando ou excluindo um elemento, e verificando que os demais nós mantêm seu estado.

**Acceptance Scenarios**:

1. **Given** múltiplos objetivos expandidos, **When** o usuário edita o título de um deles, **Then** todos os objetivos previamente expandidos continuam expandidos.
2. **Given** um resultado-chave expandido com iniciativas visíveis, **When** o usuário exclui uma iniciativa, **Then** o resultado-chave e o objetivo pai permanecem expandidos.
3. **Given** um objetivo expandido, **When** o usuário exclui esse objetivo, **Then** os demais objetivos mantêm seu estado de expansão original.

---

### Edge Cases

- O que acontece quando o elemento expandido é excluído? O sistema deve removê-lo da árvore sem afetar o estado dos demais nós.
- O que acontece quando um objetivo expandido não possui mais resultados-chave após uma exclusão? O objetivo deve permanecer expandido mostrando a área vazia de resultados-chave.
- O que acontece ao criar a primeira iniciativa em um resultado-chave recém-expandido? O resultado-chave deve permanecer expandido e exibir a iniciativa criada.
- O que acontece se o usuário realiza múltiplas operações rapidamente (ex: cria duas iniciativas em sequência)? O estado de expansão deve ser preservado em todas as operações sequenciais.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE preservar o estado de expansão/colapso de todos os objetivos ao re-renderizar a árvore OKR após qualquer operação CRUD.
- **FR-002**: O sistema DEVE preservar o estado de expansão/colapso de todos os resultados-chave ao re-renderizar a árvore OKR após qualquer operação CRUD.
- **FR-003**: Ao criar uma nova iniciativa, o objetivo e resultado-chave pai DEVEM permanecer expandidos, e a nova iniciativa DEVE estar visível na lista.
- **FR-004**: Ao atualizar o status ou progresso de uma iniciativa, o estado de expansão de toda a árvore DEVE ser mantido.
- **FR-005**: Ao editar ou excluir qualquer elemento (objetivo, resultado-chave ou iniciativa), o estado de expansão dos elementos restantes DEVE ser preservado.
- **FR-006**: O estado de expansão DEVE ser mantido apenas durante a sessão de uso ativa (não é necessário persistir entre recarregamentos de página).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Após criar uma iniciativa, o usuário visualiza a nova iniciativa imediatamente sem necessidade de interações adicionais para expandir nós da árvore (0 cliques extras).
- **SC-002**: O estado de expansão/colapso de 100% dos nós não relacionados à operação é preservado após qualquer operação CRUD.
- **SC-003**: A re-renderização da árvore OKR com preservação de estado ocorre de forma imperceptível para o usuário (sem flash ou flickering visível).
- **SC-004**: O fluxo de criação de múltiplas iniciativas em sequência não requer re-expansão manual de nenhum nó entre operações.

## Assumptions

- O estado de expansão é mantido apenas em memória durante a sessão. Recarregar a página (F5) reinicia o estado de todos os nós para colapsado, o que é comportamento aceitável.
- Apenas um usuário interage com a interface por vez (não há cenário multi-usuário em tempo real).
- A estrutura hierárquica da árvore (objetivo → resultado-chave → iniciativa) não muda durante uma sessão.
