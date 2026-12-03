
export const LABELS_TIPO_PEDIDO = {
  mesa: 'Mesa',
  entrega: 'Entrega',
  balcao: 'Balcão',
}

export function buscarItemMenuPorId(produtos, id) {
  return produtos.find((item) => item.id === Number(id))
}

export function calcularTotalPedido(itens) {
  return itens.reduce((total, item) => total + item.preco * item.quantidade, 0)
}

export function adicionarItemAoPedido(itens, itemEscolhido, quantidade) {
  const itemExistente = itens.find((item) => item.id === itemEscolhido.id)

  if (itemExistente) {
    return itens.map((item) =>
      item.id === itemEscolhido.id
        ? { ...item, quantidade: item.quantidade + quantidade }
        : item
    )
  }

  return [...itens, { ...itemEscolhido, quantidade }]
}

export function removerItemDoPedido(itens, id) {
  return itens.filter((item) => item.id !== id)
}

export function alterarQuantidadeItem(itens, id, novaQuantidade) {
  if (novaQuantidade <= 0) {
    return removerItemDoPedido(itens, id)
  }
  return itens.map((item) =>
    item.id === id ? { ...item, quantidade: novaQuantidade } : item
  )
}

export function validarPedido({
  tipoPedido,
  cliente,
  itens,
  mesa,
  mesasCadastradas = [],
  endereco,
  telefone,
}) {
  if ((tipoPedido !== 'mesa' && !cliente) || itens.length === 0) {
    if (tipoPedido === 'mesa' && itens.length === 0) {
      return 'Adicione ao menos um item'
    }
    return 'Preencha o cliente e adicione ao menos um item'
  }
  if (tipoPedido === 'mesa') {
    if (!/^\d+$/.test(String(mesa))) {
      return 'Informe o número da mesa usando apenas números'
    }
    if (!mesasCadastradas.some((m) => String(m.numero) === String(Number(mesa)))) {
      return 'Informe uma mesa cadastrada'
    }
  }
  if (tipoPedido === 'entrega' && (!endereco || !telefone)) {
    return 'Informe o endereço e o telefone para entrega'
  }
  return null
}

export function montarPedidoFinal({ tipoPedido, cliente, mesa, endereco, telefone, itens, observacoes }) {
  return {
    tipoPedido,
    cliente,
    mesa: tipoPedido === 'mesa' ? mesa : undefined,
    endereco: tipoPedido === 'entrega' ? endereco : undefined,
    telefone: tipoPedido === 'entrega' ? telefone : undefined,
    itens,
    observacoes,
    total: calcularTotalPedido(itens),
    data: new Date().toLocaleString('pt-BR'),
  }
}
