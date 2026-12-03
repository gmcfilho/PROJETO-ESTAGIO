
import { useState } from 'react'
import NavegacaoPrincipal from './views/components/comum/NavegacaoPrincipal/NavegacaoPrincipal'
import SelecaoTipoPedido from './views/pages/SelecaoTipoPedido/SelecaoTipoPedido'
import Pedidos from './views/pages/Pedidos/Pedidos'
import PainelComandas from './views/pages/PainelComandas/PainelComandas'
import Produtos from './views/pages/Produtos/Produtos'
import Relatorios from './views/pages/Relatorios/Relatorios'
import { useComandasController } from './controllers/useComandasController'
import { useProdutosController } from './controllers/useProdutosController'

function App() {
  const [tela, setTela] = useState('pedidos')
  const [tipoPedido, setTipoPedido] = useState(null)
  const comandas = useComandasController()
  const produtos = useProdutosController()

  const voltarParaSelecao = () => setTipoPedido(null)

  const irParaTela = (novaTela) => {
    setTela(novaTela)
    if (novaTela !== 'pedidos') voltarParaSelecao()
  }

  // Envia o pedido ao back-end; só vai para a tela de comandas se deu certo.
  const finalizarPedido = async (pedido) => {
    const resultado = await comandas.adicionarComandaAPartirDePedido(pedido)
    if (resultado.sucesso) irParaTela('comandas')
    return resultado
  }

  const produtosDisponiveis = produtos.produtos.filter((p) => p.disponivel)

  return (
    <>
      <NavegacaoPrincipal telaAtual={tela} onSelecionarTela={irParaTela} />

      {tela === 'pedidos' &&
        (!tipoPedido ? (
          <SelecaoTipoPedido onSelecionar={setTipoPedido} />
        ) : (
          <Pedidos
            tipoPedido={tipoPedido}
            produtos={produtosDisponiveis}
            onVoltar={voltarParaSelecao}
            onPedidoConfirmado={finalizarPedido}
          />
        ))}

      {tela === 'comandas' && (
        <PainelComandas
          mesas={comandas.mesas}
          produtos={produtos.produtos}
          mesaAberta={comandas.mesaAberta}
          carregando={comandas.carregando}
          erroConexao={comandas.erroConexao}
          abrirMesa={comandas.abrirMesa}
          fecharMesa={comandas.fecharMesa}
          adicionarItens={comandas.adicionarItens}
          removerItem={comandas.removerItem}
          fecharComanda={comandas.fecharComanda}
        />
      )}
      {tela === 'produtos' && <Produtos {...produtos} />}
      {tela === 'relatorios' && <Relatorios />}
    </>
  )
}

export default App
