
import logoUrl from '../assets/logo.jpg'
import {
  LABEL_PAGAMENTO,
  PERIODOS_RELATORIO,
  RELATORIOS_PDF,
  TIPO_LABEL,
  formatarPreco,
} from '../models/relatoriosModel'

const NOME_RESTAURANTE = 'Espetinhos Gourmet do Hugo'
const COR_PRIMARIA = [31, 95, 191] // mesmo azul dos botões da tela
const COR_TEXTO = [30, 30, 30]
const COR_SUAVE = [100, 100, 100]
const MARGEM = 14

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

// "2026-11-30" -> Date no fuso local (new Date("2026-11-30") seria UTC e poderia cair no dia anterior)
function dataLocal(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

function formatarData(iso) {
  if (!iso) return ''
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

function formatarDataComDiaSemana(iso) {
  return `${formatarData(iso)} (${DIAS_SEMANA[dataLocal(iso).getDay()]})`
}

function formatarPorcentagem(valor, total) {
  if (!total) return '0%'
  return `${((valor / total) * 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`
}

function textoPeriodo(dados, periodo) {
  const label = PERIODOS_RELATORIO.find((p) => p.id === periodo)?.label ?? periodo
  if (dados.de && dados.ate) {
    return dados.de === dados.ate
      ? `${label} (${formatarData(dados.de)})`
      : `${label} (${formatarData(dados.de)} a ${formatarData(dados.ate)})`
  }
  return label
}

async function carregarLogo() {
  try {
    const resposta = await fetch(logoUrl)
    const blob = await resposta.blob()
    return await new Promise((resolve, reject) => {
      const leitor = new FileReader()
      leitor.onload = () => resolve(leitor.result)
      leitor.onerror = reject
      leitor.readAsDataURL(blob)
    })
  } catch {
    return null // sem logo o PDF sai igual, só sem a imagem
  }
}

function desenharCabecalho(doc, logo, titulo, subtitulo) {
  const largura = doc.internal.pageSize.getWidth()
  let x = MARGEM

  if (logo) {
    doc.addImage(logo, 'JPEG', MARGEM, 10, 18, 18)
    x = MARGEM + 22
  }

  doc.setTextColor(...COR_PRIMARIA)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(titulo, x, 17)

  doc.setTextColor(...COR_SUAVE)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(NOME_RESTAURANTE, x, 23)
  doc.text(subtitulo, x, 28)

  doc.setDrawColor(...COR_PRIMARIA)
  doc.setLineWidth(0.6)
  doc.line(MARGEM, 32, largura - MARGEM, 32)

  return 40 // y onde o conteúdo começa
}

function desenharRodape(doc) {
  const total = doc.getNumberOfPages()
  const { width, height } = doc.internal.pageSize
  const geradoEm = new Date().toLocaleString('pt-BR')

  for (let pagina = 1; pagina <= total; pagina++) {
    doc.setPage(pagina)
    doc.setDrawColor(200, 200, 200)
    doc.setLineWidth(0.2)
    doc.line(MARGEM, height - 14, width - MARGEM, height - 14)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...COR_SUAVE)
    doc.text(`Gerado em ${geradoEm}`, MARGEM, height - 9)
    doc.text(`Página ${pagina} de ${total}`, width - MARGEM, height - 9, { align: 'right' })
  }
}

function tituloSecao(doc, texto, y) {
  doc.setTextColor(...COR_TEXTO)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(texto, MARGEM, y)
  return y + 3
}

function textoVazio(doc, texto, y) {
  doc.setTextColor(...COR_SUAVE)
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(10)
  doc.text(texto, MARGEM, y + 6)
  return y + 14
}

// opções comuns a todas as tabelas
function estiloTabela(autoTable, doc, opcoes) {
  autoTable(doc, {
    margin: { left: MARGEM, right: MARGEM, bottom: 20 },
    theme: 'striped',
    styles: { font: 'helvetica', fontSize: 10, textColor: COR_TEXTO, cellPadding: 2.5 },
    headStyles: { fillColor: COR_PRIMARIA, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [244, 247, 252] },
    footStyles: { fillColor: [225, 232, 245], textColor: COR_TEXTO, fontStyle: 'bold' },
    showFoot: 'lastPage', // linha de total só no fim da tabela, não em toda página
    // cabeçalho e total seguem o alinhamento da coluna (números à direita)
    didParseCell: (dado) => {
      const alinhamento = opcoes.columnStyles?.[dado.column.index]?.halign
      if (alinhamento && dado.section !== 'body') dado.cell.styles.halign = alinhamento
    },
    ...opcoes,
  })
  return doc.lastAutoTable.finalY + 10
}

// ---- conteúdo de cada relatório --------------------------------------------

function montarResumo(doc, autoTable, dados, y) {
  y = tituloSecao(doc, 'Indicadores do período', y)
  y = estiloTabela(autoTable, doc, {
    startY: y,
    head: [['Indicador', 'Valor']],
    body: [
      ['Faturamento', formatarPreco(dados.totalFaturado)],
      ['Comandas fechadas', String(dados.comandasFechadas)],
      ['Ticket médio', formatarPreco(dados.ticketMedio)],
      ['Itens vendidos', String(dados.itensVendidos)],
    ],
    columnStyles: { 1: { halign: 'right' } },
  })

  y = tituloSecao(doc, 'Faturamento por dia', y)
  if (dados.faturamentoPorDia.length === 0) return textoVazio(doc, 'Sem vendas no período.', y)

  const total = dados.faturamentoPorDia.reduce((soma, d) => soma + d.valor, 0)
  return estiloTabela(autoTable, doc, {
    startY: y,
    head: [['Dia', 'Faturamento', '% do total']],
    body: dados.faturamentoPorDia.map((d) => [
      d.data ? formatarDataComDiaSemana(d.data) : d.rotulo,
      formatarPreco(d.valor),
      formatarPorcentagem(d.valor, total),
    ]),
    foot: [['Total', formatarPreco(total), total > 0 ? '100,0%' : '0%']],
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
  })
}

function montarPagamentos(doc, autoTable, dados, y) {
  const totalPagamentos = dados.vendasPorPagamento.reduce((soma, v) => soma + v.valor, 0)
  const totalTipos = dados.vendasPorTipo.reduce((soma, v) => soma + v.valor, 0)

  y = tituloSecao(doc, 'Vendas por forma de pagamento', y)
  if (totalPagamentos === 0) {
    y = textoVazio(doc, 'Sem vendas no período.', y)
  } else {
    y = estiloTabela(autoTable, doc, {
      startY: y,
      head: [['Forma de pagamento', 'Valor', '% do total']],
      body: dados.vendasPorPagamento.map((v) => [
        LABEL_PAGAMENTO[v.formaPagamento] || 'Não informado',
        formatarPreco(v.valor),
        formatarPorcentagem(v.valor, totalPagamentos),
      ]),
      foot: [['Total', formatarPreco(totalPagamentos), '100,0%']],
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
    })
  }

  y = tituloSecao(doc, 'Vendas por tipo (Mesa, Entrega, Balcão)', y)
  if (totalTipos === 0) return textoVazio(doc, 'Sem vendas no período.', y)

  return estiloTabela(autoTable, doc, {
    startY: y,
    head: [['Tipo', 'Valor', '% do total']],
    body: dados.vendasPorTipo.map((v) => [
      TIPO_LABEL[v.tipo] || v.tipo,
      formatarPreco(v.valor),
      formatarPorcentagem(v.valor, totalTipos),
    ]),
    foot: [['Total', formatarPreco(totalTipos), '100,0%']],
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
  })
}

function montarItens(doc, autoTable, dados, y) {
  y = tituloSecao(doc, 'Ranking de itens', y)
  if (dados.itensMaisVendidos.length === 0) {
    return textoVazio(doc, 'Nenhum item vendido no período.', y)
  }

  const totalQtd = dados.itensMaisVendidos.reduce((soma, i) => soma + i.qtd, 0)
  const totalValor = dados.itensMaisVendidos.reduce((soma, i) => soma + i.valor, 0)

  return estiloTabela(autoTable, doc, {
    startY: y,
    head: [['Pos.', 'Item', 'Qtd.', 'Valor', '% do valor']],
    body: dados.itensMaisVendidos.map((item, i) => [
      `${i + 1}º`,
      item.nome,
      String(item.qtd),
      formatarPreco(item.valor),
      formatarPorcentagem(item.valor, totalValor),
    ]),
    foot: [['', 'Total', String(totalQtd), formatarPreco(totalValor), '100,0%']],
    columnStyles: {
      0: { cellWidth: 16 },
      2: { halign: 'right', cellWidth: 20 },
      3: { halign: 'right' },
      4: { halign: 'right' },
    },
  })
}

const MONTADORES = {
  resumo: montarResumo,
  pagamentos: montarPagamentos,
  itens: montarItens,
}


export async function gerarRelatorioPdf(idRelatorio, dados, periodo) {
  const montar = MONTADORES[idRelatorio]
  const definicao = RELATORIOS_PDF.find((r) => r.id === idRelatorio)
  if (!montar || !definicao) throw new Error(`Relatório desconhecido: ${idRelatorio}`)

  const [{ jsPDF }, { autoTable }, logo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    carregarLogo(),
  ])

  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const yInicial = desenharCabecalho(
    doc,
    logo,
    definicao.titulo,
    `Período: ${textoPeriodo(dados, periodo)}`,
  )

  montar(doc, autoTable, dados, yInicial)
  desenharRodape(doc)

  const dataArquivo = new Date().toISOString().slice(0, 10)
  doc.save(`relatorio-${idRelatorio}-${periodo}-${dataArquivo}.pdf`)
}
