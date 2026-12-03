import { useEffect, useState } from 'react'
import { mensagemDeErro } from '../services/api'
import { listarMesas } from '../services/mesasService'
import {
  buscarItemMenuPorId,
  calcularTotalPedido,
  adicionarItemAoPedido,
  removerItemDoPedido,
  alterarQuantidadeItem,
  validarPedido,
  montarPedidoFinal,
} from '../models/pedidoModel'

export function usePedidoController(tipoPedido, { produtos = [], aoConfirmarPedido } = {}) {
  const [itens, setItens] = useState([])
  const [cliente, setCliente] = useState('')
  const [mesa, setMesa] = useState('')
  const [endereco, setEndereco] = useState('')
  const [telefone, setTelefone] = useState('')
  const [itemSelecionado, setItemSelecionado] = useState('')
  const [quantidade, setQuantidade] = useState(1)
  const [observacoes, setObservacoes] = useState('')
  const [toast, setToast] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [mesasCadastradas, setMesasCadastradas] = useState([])

  const mostrarToast = (mensagem, tipo = 'erro') =>
    setToast({ mensagem, tipo, chave: Date.now() })

  const fecharToast = () => setToast(null)

  // Pedido de mesa: as mesas válidas vêm do back-end (só aceita mesa livre ou ocupada)
  useEffect(() => {
    if (tipoPedido !== 'mesa') return undefined
    let ativo = true
    listarMesas()
      .then((lista) => {
        if (!ativo) return
        setMesasCadastradas(
          lista.filter((m) => m.status === 'AVAILABLE' || m.status === 'OCCUPIED')
        )
      })
      .catch((erro) => {
        if (ativo) setToast({ mensagem: mensagemDeErro(erro), tipo: 'erro', chave: Date.now() })
      })
    return () => {
      ativo = false
    }
  }, [tipoPedido])

  const adicionarItem = () => {
    if (!itemSelecionado || quantidade <= 0) {
      mostrarToast('Selecione um item e quantidade válida')
      return
    }

    const itemEscolhido = buscarItemMenuPorId(produtos, itemSelecionado)
    setItens((prev) => adicionarItemAoPedido(prev, itemEscolhido, quantidade))
    setItemSelecionado('')
    setQuantidade(1)
  }

  const removerItem = (id) => setItens((prev) => removerItemDoPedido(prev, id))

  const alterarQuantidadeDoItem = (id, novaQtd) =>
    setItens((prev) => alterarQuantidadeItem(prev, id, novaQtd))

  const limparFormulario = () => {
    setCliente('')
    setMesa('')
    setEndereco('')
    setTelefone('')
    setItens([])
    setObservacoes('')
    setItemSelecionado('')
    setQuantidade(1)
  }

  const confirmarPedido = async () => {
    if (enviando) return
    const erro = validarPedido({
      tipoPedido,
      cliente,
      itens,
      mesa,
      mesasCadastradas,
      endereco,
      telefone,
    })
    if (erro) {
      mostrarToast(erro)
      return
    }

    const pedido = montarPedidoFinal({
      tipoPedido,
      cliente,
      mesa,
      endereco,
      telefone,
      itens,
      observacoes,
    })

    setEnviando(true)
    try {
      // aoConfirmarPedido envia o pedido ao back-end e devolve { sucesso, erro? }
      const resultado = await aoConfirmarPedido?.(pedido)
      if (resultado && !resultado.sucesso) {
        mostrarToast(resultado.erro || 'Não foi possível enviar o pedido')
        return
      }
      limparFormulario()
    } finally {
      setEnviando(false)
    }
  }

  return {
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
    total: calcularTotalPedido(itens),
    adicionarItem,
    removerItem,
    alterarQuantidadeDoItem,
    confirmarPedido,
  }
}
