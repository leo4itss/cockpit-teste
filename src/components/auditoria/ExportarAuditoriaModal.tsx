import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

/**
 * Exportação do resultado filtrado (RF20). O aceite é obrigatório: quem
 * recebe o arquivo não passa pelas permissões do Cockpit.
 */
export function ExportarAuditoriaModal({
  open, total, onClose, onExportar,
}: {
  open: boolean
  total: number
  onClose: () => void
  onExportar: () => Promise<void>
}) {
  const [aceite, setAceite] = useState(false)
  const [exportando, setExportando] = useState(false)
  const [falha, setFalha] = useState(false)

  useEffect(() => { if (open) { setAceite(false); setFalha(false) } }, [open])

  const exportar = async () => {
    setExportando(true)
    setFalha(false)
    try {
      await onExportar()
      onClose()
    } catch {
      setFalha(true)
    } finally {
      setExportando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={exportando ? () => {} : onClose}
      title="Exportar eventos"
      maxWidth="max-w-[520px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={exportando}>Cancelar</Button>
          <Button onClick={exportar} disabled={!aceite || exportando || total === 0}>
            {exportando && <Loader2 className="w-4 h-4 animate-spin" />}
            {exportando ? 'Exportando…' : 'Exportar'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-[#030712]">
          Será gerado um arquivo CSV com <strong>somente os eventos que correspondem aos filtros atuais</strong>
          {' '}— {total === 1 ? '1 evento' : `${total} eventos`}.
        </p>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={aceite}
            onChange={e => setAceite(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-blue-600 shrink-0"
          />
          <span className="text-sm text-gray-700">
            Entendo que, ao compartilhar estes dados com pessoas que não têm acesso a eles, as permissões
            definidas no Cockpit deixam de valer para quem recebe o arquivo.
          </span>
        </label>
        {falha && (
          <p className="text-sm text-red-600" role="alert">Falha ao gerar o arquivo de exportação. Tente novamente.</p>
        )}
      </div>
    </Modal>
  )
}
