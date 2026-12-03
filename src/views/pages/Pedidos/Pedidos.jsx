// tela de fazer pedido (usa usePedidoController)
import { usePedidoController } from '../../../controllers/usePedidoController'
import Header from '../../components/pedidos/Header/Header'
import FormularioPedido from '../../components/pedidos/FormularioPedido/FormularioPedido'
import SeletorItem from '../../components/pedidos/SeletorItem/SeletorItem'
import ListaItens from '../../components/pedidos/ListaItens/ListaItens'
import ResumoPedido from '../../components/pedidos/ResumoPedido/ResumoPedido'
import Toast from '../../components/comum/Toast/Toast'
import './Pedidos.css'

function Pedidos({ tipoPedido, produtos, onVoltar, onPedidoConfirmado }) {
  const {
    itens,
    cliente,
    setCliente,
    mesa,
    setMesa,
    endereco,
    setEndereco,
    telefone,
    setTelefone,
    itemSelecionado,
    setItemSelecionado,
    quantidade,
    setQuantidade,
    observacoes,
    setObservacoes,
    toast,
    fecharToast,
    enviando,
    total,
    adicionarItem,
    removerItem,
    alterarQuantidadeDoItem,
    confirmarPedido,
  } = usePedidoController(tipoPedido, { produtos, aoConfirmarPedido: onPedidoConfirmado })

  return (
    <div className="pedidos-container">
      <Toast toast={toast} onFechar={fecharToast} />
      <Header tipoPedido={tipoPedido} onVoltar={onVoltar} />

      <div className="pedidos-content">
        <FormularioPedido
          tipoPedido={tipoPedido}
          cliente={cliente}
          setCliente={setCliente}
          mesa={mesa}
          setMesa={setMesa}
          endereco={endereco}
          setEndereco={setEndereco}
          telefone={telefone}
          setTelefone={setTelefone}
          observacoes={observacoes}
          setObservacoes={setObservacoes}
        />

        <div className="pedidos-secao-itens">
          <SeletorItem
            produtos={produtos}
            itemSelecionado={itemSelecionado}
            setItemSelecionado={setItemSelecionado}
            quantidade={quantidade}
            setQuantidade={setQuantidade}
            onAdicionar={adicionarItem}
          />

          <ListaItens
            itens={itens}
            onAlterarQuantidade={alterarQuantidadeDoItem}
            onRemoverItem={removerItem}
          />
        </div>
      </div>

      <ResumoPedido total={total} onConfirmar={confirmarPedido} enviando={enviando} />
    </div>
  )
}

export default Pedidos
