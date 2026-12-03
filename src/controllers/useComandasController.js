
import { useCallback, useEffect, useState } from 'react'
import { mensagemDeErro } from '../services/api'
import {
  adicionarItensNaComanda,
  criarComanda,
  listarComandasAbertas,
  pagarComanda,
  removerItemDaComanda,
} from '../services/comandasService'
import { calcularTotalComanda, validarFechamentoComanda } from '../models/comandasModel'

const INTERVALO_ATUALIZACAO_MS = 5000

export function useComandasController() {
  const [mesas, setMesas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroConexao, setErroConexao] = useState(null)
  const [mesaAbertaId, setMesaAbertaId] = useState(null)

  const mesaAberta = mesas.find((m) => m.id === mesaAbertaId) || null

  const atualizar = useCallback(async () => {
    try {
      setMesas(await listarComandasAbertas())
      setErroConexao(null)
    } catch (erro) {
      setErroConexao(mensagemDeErro(erro))
    } finally {
      setCarregando(false)
    }
  }, [])

  // Carga inicial + atualização periódica (o setState fica dentro dos callbacks da requisição)
  useEffect(() => {
    let ativo = true
    const buscar = () =>
      listarComandasAbertas()
        .then((lista) => {
          if (!ativo) return
          setMesas(lista)
          setErroConexao(null)
          setCarregando(false)
        })
        .catch((erro) => {
          if (!ativo) return
          setErroConexao(mensagemDeErro(erro))
          setCarregando(false)
        })

    buscar()
    const id = setInterval(() => {
      if (!document.hidden) buscar()
    }, INTERVALO_ATUALIZACAO_MS)
    return () => {
      ativo = false
      clearInterval(id)
    }
  }, [])

  // Aplica na lista a comanda devolvida pela API (some da lista quando está fechada).
  const aplicarComanda = (comanda) =>
    setMesas((prev) => {
      const semAComanda = prev.filter((m) => m.id !== comanda.id)
      if (comanda.status !== 'OPEN') return semAComanda
      const jaExistia = prev.some((m) => m.id === comanda.id)
      return jaExistia ? prev.map((m) => (m.id === comanda.id ? comanda : m)) : [...prev, comanda]
    })

  const executar = async (acao) => {
    try {
      return { sucesso: true, ...(await acao()) }
    } catch (erro) {
      return { sucesso: false, erro: mensagemDeErro(erro) }
    }
  }

  const abrirMesa = (id) => setMesaAbertaId(id)
  const fecharMesa = () => setMesaAbertaId(null)

  const adicionarComandaAPartirDePedido = (pedido) =>
    executar(async () => {
      const comanda = await criarComanda(pedido)
      aplicarComanda(comanda)
      return { comanda }
    })

  const adicionarItens = (comandaId, itens) =>
    executar(async () => {
      aplicarComanda(await adicionarItensNaComanda(comandaId, itens))
      return {}
    })

  const removerItem = (comandaId, itemId) =>
    executar(async () => {
      aplicarComanda(await removerItemDaComanda(comandaId, itemId))
      return {}
    })

  const fecharComanda = (comandaId, pagamentos, itensSelecionados) => {
    const mesa = mesas.find((m) => m.id === comandaId)
    const erro = validarFechamentoComanda(mesa, pagamentos, itensSelecionados)
    if (erro) return Promise.resolve({ sucesso: false, erro })

    return executar(async () => {
      const comanda = await pagarComanda(comandaId, itensSelecionados, pagamentos)
      aplicarComanda(comanda)

      if (comanda.status === 'OPEN') {
        return { parcial: true, comandaFechada: null, totalRestante: comanda.totalRestante }
      }

      setMesaAbertaId(null)
      return {
        parcial: false,
        totalRestante: 0,
        comandaFechada: {
          id: comanda.id,
          numero: comanda.numero,
          total: comanda.total,
          troco: comanda.troco,
          observacoes: comanda.observacoes,
          pagamentos: comanda.lotesPagamento.flatMap((lote) => lote.pagamentos),
          itens: comanda.lotesPagamento.flatMap((lote) => lote.itens),
        },
      }
    })
  }

  return {
    mesas,
    mesaAberta,
    carregando,
    erroConexao,
    atualizar,
    abrirMesa,
    fecharMesa,
    adicionarItens,
    removerItem,
    fecharComanda,
    adicionarComandaAPartirDePedido,
    calcularTotalComanda,
  }
}
