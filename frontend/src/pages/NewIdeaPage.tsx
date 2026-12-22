import { Link, useNavigate } from 'react-router'
import { ideasApi } from '../api/ideas'
import { IdeaForm } from '../components/IdeaForm'
import type { IdeaInput } from '../types/idea'
import { ideaNumber } from '../utils/format'
import { listPath } from '../utils/listSearch'

export function NewIdeaPage() {
  const navigate = useNavigate()

  // Se a API recusar, o erro sobe para o IdeaForm, que mostra as mensagens nos campos
  async function handleSubmit(data: IdeaInput) {
    const idea = await ideasApi.create(data)
    navigate(`/ideas/${idea.id}`, {
      state: { message: `${ideaNumber(idea.id)} cadastrada com sucesso.` },
    })
  }

  return (
    <section>
      <Link to={listPath()} className="back-link">
        ← Voltar para a lista
      </Link>

      <div className="page-header">
        <div>
          <h1>Nova ideia</h1>
          <p className="subtitle">
            Transcreva os dados da ficha preenchida pelo colaborador. Todos os campos são obrigatórios.
          </p>
        </div>
      </div>

      <div className="card">
        <IdeaForm submitLabel="Cadastrar ideia" onSubmit={handleSubmit} onCancel={() => navigate(listPath())} />
      </div>
    </section>
  )
}
