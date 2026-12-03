// menu de cima (Pedidos / Comandas / Produtos / Relatorios)
import './NavegacaoPrincipal.css'

const TELAS = [
  { id: 'pedidos', label: 'Pedidos' },
  { id: 'comandas', label: 'Comandas' },
  { id: 'produtos', label: 'Produtos' },
  { id: 'relatorios', label: 'Relatórios' },
]

function NavegacaoPrincipal({ telaAtual, onSelecionarTela }) {
  return (
    <nav className="nav-principal">
      {TELAS.map((tela) => (
        <button
          key={tela.id}
          className={`nav-botao ${telaAtual === tela.id ? 'ativo' : ''}`}
          onClick={() => onSelecionarTela(tela.id)}
        >
          {tela.label}
        </button>
      ))}
    </nav>
  )
}

export default NavegacaoPrincipal
