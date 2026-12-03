// total + botao de confirmar
import './ResumoPedido.css'

function ResumoPedido({ total, onConfirmar, enviando = false }) {
  return (
    <div className="pedidos-rodape">
      <div className="secao-total">
        <span className="total-rotulo">Total do Pedido</span>
        <span className="total-valor">R$ {total.toFixed(2)}</span>
      </div>
      <button onClick={onConfirmar} className="botao-confirmar" disabled={enviando}>
        {enviando ? 'Enviando...' : 'Confirmar Pedido'}
      </button>
    </div>
  )
}

export default ResumoPedido
