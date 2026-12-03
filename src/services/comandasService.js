
import { api } from './api'
import { comandaDaApi, pagamentoParaApi, pedidoParaApi } from './mappers'

export const listarComandasAbertas = async () => {
  const { data } = await api.get('/comandas', { params: { status: 'OPEN' } })
  return data.map(comandaDaApi)
}

export const criarComanda = async (pedido) => {
  const { data } = await api.post('/comandas', pedidoParaApi(pedido))
  return comandaDaApi(data)
}

export const adicionarItensNaComanda = async (comandaId, itens) => {
  const { data } = await api.post(`/comandas/${comandaId}/items`, {
    items: itens.map(({ produtoId, qtd }) => ({ productId: produtoId, quantity: qtd })),
  })
  return comandaDaApi(data)
}

export const removerItemDaComanda = async (comandaId, itemId) => {
  const { data } = await api.delete(`/comandas/${comandaId}/items/${itemId}`)
  return comandaDaApi(data)
}

export const pagarComanda = async (comandaId, itensSelecionados, pagamentos) => {
  const { data } = await api.post(
    `/comandas/${comandaId}/payments`,
    pagamentoParaApi(itensSelecionados, pagamentos)
  )
  return comandaDaApi(data)
}
