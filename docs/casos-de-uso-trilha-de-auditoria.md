# Trilha de Auditoria — Casos de uso e cenários do protótipo

Guia para o PO apresentar ao time o que foi construído: o que o protótipo faz, para quem, e roteiros passo a
passo com o resultado esperado em cada tela. Requisitos completos no [PRD](./prd-trilha-de-auditoria.md); recorte
e decisões de construção no [pitch](./pitch-trilha-de-auditoria.md).

| | |
|---|---|
| Data | 14/12/2026 |
| Status | Protótipo navegável, com **dados mock** — não grava nem lê eventos reais |
| Onde ver | Preview: <https://cockpit-teste-prod-git-claude-trilh-99686f-grupo-itsss-projects.vercel.app/auditoria> · Local: `npm run dev` → `/auditoria` |
| Branch | `claude/trilha-auditoria-resumo-7ce01b` |

---

## 1. Em um minuto

A **Trilha de auditoria** é uma tela única do Cockpit que mostra **quem fez o quê, em qual objeto, onde e
quando**, para todas as soluções do PAS (DocNix, Atlas — CMS e Assistente — e o próprio Cockpit).

O protótipo prova três coisas que a reunião de 11/12/2026 pediu:

1. **O papel define o que cada pessoa vê** — sem seletor de perfil. Admin da plataforma vê tudo; admin da
   organização vê as contas dela; admin da conta vê só a conta.
2. **Dá para achar um evento em poucos cliques**, filtrando por solução, componente, ação, objeto e ator.
3. **"O que aconteceu com o documento X?" se responde na própria lista** — a linha do tempo do objeto é um filtro,
   não uma tela de Histórico separada.

A referência de interface é o Log de auditoria do Jira, adaptado ao modelo multi-tenant do PAS.

## 2. Como acessar e trocar de persona

1. Abra o link do preview (ou `/auditoria` no ambiente local).
2. No menu lateral, seção **Auditoria → Trilha de auditoria**.
3. Para mudar de papel, use o botão **Trocar persona** no canto inferior direito. A tela recarrega no escopo do
   novo papel, com os filtros zerados.

| Persona | Papel | O que vê | Eventos nos últimos 7 dias |
|---|---|---|---|
| **Leonardo** — Platform Admin | `platform_admin` | Todas as organizações e contas | 66 |
| **Ana Lima** — Org Admin | `org_admin` da Apple | Contas da organização Apple | 6 |
| **Marcelo Ribeiro** — Org Admin (Docnix) | `org_admin` da Docnix | Contas Comgas e Hospital Elfa | 48 |
| **Carla Santos** — Account Admin | `account_admin` da Santacruz | Só a conta Santacruz | 12 |
| **Carlos Mendes** — Account Admin (Hospital Elfa) | `account_admin` do Hospital Elfa | Só a conta Hospital Elfa | 27 |
| **Marcelo** — PAS Architect | `pas_architect` | Nada — a tela não aparece no menu | — |

> [!NOTE]
> Os dados são gerados no navegador (177 eventos nos últimos 40 dias) e são **sempre os mesmos** a cada
> recarga; só as datas acompanham o dia de hoje. Por isso as contagens desta página se repetem em qualquer
> apresentação.

## 3. Vocabulário da tela

| Termo | O que é | Exemplo |
|---|---|---|
| **Evento** | Um registro na trilha: uma ação feita por alguém sobre um objeto | "Documento POP aprovado" |
| **Ator** | Quem fez. Três tipos: **Usuário**, **Solução** (integração) e **Componente de sistema** (processo automático) | Carlos Mendes · Integração DocNix · Provisionamento |
| **Ação** | O que foi feito | Documento aprovado, Grupo criado |
| **Tipo de objeto** | A categoria do que foi afetado | Documento, Artigo, Grupo, Usuário |
| **Objeto** | O item específico afetado | O documento "POP — Procedimento de suporte" |
| **Solução** | O produto de onde o evento veio; eventos do Cockpit aparecem como **Plataforma** | DocNix, Atlas, Plataforma |
| **Componente** | A parte da solução que registrou o evento | MaxDoc, DocAction, CMS, Assistente, Cockpit |

> [!WARNING]
> **"Objeto" ainda precisa de validação (Q4 do PRD).** No resto do Cockpit, "Objeto" é a cópia configurada de um
> componente. Na trilha, seguimos o que River descreveu: **Tipo de objeto** = categoria, **Objeto** = item. Vale
> confirmar com o time na apresentação.

## 4. Casos de uso

| ID | Caso de uso | Quem | Requisitos |
|---|---|---|---|
| UC-01 | Consultar a atividade recente no meu escopo | Todos os admins | RF01, RF02, RF04, RF16, RF17 |
| UC-02 | Descobrir quem fez uma ação | Todos os admins | RF06–RF13 |
| UC-03 | Ver o detalhe técnico de um evento | Todos os admins | RF18 |
| UC-04 | Reconstituir a linha do tempo de um objeto | Todos os admins | RF19 |
| UC-05 | Diagnosticar por solução, componente ou processo automático | Platform Admin | RF07, RF11 |
| UC-06 | Exportar os eventos filtrados como evidência | Todos os admins | RF20 |
| UC-07 | Ver só o que meu papel permite | Todos | RF02, RF03, RNF01 |
| UC-08 | Ser barrado quando não tenho acesso | PAS Architect, membros | RF01 |

### UC-01 — Consultar a atividade recente no meu escopo
- **Objetivo:** saber o que aconteceu recentemente nas contas que administro.
- **Fluxo:** abrir a Trilha de auditoria → a lista já vem com o período **Últimos 7 dias**, do mais recente para o
  mais antigo.
- **Resultado:** cada linha mostra data e hora, ator (com e-mail ou origem), a atividade com o objeto em
  destaque, solução e componente, e — para quem administra mais de uma conta — a conta.

### UC-02 — Descobrir quem fez uma ação
- **Objetivo:** responder "quem aprovou / excluiu / promoveu…?".
- **Fluxo:** abrir o chip do filtro (ex.: **Ação**) → buscar e marcar → clicar em **Aplicar**.
- **Regras:** os filtros só valem depois de **Aplicar**; o chip mostra o valor escolhido; **Limpar** volta ao
  padrão. Cada filtro só oferece valores que existem no seu escopo.

### UC-03 — Ver o detalhe técnico de um evento
- **Fluxo:** clicar numa linha → abre o **painel lateral**, sem esconder a lista.
- **Resultado:** aba **Detalhes** (resumo, código técnico da ação, objeto, ator, IP, correlação) e aba **JSON**
  (o payload completo, com botão **Copiar JSON**). Fecha com o X ou com **Esc**.

### UC-04 — Reconstituir a linha do tempo de um objeto
- **Fluxo:** clicar no **nome do objeto** em qualquer linha, ou em **Ver linha do tempo do objeto** no painel.
- **Resultado:** a lista passa a mostrar só aquele objeto, **do evento mais antigo ao mais recente**, nos últimos
  6 meses. Um aviso azul indica o modo; **Sair da linha do tempo** volta à lista normal.

### UC-05 — Diagnosticar por solução, componente ou processo automático
- **Objetivo:** investigar um problema no geral, sem olhar conta por conta (dor citada pelo Fernando).
- **Fluxo:** filtrar por **Solução**, **Componente** ou por **Ator** do grupo *Componentes de sistema* /
  *Soluções*.

### UC-06 — Exportar os eventos filtrados
- **Fluxo:** aplicar os filtros → **Exportar** → marcar o aceite → **Exportar**.
- **Regras:** exporta **só o que está filtrado**; o botão só habilita com o aceite marcado; o arquivo é CSV
  separado por ponto e vírgula (abre direto no Excel).

### UC-07 — Ver só o que meu papel permite
- **Regra:** não existe seletor de perfil. O escopo vem do papel e aparece numa etiqueta acima do título (ex.:
  "Administrador da conta · Hospital Elfa"). Quem tem dois papéis fica com o maior.

### UC-08 — Ser barrado quando não tenho acesso
- **Regra:** quem não é admin não vê o item no menu; se abrir o endereço direto, vê a mensagem "Você não tem
  permissão para ver a trilha de auditoria."

## 5. Cenários de demonstração

Roteiros na ordem sugerida para a apresentação (~15 minutos). Cada passo traz o **resultado esperado** — se algo
diferente aparecer na tela, é um problema a reportar.

### Cenário A — O papel define o que cada um vê (UC-01, UC-07, UC-08)

| # | Passo | Resultado esperado |
|---|---|---|
| A.1 | Persona **Platform Admin** → Trilha de auditoria | Etiqueta "Administrador da plataforma · Todas as organizações". **66 eventos**. Filtros de **Organização** e **Conta** visíveis; coluna **Conta** com a organização embaixo. |
| A.2 | Trocar para **Org Admin (Docnix)** | Etiqueta "Administrador da organização · Docnix". **48 eventos**. Some o filtro de Organização. O filtro **Conta** oferece só **Comgas** e **Hospital Elfa**. |
| A.3 | Trocar para **Account Admin (Hospital Elfa)** | Etiqueta "Administrador da conta · Hospital Elfa". **27 eventos**. Sem filtros de Organização e Conta, sem coluna Conta. |
| A.4 | Trocar para **PAS Architect** | O item **Trilha de auditoria** some do menu. Abrindo `/auditoria` direto: "Você não tem permissão para ver a trilha de auditoria." |

**Mensagem para o time:** nenhuma dessas telas tem seletor de perfil; o escopo é aplicado no serviço, como o
back-end fará.

### Cenário B — "Quem aprovou o POP?" (UC-02, UC-03)

Persona: **Account Admin (Hospital Elfa) — Carlos Mendes**.

| # | Passo | Resultado esperado |
|---|---|---|
| B.1 | Abrir o chip **Ação** | Ações agrupadas por componente: *Cockpit*, *DocAction*, *MaxDoc*. Só aparecem ações do DocNix e do Cockpit — o Hospital Elfa não usa o Atlas. |
| B.2 | Marcar **Documento aprovado** → fechar o chip | O chip mostra "Ação: Documento aprovado". O botão **Aplicar** fica habilitado e aparece o aviso "Há filtros alterados — clique em Aplicar." |
| B.3 | Clicar em **Aplicar** | **3 eventos**: POP aprovado por **Carlos Mendes**, Contrato de prestação 2026 aprovado por Ana Souza, Política de privacidade aprovada por Carlos Mendes. |
| B.4 | Clicar na linha do **POP** | Abre o painel **Detalhe do evento**. Resumo com ação `docnix_documento_aprovado`, componente **DocAction**, solução **DocNix**; ator Carlos Mendes com e-mail; IP. |
| B.5 | Aba **JSON** → **Copiar JSON** | Mostra o payload do evento (inclui o fluxo de aprovação e o parecer). O botão vira "Copiado". |
| B.6 | Pressionar **Esc** | O painel fecha; a lista continua filtrada. |

### Cenário C — Linha do tempo do documento POP (UC-04)

Persona: **Account Admin (Hospital Elfa)**. Partindo da lista sem filtros (**Limpar**).

| # | Passo | Resultado esperado |
|---|---|---|
| C.1 | Clicar no nome **POP — Procedimento de suporte** em qualquer linha | Aviso azul "Linha do tempo de documento POP — Procedimento de suporte, do evento mais antigo ao mais recente". Chip **Objeto** preenchido; período "Últimos 6 meses". |
| C.2 | Ler a lista | **6 eventos**, em ordem: Ana Souza **criou** → Rafael Duarte **editou** → Ana Souza **editou** → Ana Souza **enviou para aprovação** → Carlos Mendes **aprovou** → Integração DocNix **sincronizou** com o sistema externo. |
| C.3 | Clicar em **Sair da linha do tempo** | Volta à lista padrão (últimos 7 dias, mais recente primeiro). |

**Mensagem para o time:** isto substitui o módulo "Histórico" do protótipo anterior (decisão D7 / Q2).

### Cenário D — Diagnóstico pela plataforma (UC-05)

Persona: **Platform Admin**.

| # | Passo | Resultado esperado |
|---|---|---|
| D.1 | Abrir o chip **Ator** | Três grupos: **Componentes de sistema** (Agendador de publicação, Provisionamento), **Soluções** (API do Atlas, Integração DocNix) e **Usuários**. Busca por nome ou e-mail. |
| D.2 | Marcar **Provisionamento** → **Aplicar** | **10 eventos** de "Conta … reprovisionada", espalhados por Comgas, Hospital Elfa e Santacruz — uma visão que antes exigiria olhar conta por conta. |
| D.3 | **Limpar** → **Componente** = **CMS** → **Aplicar** | **8 eventos** do CMS (artigos criados, editados, publicados; pastas movidas), de todas as contas que usam o Atlas. |

### Cenário E — Exportar evidência de uma conta (UC-06)

Persona: **Org Admin (Docnix)**.

| # | Passo | Resultado esperado |
|---|---|---|
| E.1 | **Conta** = **Comgas** → **Aplicar** | **21 eventos**, todos da Comgas. |
| E.2 | Clicar em **Exportar** | Modal "Exportar eventos": "somente os eventos que correspondem aos filtros atuais — 21 eventos". Botão **Exportar** desabilitado. |
| E.3 | Marcar o aceite → **Exportar** | Baixa `trilha-de-auditoria-AAAAMMDD-HHMM.csv` com **21 linhas** + cabeçalho. Aviso "Exportação concluída · 21 eventos exportados". |
| E.4 | Abrir o CSV no Excel | Colunas: Data e hora, Ação, Código da ação, Descrição, Tipo de ator, Ator, E-mail do ator, Tipo de objeto, Objeto, ID do objeto, Organização, Conta, Solução, Componente, IP, ID do evento. |

### Cenário F — Estados, validações e navegação

| # | Passo | Resultado esperado |
|---|---|---|
| F.1 | **Período** → Últimos **200** dias | Mensagem "Os eventos ficam disponíveis por 180 dias. Escolha um período mais curto."; **Confirmar** desabilitado. |
| F.2 | **Período** → **Entre**, com a data inicial depois da final | "A data inicial precisa ser anterior à data final."; **Confirmar** desabilitado. |
| F.3 | **Período** → **Entre** um intervalo de mais de 45 dias atrás → **Aplicar** | "Nenhum evento encontrado para esses filtros." com botão **Limpar filtros**. |
| F.4 | Platform Admin, período **Últimos 6 meses** | **177 eventos**, 30 por página (6 páginas). **Resultados por página** aceita 30, 60, 90 ou 120. |
| F.5 | Clicar no título da coluna **Data e hora** | Inverte a ordem (seta para cima = mais antigo primeiro). |
| F.6 | Clicar no ícone de recarregar ao lado do contador | O contador mostra "Carregando…" e a lista recarrega. |

## 6. O que o protótipo não faz (de propósito)

Fora do recorte do pitch, para não gerar expectativa errada na apresentação:

- **Não há back-end:** nenhum evento real é gravado ou lido; nada muda quando alguém usa o CMS ou o DocNix.
- Sem papel de **auditor** / consultor de suporte (Q1).
- Sem módulos **Histórico** e **Políticas de auditoria** (Q2, Q3).
- Sem consulta em texto (o "ALQL" do Jira).
- Sem filtros de **IP**, **localização** e **origem**; o IP aparece só no detalhe.
- Período só nos modos **Últimos N** e **Entre** (o Jira tem quatro).
- Sem "Mais filtros" e sem colunas configuráveis (ficaram como opcionais no pitch).
- Exportação baixa o arquivo na hora; não envia por e-mail (Q8).

## 7. Perguntas para levar ao time

Respostas que o protótipo não decide e que mudam o próximo passo:

1. **Termo "Objeto"** (Q4): "Tipo de objeto" + "Objeto" funciona, ou precisamos de outro nome para o item?
2. **Papel de auditor** (Q1): o suporte precisa ver uma solução em várias contas de clientes já na primeira versão?
3. **Retenção** (Q5): 180 dias, como no Jira, atende?
4. **Exportação** (Q8): download imediato basta, ou o volume exige envio por e-mail?
5. **Colunas configuráveis** (Q7): entram na primeira versão?
6. **Políticas de auditoria** (Q3): o que deveria existir nesse módulo?
7. **Eventos por solução:** quais ações cada solução (DocNix, CMS, Assistente) precisa registrar? O mock usa
   18 tipos de ação como exemplo.

## 8. Rastreabilidade

| Cenário | Casos de uso | Requisitos do PRD | Decisões da reunião |
|---|---|---|---|
| A | UC-01, UC-07, UC-08 | RF01, RF02, RF03, RF04, RNF01 | D3 |
| B | UC-02, UC-03 | RF06–RF13, RF18 | D5, D8 |
| C | UC-04 | RF10, RF19 | D6, D7 |
| D | UC-05 | RF07, RF11 | D5 |
| E | UC-06 | RF20 | D9 |
| F | UC-01, UC-02 | RF06, RF16, RF17, RF21, RNF03 | — |
