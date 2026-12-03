
import { api } from './api'
import { PERIODO_PARA_API, relatorioDaApi } from './mappers'

export const buscarRelatorioVendas = async (periodo) => {
  const { data } = await api.get('/reports/sales', {
    params: { period: PERIODO_PARA_API[periodo] ?? 'WEEK' },
  })
  return relatorioDaApi(data)
}
