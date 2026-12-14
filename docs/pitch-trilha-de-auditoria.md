# Pitch — Trilha de Auditoria (protótipo)

Pitch no formato **Shape Up** para construir o protótipo navegável da Trilha de Auditoria dentro do Cockpit. Os
requisitos completos estão no [PRD](./prd-trilha-de-auditoria.md). Este documento recorta o que cabe no appetite e
fecha os buracos que poderiam travar a construção.

| | |
|---|---|
| Data | 14/12/2026 |
| Status | Proposta — para apostar (betting) antes de construir |
| Base | [PRD v0.1](./prd-trilha-de-auditoria.md), reunião de 11/12/2026, prints do Log de auditoria do Jira |
| Demonstração | [Casos de uso e cenários](./casos-de-uso-trilha-de-auditoria.md) |

---

## 1. Problema

Hoje não existe um lugar único para saber **quem fez o quê, em qual objeto, onde e quando** no PAS. Cada solução
(CMS, Assistente, DocNix, Cockpit) registra — ou não — do seu jeito. O resultado:

- O suporte não consegue olhar o log antes de escalar para a engenharia.
- Diagnosticar um problema exige passar log por log, conta por conta.
- Clientes como os do DocNix exigem rastreabilidade por documento e não há como mostrá-la.

O protótipo anterior tentou resolver isso, mas a reunião de 11/12/2026 apontou quatro desvios: seletor de perfil
inútil, "alvo" no lugar de "objeto", falta de filtro por solução/componente e cards lado a lado difíceis de ler. A
referência acordada é o Log de auditoria do Jira: **"se a gente começar simples igual tá aí no Jira, já é um bom
caminho."**

**O protótipo precisa provar uma coisa:** que uma única tela, com escopo dado pelo papel e filtros por
solução/componente/objeto, responde às perguntas de auditoria das três personas administrativas — sem tela de
"Histórico" separada.

## 2. Appetite

**Small batch — 1 semana**, uma pessoa (com Claude), dados mock no front-end.

É um protótipo para validar fluxo e vocabulário com River e Fernando, não a funcionalidade em produção. Se algo não
couber em uma semana, corta-se escopo — não se estende o prazo.

## 3. Solução

### 3.1 Onde mora

- Nova rota **`/auditoria`**, dentro do `Layout` do Cockpit.
- Novo item **"Trilha de auditoria"** na `Sidebar`, numa seção própria "Auditoria", visível para `platform_admin`,
  `org_admin` e `account_admin`.
- Dados vindos de um serviço mock **`src/services/auditoria.ts`**, com um único ponto de troca
  (`USE_MOCK_AUDITORIA`) — mesmo padrão de `src/services/provisioning.ts`.

### 3.2 Breadboard

Lugares (**negrito**), affordances (•) e para onde cada uma leva (→).

```
**Trilha de auditoria** (/auditoria)
  • Tag de perfil ("Administrador da conta · Hospital Elfo")   — só leitura
  • Barra de filtros (chips)
      • Período ............................ → popover de período
      • Organização / Conta ................ → popover multisseleção (só no escopo do papel)
      • Solução / Componente ............... → popover multisseleção
      • Ação ............................... → popover multisseleção agrupada por solução
      • Tipo de objeto / Objeto ............ → popover multisseleção com busca
      • Ator ............................... → popover agrupado: Usuários · Soluções · Componentes
      • Aplicar ............................ → recarrega a lista
      • Limpar ............................. → volta ao padrão (últimos 7 dias)
  • Contador "n eventos" + Recarregar
  • Lista de eventos (linha = data · ator · ação · objeto · solução · conta)
      • clicar na linha .................... → **Painel de detalhe**
      • clicar no nome do objeto ........... → aplica filtro Objeto = esse (linha do tempo)
  • Paginação (30/60/90/120)
  • Exportar ............................... → **Modal de exportação**

**Painel de detalhe** (Sheet lateral, lista continua visível)
  • Aba Detalhes (resumo · ator · local)
  • Aba JSON + Copiar
  • Ver linha do tempo do objeto ........... → fecha o painel e filtra a lista por Objeto = esse
  • Fechar / Esc

**Modal de exportação**
  • texto: "só os eventos filtrados"
  • checkbox de aceite ..................... → habilita Exportar
  • Exportar ............................... → baixa CSV · fecha · toast
  • Cancelar
```

**A "linha do tempo do objeto" não é uma tela.** É a mesma lista com o filtro Objeto aplicado e um chip
removível — isso substitui o módulo Histórico (decisão D7 / Q2 do PRD).

### 3.3 Fat marker sketch

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ Trilha de auditoria                                [Admin da conta · Elfo] [Exportar] │
│ Eventos das soluções do PAS no seu escopo. Retenção: 180 dias (mock).          │
│                                                                               │
│ [Período: 7 dias ▾] [Solução ▾] [Componente ▾] [Ação ▾] [Objeto ▾] [Ator ▾] [+]│
│                                                         [Aplicar] [Limpar]    │
│ 128 eventos ⟳                                                                 │
│ ┌────────────┬───────────────┬──────────────────────────────┬────────┬──────┐ │
│ │ Data       │ Ator          │ Ação                          │ Solução│ Conta│ │
│ ├────────────┼───────────────┼──────────────────────────────┼────────┼──────┤ │
│ │ 11/12 15:54│ ◉ Bruno Vieira│ Documento **POP** aprovado    │ DocNix │ Elfo │ │──► ┌ Detalhes │ JSON ┐
│ │ 11/12 15:41│ ⚙ Integração  │ Artigo **Onboarding** editado │ CMS    │ Elfo │ │    │ Resumo           │
│ │ ...        │               │                               │        │      │ │    │ Ator             │
│ └────────────┴───────────────┴──────────────────────────────┴────────┴──────┘ │    │ Local (IP)       │
│ Resultados por página [30▾]                          [‹ Anterior] [Próximo ›]  │    │ [Ver linha do    │
└───────────────────────────────────────────────────────────────────────────────┘    │  tempo do objeto]│
                                                                                     └──────────────────┘
```

### 3.4 Escopo por papel

Aplicado **dentro do serviço mock**, simulando o back-end — a tela nunca filtra escopo sozinha (RNF01).

| Papel | Vê | Filtros de Organização/Conta |
|---|---|---|
| `platform_admin` | todos os eventos | ambos visíveis |
| `org_admin` | eventos das contas da sua organização | só Conta, limitada à organização |
| `account_admin` | eventos da sua conta | nenhum (escopo fixo, mostrado na tag) |

Usa os hooks já existentes (`useIsPlatformAdmin`, `useIsOrgAdmin`, `useIsAccountAdmin`, `useAdminOrgId`,
`useAdminAccountId`) e o `PersonaSwitcher` para demonstrar a troca de papel ao vivo.

### 3.5 Dados mock

~150 eventos distribuídos em 2 organizações, 3 contas e 4 soluções, cobrindo **domínio e autorização** (decisão
D8):

- **DocNix** — documento criado, editado, enviado para aprovação, aprovado, excluído (com instâncias nomeadas, ex.:
  "POP — Procedimento de suporte").
- **CMS** — artigo criado, publicado, editado; pasta movida.
- **Assistente** — assistente criado, workspace criado, fonte adicionada.
- **Cockpit** — usuário convidado, promovido a administrador da conta, grupo criado, permissão concedida.
- Atores dos três tipos: usuários, soluções (integrações) e componentes de sistema.

Datas relativas a "hoje", para o filtro padrão de 7 dias sempre mostrar resultado.

## 4. Rabbit holes

| Risco | Como fica fechado no protótipo |
|---|---|
| **"Objeto" com dois sentidos** (Q4): no Cockpit, Objeto = Instância de Componente; na trilha, River usou objeto = tipo e instância = item. | Filtros nomeados **"Tipo de objeto"** e **"Objeto"**. Objeto = o item específico. Fica sinalizado para validar o termo na apresentação. |
| **Filtro de período com os 4 modos do Jira.** | Só **"Últimos N"** e **"Entre"** (datas). "Mais de" e "Intervalo relativo" ficam para depois. |
| **Exportação por e-mail** (Q8). | CSV gerado e baixado no navegador, a partir da lista filtrada. Sem e-mail. |
| **Gravação real de eventos** (contrato, fila, Neon sem transação). | Fora. O protótipo só lê o mock. O contrato fica descrito no PRD (11.1). |
| **Paginação e busca no servidor.** | Paginação e filtros em memória sobre o mock. |
| **Datas e fuso.** | `formatarDataHora` + `FUSO_LOCAL` de `src/lib/datas.ts`; fuso declarado uma vez no cabeçalho. |
| **Descrição legível com objeto em destaque.** | Cada evento mock traz um template curto (`"Documento {objeto} aprovado"`); a tela só destaca o nome. Sem motor de i18n. |

## 5. No-gos

- Papel de **auditor** / consultor de suporte (Q1). `pas_architect` e `member` não veem a tela.
- Módulo **Histórico** e módulo **Políticas de auditoria** (Q3).
- Modo de consulta em texto (ALQL).
- Filtros por **IP**, **localização** e **origem** (Q6). IP aparece só no detalhe.
- Endpoints no `server/index.ts` / `api/index.ts` e tabela no banco.
- Alertas, notificações e retenção configurável.

## 6. Escopos de construção

Ordem sugerida. `~` = nice-to-have, sai primeiro se apertar.

1. **Modelo e mock** — tipo `EventoAuditoria`, `src/services/auditoria.ts` com escopo por papel e filtros.
2. **Tela e lista** — rota `/auditoria`, item na Sidebar, cabeçalho com tag de perfil, lista, contador, paginação,
   estados carregando/vazio.
3. **Filtros** — chips com popover, Aplicar/Limpar, valor exibido no chip.
4. **Painel de detalhe** — Sheet com abas Detalhes/JSON, copiar, "Ver linha do tempo do objeto".
5. **Exportação** — modal com aceite e download do CSV.
6. `~` **Mais filtros** — escolher quais chips aparecem.
7. `~` **Colunas configuráveis** — adicionar/remover colunas (RF15).

## 7. Pronto quando

- Trocando de persona no `PersonaSwitcher`, a mesma tela mostra só o escopo daquele papel.
- É possível achar "quem aprovou o documento POP na conta Hospital Elfo" em até 3 cliques.
- A linha do tempo de um objeto é alcançável a partir de qualquer evento dele.
- O CSV exportado tem exatamente os eventos da lista filtrada.
- Nenhum texto da tela usa "alvo"; vocabulário bate com o PRD.
