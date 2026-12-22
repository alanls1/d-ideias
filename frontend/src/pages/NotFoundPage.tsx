import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="card empty-state">
      <h1>Página não encontrada</h1>
      <Link to="/" className="button">
        Ir para a lista de ideias
      </Link>
    </div>
  )
}
