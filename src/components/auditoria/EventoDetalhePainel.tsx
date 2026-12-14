import { useEffect, useRef, useState } from 'react'
import { Check, Copy, History, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatarDataHora, FUSO_LOCAL } from '@/lib/datas'
import type { EventoAuditoria } from '@/types'
import { ROTULO_TIPO_ATOR, SEM_SOLUCAO } from '@/services/auditoria'
import { FraseEvento, AvatarAtor } from './partes'

type Aba = 'detalhes' | 'json'

function Linha({ rotulo, children, mono }: { rotulo: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 py-1.5">
      <dt className="text-sm text-gray-500">{rotulo}</dt>
      <dd className={cn('text-sm text-[#030712] min-w-0 break-words', mono && 'font-mono text-xs bg-gray-50 px-1.5 py-0.5 rounded w-fit')}>
        {children}
      </dd>
    </div>
  )
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="py-3 border-b border-gray-100 last:border-b-0">
      <h3 className="text-sm font-semibold text-[#030712] mb-1">{titulo}</h3>
      <dl>{children}</dl>
    </section>
  )
}

/**
 * Painel lateral de detalhe (Inspect view do Jira). Não modal: a lista
 * continua visível e clicável ao lado.
 */
export function EventoDetalhePainel({
  evento, onFechar, onVerLinhaDoTempo, mostrarConta,
}: {
  evento: EventoAuditoria | null
  onFechar: () => void
  onVerLinhaDoTempo: (e: EventoAuditoria) => void
  mostrarConta: boolean
}) {
  const [aba, setAba] = useState<Aba>('detalhes')
  const [copiado, setCopiado] = useState(false)
  const fecharRef = useRef<HTMLButtonElement>(null)

  // O pai monta o painel com key = id do evento: trocar de evento reinicia aba e foco.
  useEffect(() => { fecharRef.current?.focus() }, [])

  useEffect(() => {
    if (!evento) return
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [evento, onFechar])

  if (!evento) return null

  const json = JSON.stringify({ id: evento.id, ...evento.payload }, null, 2)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(json)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch { /* clipboard indisponível: ignora no protótipo */ }
  }

  return (
    <aside
      aria-label="Detalhe do evento"
      className="w-[420px] shrink-0 border-l border-[#e5e7eb] bg-white flex flex-col h-full min-h-0"
    >
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h2 className="text-lg font-semibold text-[#030712]">Detalhe do evento</h2>
        <button
          ref={fecharRef}
          type="button"
          onClick={onFechar}
          aria-label="Fechar detalhe"
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-4 px-5 border-b border-gray-200" role="tablist">
        {(['detalhes', 'json'] as Aba[]).map(a => (
          <button
            key={a}
            type="button"
            role="tab"
            aria-selected={aba === a}
            onClick={() => setAba(a)}
            className={cn(
              'pb-2 text-sm font-medium border-b-2 -mb-px transition-colors',
              aba === a ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700',
            )}
          >
            {a === 'detalhes' ? 'Detalhes' : 'JSON'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-5">
        {aba === 'detalhes' ? (
          <>
            <Secao titulo="Resumo">
              <Linha rotulo="Atividade"><FraseEvento evento={evento} /></Linha>
              <Linha rotulo="Ação" mono>{evento.acao.codigo}</Linha>
              <Linha rotulo="ID do evento" mono>{evento.id}</Linha>
              <Linha rotulo="Solução">{evento.solucao ?? SEM_SOLUCAO}</Linha>
              <Linha rotulo="Componente">{evento.componente}</Linha>
              <Linha rotulo="Data e hora">{formatarDataHora(evento.ocorridoEm)} <span className="text-gray-400">({FUSO_LOCAL})</span></Linha>
            </Secao>

            <Secao titulo="Objeto">
              <Linha rotulo="Tipo">{evento.objeto.tipo}</Linha>
              <Linha rotulo="Nome">{evento.objeto.nome}</Linha>
              <Linha rotulo="ID" mono>{evento.objeto.id}</Linha>
            </Secao>

            <Secao titulo="Ator">
              <Linha rotulo="Nome">
                <span className="inline-flex items-center gap-2"><AvatarAtor ator={evento.ator} tamanho="sm" />{evento.ator.nome}</span>
              </Linha>
              <Linha rotulo="Tipo">{ROTULO_TIPO_ATOR[evento.ator.tipo]}</Linha>
              {evento.ator.email && <Linha rotulo="E-mail">{evento.ator.email}</Linha>}
              {evento.ator.descricao && <Linha rotulo="Origem">{evento.ator.descricao}</Linha>}
              <Linha rotulo="ID" mono>{evento.ator.id}</Linha>
            </Secao>

            <Secao titulo="Local">
              {mostrarConta && <Linha rotulo="Organização">{evento.orgNome}</Linha>}
              {mostrarConta && <Linha rotulo="Conta">{evento.accountNome}</Linha>}
              <Linha rotulo="Endereço IP">{evento.ip ?? 'Indisponível'}</Linha>
              <Linha rotulo="Correlação" mono>{evento.correlationId}</Linha>
            </Secao>
          </>
        ) : (
          <div className="py-4">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={copiar}
                className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-[#e5e7eb] text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                {copiado ? <><Check className="w-3.5 h-3.5 text-green-600" /> Copiado</> : <><Copy className="w-3.5 h-3.5" /> Copiar JSON</>}
              </button>
            </div>
            <pre className="text-xs font-mono bg-gray-50 border border-gray-100 rounded-md p-3 overflow-x-auto whitespace-pre text-gray-800">{json}</pre>
          </div>
        )}
      </div>

      <div className="px-5 py-4 border-t border-gray-200">
        <button
          type="button"
          onClick={() => onVerLinhaDoTempo(evento)}
          className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-md bg-[#f3f4f6] text-sm font-medium text-[#111827] hover:bg-gray-200"
        >
          <History className="w-4 h-4" /> Ver linha do tempo do objeto
        </button>
      </div>
    </aside>
  )
}
