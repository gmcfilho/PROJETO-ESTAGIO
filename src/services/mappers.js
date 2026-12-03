

export const TIPO_COMANDA_PARA_API = { mesa: 'TABLE', entrega: 'DELIVERY', balcao: 'COUNTER' }
const TIPO_COMANDA_DA_API = { TABLE: 'pedido', DELIVERY: 'entrega', COUNTER: 'balcao' }

const FORMA_PARA_API = {
  dinheiro: 'CASH',
  pix: 'PIX',
  debito: 'DEBIT_CARD',
  credito: 'CREDIT_CARD',
}
const FORMA_DA_API = Object.fromEntries(Object.entries(FORMA_PARA_API).map(([k, v]) => [v, k]))

export const CATEGORIAS_PRODUTO = [
  { id: 'ESPETINHO', label: 'Espetinho' },
  { id: 'BEBIDAS', label: 'Bebidas' },
  { id: 'ACOMPANHAMENTO', label: 'Acompanhamento' },
  { id: 'PORCAO', label: 'Porção' },
  { id: 'SOBREMESA', label: 'Sobremesa' },
  { id: 'COMBO', label: 'Combo' },
]

export const rotuloCategoria = (id) => CATEGORIAS_PRODUTO.find((c) => c.id === id)?.label ?? id

// ---- produtos -------------------------------------------------------------

export const produtoDaApi = (p) => ({
  id: p.id,
  nome: p.name,
  preco: Number(p.price),
  disponivel: p.available,
  categoria: p.productCategory,
})

export const produtoParaApi = ({ nome, preco, categoria, disponivel }) => ({
  name: nome.trim(),
  price: preco,
  productCategory: categoria,
  available: disponivel,
})

// ---- mesas ----------------------------------------------------------------

export const mesaDaApi = (t) => ({
  id: t.id,
  numero: t.tableNumber,
  status: t.tableStatus,
  capacidade: t.capacity,
})

// ---- comandas -------------------------------------------------------------

const pagamentoDaApi = (p) => ({
  id: p.id,
  pessoa: p.personName || 'Cliente',
  formaPagamento: FORMA_DA_API[p.paymentMethod] ?? 'outros',
  valor: Number(p.amount),
  valorRecebido: p.receivedAmount == null ? null : Number(p.receivedAmount),
  troco: Number(p.changeAmount ?? 0),
})

const loteDaApi = (lote) => ({
  id: lote.id,
  itens: lote.items.map((i) => ({
    id: i.itemId,
    nome: i.productName,
    qtd: i.quantity,
    valor: Number(i.unitPrice),
  })),
  pagamentos: lote.payments.map(pagamentoDaApi),
  total: Number(lote.total),
  registradoEm: lote.paidAt,
})


export const comandaDaApi = (c) => ({
  id: c.id,
  numero: c.number,
  tipo: TIPO_COMANDA_DA_API[c.type] ?? 'pedido',
  status: c.status,
  cliente:
    c.type === 'TABLE' && c.customerName === `Mesa ${c.number}` ? '' : c.customerName,
  endereco: c.address,
  telefone: c.phone,
  observacoes: c.notes,
  abertaEm: c.openedAt,
  itens: c.items.map((i) => ({
    id: i.id,
    pedidoId: i.orderId,
    statusPedido: i.orderStatus,
    produtoId: i.productId,
    nome: i.productName,
    qtd: i.quantity,
    valor: Number(i.unitPrice),
  })),
  lotesPagamento: c.paymentBatches.map(loteDaApi),
  total: Number(c.total),
  totalPago: Number(c.paidTotal),
  totalRestante: Number(c.remainingTotal),
  troco: Number(c.changeTotal),
})


export const pedidoParaApi = (pedido) => ({
  type: TIPO_COMANDA_PARA_API[pedido.tipoPedido],
  tableNumber: pedido.tipoPedido === 'mesa' ? Number(pedido.mesa) : null,
  customerName:
    pedido.tipoPedido === 'mesa' ? `Mesa ${pedido.mesa}` : pedido.cliente.trim(),
  address: pedido.endereco?.trim() || null,
  phone: pedido.telefone?.trim() || null,
  notes: pedido.observacoes?.trim() || null,
  items: pedido.itens.map((item) => ({ productId: item.id, quantity: item.quantidade })),
})


export const pagamentoParaApi = (itensSelecionados, pagamentos) => ({
  items: itensSelecionados.map((i) => ({ itemId: i.id, quantity: i.qtd })),
  payments: pagamentos.map((p) => ({
    person: p.pessoa,
    paymentMethod: FORMA_PARA_API[p.formaPagamento],
    amount: p.valor,
    receivedAmount: p.formaPagamento === 'dinheiro' ? p.valorRecebido : null,
  })),
})

// ---- relatórios -----------------------------------------------------------

export const PERIODO_PARA_API = { hoje: 'TODAY', semana: 'WEEK', mes: 'MONTH' }


export const relatorioDaApi = (r) => ({
  de: r.from,
  ate: r.to,
  comandasFechadas: r.closedComandas,
  itensVendidos: r.itemsSold,
  totalFaturado: Number(r.totalRevenue),
  ticketMedio: Number(r.averageTicket),
  faturamentoPorDia: r.revenueByDay.map((d) => ({ data: d.date, valor: Number(d.amount) })),
  vendasPorTipo: r.revenueByType.map((v) => ({
    tipo: TIPO_COMANDA_DA_API[v.type],
    valor: Number(v.amount),
  })),
  vendasPorPagamento: r.revenueByPayment.map((v) => ({
    formaPagamento: v.paymentMethod ? FORMA_DA_API[v.paymentMethod] : 'outros',
    valor: Number(v.amount),
  })),
  itensMaisVendidos: r.topItems.map((i) => ({
    nome: i.name,
    qtd: i.quantity,
    valor: Number(i.amount),
  })),
})
