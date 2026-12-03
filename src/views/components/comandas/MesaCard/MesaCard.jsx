// botao de cada mesa na tela de comandas
import { TIPOS_COMANDA } from '../../../../models/comandasModel'

function MesaCard({ mesa, onAbrir }) {
  const tipo = TIPOS_COMANDA[mesa.tipo]
  const rotuloNumero = mesa.tipo === 'pedido' ? 'mesa' : 'pedido'

  return (
    <button
      className="pc-mesa-btn"
      style={{ '--tipo-cor': tipo.cor }}
      onClick={() => onAbrir(mesa.id)}
    >
      <div>
        <div className="pc-mesa-numero">{mesa.numero}</div>
        <div className="pc-mesa-numero-label">{rotuloNumero} nº</div>
      </div>
      <div>
        <span className="pc-mesa-tipo">
          {tipo.label}
        </span>
        <div className="pc-mesa-itens-count">
          {mesa.itens.length === 0
            ? 'sem itens'
            : `${mesa.itens.length} ${mesa.itens.length === 1 ? 'item' : 'itens'}`}
        </div>
      </div>
    </button>
  )
}

export default MesaCard
