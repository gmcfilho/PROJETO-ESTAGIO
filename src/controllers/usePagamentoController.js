import { useState } from 'react'
import {
  calcularRestante,
  calcularTotalPago,
  calcularTroco,
  criarPagamento,
  dividirContaIgualmente,
  removerPagamento as removerPagamentoDaLista,
  sugerirProximoValor,
  validarPagamentoParcial,
} from '../models/comandasModel'

export function usePagamentoController(total) {
  const [pagamentos, setPagamentos] = useState([])
  const [numPessoas, setNumPessoas] = useState(1)
  const [pessoa, setPessoa] = useState('')
  const [valor, setValor] = useState('')
  const [formaPagamento, setFormaPagamentoState] = useState(null)
  const [valorRecebido, setValorRecebido] = useState('')
  const [erro, setErro] = useState(null)

  const totalPago = calcularTotalPago(pagamentos)
  const restante = calcularRestante(total, pagamentos)
  const quitada = total > 0 && restante === 0

  // Campo vazio = usa a sugestão (parte da próxima pessoa). Assim não precisa
  // sincronizar estado quando o total ou o nº de pessoas mudam.
  const sugestao = sugerirProximoValor(total, pagamentos, numPessoas)
  const valorEfetivo = valor === '' ? sugestao : Number(valor)
  const placeholderPessoa = `Pessoa ${pagamentos.length + 1}`
  const parteIgual = dividirContaIgualmente(total, numPessoas)[0]
  const troco = formaPagamento === 'dinheiro' ? calcularTroco(valorEfetivo, valorRecebido) : 0

  const podeDiminuirPessoas = numPessoas > 1 && pagamentos.length < numPessoas
  const podeRegistrar = Boolean(formaPagamento)
  const emDinheiro = formaPagamento === 'dinheiro'

  const limparFormulario = () => {
    setPessoa('')
    setValor('')
    setFormaPagamentoState(null)
    setValorRecebido('')
  }

  const alterarNumPessoas = (n) => {
    setNumPessoas(Math.max(1, Math.min(30, Math.floor(Number(n) || 1))))
    setValor('') // volta a usar a sugestão da nova divisão
    setErro(null)
  }

  const setFormaPagamento = (id) => {
    setFormaPagamentoState(id)
    if (id !== 'dinheiro') setValorRecebido('')
    setErro(null)
  }

  const editarCampo = (setter) => (v) => {
    setter(v)
    setErro(null)
  }

  const registrarPagamento = () => {
    const dados = {
      pessoa: pessoa.trim() || placeholderPessoa,
      formaPagamento,
      valor: valorEfetivo,
      valorRecebido,
    }
    const mensagem = validarPagamentoParcial(total, pagamentos, dados)
    if (mensagem) {
      setErro(mensagem)
      return false
    }
    setPagamentos((prev) => [...prev, criarPagamento(dados)])
    limparFormulario()
    setErro(null)
    return true
  }

  const removerPagamento = (id) => {
    setPagamentos((prev) => removerPagamentoDaLista(prev, id))
    setValor('')
    setErro(null)
  }

  const reiniciar = () => {
    setPagamentos([])
    setNumPessoas(1)
    limparFormulario()
    setErro(null)
  }

  return {
    pagamentos,
    totalPago,
    restante,
    quitada,
    numPessoas,
    alterarNumPessoas,
    parteIgual,
    podeDiminuirPessoas,
    podeRegistrar,
    emDinheiro,
    pessoa,
    setPessoa: editarCampo(setPessoa),
    valor,
    setValor: editarCampo(setValor),
    formaPagamento,
    setFormaPagamento,
    valorRecebido,
    setValorRecebido: editarCampo(setValorRecebido),
    placeholderPessoa,
    valorEfetivo,
    troco,
    erro,
    setErro,
    registrarPagamento,
    removerPagamento,
    reiniciar,
  }
}
