// primeira tela: escolher mesa, entrega ou balcao
import logo from '../../../assets/logo.jpg'
import './SelecaoTipoPedido.css'

const tiposPedido = [
  {
    id: 'mesa',
    titulo: 'Mesa',
    descricao: 'Consumo no salão, vinculado a um número de mesa.',
  },
  {
    id: 'entrega',
    titulo: 'Entrega',
    descricao: 'Delivery, com endereço e telefone do cliente.',
  },
  {
    id: 'balcao',
    titulo: 'Balcão',
    descricao: 'Retirada no balcão, sem necessidade de mesa.',
  },
]

function SelecaoTipoPedido({ onSelecionar }) {
  return (
    <div className="selecao-container">
      <div className="selecao-conteudo">
        <div className="selecao-header">
          <img src={logo} alt="" className="selecao-logo" />
          <div>
            <span className="selecao-eyebrow">Espetinhos Gourmet do Hugo</span>
            <h1>Tipo do pedido</h1>
          </div>
        </div>

        <p className="selecao-subtitulo">Selecione o tipo do pedido para continuar.</p>

        <div className="selecao-opcoes">
          {tiposPedido.map(({ id, titulo, descricao }) => (
            <button
              key={id}
              className="opcao-cartao"
              onClick={() => onSelecionar(id)}
            >
              <span className="opcao-textos">
                <span className="opcao-titulo">{titulo}</span>
                <span className="opcao-descricao">{descricao}</span>
              </span>
            </button>
          ))}
        </div>

        <p className="selecao-nome-sistema">Mesa Certa</p>
      </div>
    </div>
  )
}

export default SelecaoTipoPedido
