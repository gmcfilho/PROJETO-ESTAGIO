
import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})


export function mensagemDeErro(erro) {
  if (erro?.response) {
    const dados = erro.response.data
    if (dados?.errors && typeof dados.errors === 'object') {
      const campos = Object.entries(dados.errors).map(([campo, msg]) => `${campo}: ${msg}`)
      if (campos.length) return campos.join(' · ')
    }
    if (dados?.detail) return dados.detail
    return `Erro ${erro.response.status} no servidor`
  }
  if (erro?.code === 'ECONNABORTED') return 'O servidor demorou demais para responder'
  return 'Não foi possível conectar ao servidor. Verifique se o back-end está rodando.'
}
