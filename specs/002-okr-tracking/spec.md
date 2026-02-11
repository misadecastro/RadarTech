# Feature Specification: Gestão de OKRs

**Feature Branch**: `002-okr-tracking`
**Created**: 2026-02-10
**Status**: Draft
**Input**: User description: "Funcionalidade para definir e acompanhar metas OKRs com objetivos vinculados aos 3 pilares, resultados chave e iniciativas mensuráveis com acompanhamento mensal de status e progresso."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cadastrar Objetivo (Priority: P1)

O tech lead acessa a aba de OKRs e cria um novo Objetivo, informando um título descritivo e vinculando-o a um dos três pilares do RadarTech: Redução de Custo, Inovação ou Cuidamos das Pessoas. O objetivo fica visível na lista de OKRs, agrupado pelo pilar correspondente.

**Why this priority**: Sem objetivos cadastrados, nenhuma outra funcionalidade de OKR funciona. É o ponto de partida de toda a hierarquia OKR.

**Independent Test**: Criar um objetivo "Reduzir custos de infraestrutura em 20%" vinculado ao pilar "Redução de Custo", verificar que aparece na listagem com o pilar correto.

**Acceptance Scenarios**:

1. **Given** a aba de OKRs está aberta, **When** o tech lead clica em "Novo Objetivo", preenche o título e seleciona o pilar "Inovação", **Then** o objetivo é salvo e aparece na lista sob o pilar "Inovação"
2. **Given** o formulário de objetivo está aberto, **When** o tech lead tenta salvar sem título, **Then** uma mensagem de erro é exibida solicitando o preenchimento do título
3. **Given** existem objetivos cadastrados em diferentes pilares, **When** o tech lead acessa a aba de OKRs, **Then** os objetivos são exibidos agrupados ou filtráveis por pilar

---

### User Story 2 - Definir Resultados Chave (Priority: P2)

O tech lead seleciona um objetivo existente e adiciona um ou mais Resultados Chave (Key Results). Cada resultado chave descreve uma meta mensurável que contribui para atingir o objetivo. Os resultados chave ficam listados dentro do objetivo correspondente.

**Why this priority**: Os resultados chave são o segundo nível da hierarquia OKR. Sem eles, não há como decompor objetivos em metas mensuráveis.

**Independent Test**: Abrir o objetivo "Reduzir custos de infraestrutura em 20%", adicionar o resultado chave "Migrar 3 serviços para cloud até Q2", verificar que aparece vinculado ao objetivo.

**Acceptance Scenarios**:

1. **Given** um objetivo existente, **When** o tech lead clica em "Adicionar Resultado Chave" e preenche o título, **Then** o resultado chave é salvo e exibido dentro do objetivo
2. **Given** um objetivo com resultados chave, **When** o tech lead visualiza o objetivo, **Then** todos os resultados chave são listados com seus respectivos títulos
3. **Given** o formulário de resultado chave está aberto, **When** o tech lead tenta salvar sem título, **Then** uma mensagem de erro é exibida

---

### User Story 3 - Registrar Iniciativas (Priority: P3)

O tech lead seleciona um resultado chave e registra uma ou mais iniciativas. Cada iniciativa representa uma ação concreta e mensurável que contribui para atingir o resultado chave. A iniciativa possui um título descritivo, um status inicial "Em Andamento" e um percentual de progresso inicial de 0%.

**Why this priority**: Iniciativas são o nível operacional dos OKRs — representam as ações concretas. Dependem dos resultados chave existirem.

**Independent Test**: Abrir o resultado chave "Migrar 3 serviços para cloud até Q2", adicionar a iniciativa "Migrar serviço de autenticação", verificar que aparece com status "Em Andamento" e progresso 0%.

**Acceptance Scenarios**:

1. **Given** um resultado chave existente, **When** o tech lead clica em "Adicionar Iniciativa" e preenche o título, **Then** a iniciativa é salva com status "Em Andamento" e progresso 0%
2. **Given** um resultado chave com iniciativas, **When** o tech lead visualiza o resultado chave, **Then** todas as iniciativas são listadas com título, status e progresso
3. **Given** o formulário de iniciativa está aberto, **When** o tech lead tenta salvar sem título, **Then** uma mensagem de erro é exibida

---

### User Story 4 - Atualizar Status e Progresso das Iniciativas (Priority: P4)

O tech lead atualiza mensalmente o status e o percentual de progresso de cada iniciativa. Os status possíveis são: "Em Andamento", "Concluído" e "Cancelado". O progresso é um valor de 0% a 100%. Ao alterar para "Concluído", o progresso é automaticamente definido como 100%. Ao alterar para "Cancelado", o progresso permanece no valor atual.

**Why this priority**: Esta é a funcionalidade de acompanhamento contínuo — o core do ciclo mensal de gestão OKR. Depende de iniciativas existirem.

**Independent Test**: Abrir a iniciativa "Migrar serviço de autenticação", alterar progresso para 60% e status para "Em Andamento", salvar. Depois alterar status para "Concluído", verificar que progresso muda para 100%.

**Acceptance Scenarios**:

1. **Given** uma iniciativa com status "Em Andamento" e progresso 30%, **When** o tech lead altera o progresso para 60% e salva, **Then** o progresso é atualizado para 60%
2. **Given** uma iniciativa com progresso 75%, **When** o tech lead altera o status para "Concluído", **Then** o progresso é automaticamente atualizado para 100%
3. **Given** uma iniciativa com progresso 40%, **When** o tech lead altera o status para "Cancelado", **Then** o progresso permanece em 40% e o status muda para "Cancelado"
4. **Given** uma iniciativa com status "Concluído", **When** o tech lead tenta alterar o progresso manualmente, **Then** o progresso não pode ser editado (permanece 100%)

---

### User Story 5 - Visualizar Progresso Consolidado do OKR (Priority: P5)

O tech lead visualiza o progresso consolidado de cada nível da hierarquia OKR. O progresso de um resultado chave é calculado automaticamente como a média do progresso de suas iniciativas. O progresso de um objetivo é calculado como a média do progresso de seus resultados chave. Isso permite uma visão de alto nível do andamento de cada OKR.

**Why this priority**: Visão consolidada agrega valor ao permitir acompanhamento rápido, mas depende de todos os níveis anteriores estarem funcionais.

**Independent Test**: Criar um objetivo com 2 resultados chave, cada um com 2 iniciativas com progressos variados, verificar que os percentuais consolidados refletem as médias corretamente.

**Acceptance Scenarios**:

1. **Given** um resultado chave com 3 iniciativas (progresso 100%, 50%, 0%), **When** o tech lead visualiza o resultado chave, **Then** o progresso consolidado exibido é 50%
2. **Given** um objetivo com 2 resultados chave (progresso consolidado 80% e 40%), **When** o tech lead visualiza o objetivo, **Then** o progresso consolidado exibido é 60%
3. **Given** um resultado chave sem iniciativas, **When** o tech lead visualiza o resultado chave, **Then** o progresso consolidado exibido é 0%

---

### User Story 6 - Editar e Excluir OKRs (Priority: P6)

O tech lead pode editar o título e o pilar de um objetivo, o título de um resultado chave e o título de uma iniciativa. Também pode excluir qualquer item da hierarquia, com exclusão em cascata: excluir um objetivo remove seus resultados chave e iniciativas; excluir um resultado chave remove suas iniciativas.

**Why this priority**: Operações de manutenção são necessárias mas de menor prioridade que o fluxo principal de criação e acompanhamento.

**Independent Test**: Editar o título de um objetivo e verificar a atualização. Excluir um objetivo com resultados chave e iniciativas, verificar que tudo é removido.

**Acceptance Scenarios**:

1. **Given** um objetivo existente, **When** o tech lead edita o título e salva, **Then** o título atualizado é exibido na listagem
2. **Given** um objetivo com resultados chave e iniciativas, **When** o tech lead exclui o objetivo e confirma, **Then** o objetivo, seus resultados chave e suas iniciativas são removidos
3. **Given** um resultado chave com iniciativas, **When** o tech lead exclui o resultado chave e confirma, **Then** o resultado chave e suas iniciativas são removidos
4. **Given** o tech lead clica em excluir, **When** o diálogo de confirmação aparece e o tech lead cancela, **Then** nada é removido

---

### Edge Cases

- O que acontece quando um objetivo não tem nenhum resultado chave? Exibe progresso 0% e mensagem incentivando adicionar resultados chave.
- O que acontece quando um resultado chave não tem nenhuma iniciativa? Exibe progresso 0% e mensagem incentivando adicionar iniciativas.
- O que acontece se todas as iniciativas de um resultado chave forem canceladas? O progresso consolidado reflete os percentuais no momento do cancelamento (não exclui do cálculo).
- O que acontece quando o tech lead tenta criar um objetivo com título duplicado no mesmo pilar? O sistema permite, pois títulos duplicados podem ser intencionais (diferentes ciclos/períodos).
- Qual o comprimento máximo dos títulos? Objetivos e resultados chave: máximo 200 caracteres. Iniciativas: máximo 500 caracteres.
- O que acontece com o progresso quando uma iniciativa "Cancelada" é reativada para "Em Andamento"? O progresso permanece no valor que estava quando foi cancelada, podendo ser editado novamente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE permitir criar objetivos com título (obrigatório, máx. 200 caracteres) e pilar associado (obrigatório, um dos três: Redução de Custo, Inovação, Cuidamos das Pessoas)
- **FR-002**: O sistema DEVE exibir os objetivos em uma aba/seção dedicada para OKRs, separada da avaliação mensal
- **FR-003**: O sistema DEVE permitir criar resultados chave vinculados a um objetivo, com título obrigatório (máx. 200 caracteres)
- **FR-004**: O sistema DEVE permitir vincular um ou mais resultados chave a cada objetivo
- **FR-005**: O sistema DEVE permitir criar iniciativas vinculadas a um resultado chave, com título obrigatório (máx. 500 caracteres)
- **FR-006**: O sistema DEVE inicializar cada nova iniciativa com status "Em Andamento" e progresso 0%
- **FR-007**: O sistema DEVE permitir atualizar o status de uma iniciativa para: "Em Andamento", "Concluído" ou "Cancelado"
- **FR-008**: O sistema DEVE permitir atualizar o percentual de progresso de uma iniciativa (0% a 100%, incrementos inteiros)
- **FR-009**: O sistema DEVE automaticamente definir o progresso como 100% quando o status for alterado para "Concluído"
- **FR-010**: O sistema DEVE impedir edição manual do progresso quando o status for "Concluído" (fixo em 100%)
- **FR-011**: O sistema DEVE calcular o progresso consolidado de um resultado chave como a média aritmética do progresso de suas iniciativas
- **FR-012**: O sistema DEVE calcular o progresso consolidado de um objetivo como a média aritmética do progresso de seus resultados chave
- **FR-013**: O sistema DEVE exibir progresso 0% para resultados chave sem iniciativas e objetivos sem resultados chave
- **FR-014**: O sistema DEVE permitir editar título de objetivos, resultados chave e iniciativas
- **FR-015**: O sistema DEVE permitir editar o pilar de um objetivo
- **FR-016**: O sistema DEVE permitir excluir objetivos, resultados chave e iniciativas com confirmação prévia
- **FR-017**: O sistema DEVE aplicar exclusão em cascata: excluir objetivo remove seus resultados chave e iniciativas; excluir resultado chave remove suas iniciativas
- **FR-018**: O sistema DEVE exibir a classificação visual do progresso por cores: 0-39% vermelho, 40-69% amarelo, 70-100% verde
- **FR-019**: O sistema DEVE permitir visualizar a hierarquia completa: Objetivo > Resultados Chave > Iniciativas de forma expansível/colapsável

### Key Entities

- **Objetivo (Objective)**: Representa uma meta de alto nível vinculada a um pilar. Atributos: título, pilar (Redução de Custo | Inovação | Cuidamos das Pessoas). Contém um ou mais resultados chave.
- **Resultado Chave (Key Result)**: Representa uma meta mensurável que contribui para um objetivo. Atributos: título. Pertence a um objetivo. Contém uma ou mais iniciativas.
- **Iniciativa (Initiative)**: Representa uma ação concreta e mensurável. Atributos: título, status (Em Andamento | Concluído | Cancelado), progresso (0-100%). Pertence a um resultado chave.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O tech lead consegue criar um OKR completo (objetivo + resultado chave + iniciativa) em menos de 3 minutos
- **SC-002**: O progresso consolidado de objetivos e resultados chave é recalculado e exibido corretamente em menos de 1 segundo após qualquer atualização de iniciativa
- **SC-003**: 100% das operações de CRUD (criar, ler, atualizar, excluir) em todos os níveis da hierarquia OKR funcionam sem erros
- **SC-004**: A exclusão em cascata remove corretamente todos os itens filhos sem deixar registros órfãos
- **SC-005**: A mudança de status para "Concluído" define automaticamente o progresso para 100% em 100% dos casos
- **SC-006**: A visão hierárquica permite ao tech lead identificar o status de qualquer iniciativa em no máximo 2 cliques a partir da lista de objetivos

## Assumptions

- O sistema é de uso individual (single-user), não requer autenticação ou controle de acesso
- Não há limite de quantidade de objetivos, resultados chave ou iniciativas
- O progresso é em valores inteiros (0% a 100%), sem casas decimais
- Títulos duplicados são permitidos em todos os níveis (diferentes ciclos/períodos podem ter metas similares)
- A funcionalidade OKR é independente da avaliação mensal existente (feature 001) — não há vínculo entre avaliações e OKRs nesta versão
- O acompanhamento mensal de progresso é feito editando diretamente o progresso e status das iniciativas (sem histórico versionado de atualizações)
- A visualização dos OKRs será em uma aba/seção separada da avaliação mensal, acessível pela navegação principal
- O progresso consolidado é calculado em tempo real (não armazenado), baseado nos valores atuais das iniciativas
- Iniciativas canceladas continuam contando no cálculo de média do progresso consolidado
