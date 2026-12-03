// vendas por tipo (mesa/entrega/balcao) em linhas de texto
import { TIPO_LABEL, formatarPreco } from '../../../../models/relatoriosModel'

function VendasPorTipo({ dados }) {
  const total = dados.reduce((soma, v) => soma + v.valor, 0)

  return (
    <div className="pc-ranking">
      <p className="pc-painel-titulo">Vendas por tipo</p>
      {total === 0 && <p className="pc-vazio-painel">Sem vendas no período</p>}
      {total > 0 &&
        dados.map((v) => (
          <div className="pc-ranking-linha" key={v.tipo}>
            <div className="pc-ranking-info">
              <div className="pc-ranking-nome">{TIPO_LABEL[v.tipo]}</div>
            </div>
            <div className="pc-ranking-numeros">
              <div className="pc-ranking-valor">{formatarPreco(v.valor)}</div>
              <div className="pc-ranking-qtd">{Math.round((v.valor / total) * 100)}%</div>
            </div>
          </div>
        ))}
    </div>
  )
}

export default VendasPorTipo
