# Feature Specification: Lançamento da Avaliação Mensal

**Feature Branch**: `001-monthly-evaluation`
**Created**: 2026-02-10
**Status**: Draft
**Input**: User description: "Registro da avaliação mensal com pontuação por 3 pilares (Redução de Custos, Cuidamos das Pessoas, Inovação), classificação automática, campos de texto para pontos positivos/negativos, e operações CRUD completas."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar Nova Avaliação Mensal (Priority: P1)

Como tech lead, quero registrar uma nova avaliação mensal selecionando a competência (mês/ano), pontuando cada pilar de 0 a 10 através de sliders, e preenchendo os campos de pontos positivos e negativos, para manter o acompanhamento do desempenho do time.

**Why this priority**: Esta é a funcionalidade central do sistema. Sem o registro de avaliações, nenhuma outra funcionalidade tem valor. É o MVP mínimo que entrega valor imediato ao tech lead.

**Independent Test**: Pode ser testado criando uma avaliação com competência Jan/2026, pontuando os 3 pilares e preenchendo os campos de texto. O registro DEVE persistir e ser recuperável.

**Acceptance Scenarios**:

1. **Given** o usuário está na tela de avaliações, **When** seleciona "Nova Avaliação", escolhe competência "Janeiro/2026", ajusta os sliders (Redução de Custos: 8, Cuidamos das Pessoas: 6, Inovação: 3) e preenche os campos de texto, **Then** a avaliação é salva com sucesso e exibida na listagem com as classificações corretas (Acima do Esperado, Dentro do Esperado, Abaixo do Esperado).
2. **Given** o usuário tenta salvar uma avaliação, **When** não seleciona a competência (mês/ano), **Then** o sistema exibe mensagem de erro indicando que a competência é obrigatória.
3. **Given** o usuário tenta salvar uma avaliação, **When** já existe uma avaliação para a mesma competência, **Then** o sistema exibe mensagem informando que já existe avaliação para esse período e impede a duplicação.

---

### User Story 2 - Consultar Avaliações Registradas (Priority: P2)

Como tech lead, quero visualizar a lista de todas as avaliações registradas, podendo ver a competência, as pontuações de cada pilar com suas classificações, para ter uma visão geral do histórico de desempenho.

**Why this priority**: Após registrar avaliações, o tech lead precisa consultá-las para acompanhar a evolução. É a segunda funcionalidade mais valiosa pois dá visibilidade aos dados registrados.

**Independent Test**: Pode ser testado acessando a tela de listagem e verificando que todas as avaliações registradas aparecem com suas pontuações e classificações corretas.

**Acceptance Scenarios**:

1. **Given** existem avaliações registradas no sistema, **When** o usuário acessa a tela de avaliações, **Then** todas as avaliações são listadas ordenadas por competência (mais recente primeiro), exibindo mês/ano, pontuações dos 3 pilares e suas classificações.
2. **Given** não existem avaliações registradas, **When** o usuário acessa a tela de avaliações, **Then** o sistema exibe uma mensagem indicando que não há avaliações e um botão para criar a primeira.
3. **Given** o usuário está na listagem, **When** clica em uma avaliação específica, **Then** os detalhes completos são exibidos incluindo pontos positivos e negativos.

---

### User Story 3 - Editar Avaliação Existente (Priority: P3)

Como tech lead, quero editar uma avaliação já registrada para corrigir pontuações ou atualizar os campos de texto, caso tenha cometido algum erro ou tenha novas informações.

**Why this priority**: Erros de registro acontecem. A edição garante que os dados reflitam a realidade, mas depende das funcionalidades de registro e consulta existirem.

**Independent Test**: Pode ser testado selecionando uma avaliação existente, alterando a pontuação de um pilar e salvando. A avaliação DEVE refletir as alterações.

**Acceptance Scenarios**:

1. **Given** o usuário está visualizando uma avaliação existente, **When** clica em "Editar", altera a pontuação de "Inovação" de 3 para 8, **Then** a classificação atualiza automaticamente de "Abaixo do Esperado" para "Acima do Esperado" e a alteração é persistida.
2. **Given** o usuário está editando uma avaliação, **When** altera a competência para um mês/ano que já possui avaliação, **Then** o sistema impede a alteração e exibe mensagem de duplicidade.
3. **Given** o usuário está editando uma avaliação, **When** clica em "Cancelar", **Then** nenhuma alteração é salva e os dados originais são mantidos.

---

### User Story 4 - Excluir Avaliação (Priority: P4)

Como tech lead, quero excluir uma avaliação registrada erroneamente, para manter os dados limpos e confiáveis.

**Why this priority**: Exclusão é operação destrutiva e menos frequente, mas necessária para manutenção dos dados. Depende de todas as funcionalidades anteriores.

**Independent Test**: Pode ser testado selecionando uma avaliação e confirmando a exclusão. A avaliação DEVE desaparecer da listagem.

**Acceptance Scenarios**:

1. **Given** o usuário está visualizando uma avaliação, **When** clica em "Excluir", **Then** o sistema solicita confirmação antes de proceder.
2. **Given** o sistema solicitou confirmação de exclusão, **When** o usuário confirma, **Then** a avaliação é removida permanentemente e não aparece mais na listagem.
3. **Given** o sistema solicitou confirmação de exclusão, **When** o usuário cancela, **Then** a avaliação é mantida sem alterações.

---

### Edge Cases

- O que acontece quando o usuário tenta registrar avaliação para uma competência futura? O sistema DEVE permitir, pois o tech lead pode querer registrar avaliações antecipadamente.
- O que acontece quando o usuário move o slider para exatamente 0? O sistema DEVE aceitar 0 como valor válido (Abaixo do Esperado).
- O que acontece quando o usuário move o slider para exatamente 10? O sistema DEVE aceitar 10 como valor válido (Acima do Esperado).
- O que acontece quando os campos de texto (pontos positivos/negativos) ficam vazios? O sistema DEVE permitir salvar sem preencher os campos de texto, pois são complementares à pontuação.
- O que acontece se o usuário atualiza a página durante o preenchimento? O sistema NÃO persiste dados parciais; o usuário perde o preenchimento em andamento (comportamento padrão de formulário).
- O que acontece na fronteira das classificações (pontuação 4 e 5, 7 e 8)? A classificação DEVE seguir exatamente: 0-4 = Abaixo do Esperado, 5-7 = Dentro do Esperado, 8-10 = Acima do Esperado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE permitir a criação de uma nova avaliação mensal com seleção de competência (mês/ano).
- **FR-002**: O sistema DEVE apresentar 3 sliders independentes, um para cada pilar (Redução de Custos, Cuidamos das Pessoas, Inovação), com intervalo de 0 a 10 e incremento de 1 unidade.
- **FR-003**: O sistema DEVE exibir a classificação automática em tempo real conforme o valor do slider: 0-4 = "Abaixo do Esperado", 5-7 = "Dentro do Esperado", 8-10 = "Acima do Esperado".
- **FR-004**: O sistema DEVE apresentar dois campos de texto livre: "Pontos Positivos" e "Pontos Negativos".
- **FR-005**: O sistema DEVE impedir a criação de duas avaliações para a mesma competência (mês/ano). A competência é uma chave única.
- **FR-006**: O sistema DEVE exibir a listagem de todas as avaliações ordenadas por competência (mais recente primeiro).
- **FR-007**: O sistema DEVE permitir a edição de todos os campos de uma avaliação existente (competência, pontuações, pontos positivos e negativos).
- **FR-008**: O sistema DEVE permitir a exclusão de uma avaliação, com confirmação obrigatória antes da remoção.
- **FR-009**: A competência (mês/ano) DEVE ser campo obrigatório. Os sliders DEVEM iniciar com valor 0. Os campos de texto são opcionais.
- **FR-010**: O sistema DEVE exibir o valor numérico atual de cada slider junto ao controle deslizante.
- **FR-011**: A classificação de cada pilar DEVE ser visualmente diferenciada por cores: vermelho/negativo para "Abaixo do Esperado", amarelo/neutro para "Dentro do Esperado", verde/positivo para "Acima do Esperado".

### Key Entities

- **Avaliação Mensal (Monthly Evaluation)**: Representa uma avaliação de desempenho do time em um período específico. Atributos: competência (mês/ano, única), pontuação Redução de Custos (0-10), pontuação Cuidamos das Pessoas (0-10), pontuação Inovação (0-10), pontos positivos (texto livre), pontos negativos (texto livre), data de criação, data de última atualização.
- **Classificação de Desempenho (Performance Rating)**: Regra derivada da pontuação: 0-4 = "Abaixo do Esperado", 5-7 = "Dentro do Esperado", 8-10 = "Acima do Esperado". Não é armazenada, é calculada em tempo de exibição.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O tech lead consegue registrar uma avaliação completa (competência + 3 pontuações + textos) em menos de 2 minutos.
- **SC-002**: A classificação de desempenho é exibida corretamente e atualizada em tempo real ao mover qualquer slider, sem delay perceptível pelo usuário.
- **SC-003**: 100% das avaliações registradas são recuperáveis na tela de listagem, sem perda de dados.
- **SC-004**: A operação de edição preserva todos os dados originais não alterados e persiste apenas as modificações realizadas.
- **SC-005**: A exclusão de uma avaliação remove completamente o registro, sem deixar dados órfãos.
- **SC-006**: O sistema impede 100% das tentativas de duplicação de competência, exibindo mensagem clara ao usuário.

## Assumptions

- O sistema é utilizado por um único tech lead (single-user), sem necessidade de autenticação ou controle de acesso multi-usuário nesta primeira versão.
- A competência é representada como mês/ano (ex: Janeiro/2026), sem considerar períodos parciais ou personalizados.
- Os sliders aceitam apenas valores inteiros de 0 a 10 (sem decimais).
- A ordenação padrão da listagem é por competência decrescente (mais recente primeiro).
- Os campos de texto (pontos positivos/negativos) não possuem limite de caracteres definido nesta especificação; um limite razoável será determinado na fase de implementação.
- A classificação de desempenho é uma regra de negócio calculada, não armazenada no banco de dados.
