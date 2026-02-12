# Feature Specification: Descrição do Objetivo OKR

**Feature Branch**: `003-objective-description`
**Created**: 2026-02-12
**Status**: Draft
**Input**: User description: "Adicionar no cadastro do objetivo em OKrs o campo descrição"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Informar Descrição ao Criar Objetivo (Priority: P1)

O tech lead acessa a aba de OKRs e, ao criar um novo objetivo, além de preencher o título e selecionar o pilar, pode opcionalmente informar uma descrição detalhada. A descrição permite contextualizar o objetivo, explicar a motivação ou detalhar o escopo pretendido. O objetivo é salvo com a descrição e pode ser visualizado na árvore de OKRs.

**Why this priority**: Sem a possibilidade de informar a descrição na criação, a feature não entrega valor. É o fluxo principal e o mínimo viável.

**Independent Test**: Criar um objetivo com título "Reduzir custos de infraestrutura em 20%", pilar "Redução de Custo" e descrição "Focar na migração de serviços on-premise para cloud computing, priorizando os de maior custo operacional". Verificar que o objetivo é salvo e a descrição aparece ao visualizar os detalhes.

**Acceptance Scenarios**:

1. **Given** o formulário de novo objetivo está aberto, **When** o tech lead preenche título, seleciona pilar e informa uma descrição, **Then** o objetivo é criado com a descrição salva e visível nos detalhes
2. **Given** o formulário de novo objetivo está aberto, **When** o tech lead preenche título e pilar mas deixa a descrição em branco, **Then** o objetivo é criado normalmente sem descrição (campo é opcional)
3. **Given** o formulário de novo objetivo está aberto, **When** o tech lead informa uma descrição com exatamente 1000 caracteres, **Then** o objetivo é criado com a descrição completa

---

### User Story 2 - Editar Descrição de Objetivo Existente (Priority: P2)

O tech lead pode editar um objetivo existente para adicionar, modificar ou remover a descrição. Ao abrir o formulário de edição, a descrição atual é exibida pré-preenchida. O tech lead pode alterá-la ou limpá-la completamente.

**Why this priority**: Permitir a edição é essencial para manter a descrição atualizada, mas depende da descrição já existir como campo.

**Independent Test**: Criar um objetivo sem descrição, editá-lo adicionando a descrição "Foco em automação de processos manuais", verificar que a descrição é salva. Editar novamente removendo a descrição, verificar que o objetivo fica sem descrição.

**Acceptance Scenarios**:

1. **Given** um objetivo sem descrição, **When** o tech lead edita o objetivo e adiciona uma descrição, **Then** a descrição é salva e exibida nos detalhes
2. **Given** um objetivo com descrição, **When** o tech lead edita o objetivo e altera a descrição, **Then** a nova descrição substitui a anterior
3. **Given** um objetivo com descrição, **When** o tech lead edita o objetivo e limpa o campo de descrição, **Then** o objetivo é salvo sem descrição

---

### User Story 3 - Visualizar Descrição na Árvore de OKRs (Priority: P3)

Ao expandir um objetivo na árvore de OKRs, o tech lead visualiza a descrição (quando preenchida) logo abaixo do título, proporcionando contexto adicional sem necessidade de abrir um formulário separado. Objetivos sem descrição não exibem nenhum espaço reservado para o campo.

**Why this priority**: A visualização é o consumo da informação. Sem ela, a descrição salva não tem utilidade prática no dia a dia.

**Independent Test**: Criar dois objetivos — um com descrição e outro sem. Expandir ambos na árvore de OKRs. Verificar que o primeiro exibe a descrição abaixo do título e o segundo não exibe nenhum texto adicional.

**Acceptance Scenarios**:

1. **Given** um objetivo com descrição cadastrada, **When** o tech lead expande o objetivo na árvore, **Then** a descrição é exibida abaixo do título em texto menor e cor mais suave
2. **Given** um objetivo sem descrição, **When** o tech lead expande o objetivo na árvore, **Then** nenhum texto adicional é exibido abaixo do título
3. **Given** um objetivo com descrição longa (próxima ao limite de 1000 caracteres), **When** o tech lead visualiza na árvore, **Then** a descrição completa é exibida sem truncamento

---

### Edge Cases

- O que acontece quando o tech lead informa uma descrição com mais de 1000 caracteres? O sistema deve impedir o envio e exibir uma mensagem indicando o limite.
- O que acontece quando a descrição contém apenas espaços em branco? O sistema deve tratar como descrição vazia (não salvar apenas espaços).
- O que acontece com objetivos criados antes desta feature (sem campo descrição)? Devem continuar funcionando normalmente, com descrição vazia/nula.
- O que acontece quando a descrição contém caracteres especiais, emojis ou quebras de linha? O sistema deve aceitar e exibir corretamente, preservando quebras de linha.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE permitir que o tech lead informe uma descrição ao criar um novo objetivo
- **FR-002**: O campo descrição DEVE ser opcional — objetivos podem ser criados sem descrição
- **FR-003**: O sistema DEVE limitar a descrição a no máximo 1000 caracteres
- **FR-004**: O sistema DEVE exibir um contador de caracteres no campo de descrição, indicando quantos caracteres restam
- **FR-005**: O sistema DEVE permitir editar a descrição de um objetivo existente (adicionar, alterar ou remover)
- **FR-006**: O sistema DEVE exibir a descrição do objetivo na árvore de OKRs quando o objetivo for expandido
- **FR-007**: O sistema NÃO DEVE exibir espaço reservado para descrição quando o objetivo não possuir uma
- **FR-008**: O sistema DEVE preservar quebras de linha na descrição ao salvar e exibir
- **FR-009**: O sistema DEVE tratar descrições compostas apenas por espaços em branco como vazias
- **FR-010**: O sistema DEVE manter compatibilidade retroativa com objetivos existentes que não possuem descrição

### Key Entities

- **Objetivo (Objective)**: Adiciona o atributo "descrição" (texto livre, opcional, máximo 1000 caracteres) aos atributos já existentes (título, pilar). A descrição fornece contexto adicional sobre o propósito e escopo do objetivo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O tech lead consegue criar um objetivo com descrição em menos de 1 minuto, sem instruções adicionais
- **SC-002**: 100% dos objetivos existentes (sem descrição) continuam funcionando sem alteração de comportamento após a atualização
- **SC-003**: A descrição é exibida corretamente na árvore de OKRs em menos de 1 segundo após expandir o objetivo
- **SC-004**: O contador de caracteres atualiza em tempo real durante a digitação, sem atraso perceptível

## Assumptions

- O limite de 1000 caracteres para a descrição é suficiente para contextualizar qualquer objetivo sem se tornar um documento extenso
- O campo de descrição utiliza texto livre (não rich text/markdown), mantendo a simplicidade do formulário
- A descrição é exibida na mesma visão expandida do objetivo, sem necessidade de navegação adicional
- Objetivos já existentes no banco de dados serão tratados como tendo descrição nula/vazia — nenhuma migração de dados é necessária
