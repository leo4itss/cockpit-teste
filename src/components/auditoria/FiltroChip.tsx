import * as PopoverPrimitive from '@radix-ui/react-popover'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { OpcaoFiltro } from '@/services/auditoria'

/** Botão em formato de chip; mostra o valor escolhido quando o filtro está preenchido. */
export function ChipGatilho({
  rotulo, valor, ativo, aberto, ...props
}: { rotulo: string; valor?: string; ativo: boolean; aberto?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex items-center gap-1.5 h-8 px-3 rounded-md border text-sm transition-colors max-w-[280px]',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1',
        ativo
          ? 'border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100'
          : 'border-[#e5e7eb] bg-white text-[#030712] hover:bg-gray-50',
        aberto && !ativo && 'bg-gray-50',
      )}
    >
      <span className={cn('whitespace-nowrap', ativo && 'font-semibold')}>{rotulo}{valor ? ':' : ''}</span>
      {valor && <span className="truncate">{valor}</span>}
      <ChevronDown className={cn('w-3.5 h-3.5 shrink-0 transition-transform', aberto && 'rotate-180')} />
    </button>
  )
}

export function PainelPopover({
  gatilho, children, aberto, onAbertoChange, largura = 'w-[320px]',
}: {
  gatilho: ReactNode
  children: ReactNode
  aberto: boolean
  onAbertoChange: (v: boolean) => void
  largura?: string
}) {
  return (
    <PopoverPrimitive.Root open={aberto} onOpenChange={onAbertoChange}>
      <PopoverPrimitive.Trigger asChild>{gatilho}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side="bottom"
          align="start"
          sideOffset={6}
          className={cn(
            'bg-white border border-gray-200 rounded-lg shadow-[0_4px_6px_0_rgba(0,0,0,0.1),0_2px_4px_0_rgba(0,0,0,0.1)] z-50',
            largura,
          )}
        >
          {children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

function resumo(selecionados: string[], opcoes: OpcaoFiltro[]): string | undefined {
  if (selecionados.length === 0) return undefined
  const primeiro = opcoes.find(o => o.valor === selecionados[0])?.rotulo ?? selecionados[0]
  return selecionados.length === 1 ? primeiro : `${primeiro} +${selecionados.length - 1}`
}

/** Filtro de multisseleção com busca e grupos (Ação, Ator, Objeto…). */
export function FiltroMultiplo({
  rotulo, opcoes, selecionados, onChange, placeholderBusca = 'Pesquisar', vazio = 'Nenhuma opção encontrada.',
}: {
  rotulo: string
  opcoes: OpcaoFiltro[]
  selecionados: string[]
  onChange: (v: string[]) => void
  placeholderBusca?: string
  vazio?: string
}) {
  const [aberto, setAberto] = useState(false)
  const [busca, setBusca] = useState('')

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase()
    if (!q) return opcoes
    return opcoes.filter(o =>
      o.rotulo.toLowerCase().includes(q)
      || o.detalhe?.toLowerCase().includes(q)
      || o.grupo?.toLowerCase().includes(q))
  }, [busca, opcoes])

  const grupos = useMemo(() => {
    const m = new Map<string, OpcaoFiltro[]>()
    for (const o of filtradas) {
      const g = o.grupo ?? ''
      if (!m.has(g)) m.set(g, [])
      m.get(g)!.push(o)
    }
    return [...m.entries()]
  }, [filtradas])

  const alternar = (valor: string) =>
    onChange(selecionados.includes(valor) ? selecionados.filter(v => v !== valor) : [...selecionados, valor])

  return (
    <PainelPopover
      aberto={aberto}
      onAbertoChange={v => { setAberto(v); if (!v) setBusca('') }}
      gatilho={
        <ChipGatilho rotulo={rotulo} valor={resumo(selecionados, opcoes)} ativo={selecionados.length > 0} aberto={aberto} />
      }
    >
      <div className="p-2 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          <input
            autoFocus
            value={busca}
            onChange={e => setBusca(e.target.value)}
            placeholder={placeholderBusca}
            aria-label={`Pesquisar em ${rotulo}`}
            className="w-full h-8 pl-8 pr-7 text-sm border border-[#e5e7eb] rounded-md outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[300px] overflow-y-auto py-1" role="listbox" aria-multiselectable="true" aria-label={rotulo}>
        {grupos.length === 0 && <p className="px-3 py-6 text-sm text-center text-gray-500">{vazio}</p>}
        {grupos.map(([grupo, itens]) => (
          <div key={grupo || '_'}>
            {grupo && (
              <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">{grupo}</p>
            )}
            {itens.map(o => {
              const marcado = selecionados.includes(o.valor)
              return (
                <button
                  key={o.valor}
                  type="button"
                  role="option"
                  aria-selected={marcado}
                  onClick={() => alternar(o.valor)}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                >
                  <span className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center shrink-0',
                    marcado ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white',
                  )}>
                    {marcado && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-[#030712] truncate">{o.rotulo}</span>
                    {o.detalhe && <span className="block text-xs text-gray-500 truncate">{o.detalhe}</span>}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 text-xs text-gray-500">
        <span>{selecionados.length > 0 ? `${selecionados.length} de ${opcoes.length}` : `${opcoes.length} ${opcoes.length === 1 ? 'opção' : 'opções'}`}</span>
        {selecionados.length > 0 && (
          <button type="button" onClick={() => onChange([])} className="font-medium text-blue-600 hover:text-blue-700">
            Desmarcar todos
          </button>
        )}
      </div>
    </PainelPopover>
  )
}
