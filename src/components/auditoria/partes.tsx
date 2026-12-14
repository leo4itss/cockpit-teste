import { Bot, Cog } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AtorAuditoria, EventoAuditoria } from '@/types'

const iniciais = (nome: string) =>
  nome.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()

/** Usuário: iniciais. Solução: robô. Componente de sistema: engrenagem. */
export function AvatarAtor({ ator, tamanho = 'md' }: { ator: AtorAuditoria; tamanho?: 'sm' | 'md' }) {
  const caixa = tamanho === 'sm' ? 'w-5 h-5 text-[9px]' : 'w-8 h-8 text-xs'
  const icone = tamanho === 'sm' ? 'w-3 h-3' : 'w-4 h-4'
  if (ator.tipo === 'usuario') {
    return (
      <span className={cn('rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center shrink-0', caixa)} aria-hidden>
        {iniciais(ator.nome)}
      </span>
    )
  }
  const Icone = ator.tipo === 'solucao' ? Bot : Cog
  return (
    <span className={cn('rounded-md bg-gray-100 text-gray-600 flex items-center justify-center shrink-0', caixa)} aria-hidden>
      <Icone className={icone} />
    </span>
  )
}

/**
 * Frase do evento com o nome do objeto em destaque. Quando `onObjeto` é
 * passado, o nome vira botão que abre a linha do tempo daquele objeto.
 */
export function FraseEvento({ evento, onObjeto }: { evento: EventoAuditoria; onObjeto?: () => void }) {
  const [antes, depois] = evento.frase.split('{objeto}')
  const nome = onObjeto ? (
    <button
      type="button"
      onClick={e => { e.stopPropagation(); onObjeto() }}
      title={`Ver linha do tempo de ${evento.objeto.nome}`}
      className="font-semibold text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
    >
      {evento.objeto.nome}
    </button>
  ) : (
    <strong className="font-semibold">{evento.objeto.nome}</strong>
  )
  return <span>{antes}{nome}{depois}</span>
}
