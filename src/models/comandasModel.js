
export const TIPOS_COMANDA = {
  pedido: { label: 'Mesa', cor: '#e6a100' },
  entrega: { label: 'Entrega', cor: '#cc3300' },
  balcao: { label: 'Balcão', cor: '#2e8b2e' },
}

export const FORMAS_PAGAMENTO = [
  { id: 'dinheiro', label: 'Dinheiro' },
  { id: 'pix', label: 'Pix' },
  { id: 'debito', label: 'Cartão de Débito' },
  { id: 'credito', label: 'Cartão de Crédito' },
]

export const rotuloFormaPagamento = (id) =>
  FORMAS_PAGAMENTO.find((f) => f.id === id)?.label ?? 'Não informado'

export function formatarPreco(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}


export function calcularTroco(total, valorRecebido) {
  const recebido = Number(valorRecebido) || 0
  return recebido > total ? recebido - total : 0
}

export function calcularTotalComanda(itens) {
  return itens.reduce((soma, item) => soma + item.qtd * item.valor, 0)
}

// --- Divisão de conta e pagamentos parciais --------------------------------
// Tudo é calculado em CENTAVOS (inteiros) para evitar erros de ponto flutuante
// (ex.: 0.1 + 0.2 !== 0.3). Só voltamos para reais na hora de devolver o valor.
const emCentavos = (valor) => Math.round((Number(valor) || 0) * 100)
const emReais = (centavos) => centavos / 100


export function dividirContaIgualmente(total, numPessoas) {
  const n = Math.max(1, Math.floor(Number(numPessoas) || 1))
  const totalCentavos = emCentavos(total)
  const base = Math.floor(totalCentavos / n)
  const sobra = totalCentavos - base * n
  return Array.from({ length: n }, (_, i) => emReais(base + (i < sobra ? 1 : 0)))
}

export function calcularTotalPago(pagamentos = []) {
  return emReais(pagamentos.reduce((soma, p) => soma + emCentavos(p.valor), 0))
}

export function calcularRestante(total, pagamentos = []) {
  const restante = emCentavos(total) - emCentavos(calcularTotalPago(pagamentos))
  return emReais(Math.max(0, restante))
}


export function sugerirProximoValor(total, pagamentos = [], numPessoas = 1) {
  const restante = calcularRestante(total, pagamentos)
  const n = Math.max(1, Math.floor(Number(numPessoas) || 1))
  const jaPagaram = pagamentos.length
  if (jaPagaram >= n - 1) return restante
  const parte = dividirContaIgualmente(total, n)[jaPagaram]
  return emReais(Math.min(emCentavos(parte), emCentavos(restante)))
}


export function validarPagamentoParcial(total, pagamentos, dados) {
  const { formaPagamento, valor, valorRecebido } = dados
  if (!formaPagamento) return 'Selecione a forma de pagamento'
  if (!FORMAS_PAGAMENTO.some((f) => f.id === formaPagamento)) {
    return 'Forma de pagamento inválida'
  }

  const valorCentavos = emCentavos(valor)
  if (!valor || Number.isNaN(Number(valor)) || valorCentavos <= 0) {
    return 'Informe o valor que esta pessoa vai pagar'
  }

  const restanteCentavos = emCentavos(calcularRestante(total, pagamentos))
  if (restanteCentavos === 0) return 'A comanda já está totalmente paga'
  if (valorCentavos > restanteCentavos) {
    return `O valor passa do que falta pagar (${formatarPreco(emReais(restanteCentavos))})`
  }

  if (formaPagamento === 'dinheiro') {
    if (!valorRecebido || Number.isNaN(Number(valorRecebido))) {
      return 'Informe o valor recebido em dinheiro para calcular o troco'
    }
    if (emCentavos(valorRecebido) < valorCentavos) {
      return 'O valor recebido é menor que o valor desta parte'
    }
  }

  return null
}

export function criarPagamento({ pessoa, formaPagamento, valor, valorRecebido }) {
  const ehDinheiro = formaPagamento === 'dinheiro'
  const valorPago = emReais(emCentavos(valor))
  return {
    id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    pessoa,
    formaPagamento,
    valor: valorPago,
    valorRecebido: ehDinheiro ? Number(valorRecebido) : null,
    troco: ehDinheiro ? calcularTroco(valorPago, valorRecebido) : 0,
  }
}

export function removerPagamento(pagamentos, pagamentoId) {
  return pagamentos.filter((p) => p.id !== pagamentoId)
}


export function resumirFormaPagamento(pagamentos = []) {
  const formas = new Set(pagamentos.map((p) => p.formaPagamento))
  if (formas.size === 0) return null
  return formas.size === 1 ? [...formas][0] : 'misto'
}


export function validarFechamentoComanda(mesa, pagamentos = [], itensSelecionados = mesa?.itens) {
  if (!mesa) return 'Comanda não encontrada'
  const selecao = itensSelecionados || []
  const itensDisponiveis = new Map(mesa.itens.map((item) => [item.id, item]))
  const quantidadesSelecionadas = new Map()

  for (const itemSelecionado of selecao) {
    const item = itensDisponiveis.get(itemSelecionado.id)
    const qtd = Number(itemSelecionado.qtd)
    const jaSelecionada = quantidadesSelecionadas.get(itemSelecionado.id) || 0
    if (!item || !Number.isInteger(qtd) || qtd < 1 || jaSelecionada + qtd > item.qtd) {
      return 'Selecione itens e quantidades válidos para este pagamento'
    }
    quantidadesSelecionadas.set(itemSelecionado.id, jaSelecionada + qtd)
  }

  if (selecao.length === 0 && mesa.itens.length === 0) return null
  if (selecao.length === 0) return 'Selecione pelo menos um item para pagar'

  if (pagamentos.length === 0) {
    return 'Registre o pagamento para fechar a comanda'
  }

  const totalCentavos = emCentavos(
    calcularTotalComanda(
      selecao.map((selecionado) => ({
        ...itensDisponiveis.get(selecionado.id),
        qtd: Number(selecionado.qtd),
      }))
    )
  )
  const pagoCentavos = emCentavos(calcularTotalPago(pagamentos))

  if (pagoCentavos < totalCentavos) {
    return `Ainda falta receber ${formatarPreco(emReais(totalCentavos - pagoCentavos))} pelos itens selecionados`
  }
  if (pagoCentavos > totalCentavos) {
    return 'Os pagamentos registrados passam do total dos itens selecionados — ajuste os valores'
  }
  return null
}
