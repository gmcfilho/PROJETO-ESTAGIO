// lista de itens do pedido
import './ListaItens.css'

function ListaItens({ itens, onAlterarQuantidade, onRemoverItem }) {
  return (
    <div className="secao-lista-itens">
      <h3>Itens do Pedido</h3>

      {itens.length === 0 ? (
        <p className="mensagem-vazia">Nenhum item adicionado ainda</p>
      ) : (
        <div className="lista-itens">
          {itens.map((item) => (
            <div key={item.id} className="item-cartao">
              <div className="item-detalhes">
                <div className="item-nome">{item.nome}</div>
                <div className="item-preco">R$ {item.preco.toFixed(2)}</div>
              </div>

              <div className="item-controles">
                <button
                  onClick={() => onAlterarQuantidade(item.id, item.quantidade - 1)}
                  className="botao-controle-qtd"
                >
                  −
                </button>
                <span className="qtd-exibicao">{item.quantidade}</span>
                <button
                  onClick={() => onAlterarQuantidade(item.id, item.quantidade + 1)}
                  className="botao-controle-qtd"
                >
                  +
                </button>
                <span className="item-subtotal">
                  R$ {(item.preco * item.quantidade).toFixed(2)}
                </span>
                <button
                  onClick={() => onRemoverItem(item.id)}
                  className="botao-remover"
                  aria-label="Remover item"
                >
                  Remover
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ListaItens
