import { BarChart3, CreditCard, Download, ListOrdered } from 'lucide-react'

const ICONES_RELATORIO = { BarChart3, CreditCard, ListOrdered }

function ExportarPdf({ relatorios, onExportar, gerandoId = null, desabilitado = false }) {
  return (
    <section className="pc-exportar-pdf">
      <div className="pc-exportar-pdf-cabecalho">
        <h2 className="pc-painel-titulo">Exportar em PDF</h2>
        <p>Os relatórios usam o período selecionado acima.</p>
      </div>

      <div className="pc-exportar-pdf-grid">
        {relatorios.map((relatorio) => {
          const Icone = ICONES_RELATORIO[relatorio.icone]
          const gerando = gerandoId === relatorio.id

          return (
            <article className="pc-exportar-pdf-card" key={relatorio.id}>
              <div className="pc-exportar-pdf-icone" aria-hidden="true">
                <Icone size={22} />
              </div>
              <h3>{relatorio.titulo}</h3>
              <p>{relatorio.descricao}</p>
              <button
                className="pc-exportar-pdf-botao"
                type="button"
                onClick={() => onExportar(relatorio.id)}
                disabled={desabilitado || gerandoId !== null}
              >
                <Download size={16} aria-hidden="true" />
                {gerando ? 'Gerando...' : 'Baixar PDF'}
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ExportarPdf
