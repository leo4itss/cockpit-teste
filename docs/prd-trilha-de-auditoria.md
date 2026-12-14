# PRD — Trilha de Auditoria

Registro centralizado e multi-tenant do que acontece nas soluções e componentes do PAS: quem fez o quê, em qual
objeto, onde e quando.

| Campo | Valor |
|---|---|
| Produto | PAS Cockpit |
| Feature | Trilha de Auditoria |
| Autor | [A DEFINIR] |
| Data | 14/12/2026 |
| Versão | 0.1 — rascunho |
| Status | Em revisão — apresentação prevista para 15/12/2026 |
| Referência | Reunião de 11/12/2026 (Neide Pimentel, River Alves Valadão, Fernando Pulcinelli Zuccolin) + 30 prints do Log de auditoria do Jira |

> [!NOTE]
> Itens marcados com **[A DEFINIR]** dependem de decisão do time. As decisões já tomadas na reunião de 11/12/2026
> estão registradas como requisitos; as que ficaram em aberto estão em [5.4](#54-questões-em-aberto).
> Versão Word deste documento: [prd_trilha-de-auditoria.docx](./prd_trilha-de-auditoria.docx).
> Recorte para o protótipo: [pitch-trilha-de-auditoria.md](./pitch-trilha-de-auditoria.md).
> Roteiros de demonstração: [casos-de-uso-trilha-de-auditoria.md](./casos-de-uso-trilha-de-auditoria.md).

## Sumário

1. [Visão Geral](#1-visão-geral)
2. [História do Usuário](#2-história-do-usuário)
3. [Dores do Usuário](#3-dores-do-usuário)
4. [Objetivos do Produto](#4-objetivos-do-produto)
5. [Escopo](#5-escopo)
6. [Jornada do Usuário](#6-jornada-do-usuário)
7. [Requisitos Funcionais (RF)](#7-requisitos-funcionais-rf)
8. [Requisitos Não Funcionais (RNF)](#8-requisitos-não-funcionais-rnf)
9. [Componentes e Estados](#9-componentes-e-estados)
10. [Mensagens de Erro](#10-mensagens-de-erro)
11. [Considerações para Handoff](#11-considerações-para-handoff)
12. [Referências](#12-referências)

---

## 1. Visão Geral

A Trilha de Auditoria é uma **funcionalidade única dentro do PAS Cockpit** que registra e permite consultar os
eventos relevantes de todas as soluções e componentes do PAS (CMS, Assistente, DocNix, o próprio Cockpit e demais
componentes de plataforma). Não é um produto separado nem uma tela reproduzida em cada aplicação: as aplicações
**informam** seus eventos ao Cockpit, e o Cockpit os exibe num só lugar — no mesmo modelo do Log de auditoria do
Jira.

Cada registro responde a quatro perguntas: **o quê** (ação), **quem** (ator), **onde** (organização, conta,
solução/componente e objeto) e **quando** (data e hora).

A funcionalidade é **multi-tenant**: o que cada pessoa enxerga é determinado pelo papel com que ela está logada,
sem seleção manual de perfil.

> **Princípio de projeto (decisão da reunião)** — "Se a gente começar simples igual tá aí no Jira, já é um bom
> caminho." O MVP segue a estrutura do Log de auditoria do Jira, adaptada ao modelo multi-tenant e à linguagem
> ubíqua do PAS.

## 2. História do Usuário

> **História principal** — Como **administrador** (de plataforma, de organização ou de conta), quero consultar num
> único lugar o que foi feito, por quem, em qual objeto e quando, dentro do meu escopo de acesso, para investigar
> problemas, responder a questionamentos e comprovar rastreabilidade.

### Histórias por perfil

| Perfil | Quero… | Para… |
|---|---|---|
| Administrador da plataforma (`platform_admin`) | ver eventos de todas as organizações, contas, soluções e componentes | diagnosticar problemas no geral, sem passar log por log, conta por conta |
| Administrador da organização (`org_admin`) | ver eventos de todas as contas da minha organização | acompanhar o que acontece nas contas que administro |
| Administrador da conta (`account_admin`) | ver apenas os eventos da minha conta | saber quem alterou usuários, grupos, permissões e objetos da conta |
| Consultor / suporte (papel de auditor — [A DEFINIR]) | ver eventos de uma solução específica em várias contas de clientes | analisar o log antes de escalar para a engenharia |
| Qualquer perfil acima | ver tudo o que aconteceu com um objeto específico (ex.: o documento "POP") | reconstituir a linha do tempo daquele objeto: quem mexeu, o quê e quando |

## 3. Dores do Usuário

- **Não há visão centralizada.** Cada aplicação tem (ou não tem) seu próprio registro; para investigar algo é
  preciso olhar aplicação por aplicação.
- **Diagnóstico lento.** Sem filtro por componente ou solução, encontrar a origem de um problema exige percorrer log
  por log, conta por conta.
- **Suporte depende da engenharia.** O time de suporte que atende clientes do CMS e do Assistente precisa olhar logs
  antes de escalar e hoje não tem onde.
- **Rastreabilidade exigida por clientes.** Soluções como o DocNix precisam comprovar quem fez o quê em cada
  documento.
- **Linha do tempo misturada.** No protótipo atual, a visão por usuário mistura eventos de Assistente, CMS, dados
  organizacionais e outras soluções, sem filtro por solução.
- **Vocabulário divergente.** O protótipo passou a chamar de "alvo" o que o PAS chama de **objeto**, quebrando a
  linguagem ubíqua.

## 4. Objetivos do Produto

1. Oferecer **uma única tela** de auditoria no Cockpit para todas as soluções e componentes do PAS.
2. Garantir **isolamento multi-tenant**: cada pessoa vê somente o que seu papel permite, sem precisar escolher
   perfil.
3. Permitir encontrar um evento em poucos passos, combinando filtros de **escopo** (organização, conta, solução,
   componente), **objeto** (tipo e instância), **ator**, **ação** e **período**.
4. Permitir reconstituir a **linha do tempo de um objeto específico**.
5. Definir um **contrato** pelo qual cada aplicação declara os objetos que quer observar e os eventos que quer
   registrar.
6. Permitir **exportar** o resultado filtrado para análise externa.

### Métricas de sucesso [A DEFINIR]

- Tempo médio para localizar um evento a partir de um chamado de suporte.
- Percentual de soluções do PAS que enviam eventos para a trilha.
- Quantidade de escalonamentos para a engenharia resolvidos pelo suporte só com a trilha.

## 5. Escopo

### 5.1 Dentro do escopo (MVP)

- ✅ Tela única "Trilha de auditoria" no Cockpit, com listagem paginada de eventos.
- ✅ Escopo de visualização automático pelo papel (`platform_admin`, `org_admin`, `account_admin`).
- ✅ Filtros: período, organização, conta, solução, componente, ação, tipo de objeto, objeto (instância), tipo de
  ator, ator e origem.
- ✅ Painel lateral de detalhe do evento, com abas Detalhes e JSON.
- ✅ Linha do tempo de um objeto, acessada a partir do detalhe do evento.
- ✅ Exportação em CSV do resultado filtrado, com aceite de responsabilidade.
- ✅ Contrato de registro de eventos para as aplicações do PAS.

### 5.2 Fora do escopo (MVP)

- ❌ Modo de consulta em texto (equivalente ao ALQL do Jira). Pode entrar numa versão futura.
- ❌ "Histórico" como módulo separado. Passa a ser uma visão do objeto dentro da trilha (ver Q2).
- ❌ Filtros por IP e por localização. IP e localização aparecem no detalhe, mas não como filtro no MVP.
- ❌ Seletor manual de perfil na tela. O papel do usuário logado já define o escopo.
- ❌ Reproduzir a trilha dentro de cada aplicação (DocNix, CMS, Assistente).
- ❌ Alertas e notificações sobre eventos.

### 5.3 Decisões tomadas na reunião de 11/12/2026

| # | Decisão | Origem |
|---|---|---|
| D1 | A trilha é uma funcionalidade única do Cockpit, para todas as aplicações do PAS — como no Jira. | River |
| D2 | As aplicações informam ao Cockpit quais objetos querem observar e quais eventos querem registrar. | River |
| D3 | Sem seletor de papel: o escopo vem do perfil logado. No máximo, uma tag indicando o perfil. | River / Neide |
| D4 | Usar **Objeto**, não "alvo" — linguagem ubíqua (DDD). Objeto é qualquer coisa controlável no sistema. | River |
| D5 | Filtros por solução e por componente são obrigatórios e precisam funcionar de verdade. | Fernando / River |
| D6 | Filtrar também pela **instância** do objeto (ex.: tipo Documento → documento "POP"). | Fernando / River |
| D7 | Trocar cards lado a lado por listagem com detalhe expansível. | River |
| D8 | Exemplos de eventos devem cobrir ações de domínio das soluções, não só autorização. | River / Fernando |
| D9 | Exportação substitui a antiga aba de relatórios. | Neide |

### 5.4 Questões em aberto

| # | Questão | Proposta deste rascunho |
|---|---|---|
| Q1 | Haverá um papel próprio de **auditor** (ex.: consultor de suporte que vê uma solução em várias contas)? | Prever o papel no modelo de autorização, mas entregar o MVP só com os três papéis administrativos. [A DEFINIR] |
| Q2 | O módulo "Histórico" continua como tela própria? | Não. Vira a visão "Linha do tempo do objeto", aberta a partir do detalhe do evento (RF19). |
| Q3 | O que entra em "Políticas de auditoria"? | Não discutido. Candidato: retenção e quais eventos cada solução registra. [A DEFINIR] |
| Q4 | No Cockpit, "Objeto" hoje nomeia a **Instância** de um Componente. Na trilha, River usa "objeto" para o tipo (Documento) e "instância" para o item (POP). | Alinhar o glossário antes do desenvolvimento: "Tipo de objeto" + "Objeto" na UI? [A DEFINIR] |
| Q5 | Qual o período de retenção dos eventos? | Referência do Jira: 180 dias. [A DEFINIR] |
| Q6 | O que significa o filtro **Origem** (canal: interface, API, integração)? | [A DEFINIR] |
| Q7 | Colunas configuráveis (adicionar/remover) entram no MVP? | Pedido do River. No Jira, o "More +" escolhe filtros visíveis, não colunas. Proposta: entregar como RF15, prioridade Média. |
| Q8 | A exportação é baixada na hora ou enviada por e-mail (como no Jira)? | [A DEFINIR] — depende do volume esperado. |

## 6. Jornada do Usuário

### 6.1 Investigar um evento

1. O usuário acessa **Trilha de auditoria** no menu do Cockpit.
2. A tela abre já no escopo do papel dele, com o período padrão "últimos 7 dias" e uma tag indicando o perfil.
3. Ele combina filtros (ex.: Solução = CMS, Ação = Excluiu, Ator = Ana Souza) e clica em **Aplicar**.
4. A listagem mostra os eventos correspondentes e o contador de resultados.
5. Ele clica numa linha; o **painel lateral** abre com o detalhe, sem sair da lista.
6. Se precisar do dado bruto, abre a aba **JSON** e copia o payload.

### 6.2 Reconstituir a linha do tempo de um objeto

1. A partir do detalhe de um evento, o usuário escolhe **Ver linha do tempo do objeto**.
2. A listagem é refiltrada pela instância daquele objeto (ex.: documento "POP"), em ordem cronológica.
3. Ele vê, em sequência, quem criou, editou, aprovou ou excluiu o objeto.

### 6.3 Exportar

1. Com os filtros aplicados, o usuário clica em **Exportar**.
2. O modal explica que só os eventos filtrados serão exportados e pede o aceite de responsabilidade.
3. Com o aceite marcado, o botão **Exportar** é habilitado e o CSV é gerado.

## 7. Requisitos Funcionais (RF)

| ID | Título | Descrição | Prioridade |
|---|---|---|---|
| RF01 | Acesso à tela | A Trilha de auditoria fica no menu do Cockpit e só aparece para perfis com permissão de leitura da trilha. | Alta |
| RF02 | Escopo pelo papel | `platform_admin` vê todos os eventos; `org_admin` vê os eventos de todas as contas da sua organização; `account_admin` vê apenas os da sua conta. O escopo é aplicado no back-end, nunca só na interface. | Alta |
| RF03 | Indicador de perfil | Uma tag no cabeçalho indica o perfil e o escopo em vigor (ex.: "Administrador da conta · Hospital Elfo"). Não há seletor de perfil. | Média |
| RF04 | Listagem de eventos | Colunas padrão: Data e hora, Ator, Ação, Objeto, Solução/Componente e Conta. Ordenação padrão: mais recente primeiro. | Alta |
| RF05 | Descrição legível | A coluna Ação traz uma frase em linguagem natural com o objeto em destaque (ex.: "Documento **POP** excluído"). Quando o objeto ainda existe, o nome é um link para ele. | Alta |
| RF06 | Filtro de período | Quatro modos: Últimos N (minutos, horas, dias, semanas, meses), Entre (data e hora inicial e final), Mais de N atrás, e Intervalo relativo. Padrão: últimos 7 dias. | Alta |
| RF07 | Filtros de escopo | Organização, Conta, Solução e Componente, em multisseleção com busca. As opções respeitam o escopo do papel (o `account_admin` não vê outras contas). | Alta |
| RF08 | Filtro de ação | Multisseleção com busca, agrupada por solução/componente (ex.: "CMS → Criou artigo, Excluiu artigo"). | Alta |
| RF09 | Filtro de tipo de objeto | Multisseleção com busca dos tipos declarados pelas aplicações (ex.: Documento, Workspace, Assistente, Usuário, Grupo). | Alta |
| RF10 | Filtro de objeto (instância) | Busca de um objeto específico de um tipo (ex.: tipo Documento → "POP — Procedimento de suporte"). | Alta |
| RF11 | Filtro de ator | Multisseleção com busca, agrupada em Usuários, Soluções e Componentes de sistema (integrações e processos automáticos). | Alta |
| RF12 | Filtro de origem | Filtra pelo canal de origem do evento. Definição dos valores: [A DEFINIR]. | Baixa |
| RF13 | Aplicar e limpar | Os filtros só valem ao clicar em Aplicar. O chip de um filtro preenchido exibe o valor escolhido. Limpar volta ao estado padrão. | Alta |
| RF14 | Filtros visíveis | Um botão "Mais filtros" permite escolher quais filtros aparecem na barra. | Média |
| RF15 | Colunas configuráveis | O usuário pode adicionar e remover colunas da listagem (ex.: IP, Origem, Tipo de ator). | Média |
| RF16 | Contador e atualização | Exibir a quantidade de eventos encontrados e um botão para recarregar a listagem. | Média |
| RF17 | Paginação | Paginação com Anterior/Próximo e opção de 30, 60, 90 ou 120 resultados por página. | Alta |
| RF18 | Detalhe do evento | Ao clicar numa linha, um painel lateral abre com duas abas. **Detalhes**: resumo (ação legível, código técnico da ação, ID do evento, solução/componente, data e hora), ator (nome, e-mail, ID) e local (IP). **JSON**: payload completo, com botão Copiar. | Alta |
| RF19 | Linha do tempo do objeto | A partir do detalhe, a ação "Ver linha do tempo do objeto" filtra a listagem por aquela instância. Substitui o módulo Histórico. | Alta |
| RF20 | Exportação | Exporta em CSV somente os eventos que correspondem aos filtros atuais. Exige marcar um aceite: ao compartilhar os dados, as permissões deixam de proteger quem os recebe. A própria exportação gera um evento na trilha. | Alta |
| RF21 | Estado vazio | Quando nenhum evento corresponde aos filtros, mostrar uma mensagem e a opção de limpar os filtros. | Média |
| RF22 | Contrato de registro | Cada aplicação do PAS declara ao Cockpit os tipos de objeto observáveis e os eventos que registra, e envia os eventos nesse formato (ver [11.1](#111-contrato-do-evento-proposta)). | Alta |

## 8. Requisitos Não Funcionais (RNF)

| ID | Categoria | Descrição |
|---|---|---|
| RNF01 | Segurança / multi-tenant | O filtro de escopo do papel é aplicado na consulta do back-end. Nenhuma combinação de filtros ou chamada direta à API pode retornar eventos fora do escopo do usuário. |
| RNF02 | Integridade | Eventos são somente de inclusão (append-only): não podem ser editados nem excluídos pela interface nem pela API. |
| RNF03 | Retenção | Período de retenção configurável e declarado no cabeçalho da tela. Valor: [A DEFINIR] (referência do Jira: 180 dias). |
| RNF04 | Desempenho | A listagem filtrada deve responder em até [A DEFINIR] segundos para o volume de [A DEFINIR] eventos por conta. Paginação feita no servidor. |
| RNF05 | Auditoria da auditoria | Exportações e consultas com escopo ampliado (`platform_admin`) também geram eventos na trilha. |
| RNF06 | Privacidade (LGPD) | IP e e-mail são dados pessoais: exibidos apenas a perfis autorizados e incluídos na exportação somente com o aceite. Política de mascaramento: [A DEFINIR]. |
| RNF07 | Datas e fuso | Datas pelo padrão do Cockpit (dd/mm/aaaa HH:mm:ss), no fuso do usuário, declarado uma única vez na tela. Eventos armazenados em UTC. |
| RNF08 | Linguagem ubíqua | Os nomes usados na documentação (Objeto, Instância, Ator, Ação, Solução, Componente) são os mesmos no código, nos testes e na interface. |
| RNF09 | Extensibilidade | Adicionar uma nova solução ou um novo tipo de evento não exige mudança na tela: basta a aplicação declarar seus objetos e eventos no contrato. |
| RNF10 | Versionamento do contrato | O formato do evento é versionado; eventos de versões anteriores continuam legíveis. |
| RNF11 | Acessibilidade | WCAG 2.2 AA: filtros e painel operáveis por teclado, foco visível, painel lateral com foco preso e fechamento por Esc. |
| RNF12 | Idioma | Interface em português do Brasil. O código técnico da ação (ex.: `cms_article_deleted`) aparece apenas no detalhe e no JSON. |

## 9. Componentes e Estados

> [!WARNING]
> Sem protótipo atualizado após a reunião. Os estados abaixo vêm dos prints do Log de auditoria do Jira (numerados
> de 01 a 30) e precisam ser redesenhados no protótipo do Cockpit.

| Componente | Estados | Ref. Jira |
|---|---|---|
| Cabeçalho da página | Default (título, descrição com retenção, botão Exportar, tag de perfil) | 01 |
| Chip de filtro | Default · Hover · Aberto · Preenchido (mostra o valor) · Foco | 01, 05, 19 |
| Botão Aplicar | Desabilitado (sem mudança pendente) · Habilitado · Carregando | 05, 11 |
| Botão Limpar | Default · Hover | 01 |
| Dropdown multisseleção com busca | Lista agrupada · Buscando · Sem resultado na busca · Item selecionado · Contador "n de N" | 12–14, 16–18, 25 |
| Filtro de período | Últimos N · Entre (calendário + horário) · Mais de N · Intervalo relativo · Restaurar padrão | 05–11 |
| Mais filtros | Lista de filtros com checkbox (visível/oculto) | 26 |
| Tabela de eventos | Carregando (skeleton) · Default · Hover na linha · Linha selecionada · Vazio · Falha ao carregar | 01–03, 15, 20 |
| Célula de ator | Usuário (avatar, nome, e-mail) · Solução/componente (ícone, nome, tipo) · Tooltip com nome completo | 01, 20 |
| Célula de ação | Texto curto · Texto longo (quebra de linha) · Objeto em destaque · Objeto com link | 01, 03, 23 |
| Contador de resultados | Com resultados · Zero resultados · Recarregar | 01, 15 |
| Paginação | Primeira página (Anterior desabilitado) · Intermediária · Última · Seletor 30/60/90/120 aberto | 03, 04 |
| Painel lateral de detalhe | Aba Detalhes · Aba JSON · Conteúdo longo com rolagem · Copiar JSON (copiado) · Fechar | 21–23 |
| Modal de exportação | Aceite desmarcado (Exportar desabilitado) · Aceite marcado · Exportando · Concluído · Falha | 30 |
| Estado vazio | Sem eventos no escopo · Sem eventos para os filtros | 15 |

## 10. Mensagens de Erro

| Situação | Mensagem sugerida | Ação oferecida |
|---|---|---|
| Nenhum evento para os filtros | Nenhum evento encontrado para esses filtros. | Limpar filtros |
| Nenhum evento no escopo | Ainda não há eventos registrados. Quando houver atividade, ela aparecerá aqui. | — |
| Falha ao carregar a listagem | Falha ao carregar os eventos. Tente novamente em instantes. | Tentar novamente |
| Período inválido (início depois do fim) | A data inicial precisa ser anterior à data final. | Corrigir o período |
| Período fora da retenção | Os eventos ficam disponíveis por [A DEFINIR] dias. Escolha um período mais recente. | Ajustar o período |
| Sem permissão | Você não tem permissão para ver a trilha de auditoria. | — |
| Objeto excluído (link indisponível) | Este objeto foi excluído. O histórico continua disponível na trilha. | Ver linha do tempo do objeto |
| Falha na exportação | Falha ao gerar o arquivo de exportação. Tente novamente. | Tentar novamente |
| Exportação grande demais | O resultado tem mais de [A DEFINIR] eventos. Refine os filtros para exportar. | Refinar filtros |

## 11. Considerações para Handoff

### 11.1 Contrato do evento (proposta)

Formato mínimo que cada aplicação envia ao Cockpit. Os nomes são uma proposta para validação técnica.

| Campo | Descrição |
|---|---|
| `id` | Identificador único do evento |
| `ocorridoEm` | Data e hora em UTC |
| `acao` | Código técnico da ação (ex.: `cms_article_deleted`) + texto legível |
| `ator` | Tipo (usuário, solução, componente de sistema), ID, nome e e-mail quando houver |
| `tipoObjeto` / `objetoId` / `objetoNome` | Tipo do objeto declarado pela aplicação e a instância afetada |
| `orgId` / `accountId` | Escopo multi-tenant do evento |
| `solucaoId` / `componenteId` | De onde o evento veio |
| `origem` | Canal: interface, API, integração… [A DEFINIR] |
| `ip` | IP de origem, quando disponível |
| `correlationId` | Para agrupar eventos de uma mesma operação |
| `payload` | JSON com os dados adicionais (ex.: valores antes e depois) |
| `versaoContrato` | Versão do formato do evento |

### 11.2 Notas para o Cockpit

- Endpoints novos precisam existir em **`server/index.ts`** (desenvolvimento local) e em **`api/index.ts`**
  (produção na Vercel).
- Permissões via hooks de **`src/authz/hooks.ts`** (ex.: um hook de leitura da trilha), nunca chamando o engine
  direto nos componentes.
- Datas com **`formatarDataHora`** e **`FUSO_LOCAL`** de `src/lib/datas.ts` — nunca `toLocaleString` inline.
- Banco Neon sem transações nativas: a gravação do evento não pode depender de transação com a operação auditada.
  Definir se o registro é síncrono ou assíncrono (fila). [A DEFINIR]
- Terminologia: hoje a UI do Cockpit usa "Objeto" para Instância de Componente. Resolver a Q4 antes de nomear
  filtros e colunas.
- Os exemplos do protótipo devem incluir eventos de domínio (ex.: documento criado no DocNix, artigo editado no
  CMS, workspace criado no Assistente), não só eventos de autorização.

### 11.3 O que adaptar da referência do Jira

| Jira | Trilha de auditoria do Cockpit |
|---|---|
| Filtros Date, Activity, Actor, IP, Location | Período, Ação, Ator + Organização, Conta, Solução, Componente, Tipo de objeto, Objeto, Origem |
| Ator: Apps / System / Usuários | Ator: Soluções / Componentes de sistema / Usuários |
| Inspect view (Details + JSON) | Painel lateral de detalhe (Detalhes + JSON) + Linha do tempo do objeto |
| Basic + ALQL | Somente filtros no MVP; consulta em texto fica para depois |
| Export por e-mail com aceite | Exportação CSV do resultado filtrado com aceite (envio: Q8) |
| Retenção fixa de 180 dias | Retenção configurável (Q5) |

## 12. Referências

- Transcrição da reunião "Trilha de Auditoria" — 11/12/2026, 38 min (Neide Pimentel, River Alves Valadão,
  Fernando Pulcinelli Zuccolin).
- Prints do Log de auditoria do Jira — 30 telas ("Prints Log de auditoria Jira.zip"): visão geral, listagem e
  paginação (01–04), filtro de data (05–11), filtro de atividade (12–14), estado vazio (15), filtro de ator (16–19),
  hover (20), Inspect view (21–23), filtros de IP e localização (24–25), Mais filtros (26), modo ALQL (27–29) e
  modal de exportação (30).
- Protótipo da Trilha de auditoria (Neide Pimentel) — link [A DEFINIR].
- ADRs do PAS usados no protótipo — links [A DEFINIR].
- Modelo de papéis e autorização do PAS Cockpit — [`src/authz/`](../src/authz/) e [CLAUDE.md](../CLAUDE.md).
