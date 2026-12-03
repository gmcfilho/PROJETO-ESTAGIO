// tela das comandas abertas
import { useCallback, useState } from 'react'
import MesaCard from '../../components/comandas/MesaCard/MesaCard'
import ComandaDetalhe from '../../components/comandas/ComandaDetalhe/ComandaDetalhe'
import Toast from '../../components/comum/Toast/Toast'
import { formatarPreco } from '../../../models/comandasModel'
import '../../../styles/painel.css'

function PainelComandas({
  mesas,
  produtos,
  mesaAberta,
  carregando,
  erroConexao,
  abrirMesa,
  fecharMesa,
  adicionarItens,
  removerItem,
  fecharComanda,
}) {
  const [toast, setToast] = useState(null)
  const fecharToast = useCallback(() => setToast(null), [])

  const handleAbrirMesa = (id) => abrirMesa(id)
  const handleFecharMesa = () => fecharMesa()

  // Quando a API recusa a ação (ex.: item já enviado à cozinha), mostra o motivo no Toast.
  const avisarSeFalhou = (resultado) => {
    if (resultado && !resultado.sucesso) setToast({ mensagem: resultado.erro, tipo: 'erro' })
    return resultado
  }
  const handleAdicionarItens = async (mesaId, itens) =>
    avisarSeFalhou(await adicionarItens(mesaId, itens))
  const handleRemoverItem = async (mesaId, itemId) =>
    avisarSeFalhou(await removerItem(mesaId, itemId))

  const handleFecharComanda = async (mesaId, pagamentos, itensSelecionados) => {
    const mesa = mesas.find((m) => m.id === mesaId)
    const resultado = await fecharComanda(mesaId, pagamentos, itensSelecionados)
    if (!mesa || !resultado?.sucesso) return resultado

    if (resultado.parcial) {
      const itensPorId = new Map(mesa.itens.map((item) => [item.id, item]))
      const valorPago = itensSelecionados.reduce((soma, selecionado) => {
        const item = itensPorId.get(selecionado.id)
        return soma + (item ? item.valor * selecionado.qtd : 0)
      }, 0)
      setToast({
        mensagem: `Pagamento registrado · ${formatarPreco(valorPago)} · Falta ${formatarPreco(resultado.totalRestante)}`,
        tipo: 'sucesso',
      })
      return resultado
    }

    const troco = resultado.comandaFechada?.troco
    const qtdPagamentos = resultado.comandaFechada?.pagamentos?.length ?? 0
    const quantidadesPorItem = new Map()
    for (const item of resultado.comandaFechada?.itens ?? []) {
      quantidadesPorItem.set(item.nome, (quantidadesPorItem.get(item.nome) ?? 0) + item.qtd)
    }
    const descricaoPedido = [...quantidadesPorItem]
      .map(([nome, quantidade]) => `${quantidade}x ${nome}`)
      .join(', ')
    const observacoes = resultado.comandaFechada?.observacoes?.trim()
    const mensagem =
      resultado.comandaFechada
        ? `Comanda ${mesa.numero} fechada · ${formatarPreco(resultado.comandaFechada.total)}` +
          (descricaoPedido ? `\nPedido: ${descricaoPedido}` : '') +
          (observacoes ? `\nDescrição: ${observacoes}` : '') +
          (qtdPagamentos > 1 ? ` · dividida em ${qtdPagamentos} pagamentos` : '') +
          (troco > 0 ? ` · Troco: ${formatarPreco(troco)}` : '')
        : `Comanda ${mesa.numero} fechada sem itens`
    setToast({ mensagem, tipo: 'sucesso', duracao: 8000 })
    return resultado
  }

  return (
    <div className="pc-root">
      <Toast toast={toast} onFechar={fecharToast} duracao={toast?.duracao ?? 4000} />

      <header className="pc-header">
        <div>
          <h1 className="pc-title">
            Comandas abertas
          </h1>
          <p className="pc-subtitle">Clique em uma mesa para ver os itens</p>
        </div>
      </header>

      {erroConexao && <p className="pc-erro-fechamento">{erroConexao}</p>}

      {carregando ? (
        <p className="pc-vazio-painel">Carregando comandas...</p>
      ) : mesas.length === 0 ? (
        <p className="pc-vazio-painel">Nenhuma comanda aberta no momento</p>
      ) : (
        <div className="pc-grid">
          {mesas.map((mesa) => (
            <MesaCard key={mesa.id} mesa={mesa} onAbrir={handleAbrirMesa} />
          ))}
        </div>
      )}

      {mesaAberta && (
        <ComandaDetalhe
          mesa={mesaAberta}
          produtos={produtos}
          onFechar={handleFecharMesa}
          onAdicionarItem={handleAdicionarItens}
          onRemoverItem={handleRemoverItem}
          onFecharComanda={handleFecharComanda}
        />
      )}
    </div>
  )
}

export default PainelComandas
