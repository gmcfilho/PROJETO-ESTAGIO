
import { FORMAS_PAGAMENTO } from './comandasModel'

export const TIPO_LABEL = { pedido: 'Mesa', entrega: 'Entrega', balcao: 'Balcão' }

export const LABEL_PAGAMENTO = {
  ...Object.fromEntries(FORMAS_PAGAMENTO.map((f) => [f.id, f.label])),
  outros: 'Não informado',
}

export const PERIODOS_RELATORIO = [
  { id: 'hoje', label: 'Hoje' },
  { id: 'semana', label: '7 dias' },
  { id: 'mes', label: '30 dias' },
]

export const RELATORIOS_PDF = [
  {
    id: 'resumo',
    titulo: 'Resumo de vendas',
    descricao: 'Faturamento, ticket médio e vendas por dia.',
    icone: 'BarChart3',
  },
  {
    id: 'pagamentos',
    titulo: 'Pagamentos e tipos',
    descricao: 'Por forma de pagamento e por Mesa, Entrega, Balcão.',
    icone: 'CreditCard',
  },
  {
    id: 'itens',
    titulo: 'Itens mais vendidos',
    descricao: 'Ranking com quantidade e valor de cada item.',
    icone: 'ListOrdered',
  },
]

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

// "2026-11-30" -> Date no fuso local (new Date("2026-11-30") seria UTC e poderia cair no dia anterior)
function dataLocal(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

function rotuloDoDia(iso, periodo) {
  if (periodo === 'hoje') return 'Hoje'
  const data = dataLocal(iso)
  if (periodo === 'semana') return DIAS_SEMANA[data.getDay()]
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  return `${dia}/${mes}`
}


export function prepararRelatorio(dados, periodo) {
  return {
    ...dados,
    faturamentoPorDia: dados.faturamentoPorDia.map(({ data, valor }) => ({
      data,
      rotulo: rotuloDoDia(data, periodo),
      valor,
    })),
  }
}

export const RELATORIO_VAZIO = {
  de: null,
  ate: null,
  comandasFechadas: 0,
  itensVendidos: 0,
  totalFaturado: 0,
  ticketMedio: 0,
  faturamentoPorDia: [],
  vendasPorTipo: [],
  vendasPorPagamento: [],
  itensMaisVendidos: [],
}

export function formatarPreco(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
