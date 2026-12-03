// mensagem de erro/sucesso que some depois de 4s
import { useEffect } from 'react'
import './Toast.css'

function Toast({ toast, onFechar, duracao = 4000 }) {
  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(onFechar, duracao)
    return () => clearTimeout(id)
  }, [toast, onFechar, duracao])

  if (!toast) return null

  return (
    <div className={`toast toast-${toast.tipo}`} role="status">
      <span className="toast-mensagem">{toast.mensagem}</span>
      <button className="toast-fechar" onClick={onFechar} aria-label="Fechar aviso">
        ×
      </button>
    </div>
  )
}

export default Toast
