// janela lateral com os itens da comanda e o fechamento
import { useState } from 'react'
import { X, Plus, Minus, Bike, ShoppingBag, UtensilsCrossed, Receipt } from 'lucide-react'
import FechamentoComanda from './FechamentoComanda'
import {
  TIPOS_COMANDA,
  formatarPreco,
  calcularTotalComanda,
} from '../../../../models/comandasModel'

const ICONES_TIPO = {
  pedido: UtensilsCrossed,
  entrega: Bike,
  balcao: ShoppingBag,
}

function ComandaDetalhe({
  mesa,
  produtos = [],
  onFechar,
  onAdicionarItem,
  onRemoverItem,
  onFecharComanda,
}) {
  const [produtoId, setProdutoId] = useState('')
  const [qtdItem, setQtdItem] = useState(1)
  const [enviando, setEnviando] = useState(false)
  const [confirmandoFechamento, setConfirmandoFechamento] = useState(false)

  const total = calcularTotalComanda(mesa.itens)
  const tipo = TIPOS_COMANDA[mesa.tipo]
  const Icone = ICONES_TIPO[mesa.tipo]
  const nomeTipoNumero = mesa.tipo === 'pedido' ? 'Mesa' : 'Pedido'

  const produtosDisponiveis = produtos.filter((p) => p.disponivel)

  // Cada item vira (ou entra em) um pedido da cozinha no back-end.
  const adicionar = async (itens) => {
    if (enviando) return false
    setEnviando(true)
    try {
      const resultado = await onAdicionarItem(mesa.id, itens)
      return resultado?.sucesso !== false
    } finally {
      setEnviando(false)
    }
  }

  const handleAdicionarRapido = (produto) => adicionar([{ produtoId: produto.id, qtd: 1 }])

  const handleAdicionarCustom = async (e) => {
    e.preventDefault()
    if (!produtoId) return

    const ok = await adicionar([
      { produtoId: Number(produtoId), qtd: Math.max(1, Number(qtdItem) || 1) },
    ])
    if (ok) {
      setProdutoId('')
      setQtdItem(1)
    }
  }

  return (
    <>
    <div className="pc-overlay" onClick={onFechar}>
      <div className="pc-comanda" onClick={(e) => e.stopPropagation()}>
        <div className="pc-comanda-header">
          <div>
            <div className="pc-comanda-numero">{nomeTipoNumero} {mesa.numero}</div>
            <span className="pc-comanda-tipo" style={{ '--tipo-cor': tipo.cor }}>
              <Icone />
              {tipo.label}
            </span>
            {mesa.cliente && <div className="pc-comanda-cliente">{mesa.cliente}</div>}
            {mesa.endereco && <div className="pc-comanda-cliente">{mesa.endereco}</div>}
            {mesa.telefone && <div className="pc-comanda-cliente">{mesa.telefone}</div>}
            {mesa.observacoes && <div className="pc-comanda-cliente">Obs.: {mesa.observacoes}</div>}
          </div>
          <button className="pc-fechar-btn" onClick={onFechar} aria-label="Fechar detalhes">
            <X size={20} />
          </button>
        </div>

        <div className="pc-comanda-corpo">
          <div className="pc-itens-lista">
            {mesa.itens.length === 0 ? (
              <p className="pc-vazio">Nada lançado ainda nesta mesa</p>
            ) : (
              mesa.itens.map((item) => (
                <div className="pc-item-linha" key={item.id}>
                  <span className="pc-item-qtd">{item.qtd}x</span>
                  <span className="pc-item-nome">{item.nome}</span>
                  <span className="pc-item-subtotal">{formatarPreco(item.qtd * item.valor)}</span>
                  <button
                    className="pc-item-remover"
                    onClick={() => onRemoverItem(mesa.id, item.id)}
                    aria-label={`Remover ${item.nome}`}
                  >
                    <Minus size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

          {mesa.itens.length > 0 && (
            <div className="pc-total-linha">
              <span className="pc-total-label">total da comanda</span>
              <span className="pc-total-valor">{formatarPreco(total)}</span>
            </div>
          )}

          <p className="pc-secao-titulo">Adicionar ao pedido</p>

          <div className="pc-chips">
            {produtosDisponiveis.length === 0 && (
              <p className="pc-vazio">Nenhum produto disponível no cardápio</p>
            )}
            {produtosDisponiveis.map((produto) => (
              <button
                key={produto.id}
                className="pc-chip"
                disabled={enviando}
                onClick={() => handleAdicionarRapido(produto)}
              >
                {produto.nome}
              </button>
            ))}
          </div>

          <form className="pc-form" onSubmit={handleAdicionarCustom}>
            <select
              className="pc-input-nome"
              value={produtoId}
              onChange={(e) => setProdutoId(e.target.value)}
              aria-label="Produto"
            >
              <option value="">-- Escolha um produto --</option>
              {produtosDisponiveis.map((produto) => (
                <option key={produto.id} value={produto.id}>
                  {produto.nome} - {formatarPreco(produto.preco)}
                </option>
              ))}
            </select>
            <input
              className="pc-input-qtd"
              type="number"
              min="1"
              placeholder="Qtd"
              value={qtdItem}
              onChange={(e) => setQtdItem(e.target.value)}
            />
            <button type="submit" className="pc-btn-adicionar" disabled={!produtoId || enviando}>
              <Plus size={15} />
              Adicionar item
            </button>
          </form>
        </div>

        <div className="pc-comanda-rodape">
          <button
            className="pc-btn-fechar-comanda"
            onClick={() => setConfirmandoFechamento(true)}
          >
            <Receipt size={16} />
            Abrir painel de fechamento
          </button>
        </div>
      </div>
    </div>
    {confirmandoFechamento && (
      <FechamentoComanda
        mesa={mesa}
        onVoltar={() => setConfirmandoFechamento(false)}
        onFecharComanda={onFecharComanda}
      />
    )}
    </>
  )
}

export default ComandaDetalhe
