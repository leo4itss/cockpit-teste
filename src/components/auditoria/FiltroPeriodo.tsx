import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { PeriodoAuditoria, UnidadePeriodo } from '@/types'
import { FILTROS_PADRAO, validarPeriodo } from '@/services/auditoria'
import { ChipGatilho, PainelPopover } from './FiltroChip'

const UNIDADES: { valor: UnidadePeriodo; singular: string; plural: string }[] = [
  { valor: 'horas', singular: 'hora', plural: 'horas' },
  { valor: 'dias', singular: 'dia', plural: 'dias' },
  { valor: 'semanas', singular: 'semana', plural: 'semanas' },
  { valor: 'meses', singular: 'mês', plural: 'meses' },
]

const dataBr = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '…')

function descreverPeriodo(p: PeriodoAuditoria): string {
  if (p.modo === 'ultimos') {
    const u = UNIDADES.find(x => x.valor === p.unidade)!
    return `Últimos ${p.quantidade} ${p.quantidade === 1 ? u.singular : u.plural}`
  }
  return `${dataBr(p.de)} a ${dataBr(p.ate)}`
}

const ehPadrao = (p: PeriodoAuditoria) => JSON.stringify(p) === JSON.stringify(FILTROS_PADRAO.periodo)

/**
 * Filtro de período. Recorte do pitch: só "Últimos N" e "Entre";
 * "Mais de N" e "Intervalo relativo" do Jira ficaram de fora.
 */
export function FiltroPeriodo({ valor, onChange }: { valor: PeriodoAuditoria; onChange: (p: PeriodoAuditoria) => void }) {
  const [aberto, setAberto] = useState(false)
  const [rascunho, setRascunho] = useState<PeriodoAuditoria>(valor)

  const abrirOuFechar = (v: boolean) => {
    if (v) setRascunho(valor)
    setAberto(v)
  }

  const erro = validarPeriodo(rascunho)

  const confirmar = () => {
    if (erro) return
    onChange(rascunho)
    setAberto(false)
  }

  const modo = rascunho.modo
  const ultimos = rascunho.modo === 'ultimos' ? rascunho : { modo: 'ultimos' as const, quantidade: 7, unidade: 'dias' as const }
  const entre = rascunho.modo === 'entre' ? rascunho : { modo: 'entre' as const, de: '', ate: '' }

  return (
    <PainelPopover
      aberto={aberto}
      onAbertoChange={abrirOuFechar}
      largura="w-[300px]"
      gatilho={<ChipGatilho rotulo="Período" valor={descreverPeriodo(valor)} ativo={!ehPadrao(valor)} aberto={aberto} />}
    >
      <div className="p-3 flex flex-col gap-3" role="radiogroup" aria-label="Modo do período">
        <label className="flex items-center gap-2 text-sm text-[#030712] cursor-pointer">
          <input type="radio" name="periodo-modo" checked={modo === 'ultimos'} onChange={() => setRascunho(ultimos)} className="accent-blue-600" />
          Últimos
        </label>
        {modo === 'ultimos' && (
          <div className="flex gap-2 pl-6">
            <input
              type="number"
              min={1}
              value={Number.isFinite(ultimos.quantidade) ? ultimos.quantidade : ''}
              onChange={e => setRascunho({ ...ultimos, quantidade: parseInt(e.target.value, 10) })}
              aria-label="Quantidade"
              className="w-20 h-8 px-2 text-sm border border-[#e5e7eb] rounded-md outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <select
              value={ultimos.unidade}
              onChange={e => setRascunho({ ...ultimos, unidade: e.target.value as UnidadePeriodo })}
              aria-label="Unidade de tempo"
              className="flex-1 h-8 px-2 text-sm border border-[#e5e7eb] rounded-md outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            >
              {UNIDADES.map(u => <option key={u.valor} value={u.valor}>{u.plural}</option>)}
            </select>
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-[#030712] cursor-pointer">
          <input type="radio" name="periodo-modo" checked={modo === 'entre'} onChange={() => setRascunho(entre)} className="accent-blue-600" />
          Entre
        </label>
        {modo === 'entre' && (
          <div className="flex flex-col gap-2 pl-6">
            <input
              type="date"
              value={entre.de}
              onChange={e => setRascunho({ ...entre, de: e.target.value })}
              aria-label="Data inicial"
              className="h-8 px-2 text-sm border border-[#e5e7eb] rounded-md outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <input
              type="date"
              value={entre.ate}
              onChange={e => setRascunho({ ...entre, ate: e.target.value })}
              aria-label="Data final"
              className="h-8 px-2 text-sm border border-[#e5e7eb] rounded-md outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        )}

        {erro && <p className="text-xs text-red-600" role="alert">{erro}</p>}
      </div>

      <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100">
        <button
          type="button"
          onClick={() => setRascunho(FILTROS_PADRAO.periodo)}
          className="text-xs font-medium text-gray-600 hover:text-gray-900"
        >
          Restaurar padrão
        </button>
        <button
          type="button"
          onClick={confirmar}
          disabled={!!erro}
          className={cn(
            'h-7 px-3 rounded-md text-xs font-medium',
            erro ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700',
          )}
        >
          Confirmar
        </button>
      </div>
    </PainelPopover>
  )
}
