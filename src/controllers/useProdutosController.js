
import { useCallback, useEffect, useState } from 'react'
import { mensagemDeErro } from '../services/api'
import {
  alterarDisponibilidade,
  atualizarProduto,
  criarProduto,
  listarProdutos,
  removerProduto,
} from '../services/produtosService'
import { arredondarPreco, validarProduto } from '../models/produtosModel'

const FORMULARIO_VAZIO = { nome: '', preco: '', categoria: 'ESPETINHO' }

export function useProdutosController() {
  const [produtos, setProdutos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [formularioAberto, setFormularioAberto] = useState(false)
  const [idEmEdicao, setIdEmEdicao] = useState(null)
  const [dados, setDados] = useState(FORMULARIO_VAZIO)
  const [salvando, setSalvando] = useState(false)
  const [toast, setToast] = useState(null)

  const mostrarToast = (mensagem, tipo = 'erro') =>
    setToast({ mensagem, tipo, chave: Date.now() })
  const fecharToast = useCallback(() => setToast(null), [])

  const recarregar = useCallback(async () => {
    try {
      setProdutos(await listarProdutos())
    } catch (erro) {
      setToast({ mensagem: mensagemDeErro(erro), tipo: 'erro', chave: Date.now() })
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    let ativo = true
    listarProdutos()
      .then((lista) => {
        if (!ativo) return
        setProdutos(lista)
        setCarregando(false)
      })
      .catch((erro) => {
        if (!ativo) return
        setToast({ mensagem: mensagemDeErro(erro), tipo: 'erro', chave: Date.now() })
        setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [])

  const alterarCampo = (campo, valor) => setDados((prev) => ({ ...prev, [campo]: valor }))

  const abrirNovo = () => {
    setIdEmEdicao(null)
    setDados(FORMULARIO_VAZIO)
    setFormularioAberto(true)
  }

  const abrirEdicao = (produto) => {
    setIdEmEdicao(produto.id)
    setDados({
      nome: produto.nome,
      preco: String(produto.preco).replace('.', ','),
      categoria: produto.categoria,
    })
    setFormularioAberto(true)
  }

  const fecharFormulario = () => setFormularioAberto(false)

  const salvar = async () => {
    const erro = validarProduto(dados, produtos, idEmEdicao)
    if (erro) {
      mostrarToast(erro)
      return
    }

    const corpo = {
      nome: dados.nome,
      preco: arredondarPreco(dados.preco),
      categoria: dados.categoria,
    }

    setSalvando(true)
    try {
      if (idEmEdicao === null) {
        await criarProduto({ ...corpo, disponivel: true })
        mostrarToast('Produto cadastrado', 'sucesso')
      } else {
        // `disponivel` não vai no PUT: o back mantém o valor atual quando ele não é enviado
        await atualizarProduto(idEmEdicao, corpo)
        mostrarToast('Produto atualizado', 'sucesso')
      }
      setFormularioAberto(false)
      await recarregar()
    } catch (e) {
      mostrarToast(mensagemDeErro(e))
    } finally {
      setSalvando(false)
    }
  }

  const remover = async (produto) => {
    try {
      await removerProduto(produto.id)
      mostrarToast('Produto removido', 'sucesso')
      await recarregar()
      return true
    } catch (e) {
      mostrarToast(mensagemDeErro(e))
      return false
    }
  }

  const alternarDisponibilidade = async (produto) => {
    try {
      await alterarDisponibilidade(produto.id, !produto.disponivel)
      await recarregar()
    } catch (e) {
      mostrarToast(mensagemDeErro(e))
    }
  }

  return {
    produtos,
    carregando,
    formularioAberto,
    emEdicao: idEmEdicao !== null,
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
    recarregar,
  }
}
