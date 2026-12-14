/**
 * Trilha de auditoria — protótipo.
 * Ver docs/pitch-trilha-de-auditoria.md (recorte) e docs/prd-trilha-de-auditoria.md.
 *
 * O escopo vem do papel (useEscopoAuditoria) e é aplicado no serviço, não aqui.
 * "Linha do tempo do objeto" não é outra tela: é esta lista filtrada por um
 * objeto, em ordem cronológica.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, FileSearch, History, RotateCw, ShieldOff, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatarDataHora, FUSO_LOCAL } from '@/lib/datas'
import { useEscopoAuditoria } from '@/authz'
import { Button } from '@/components/ui/Button'
import { useToast, ToastContainer } from '@/components/ui/Toast'
import type { EventoAuditoria, FiltrosAuditoria, ObjetoAuditado } from '@/types'
import {
  FILTROS_PADRAO, RETENCAO_DIAS, SEM_SOLUCAO, carregarOpcoesFiltro, gerarCsv, listarEventos, listarTodosEventos,
  type OpcoesFiltro, type Ordem, type PaginaAuditoria,
} from '@/services/auditoria'
import { FiltroMultiplo } from '@/components/auditoria/FiltroChip'
import { FiltroPeriodo } from '@/components/auditoria/FiltroPeriodo'
import { EventoDetalhePainel } from '@/components/auditoria/EventoDetalhePainel'
import { ExportarAuditoriaModal } from '@/components/auditoria/ExportarAuditoriaModal'
import { AvatarAtor, FraseEvento } from '@/components/auditoria/partes'

const POR_PAGINA = [30, 60, 90, 120] as const
const iguais = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const plural = (n: number, um: string, varios: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`

const OPCOES_VAZIAS: OpcoesFiltro = {
  organizacoes: [], contas: [], solucoes: [], componentes: [], acoes: [], tiposObjeto: [], objetos: [], atores: [],
}

export function AuditoriaPage() {
  const escopo = useEscopoAuditoria()
  const escopoChave = JSON.stringify(escopo)
  const { toasts, toast, dismiss } = useToast()

  const [opcoes, setOpcoes] = useState<OpcoesFiltro>(OPCOES_VAZIAS)
  const [rascunho, setRascunho] = useState<FiltrosAuditoria>(FILTROS_PADRAO)
  const [aplicados, setAplicados] = useState<FiltrosAuditoria>(FILTROS_PADRAO)
  const [pagina, setPagina] = useState(1)
  const [porPagina, setPorPagina] = useState<number>(30)
  const [ordem, setOrdem] = useState<Ordem>('desc')
  const [dados, setDados] = useState<PaginaAuditoria | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [falha, setFalha] = useState(false)
  const [recarga, setRecarga] = useState(0)
  const [selecionado, setSelecionado] = useState<EventoAuditoria | null>(null)
  const [linhaDoTempo, setLinhaDoTempo] = useState<ObjetoAuditado | null>(null)
  const [exportarAberto, setExportarAberto] = useState(false)
  const requisicao = useRef(0)

  // Troca de persona = outro escopo: volta tudo ao padrão.
  useEffect(() => {
    setRascunho(FILTROS_PADRAO)
    setAplicados(FILTROS_PADRAO)
    setPagina(1)
    setOrdem('desc')
    setSelecionado(null)
    setLinhaDoTempo(null)
    if (escopo) carregarOpcoesFiltro(escopo).then(setOpcoes)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [escopoChave])

  useEffect(() => {
    if (!escopo) return
    const id = ++requisicao.current
    setCarregando(true)
    setFalha(false)
    listarEventos(escopo, aplicados, { pagina, porPagina, ordem })
      .then(r => { if (id === requisicao.current) setDados(r) })
      .catch(() => { if (id === requisicao.current) setFalha(true) })
      .finally(() => { if (id === requisicao.current) setCarregando(false) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [escopoChave, aplicados, pagina, porPagina, ordem, recarga])

  const pendente = !iguais(rascunho, aplicados)
  const temFiltro = !iguais(aplicados, FILTROS_PADRAO)
  const emLinhaDoTempo = !!linhaDoTempo && iguais(aplicados.objetoIds, [linhaDoTempo.id])

  const set = <K extends keyof FiltrosAuditoria>(k: K) => (v: FiltrosAuditoria[K]) => setRascunho(r => ({ ...r, [k]: v }))

  const aplicar = () => { setAplicados(rascunho); setPagina(1); setSelecionado(null) }
  const limpar = () => {
    setRascunho(FILTROS_PADRAO); setAplicados(FILTROS_PADRAO)
    setPagina(1); setOrdem('desc'); setSelecionado(null); setLinhaDoTempo(null)
  }

  const verLinhaDoTempo = useCallback((e: EventoAuditoria) => {
    const f: FiltrosAuditoria = {
      ...FILTROS_PADRAO,
      periodo: { modo: 'ultimos', quantidade: 6, unidade: 'meses' },
      objetoIds: [e.objeto.id],
    }
    setRascunho(f); setAplicados(f)
    setPagina(1); setOrdem('asc'); setSelecionado(null); setLinhaDoTempo(e.objeto)
  }, [])

  const fecharDetalhe = useCallback(() => setSelecionado(null), [])

  const exportar = async () => {
    if (!escopo) return
    const eventos = await listarTodosEventos(escopo, aplicados, ordem)
    const blob = new Blob([gerarCsv(eventos)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const d = new Date()
    const p2 = (n: number) => String(n).padStart(2, '0')
    const carimbo = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}`
    a.href = url
    a.download = `trilha-de-auditoria-${carimbo}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast(`Exportação concluída\n${plural(eventos.length, 'evento exportado', 'eventos exportados')}.`)
  }

  const nomeEscopo = useMemo(() => {
    if (!escopo) return ''
    if (escopo.tipo === 'plataforma') return 'Administrador da plataforma · Todas as organizações'
    if (escopo.tipo === 'organizacao') {
      const org = opcoes.organizacoes.find(o => o.valor === escopo.orgId)?.rotulo ?? escopo.orgId
      return `Administrador da organização · ${org}`
    }
    const conta = opcoes.contas.find(o => o.valor === escopo.accountId)?.rotulo ?? escopo.accountId
    return `Administrador da conta · ${conta}`
  }, [escopo, opcoes])

  if (!escopo) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <ShieldOff className="w-10 h-10 text-gray-300" />
        <p className="text-base font-medium text-gray-700">Você não tem permissão para ver a trilha de auditoria.</p>
        <p className="text-sm text-gray-500">A trilha é visível para administradores da plataforma, da organização e da conta.</p>
      </div>
    )
  }

  const mostrarConta = escopo.tipo !== 'conta'
  const total = dados?.total ?? 0
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina))
  const inicio = total === 0 ? 0 : (pagina - 1) * porPagina + 1
  const fim = Math.min(pagina * porPagina, total)

  return (
    <div className="flex flex-1 min-h-0">
      <div className="flex-1 min-w-0 overflow-y-auto">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between px-8 py-4 gap-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-500 border border-gray-200">
                {nomeEscopo}
              </span>
            </div>
            <h1 className="text-2xl font-bold leading-8 text-[#030712]">Trilha de auditoria</h1>
            <p className="text-sm text-[#6b7280] mt-1 max-w-[860px]">
              Quem fez o quê, em qual objeto, onde e quando — nas soluções e componentes do PAS dentro do seu escopo.
              Os eventos ficam disponíveis por {RETENCAO_DIAS} dias. Horários em {FUSO_LOCAL}.
            </p>
          </div>
          <Button variant="outline" className="shrink-0 mt-1" onClick={() => setExportarAberto(true)} disabled={carregando || total === 0}>
            <Download className="w-4 h-4" /> Exportar
          </Button>
        </div>

        {/* Filtros */}
        <div className="px-8 flex flex-wrap items-center gap-2">
          <FiltroPeriodo valor={rascunho.periodo} onChange={set('periodo')} />
          {escopo.tipo === 'plataforma' && (
            <FiltroMultiplo rotulo="Organização" opcoes={opcoes.organizacoes} selecionados={rascunho.orgIds} onChange={set('orgIds')} />
          )}
          {mostrarConta && (
            <FiltroMultiplo rotulo="Conta" opcoes={opcoes.contas} selecionados={rascunho.accountIds} onChange={set('accountIds')} />
          )}
          <FiltroMultiplo rotulo="Solução" opcoes={opcoes.solucoes} selecionados={rascunho.solucoes} onChange={set('solucoes')} />
          <FiltroMultiplo rotulo="Componente" opcoes={opcoes.componentes} selecionados={rascunho.componentes} onChange={set('componentes')} />
          <FiltroMultiplo rotulo="Ação" opcoes={opcoes.acoes} selecionados={rascunho.acoes} onChange={set('acoes')} />
          <FiltroMultiplo rotulo="Tipo de objeto" opcoes={opcoes.tiposObjeto} selecionados={rascunho.tiposObjeto} onChange={set('tiposObjeto')} />
          <FiltroMultiplo
            rotulo="Objeto"
            opcoes={opcoes.objetos.filter(o => rascunho.tiposObjeto.length === 0 || rascunho.tiposObjeto.includes(o.grupo ?? ''))}
            selecionados={rascunho.objetoIds}
            onChange={set('objetoIds')}
            placeholderBusca="Buscar objeto pelo nome"
          />
          <FiltroMultiplo rotulo="Ator" opcoes={opcoes.atores} selecionados={rascunho.atorIds} onChange={set('atorIds')} placeholderBusca="Buscar por nome ou e-mail" />
          <Button size="sm" className="h-8 px-3 text-sm" onClick={aplicar} disabled={!pendente}>Aplicar</Button>
          <Button size="sm" variant="ghost" className="h-8 px-3 text-sm" onClick={limpar} disabled={!temFiltro && !pendente}>Limpar</Button>
        </div>

        {/* Linha do tempo do objeto */}
        {emLinhaDoTempo && linhaDoTempo && (
          <div className="mx-8 mt-4 flex items-center gap-3 px-4 py-3 rounded-lg border border-blue-100 bg-blue-50">
            <History className="w-4 h-4 text-blue-700 shrink-0" />
            <p className="text-sm text-blue-900 flex-1">
              Linha do tempo de <strong>{linhaDoTempo.tipo.toLowerCase()} {linhaDoTempo.nome}</strong>, do evento mais antigo ao mais recente.
            </p>
            <button type="button" onClick={limpar} className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-900">
              <X className="w-3.5 h-3.5" /> Sair da linha do tempo
            </button>
          </div>
        )}

        {/* Contador */}
        <div className="px-8 mt-4 mb-2 flex items-center gap-2 text-sm text-gray-500">
          <span aria-live="polite">{carregando ? 'Carregando…' : plural(total, 'evento', 'eventos')}</span>
          <button
            type="button"
            onClick={() => setRecarga(n => n + 1)}
            aria-label="Recarregar eventos"
            className="p-1 rounded hover:bg-gray-100 text-gray-500"
          >
            <RotateCw className={cn('w-3.5 h-3.5', carregando && 'animate-spin')} />
          </button>
          {pendente && <span className="text-xs text-amber-700">Há filtros alterados — clique em Aplicar.</span>}
        </div>

        {/* Lista */}
        <div className="px-8 pb-8">
          <div className="border border-[#e5e7eb] rounded-2xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#e5e7eb] bg-white">
                  <th className="text-left px-4 h-10 font-medium text-[#030712]/40 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => { setOrdem(o => (o === 'desc' ? 'asc' : 'desc')); setPagina(1) }}
                      className="inline-flex items-center gap-1 hover:text-[#030712]"
                      aria-label={ordem === 'desc' ? 'Ordenado do mais recente; mudar para o mais antigo' : 'Ordenado do mais antigo; mudar para o mais recente'}
                    >
                      Data e hora {ordem === 'desc' ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />}
                    </button>
                  </th>
                  <th className="text-left px-4 h-10 font-medium text-[#030712]/40">Ator</th>
                  <th className="text-left px-4 h-10 font-medium text-[#030712]/40">Atividade</th>
                  <th className="text-left px-4 h-10 font-medium text-[#030712]/40 whitespace-nowrap">Solução · Componente</th>
                  {mostrarConta && <th className="text-left px-4 h-10 font-medium text-[#030712]/40">Conta</th>}
                </tr>
              </thead>
              <tbody>
                {carregando && !dados && Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {Array.from({ length: mostrarConta ? 5 : 4 }).map((__, j) => (
                      <td key={j} className="px-4 py-4"><div className="h-3.5 rounded bg-gray-100 animate-pulse" /></td>
                    ))}
                  </tr>
                ))}

                {!carregando && falha && (
                  <tr><td colSpan={5} className="py-16">
                    <div className="flex flex-col items-center gap-3">
                      <AlertCircle className="w-8 h-8 text-red-300" />
                      <p className="text-sm text-gray-700">Falha ao carregar os eventos. Tente novamente em instantes.</p>
                      <Button variant="outline" size="sm" onClick={() => setRecarga(n => n + 1)}>Tentar novamente</Button>
                    </div>
                  </td></tr>
                )}

                {!falha && dados && dados.itens.length === 0 && !carregando && (
                  <tr><td colSpan={5} className="py-16">
                    <div className="flex flex-col items-center gap-3">
                      <FileSearch className="w-10 h-10 text-gray-300" />
                      {temFiltro ? (
                        <>
                          <p className="text-base font-medium text-gray-700">Nenhum evento encontrado para esses filtros.</p>
                          <Button variant="outline" size="sm" onClick={limpar}>Limpar filtros</Button>
                        </>
                      ) : (
                        <>
                          <p className="text-base font-medium text-gray-700">Ainda não há eventos registrados.</p>
                          <p className="text-sm text-gray-500">Quando houver atividade no seu escopo, ela aparecerá aqui.</p>
                        </>
                      )}
                    </div>
                  </td></tr>
                )}

                {!falha && dados?.itens.map(e => {
                  const ativo = selecionado?.id === e.id
                  return (
                    <tr
                      key={e.id}
                      tabIndex={0}
                      aria-selected={ativo}
                      onClick={() => setSelecionado(e)}
                      onKeyDown={k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); setSelecionado(e) } }}
                      className={cn(
                        'border-b border-gray-50 last:border-b-0 cursor-pointer transition-colors align-top',
                        'focus:outline-none focus-visible:bg-blue-50/60',
                        ativo ? 'bg-blue-50' : 'hover:bg-gray-50/80',
                        carregando && 'opacity-40 pointer-events-none',
                      )}
                    >
                      <td className="px-4 py-3 whitespace-nowrap text-[#030712]">
                        {formatarDataHora(e.ocorridoEm)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5 min-w-[180px]" title={e.ator.nome}>
                          <AvatarAtor ator={e.ator} />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#030712] truncate">{e.ator.nome}</p>
                            <p className="text-xs text-gray-500 truncate">{e.ator.email ?? e.ator.descricao}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#030712] min-w-[260px]">
                        <FraseEvento evento={e} onObjeto={() => verLinhaDoTempo(e)} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="text-sm text-[#030712]">{e.solucao ?? SEM_SOLUCAO}</p>
                        <p className="text-xs text-gray-500">{e.componente}</p>
                      </td>
                      {mostrarConta && (
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="text-sm text-[#030712]">{e.accountNome}</p>
                          {escopo.tipo === 'plataforma' && <p className="text-xs text-gray-500">{e.orgNome}</p>}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Paginação */}
          {total > 0 && (
            <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
              <label className="flex items-center gap-2">
                Resultados por página
                <select
                  value={porPagina}
                  onChange={e => { setPorPagina(Number(e.target.value)); setPagina(1) }}
                  className="h-8 px-2 border border-[#e5e7eb] rounded-md bg-white text-[#030712]"
                >
                  {POR_PAGINA.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <div className="flex items-center gap-3">
                <span>{inicio}–{fim} de {total.toLocaleString('pt-BR')}</span>
                <Button variant="outline" size="sm" onClick={() => setPagina(p => p - 1)} disabled={pagina <= 1 || carregando}>
                  <ChevronLeft className="w-4 h-4" /> Anterior
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPagina(p => p + 1)} disabled={pagina >= totalPaginas || carregando}>
                  Próximo <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <EventoDetalhePainel
        key={selecionado?.id ?? 'nenhum'}
        evento={selecionado}
        onFechar={fecharDetalhe}
        onVerLinhaDoTempo={verLinhaDoTempo}
        mostrarConta={mostrarConta}
      />

      <ExportarAuditoriaModal
        open={exportarAberto}
        total={total}
        onClose={() => setExportarAberto(false)}
        onExportar={exportar}
      />
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}
