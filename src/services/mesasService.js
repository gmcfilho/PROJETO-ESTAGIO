
import { api } from './api'
import { mesaDaApi } from './mappers'

export const listarMesas = async () => {
  const { data } = await api.get('/tables')
  return data.map(mesaDaApi)
}
