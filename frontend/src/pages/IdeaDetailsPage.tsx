import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ideasApi } from '../api/ideas'
import { IdeaComments } from '../components/IdeaComments'
import { StatusBadge } from '../components/StatusBadge'
import type { Comment, IdeaDetails, IdeaStatus } from '../types/idea'
import { STATUS_LABELS, formatDate, formatDateTime, ideaNumber } from '../utils/format'
import { listPath } from '../utils/listSearch'

// Resultado da busca junto com o id que o gerou (mesmo padrão da listagem)
interface DetailsState {
  id: string
  idea: IdeaDetails | null
  error: string | null
}

export function IdeaDetailsPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  // Mensagem enviada pela página anterior (ex "Ideia 7 cadastrada com sucesso")
  const [flashMessage] = useState<string | undefined>(
    () => (location.state as { message?: string } | null)?.message,
  )

  const [state, setState] = useState<DetailsState | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Remove a mensagem do histórico, para ela não reaparecer ao recarregar a página
  useEffect(() => {
    if (flashMessage) navigate('.', { replace: true, state: null })
  }, [flashMessage, navigate])

  useEffect(() => {
    let active = true
    ideasApi
      .findById(id)
      .then((idea) => active && setState({ id, idea, error: null }))
      .catch((e: Error) => active && setState({ id, idea: null, error: e.message }))
    return () => {
      active = false
    }
  }, [id])

  const current = state?.id === id ? state : null
  const idea = current?.idea ?? null
  const error = current?.error ?? null

  function replaceIdea(updated: IdeaDetails) {
    setState((previous) => previous && { ...previous, idea: updated })
  }

  // Status e arquivamento: a API devolve a ideia atualizada, que substitui a da tela
  async function runAction(action: () => Promise<IdeaDetails>) {
    setSaving(true)
    setActionError(null)
    try {
      replaceIdea(await action())
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setSaving(false)
    }
  }

  function handleCommentAdded(comment: Comment) {
    if (!idea) return
    replaceIdea({
      ...idea,
      comments: [...idea.comments, comment],
      commentCount: idea.commentCount + 1,
    })
  }

  if (error) {
    return (
      <div className="card empty-state">
        <p className="alert alert--error">{error}</p>
        <Link to={listPath()}>Voltar para a lista</Link>
      </div>
    )
  }

  if (!idea) return <p className="muted">Carregando...</p>

  return (
    <section>
      <Link to={listPath()} className="back-link">
        ← Voltar para a lista
      </Link>

      {flashMessage && <p className="alert alert--success">{flashMessage}</p>}

      <div className="page-header">
        <div>
          <h1>{ideaNumber(idea.id)}</h1>
          <div className="tags">
            <StatusBadge status={idea.status} />
            {idea.archived && <span className="tag">Arquivada</span>}
          </div>
        </div>
        <Link to={`/ideas/${idea.id}/edit`} className="button button--secondary">
          Editar
        </Link>
      </div>

      <div className="details">
        <div className="details__main">
          <article className="card idea-sheet">
            <dl className="idea-sheet__meta">
              <div>
                <dt>RE do autor</dt>
                <dd>{idea.authorRegistration}</dd>
              </div>
              <div>
                <dt>Data de registro da ideia</dt>
                <dd>{formatDate(idea.registeredOn)}</dd>
              </div>
            </dl>

            <SheetSection title="O que pode ser melhorado" text={idea.whatToImprove} />
            <SheetSection title="Como é feito hoje" text={idea.currentProcess} />
            <SheetSection title="Como pode ser melhorado" text={idea.howToImprove} />
            <SheetSection title="Qual é o benefício" text={idea.expectedBenefit} />
          </article>

          <IdeaComments ideaId={idea.id} comments={idea.comments} onCommentAdded={handleCommentAdded} />
        </div>

        <aside className="card review-panel">
          <h2>Avaliação</h2>

          <label className="field">
            Status
            <select
              value={idea.status}
              disabled={saving}
              onChange={(e) => runAction(() => ideasApi.updateStatus(idea.id, e.target.value as IdeaStatus))}
            >
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="button button--secondary"
            disabled={saving}
            onClick={() => runAction(() => ideasApi.setArchived(idea.id, !idea.archived))}
          >
            {idea.archived ? 'Desarquivar' : 'Arquivar'}
          </button>
          <p className="hint">
            Ideias não são excluídas: arquivar tira a ideia da lista principal, mas mantém o número e o histórico.
          </p>

          {actionError && <p className="alert alert--error">{actionError}</p>}

          <dl className="review-panel__dates">
            <dt>Cadastrada no sistema</dt>
            <dd>{formatDateTime(idea.createdAt)}</dd>
            {idea.updatedAt !== idea.createdAt && (
              <>
                <dt>Última alteração</dt>
                <dd>{formatDateTime(idea.updatedAt)}</dd>
              </>
            )}
          </dl>
        </aside>
      </div>
    </section>
  )
}

function SheetSection({ title, text }: { title: string; text: string }) {
  return (
    <section className="idea-sheet__section">
      <h2>{title}</h2>
      <p className="long-text">{text}</p>
    </section>
  )
}
