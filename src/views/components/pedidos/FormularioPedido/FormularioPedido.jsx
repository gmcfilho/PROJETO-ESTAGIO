// campos do pedido (cliente, mesa, endereco...)
import './FormularioPedido.css'

function FormularioPedido({
  tipoPedido,
  cliente,
  setCliente,
  mesa,
  setMesa,
  endereco,
  setEndereco,
  telefone,
  setTelefone,
  observacoes,
  setObservacoes,
}) {
  return (
    <div className="pedidos-formulario">
      <span className="pedidos-formulario-etiqueta">Dados do pedido</span>

      {tipoPedido === 'entrega' && (
        <p className="pedido-numero-automatico">
          O número do pedido será gerado automaticamente.
        </p>
      )}

      {tipoPedido !== 'mesa' && (
        <div className="grupo-campo">
          <label>Cliente</label>
          <input
            type="text"
            placeholder="Nome do cliente"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            className="campo-texto"
          />
        </div>
      )}

      {tipoPedido === 'mesa' && (
        <div className="grupo-campo">
          <label>Mesa</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Digite o número da mesa"
            value={mesa}
            onChange={(e) => setMesa(e.target.value.replace(/\D/g, ''))}
            className="campo-texto"
          />
        </div>
      )}

      {tipoPedido === 'entrega' && (
        <>
          <div className="grupo-campo">
            <label>Endereço de entrega</label>
            <input
              type="text"
              placeholder="Rua, número, bairro"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              className="campo-texto"
            />
          </div>

          <div className="grupo-campo">
            <label>Telefone</label>
            <input
              type="tel"
              placeholder="(00) 00000-0000"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              className="campo-texto"
            />
          </div>
        </>
      )}

      {tipoPedido === 'balcao' && (
        <div className="grupo-campo">
          <label>Telefone (opcional)</label>
          <input
            type="tel"
            placeholder="(00) 00000-0000"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            className="campo-texto"
          />
        </div>
      )}

      <div className="grupo-campo">
        <label>Observações</label>
        <textarea
          placeholder="Observações do pedido (sem sal, sem alho, etc)"
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
          className="campo-textarea"
          rows="3"
        />
      </div>
    </div>
  )
}

export default FormularioPedido
