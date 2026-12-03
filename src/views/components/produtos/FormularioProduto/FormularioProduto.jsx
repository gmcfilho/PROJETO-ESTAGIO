// modal de novo produto / editar produto
import './FormularioProduto.css'

function FormularioProduto({
  emEdicao,
  dados,
  categorias = [],
  salvando = false,
  onAlterarCampo,
  onSalvar,
  onCancelar,
}) {
  const aoEnviar = (e) => {
    e.preventDefault()
    onSalvar()
  }

  return (
    <div className="produto-overlay" onClick={onCancelar}>
      <form
        className="produto-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={aoEnviar}
      >
        <h3>{emEdicao ? 'Editar produto' : 'Novo produto'}</h3>

        <div className="grupo-campo">
          <label>Nome</label>
          <input
            type="text"
            className="campo-texto"
            placeholder="Ex.: Espetinho de Frango"
            value={dados.nome}
            onChange={(e) => onAlterarCampo('nome', e.target.value)}
            autoFocus
          />
        </div>

        <div className="grupo-campo">
          <label>Preço (R$)</label>
          <input
            type="text"
            inputMode="decimal"
            className="campo-texto"
            placeholder="0,00"
            value={dados.preco}
            onChange={(e) => onAlterarCampo('preco', e.target.value)}
          />
        </div>

        <div className="grupo-campo">
          <label>Categoria</label>
          <select
            className="campo-select"
            value={dados.categoria}
            onChange={(e) => onAlterarCampo('categoria', e.target.value)}
          >
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.label}
              </option>
            ))}
          </select>
        </div>

        <div className="produto-modal-acoes">
          <button type="button" className="produto-botao" onClick={onCancelar}>
            Cancelar
          </button>
          <button type="submit" className="produto-botao produto-botao-principal" disabled={salvando}>
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default FormularioProduto
