// select do cardapio + quantidade
import { useState } from 'react'
import { CATEGORIAS_PRODUTO } from '../../../../services/mappers'
import './SeletorItem.css'

function SeletorItem({
  produtos,
  itemSelecionado,
  setItemSelecionado,
  quantidade,
  setQuantidade,
  onAdicionar,
}) {
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('')
  const produtosFiltrados = produtos.filter(
    (item) => !categoriaSelecionada || item.categoria === categoriaSelecionada
  )

  const alterarCategoria = (categoria) => {
    setCategoriaSelecionada(categoria)
    setItemSelecionado('')
  }

  return (
    <div className="secao-adicionar-item">
      <h3>Adicionar Item</h3>

      <div className="grupo-campo">
        <label htmlFor="categoria-pedido">Categoria</label>
        <select
          id="categoria-pedido"
          value={categoriaSelecionada}
          onChange={(e) => alterarCategoria(e.target.value)}
          className="campo-select"
        >
          <option value="">Todas as categorias</option>
          {CATEGORIAS_PRODUTO.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grupo-campo">
        <label htmlFor="item-pedido">Selecione o item</label>
        <select
          id="item-pedido"
          value={itemSelecionado}
          onChange={(e) => setItemSelecionado(e.target.value)}
          className="campo-select"
        >
          <option value="">
            {produtosFiltrados.length ? '-- Escolha um item --' : 'Nenhum item disponível'}
          </option>
          {produtosFiltrados.map((item) => (
            <option key={item.id} value={item.id}>
              {item.nome} - R$ {item.preco.toFixed(2)}
            </option>
          ))}
        </select>
      </div>

      <div className="grupo-campo">
        <label>Quantidade</label>
        <div className="controle-quantidade">
          <button
            onClick={() => setQuantidade(Math.max(1, quantidade - 1))}
            className="botao-controle-qtd"
          >
            −
          </button>
          <input
            type="number"
            value={quantidade}
            onChange={(e) => setQuantidade(parseInt(e.target.value) || 1)}
            min="1"
            className="campo-qtd"
          />
          <button
            onClick={() => setQuantidade(quantidade + 1)}
            className="botao-controle-qtd"
          >
            +
          </button>
        </div>
      </div>

      <button onClick={onAdicionar} className="botao-adicionar">
        Adicionar ao Pedido
      </button>
    </div>
  )
}

export default SeletorItem
