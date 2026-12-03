// itens mais vendidos
import { formatarPreco } from '../../../../models/relatoriosModel'

function RankingItens({ itens }) {
  return (
    <div className="pc-ranking">
      <p className="pc-painel-titulo">Itens mais vendidos</p>
      {itens.length === 0 && (
        <p className="pc-vazio-painel">Nenhum item vendido no período</p>
      )}
      {itens.map((item, i) => (
        <div className="pc-ranking-linha" key={item.nome}>
          <span className="pc-ranking-pos">{i + 1}º</span>
          <div className="pc-ranking-info">
            <div className="pc-ranking-nome">{item.nome}</div>
          </div>
          <div className="pc-ranking-numeros">
            <div className="pc-ranking-valor">{formatarPreco(item.valor)}</div>
            <div className="pc-ranking-qtd">{item.qtd} un.</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default RankingItens
