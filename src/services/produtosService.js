
import { api } from './api'
import { produtoDaApi, produtoParaApi } from './mappers'

export const listarProdutos = async () => {
  const { data } = await api.get('/products')
  return data.map(produtoDaApi)
}

export const criarProduto = async (dados) => {
  const { data } = await api.post('/products', produtoParaApi(dados))
  return produtoDaApi(data)
}

export const atualizarProduto = async (id, dados) => {
  const { data } = await api.put(`/products/${id}`, produtoParaApi(dados))
  return produtoDaApi(data)
}

export const alterarDisponibilidade = async (id, disponivel) => {
  const { data } = await api.patch(`/products/${id}/availability`, { available: disponivel })
  return produtoDaApi(data)
}

export const removerProduto = (id) => api.delete(`/products/${id}`)
