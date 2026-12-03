
import { useCallback, useEffect, useState } from 'react'
import { mensagemDeErro } from '../services/api'
import { buscarRelatorioVendas } from '../services/relatoriosService'
import { gerarRelatorioPdf } from '../services/relatoriosPdf'
import { RELATORIOS_PDF, RELATORIO_VAZIO, prepararRelatorio } from '../models/relatoriosModel'

export function useRelatoriosController() {
  const [periodo, setPeriodo] = useState('semana')
  const [dados, setDados] = useState(RELATORIO_VAZIO)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [gerandoPdfId, setGerandoPdfId] = useState(null)

  const carregar = useCallback(async (periodoEscolhido) => {
    try {
      const relatorio = await buscarRelatorioVendas(periodoEscolhido)
      setDados(prepararRelatorio(relatorio, periodoEscolhido))
      setErro(null)
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    let ativo = true
    buscarRelatorioVendas(periodo)
      .then((relatorio) => {
        if (!ativo) return
        setDados(prepararRelatorio(relatorio, periodo))
        setErro(null)
        setCarregando(false)
      })
      .catch((e) => {
        if (!ativo) return
        setErro(mensagemDeErro(e))
        setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [periodo])

  const alterarPeriodo = (novoPeriodo) => {
    setCarregando(true)
    setPeriodo(novoPeriodo)
  }

  async function exportarPdf(idRelatorio) {
    if (gerandoPdfId) return // já tem um PDF sendo gerado
    setGerandoPdfId(idRelatorio)
    try {
      await gerarRelatorioPdf(idRelatorio, dados, periodo)
      setErro(null)
    } catch (e) {
      console.error(e)
      setErro('Não foi possível gerar o PDF. Tente novamente.')
    } finally {
      setGerandoPdfId(null)
    }
  }

  return {
    periodo,
    setPeriodo: alterarPeriodo,
    dados,
    carregando,
    erro,
    recarregar: () => carregar(periodo),
    totalFaturado: dados.totalFaturado,
    ticketMedio: dados.ticketMedio,
    itensVendidos: dados.itensVendidos,
    relatoriosPdf: RELATORIOS_PDF,
    exportarPdf,
    gerandoPdfId,
  }
}
