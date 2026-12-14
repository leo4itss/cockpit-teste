/**
 * Trilha de auditoria — contrato de front-end + mock.
 *
 * O registro real virá das aplicações do PAS (CMS, Assistente, DocNix, Cockpit),
 * que informam ao Cockpit os objetos observáveis e os eventos que registram
 * (PRD, seção 11.1). Enquanto isso não existe, este arquivo gera eventos mock
 * no navegador.
 *
 * Ponto único de troca: USE_MOCK_AUDITORIA. Quando o back-end existir, só as
 * funções exportadas abaixo mudam — a tela continua igual.
 *
 * Escopo por papel (RNF01): é aplicado AQUI, simulando o back-end. A tela nunca
 * filtra escopo sozinha.
 */

import type {
  EscopoAuditoria,
  EventoAuditoria,
  FiltrosAuditoria,
  PeriodoAuditoria,
  AtorAuditoria,
  UnidadePeriodo,
} from '@/types'
import { formatarDataHora } from '@/lib/datas'

export const USE_MOCK_AUDITORIA = true

/** Retenção declarada no cabeçalho da tela. Valor real: [A DEFINIR] (PRD, Q5). */
export const RETENCAO_DIAS = 180

export const FILTROS_PADRAO: FiltrosAuditoria = {
  periodo: { modo: 'ultimos', quantidade: 7, unidade: 'dias' },
  orgIds: [],
  accountIds: [],
  solucoes: [],
  componentes: [],
  acoes: [],
  tiposObjeto: [],
  objetoIds: [],
  atorIds: [],
}

// ── Catálogo mock ─────────────────────────────────────────────────
// IDs batem com as personas de src/authz/mock.ts, para o escopo por papel
// funcionar com o PersonaSwitcher.

interface ContaMock { id: string; nome: string; orgId: string; orgNome: string; usuarios: AtorAuditoria[] }

const u = (id: string, nome: string, email: string): AtorAuditoria => ({ tipo: 'usuario', id, nome, email })

const CONTAS: ContaMock[] = [
  {
    id: 'a1', nome: 'Apple', orgId: '1', orgNome: 'Apple',
    usuarios: [
      u('2', 'Ana Lima', 'ana.lima@grupoitss.com.br'),
      u('aud-rafael-costa', 'Rafael Costa', 'rafael.costa@apple.example'),
      u('aud-juliana-prado', 'Juliana Prado', 'juliana.prado@apple.example'),
    ],
  },
  {
    id: 'a2', nome: 'Santacruz', orgId: '2', orgNome: 'Santacruz',
    usuarios: [
      u('4', 'Carla Santos', 'carla.santos@grupoitss.com.br'),
      u('aud-pedro-nunes', 'Pedro Nunes', 'pedro.nunes@santacruz.example'),
    ],
  },
  {
    id: 'acc-comgas', nome: 'Comgas', orgId: 'org-docnix', orgNome: 'Docnix',
    usuarios: [
      u('usr-marcelo-c', 'Marcelo Ribeiro', 'marcelo.ribeiro@docnix.example'),
      u('aud-paula-moreira', 'Paula Moreira', 'paula.moreira@comgas.example'),
      u('aud-diego-santos', 'Diego Santos', 'diego.santos@comgas.example'),
    ],
  },
  {
    id: 'acc-elfa', nome: 'Hospital Elfa', orgId: 'org-docnix', orgNome: 'Docnix',
    usuarios: [
      u('usr-carlos-elfa', 'Carlos Mendes', 'carlos.mendes@hospitalelfa.com.br'),
      u('aud-ana-souza', 'Ana Souza', 'ana.souza@hospitalelfa.example'),
      u('aud-rafael-duarte', 'Rafael Duarte', 'rafael.duarte@hospitalelfa.example'),
    ],
  },
]

const ATORES_SISTEMA: AtorAuditoria[] = [
  { tipo: 'sistema', id: 'sys-provisionamento', nome: 'Provisionamento', descricao: 'Componente de sistema · Cockpit' },
  { tipo: 'sistema', id: 'sys-agendador-cms', nome: 'Agendador de publicação', descricao: 'Componente de sistema · CMS' },
]
const ATORES_SOLUCAO: AtorAuditoria[] = [
  { tipo: 'solucao', id: 'sol-integracao-docnix', nome: 'Integração DocNix', descricao: 'Solução · DocNix' },
  { tipo: 'solucao', id: 'sol-atlas-api', nome: 'API do Atlas', descricao: 'Solução · Atlas' },
]

/** Cada modelo é um tipo de evento que uma aplicação declara ao Cockpit. */
interface ModeloEvento {
  codigo: string
  rotulo: string
  frase: string
  tipoObjeto: string
  componente: string
  solucao?: string
  /** Que tipo de ator costuma disparar. */
  ator: 'usuario' | 'solucao' | 'sistema'
}

const MODELOS: ModeloEvento[] = [
  // DocNix — MaxDoc / DocAction
  { codigo: 'docnix_documento_criado', rotulo: 'Criou', frase: 'Documento {objeto} criado', tipoObjeto: 'Documento', componente: 'MaxDoc', solucao: 'DocNix', ator: 'usuario' },
  { codigo: 'docnix_documento_editado', rotulo: 'Editou', frase: 'Documento {objeto} editado', tipoObjeto: 'Documento', componente: 'MaxDoc', solucao: 'DocNix', ator: 'usuario' },
  { codigo: 'docnix_documento_enviado_aprovacao', rotulo: 'Enviou para aprovação', frase: 'Documento {objeto} enviado para aprovação', tipoObjeto: 'Documento', componente: 'DocAction', solucao: 'DocNix', ator: 'usuario' },
  { codigo: 'docnix_documento_aprovado', rotulo: 'Aprovou', frase: 'Documento {objeto} aprovado', tipoObjeto: 'Documento', componente: 'DocAction', solucao: 'DocNix', ator: 'usuario' },
  { codigo: 'docnix_documento_excluido', rotulo: 'Excluiu', frase: 'Documento {objeto} excluído', tipoObjeto: 'Documento', componente: 'MaxDoc', solucao: 'DocNix', ator: 'usuario' },
  { codigo: 'docnix_documento_sincronizado', rotulo: 'Sincronizou', frase: 'Documento {objeto} sincronizado com o sistema externo', tipoObjeto: 'Documento', componente: 'MaxDoc', solucao: 'DocNix', ator: 'solucao' },
  // Atlas — CMS
  { codigo: 'cms_artigo_criado', rotulo: 'Criou', frase: 'Artigo {objeto} criado', tipoObjeto: 'Artigo', componente: 'CMS', solucao: 'Atlas', ator: 'usuario' },
  { codigo: 'cms_artigo_editado', rotulo: 'Editou', frase: 'Artigo {objeto} editado', tipoObjeto: 'Artigo', componente: 'CMS', solucao: 'Atlas', ator: 'usuario' },
  { codigo: 'cms_artigo_publicado', rotulo: 'Publicou', frase: 'Artigo {objeto} publicado', tipoObjeto: 'Artigo', componente: 'CMS', solucao: 'Atlas', ator: 'sistema' },
  { codigo: 'cms_pasta_movida', rotulo: 'Moveu', frase: 'Pasta {objeto} movida', tipoObjeto: 'Pasta', componente: 'CMS', solucao: 'Atlas', ator: 'usuario' },
  // Atlas — Assistente
  { codigo: 'assistente_criado', rotulo: 'Criou', frase: 'Assistente {objeto} criado', tipoObjeto: 'Assistente', componente: 'Assistente', solucao: 'Atlas', ator: 'usuario' },
  { codigo: 'assistente_fonte_adicionada', rotulo: 'Adicionou fonte', frase: 'Fonte adicionada ao assistente {objeto}', tipoObjeto: 'Assistente', componente: 'Assistente', solucao: 'Atlas', ator: 'solucao' },
  { codigo: 'assistente_workspace_criado', rotulo: 'Criou', frase: 'Workspace {objeto} criado', tipoObjeto: 'Workspace', componente: 'Assistente', solucao: 'Atlas', ator: 'usuario' },
  // Cockpit — plataforma (sem solução)
  { codigo: 'cockpit_usuario_convidado', rotulo: 'Convidou', frase: 'Usuário {objeto} convidado para a conta', tipoObjeto: 'Usuário', componente: 'Cockpit', ator: 'usuario' },
  { codigo: 'cockpit_usuario_promovido', rotulo: 'Promoveu', frase: '{objeto} promovido a administrador da conta', tipoObjeto: 'Usuário', componente: 'Cockpit', ator: 'usuario' },
  { codigo: 'cockpit_grupo_criado', rotulo: 'Criou', frase: 'Grupo {objeto} criado', tipoObjeto: 'Grupo', componente: 'Cockpit', ator: 'usuario' },
  { codigo: 'cockpit_permissao_concedida', rotulo: 'Concedeu acesso', frase: 'Acesso concedido ao grupo {objeto}', tipoObjeto: 'Grupo', componente: 'Cockpit', ator: 'usuario' },
  { codigo: 'cockpit_conta_reprovisionada', rotulo: 'Reprovisionou', frase: 'Conta {objeto} reprovisionada', tipoObjeto: 'Conta', componente: 'Cockpit', ator: 'sistema' },
]

/** Objetos por tipo; o id é prefixado pela conta para cada conta ter os seus. */
const OBJETOS: Record<string, string[]> = {
  'Documento': ['POP — Procedimento de suporte', 'Manual de integração', 'Política de privacidade', 'Contrato de prestação 2026'],
  'Artigo': ['Onboarding de clientes', 'Guia de faturamento', 'FAQ do portal'],
  'Pasta': ['Base de conhecimento', 'Procedimentos internos'],
  'Assistente': ['Vanessa IA', 'Assistente de suporte'],
  'Workspace': ['Vendas', 'Atendimento'],
  'Grupo': ['Editores', 'Aprovadores', 'Analistas'],
}

const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// ── Gerador determinístico ────────────────────────────────────────
// Mesma semente → mesmos eventos a cada recarga; só as datas acompanham "agora".

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const HORA = 3_600_000
const DIA = 24 * HORA

const POP = { tipo: 'Documento', id: 'acc-elfa:documento:pop-procedimento-de-suporte', nome: 'POP — Procedimento de suporte' }

function gerarEventos(agora: number): EventoAuditoria[] {
  const pop = POP
  const rnd = mulberry32(20261211)
  const pick = <T,>(xs: T[]): T => xs[Math.floor(rnd() * xs.length)]
  const eventos: EventoAuditoria[] = []
  let seq = 0

  function criar(
    m: ModeloEvento,
    conta: ContaMock,
    ator: AtorAuditoria,
    objeto: { tipo: string; id: string; nome: string },
    msAtras: number,
    extra: Record<string, unknown> = {},
  ) {
    seq++
    const id = `evt-${String(seq).padStart(4, '0')}-${slug(m.codigo).slice(0, 12)}`
    const ocorridoEm = new Date(agora - msAtras).toISOString()
    const ip = ator.tipo === 'usuario' ? `10.16.${Math.floor(rnd() * 200) + 10}.${Math.floor(rnd() * 250) + 2}` : undefined
    const correlationId = `cor-${Math.floor(rnd() * 0xffffff).toString(16).padStart(6, '0')}`
    eventos.push({
      id,
      ocorridoEm,
      acao: { codigo: m.codigo, rotulo: m.rotulo },
      frase: m.frase,
      ator,
      objeto,
      orgId: conta.orgId,
      orgNome: conta.orgNome,
      accountId: conta.id,
      accountNome: conta.nome,
      solucao: m.solucao,
      componente: m.componente,
      ip,
      correlationId,
      payload: {
        versaoContrato: '0.1',
        acao: m.codigo,
        ocorridoEm,
        ator: { tipo: ator.tipo, id: ator.id, nome: ator.nome, ...(ator.email ? { email: ator.email } : {}) },
        objeto: { tipo: objeto.tipo, id: objeto.id, nome: objeto.nome },
        escopo: { orgId: conta.orgId, accountId: conta.id },
        origem: { solucao: m.solucao ?? null, componente: m.componente, ip: ip ?? null },
        correlationId,
        ...extra,
      },
    })
  }

  function objetoPara(m: ModeloEvento, conta: ContaMock) {
    if (m.tipoObjeto === 'Usuário') {
      const alvo = pick(conta.usuarios)
      return { tipo: 'Usuário', id: alvo.id, nome: alvo.nome }
    }
    if (m.tipoObjeto === 'Conta') return { tipo: 'Conta', id: conta.id, nome: conta.nome }
    // O POP do Hospital Elfa tem linha do tempo roteirizada; eventos aleatórios
    // nele quebrariam a sequência (aprovado antes de criado, excluído duas vezes).
    const nomes = OBJETOS[m.tipoObjeto].filter(n => !(conta.id === 'acc-elfa' && n === pop.nome))
    const nome = pick(nomes)
    return { tipo: m.tipoObjeto, id: `${conta.id}:${slug(m.tipoObjeto)}:${slug(nome)}`, nome }
  }

  // 1. Linha do tempo roteirizada do documento POP no Hospital Elfa —
  //    o caso de uso citado na reunião ("o que aconteceu com o documento X").
  const elfa = CONTAS.find(c => c.id === 'acc-elfa')!
  const [carlos, anaSouza, rafael] = elfa.usuarios
  const modelo = (codigo: string) => MODELOS.find(m => m.codigo === codigo)!
  criar(modelo('docnix_documento_criado'), elfa, anaSouza, pop, 6 * DIA + 3 * HORA, { versaoDocumento: 1 })
  criar(modelo('docnix_documento_editado'), elfa, rafael, pop, 5 * DIA + 7 * HORA, { versaoDocumento: 2, camposAlterados: ['título', 'seção 3'] })
  criar(modelo('docnix_documento_editado'), elfa, anaSouza, pop, 4 * DIA + 2 * HORA, { versaoDocumento: 3, camposAlterados: ['anexo'] })
  criar(modelo('docnix_documento_enviado_aprovacao'), elfa, anaSouza, pop, 3 * DIA + 5 * HORA, { fluxo: 'Aprovação de procedimentos' })
  criar(modelo('docnix_documento_aprovado'), elfa, carlos, pop, 2 * DIA + 1 * HORA, { fluxo: 'Aprovação de procedimentos', parecer: 'Aprovado sem ressalvas' })
  criar(modelo('docnix_documento_sincronizado'), elfa, ATORES_SOLUCAO[0], pop, 2 * DIA, { destino: 'Repositório corporativo' })
  criar(modelo('cockpit_usuario_promovido'), elfa, carlos, { tipo: 'Usuário', id: anaSouza.id, nome: anaSouza.nome }, 1 * DIA + 4 * HORA, {
    antes: { papel: 'member' }, depois: { papel: 'account_admin' },
  })

  // 2. Volume de fundo: ~170 eventos nos últimos 40 dias, todas as contas.
  for (let i = 0; i < 170; i++) {
    const conta = pick(CONTAS)
    // DocNix só nas contas da org Docnix; Atlas nas demais e na Comgas.
    const candidatos = MODELOS.filter(m =>
      m.solucao === 'DocNix' ? conta.orgId === 'org-docnix'
        : m.solucao === 'Atlas' ? conta.id !== 'acc-elfa'
          : true)
    const m = pick(candidatos)
    let ator = m.ator === 'usuario' ? pick(conta.usuarios)
      : m.ator === 'sistema' ? (m.componente === 'CMS' ? ATORES_SISTEMA[1] : ATORES_SISTEMA[0])
        : (m.solucao === 'DocNix' ? ATORES_SOLUCAO[0] : ATORES_SOLUCAO[1])
    // Gestão de acessos no Cockpit é ação de administrador: o primeiro usuário
    // de cada conta é a persona admin (Ana Lima, Carla, Marcelo, Carlos).
    if (m.componente === 'Cockpit' && ator.tipo === 'usuario') ator = conta.usuarios[0]
    // Mais densidade nos dias recentes: o filtro padrão de 7 dias sempre tem resultado.
    const msAtras = Math.floor(Math.pow(rnd(), 1.6) * 40 * DIA) + 10 * 60_000
    let objeto = objetoPara(m, conta)
    // Ninguém convida nem promove a si mesmo.
    if (objeto.tipo === 'Usuário' && objeto.id === ator.id) {
      const outro = conta.usuarios[1]
      objeto = { tipo: 'Usuário', id: outro.id, nome: outro.nome }
    }
    criar(m, conta, ator, objeto, msAtras)
  }

  return eventos.sort((a, b) => b.ocorridoEm.localeCompare(a.ocorridoEm))
}

let cache: EventoAuditoria[] | null = null
function todosEventos(): EventoAuditoria[] {
  if (!cache) cache = gerarEventos(Date.now())
  return cache
}

// ── Escopo e filtros ──────────────────────────────────────────────

function noEscopo(e: EventoAuditoria, escopo: EscopoAuditoria): boolean {
  if (escopo.tipo === 'plataforma') return true
  if (escopo.tipo === 'organizacao') return e.orgId === escopo.orgId
  return e.accountId === escopo.accountId
}

const UNIDADE_MS: Record<UnidadePeriodo, number> = {
  horas: HORA, dias: DIA, semanas: 7 * DIA, meses: 30 * DIA,
}

/** Intervalo [de, ate] em ms. `ate` inclui o dia inteiro quando vem de um input de data. */
export function intervaloDoPeriodo(p: PeriodoAuditoria, agora = Date.now()): [number, number] {
  if (p.modo === 'ultimos') return [agora - p.quantidade * UNIDADE_MS[p.unidade], agora]
  const de = p.de ? new Date(`${p.de}T00:00:00`).getTime() : 0
  const ate = p.ate ? new Date(`${p.ate}T23:59:59.999`).getTime() : agora
  return [de, ate]
}

/** null = válido; string = mensagem para a tela. */
export function validarPeriodo(p: PeriodoAuditoria): string | null {
  if (p.modo === 'ultimos') {
    if (!Number.isFinite(p.quantidade) || p.quantidade < 1) return 'Informe um número maior que zero.'
    if (p.quantidade * UNIDADE_MS[p.unidade] > RETENCAO_DIAS * DIA) {
      return `Os eventos ficam disponíveis por ${RETENCAO_DIAS} dias. Escolha um período mais curto.`
    }
    return null
  }
  if (!p.de || !p.ate) return 'Informe as duas datas.'
  const [de, ate] = intervaloDoPeriodo(p)
  if (de > ate) return 'A data inicial precisa ser anterior à data final.'
  return null
}

function aplicarFiltros(eventos: EventoAuditoria[], f: FiltrosAuditoria): EventoAuditoria[] {
  const [de, ate] = intervaloDoPeriodo(f.periodo)
  const em = (lista: string[], v: string | undefined) => lista.length === 0 || (v !== undefined && lista.includes(v))
  return eventos.filter(e => {
    const t = new Date(e.ocorridoEm).getTime()
    return t >= de && t <= ate
      && em(f.orgIds, e.orgId)
      && em(f.accountIds, e.accountId)
      && em(f.solucoes, e.solucao ?? SEM_SOLUCAO)
      && em(f.componentes, e.componente)
      && em(f.acoes, e.acao.codigo)
      && em(f.tiposObjeto, e.objeto.tipo)
      && em(f.objetoIds, e.objeto.id)
      && em(f.atorIds, e.ator.id)
  })
}

/** Rótulo usado no filtro de Solução para eventos de plataforma. */
export const SEM_SOLUCAO = 'Plataforma'

// ── API pública (o que muda quando houver back-end) ───────────────

const latencia = () => new Promise(r => setTimeout(r, 250 + Math.random() * 250))

function exigirMock() {
  if (!USE_MOCK_AUDITORIA) throw new Error('Trilha de auditoria ainda não integrada ao back-end.')
}

export type Ordem = 'desc' | 'asc'

export interface PaginaAuditoria {
  itens: EventoAuditoria[]
  total: number
}

export async function listarEventos(
  escopo: EscopoAuditoria,
  filtros: FiltrosAuditoria,
  opts: { pagina: number; porPagina: number; ordem: Ordem },
): Promise<PaginaAuditoria> {
  exigirMock()
  await latencia()
  const todos = aplicarFiltros(todosEventos().filter(e => noEscopo(e, escopo)), filtros)
  const ordenados = opts.ordem === 'asc' ? [...todos].reverse() : todos
  const inicio = (opts.pagina - 1) * opts.porPagina
  return { itens: ordenados.slice(inicio, inicio + opts.porPagina), total: todos.length }
}

/** Todos os eventos do filtro, sem paginação — para a exportação. */
export async function listarTodosEventos(
  escopo: EscopoAuditoria,
  filtros: FiltrosAuditoria,
  ordem: Ordem,
): Promise<EventoAuditoria[]> {
  exigirMock()
  await latencia()
  const todos = aplicarFiltros(todosEventos().filter(e => noEscopo(e, escopo)), filtros)
  return ordem === 'asc' ? [...todos].reverse() : todos
}

export interface OpcaoFiltro { valor: string; rotulo: string; grupo?: string; detalhe?: string }

export interface OpcoesFiltro {
  organizacoes: OpcaoFiltro[]
  contas: OpcaoFiltro[]
  solucoes: OpcaoFiltro[]
  componentes: OpcaoFiltro[]
  acoes: OpcaoFiltro[]
  tiposObjeto: OpcaoFiltro[]
  objetos: OpcaoFiltro[]
  atores: OpcaoFiltro[]
}

/**
 * Rótulo da ação no filtro, sem o nome do objeto: "Documento {objeto} aprovado"
 * vira "Documento aprovado"; "{objeto} promovido…" vira "Usuário promovido…".
 */
function rotuloDaAcao(e: EventoAuditoria): string {
  const semObjeto = e.frase.replace('{objeto}', '').replace(/\s+/g, ' ').trim()
  return e.frase.startsWith('{objeto}') ? `${e.objeto.tipo} ${semObjeto}` : semObjeto
}

const GRUPO_ATOR: Record<string, string> = { usuario: 'Usuários', solucao: 'Soluções', sistema: 'Componentes de sistema' }

/** Valores possíveis de cada filtro, já restritos ao escopo do papel. */
export async function carregarOpcoesFiltro(escopo: EscopoAuditoria): Promise<OpcoesFiltro> {
  exigirMock()
  const eventos = todosEventos().filter(e => noEscopo(e, escopo))
  const unicos = (pares: OpcaoFiltro[]) => {
    const m = new Map<string, OpcaoFiltro>()
    for (const p of pares) if (!m.has(p.valor)) m.set(p.valor, p)
    return [...m.values()].sort((a, b) =>
      (a.grupo ?? '').localeCompare(b.grupo ?? '') || a.rotulo.localeCompare(b.rotulo))
  }
  return {
    organizacoes: unicos(eventos.map(e => ({ valor: e.orgId, rotulo: e.orgNome }))),
    contas: unicos(eventos.map(e => ({ valor: e.accountId, rotulo: e.accountNome, detalhe: e.orgNome }))),
    solucoes: unicos(eventos.map(e => ({ valor: e.solucao ?? SEM_SOLUCAO, rotulo: e.solucao ?? SEM_SOLUCAO }))),
    componentes: unicos(eventos.map(e => ({ valor: e.componente, rotulo: e.componente, grupo: e.solucao ?? SEM_SOLUCAO }))),
    acoes: unicos(eventos.map(e => ({
      valor: e.acao.codigo,
      rotulo: rotuloDaAcao(e),
      grupo: e.componente,
    }))),
    tiposObjeto: unicos(eventos.map(e => ({ valor: e.objeto.tipo, rotulo: e.objeto.tipo }))),
    objetos: unicos(eventos.map(e => ({ valor: e.objeto.id, rotulo: e.objeto.nome, grupo: e.objeto.tipo, detalhe: e.accountNome }))),
    atores: unicos(eventos.map(e => ({
      valor: e.ator.id, rotulo: e.ator.nome, grupo: GRUPO_ATOR[e.ator.tipo], detalhe: e.ator.email ?? e.ator.descricao,
    }))),
  }
}

// ── Exportação ────────────────────────────────────────────────────

const csvCampo = (v: unknown) => {
  const s = v === undefined || v === null ? '' : String(v)
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** CSV separado por ponto e vírgula (abre direto no Excel em pt-BR), com BOM UTF-8. */
export function gerarCsv(eventos: EventoAuditoria[]): string {
  const cab = ['Data e hora', 'Ação', 'Código da ação', 'Descrição', 'Tipo de ator', 'Ator', 'E-mail do ator',
    'Tipo de objeto', 'Objeto', 'ID do objeto', 'Organização', 'Conta', 'Solução', 'Componente', 'IP', 'ID do evento']
  const linhas = eventos.map(e => [
    formatarDataHora(e.ocorridoEm), e.acao.rotulo, e.acao.codigo, e.frase.replace('{objeto}', e.objeto.nome),
    ROTULO_TIPO_ATOR[e.ator.tipo], e.ator.nome, e.ator.email, e.objeto.tipo, e.objeto.nome, e.objeto.id,
    e.orgNome, e.accountNome, e.solucao ?? SEM_SOLUCAO, e.componente, e.ip, e.id,
  ].map(csvCampo).join(';'))
  return '﻿' + [cab.join(';'), ...linhas].join('\r\n')
}

/** Singular, para o detalhe de um evento. */
export const ROTULO_TIPO_ATOR: Record<string, string> = { usuario: 'Usuário', solucao: 'Solução', sistema: 'Componente de sistema' }
