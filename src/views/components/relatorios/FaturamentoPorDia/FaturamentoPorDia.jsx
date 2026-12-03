// blocos com o faturamento de cada dia do período
import { formatarPreco } from '../../../../models/relatoriosModel'

function FaturamentoPorDia({ dados }) {
  return (
    <div className="pc-painel">
      <p className="pc-painel-titulo">Faturamento no período</p>
      <div className="pc-dias">
        {dados.map((dia, i) => (
          <div className="pc-dia-bloco" key={`${dia.rotulo}-${i}`}>
            <div className="pc-dia-rotulo">{dia.rotulo}</div>
            <div className="pc-dia-valor">{formatarPreco(dia.valor)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FaturamentoPorDia
