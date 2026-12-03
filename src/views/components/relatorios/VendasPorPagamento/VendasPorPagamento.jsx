// vendas por forma de pagamento (dinheiro, pix, débito, crédito)
import { LABEL_PAGAMENTO, formatarPreco } from '../../../../models/relatoriosModel'

function VendasPorPagamento({ dados }) {
  const total = dados.reduce((soma, v) => soma + v.valor, 0)

  return (
    <div className="pc-ranking">
      <p className="pc-painel-titulo">Vendas por forma de pagamento</p>
      {total === 0 && <p className="pc-vazio-painel">Sem vendas no período</p>}
      {total > 0 &&
        dados.map((v) => (
          <div className="pc-ranking-linha" key={v.formaPagamento}>
            <div className="pc-ranking-info">
              <div className="pc-ranking-nome">
                {LABEL_PAGAMENTO[v.formaPagamento] || 'Não informado'}
              </div>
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

export default VendasPorPagamento
