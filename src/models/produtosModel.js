
export function converterPreco(texto) {
  const limpo = String(texto).trim()
  if (!limpo) return NaN
  // Com vírgula: ponto é separador de milhar ("1.250,50"). Sem vírgula: ponto é decimal ("12.5").
  return Number(limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo)
}

export const arredondarPreco = (texto) => Math.round(converterPreco(texto) * 100) / 100

export function validarProduto({ nome, preco, categoria }, produtos, idEmEdicao = null) {
  const nomeLimpo = nome.trim()
  if (!nomeLimpo) return 'Informe o nome do produto'

  const duplicado = produtos.some(
    (p) => p.id !== idEmEdicao && p.nome.trim().toLowerCase() === nomeLimpo.toLowerCase()
  )
  if (duplicado) return 'Já existe um produto com esse nome'

  const valor = converterPreco(preco)
  if (!Number.isFinite(valor) || valor <= 0) return 'Informe um preço maior que zero'
  if (!categoria) return 'Escolha a categoria do produto'

  return null
}
