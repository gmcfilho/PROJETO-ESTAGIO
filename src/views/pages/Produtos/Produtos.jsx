// tela de cadastro de produtos (usa useProdutosController, instanciado no App.jsx)
import { useState } from 'react'
import { formatarPreco } from '../../../models/relatoriosModel'
import { CATEGORIAS_PRODUTO, rotuloCategoria } from '../../../services/mappers'
import FormularioProduto from '../../components/produtos/FormularioProduto/FormularioProduto'
import Toast from '../../components/comum/Toast/Toast'
import './Produtos.css'

function Produtos({
  produtos,
  carregando,
  formularioAberto,
  emEdicao,
  dados,
  salvando,
  alterarCampo,
  toast,
  fecharToast,
  abrirNovo,
  abrirEdicao,
  fecharFormulario,
  salvar,
  remover,
  alternarDisponibilidade,
}) {
  const [produtoParaRemover, setProdutoParaRemover] = useState(null)
  const [removendo, setRemovendo] = useState(false)

  const confirmarRemocao = async () => {
    if (!produtoParaRemover || removendo) return
    setRemovendo(true)
    try {
      if (await remover(produtoParaRemover)) setProdutoParaRemover(null)
    } finally {
      setRemovendo(false)
    }
  }

  return (
    <div className="produtos-container">
      <Toast toast={toast} onFechar={fecharToast} />

      <header className="produtos-header">
        <div>
          <h1 className="produtos-titulo">Produtos</h1>
          <p className="produtos-subtitulo">Cardápio usado na tela de Pedidos</p>
        </div>
        <button className="produto-botao produto-botao-principal" onClick={abrirNovo}>
          + Novo produto
        </button>
      </header>

      <div className="produtos-tabela-wrap">
        {carregando ? (
          <p className="produtos-vazio">Carregando produtos...</p>
        ) : produtos.length === 0 ? (
          <p className="produtos-vazio">Nenhum produto cadastrado.</p>
        ) : (
          <table className="produtos-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th className="produtos-col-categoria">Categoria</th>
                <th className="produtos-col-preco">Preço</th>
                <th className="produtos-col-status">Cardápio</th>
                <th className="produtos-col-acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((produto) => (
                <tr
                  key={produto.id}
                  className={produto.disponivel ? '' : 'produtos-linha-indisponivel'}
                >
                  <td>{produto.nome}</td>
                  <td className="produtos-col-categoria">{rotuloCategoria(produto.categoria)}</td>
                  <td className="produtos-col-preco">{formatarPreco(produto.preco)}</td>
                  <td className="produtos-col-status">
                    <span className={`produto-status${produto.disponivel ? '' : ' produto-status--off'}`}>
                      {produto.disponivel ? 'Disponível' : 'Indisponível'}
                    </span>
                  </td>
                  <td className="produtos-col-acoes">
                    <button className="produto-botao" onClick={() => abrirEdicao(produto)}>
                      Editar
                    </button>
                    <button className="produto-botao" onClick={() => alternarDisponibilidade(produto)}>
                      {produto.disponivel ? 'Pausar' : 'Ativar'}
                    </button>
                    <button
                      className="produto-botao produto-botao-perigo"
                      onClick={() => setProdutoParaRemover(produto)}
                    >
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {formularioAberto && (
        <FormularioProduto
          emEdicao={emEdicao}
          salvando={salvando}
          categorias={CATEGORIAS_PRODUTO}
          dados={dados}
          onAlterarCampo={alterarCampo}
          onSalvar={salvar}
          onCancelar={fecharFormulario}
        />
      )}

      {produtoParaRemover && (
        <div
          className="produto-overlay"
          onClick={() => !removendo && setProdutoParaRemover(null)}
        >
          <section
            className="produto-modal produto-confirmacao"
            role="dialog"
            aria-modal="true"
            aria-labelledby="produto-confirmacao-titulo"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !removendo) setProdutoParaRemover(null)
            }}
          >
            <h3 id="produto-confirmacao-titulo">Remover produto?</h3>
            <p>
              Confirma a remoção de <strong>{produtoParaRemover.nome}</strong> do cardápio?
            </p>
            <div className="produto-modal-acoes">
              <button
                type="button"
                className="produto-botao"
                onClick={() => setProdutoParaRemover(null)}
                disabled={removendo}
                autoFocus
              >
                Cancelar
              </button>
              <button
                type="button"
                className="produto-botao produto-botao-perigo"
                onClick={confirmarRemocao}
                disabled={removendo}
              >
                {removendo ? 'Removendo...' : 'Remover produto'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default Produtos
