import { useState } from 'react'
import { Check, Minus, Plus, Users, X } from 'lucide-react'
import { usePagamentoController } from '../../../../controllers/usePagamentoController'
import {
  FORMAS_PAGAMENTO,
  calcularTotalComanda,
  formatarPreco,
  rotuloFormaPagamento,
} from '../../../../models/comandasModel'

function FechamentoComanda({ mesa, onVoltar, onFecharComanda }) {
  const [quantidadesSelecionadas, setQuantidadesSelecionadas] = useState({})
  const [enviando, setEnviando] = useState(false)
  const itensSelecionados = mesa.itens
    .filter((item) => quantidadesSelecionadas[item.id] > 0)
    .map((item) => ({ ...item, qtd: quantidadesSelecionadas[item.id] }))
  const totalSelecionado = calcularTotalComanda(itensSelecionados)
  const pagamento = usePagamentoController(totalSelecionado)
  const selecaoBloqueada = pagamento.pagamentos.length > 0
  const comandaVazia = mesa.itens.length === 0
  const rotuloComanda = mesa.tipo === 'pedido' ? 'Mesa' : 'Pedido'
  const todosItensSelecionados =
    mesa.itens.length === itensSelecionados.length &&
    itensSelecionados.every(
      (item) => item.qtd === mesa.itens.find((atual) => atual.id === item.id)?.qtd
    )

  const alterarQuantidade = (item, quantidade) => {
    setQuantidadesSelecionadas((atual) => {
      const novaSelecao = { ...atual }
      if (quantidade < 1) delete novaSelecao[item.id]
      else novaSelecao[item.id] = Math.min(item.qtd, quantidade)
      return novaSelecao
    })
  }

  const confirmarPagamento = async () => {
    if (enviando) return
    setEnviando(true)
    const resultado = await onFecharComanda(
      mesa.id,
      pagamento.pagamentos,
      itensSelecionados.map(({ id, qtd }) => ({ id, qtd }))
    )
    setEnviando(false)
    if (!resultado?.sucesso) {
      pagamento.setErro(resultado?.erro || 'Não foi possível registrar o pagamento')
      return
    }
    onVoltar()
  }

  return (
    <div className="pc-overlay pc-fechamento-overlay" onClick={onVoltar}>
      <section
        className="pc-fechamento"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pc-fechamento-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="pc-fechamento-header">
          <div>
            <p className="pc-fechamento-etiqueta">Fechamento da conta</p>
            <h2 id="pc-fechamento-titulo">{rotuloComanda} {mesa.numero}</h2>
            <p>Selecione o que este cliente está pagando.</p>
          </div>
          <button className="pc-fechar-btn" onClick={onVoltar} aria-label="Voltar para a comanda">
            <X size={20} />
          </button>
        </header>

        <div className="pc-fechamento-corpo">
          {mesa.lotesPagamento?.length > 0 && (
            <section className="pc-historico-pagamentos" aria-labelledby="pc-historico-titulo">
              <h3 id="pc-historico-titulo">Itens já pagos</h3>
              {mesa.lotesPagamento.map((lote, indice) => (
                <article className="pc-lote-pagamento" key={lote.id}>
                  <div className="pc-lote-pagamento-header">
                    <strong>Pagamento {indice + 1}</strong>
                    <strong>{formatarPreco(lote.total)}</strong>
                  </div>
                  <ul className="pc-lote-itens">
                    {lote.itens.map((item, itemIndice) => (
                      <li key={`${lote.id}-${item.id}-${itemIndice}`}>
                        <span>{item.qtd}x {item.nome}</span>
                        <strong>{formatarPreco(item.qtd * item.valor)}</strong>
                      </li>
                    ))}
                  </ul>
                  <div className="pc-lote-formas">
                    <span className="pc-lote-formas-titulo">Forma de pagamento</span>
                    {lote.pagamentos.map((registro) => (
                      <div className="pc-lote-forma" key={registro.id}>
                        <span>
                          {rotuloFormaPagamento(registro.formaPagamento)}
                          {registro.pessoa ? ` · ${registro.pessoa}` : ''}
                          {registro.troco > 0 && ` · troco ${formatarPreco(registro.troco)}`}
                        </span>
                        <strong>{formatarPreco(registro.valor)}</strong>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          )}

          {comandaVazia ? (
            <p className="pc-vazio">Esta comanda está sem itens e pode ser encerrada.</p>
          ) : (
            <>
              <div className="pc-selecao-itens">
                <h3>Itens desta conta</h3>
                {mesa.itens.map((item) => {
                  const quantidadeSelecionada = quantidadesSelecionadas[item.id] || 0
                  const selecionado = quantidadeSelecionada > 0
                  return (
                    <div
                      className={`pc-selecao-item${selecionado ? ' pc-selecao-item--ativo' : ''}`}
                      key={item.id}
                    >
                      <label className="pc-selecao-item-label">
                        <input
                          type="checkbox"
                          checked={selecionado}
                          disabled={selecaoBloqueada}
                          onChange={(e) =>
                            alterarQuantidade(item, e.target.checked ? item.qtd : 0)
                          }
                        />
                        <span className="pc-selecao-item-info">
                          <strong>{item.nome}</strong>
                          <small>
                            {item.qtd} disponível(is) · {formatarPreco(item.valor)} cada
                          </small>
                        </span>
                      </label>
                      {selecionado && (
                        <div className="pc-selecao-qtd">
                          <button
                            type="button"
                            className="pc-divisao-btn"
                            onClick={() => alterarQuantidade(item, quantidadeSelecionada - 1)}
                            disabled={selecaoBloqueada}
                            aria-label={`Diminuir quantidade de ${item.nome}`}
                          >
                            <Minus size={14} />
                          </button>
                          <strong>{quantidadeSelecionada}</strong>
                          <button
                            type="button"
                            className="pc-divisao-btn"
                            onClick={() => alterarQuantidade(item, quantidadeSelecionada + 1)}
                            disabled={selecaoBloqueada || quantidadeSelecionada >= item.qtd}
                            aria-label={`Aumentar quantidade de ${item.nome}`}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      )}
                      <strong className="pc-selecao-item-total">
                        {formatarPreco(item.valor * quantidadeSelecionada)}
                      </strong>
                    </div>
                  )
                })}
              </div>

              <div className="pc-total-selecionado">
                <span>Total selecionado para este cliente</span>
                <strong>{formatarPreco(totalSelecionado)}</strong>
              </div>

              {pagamento.pagamentos.length > 0 && (
                <p className="pc-selecao-bloqueada">
                  Os itens selecionados ficam travados enquanto houver pagamentos registrados.
                </p>
              )}

              {totalSelecionado > 0 && (
                <div className="pc-pagamento pc-pagamento-dedicado">
                  <div className="pc-divisao">
                    <span className="pc-divisao-label">
                      <Users size={14} />
                      Dividir esta conta entre
                    </span>
                    <div className="pc-divisao-controle">
                      <button
                        type="button"
                        className="pc-divisao-btn"
                        onClick={() => pagamento.alterarNumPessoas(pagamento.numPessoas - 1)}
                        disabled={!pagamento.podeDiminuirPessoas}
                        aria-label="Menos uma pessoa"
                      >
                        <Minus size={14} />
                      </button>
                      <strong className="pc-divisao-num">{pagamento.numPessoas}</strong>
                      <button
                        type="button"
                        className="pc-divisao-btn"
                        onClick={() => pagamento.alterarNumPessoas(pagamento.numPessoas + 1)}
                        aria-label="Mais uma pessoa"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  {pagamento.numPessoas > 1 && (
                    <p className="pc-divisao-dica">
                      Partes iguais: cerca de {formatarPreco(pagamento.parteIgual)} por pessoa
                    </p>
                  )}

                  <div className="pc-resumo-pagamento">
                    <div>
                      <span>Total</span>
                      <strong>{formatarPreco(totalSelecionado)}</strong>
                    </div>
                    <div>
                      <span>Pago</span>
                      <strong>{formatarPreco(pagamento.totalPago)}</strong>
                    </div>
                    <div className={pagamento.quitada ? 'pc-resumo--ok' : 'pc-resumo--falta'}>
                      <span>{pagamento.quitada ? 'Quitada' : 'Falta'}</span>
                      <strong>{formatarPreco(pagamento.restante)}</strong>
                    </div>
                  </div>

                  {pagamento.pagamentos.length > 0 && (
                    <ul className="pc-pagamentos-lista">
                      {pagamento.pagamentos.map((p) => (
                        <li className="pc-pagamento-registrado" key={p.id}>
                          <span className="pc-pagamento-pessoa">{p.pessoa}</span>
                          <span className="pc-pagamento-forma">
                            {rotuloFormaPagamento(p.formaPagamento)}
                            {p.troco > 0 && ` · troco ${formatarPreco(p.troco)}`}
                          </span>
                          <strong>{formatarPreco(p.valor)}</strong>
                          <button
                            type="button"
                            className="pc-item-remover"
                            onClick={() => pagamento.removerPagamento(p.id)}
                            aria-label={`Desfazer pagamento de ${p.pessoa}`}
                          >
                            <Minus size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {!pagamento.quitada && (
                    <div className="pc-novo-pagamento">
                      <p className="pc-pagamento-titulo">Quem está pagando agora?</p>
                      <div className="pc-novo-pagamento-campos">
                        <input
                          className="pc-input-pessoa"
                          placeholder={pagamento.placeholderPessoa}
                          value={pagamento.pessoa}
                          onChange={(e) => pagamento.setPessoa(e.target.value)}
                          aria-label="Nome de quem está pagando"
                        />
                        <input
                          className="pc-input-valor-parte"
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder={String(pagamento.valorEfetivo)}
                          value={pagamento.valor}
                          onChange={(e) => pagamento.setValor(e.target.value)}
                          aria-label="Valor desta pessoa"
                        />
                      </div>

                      <div className="pc-pagamento-opcoes">
                        {FORMAS_PAGAMENTO.map((forma) => (
                          <button
                            key={forma.id}
                            type="button"
                            className={`pc-pagamento-opcao${
                              pagamento.formaPagamento === forma.id
                                ? ' pc-pagamento-opcao--ativa'
                                : ''
                            }`}
                            onClick={() => pagamento.setFormaPagamento(forma.id)}
                          >
                            {pagamento.formaPagamento === forma.id && <Check size={14} />}
                            {forma.label}
                          </button>
                        ))}
                      </div>

                      {pagamento.emDinheiro && (
                        <div className="pc-troco">
                          <label className="pc-troco-label" htmlFor="pc-valor-recebido">
                            Valor recebido desta pessoa
                          </label>
                          <input
                            id="pc-valor-recebido"
                            className="pc-input-valor-recebido"
                            type="number"
                            min="0"
                            step="0.5"
                            placeholder="R$ 0,00"
                            value={pagamento.valorRecebido}
                            onChange={(e) => pagamento.setValorRecebido(e.target.value)}
                          />
                          <div className="pc-troco-resultado">
                            <span>Troco</span>
                            <strong>{formatarPreco(pagamento.troco)}</strong>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        className="pc-btn-registrar-pagamento"
                        onClick={pagamento.registrarPagamento}
                        disabled={!pagamento.podeRegistrar}
                      >
                        <Check size={15} />
                        Registrar pagamento de {formatarPreco(pagamento.valorEfetivo)}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {pagamento.erro && <p className="pc-erro-fechamento">{pagamento.erro}</p>}
        </div>

        <footer className="pc-fechamento-rodape">
          <button className="pc-btn-voltar" onClick={onVoltar}>
            Voltar
          </button>
          <button
            className="pc-btn-confirmar"
            onClick={confirmarPagamento}
            disabled={enviando || (!comandaVazia && (totalSelecionado === 0 || !pagamento.quitada))}
          >
            {comandaVazia
              ? 'Encerrar comanda'
              : todosItensSelecionados
                ? 'Confirmar fechamento da comanda'
                : 'Confirmar itens pagos'}
          </button>
        </footer>
      </section>
    </div>
  )
}

export default FechamentoComanda
