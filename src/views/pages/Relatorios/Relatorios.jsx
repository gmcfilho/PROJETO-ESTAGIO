// tela de relatorios
import { useRelatoriosController } from '../../../controllers/useRelatoriosController'
import { PERIODOS_RELATORIO, formatarPreco } from '../../../models/relatoriosModel'
import KpiCard from '../../components/relatorios/KpiCard/KpiCard'
import ExportarPdf from '../../components/relatorios/ExportarPdf/ExportarPdf'
import FaturamentoPorDia from '../../components/relatorios/FaturamentoPorDia/FaturamentoPorDia'
import VendasPorTipo from '../../components/relatorios/VendasPorTipo/VendasPorTipo'
import VendasPorPagamento from '../../components/relatorios/VendasPorPagamento/VendasPorPagamento'
import RankingItens from '../../components/relatorios/RankingItens/RankingItens'
import '../../../styles/painel.css'

function Relatorios() {
  const {
    periodo,
    setPeriodo,
    dados,
    carregando,
    erro,
    totalFaturado,
    ticketMedio,
    itensVendidos,
    relatoriosPdf,
    exportarPdf,
    gerandoPdfId,
  } = useRelatoriosController()

  return (
    <div className="pc-root">
      <header className="pc-header">
        <div>
          <h1 className="pc-title">
            Relatórios
          </h1>
          <p className="pc-subtitle">Vendas do restaurante</p>
        </div>
        <div className="pc-periodos">
          {PERIODOS_RELATORIO.map((p) => (
            <button
              key={p.id}
              className={`pc-periodo-btn ${periodo === p.id ? 'ativo' : ''}`}
              onClick={() => setPeriodo(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </header>

      {erro && <p className="pc-erro-fechamento">{erro}</p>}
      {carregando && <p className="pc-vazio-painel">Carregando relatório...</p>}

      <div className="pc-kpis">
        <KpiCard label="Faturamento" valor={formatarPreco(totalFaturado)} />
        <KpiCard label="Comandas fechadas" valor={dados.comandasFechadas} />
        <KpiCard label="Ticket médio" valor={formatarPreco(ticketMedio)} />
        <KpiCard label="Itens vendidos" valor={itensVendidos} />
      </div>

      <ExportarPdf
        relatorios={relatoriosPdf}
        onExportar={exportarPdf}
        gerandoId={gerandoPdfId}
        desabilitado={carregando}
      />

      <div className="pc-blocos">
        <FaturamentoPorDia dados={dados.faturamentoPorDia} />
        <VendasPorTipo dados={dados.vendasPorTipo} />
      </div>

      <div className="pc-blocos">
        <VendasPorPagamento dados={dados.vendasPorPagamento} />
        <RankingItens itens={dados.itensMaisVendidos} />
      </div>
    </div>
  )
}

export default Relatorios
