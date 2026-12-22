import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ideasApi } from '../api/ideas'
import { IdeaForm } from '../components/IdeaForm'
import type { IdeaInput } from '../types/idea'
import { ideaNumber } from '../utils/format'
import { listPath } from '../utils/listSearch'

// A edição existe para corrigir erros de digitação na transcrição da ficha
export function EditIdeaPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [initialValues, setInitialValues] = useState<IdeaInput | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    ideasApi
      .findById(id)
      .then((idea) => {
        if (!active) return
        // Só os campos da ficha vão para o formulário
        const { authorRegistration, whatToImprove, currentProcess, howToImprove, expectedBenefit, registeredOn } = idea
        setInitialValues({ authorRegistration, whatToImprove, currentProcess, howToImprove, expectedBenefit, registeredOn })
      })
      .catch((e: Error) => active && setError(e.message))
    return () => {
      active = false
    }
  }, [id])

  async function handleSubmit(data: IdeaInput) {
    const idea = await ideasApi.update(id, data)
    navigate(`/ideas/${idea.id}`, { state: { message: 'Alterações salvas.' } })
  }

  if (error) {
    return (
      <div className="card empty-state">
        <p className="alert alert--error">{error}</p>
        <Link to={listPath()}>Voltar para a lista</Link>
      </div>
    )
  }

  if (!initialValues) return <p className="muted">Carregando...</p>

  return (
    <section>
      <Link to={`/ideas/${id}`} className="back-link">
        ← Voltar para a ideia
      </Link>

      <div className="page-header">
        <div>
          <h1>Editar {ideaNumber(Number(id))}</h1>
          <p className="subtitle">Use para corrigir dados transcritos da ficha.</p>
        </div>
      </div>

      <div className="card">
        <IdeaForm
          initialValues={initialValues}
          submitLabel="Salvar alterações"
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/ideas/${id}`)}
        />
      </div>
    </section>
  )
}
