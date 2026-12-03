// cabecalho da tela de pedidos
import logo from '../../../../assets/logo.jpg'
import './Header.css'

const infoTipoPedido = {
  mesa: 'Pedido de Mesa',
  entrega: 'Pedido de Entrega',
  balcao: 'Pedido de Balcão',
}

function Header({ tipoPedido, onVoltar }) {
  const label = infoTipoPedido[tipoPedido] ?? 'Novo Pedido'

  return (
    <div className="pedidos-header">
      {onVoltar && (
        <button className="botao-voltar" onClick={onVoltar}>
          ← Trocar tipo
        </button>
      )}
      <div className="pedidos-header-marca">
        <img src={logo} alt="" className="pedidos-header-logo" />
        <div>
          <span className="pedidos-header-eyebrow">{label}</span>
          <h1>Gourmet do Hugo</h1>
        </div>
      </div>
    </div>
  )
}

export default Header
